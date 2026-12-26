# Prismenspur · Prüfstand vom 22. Dezember 2026

> **Aktuelle Fassung vom 26. Dezember 2026** · [Bedienung und Bildvergleich](PROMPT.md) · [Umsetzung und Tests](docs/ARCHITEKTUR.md)
>
> SHA-256 der aktuellen `index.html` ist `043d4086c10c81d6b8897da3950c08bef3ebb6563f972b65cf4829c9f8104a5f`.
>
> Die Messwerte und Netzwerktests im ursprünglichen Bericht unten gelten für den damaligen Stand.

Die Ausgabe `Prismenspur.zip` enthält die selbstständige `index.html`. Die separat gelieferte Datei `Prismenspur.html` ist bytegleich. Der SHA-256-Wert der HTML-Datei lautet `3c95fe7b8a611aad733213c450e26e90fcd3b82c50cf8dde43beea3a2ec39b85`.

Gegenüber dem geprüften Stand `fd22ce4f3e477080ae1c9862089c29930647ba99` ändert die App ausschließlich den GitHub-Verweis. Spielablauf, Zugriff auf die geheime Folge, Speicher- und TURN-Einstellungen blieben unverändert.

## Nachtest der entpackten Ausgabe

Die Archivprüfung umfasste CRC, SHA-256 aller Nutzdateien und den Vergleich mit der Einzeldatei. Chromium und WebKit aktivierten das GitHub-Symbol auf der Startseite und während einer Partie. Beide Klicks zielten auf [GodModeAI2025/prismenspur](https://github.com/GodModeAI2025/prismenspur) mit `_blank`, `noopener` und `noreferrer`. Die Tests fingen die Navigation vor dem Netzaufruf ab. Eigentümer, Zieladresse und private Sichtbarkeit wurden separat über die GitHub-API geprüft.

| Prüfung | Beobachtung |
| --- | --- |
| Wertung | Alle 1.679.616 Paare aus je 1.296 Folgen und Proben stimmten mit einer unabhängig implementierten Referenz überein. Sie entfernt einzelne Vorkommen aus einer Liste. |
| Chromium 160 und WebKit 27.2 | Solo und Lokal bestanden. Unvollständige Reihen und Doppelklick kosteten keinen zusätzlichen Versuch. Sieg und Niederlage bei Probe zehn, Aufgabe, Rollenwechsel, Neuladen und Verwerfen funktionierten. |
| Sichtschutz | Vor der lokalen Übergabe verschwanden Auswahl, Entwurf und Vorlesetext. Der geprüfte Barrierefreiheitsbaum enthielt keine Folge. Textdownloads wurden vor und nach Ende eingelesen. |
| Speicherung | Nach einem erzwungenen Chromium-Tababsturz und nach Schließen des WebKit-Tabs waren Entwurf und Notizen wieder vorhanden. Bei gesperrtem Speicher blieb die Partie mit Warnung spielbar. |
| Bedienung | Wechsel der Stufe, Tasten, Tausch, Rücknahme, Leeren, Notizen, Regeln, Lautstärke, Stummschaltung, GitHub-Link und Ausweichwege bei fehlenden Browserfunktionen wurden bedient. |
| Darstellung | Beide Browser liefen bei 1380 × 900 und mit Touch-Emulation bei 320 × 568, 390 × 844 und 512 × 320. Start, Übergabe, Spiel, Notizen, Hilfe und Sieg wurden aufgenommen. Stichproben wurden visuell geprüft. |
| Netzduelle | Je Testlauf drei Runden und 60 ausgewertete Spielnachrichten. Sieg und Niederlage bei Probe zehn, bestätigte Aufgabe und zweimaliger Rollenwechsel. |
| Rückkehr | Trennung, neue Codes, wieder geladene Spielstände und ein absichtlich vor der Rückmeldung geschlossener Kanal wurden durchgespielt. Die offene Probe erschien einmal. Doppelte, veraltete und unvollständige Anfragen wurden verworfen. |
| Datenfluss | Das Prüfsystem untersuchte die gesendeten Nutzdaten und den ratenden Spielstand. Die Lösung erschien nur in den drei Abschlussmeldungen. Keine Verbindungsbeschreibungen im Spielstand. |

## Früherer Nachweis der Direktverbindung

Der ursprüngliche Direktnachweis bleibt unter dem Commit `d1d3afa98a6b6c92b944c3b2195ca013905dacf6` erhalten. Damals scheiterte die automatische lokale Namensauflösung. Playwright-WebKit lieferte keinen verwendbaren lokalen Host-Kandidaten.

Im Stand `fd22ce4` bestanden Chromium mit Chromium sowie Chromium mit Firefox 162 den Direktversuch mit manuell eingetragener privater IPv4-Adresse. Beide Seiten meldeten beim Aufbau und nach Wiederverbindungen jeweils `host/host`. Der aktuelle Nachtest war auf Loopback beschränkt. Es gab keinen erneuten LAN-Test.

## Freiwilliger eigener TURN-Dienst

Getrennte Browserprozesse mit separaten Profilen und unveränderten Netzwerkoptionen spielten über eine temporäre coturn-Instanz. Listener und Relay waren ausdrücklich an `127.0.0.1` gebunden. Der Test wählte freie UDP-Ports und beendete den Server nach jedem Lauf. In jeder Kombination meldeten die WebRTC-Statistiken auf beiden Seiten beim Start und bei zwei Wiederverbindungen `relay/relay`.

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
TEST_FAILURE=1 python3 tests/relay.py chromium webkit
python3 tests/relay.py chromium chromium
python3 tests/relay.py webkit chromium
python3 tests/relay.py webkit webkit
```

Für den Relay-Test auf macOS muss die Umgebungsvariable `TURNSERVER` auf die lokale ausführbare coturn-Datei zeigen. Geprüft wurde mit coturn 4.19.2, Python 3 und lsof. Die Daten für den Testzugang werden je Durchlauf neu erzeugt und per Pipe übergeben. Die Spielausgabe enthält weder den Server noch diese Testwerkzeuge.
