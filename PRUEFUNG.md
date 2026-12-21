# Prismenspur · Prüfstand vom 21. Dezember 2026

Geprüft wurde die direkt geöffnete Einzeldatei `index.html`. Ihr SHA-256-Wert lautet `20121793e9d3b0caf97ebeaab3b58ad64979c317b7944c47af1580d5200b7b93`.

| Prüfung | Beobachtung |
| --- | --- |
| Wertung | Alle 1.679.616 Paare aus je 1.296 Folgen und Proben stimmten mit einer unabhängig implementierten Referenz überein. Sie entfernt einzelne Vorkommen aus einer Liste. |
| Chromium 160 und WebKit 27.2 | Solo und Lokal bestanden. Unvollständige Reihen und Doppelklick kosteten keinen zusätzlichen Versuch. Sieg und Niederlage bei Probe zehn, Aufgabe, Rollenwechsel, Neuladen und Verwerfen funktionierten. |
| Sichtschutz | Vor der lokalen Übergabe verschwanden Auswahl, Entwurf und Vorlesetext. Der geprüfte Barrierefreiheitsbaum enthielt keine Folge. Textdownloads wurden vor und nach Ende eingelesen. |
| Speicherung | Nach einem erzwungenen Chromium-Tababsturz und nach Schließen des WebKit-Tabs waren Entwurf und Notizen wieder vorhanden. Bei gesperrtem Speicher blieb die Partie mit Warnung spielbar. |
| Bedienung | Wechsel der Stufe, Tasten, Tausch, Rücknahme, Leeren, Notizen, Regeln, Lautstärke, Stummschaltung, Projekthinweis und Ausweichwege bei fehlenden Browserfunktionen wurden bedient. |
| Darstellung | Beide Browser liefen bei 1380 × 900 und mit Touch-Emulation bei 320 × 568, 390 × 844 und 512 × 320. Start, Übergabe, Spiel, Notizen, Hilfe und Sieg wurden aufgenommen. Stichproben wurden visuell geprüft. |
| Netzduelle | Je Testlauf drei Runden und 60 ausgewertete Spielnachrichten. Sieg und Niederlage bei Probe zehn, bestätigte Aufgabe und zweimaliger Rollenwechsel. |
| Rückkehr | Trennung, neue Codes, wieder geladene Spielstände und ein absichtlich vor der Rückmeldung geschlossener Kanal wurden durchgespielt. Die offene Probe erschien einmal. Doppelte, veraltete und unvollständige Anfragen wurden verworfen. |
| Datenfluss | Das Prüfsystem untersuchte die gesendeten Nutzdaten und den ratenden Spielstand. Die Lösung erschien nur in den drei Abschlussmeldungen. Keine Verbindungsbeschreibungen im Spielstand. |

## Direktverbindung

Der ursprüngliche Direktnachweis bleibt unter dem Commit `d1d3afa98a6b6c92b944c3b2195ca013905dacf6` erhalten. Damals scheiterte die automatische lokale Namensauflösung. Playwright-WebKit lieferte keinen verwendbaren lokalen Host-Kandidaten.

Erneut bestanden haben Chromium mit Chromium sowie Chromium mit Firefox 162. Beide Seiten trugen die private IPv4-Adresse des Rechners über die Oberfläche ein. Die ausgewählten Kandidatenpaare meldeten bei Aufbau und Wiederverbindungen jeweils `host/host`.

## Freiwilliger eigener TURN-Dienst

Getrennte Browserprozesse mit separaten Profilen und unveränderten Netzwerkoptionen spielten über eine temporäre coturn-Instanz auf der Loopback-Adresse. Der Test wählte freie UDP-Ports und beendete den Server nach jedem Lauf. In jeder Kombination meldeten die WebRTC-Statistiken auf beiden Seiten beim Start und bei zwei Wiederverbindungen `relay/relay`.

| Gerät 1 | Gerät 2 | Ergebnis |
| --- | --- | --- |
| Chromium 160 | Chromium 160 | Bestanden |
| Chromium 160 | WebKit 27.2 | Bestanden |
| WebKit 27.2 | Chromium 160 | Bestanden |
| WebKit 27.2 | WebKit 27.2 | Bestanden |

Ungültige Adresse, fehlende Anmeldedaten, falsches Passwort, geleerte Felder und erneuter Versuch mit korrektem Zugang wurden geprüft. Die zufälligen Testzugänge tauchten weder in den Base64-dekodierten Einladungscodes und Antworten noch in Browser-Speichern, Spielnachrichten, Konsolenausgaben oder dem geprüften Probenblatt auf. Die Eingabefelder wurden nach Verwendung entfernt.

## Grenzen

Alle Tests liefen auf einem Mac. Der Relay-Nachweis gilt für die lokale coturn-Instanz über UDP. Externe TURN-Anbieter, TCP, TLS und fremde Netzwerkumgebungen wurden nicht geprüft.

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
TEST_FAILURE=1 python3 tests/relay.py chromium webkit
python3 tests/relay.py chromium chromium
python3 tests/relay.py webkit chromium
python3 tests/relay.py webkit webkit
```

Nur bei `LAN=1` wählt das Testskript eine private Adresse des Testrechners für die beiden lokalen Testprofile aus. Für den Relay-Test auf macOS muss die Umgebungsvariable `TURNSERVER` auf die lokale ausführbare coturn-Datei zeigen. Geprüft wurde mit coturn 4.19.2, Python 3 und lsof. Die Daten für den Testzugang werden je Durchlauf neu erzeugt und per Pipe übergeben. Die Spielausgabe enthält weder den Server noch diese Testwerkzeuge.
