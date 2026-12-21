# Prismenspur

Vier Gläser, sechs Formen und zehn Versuche. Jede Probe liefert zwei Zahlen. Welche Gläser an der richtigen Stelle liegen, musst du selbst herausfinden.

## Öffnen

Entpacke das ZIP und öffne [index.html](index.html) per Doppelklick in einem aktuellen Browser. Du kannst diese eine Datei auch allein mitnehmen. Grafiken, Stile, Spiellogik und Klangerzeugung sind eingebettet. Für Solo und Lokal brauchst du weder Internet noch Anmeldung.

Wähle die Spielweise und die Stufe und drücke die große Starttaste. **Klassisch** erlaubt Wiederholungen in der Folge und in den Proben. Beim **Einstieg** darf jedes Glas nur einmal vorkommen. Eine Revanche behält die Stufe. Wechsle zur Startseite, um sie zu ändern.

## Die erste Probe

| Taste | Glas | Form |
| --- | --- | --- |
| 1 | Rubin | Raute |
| 2 | Honig | Sechseck |
| 3 | Jade | Dreieck |
| 4 | Azur | Kreis |
| 5 | Iris | Quadrat |
| 6 | Koralle | Stern |

Tippe Gläser an oder drücke die Zifferntasten. Für einen Austausch wählst du zuerst eine besetzte Stelle und danach eine andere Stelle. Für einen Ersatz wählst du eine Stelle und dann ein Glas. Bei ausgeschalteten Wiederholungen tauscht ein schon vorhandenes Glas seinen Platz mit der Auswahl.

- **← / →** wechseln die Stelle. Mit **Umschalt** bewegst du das Glas.
- **Rücktaste** entfernt ein Glas. **⌘/Strg + Z** nimmt den letzten Bearbeitungsschritt zurück. Das funktioniert auch nach dem Leeren einer Reihe.
- **Tab** bewegt den Fokus. **Leertaste** oder **Enter** betätigt die fokussierte Taste. **Esc** schließt einen Dialog.
- **Prüfen** wertet erst eine vollständige Reihe. Eine richtige zehnte Probe gewinnt.
- **Notizen** streicht Gläser für einzelne Stellen. Jede Markierung ist deine eigene Vermutung. Du kannst ein gestrichenes Glas weiterhin einsetzen.
- Über den Lautsprecher regelst du die Lautstärke oder schaltest den Ton aus. Die Gläser lassen sich auch an Form und Gravur unterscheiden. Die Einstellung „Bewegung reduzieren“ des Systems unterbindet das Funkeln.

## Was verraten die Zahlen?

**Exakt** zählt zuerst alle richtigen Gläser an der richtigen Stelle. Diese Paare sind verbraucht. **Versetzt** zählt für jedes übrige Glas die kleinere seiner beiden Anzahlen in Folge und Probe. Das Blatt nennt nur die Summen.

Geheim liegen **Rubin · Jade · Rubin · Azur**. Du probierst **Rubin · Rubin · Honig · Rubin**. Der erste Rubin sitzt genau richtig. Für die beiden übrigen Rubine deiner Probe ist nur noch ein geheimer Rubin übrig. Honig fehlt. Du erhältst **1 exakt und 1 versetzt**.

Im Probenblatt steht der jüngste Versuch oben. Der Pfeil speichert die geprüften Reihen und Trefferzahlen als Text. Erst nach Sieg, Niederlage oder bestätigter Aufgabe enthält die Datei die Lösung. Notizen bleiben auf dem Gerät.

## Spielweisen

**Solo** zieht die Folge im Browser. **Lokal** spielt ihr an einem Gerät. Person 1 legt die Gläser, während Person 2 wegschaut. Erst nach „Versiegeln“ und der verdeckten Übergabe übernimmt Person 2. Die Revanche vertauscht die Rollen. Am gemeinsamen Gerät können Personen mit Zugriff auf den Browser oder Speicher die Folge absichtlich nachsehen.

### Zwei Geräte

Verwendet zwei unabhängige Browserprofile oder Geräte im selben vertrauenswürdigen lokalen Netz. Öffnet dieselbe Ausgabe auf beiden Seiten. Die erste Seite bestimmt die Stufe.

1. Wählt „Zwei Geräte“ und „Geräte verbinden“. Gerät 1 erstellt die Einladung und reicht den ganzen Code an Gerät 2 weiter.
2. Gerät 2 nimmt die Einladung an, fügt den Code ein und erstellt die Antwort. Übermittelt den Antwortcode zurück. Falls automatisches Kopieren gesperrt ist, markiert die App den Text zum manuellen Kopieren.
3. Gerät 1 fügt die Antwort ein und wählt „Verbinden“. Die Codes sind kurzlebig und enthalten Verbindungsdaten. Teilt sie nur miteinander. Beachtet auch den Verlauf eurer Zwischenablage.
4. Gerät 1 versiegelt die Folge. Gerät 2 legt seine Proben. Das setzende Gerät wertet aus. Bei Zustimmung beider Seiten wechselt die Revanche die Rollen. Gerät 1 bleibt für Einladungen zuständig.
5. Nach einer Trennung oder einem Neuladen öffnet dieselben Dateien in denselben Profilen. Gerät 1 erstellt eine neue Einladung. Gerät 2 fügt sie im gespeicherten Spiel ein. Die offene Probe und der Verlauf werden abgeglichen. Ihr braucht beide Spielstände.

Die App nutzt WebRTC ohne externe STUN-, TURN- oder Signalisierungsserver. Browser und Netzwerk müssen eine direkte Verbindung zulassen. Bei blockierten lokalen Gerätenamen tauscht ihr **neue** Codes aus. Öffnet „Falls die Verbindung scheitert“ und tragt vor dem Kopieren jeweils die **eigene private IPv4-Adresse** aus den WLAN-Einstellungen ein. Sie ersetzt einen lokalen Gerätenamen im jeweiligen Code. Die App ermittelt diese Adresse nicht selbst. Wenn der Browser gar keine Adresse bereitstellt oder das Netz Geräte isoliert, probiert einen anderen Browser oder spielt „Lokal“.

## Speichern und Beenden

Der lokale Browserspeicher hält einen Spielstand je Datei und Profil sowie die Einstellungen. Nutze pro Profil nur ein Fenster für diese Partie. Bei gesperrtem Speicher weist ein Hinweis auf den flüchtigen Stand hin. Private Fenster, verschobene Dateien und gelöschte Browserdaten können die Fortsetzung verhindern. Über „Start“ und „Spiel verwerfen“ löschst du eine laufende Partie ohne Auflösung. Der Wechsel zur Startseite nach Rundenende entfernt die abgeschlossene Partie. Die Einstellungen bleiben erhalten.

Die Verbindungsbeschreibungen, Codes und WLAN-Eingaben werden von der App nicht im Spielstand gespeichert. Nur die Spielkennung, Rundennummer und Rollen verbinden die gespeicherten Spielstände. Die ratende Seite erhält vor dem Ende weder Lösung noch Entwurf der setzenden Seite. Das Duell setzt faire Mitspielende voraus. Manipulierte Clients sind keine vertrauenswürdigen Schiedsrichter.

[Quellen und Rechte](LIZENZ.md) · [Prüfnachweis und Grenzen](PRUEFUNG.md)
