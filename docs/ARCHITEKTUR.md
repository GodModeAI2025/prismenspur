# Architektur von Prismenspur

## Grafik und Steuerung · 26. Dezember 2026

Die äußersten Gläser, die Farbauswahl und der Projektlink bleiben auch im Querformat erreichbar. Safari grenzt die Breite direkt auf den sicheren Bereich ein. Bei der Prüfung im iPhone-Simulator blieben dadurch 734 von 852 CSS-Pixeln für die Seite. Die Größenregeln gehen von dieser nutzbaren Breite aus.

Die Gläser sind skalierbare SVG-Formen in HTML-Schaltflächen. Während des Ziehens ändert sich nur die Zielmarkierung. Erst das Loslassen in einem Fach bestätigt den Tausch. Ein anschließendes Klickereignis löst keine zweite Auswahl aus.

Ein Glas kann aus der Palette kommen oder bereits in der Reihe liegen. Das Ziel entscheidet über Einsetzen und Tauschen. Beim Abbruch bleibt die Probe erhalten.

Die Umsetzung liegt in [`src/app.js`](../src/app.js), [`src/art.js`](../src/art.js), [`src/style.css`](../src/style.css).

Die [Vergleichsbilder und die Prüfschritte](../PROMPT.md#bildvergleich) gehören zur Dokumentation. Das Spiel lädt das GIF nie. Die Tests öffneten die HTML-Datei lokal und über HTTP in Chromium, Firefox und WebKit. Die schmale Ansicht ist eine Simulation.

Die Hinweise aus [Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) und [GameDev Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) wurden für die Reihenfolge der Prüfung genutzt. Erst eine Spielaktion ausführen, dann Eingabe und Rückmeldung getrennt beurteilen. Die vorhandenen Browserprüfungen übernehmen die Wiederholung. Dafür braucht die Spielseite keinen zusätzlichen Dienst.
