# Drummer in the Kitchen – Website

Statische Website ohne Datenbank und ohne Build-Schritt. Die Inhalte (News, Termine,
Videos, Galerie, Bandmitglieder) liegen als JSON im Ordner `content/` und werden mit
[Pages CMS](https://pagescms.org) über eine einfache Weboberfläche bearbeitet.

## Aufbau
- `index.html`: die Startseite mit allen Bereichen
- `linke-saiten.html`: Richards selbstgebaute Instrumente
- `datenschutz.html`: Impressum & Datenschutzerklärung
- `content/*.json`: die Inhalte, die die Band selbst pflegt
- `.pages.yml`: legt fest, welche Formulare Pages CMS anzeigt
- `css/style.css`: Design (Farben oben unter `:root`)
- `js/main.js`: lädt die Inhalte und steuert Menü, Pop-ups, Galerie und Videos
- `img/archiv/`: Bilder, übernommen von der alten Seite drummerinthekitchen.de (Skript `bilder-holen.sh`)
- `img/`: weitere Bilder; neue Uploads aus dem CMS landen ebenfalls hier

## Inhalte bearbeiten (für die Band)
1. Auf https://app.pagescms.org anmelden.
2. Das Projekt „ditk-website“ öffnen.
3. Links z. B. „News“, „Termine“, „Galerie“ oder „Linke Saiten“ wählen, einen Eintrag hinzufügen, ausfüllen, **Speichern**.
4. Nach ein bis zwei Minuten ist die Änderung auf der Website zu sehen.

Bei YouTube-Videos einfach die Adresse des Videos hineinkopieren.
Termine in der Vergangenheit werden automatisch ausgeblendet.
In der Galerie gehören Fotos mit gleichem Albumnamen zusammen. Neue Alben am besten oben in der Liste anlegen.

## Lokal ansehen (für Entwickler)
Die Inhalte werden per `fetch` geladen. Deshalb funktioniert ein Doppelklick auf
`index.html` nicht. Stattdessen im Ordner ausführen:

    python3 -m http.server 8000

und http://localhost:8000 öffnen.

## Datenschutz
- Keine externen Schriften, Icons oder Tracker.
- YouTube und der Google Kalender laden erst nach einem Klick.
- Das Kontaktformular öffnet nur das E-Mail-Programm.
