# Aufgaben

Besprochene Änderungen. Umgesetzt wird erst auf Ansage („arbeite die Liste ab“), dann lokal prüfen, live erst nach Freigabe.

## Offen
- [ ] http → https weiterleiten (und www, falls genutzt). Bevorzugt im KAS „SSL erzwingen“ bei der Subdomain, sonst per `public/.htaccess` mit 301-Weiterleitung. Danach prüfen: `http://mbgesamtwerke.lionify.de` leitet mit einer Weiterleitung auf `https://mbgesamtwerke.lionify.de/` weiter

### Mit dem Kunden zu klären
- Foto von Artur Kakol fehlt (alte Seite zeigt nur das Logo) → steht jetzt mit Initialen „AK“
- Heinz Snieders (Platzmeister): keine Telefonnummer/E-Mail auf der alten Seite
- Stellenanzeigen noch aktuell? (Projektleiter, Polier/Baustellenkoordinator – Texte aus den Anzeigen von 2023)
- Freistellungsbescheinigung (§ 48b) läuft laut Dateiname bis 04/2027 → rechtzeitig neue PDF besorgen
- Weitere Projektfotos (fertige Bauten) wären für Leistungen/Einblicke sehr gut; bisher nur Büro- und Teamfotos
- Datenschutzerklärung ist neu und schlank geschrieben (keine Cookies/Tracking, YouTube erst nach Klick) → vor dem Livegang prüfen lassen
- E-Mail-Domain ist `mb-gesamtwerke.de` (mit Bindestrich), Webseite `mbgesamtwerke.de` → so gewollt?

### Vor dem Umzug auf www.mbgesamtwerke.de
- `noindex` in allen Seiten und `robots.txt` (Disallow) entfernen
- Weiterleitungen der alten WordPress-Adressen per `.htaccess` (301): `/unternehmen/` → `/#unternehmen`, `/team/` → `/#team`, `/karriere/` → `/#karriere`, `/mediathek/` → `/#mediathek`, `/kontakt/` → `/#kontakt`, `/datenschutzerklaerung/` → `/impressum.html`
- Alte PDF-Adressen unter `/wp-content/uploads/…` auf die neuen PDFs weiterleiten

## Releases

## Erledigt

### Neues Design (29.11.2026, lokal)
- [x] One-Pager statt WordPress: Start, Unternehmen, Leistungen, Einblicke, Team, Karriere, Mediathek, Kontakt + Impressum und Datenschutz
- [x] Alle Inhalte, Teamfotos, Stellenanzeigen (jetzt als Text statt Bild), Videos und PDFs von www.mbgesamtwerke.de übernommen
- [x] Logo-Motiv „Linie mit Punkt“ als Gestaltungselement, Farben aus dem Logo
- [x] Team nach Bereichen gruppiert, Telefon und E-Mail direkt anklickbar
- [x] YouTube erst nach Klick (youtube-nocookie), Vorschaubilder liegen lokal
- [x] Schrift Outfit selbst gehostet, kein Google Fonts, keine Cookies

- [x] Repo eingerichtet: Platzhalterseite, FTP-Deploy, Secrets-Script (29.11.2026)
