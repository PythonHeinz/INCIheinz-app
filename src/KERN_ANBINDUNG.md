# KERN_ANBINDUNG – INCIheinz-Seite (Strang INCIheinz-Fundament)

Gegenstück zu `docs/agent/ANFRAGE_INCIheinz_Fundament.md` im Repo PythonHeinz/AIUIheinz (angelegt 01.12.2026, Commit d55d01d). Dort stehen die Fragen an AIUIheinz; hier steht, was INCIheinz selbst tut und was es braucht.

## 1 Korrektur der bisherigen Annahme
KONZEPT_FUNDAMENT.md ging davon aus, AIUIheinz habe nur einen reservierten Medienspeicher. Tatsächlich gibt es dort `lib/providers.js` (Bilder, `vision()`, Google nativ), `lib/shared/medien.js`, `bild.js`, `erzeugen.js`, `kosten.js`. Entscheidung 6b („dieser Strang baut Medienverwaltung, Bild-Eingabe, JSON-Modus, Zeitgrenze, `generateImage` im Kern-Repo“) wird dadurch zu: **Kern aus AIUIheinz herauslösen (Strang AIUIheinz-Kern), INCIheinz liefert Anforderungen und Vorlagen**. INCIheinz baut keinen zweiten Anbieter-Code. Das ist eine Änderung an Beschluss 6b und liegt beim Entwickler (er hat den Weg über AIUIheinz am 01.12.2026 ausdrücklich gewählt).

## 2 Was INCIheinz liefert
- Anforderungsliste (Abschnitt 3 der Anfrage), Fehlercodes und Testfälle aus `js33.js` (`kiCall`/`kiRaw`: aus, key, modell, limit, dienst, leer, zeit, netz, zu-lang, format; 10 Aufrufstellen).
- `src/lib/medien.js` und der Medienteil von `src/lib/speicher.js` als getestete Vorlage für zwei Größen (480/1600) und optionales Original, mit Speicher als Adapter.
- Scanner-Beispiele (Rohstoff, Rezept) für den JSON-Modus, sobald Phase 5 beginnt.

## 3 Was INCIheinz vom Kern erwartet
`callModel` (JSON-Modus mit Schema, Bilder, Zeitgrenze, Abbruch, einheitliche Fehlercodes), Anbieter- und Modelllisten, Bild lesen und erzeugen, Medien mit Adapter. Keine Oberflächen; keine Abhängigkeit von `HeinzStore` und von `window`-Globalen.

## 4 Reihenfolge auf der INCIheinz-Seite
3c Modulumbau → 3d Katalog als Datei, Service Worker an Version gebunden → **Phase 4 Kern einbinden (braucht den Kern)** → 4b Termdatenbank → 5 Scanner. Bis zur Phase 4 hängt nichts von AIUIheinz ab; der Strang INCIheinz-Fundament liest die Antworten im Abschnitt „Antworten“ der Anfrage, bevor er Phase 4 beginnt.

## 5 Für den Entwickler
Nächster Schritt in AIUIheinz: im Root-Strang die Anfrage lesen und entscheiden, ob der Strang `AIUIheinz-Kern` angelegt wird (Startsatz steht in der Anfrage). Das Repo `heinz-kern` bleibt bis dahin leer.
