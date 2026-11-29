# Aufgaben

Besprochene Änderungen. Umgesetzt wird erst auf Ansage („arbeite die Liste ab“), dann lokal prüfen, live erst nach Freigabe.

Paket: **Plus** (bis zu 10 Unterseiten, Animationen & Effekte, Team/News, Redaktionszugang, 3 Korrekturrunden + 1 Monat Pflege).

## Offen
- [ ] http → https weiterleiten (und www, falls genutzt). Bevorzugt im KAS „SSL erzwingen“ bei der Subdomain, sonst per `.htaccess` mit 301-Weiterleitung. Danach prüfen: `http://mbgesamtwerke.lionify.de` leitet mit einer Weiterleitung auf `https://mbgesamtwerke.lionify.de/` weiter
- [ ] Redaktionszugang einrichten (Pages CMS, Anleitung in README) und Kunden einladen. Dabei prüfen, ob Rich-Text-Felder als HTML gespeichert werden (Build kann HTML und einfaches Markdown)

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

## Erledigt

### Neues Design „Bauplan“ + Plus-Paket (29.11.2026, lokal)
- [x] Komplett neues Design: dunkle Bauplan-Flächen mit Raster, breite Archivo-Schrift, Beschriftungen in Mono wie auf einem Plan, Logo-Motiv Linie mit Punkt
- [x] Effekte: Gebäude zeichnet sich beim Laden selbst, der Punkt fährt die Logo-Linie entlang und landet „punktgenau“; Laufband; Wörter erscheinen beim Scrollen; Bild folgt der Maus in der Leistungsliste; horizontaler Bildstreifen; Fadenkreuz-Cursor mit Koordinaten; Bild-Einblendungen; Seitenübergänge
- [x] Zehn Seiten: Start, Unternehmen, Leistungen, Team (mit Filter nach Bereich), Karriere (+ eigene Seite je Stelle), Aktuelles (+ eigene Seite je News), Mediathek, Kontakt, Impressum, Datenschutz; dazu eine 404-Seite
- [x] Alle Inhalte als JSON in `content/`, Redaktionszugang vorbereitet (`.pages.yml`)
- [x] Build mit Python/Jinja2, Deploy baut automatisch vor dem FTPS-Upload
- [x] Schriften selbst gehostet, keine Cookies, YouTube erst nach Klick

### Erstes neues Design (29.11.2026, ersetzt)
- [x] One-Pager auf Basis von www.mbgesamtwerke.de (Commit 88f7ce8, durch „Bauplan“ ersetzt)

- [x] Repo eingerichtet: Platzhalterseite, FTP-Deploy, Secrets-Script (29.11.2026)
