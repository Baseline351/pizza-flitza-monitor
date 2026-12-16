#!/usr/bin/env python3
"""pf-monitor-update – holt die fertige Monitor-Seite aus dem GitHub-Branch "pi".

Läuft auf jedem Raspberry Pi einmal am Tag um 16:50 (systemd-Timer pf-monitor-sync),
als Benutzer pfmonitor. Übernimmt einen neuen Stand nur, wenn er vollständig ist
und die Karte für diesen Standort plausibel aussieht. Sonst bleibt der letzte
funktionierende Stand stehen (auch ohne Internet).

  Repo:   /var/lib/pf-monitor/repo         (nur der neueste Stand, ohne Verlauf)
  Seite:  /var/lib/pf-monitor/site/<stand>/ + Link "current" (die letzten 3 bleiben)

Geschrieben wird nur bei einem neuen Stand (schont die SD-Karte). Meldungen nur bei
Änderungen oder wenn ein Fehler neu auftritt (Zustand in /run, also im Arbeitsspeicher).
"""
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tarfile

CONF = os.environ.get("PF_CONF", "/etc/pf-monitor.conf")
STATE_DIR = os.environ.get("PF_STATE", "/var/lib/pf-monitor")
RUN_DIR = os.environ.get("PF_RUN", "/run/pf-monitor")
KEEP = 3


def load_conf():
    conf = {
        "REPO": "git@github.com:Baseline351/pizza-flitza-monitor.git",
        "BRANCH": "pi",
        "LOCATIONS": "zeven",
        "KEY": os.path.join(STATE_DIR, ".ssh", "id_ed25519"),
    }
    try:
        with open(CONF, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    conf[k.strip()] = v.strip().strip('"')
    except FileNotFoundError:
        pass
    conf["LOCATIONS"] = [x for x in re.split(r"[ ,]+", conf["LOCATIONS"]) if x]
    return conf


# ---------------------------------------------------------------- Meldungen nur bei Änderung
def state_load():
    try:
        with open(os.path.join(RUN_DIR, "state.json"), encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def state_save(st):
    try:
        os.makedirs(RUN_DIR, exist_ok=True)
        with open(os.path.join(RUN_DIR, "state.json"), "w", encoding="utf-8") as f:
            json.dump(st, f)
    except OSError:
        pass


def say(st, msg, always=False):
    if always or st.get("msg") != msg:
        print(msg, flush=True)
    st["msg"] = msg


# ---------------------------------------------------------------- Git
def git(conf, *args, capture=True):
    env = dict(os.environ)
    if conf["REPO"].startswith(("git@", "ssh://")):
        known = os.path.join(STATE_DIR, ".ssh", "known_hosts")
        env["GIT_SSH_COMMAND"] = (
            f"ssh -i {conf['KEY']} -o IdentitiesOnly=yes -o BatchMode=yes "
            f"-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile={known} -o ConnectTimeout=20"
        )
    repo = os.path.join(STATE_DIR, "repo")
    r = subprocess.run(["git", "--git-dir", repo, *args], env=env,
                       stdout=subprocess.PIPE if capture else None, stderr=subprocess.PIPE, timeout=300)
    if r.returncode != 0:
        lines = [l for l in r.stderr.decode("utf-8", "replace").splitlines() if l.strip()]
        raise RuntimeError(lines[0].strip() if lines else "git-Fehler")
    return r.stdout


def fetch(conf):
    repo = os.path.join(STATE_DIR, "repo")
    if not os.path.isdir(repo):
        subprocess.run(["git", "init", "-q", "--bare", repo], check=True)
    git(conf, "fetch", "-q", "--depth", "1", conf["REPO"], conf["BRANCH"])
    return git(conf, "rev-parse", "FETCH_HEAD").decode().strip()


# ---------------------------------------------------------------- Prüfung
def menu_problem(d, previous=None):
    """None = in Ordnung, sonst Grund als Text (gleiche Regeln wie scripts/menu-normalize.mjs)."""
    if not isinstance(d, dict) or not isinstance(d.get("articles"), list):
        return "keine Artikel"
    groups = d.get("groups") or []
    if len(groups) < 4:
        return f"nur {len(groups)} Gruppen"
    if len(d["articles"]) < 40:
        return f"nur {len(d['articles'])} Artikel"
    pizza = next((g for g in groups if str(g.get("name", "")).strip().lower() == "pizza"), None)
    if not pizza:
        return "Gruppe Pizza fehlt"
    pizzen = [a for a in d["articles"] if a.get("groupId") == pizza.get("id")]
    if len(pizzen) < 10:
        return f"nur {len(pizzen)} Pizzen"
    ohne = [a for a in pizzen if not any((p.get("price") or 0) > 0 for p in a.get("prices") or [])]
    if ohne:
        return f"{len(ohne)} Pizzen ohne Preis"
    if len(d.get("extras") or []) < 3:
        return "zu wenige Belag-Kategorien"
    if previous:
        prev_pizza = next((g for g in previous.get("groups") or [] if str(g.get("name", "")).strip().lower() == "pizza"), None)
        prev = len([a for a in previous.get("articles") or [] if prev_pizza and a.get("groupId") == prev_pizza.get("id")])
        if prev and len(pizzen) < 0.6 * prev:
            return f"Pizzen von {prev} auf {len(pizzen)} gefallen"
    return None


def read_json(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None


def site_problem(folder, locations, current):
    index = os.path.join(folder, "index.html")
    try:
        html = open(index, encoding="utf-8").read()
    except OSError:
        return "index.html fehlt"
    if 'id="app"' not in html:
        return "index.html sieht falsch aus"
    for ref in re.findall(r'(?:src|href)="/(assets/[^"]+)"', html):
        if not os.path.isfile(os.path.join(folder, ref)):
            return f"Datei fehlt: {ref}"
    for loc in locations:
        d = read_json(os.path.join(folder, "data", loc, "menu.json"))
        prev = read_json(os.path.join(current, "data", loc, "menu.json")) if current else None
        problem = menu_problem(d, prev) if d else "keine gültige Karte"
        if problem:
            return f"Karte {loc}: {problem}"
    return None


# ---------------------------------------------------------------- Ablauf
def main():
    conf = load_conf()
    st = state_load()
    site_root = os.path.join(STATE_DIR, "site")
    current = os.path.join(site_root, "current")
    os.makedirs(site_root, exist_ok=True)
    have = os.path.isdir(current)

    try:
        sha = fetch(conf)
    except Exception as e:
        say(st, f"GitHub nicht erreichbar ({e}) – zeige gespeicherten Stand")
        state_save(st)
        return 0 if have else 1

    version = sha[:12]
    if have and os.path.basename(os.path.realpath(current)) == version:
        say(st, f"aktuell (Stand {version})")
        state_save(st)
        return 0
    if st.get("abgelehnt") == version:
        state_save(st)
        return 0 if have else 1

    tmp = os.path.join(site_root, f".neu-{version}")
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    tar = git(conf, "archive", "--format=tar", "FETCH_HEAD")
    with tarfile.open(fileobj=io.BytesIO(tar)) as t:
        for m in t.getmembers():
            # nur normale Dateien/Ordner innerhalb des Ziels
            if m.name.startswith(("/", "..")) or ".." in m.name.split("/") or not (m.isfile() or m.isdir()):
                continue
            t.extract(m, tmp)

    problem = site_problem(tmp, conf["LOCATIONS"], current if have else None)
    if problem:
        shutil.rmtree(tmp, ignore_errors=True)
        st["abgelehnt"] = version
        say(st, f"neuer Stand {version} abgelehnt ({problem}) – zeige weiter den gespeicherten Stand", always=True)
        state_save(st)
        return 0 if have else 1

    final = os.path.join(site_root, version)
    shutil.rmtree(final, ignore_errors=True)
    os.replace(tmp, final)
    link_tmp = current + ".neu"
    if os.path.lexists(link_tmp):
        os.remove(link_tmp)
    os.symlink(version, link_tmp)
    os.replace(link_tmp, current)

    versions = sorted((d for d in os.listdir(site_root)
                       if not d.startswith(".") and d != "current" and os.path.isdir(os.path.join(site_root, d))),
                      key=lambda d: os.path.getmtime(os.path.join(site_root, d)))
    for d in versions[:-KEEP]:
        shutil.rmtree(os.path.join(site_root, d), ignore_errors=True)
    info = ""
    try:
        info = " – " + " ".join(open(os.path.join(final, "version.txt")).read().split())
    except OSError:
        pass
    st.pop("abgelehnt", None)
    say(st, f"neuer Stand {version} übernommen{info}", always=True)
    state_save(st)
    return 0


if __name__ == "__main__":
    sys.exit(main())
