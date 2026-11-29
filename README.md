# mbgesamtwerke.lionify.de

Webseite für https://mbgesamtwerke.lionify.de. Inhalte liegen in `public/`.

- Nur Branch `main` → https://mbgesamtwerke.lionify.de (kein Staging)
- Jeder Push auf `main` startet den Workflow **Deploy**. Er lädt per FTPS nur geänderte Dateien hoch.
- Lokale Vorschau: `python3 -m http.server 8090 -d public` → http://localhost:8090

Wie gearbeitet wird (besprechen → Liste → lokal prüfen → Freigabe → live), steht in [CLAUDE.md](CLAUDE.md). Offene Punkte: [AUFGABEN.md](AUFGABEN.md).

## Einmalige Einrichtung (all-inkl + GitHub)

### 1. Subdomain im KAS anlegen
Im KAS (kas.all-inkl.com) anmelden:
- **Domain → Subdomain anlegen:** `mbgesamtwerke` unter `lionify.de`, Zielverzeichnis `/mbgesamtwerke.lionify.de/`
- Für die Subdomain **SSL (Let's Encrypt)** aktivieren

### 2. Eigenen FTP-Benutzer anlegen (empfohlen)
**FTP → Neuen FTP-Benutzer anlegen:**
- Verzeichnis: `/mbgesamtwerke.lionify.de/` (der Benutzer sieht dann nur diesen Ordner)
- Sicheres Passwort vergeben (z. B. aus dem Passwortmanager)
- Kommentar z. B. „GitHub Deploy mbgesamtwerke“

Notieren:
- Account, z. B. `w0123456`
- FTP-Server, meist `w0123456.kasserver.com`
- FTP-Benutzer, z. B. `f0123456` (wird vom KAS vergeben)
- FTP-Passwort

So hat der Deploy keinen Zugriff auf die anderen Webseiten im Account. Wer stattdessen den Haupt-FTP-Benutzer nimmt, gibt im Script als Zielverzeichnis `/mbgesamtwerke.lionify.de/` an.

### 3. Secrets einrichten
Im Repo-Ordner (Terminal bzw. Git Bash):
```bash
gh auth login        # falls noch nicht angemeldet
./scripts/setup-secrets.sh
```
Das Script fragt die Daten aus Schritt 2 ab (Passwort unsichtbar), testet den FTPS-Login, legt das GitHub-Environment `production` an (nur `main` darf deployen) und speichert:
`FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`, `FTP_SERVER_DIR`.

### 4. Ersten Deploy starten
GitHub → Actions → **Deploy** → *Run workflow*. Danach zeigt https://mbgesamtwerke.lionify.de die Platzhalterseite.

## Hinweise zum FTP-Deploy
- Die Action legt auf dem Server `.ftp-deploy-sync-state.json` ab und vergleicht beim nächsten Mal per Hash. Datei nicht löschen, sonst wird beim nächsten Deploy alles neu hochgeladen.
- Im Repo gelöschte Dateien werden auch auf dem Server gelöscht. Dateien, die nicht aus dem Repo stammen (z. B. `.htaccess` vom Verzeichnisschutz), bleiben unangetastet.
- Das Repo ist öffentlich. Zugangsdaten stehen nur in den GitHub-Secrets, nie im Code.
