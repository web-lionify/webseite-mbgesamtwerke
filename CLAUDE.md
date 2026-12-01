# webseite-mbgesamtwerke

Webseite für https://mbgesamtwerke.lionify.de (Kundenprojekt von lionify, Paket Plus). Statische Seite, gebaut mit Python/Jinja2, Redaktionszugang über Pages CMS.

## Aufbau

| Ordner / Datei      | Inhalt |
|---------------------|--------|
| `content/*.json`    | Alle Inhalte (Texte, Team, Stellen, News, Videos, Rechtstexte). Wird vom Kunden im CMS bearbeitet. |
| `templates/`        | Jinja2-Vorlagen, `base.html` = Kopf/Fuß, `partials/macros.html` = Bausteine |
| `static/`           | CSS, JS, Schriften, Logo; `static/assets/uploads/` = Medien aus dem CMS |
| `scripts/build.py`  | baut alles nach `_site/` (nicht im Git) |
| `scripts/serve.py`  | lokale Vorschau auf Port 8090, baut bei Änderungen automatisch neu |
| `.pages.yml`        | Konfiguration des Redaktionszugangs (Pages CMS) |

Einrichtung lokal: `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`.
Vorschau: `.venv/bin/python scripts/serve.py` (Server „mbgesamtwerke“ in `.claude/launch.json`).

## Abweichung vom lionify-Standard

- **Kein Staging.** Es gibt nur den Branch `main` = Produktion.
- **Upload per FTP (FTPS)** statt SSH/rsync.
- Domain: Subdomain `mbgesamtwerke.lionify.de`.

| Branch | GitHub-Environment | Domain                              | Ziel bei all-inkl              |
|--------|--------------------|-------------------------------------|--------------------------------|
| `main` | `production`       | https://mbgesamtwerke.lionify.de    | `/mbgesamtwerke.lionify.de/`   |

Deploy läuft über `.github/workflows/deploy.yml`: Push auf `main` → Build → FTPS-Upload von `_site/`, nur geänderte Dateien
(die Action merkt sich den Stand in `.ftp-deploy-sync-state.json` auf dem Server, Vergleich per Hash).
Secrets richtet `scripts/setup-secrets.sh` ein.

## Arbeitsweise (verbindlich)

1. **Erst besprechen, nicht sofort umsetzen.** Wünsche werden mit Sven besprochen und als offene Punkte in `AUFGABEN.md` eingetragen. Keine Änderung an der Webseite, solange Sven nicht sagt, dass die Liste abgearbeitet werden soll.
2. **Liste abarbeiten = lokal entwickeln.** Auf Ansage („arbeite die Liste ab“) die Punkte umsetzen und lokal committen (noch **nicht** pushen).
3. **Lokale Vorschau.** Sven den Link zur lokalen Seite geben: http://localhost:8090 (`.venv/bin/python scripts/serve.py`).
4. **Sven prüft lokal.** Entweder weitere Änderungen (zurück zu 1/2) oder Freigabe.
5. **Publish erst nach Freigabe.** Da es kein Staging gibt, geht die Freigabe direkt live: Tag `vJJJJ.MM.TT` (bei mehreren am Tag `-2`, `-3` …) setzen und `main` mit Tags pushen → mbgesamtwerke.lionify.de. Release in `AUFGABEN.md` eintragen.
   ```bash
   git pull --rebase origin main   # Änderungen aus dem CMS holen
   git tag -a v2026.11.29 -m "Release v2026.11.29"
   git push origin main --tags
   ```
   **Achtung CMS:** Änderungen des Kunden im Redaktionszugang sind Commits auf `main` und gehen sofort live. Vor jedem Push deshalb `git pull --rebase`. Inhalte in `content/` nur ändern, wenn es zur Aufgabe gehört, damit wir dem Kunden nichts überschreiben.
6. **Nachfragen.** Wenn lokal Commits liegen, die noch nicht auf `origin/main` (also nicht live) sind, regelmäßig fragen, ob veröffentlicht werden soll (`git log origin/main..main --oneline`).

## Design (klar, kräftig, punktgenau)

Navy aus dem Logo (`--navy`, `--navy-deep`), reines Weiß, kühles Hellgrau (`--mist`), Akzent Signalgelb (`--signal`). Kantige Formen, eine Schrift: Manrope (Überschriften 800). `*Wort*` im CMS-Titel bekommt auf Weiß einen gelben Balken, auf Navy wird es gelb. Motiv: Linie mit Punkt aus dem Logo (Oberzeilen, Unterseiten-Kopf, Kontaktband), Sucherecken an Bildern (`.shot`), versetzte gelbe Flächen. Teamfotos rund (Fotos sind rund zugeschnitten). Effekte: Bildwechsel im Hero, Wörter erscheinen beim Scrollen, Leistungskarten stapeln sich, Parallax im Bildraster, Einblendungen, Seitenübergänge. Alles respektiert `prefers-reduced-motion`.

**Footer:** nur Impressum, Datenschutz und „Webdesign by lionify.de“, sonst nichts. „Webdesign by lionify.de“ steht auch am Ende des Impressums (fest in `templates/rechtlich.html`, nicht im CMS).

## Design-Regeln (verbindlich, wie bei lionify)

- Keine Nummerierungen im Design (keine „01 / 02 / 03“, keine großen Ziffern im Hintergrund), außer nach Rückfrage.
- Keine Fettdruck-Hervorhebungen im Fließtext.
