# Raspberry Pis: Monitor-Seite selbst anzeigen

Jeder Pi zeigt die Monitor-Seite aus seiner **eigenen Kopie** an (`http://127.0.0.1:8080`)
und holt sich einmal am Tag um **16:50** den neuesten Stand aus diesem Repo.
Um 17:00 startet er sowieso neu (Cron) und zeigt dann den neuen Stand.

```
FoodGenius-Shop ──(GitHub-Ablauf "Karte holen", täglich ~15:20)──▶ Branch "pi" (fertige Seite + Karte)
                                                                        │
                                              jeder Pi um 16:50 ◀───────┘  (nur lesen, eigener Schlüssel)
```

- **Was ein Pi anzeigt**, steht in seiner Screen-Adresse (`/etc/kiosk-url` bzw. bei den alten
  X11-Pis in einer Startdatei wie `.xinitrc`): `http://127.0.0.1:8080/#/zeven/2` = Zeven, Screen 2.
  Alle Pis bekommen dieselbe Seite, die Adresse entscheidet über Standort und Screen.
- **Neuer Stand wird nur übernommen**, wenn er vollständig ist und die Karte des Standorts
  plausibel aussieht. Sonst (und ohne Internet) bleibt der letzte funktionierende Stand.
  Die letzten 3 Stände bleiben auf dem Pi liegen.
- **Branch `pi` nie von Hand ändern** – den schreibt der GitHub-Ablauf bei jedem Lauf neu.

## Einen Pi einrichten

Vom PC im selben Laden-Netz (PowerShell, im Repo-Ordner). Beispiel `zeven@kunden1`:

```powershell
scp -r pi zeven@kunden1.local:~/
ssh zeven@kunden1.local
```

Auf dem Pi:

```bash
sudo bash ~/pi/pi-setup.sh --schluessel
```

Der ausgegebene Schlüssel (`ssh-ed25519 …`) kommt bei GitHub als **Deploy Key** dazu:
Repo → Settings → Deploy keys → Add deploy key, Titel z. B. `Pi zeven@kunden1`,
**„Allow write access“ nicht anhaken**. Jeder Pi hat seinen eigenen Schlüssel – wird ein Pi
getauscht oder geht verloren, einfach seinen Schlüssel dort löschen.

Mit GitHub CLI geht das auch vom PC aus:
`gh repo deploy-key add schluessel.pub --repo Baseline351/pizza-flitza-monitor --title "Pi zeven@kunden1"`

Dann auf dem Pi:

```bash
sudo bash ~/pi/pi-setup.sh          # Standort wird aus der Screen-Adresse gelesen
sudo reboot                         # nach Ladenschluss
```

Das Script stellt die Screen-Adresse **nur um, wenn die lokale Seite vorher geprüft
funktioniert**. Geändert wird nur der vordere Teil (`https://monitor.pizza-flitza.de` →
`http://127.0.0.1:8080`), `#/<standort>/<nr>` bleibt. Von jeder geänderten Datei bleibt
eine Sicherung `<datei>.vor-pfmonitor`.

## Im Alltag

| Was | Befehl auf dem Pi |
|---|---|
| Was wird gerade angezeigt? | `pf-monitor-status` |
| Sofort neuen Stand holen | `sudo systemctl start pf-monitor-sync` (danach `sudo reboot`) |
| Screen ändern | `echo "http://127.0.0.1:8080/#/zeven/2" \| sudo tee /etc/kiosk-url && sudo reboot` |
| Zurück auf die alte Seite | `sudo bash ~/pi/pi-setup.sh --rueckgaengig` und `sudo reboot` |

Auf dem Pi liegt alles in `/var/lib/pf-monitor` (Seite: `site/current`), Programme in
`/usr/local/lib/pf-monitor`, Einstellungen in `/etc/pf-monitor.conf`.
Dienste: `pf-monitor-server` (lokale Seite), `pf-monitor-sync` + Timer (Update 16:50).

Ein Pi, der vorher mit dem alten `pf-monitor-setup.sh` (Spiegel von monitor.pizza-flitza.de)
eingerichtet war, wird mit `pi-setup.sh` einfach umgestellt – gleiche Dienste, gleiche Adresse.
