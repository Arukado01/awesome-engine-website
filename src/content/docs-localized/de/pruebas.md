---
title: Tests der Engine
description: Die Tests mit CMake und CTest ausführen und den Umfang jeder Suite nachlesen.
order: 10
category: Tests
---

<span id="compilar-y-ejecutar-las-pruebas" aria-hidden="true"></span>

## Tests bauen und ausführen

Aktiviere im Repository-Stammverzeichnis die Tests in CMake, baue das Projekt und starte CTest.

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON
cmake --build Build --parallel
ctest --test-dir Build --output-on-failure --no-tests=error
```

<span id="suites-disponibles" aria-hidden="true"></span>

## Verfügbare Testsuiten

<span id="colisiones-2d" aria-hidden="true"></span>

### 2D-Kollisionen

Sechs Fälle prüfen Überschneidung, getrennte Boxen, anfängliche Überlappung, einen Treffer bei Bewegung, eine Bewegung ohne Treffer und eine Eckberührung.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_collision_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_collision_tests --parallel
ctest --test-dir Build -R '^core[.]collision(\.|$)' --output-on-failure --no-tests=error
```

Um nur den Haupttest (ohne den Negativtest) auszuführen, verwenden Sie `-R '^core[.]collision$'`.

`core.collision` prüft die sechs Fälle ohne Fenster. `core.collision.detects_failure` löst mit `AE_TEST_FORCE_FAIL` einen Fehler aus und prüft, ob das Programm einen Exitcode ungleich null liefert.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/Core/CollisionTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### Sprite-Animation

Zehn Fälle prüfen den Anfangszustand, das Fortschreiten der Frames, eine komplette Schleife, das Ende des `Once`-Modus, das Pausieren und Fortsetzen, das Zurücksetzen, den Abbruch des Fortschritts über einen Callback, das Rechteck jedes Frames, ungültige Parameter und den Moduswechsel.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_sprite_animator_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` prüft die zehn Fälle ohne Fenster: Er spielt im `Loop`- und `Once`-Modus, behält beim Pausieren den Frame-Anteil, ignoriert ungültige Dauern oder Geschwindigkeiten und berechnet das Rechteck des aktiven Frames mit `FrameRect`.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/Core/SpriteAnimatorTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### Speichern und Persistenz

Dreiundzwanzig Fälle prüfen SaveManager, jeder in einem eigenen temporären Verzeichnis:

- **Schlüssel:** der Start ohne Datei oder mit einer leeren Datei, erhaltene Schlüssel beim Ändern und das Löschen unter mehreren Schlüsseln. Das Löschen des letzten Schlüssels und `Clear` bleiben nach dem erneuten Öffnen erhalten.
- **Schreiben:** `Flush` schreibt sofort und rührt die Festplatte nicht an, wenn keine Änderungen ausstehen. Eine `Save.json` im bisherigen Format wird Byte für Byte identisch zurückgeschrieben.
- **Fehler:** Eine beschädigte oder abgeschnittene `Save.json` oder eine, die kein Objekt enthält, bleibt erhalten und wird nicht überschrieben; die temporäre Datei, die ein abrupter Abbruch hinterlässt, wird nie gelesen. Lässt sich die temporäre Datei nicht schreiben oder ist die Sperre belegt, bleibt der vorherige Spielstand unverändert. Text, der kein UTF-8 ist, liefert einen Fehler, ohne das Programm zu beenden.
- **Slots:** versionierte Dokumente getrennt von `Save.json`, ältere und neuere Versionen, beschädigte Slots, Sperren pro Slot und abgelehnte Namen. Der letzte Fall prüft, dass mit einem anderen Stammordner alles in diesem Ordner gespeichert wird.

Zwei Fälle werden nur unter Windows kompiliert: ein Ersetzen, das scheitert, weil die Datei schreibgeschützt oder in einem anderen Programm geöffnet ist, und eine `Save.json`, die existiert, aber nicht gelesen werden kann. In beiden Fällen bleibt die vorherige Datei erhalten.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_save_manager_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` prüft die Fälle ohne Fenster und berührt nie deine echte `Content/Save.json`.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/Core/SaveManagerTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### Konfiguration der Engine

Fünf Fälle prüfen das Laden von `Config.json` über Fixtures, die mit der Variable `AE_CONFIG_CASE` gewählt werden: das Szenario `valid` deckt eine vollständige Datei mit zwei Spielen und einem 60-FPS-Limit ab; das Szenario `minimal` bestätigt die Standardwerte, darunter 120 FPS und einen 24-px-Cursor; `invalid` liest einen abgeschnittenen JSON: Die Diagnose zeigt, wo er bricht, und der Start wirft keine Ausnahme; `types` erzeugt eine Diagnose pro Feld mit Name und Ursache und behält das Gültige; und `missing` startet ohne `Config.json`: Eine Diagnose nennt den Pfad, und die Engine verwendet die Standardwerte.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_engine_config_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Alle fünf Fälle laufen ohne Fenster. Jeder liest die `Content/Config.json` seines Ordners in `Tests/Fixtures/Config`, außer `missing`, das im Stamm dieses Ordners startet, wo es kein `Content/` gibt.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/EngineConfigTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### Ressourcen-Cache

Vier Fälle prüfen ResourceManager mit Dateien, die in einem temporären Verzeichnis vorbereitet werden:

- Eine fehlende oder beschädigte Textur liefert bei jedem Versuch `nullptr` und wird geladen, sobald die Datei repariert ist.
- Derselbe Name liefert immer denselben Zeiger, auch wenn Dutzende weitere Texturen hinzukommen, und eine Textur im Cache liest die Festplatte nicht erneut.
- Schriftarten erfüllen denselben Vertrag und erzeugen weiterhin Glyphen, nachdem sie in den Cache aufgenommen wurden.
- Sounds, die fehlgeschlagene Ladevorgänge bereits wiederholten, bleiben als Regressionstest abgedeckt.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_resource_manager_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

Anders als die übrigen Suiten erzeugt `core.resource_manager` Texturen und Glyphen mit OpenGL. Deshalb trägt sie die Labels `integration` und `graphics` statt `headless`. Um nur die Tests auszuführen, die keine Grafik brauchen, filtere nach Label:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### Eingabe und Flanken

Neunzehn Fälle prüfen InputManager ohne Fenster:

- **Flanken:** `Pressed` bedeutet weiterhin den aktuellen Zustand eines gebundenen Steuerelements; Gedrückthalten löst eine einzelne Flanke aus, Loslassen die austretende, und Drücken und Loslassen zwischen zwei Frames wird beobachtet. Mehrere Drückaktionen im selben Frame lösen die Aktion nur einmal aus, und bei zwei gebundenen Tasten wiederholt die zweite die Flanke nicht, solange die erste gehalten wird.
- **Geräte:** Maus und Gamepad erzeugen Flanken mit ihren Ereignissen, genau wie die Tastatur; das Abziehen des Gamepads bei gedrückter Taste lässt die Aktion los, und die Achsen erzeugen Flanken beim Überschreiten des Schwellwerts in beide Richtungen.
- **Mausrad:** die Radbewegungen des Frames addieren sich, vertikal und horizontal bleiben getrennt, und alles kehrt im nächsten Frame auf null zurück.
- **Pause:** bei offenem Menü oder ohne Fokus antwortet alles neutral und Eingehendes wird nicht gespeichert; nach der Pause ist ein neues Drücken wieder eine Flanke, und Loslassen während der Pause ist nie eine. Wiederholtes `SetPaused` mit demselben Wert löscht nichts.
- **Bindungen:** das Binden eines bereits gedrückten Steuerelements erzeugt keine falsche Flanke, ein ungebundenes Steuerelement aktiviert nichts, und `Clear` entfernt Bindungen, Flanken und Rad, damit die nächste Szene sauber startet. Eine Flanke überlebt keinen Frame, in dem die Szene nicht aktualisiert wird.
- **Relative Maus:** die Bewegung addiert sich im Frame, kehrt im nächsten auf null zurück und ist in der Pause neutral. Der Standardkonstruktor liest die echte Hardware ohne Fenster.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_input_manager_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` prüft die neunzehn Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/InputManagerTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### Szenenwechsel

Vier Fälle prüfen die Namensvalidierung in SceneManager: ohne Register wird jeder Name akzeptiert, wie bisher, und der erste Wechsel des Frames gewinnt; mit Register wird ein unbekannter Name abgelehnt, ohne einen gültigen Wechsel desselben Frames zu blockieren; der Name unterscheidet Groß- und Kleinschreibung, `runner` ist also nicht `Runner`; und ein Neustart vor der ersten Szene plant keinen leeren Namen.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_scene_manager_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` prüft die vier Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/SceneManagerTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### Bestätigung des Anzeigemodus

Acht Fälle prüfen den Anzeigewechsel mit Bestätigung: Bestätigen vor der Frist behält den neuen Modus, und nichts bleibt ausstehend; Abbrechen stellt den vorherigen Modus wieder her, und das Verstreichen der Frist macht das ebenso, wobei vor der Frist nichts passiert. Bei pausiertem Spiel läuft nur die Echtzeituhr, sodass die Frist dennoch verstreicht. Eine zweite Anfrage vor der Bestätigung behält den zuletzt bestätigten Modus, und ohne Ausstehendes liefern Bestätigen, Abbrechen oder Verstreichen nichts. Der Modus wird in `Save.json` gespeichert: das Format läuft hin und zurück, und das in vorhandenen Spielständen wird gelesen, während ein Wert in anderem Format nicht interpretiert wird und die Engine im Fenstermodus bleibt.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_display_settings_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` prüft die acht Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/DisplaySettingsTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### Anpassung der Ansicht

Sechs Fälle prüfen, wie der Inhalt ins Fenster passt: ohne ganzzahlige Skalierung ist die Anpassung bei jeder Größe identisch zur bisherigen; mit ganzzahliger Skalierung misst der Inhalt ein exaktes Vielfaches des Designs und beginnt auf einem ganzen Pixel; passt das Design nicht einmal bei Skalierung 1, kommt die übliche fraktionale Anpassung zum Einsatz, und ein minimiertes Fenster liefert die Standardansicht, ohne durch null zu teilen. Picking funktioniert in beiden Modi —Ecken und Mitte des Inhalts sind die Designkoordinaten— und ein nicht quadratisches Design respektiert die kürzere Achse.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_view_fit_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` prüft die sechs Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/ViewFitTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### Sechseckraster

Sechs Fälle prüfen die Werkzeuge für Sechseckraster: die kubische Distanz ist bei sich selbst null, symmetrisch und mit dem erwarteten Wert identisch; die Nachbarn folgen der historischen Reihenfolge, alle verschieden und einen Schritt entfernt; eine Drehung führt jede Richtung zur nächsten der Reihenfolge, sechs Drehungen kehren zum Anfang zurück, negative laufen rückwärts, und die Distanz zum Ursprung ändert sich nicht. Die Drehung kontinuierlicher Positionen entspricht der der Zellen, und Zellen sortieren nach `q` und dann nach `r`, dem Entscheidungskriterium der Suchen.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_hex_grid_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` prüft die sechs Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/HexGridTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### Gewichtete Suche

Zwölf Fälle prüfen die Suche mit Kosten über das Raster: ein Gleichstand zweier Routen entscheidet die historische Reihenfolge, und zwei Ausführungen liefern dasselbe; jede erreichbare Zelle hat eine kontinuierliche Route, deren Kosten mit dem registrierten übereinstimmen; eine blockierte Zelle erzwingt einen Umweg, und die Route betritt sie nie, während eine isolierte Zelle existiert, aber nicht erreicht wird, sodass ein unerreichbares Ziel abgelehnt wird. Radius null liefert nur die Startzelle mit Kosten null; ein unzureichendes Budget lässt ein Ziel mit Kosten 3 bei 2 draußen und bei 3 drinnen; Kosten pro Einheit bremsen die Infanterie im Wald, nicht den Reiter, und jeder wählt seine Route. Kosten null sind erlaubt und beenden die Suche; negative Kosten gelten als Blockierung, und negative Distanzen erscheinen nicht; eine unregelmäßige Karte mit Löchern wird umgangen, ohne die Kohärenz zu verlieren; enorme Kosten überlauf nicht den Integer, und der Wiederaufbau mit unvollständigen Daten erfindet keine Routen.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_weighted_search_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` prüft die zwölf Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/WeightedSearchTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### Axonometrische Projektion

Sieben Fälle prüfen die axonometrische Projektion: mit der historischen Basis stimmt das Ergebnis mit der Formel von Plaguefront überein; Hin- und Rückweg über die sechs Orientierungen und mit Zoom holt den Punkt mit einem Fehler unter einem Pixel zurück, und sechs Drehungen liefern exakt die Ausgangsbasis. Die Umkehrung entspricht der von Plaguefront —`q = x / 30`, `r = (y + 6h - 14q) / 28`— und hängt von der Höhe ab: derselbe Pixel landet an einem anderen Punkt, wenn eine andere Höhe angenommen wird. Basen, die nicht invertierbar sind, werden mit der richtigen Ursache abgelehnt, und eine sehr flache, aber gültige Basis wird akzeptiert, mit Höhen, die nichts bewegen können, wie die Draufsicht.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_axonometric_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` prüft die sieben Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/Axonometric2DTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)
