# Pizza Flitza Monitor – Hinweise für Claude Code

Digitale Speisekarten (Vue 3 + Vite) für die Monitore in den Filialen **Zeven** und
**Sittensen**, je 3 Screens. Besitzer: Leon. Ursprünglich von Herrlich Media gebaut
(`herrlichmedia/pizza-flitza-monitor`), jetzt in Leons eigenem Repo weitergeführt.
Antworte Leon auf Deutsch, kurz und praktisch.

## Aufbau

- Karte kommt aus dem FoodGenius-Shop je Standort (`config/shops.json`).
  `scripts/fetch-menu.mjs` (`npm run karte`) → `public/data/<standort>/menu.json`.
- `src/composables/getData.js` liest menu.json und liefert Screen1–3 die Daten
  (Preise in Cent, Größen 1 = Mini, 2 = Single, 3 = Jumbo). `getData.alt-shop.js` ist die
  alte Version für onlineshop.pizza-flitza.de – nur zum Nachschlagen.
- GitHub-Ablauf `.github/workflows/karte.yml` („Karte holen“): täglich 14:20 UTC, holt die
  Karte, committet Änderungen, baut die Seite und legt `dist/` in den Branch **`pi`**.
- **Branch `pi` nie von Hand ändern** – er wird bei jedem Lauf überschrieben.
- Die Raspberry Pis holen um 16:50 den Branch `pi` und zeigen ihn lokal an
  (`pi/`, Anleitung `pi/README.md`).

Lokal testen: `npm ci`, `npm run karte`, `npm run dev` → `http://localhost:5173/#/zeven/1`.

## Raspberry Pis einrichten (von Leons PC im Laden)

Du läufst auf dem PC im Laden-Netz (Windows, PowerShell). Der **Zeven-PC erreicht nur die
Zeven-Pis**, der Sittensen-PC nur die Sittensen-Pis. Die Hostnamen gibt es an beiden
Standorten; ein Pi ist eindeutig über `benutzer@hostname`:

| Pi | Screen | Hinweis |
|---|---|---|
| `zeven@kunden1.local` | Zeven links | alt, X11 (`startx`), IP 192.168.178.44 |
| `zeven@kunden2.local` | Zeven | falls vorhanden – Adresse per `cat /etc/kiosk-url` prüfen |
| `zeven@kunden3.local` | Zeven rechts (`zeven/3`, 4K) | KMS |
| `sittensen@kunden1.local` … `kunden3` | Sittensen 1–3 | kunden1 neu (kiosk-setup.sh), 2+3 alt X11 |

Wenn die Tabelle nicht stimmt: Leon fragen, nichts raten.

**Regeln**
- **Immer nur ein Pi auf einmal.** Nach jedem Pi Ergebnis zeigen und auf Leons OK warten.
- **Nie ein Passwort eingeben** (SSH, sudo, GitHub) – auch nicht, wenn Leon es schreibt.
  Fragt `ssh` oder `sudo` nach einem Passwort: abbrechen und Leon bitten, es selbst zu tun.
- **Kein `sudo reboot` ohne Leons ausdrückliches OK.** Geöffnet ist ab 17:00 bis ca. 22:00
  (Dienstag Ruhetag) – in der Zeit nie neu starten, auch nicht mit OK, ohne nachzufragen.
- Bei `FEHLER` im Setup nichts weiter ändern, Ausgabe zeigen, anhalten.

**Ablauf je Pi** (Beispiel `zeven@kunden1.local`):

1. Verbindung ohne Passwort prüfen:
   `ssh -o BatchMode=yes -o ConnectTimeout=10 zeven@kunden1.local "hostname; cat /etc/kiosk-url 2>/dev/null"`
   Klappt das nicht wegen Passwort: Leon den SSH-Schlüssel einrichten lassen (er tippt das Passwort selbst):
   `type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh zeven@kunden1.local "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"`
   (vorher ggf. `ssh-keygen -t ed25519`).
2. Dateien kopieren: `scp -r pi zeven@kunden1.local:~/`
3. Schlüssel des Pis erzeugen und holen:
   `ssh zeven@kunden1.local "sed -i 's/\r$//' ~/pi/*.sh ~/pi/*.py; sudo -n bash ~/pi/pi-setup.sh --schluessel"`
   (`sudo -n`: bricht ab statt nach einem Passwort zu fragen.) Die Zeile `ssh-ed25519 …` als
   `schluessel-zeven-kunden1.pub` speichern.
4. Als **Deploy Key (nur lesen)** eintragen:
   `gh repo deploy-key add schluessel-zeven-kunden1.pub --repo Baseline351/pizza-flitza-monitor --title "Pi zeven@kunden1"`
   Ohne `gh` oder ohne Anmeldung: Leon bitten, ihn auf GitHub unter Settings → Deploy keys
   einzutragen („Allow write access“ **nicht** anhaken). Nie Schreibrechte vergeben.
5. Einrichten: `ssh zeven@kunden1.local "sudo -n bash ~/pi/pi-setup.sh"`
   Erfolgreich, wenn `OK: Seite da, Karte <standort> …` und `umgestellt:` bzw.
   `schon umgestellt:` erscheinen. Exit 2 = Deploy Key fehlt noch → Schritt 4.
6. Leon fragen, ob jetzt neu gestartet werden darf. Erst dann `ssh zeven@kunden1.local "sudo reboot"`,
   2 Minuten warten, `ssh zeven@kunden1.local pf-monitor-status` zeigen.
   Leon soll kurz auf den Bildschirm schauen.
7. Rückgängig, falls nötig: `sudo -n bash ~/pi/pi-setup.sh --rueckgaengig`, dann (mit OK) `sudo reboot`.
