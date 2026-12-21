# Prismenspur · Prüfstand vom 21. Dezember 2026

Geprüft wurde die direkt geöffnete Einzeldatei `index.html`. Ihr SHA-256-Wert lautet `9c0dbb44c8c7276efb9cf2e7c1b07442634310b9d3618825d3c17a3d1ff074c2`.

| Prüfung | Beobachtung |
| --- | --- |
| Wertung | Alle 1.679.616 Paare aus je 1.296 Folgen und Proben stimmten mit einer unabhängig implementierten Referenz überein. Sie entfernt einzelne Vorkommen aus einer Liste. |
| Chromium 160 und WebKit 27.2 | Solo und Lokal bestanden. Unvollständige Reihen und Doppelklick kosteten keinen zusätzlichen Versuch. Sieg und Niederlage bei Probe zehn, Aufgabe, Rollenwechsel, Neuladen und Verwerfen funktionierten. |
| Sichtschutz | Vor der lokalen Übergabe verschwanden Auswahl, Entwurf und Vorlesetext. Der geprüfte Barrierefreiheitsbaum enthielt keine Folge. Textdownloads wurden vor und nach Ende eingelesen. |
| Speicherung | Nach einem erzwungenen Chromium-Tababsturz und nach Schließen des WebKit-Tabs waren Entwurf und Notizen wieder vorhanden. Bei gesperrtem Speicher blieb die Partie mit Warnung spielbar. |
| Bedienung | Wechsel der Stufe, Tasten, Tausch, Rücknahme, Leeren, Notizen, Regeln, Lautstärke, Stummschaltung, Projekthinweis und Ausweichwege bei fehlenden Browserfunktionen wurden bedient. |
| Darstellung | Beide Browser liefen bei 1380 × 900 und mit Touch-Emulation bei 320 × 568, 390 × 844 und 512 × 320. Start, Übergabe, Spiel, Notizen, Hilfe und Sieg wurden aufgenommen. Stichproben wurden visuell geprüft. |
| WebRTC | Zwei unabhängige Chromium-Kontexte sowie Chromium mit Firefox 162 bestanden jeweils drei Runden mit echten Datenkanälen, manueller LAN-Adressangabe und 60 protokollierten Spielnachrichten. Jeweils Sieg und Niederlage bei Probe zehn, bestätigte Aufgabe und zweimaliger Rollenwechsel. |
| Rückkehr | Trennung, neue Codes, wieder geladene Spielstände und ein absichtlich vor der Rückmeldung geschlossener Kanal wurden durchgespielt. Die offene Probe erschien einmal. Doppelte, veraltete und unvollständige Anfragen wurden verworfen. |
| Datenfluss | Das Prüfsystem untersuchte die gesendeten Nutzdaten und den ratenden Spielstand. Die Lösung erschien nur in den drei Abschlussmeldungen. Keine Verbindungsbeschreibungen im Spielstand. |

## Grenzen

Alle Tests liefen auf einem Mac. Bei automatischer lokaler Namensauflösung kam hier kein Kanal zustande. Die bestandenen Durchläufe verwendeten die freiwillige Eingabe der eigenen privaten IPv4-Adresse in der Oberfläche mit unveränderten Netzwerkoptionen der Browser. Playwright-WebKit lieferte keinen verwendbaren lokalen WebRTC-Kandidaten. Für dieses Profil ist das gemeinsame Gerät der geprüfte Ausweichweg.

Die Zwischenablage im Netzwerktest war isoliert. Geprüft wurde der vom Kopierknopf übergebene Text. Die Verbindung selbst lief über WebRTC. Physische Mobilgeräte, getrennte Rechner, fremde Netze, Hardware-Audio und ein menschlicher Screenreader-Durchlauf wurden nicht geprüft.

## Wiederholen im Quellprojekt

Für die Entwicklung wurden Node.js 24 und Playwright Core 1.66 mit den zugehörigen Browsern verwendet. Das Spiel benötigt diese Werkzeuge nicht. Im Projekt baut `node build.cjs` die Einzeldatei aus `src/`. Die folgenden Prüfläufe setzen lokal verfügbare Entwicklungswerkzeuge voraus.

```sh
node build.cjs --check
node tests/score.cjs
node tests/browser.cjs
node tests/views.cjs
LAN=1 node tests/net.cjs
LAN=1 node tests/net.cjs chromium firefox
```

Nur bei `LAN=1` wählt das Testskript eine private Adresse des Testrechners für die beiden lokalen Testprofile aus. Die Spielausgabe enthält dieses Testskript nicht.
