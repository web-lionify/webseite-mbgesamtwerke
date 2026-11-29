# webseite-mbgesamtwerke

Webseite für https://mbgesamtwerke.lionify.de (Kundenprojekt von lionify). Statische Seite, alles unter `public/` wird hochgeladen.

## Abweichung vom lionify-Standard

- **Kein Staging.** Es gibt nur den Branch `main` = Produktion.
- **Upload per FTP (FTPS)** statt SSH/rsync.
- Domain: Subdomain `mbgesamtwerke.lionify.de`.

| Branch | GitHub-Environment | Domain                              | Ziel bei all-inkl              |
|--------|--------------------|-------------------------------------|--------------------------------|
| `main` | `production`       | https://mbgesamtwerke.lionify.de    | `/mbgesamtwerke.lionify.de/`   |

Deploy läuft über `.github/workflows/deploy.yml`: Push auf `main` → FTPS-Upload, nur geänderte Dateien
(die Action merkt sich den Stand in `.ftp-deploy-sync-state.json` auf dem Server, Vergleich per Hash).
Secrets richtet `scripts/setup-secrets.sh` ein.

## Arbeitsweise (verbindlich)

1. **Erst besprechen, nicht sofort umsetzen.** Wünsche werden mit Sven besprochen und als offene Punkte in `AUFGABEN.md` eingetragen. Keine Änderung an der Webseite, solange Sven nicht sagt, dass die Liste abgearbeitet werden soll.
2. **Liste abarbeiten = lokal entwickeln.** Auf Ansage („arbeite die Liste ab“) die Punkte umsetzen und lokal committen (noch **nicht** pushen).
3. **Lokale Vorschau.** Sven den Link zur lokalen Seite geben: http://localhost:8090 (Server „mbgesamtwerke“ aus `.claude/launch.json`, `python3 -m http.server 8090 -d public`).
4. **Sven prüft lokal.** Entweder weitere Änderungen (zurück zu 1/2) oder Freigabe.
5. **Publish erst nach Freigabe.** Da es kein Staging gibt, geht die Freigabe direkt live: Tag `vJJJJ.MM.TT` (bei mehreren am Tag `-2`, `-3` …) setzen und `main` mit Tags pushen → mbgesamtwerke.lionify.de. Release in `AUFGABEN.md` eintragen.
   ```bash
   git tag -a v2026.11.29 -m "Release v2026.11.29"
   git push origin main --tags
   ```
6. **Nachfragen.** Wenn lokal Commits liegen, die noch nicht auf `origin/main` (also nicht live) sind, regelmäßig fragen, ob veröffentlicht werden soll (`git log origin/main..main --oneline`).

## Design-Regeln (verbindlich, wie bei lionify)

- Keine Nummerierungen im Design (keine „01 / 02 / 03“, keine großen Ziffern im Hintergrund), außer nach Rückfrage.
- Keine Fettdruck-Hervorhebungen im Fließtext.
