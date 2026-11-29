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

Fünf Fälle prüfen das Laden von `Config.json` über Fixtures, die mit der Variable `AE_CONFIG_CASE` gewählt werden: das Szenario `valid` deckt eine vollständige Datei mit zwei Spielen und einem 60-FPS-Limit ab; das Szenario `minimal` bestätigt die Standardwerte, darunter 120 FPS und einen 24-px-Cursor; `invalid` liest einen abgeschnittenen JSON: Die Diagnose zeigt, wo er bricht, und der Start wirft keine Ausnahme; `types` erzeugt eine Diagnose pro Feld mit Name und Ursache und behält das Gültige; und `missing` startet ohne `Config.json`: Eine Diagnose nennt den Pfad, und die Engine verwendet die Standardwerte. In allen fünf steht der Eintrag des generierten Registers —hier ein Double, `ProjectRegistryStub.cpp`— im Menü hinter denen aus `Config.json`.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_engine_config_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Alle fünf Fälle laufen ohne Fenster. Jeder liest die `Content/Config.json` seines Ordners in `Tests/Fixtures/Config`, außer `missing`, das im Stamm dieses Ordners startet, wo es kein `Content/` gibt.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/Core/EngineConfigTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/CMakeLists.txt)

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

Anders als die übrigen Suiten erzeugt `core.resource_manager` Texturen und Glyphen mit OpenGL. Deshalb trägt sie die Labels `integration` und `graphics` statt `headless`. Um nur die `headless`-Tests auszuführen, die keine Grafik brauchen, filtere nach Label:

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

<span id="rejilla-del-menú" aria-hidden="true"></span>

### Menüraster

Fünf Fälle prüfen `LayoutButtons`, das die Schaltflächen des Menüs verteilt: Ohne Spiele liefert es ein leeres Raster, ohne Spalten und ohne Division durch null; ein Spiel belegt eine einzige zentrierte Spalte, bei (400, 432) im Fenster mit 800 × 800; acht Spiele bilden zwei Spalten und vier Zeilen, mit der fünften Schaltfläche —Runner im Menü der Demos— bei (213.3, 510.2); neun fügen eine fünfte Zeile hinzu, deren letzte Schaltfläche in der ersten Spalte steht; und bei 1 bis 20 Spielen, auch in einem Fenster mit 1280 × 720, ist alles endlich, passt ins Fenster und liegt unter dem Kopfbereich. Jede Schaltfläche bleibt mit mindestens `CARD_PADDING` Abstand innerhalb der Karte.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_menu_layout_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` prüft die fünf Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/MenuLayoutTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### Projektregister

Zwei Fälle prüfen die Brücke zwischen der Engine und dem Register, das `ae-project` generiert, mit einem Double statt der generierten Tabelle: Wird derselbe Name zweimal registriert, schlägt das mit einem Fehler fehl, der ihn nennt, und die bereits registrierte Szene bleibt erhalten; die Katalogsuche nach `projectId` ist exakt, unterscheidet Groß- und Kleinschreibung und meldet ohne Zeile, dass das Projekt keinen Katalog hat.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_project_registry_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` bindet die Bibliothek der Engine ein und prüft die beiden Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/ProjectRegistryTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### Engine-Grenze

Ein CMake-Skript prüft, dass die Engine nicht wieder Spiele enthält: Es schlägt fehl, wenn in `Games/` irgendeine Datei liegt, wenn `Content/` etwas außerhalb der Engine-Basis ablegt —Konfiguration, Schrift, Theme, Shader, Icon, Hintergrund, Menümusik, Screenshot-Sound und README-Bilder— oder wenn eine Quelle aus `Engine/` den Header eines der neun Spiele einbindet. `Save.json`, Screenshots und Slots werden ignoriert, weil es lokale Dateien des Nutzers sind.

Es gibt nichts zu bauen: Die Prüfung läuft mit `cmake -P`, daher genügt der Filter nach Namen.

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` prüft den Baum der Engine. `engine.boundary.detects_failure` führt dasselbe Skript auf einem Fixture mit einer Datei in `Games/` aus und prüft, dass es fehlschlägt, damit die Prüfung kein falsches Grün liefern kann.

[Prüfskript](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Boundary/CheckEngineBoundary.cmake) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### Projektgenerator

Sieben Gruppen von Fällen prüfen die Bausteine von `ae-project`, ohne Projekte anzulegen:

- **Hashes und Texte:** SHA-256 mit den offiziellen Vektoren aus FIPS 180-4 sowie als ASCII-Literale maskierte Texte, die kompiliert die ursprünglichen Bytes wiedergeben. Auch Namen, die als CMake-Ziel taugen, etwa `demos`, werden erkannt.
- **Katalog:** Der veröffentlichte bietet `minimal@1` an, markiert die taktischen Profile als geplant und reserviert die Namen der Demos nicht mehr, auch wenn ein Katalog weiterhin geerbte Szenen deklarieren kann; ein defekter Eintrag wird erkannt, auch wenn ihn keine Szene nutzt.
- **Auflösung:** Jede Fähigkeit erscheint nur einmal und nach ihren Abhängigkeiten, die Reihenfolge von `--enable` ändert das Ergebnis nicht, und Konflikte, fehlende oder geplante Module, geplante Profile und unbekannte Versionen werden abgelehnt.
- **Deskriptor v1:** Reservierte IDs, Gerätenamen, abweichende Groß- und Kleinschreibung und IDs, die nicht zu ihrer Datei passen, werden abgelehnt; geprüft werden auch UTF-8-Texte, Paare, Asset-Pfade und `menu.order`, eine ganze Zahl von 1 bis 999 zwischen `visible` und `title`, und ein gültiger Deskriptor wird mit denselben Bytes neu geschrieben.
- **Generiertes Register:** öffentliche und verborgene Szenen, maskierte Literale, stabile Bytes und Schaltflächen in der Reihenfolge von `menu.order`, die übrigen danach nach ID und ohne die verborgenen.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_project_generator_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` prüft die Fälle ohne Fenster und bindet nur den Kern des Werkzeugs ein, `ae_project_core`, nie die Engine.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/GeneratorTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### Veröffentlichung von Projekten

Neun Gruppen von Fällen veröffentlichen echte Projekte, jedes in seinem eigenen temporären Verzeichnis:

- **Wiederholen und bewahren:** Ein erneutes `create` ändert nichts und respektiert die Änderungen des Autors, und ein Stammverzeichnis mit eigener `CMakeLists.txt` behält sie.
- **Name und Reihenfolge:** `--project` benennt das CMake-Projekt und die ausführbare Datei eines neuen Stammverzeichnisses, und `--order` legt die Position der Schaltfläche fest; eine doppelte Position ist ein Konflikt, bevor etwas geschrieben wird, eine von Hand bearbeitete erkennen `validate` und `registry`, und Namen, die CMake, die Engine oder Windows reservieren, werden abgelehnt.
- **Konflikte:** Dieselbe ID mit anderem Profil oder anderen Optionen oder eine fremde Datei auf einem beanspruchten Pfad liefert einen erklärten Konflikt, ohne etwas zu schreiben.
- **Unterbrechungen:** Ein Abbruch nach einem beliebigen Schritt hinterlässt beim erneuten Versuch genau ein vollständiges Projekt; vor dem Deskriptor gelangt keine halbfertige CPP-Datei in den Build, und was der Autor zwischendurch bearbeitet hat, bleibt erhalten.
- **Nebenläufigkeit:** Zwei Autoren, die gleichzeitig dieselbe ID anlegen, erhalten ein vollständiges Projekt oder einen erklärten Konflikt, und `add-part` erkennt gleichzeitige Schreiber und erholt sich nach einem Abbruch.
- **Register:** `registry` schreibt stabile Bytes, blendet die Schaltfläche eines Projekts bei `menu.visible` mit `false` aus, ohne seine Szene zu entfernen, löscht die abgeleiteten Dateien eines zurückgezogenen Deskriptors und scheitert, bevor eine ungültige Menge veröffentlicht wird.
- **Charakterkatalog:** Der Verweis im Deskriptor wird abgelehnt, solange `character-2d` geplant bleibt.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_project_publish_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` prüft die Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/PublishTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### Befehle von ae-project

Ein vollständiger Durchlauf startet das frisch kompilierte `ae-project` als eigenen Prozess: `list --all`, `describe` und `plan`, das nichts schreibt und die mit `--order` und `--project` gesetzte Position und das Projekt zeigt; ein `create`, das nach seinem vierten Schritt hart abgebrochen wird und sein Journal hinterlässt, ohne die Sperre zu halten; den erneuten Versuch, der es mit denselben Bytes wie eine ununterbrochene Erstellung wiederherstellt; und danach `add-part`, `validate --all` und `registry`. Außerdem prüft er die Exitcodes: 2 bei einem Konflikt, mit unveränderten Dateien, und 1 bei einer ID, die mit der Engine kollidiert, einem geplanten Profil oder einem `--order`, das keine Zahl ist.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_project_cli_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` startet Prozesse und trägt deshalb das Label `integration` statt `headless`. Der Abbruch wird über die Variable `AE_PROJECT_FAIL_AFTER_STEP` ausgelöst, die es nur für die Tests gibt. Um die drei Generator-Suiten auf einmal auszuführen:

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/CliTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)
