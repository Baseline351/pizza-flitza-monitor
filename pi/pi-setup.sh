#!/bin/bash
# pi-setup.sh – richtet einen Raspberry Pi so ein, dass er die Monitor-Seite selbst
# anzeigt und sich einmal am Tag (16:50) den neuen Stand aus GitHub holt (Branch "pi").
# Anleitung: pi/README.md
#
# Diese Datei zusammen mit update.py und server.py auf den Pi kopieren (Ordner pi/), dann:
#
#   sudo bash pi-setup.sh --schluessel     1. Schlüssel anzeigen (als Deploy Key bei GitHub eintragen)
#   sudo bash pi-setup.sh                  2. einrichten (Standort aus der Screen-Adresse)
#   sudo bash pi-setup.sh sittensen        2. einrichten, Standort selbst angeben
#   sudo bash pi-setup.sh --rueckgaengig   zurück auf https://monitor.pizza-flitza.de
#
# Danach: sudo reboot (nach Ladenschluss)
set -euo pipefail

REPO="${PF_REPO:-git@github.com:Baseline351/pizza-flitza-monitor.git}"
BRANCH="${PF_BRANCH:-pi}"
LIB=/usr/local/lib/pf-monitor
STATE=/var/lib/pf-monitor
KEY=$STATE/.ssh/id_ed25519
CONF=/etc/pf-monitor.conf
OLD=https://monitor.pizza-flitza.de
NEW=http://127.0.0.1:8080
BAK=.vor-pfmonitor
SRC=$(cd "$(dirname "$0")" && pwd)

if [[ $EUID -ne 0 ]]; then echo "Bitte mit sudo starten:  sudo bash $0"; exit 1; fi
KUSER="${SUDO_USER:-}"
if [[ -z $KUSER || $KUSER == root ]]; then echo "Bitte als normaler Benutzer mit sudo starten (nicht direkt als root)."; exit 1; fi
KHOME=$(getent passwd "$KUSER" | cut -d: -f6)

step() { echo; echo "==> $*"; }

# Dateien, in denen die Screen-Adresse stehen kann (neue Pis: /etc/kiosk-url, alte X11-Pis: Startdateien)
SELF=$(readlink -f "$0")
url_files() {
  { [ -f /etc/kiosk-url ] && echo /etc/kiosk-url
    find "$KHOME" -maxdepth 4 -type f -name '.*' -size -200k 2>/dev/null
    find "$KHOME/.config" -maxdepth 4 -type f -size -200k 2>/dev/null
    find "$KHOME" -maxdepth 1 -type f -name '*.sh' 2>/dev/null
    find /usr/local/bin /etc/xdg -maxdepth 3 -type f -size -200k 2>/dev/null
  } | grep -v -e "$BAK\$" -e '\.bak$' -e '_history$' -e '\.log' -e '/\.cache/' -e '/\.local/' \
              -e '/chromium/' -e 'kiosk-setup\.sh$' -e 'pf-monitor-setup\.sh$' -e 'pi-setup\.sh$' \
              -e 'pf-monitor-status$' -e "^$SELF\$" \
    | sort -u | while read -r f; do grep -qs -- "$1" "$f" && echo "$f"; done
}

user_and_key() {
  id pfmonitor >/dev/null 2>&1 || useradd --system --home-dir "$STATE" --no-create-home --shell /usr/sbin/nologin pfmonitor
  mkdir -p "$STATE/.ssh"; chown -R pfmonitor:pfmonitor "$STATE"; chmod 700 "$STATE/.ssh"
  if [ ! -f "$KEY" ]; then
    sudo -u pfmonitor ssh-keygen -q -t ed25519 -N "" -C "pi $(hostname) ($KUSER)" -f "$KEY"
  fi
}

show_key() {
  echo
  echo "Öffentlicher Schlüssel dieses Pis – bei GitHub als Deploy Key eintragen (nur lesen):"
  echo "  github.com/Baseline351/pizza-flitza-monitor -> Settings -> Deploy keys -> Add deploy key"
  echo "  Titel: Pi $KUSER@$(hostname)   ·   \"Allow write access\" NICHT anhaken"
  echo
  cat "$KEY.pub"
  echo
}

# ------------------------------------------------------------ nur Schlüssel
if [[ ${1:-} == --schluessel ]]; then
  command -v ssh-keygen >/dev/null || { apt-get update; apt-get -y install openssh-client; }
  user_and_key
  show_key
  exit 0
fi

# ------------------------------------------------------------ rückgängig
if [[ ${1:-} == --rueckgaengig ]]; then
  step "Screen-Adresse zurück auf $OLD"
  for f in $(url_files "$NEW"); do
    if [ -f "$f$BAK" ]; then cp -p "$f$BAK" "$f"; echo "  wiederhergestellt: $f"
    else sed -i "s#$NEW#$OLD#g" "$f"; echo "  zurückgestellt: $f"; fi
  done
  KS=/usr/local/bin/kiosk-start
  if grep -qs "127.0.0.1:8080" $KS && [ -f "$KS$BAK" ]; then cp -p "$KS$BAK" $KS; echo "  wiederhergestellt: $KS"; fi
  step "Dienste aus"
  systemctl disable --now pf-monitor-sync.timer pf-monitor-server.service 2>/dev/null || true
  echo; echo "Fertig. Gespeicherte Stände bleiben in $STATE. Jetzt: sudo reboot"
  exit 0
fi

# ------------------------------------------------------------ Standort
for f in update.py server.py; do
  [ -f "$SRC/$f" ] || { echo "$f fehlt neben pi-setup.sh – bitte den ganzen Ordner pi/ kopieren."; exit 1; }
done
LOC="${1:-}"
if [[ -z $LOC ]]; then
  for f in $(url_files "$OLD") $(url_files "$NEW"); do
    LOC=$(grep -oh -- '#/[a-z]*/' "$f" | head -1 | tr -d '#/') && [[ -n $LOC ]] && break
  done
fi
if [[ ! $LOC =~ ^[a-z]+$ ]]; then
  echo "Standort nicht gefunden. Bitte angeben:  sudo bash $0 zeven   (oder sittensen)"; exit 1
fi
echo "Standort: $LOC"

step "Programme prüfen (git, python3, curl)"
NEED=""
for p in git python3 curl ssh; do command -v $p >/dev/null || NEED="$NEED $p"; done
if [[ -n $NEED ]]; then
  apt-get update
  apt-get -y install ${NEED/ssh/openssh-client}
fi
git --version; python3 --version

step "Benutzer pfmonitor + Schlüssel"
user_and_key

step "Einstellungen $CONF"
cat > "$CONF" <<EOF
# pf-monitor – woher die Seite kommt (GitHub-Branch mit der fertig gebauten Seite)
REPO=$REPO
BRANCH=$BRANCH
LOCATIONS=$LOC
KEY=$KEY
EOF
cat "$CONF"

step "Zugriff auf GitHub prüfen"
GITSSH="ssh -i $KEY -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=$STATE/.ssh/known_hosts -o ConnectTimeout=20"
# aus / starten: pfmonitor darf den Home-Ordner des Benutzers nicht lesen
if ! (cd / && sudo -u pfmonitor -H env GIT_SSH_COMMAND="$GITSSH" git ls-remote --exit-code "$REPO" "$BRANCH") >/dev/null 2>/tmp/pf-git.err; then
  echo "  GitHub lässt diesen Pi noch nicht lesen:"; sed 's/^/    /' /tmp/pf-git.err | tail -3
  show_key
  echo "Den Schlüssel als Deploy Key eintragen und dann dieses Script noch einmal starten."
  exit 2
fi
echo "  OK – Branch $BRANCH ist lesbar"

step "Programme nach $LIB"
mkdir -p "$LIB"
install -m 755 "$SRC/update.py" "$LIB/update.py"
install -m 755 "$SRC/server.py" "$LIB/server.py"

step "Dienste einrichten"
cat > /etc/systemd/system/pf-monitor-server.service <<EOF
[Unit]
Description=Pizza Flitza Monitor – lokale Seite
After=local-fs.target
# vor dem Auto-Login starten, damit Chromium die Seite sofort findet
Before=getty@tty1.service display-manager.service

[Service]
User=pfmonitor
ExecStart=/usr/bin/python3 $LIB/server.py
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
cat > /etc/systemd/system/pf-monitor-sync.service <<EOF
[Unit]
Description=Pizza Flitza Monitor – neuen Stand aus GitHub holen
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
User=pfmonitor
Environment=HOME=$STATE
RuntimeDirectory=pf-monitor
RuntimeDirectoryPreserve=yes
ExecStart=/usr/bin/python3 $LIB/update.py
SuccessExitStatus=1
EOF
cat > /etc/systemd/system/pf-monitor-sync.timer <<EOF
[Unit]
Description=Pizza Flitza Monitor – einmal am Tag aktualisieren (vor dem Neustart um 17:00)

[Timer]
# 16:50 holen, um 17:00 startet der Pi neu und zeigt den neuen Stand.
# Persistent: war der Pi um 16:50 aus, wird es beim nächsten Start nachgeholt.
OnCalendar=*-*-* 16:50:00
Persistent=true

[Install]
WantedBy=timers.target
EOF
cat > /usr/local/bin/pf-monitor-status <<'EOF'
#!/bin/bash
# Zeigt, welcher Stand gerade angezeigt wird und was zuletzt passiert ist.
S=/var/lib/pf-monitor
C=$S/site/current
echo "Stand:  $(readlink $C 2>/dev/null || echo FEHLT)  $(tr '\n' ' ' < $C/version.txt 2>/dev/null)"
for f in $C/data/*/menu.json; do
  [ -f "$f" ] || continue
  l=$(basename "$(dirname "$f")")
  echo "Karte $l: $(python3 -c "import json,sys;d=json.load(open(sys.argv[1]));print(len(d['articles']),'Artikel, geholt',d.get('fetchedAt','?'))" "$f" 2>/dev/null)"
done
echo "Lokale Seite: $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8080/ || echo aus)"
echo "Nächstes Update: $(systemctl list-timers pf-monitor-sync.timer --no-legend 2>/dev/null | awk '{print $1, $2, $3}')"
echo; echo "Letzte Meldungen:"; journalctl -u pf-monitor-sync -u pf-monitor-server -n 20 --no-pager -o short 2>/dev/null | grep -v -e 'Starting\|Finished\|Deactivated\|Consumed' | tail -8
EOF
chmod 755 /usr/local/bin/pf-monitor-status
systemctl daemon-reload
systemctl enable pf-monitor-server.service
systemctl restart pf-monitor-server.service

step "Seite zum ersten Mal holen"
systemctl start pf-monitor-sync.service || true
journalctl -u pf-monitor-sync -n 5 --no-pager -o cat 2>/dev/null | grep -v -e '^Starting\|^Finished\|Deactivated\|Consumed' || true
systemctl enable --now pf-monitor-sync.timer

step "Prüfen, ob die lokale Seite funktioniert"
sleep 1
if python3 - "$LOC" <<'EOF'
import json, re, sys, urllib.request
loc = sys.argv[1]
html = urllib.request.urlopen("http://127.0.0.1:8080/", timeout=5).read()
assert b'id="app"' in html, "Startseite falsch"
for src in re.findall(rb'src="(/assets/[^"]+\.js)"', html):
    urllib.request.urlopen("http://127.0.0.1:8080" + src.decode(), timeout=5).read()
d = json.loads(urllib.request.urlopen(f"http://127.0.0.1:8080/data/{loc}/menu.json", timeout=5).read())
print(f"  OK: Seite da, Karte {loc} mit {len(d['articles'])} Artikeln")
EOF
then
  step "Screen-Adresse umstellen: $OLD -> $NEW"
  FOUND=0
  for f in $(url_files "$OLD"); do
    [ -f "$f$BAK" ] || cp -p "$f" "$f$BAK"
    sed -i "s#$OLD#$NEW#g" "$f"; echo "  umgestellt: $f   (Sicherung: $f$BAK)"; FOUND=1
  done
  if [[ $FOUND == 0 ]]; then
    for f in $(url_files "$NEW"); do [[ $f == /usr/local/bin/kiosk-start ]] || { echo "  schon umgestellt: $f"; FOUND=1; }; done
  fi
  [[ $FOUND == 1 ]] || echo "  Keine Datei mit $OLD gefunden – bitte die Screen-Adresse von Hand auf $NEW/#/$LOC/<nr> setzen."
  # kiosk-start (neue Pis) wartete aufs Internet – jetzt nur noch auf die lokale Seite
  KS=/usr/local/bin/kiosk-start
  if grep -qs 'getent hosts monitor.pizza-flitza.de' $KS; then
    [ -f "$KS$BAK" ] || cp -p $KS "$KS$BAK"
    sed -i 's#getent hosts monitor.pizza-flitza.de >/dev/null#curl -s -o /dev/null http://127.0.0.1:8080/#' $KS
    echo "  kiosk-start wartet jetzt auf die lokale Seite statt aufs Internet"
  fi
  echo
  echo "=============================================="
  echo " Fertig. Jetzt neu starten:  sudo reboot"
  echo " Stand ansehen:              pf-monitor-status"
  echo " Sofort aktualisieren:       sudo systemctl start pf-monitor-sync"
  echo " Rückgängig:                 sudo bash $0 --rueckgaengig"
  echo "=============================================="
else
  echo
  echo "FEHLER: Die lokale Seite funktioniert noch nicht. Die Screen-Adresse wurde NICHT umgestellt,"
  echo "der Monitor zeigt weiter seine bisherige Adresse. Details: pf-monitor-status"
  exit 1
fi
