# Aufgaben

Besprochene Änderungen. Umgesetzt wird erst auf Ansage („arbeite die Liste ab“), dann lokal prüfen, live erst nach Freigabe.

Paket: **Plus** (bis zu 10 Unterseiten, Animationen & Effekte, Team/News, Redaktionszugang, 3 Korrekturrunden + 1 Monat Pflege).

## Offen
- [ ] Redaktionszugang einrichten (Pages CMS, Anleitung in README) und Kunden einladen. Braucht Svens Anmeldung bei app.pagescms.org mit dem GitHub-Konto. Dabei prüfen, ob Rich-Text-Felder als HTML gespeichert werden (Build kann HTML und einfaches Markdown)

### Mit dem Kunden zu klären
- Texte zu den Leistungen sind aus der alten Seite abgeleitet und leicht ausformuliert → bestätigen oder ergänzen lassen
- Beispiel-News „Unsere neue Webseite“ ist ein Platzhalter → zum Livegang anpassen oder durch echte News ersetzen
- Foto von Artur Kakol fehlt → steht mit Initialen „AK“
- Heinz Snieders (Platzmeister): keine Telefonnummer/E-Mail auf der alten Seite
- Stellenanzeigen noch aktuell? (Projektleiter, Polier/Baustellenkoordinator, Texte aus den Anzeigen von 2023)
- Freistellungsbescheinigung (§ 48b) läuft laut Dateiname bis 04/2027 → rechtzeitig neue PDF im CMS hochladen
- Fotos von fertigen Bauprojekten wären für Leistungen und den Bildstreifen sehr gut; bisher nur Büro- und Teamfotos
- Datenschutzerklärung ist neu und schlank geschrieben (keine Cookies/Tracking, YouTube erst nach Klick) → vor dem Livegang prüfen lassen
- E-Mail-Domain ist `mb-gesamtwerke.de` (mit Bindestrich), Webseite `mbgesamtwerke.de` → so gewollt?

### Vor dem Umzug auf www.mbgesamtwerke.de
- Im CMS „Von Suchmaschinen finden lassen“ einschalten (entfernt `noindex` und das Disallow in `robots.txt`)
- Die alten WordPress-Adressen `/unternehmen/`, `/team/`, `/karriere/`, `/mediathek/`, `/kontakt/` gibt es wieder unter derselben Adresse. Nur noch per `.htaccess` (301) weiterleiten: `/datenschutzerklaerung/` → `/impressum/`, alte PDF-Adressen unter `/wp-content/uploads/…` → neue PDFs

## Releases
- v2026.12.01-2: Barrierefreiheit (Kontrast im Statement, Überschriftenfolge auf Aktuelles)
- v2026.12.01: viertes Design „klar, kräftig, punktgenau“ (Navy, Weiß, Signalgelb), https-Weiterleitung, eigene 404-Seite, Caching per .htaccess
- v2026.11.29: erste Version auf mbgesamtwerke.lionify.de (Design hell & hochwertig, Plus-Paket, zehn Seiten)

## Erledigt

### Barrierefreiheit (01.12.2026, live seit v2026.12.01-2)
- [x] Lighthouse-Barrierefreiheit lag bei 96: Statement-Text auf der Startseite war vor dem Einblenden zu hell (Kontrast 1,6:1 → jetzt 3,5:1), auf „Aktuelles“ fehlte die Überschriftenebene h2
- [x] Nach dem Release Lighthouse erneut laufen lassen

### Viertes Design „klar, kräftig, punktgenau“ (01.12.2026, live seit v2026.12.01)
- [x] Weiche Farben ersetzt: Navy, Weiß, Signalgelb; kantige Formen, kräftige Groteskschrift (Serifenschrift entfernt)
- [x] Logo-Motiv Linie mit Punkt, Sucherecken an Bildern, gelbes Kontaktband, Navy-Footer
- [x] Vorheriges Design (hell & hochwertig) bleibt im Git (Release v2026.11.29) und lässt sich zurückholen

### Server-Einstellungen (29.11.2026, live seit v2026.12.01)
- [x] `static/.htaccess`: http → https (301, Pfad bleibt), eigene 404-Seite „Knapp daneben“, kein Verzeichnis-Listing, Caching (HTML frisch, CSS/JS/Schriften 1 Jahr, Bilder 1 Monat)
- [x] Mit lokalem Apache getestet. Nach dem Release live prüfen: `http://mbgesamtwerke.lionify.de/team/` → eine Weiterleitung auf https, unbekannte Adresse → „Knapp daneben“ mit Status 404

### Design hell & hochwertig + Plus-Paket (29.11.2026, live seit v2026.11.29)
- [x] Drittes Design (Bauplan-Design gefiel nicht): warmes Off-White, Navy, Messing-Akzent, Serifenschrift Fraunces, Bogenfenster als Bildmotiv, runde Teamfotos
- [x] Effekte: Bildwechsel im Bogenfenster mit drehendem Siegel, Wörter erscheinen beim Scrollen, Leistungskarten stapeln sich, Parallax im Bildraster, weiche Einblendungen, Seitenübergänge
- [x] Footer nur noch Impressum, Datenschutz, „Webdesign by lionify.de“; der Hinweis steht auch im Impressum
- [x] Zehn Seiten: Start, Unternehmen, Leistungen, Team (mit Filter nach Bereich), Karriere (+ eigene Seite je Stelle), Aktuelles (+ eigene Seite je News), Mediathek, Kontakt, Impressum, Datenschutz; dazu eine 404-Seite
- [x] Alle Inhalte als JSON in `content/`, Redaktionszugang vorbereitet (`.pages.yml`)
- [x] Build mit Python/Jinja2, Deploy baut automatisch vor dem FTPS-Upload
- [x] Schriften selbst gehostet, keine Cookies, YouTube erst nach Klick

### Verworfene Entwürfe (29.11.2026)
- One-Pager im ersten Design (Commit 88f7ce8)
- Design „hell, ruhig, hochwertig“ mit Bogenfenstern (Commit 8365d77, live als v2026.11.29)
- Design „Bauplan“, dunkel mit Raster (Commit c6274f4)

- [x] Repo eingerichtet: Platzhalterseite, FTP-Deploy, Secrets-Script (29.11.2026)
