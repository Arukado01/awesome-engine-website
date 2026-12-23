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

Die Suiten des Editors und von CharacterLab gibt es mit `AE_BUILD_EDITOR`, das eingeschaltet ist, wenn die Engine das Hauptprojekt ist. Die Netzwerk-Suiten gibt es nur mit dem optionalen Netzwerk:

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON -DAE_ENABLE_LAN=ON
```

So registriert CTest unter Windows 137 Tests. Einige Suiten werden nur unter Windows gebaut, und ihr Abschnitt sagt das. Die Netzwerk-Suiten lauschen und senden nur auf `127.0.0.1`; nur die optionalen Beispiele gehen ins Internet, und das nur mit `AE_TEST_NETWORK=1`.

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

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/CollisionTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### Sprite-Animation

Zehn Fälle prüfen den Anfangszustand, das Fortschreiten der Frames, eine komplette Schleife, das Ende des `Once`-Modus, das Pausieren und Fortsetzen, das Zurücksetzen, den Abbruch des Fortschritts über einen Callback, das Rechteck jedes Frames, ungültige Parameter und den Moduswechsel.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_sprite_animator_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` prüft die zehn Fälle ohne Fenster: Er spielt im `Loop`- und `Once`-Modus, behält beim Pausieren den Frame-Anteil, ignoriert ungültige Dauern oder Geschwindigkeiten und berechnet das Rechteck des aktiven Frames mit `FrameRect`.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SpriteAnimatorTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### Speichern und Persistenz

Fünfundzwanzig Fälle prüfen den SaveManager, jeder in einem eigenen temporären Verzeichnis:

- **Schlüssel:** der Start ohne Datei oder mit einer leeren Datei, Schlüssel, die beim Ändern erhalten bleiben, und das Löschen eines Schlüssels unter mehreren. Das Löschen des letzten Schlüssels und `Clear` bleiben nach dem erneuten Öffnen erhalten.
- **Schreiben:** `Flush` schreibt sofort und rührt die Festplatte nicht an, wenn keine Änderungen ausstehen. Eine `Save.json` im vorherigen Format wird bytegenau gleich zurückgeschrieben.
- **Fehler:** Eine beschädigte oder abgeschnittene `Save.json` oder eine, die kein Objekt enthält, bleibt erhalten, ohne überschrieben zu werden, und die temporäre Datei, die ein abrupter Abbruch hinterlässt, wird nie gelesen. Lässt sich die temporäre Datei nicht schreiben oder ist die Sperre belegt, bleibt der vorherige Spielstand unverändert. Ein Text, der kein UTF-8 ist, liefert einen Fehler, ohne das Programm zu beenden.
- **Slots:** versionierte Dokumente getrennt von `Save.json`, alte und zukünftige Versionen, beschädigte Slots, Sperren pro Slot und abgelehnte Namen. Mit einem anderen Stammordner wird alles in diesem gespeichert.
- **Abfragen:** Werkzeuge lesen die Schlüssel im Speicher, was noch geschrieben werden muss, und die Slots, ohne die Festplatte anzurühren.

Drei Fälle werden nur unter Windows gebaut: ein Ersetzen, das fehlschlägt, weil die Datei schreibgeschützt oder in einem anderen Programm geöffnet ist, eine `Save.json`, die ein anderes Programm nur einen Augenblick öffnet, etwa ein Virenscanner, der gerade Geschriebenes prüft, und eine `Save.json`, die existiert, sich aber nicht lesen lässt. Schlägt das Ersetzen fehl oder lässt sich die Datei nicht lesen, bleibt die vorherige erhalten; öffnet ein anderes Programm sie einen Augenblick, wartet das Speichern, bis es sie freigibt.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_save_manager_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` prüft die Fälle ohne Fenster und rührt deine echte `Content/Save.json` nie an.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SaveManagerTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### Konfiguration der Engine

Fünf Fälle prüfen das Laden von `Config.json` mit Fixtures, die über die Variable `AE_CONFIG_CASE` gewählt werden: Das Szenario `valid` deckt eine vollständige Datei mit zwei Spielen und einem Limit von 60 FPS ab; das Szenario `minimal` bestätigt die Standardwerte, darunter 120 FPS und einen Cursor von 24 px; `invalid` liest ein abgeschnittenes JSON: Die Diagnose zeigt, wo es bricht, und der Start wirft keine Ausnahme; `types` erzeugt pro Feld eine Diagnose mit seinem Namen und der Ursache und behält, was gültig ist; und `missing` startet ohne `Config.json`: Eine Diagnose nennt den Pfad, und die Engine verwendet die Standardwerte. In allen fünf bleibt der Eintrag aus der generierten Registry —hier ein Platzhalter, `ProjectRegistryStub.cpp`— im Menü hinter denen aus `Config.json`.

Das Szenario `valid` prüft außerdem die Startszene und die minimale Fenstergröße, die das Projekt angibt, beide optional und mit Diagnose, wenn sie falsch geschrieben sind; den Titel, der als UTF-8 dekodiert wird; und dass `EngineConfig::Parse`, das ein Werkzeug verwenden würde, dieselbe Datei genauso liest wie die Engine, ohne `gConfig` anzurühren.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_engine_config_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Die fünf Fälle laufen ohne Fenster. Jeder liest die `Content/Config.json` seines Ordners in `Tests/Fixtures/Config`, außer `missing`, das im Stammverzeichnis dieses Ordners startet, wo es kein `Content/` gibt.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/EngineConfigTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="carpeta-de-arranque" aria-hidden="true"></span>

### Startordner

Zwei Suiten prüfen, wo sich ein Programm beim Start einordnet. `core.launch_folder` kennt den Pfad seiner eigenen ausführbaren Datei und wechselt, aus einem anderen Ordner gestartet, nur dann in den eigenen, wenn dort liegt, wonach gefragt wird; ein leerer Name oder ein absoluter Pfad zählen nicht, und ein erneuter Wechsel ändert nichts. `core.runner_start.own` und `core.runner_start.bare` linken den Start des Runners wie ein Spiel und werden aus einem Ordner mit einem anderen `Content/` gestartet: Das Programm mit eigenem `Content/` daneben wechselt in seinen Ordner und liest seine eigene `Config.json`; das ohne, wie das minimale Programm der Engine, bleibt im Ordner, aus dem es gestartet wurde, und liest dessen Datei.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_launch_folder_tests`, `ae_runner_start_own_tests` und `ae_runner_start_bare_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_launch_folder_tests ae_runner_start_own_tests ae_runner_start_bare_tests --parallel
ctest --test-dir Build -R '^core[.](launch_folder|runner_start)' --output-on-failure --no-tests=error
```

Alle drei Tests sind `headless`: Sie öffnen kein Fenster.

[LaunchFolderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/LaunchFolderTests.cpp) · [RunnerStartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/RunnerStartTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### Ressourcen-Cache

Sechs Fälle prüfen den ResourceManager mit Dateien, die in einem temporären Verzeichnis vorbereitet werden:

- Eine fehlende oder beschädigte Textur liefert bei jedem Versuch `nullptr` und wird geladen, sobald die Datei repariert ist.
- Derselbe Name liefert immer denselben Zeiger, auch nachdem Dutzende weitere Texturen hinzugekommen sind, und eine Textur im Cache liest die Festplatte nie erneut.
- Schriften erfüllen denselben Vertrag und erzeugen weiter Glyphen, nachdem sie in den Cache gelangt sind.
- Sounds, die fehlgeschlagene Ladevorgänge schon wiederholten, sind als Regression abgedeckt.
- Werkzeuge sehen nur, was in den Cache gelangt ist, sortiert, und die Abfrage lädt nichts.
- Der Cursor der Engine verwendet seine eigene Textur, wenn der Ordner eine hat, und sonst das Icon; das Fenstericon eines Projekts ändert den Cursor nicht.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_resource_manager_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

`core.resource_manager` erzeugt Texturen und Glyphen mit OpenGL. Deshalb trägt sie die Labels `integration` und `graphics` statt `headless`, wie die übrigen Suiten, die Grafik brauchen. Um nur die `headless`-Tests auszuführen, die keine Grafik brauchen, filtere nach Label:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/ResourceManagerTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### Eingabe und Flanken

Dreißig Fälle prüfen den InputManager ohne Fenster:

- **Flanken:** `Pressed` bedeutet weiterhin den aktuellen Pegel einer beliebigen gebundenen Eingabe; Halten löst eine einzige Flanke aus, Loslassen die Freigabeflanke, und ein Drücken und Loslassen zwischen zwei Frames wird ebenfalls erkannt. Mehrere Tastendrücke im selben Frame lösen die Aktion nur einmal aus, und bei zwei gebundenen Tasten wiederholt die zweite die Flanke nicht, solange die erste noch gedrückt ist.
- **Geräte:** Maus und Controller erzeugen mit ihren Ereignissen Flanken, genau wie die Tastatur; wird der Controller bei gedrückter Taste getrennt, wird die Aktion losgelassen, und Achsen erzeugen Flanken, wenn sie die Schwelle in beide Richtungen überschreiten.
- **Mausrad:** Die Drehungen eines Frames werden addiert, vertikal und horizontal bleiben getrennt, und im nächsten Frame ist alles wieder null.
- **Pause:** Bei geöffnetem Menü oder ohne Fokus antwortet alles neutral, und was ankommt, wird nicht gespeichert; danach ist ein neuer Tastendruck eine Flanke, Loslassen während der Pause dagegen nie. `SetPaused` erneut mit demselben Wert aufzurufen löscht nichts.
- **Bindungen:** Eine bereits gedrückte Eingabe zu binden erzeugt keine falsche Flanke, eine ungebundene Eingabe löst keine Aktion aus, und `Clear` entfernt Bindungen, Flanken und Mausrad, damit die nächste Szene sauber beginnt. Eine Flanke überlebt keinen Frame, in dem die Szene nicht aktualisiert wird.
- **Relative Maus:** Die Bewegung wird im Frame addiert, ist im nächsten wieder null und bleibt in der Pause neutral. Der Standardkonstruktor liest die echte Hardware, ohne ein Fenster zu brauchen.
- **Controller:** Die Einstellungen werden auf ihren Bereich begrenzt und machen den Hin- und Rückweg über `Save.json`, wo ein falsch geschriebenes Feld den Wert ungültig macht. Das Profil `Auto` wählt nach Hersteller, und das vom Spieler festgelegte gilt für jeden Controller. Hat das Profil keine Taste für L2 und R2, werden sie über ihre Achse gelesen, und Trigger, die das System getrennt liefert, wie XInput bei einem Xbox-Controller, lassen sich gleichzeitig drücken, auch wenn sie sich auf Z aufheben.
- **Hinweise und Sticks:** Bekannt ist, womit der letzte Befehl gegeben wurde, um die Hinweise für Tastatur oder Controller zu zeigen, und welcher Controller gerade benutzt wird. Die Menürichtung gibt beim Neigen des Sticks einen Impuls, einen weiteren nach der anfänglichen Wartezeit und dann einen pro Intervall; der Cursor-Stick bleibt innerhalb der Totzone in Ruhe, und die Achse eines bestimmten Controllers reicht mit der Totzone des Spielers von -1 bis 1 und bleibt in der Pause neutral.
- **Abfragen:** Werkzeuge lesen jede gebundene Eingabe, nach Aktion sortiert, und den neutralen Zustand.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_input_manager_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` prüft die dreißig Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/InputManagerTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### Szenenwechsel

Sechs Fälle prüfen den SceneManager. Vier prüfen die Namen: Ohne Registry wird wie bisher jeder Name akzeptiert, und der erste Wechsel im Frame gewinnt; mit Registry wird ein unbekannter Name abgelehnt, ohne einen gültigen Wechsel im selben Frame zu blockieren; der Name unterscheidet Groß- und Kleinschreibung, daher ist `runner` nicht `Runner`; und ein Neustart vor der ersten Szene plant keinen leeren Namen ein. Die anderen beiden prüfen, dass Pause und Schließen standardmäßig der Engine gehören —die Szene fordert ihre eigenen an, und die Engine holt sie sich beim Szenenwechsel zurück— und dass das Beenden angefordert wird und aussteht, bis die Engine es bearbeitet, ohne die Szene zu wechseln.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_scene_manager_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` prüft die sechs Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SceneManagerTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### Bestätigung des Anzeigemodus

Siebzehn Fälle prüfen den Wechsel des Anzeigemodus mit Bestätigung und was davon gespeichert wird: Bestätigen vor Ablauf der Frist behält den neuen Modus und lässt nichts offen; Abbrechen stellt den vorherigen Modus wieder her, und das Ablaufen der Frist setzt ebenfalls zurück, vor Ablauf passiert dagegen nichts. Bei pausiertem Spiel läuft nur die echte Uhr weiter, daher läuft die Frist trotzdem ab. Eine zweite Anfrage vor der Bestätigung behält den zuletzt bestätigten Modus, und ohne offene Anfrage liefern Bestätigen, Abbrechen oder Ablaufen nichts. Der Modus wird in `Save.json` gespeichert: Das Format macht den Hin- und Rückweg, und das in bestehenden Spielständen vorhandene wird gelesen, während ein Wert in einem anderen Format nicht interpretiert wird und die Engine im Fenster bleibt.

Jeder Modus behält seine Größe, eine falsch geschriebene Größe macht den ganzen Wert ungültig, und ältere Spielstände ändern sich nicht; Randlos wird nur gespeichert, wenn es aktiv ist. Als Fenstergrößen werden die üblichen angeboten, die auf den Desktop passen, dazu die Design- und die Desktopgröße, ohne Wiederholungen und von klein nach groß; die Vollbildauflösungen sind die des Systems, die das Minimum erreichen, dazu die des Desktops, und ein angeforderter Modus wird an das angepasst, was das Fenster zulässt. Auch das Timing wird gespeichert: die vertikale Synchronisation immer und das FPS-Limit nur, wenn eines gewählt wurde. Ein Timing in einem anderen Format wird nicht angewendet, und es wird mit dem des Projekts gestartet; mit vertikaler Synchronisation wird kein Limit gesetzt.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_display_settings_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` prüft die siebzehn Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/DisplaySettingsTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### Anpassung der Ansicht

Elf Fälle prüfen, wie der Inhalt ins Fenster eingepasst wird: Ohne ganzzahlige Skalierung ist die Einpassung bei jeder Größe identisch mit der bisherigen; mit ganzzahliger Skalierung misst der Inhalt ein exaktes Vielfaches des Designs und beginnt auf einem ganzen Pixel; passt das Design nicht einmal bei Skalierung 1, wird die übliche gebrochene Einpassung verwendet, und ein minimiertes Fenster liefert die Standardansicht, ohne durch null zu teilen. Picking funktioniert in beiden Modi —die Ecken und die Mitte des Inhalts sind die Designkoordinaten—, und ein nicht quadratisches Design richtet sich nach der kürzeren Achse.

Mit erweitertem Design ist das ganze Fenster Inhalt: Die passende Seite misst so viel wie das Design, die andere wächst, und mit ganzzahliger Skalierung belegt jede Designeinheit eine ganze Zahl von Pixeln. Das Erweitern muss angefordert werden: Standardmäßig bleibt die übliche Einpassung mit Balken, und auch ein Fenster ohne Fläche teilt beim Erweitern nicht durch null. Die Oberfläche der Engine behält ihre Balken, außer die Szene erweitert ihr Design und auch ihre Oberfläche; dann verwendet sie dieselbe Ansicht wie die Szene.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_view_fit_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` prüft die elf Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Graphics/ViewFitTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="ventana-y-modos-de-pantalla" aria-hidden="true"></span>

### Fenster und Anzeigemodi

Zehn Fälle prüfen den WindowManager: was eine Szene vom Fenster verlangt und was die Engine ihr mitteilt, wobei der Test die Engine simuliert. Solange die Engine nichts meldet, nimmt der Manager keine Anfragen an, wie beim Fenster eines Hosts. Was die Engine anwendet, ist sichtbar, und die Revision ändert sich nur, wenn sich etwas ändert. Vollbild wird mit dem ganzen Modus angefordert, und jeder Modus behält seine Größe; Maximieren ist Sache des Fensters, und das Festlegen einer Größe macht es wieder zu einem normalen Fenster. Zwei Anfragen im selben Frame werden zusammengeführt, ein Wechsel auf Probe wird von der Szene gesehen und beantwortet, Randlos ist eine Fensterform ohne Maximieren, und vertikale Synchronisation und FPS-Limit werden getrennt vom Modus angefordert.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_window_manager_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_window_manager_tests --parallel
ctest --test-dir Build -R '^core[.]window_manager(\.|$)' --output-on-failure --no-tests=error
```

`core.window_manager` prüft die zehn Fälle ohne Fenster. `core.window_manager.detects_failure` löst mit `AE_TEST_FORCE_FAIL` einen Fehler aus und prüft, ob das Programm einen Exitcode ungleich null liefert.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/WindowManagerTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="superficie-de-presentación" aria-hidden="true"></span>

### Darstellungsfläche

Fünf Fälle prüfen, wie das Spiel auf einer Fläche dargestellt wird, die nicht das ganze Fenster ist, etwa das Panel eines Hosts, mit einem falschen Ziel, von dem SFML nur die Größe verwendet. Auf jeder Fläche bleibt die Einpassung zentriert und unverzerrt, und ein Designpunkt kommt mit höchstens einem Pixel Abweichung zurück. Eine Fläche, die das ganze Fenster einnimmt, behält die übliche Einpassung, ein minimiertes Fenster ändert die Ansicht nicht und teilt nicht durch null, und eine Fläche ohne Ausdehnung hinterlässt einen endlichen, leeren Viewport. Die erweiterte Oberfläche füllt die Fläche, auch im Panel eines Hosts, und bildet jeden Punkt auf den Pixel der Szene ab, wie der Cursor der Engine.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_presentation_surface_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_presentation_surface_tests --parallel
ctest --test-dir Build -R '^graphics[.]presentation_surface$' --output-on-failure --no-tests=error
```

`graphics.presentation_surface` prüft die fünf Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Graphics/PresentationSurfaceTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="anfitrión-y-atajos-del-motor" aria-hidden="true"></span>

### Host und Tastenkürzel der Engine

Zwei Suiten mit reiner Logik prüfen, was die Engine ihrem Host und der Szene zu entscheiden überlässt:

- `core.engine_host`, achtzehn Fälle: Der Standard-Host ist das eigenständige Spiel mit eigenem Fenster, Menü und Cursor der Engine, und jede Stelle, die ein anderer Host neu definiert, wird über die Basis abgefragt. Die Standardpause hält Szene und Eingabe zusammen an; wird die Uhr ohne Fokus nicht pausiert, läuft die Szene weiter, und nur die Eingabe bleibt neutral. Die pausierte Wiedergabe rückt pro angefordertem Schritt um ein `Update` vor, mit dem Delta eines Frames beim FPS-Limit, und Anhalten verwirft die Schritte. Maus- und Touch-Ereignisse werden auf den Ursprung der Textur umgerechnet, und der Wiederholungsfilter lässt den ersten Druck jeder Taste und ihr Zeichen durch, die Wiederholungen aber nicht.
- `core.engine_shortcuts`, sechs Fälle: Standardmäßig gelten die üblichen Tastenkürzel. Eine Szene, die ihre eigene Pause übernimmt, erhält Esc, R, M, Start und Select, ohne dass die Engine etwas damit macht, außer bei einem unbestätigten Wechsel des Anzeigemodus, dessen Rückfrage Vorrang hat. Das Schließen des Fensters beendet die Engine, außer die Szene will das selbst entscheiden, und eine Szene, die die Rückfrage zum Anzeigewechsel selbst stellt, erhält Enter, Esc und Start.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_engine_host_tests` und `ae_engine_shortcuts_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_engine_host_tests ae_engine_shortcuts_tests --parallel
ctest --test-dir Build -R '^core[.]engine_(host|shortcuts)$' --output-on-failure --no-tests=error
```

Beide sind `headless`: Sie öffnen kein Fenster und starten die Engine nicht.

[EngineHostTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/EngineHostTests.cpp) · [EngineShortcutsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/EngineShortcutsTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### Sechseckraster

Sechs Fälle prüfen die Werkzeuge für Sechseckraster: die kubische Distanz ist bei sich selbst null, symmetrisch und mit dem erwarteten Wert identisch; die Nachbarn folgen der historischen Reihenfolge, alle verschieden und einen Schritt entfernt; eine Drehung führt jede Richtung zur nächsten der Reihenfolge, sechs Drehungen kehren zum Anfang zurück, negative laufen rückwärts, und die Distanz zum Ursprung ändert sich nicht. Die Drehung kontinuierlicher Positionen entspricht der der Zellen, und Zellen sortieren nach `q` und dann nach `r`, dem Entscheidungskriterium der Suchen.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_hex_grid_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` prüft die sechs Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Navigation/HexGridTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### Gewichtete Suche

Zwölf Fälle prüfen die Suche mit Kosten über das Raster: ein Gleichstand zweier Routen entscheidet die historische Reihenfolge, und zwei Ausführungen liefern dasselbe; jede erreichbare Zelle hat eine kontinuierliche Route, deren Kosten mit dem registrierten übereinstimmen; eine blockierte Zelle erzwingt einen Umweg, und die Route betritt sie nie, während eine isolierte Zelle existiert, aber nicht erreicht wird, sodass ein unerreichbares Ziel abgelehnt wird. Radius null liefert nur die Startzelle mit Kosten null; ein unzureichendes Budget lässt ein Ziel mit Kosten 3 bei 2 draußen und bei 3 drinnen; Kosten pro Einheit bremsen die Infanterie im Wald, nicht den Reiter, und jeder wählt seine Route. Kosten null sind erlaubt und beenden die Suche; negative Kosten gelten als Blockierung, und negative Distanzen erscheinen nicht; eine unregelmäßige Karte mit Löchern wird umgangen, ohne die Kohärenz zu verlieren; enorme Kosten überlauf nicht den Integer, und der Wiederaufbau mit unvollständigen Daten erfindet keine Routen.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_weighted_search_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` prüft die zwölf Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Navigation/WeightedSearchTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### Axonometrische Projektion

Sieben Fälle prüfen die axonometrische Projektion: mit der historischen Basis stimmt das Ergebnis mit der Formel von Plaguefront überein; Hin- und Rückweg über die sechs Orientierungen und mit Zoom holt den Punkt mit einem Fehler unter einem Pixel zurück, und sechs Drehungen liefern exakt die Ausgangsbasis. Die Umkehrung entspricht der von Plaguefront —`q = x / 30`, `r = (y + 6h - 14q) / 28`— und hängt von der Höhe ab: derselbe Pixel landet an einem anderen Punkt, wenn eine andere Höhe angenommen wird. Basen, die nicht invertierbar sind, werden mit der richtigen Ursache abgelehnt, und eine sehr flache, aber gültige Basis wird akzeptiert, mit Höhen, die nichts bewegen können, wie die Draufsicht.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_axonometric_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` prüft die sieben Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Graphics/Axonometric2DTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### Menüraster

Fünf Fälle prüfen `LayoutButtons`, das die Schaltflächen des Menüs verteilt: Ohne Spiele liefert es ein leeres Raster, ohne Spalten und ohne Division durch null; ein Spiel belegt eine einzige zentrierte Spalte, bei (400, 432) im Fenster mit 800 × 800; acht Spiele bilden zwei Spalten und vier Zeilen, mit der fünften Schaltfläche —Runner im Menü der Demos— bei (213.3, 510.2); neun fügen eine fünfte Zeile hinzu, deren letzte Schaltfläche in der ersten Spalte steht; und bei 1 bis 20 Spielen, auch in einem Fenster mit 1280 × 720, ist alles endlich, passt ins Fenster und liegt unter dem Kopfbereich. Jede Schaltfläche bleibt mit mindestens `CARD_PADDING` Abstand innerhalb der Karte.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_menu_layout_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` prüft die fünf Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/MenuLayoutTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### Projektregister

Zwei Fälle prüfen die Brücke zwischen der Engine und dem Register, das `ae-project` generiert, mit einem Double statt der generierten Tabelle: Wird derselbe Name zweimal registriert, schlägt das mit einem Fehler fehl, der ihn nennt, und die bereits registrierte Szene bleibt erhalten; die Katalogsuche nach `projectId` ist exakt, unterscheidet Groß- und Kleinschreibung und meldet ohne Zeile, dass das Projekt keinen Katalog hat.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_project_registry_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` bindet die Bibliothek der Engine ein und prüft die beiden Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/ProjectRegistryTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="consultas-de-los-gestores" aria-hidden="true"></span>

### Abfragen der Manager

Vier Fälle prüfen die schreibgeschützten Abfragen, die die Panels des Editors an die Manager richten, ohne etwas zu ändern: Die Pause wird von der Spieluhr gelesen; die lebenden Audiogruppen und ihre Quellen stimmen mit dem überein, was die Quellen selbst sehen, und eine geschlossene Gruppe zählt nicht mehr; jeder lebende Animator meldet Gruppe, Clip, Frame, Geschwindigkeit und Pause; und die lebenden Partikel überschreiten nie das gelesene Kontingent.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_manager_queries_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_manager_queries_tests --parallel
ctest --test-dir Build -R '^core[.]manager_queries(\.|$)' --output-on-failure --no-tests=error
```

`core.manager_queries` erzeugt Soundquellen und öffnet das Audiogerät, daher trägt sie das Label `integration`. `core.manager_queries.detects_failure` löst mit `AE_TEST_FORCE_FAIL` einen Fehler aus und prüft, ob das Programm ihn meldet.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/ManagerQueriesTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="el-motor-en-marcha" aria-hidden="true"></span>

### Die laufende Engine

Drei Suiten starten eine echte `Engine` in einem Kindfenster eines anderen Fensters, das nie angezeigt wird, sodass nichts erscheint und nie der Fokus gestohlen wird:

- `core.scene_service`, sechs Fälle: Die Engine ruft `OnService` in jeder Iteration auf, auch ohne Fokus, bei geöffneter Pause und bei pausierter oder angehaltener Wiedergabe, und `GetRealDeltaTime` liefert echte Sekunden, begrenzt auf 1.
- `core.interface_dialogs`: Mit `RenderPolicy::extendInterface` nimmt die TGUI-Oberfläche das erweiterte Design der Szene ein, und Pause und Rückfrage zum Anzeigemodus werden darin zentriert, in der Breite (21:9) wie in der Höhe (5:4); ohne Erweiterung ändert sich nichts.
- `core.scene_cycles`: eine Szene aus dem Menü betreten, sie neu starten, den Fokus verlieren, die Pause öffnen und zum Menü zurückkehren, zwanzigmal, ohne dass Widgets, Sounds, Texturen, Speicher oder die vom Prozess beim System gehaltenen Ressourcen wachsen.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_scene_service_tests`, `ae_interface_dialogs_tests` und `ae_scene_cycles_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_scene_service_tests ae_interface_dialogs_tests ae_scene_cycles_tests --parallel
ctest --test-dir Build -R '^core[.](scene_service|interface_dialogs|scene_cycles)' --output-on-failure --no-tests=error
```

Es gibt sie nur unter Windows, sie tragen das Label `integration` und laufen nacheinander (`RUN_SERIAL`). Die Varianten `detects_failure` der Dialoge und der Zyklen erzwingen einen Fehler; die der Zyklen lässt in jeder Runde Widgets, Sounds, Texturen und Speicher zurück und schlägt nur fehl, wenn die Messung es bemerkt.

[SceneServiceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SceneServiceTests.cpp) · [InterfaceDialogsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/InterfaceDialogsTests.cpp) · [SceneCyclesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SceneCyclesTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="niveles-como-documentos" aria-hidden="true"></span>

### Level als Dokumente

Drei Suiten decken die Level ab, die die Engine als Dokumente speichert:

- `core.scene_document`: das Szenendokument v1, ohne Fenster und ohne SFML. Das Beispiel laden, schreiben und wieder lesen ergibt dieselben Bytes, unabhängig von der Reihenfolge der Schlüssel, Leerzeichen oder Zahlenschreibweise; jedes ungültige Dokument wird mit Datei, Feld und Ursache abgelehnt, ohne das geladene zu ersetzen; eine zukünftige Version wird weder interpretiert noch neu geschrieben, und Migrationen arbeiten auf einer Kopie.
- `core.document_world`: das laufende Level, ohne Fenster und ohne Ressourcen. Verhalten werden in Dokumentreihenfolge aktualisiert, die Animation rückt pro Schritt einmal vor, und jedes Durchqueren eines Auslösers ergibt ein Betreten und ein Verlassen; Hinzufügen, Entfernen, Prefabs und Levelwechsel, die zwischendurch angefordert werden, gelten am Ende und der Reihe nach, und zwanzig Ladevorgänge hinterlassen den Animationsmanager wie zuvor.
- `core.document_scene`: die Dokumentszene mit Fenster, Texturen und Audio, wie ein Spiel. Sie zeichnet nach Ebenen mit ihrer Kamera, pausiert, setzt fort, startet neu und kehrt zwanzigmal zum Menü zurück, ohne dass sich die Zähler ändern, spielt beim Durchqueren des Ziels dessen Sound, zeigt bei einem unbekannten Verhalten oder einer fehlenden Ressource den Fehlerbildschirm mit dem Rückweg ins Menü und lädt das Startlevel der Vorlage `scene-doc@1`.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_scene_document_tests`, `ae_document_world_tests` und `ae_document_scene_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_scene_document_tests ae_document_world_tests ae_document_scene_tests --parallel
ctest --test-dir Build -R '^core[.](scene_document|document_world|document_scene)' --output-on-failure --no-tests=error
```

Die ersten beiden sind `headless` und haben ihre Variante `detects_failure`. `core.document_scene` trägt die Labels `integration`, `graphics` und `audio`, läuft allein (`RUN_SERIAL`) und arbeitet auf einer Kopie der Basis von `Content/`, ohne `Save.json`.

[SceneDocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SceneDocumentTests.cpp) · [DocumentWorldTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/DocumentWorldTests.cpp) · [DocumentSceneTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/DocumentSceneTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="apariencia-de-personajes" aria-hidden="true"></span>

### Aussehen von Figuren

Zwei Suiten prüfen den logischen Kern des Character System, ohne Fenster, SFML oder Renderer:

- `characters.appearance`: Der Katalog des Werkstattbeispiels lässt sich lesen und ist stimmig, und jeder Fehler —ein Teil, das der Katalog nicht hat, ein Pflicht-Slot ohne Rückfallwert, ein unmöglicher Ausschluss, ein unbekanntes Feld— wird mit Datei und Feld gemeldet. Das Aussehen wird mit seinen fünf Feldern geschrieben und kommt mit denselben Bytes zurück, eines aus einem anderen Katalog oder einer anderen Version wird gemeldet, und jede Ablehnung nennt ihren Slot und ihre Regel, ohne das eingegebene Aussehen zu ändern. Ein Schein-Adapter übersetzt die IDs in „3D-Modelle“, um zu zeigen, dass der Kern nicht von der Grafik abhängt.
- `characters.representation`, drei Fälle mit einem Programm, das nur JSON linkt: Das Aussehen wird über seine IDs von der Festplatte wieder geöffnet, ohne etwas aus irgendeiner Darstellung; die simulierte Pose erhält Auswahl, Aktion und Tick getrennt, ohne Identität, Inventar oder Ausrüstung des Akteurs zu ändern; und eine kompatible Revision, die die Atlasbereiche verschiebt, ändert beim Migrieren nur die Version.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_characters_appearance_tests` und `ae_characters_representation_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_characters_appearance_tests ae_characters_representation_tests --parallel
ctest --test-dir Build -R '^characters[.](appearance|representation)' --output-on-failure --no-tests=error
```

Beide sind `headless`. `characters.representation.detects_failure` erzwingt mit `AE_TEST_FORCE_FAIL` einen Fehler.

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/AppearanceTests.cpp) · [RepresentationTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/RepresentationTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="catálogo-de-personajes" aria-hidden="true"></span>

### Figurenkatalog

Zwei Suiten öffnen Kataloge von 2D-Figuren:

- `characters.catalog`, ohne Fenster: zwei Spiele mit denselben lokalen IDs und ein gemeinsames Paket. Jedes Spiel löst sein eigenes Teil mit seinem `Content/` auf, ohne die Dateien des anderen zu sehen, und das Paket, das beide importieren, liefert dasselbe Teil. Fehlende Ansichten entstehen durch Spiegelung; abgelehnt werden Teile ohne Grafik, nicht erlaubte Importe oder solche aus dem Katalog eines anderen Spiels, Importzyklen, Verweise auf Ressourcen eines anderen Spiels und eine Seite, deren Hash oder Größe nicht passt, und der aktive Katalog bleibt während fehlgeschlagener Versuche unverändert.
- `characters.consumer`: linkt die ganze Engine wie ein Spiel und öffnet seinen Katalog über die Tabelle der generierten Registry. Ein Projekt ohne Katalog hat keine Zeile und läuft trotzdem; das vom Werkzeug gespeicherte Aussehen wird gegen den Katalog geprüft und angewendet, und die Szene spielt die Aktion ab, ohne dass CharacterLab im Ladepfad liegt.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_characters_catalog_tests` und `ae_characters_consumer_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_characters_catalog_tests ae_characters_consumer_tests --parallel
ctest --test-dir Build -R '^characters[.](catalog|consumer)$' --output-on-failure --no-tests=error
```

`characters.catalog` ist `headless`; `characters.consumer` trägt die Labels `graphics` und `generator`.

[CatalogTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/CatalogTests.cpp) · [ConsumerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/ConsumerTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="compositor-pistas-y-rigs-de-personajes" aria-hidden="true"></span>

### Compositor, Spuren und Rigs von Figuren

Fünf Suiten prüfen, wie eine 2D-Figur zusammengesetzt wird und sich bewegt:

- `characters.sprite`: der Compositor und die Uhr, ohne zu zeichnen. Die Ansichtswahl quantisiert die Richtung mit Hysterese in vier oder acht Sektoren, die visuelle Skalierung wird nur einmal angewendet, jeder Akteur hat seine eigene Uhr, und mehrere Aktualisierungen, die dieselbe Zeit ergeben, liefern denselben Frame und dieselben Marker. Ausrüsten oder Drehen mitten in einer Aktion behält den Frame bei, und W entsteht durch Spiegelung von E.
- `characters.render`: zeichnet wirklich in eine Render-Textur, ohne Fenster: die Laterne, Einfärben durch Multiplikation, Transparenz, Spiegelung, Skalierung 2 von den Füßen aus und eine Revision, die die Atlasbereiche verschiebt und Pixel für Pixel gleich gezeichnet wird.
- `characters.tracks`: Beine und Oberkörper mit verschiedenen Aktionen, verbunden am Becken. Jede Spur hat ihre eigene Uhr und Pause, der Oberkörper folgt dem Becken in jeder Ansicht und jedem Frame, und die Reihenfolge einer Haltung bestimmt die Aktion der Beine.
- `characters.rigs`: der Bewegungsbereich jedes Gelenks pro Ansicht, sodass ein verkehrt herum gebeugtes Knie nicht veröffentlicht wird; die Verbindungen zwischen Teilen; und die Rig-Vorlagen, deren Ableitungen bearbeitet werden, ohne sie anzurühren.
- `characters.motion`: die Länge jedes Knochens pro Ansicht, die Standpunkte und der Vortrieb jeder Aktion, sodass der aufgesetzte Fuß nicht rutscht; die Silhouette; die Clip-Vorlagen mit ihren Ableitungen; und die Projektion der Grafik eines Teils.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_characters_sprite_tests`, `ae_characters_render_tests`, `ae_characters_tracks_tests`, `ae_characters_rigs_tests` und `ae_characters_motion_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_characters_sprite_tests ae_characters_render_tests ae_characters_tracks_tests ae_characters_rigs_tests ae_characters_motion_tests --parallel
ctest --test-dir Build -R '^characters[.](sprite|render|tracks|rigs|motion)$' --output-on-failure --no-tests=error
```

Alle sind `headless` außer `characters.render`, die mit OpenGL zeichnet und das Label `graphics` trägt.

[SpriteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/SpriteTests.cpp) · [RenderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/RenderTests.cpp) · [TrackTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/TrackTests.cpp) · [RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/RigTests.cpp) · [MotionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/MotionTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### Engine-Grenze

Ein CMake-Skript prüft, dass die Engine nicht wieder Spiele enthält: Es schlägt fehl, wenn in `Games/` irgendeine Datei liegt, wenn `Content/` etwas außerhalb der Engine-Basis ablegt —Konfiguration, Schrift, Theme, Shader, Icon, Hintergrund, Menümusik, Screenshot-Sound und README-Bilder— oder wenn eine Quelle aus `Engine/` den Header eines der neun Spiele einbindet. `Save.json`, Screenshots und Slots werden ignoriert, weil es lokale Dateien des Nutzers sind.

Es überwacht auch die Abhängigkeiten der Werkzeuge: Es schlägt fehl, wenn eine Quelle der Engine den Editor, Dear ImGui oder CharacterLab einbindet, wenn `ae-project` CharacterLab einbindet, wenn es Dateien von CharacterLab außerhalb von `Tools/CharacterLab/` und seinen Tests gibt oder wenn das Character System ein Spiel, CharacterLab oder den Generator einbindet oder sein logischer Kern SFML.

Es gibt nichts zu bauen: Die Prüfung läuft mit `cmake -P`, daher genügt der Filter nach Namen.

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` prüft den Baum der Engine. `engine.boundary.detects_failure` führt dasselbe Skript auf einem Fixture mit einer Datei in `Games/` aus und prüft, dass es fehlschlägt, damit die Prüfung kein falsches Grün liefern kann. Vier weitere Negativtests geben ihm ein Fixture mit einem einzigen Leck —einem Header des Editors, einem von CharacterLab, einer Datei von CharacterLab unter den Quellen des Editors und einem Character System, das den Generator oder SFML einbindet— und verlangen die Meldung genau dieser Ursache.

[Prüfskript](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Boundary/CheckEngineBoundary.cmake) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### Projektgenerator

Sieben Gruppen von Fällen prüfen die Bausteine von `ae-project`, ohne Projekte zu erstellen:

- **Hashes und Texte:** SHA-256 mit den offiziellen Vektoren aus FIPS 180-4 und Texte, die als ASCII-Literale maskiert werden und kompiliert die ursprünglichen Bytes ergeben. Auch Namen, die als CMake-Ziel dienen, wie `demos`, werden erkannt.
- **Katalog:** Der veröffentlichte bietet `minimal@1`, `level-2d@1`, `tactical-hex@1` und `tactical-stealth@1` an, mit ihren Beispielen ohne übrig gebliebene Platzhalter, und hat nichts mehr in Planung: `character-2d`, das Szenendokument und das Netzwerk sind mit ihrer Integration verfügbar. Er reserviert die Namen der Demos nicht mehr, auch wenn ein Katalog weiterhin geerbte Szenen angeben kann, und ein defekter Eintrag wird erkannt, auch wenn keine Szene ihn nutzt.
- **Auflösung:** Jede Fähigkeit erscheint genau einmal und nach ihren Abhängigkeiten, die Reihenfolge von `--enable` ändert das Ergebnis nicht, und abgelehnt werden Konflikte, fehlende oder geplante Module, geplante Profile und unbekannte Versionen. Wer abschaltet, was die Hülle verlangt, sieht die Kette, und eine Anforderung des Profils lässt sich nicht abschalten. Ein Modul, das eine Build-Option braucht, wie das Netzwerk mit `AE_ENABLE_LAN`, kommt mit eingeschalteter Option hinzu; mit `enableWhen` wird es bei ausgeschalteter Option ohne Fehler übergangen und, ohne Bedingung angefordert, mit dem Namen der Option abgelehnt.
- **Deskriptor v1:** Abgelehnt werden reservierte IDs, Gerätenamen, Varianten in anderer Groß- und Kleinschreibung und IDs, die nicht zu ihrer Datei passen; geprüft werden außerdem UTF-8-Texte, Paare, Asset-Pfade, der Verweis `characterCatalog` und `menu.order`, eine ganze Zahl von 1 bis 999, die zwischen `visible` und `title` steht. Ein gültiger Deskriptor wird mit denselben Bytes zurückgeschrieben, und `add-part` ändert nur `parts`.
- **Generierte Registry:** öffentliche und versteckte Szenen, maskierte Literale, stabile Bytes und Schaltflächen in der Reihenfolge von `menu.order`, die übrigen danach nach ID und ohne die versteckten.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_project_generator_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` prüft die Fälle ohne Fenster und linkt nur den Kern des Werkzeugs, `ae_project_core`; nie die Engine.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/GeneratorTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### Veröffentlichung von Projekten

Elf Gruppen von Fällen veröffentlichen echte Projekte, jede in einem eigenen temporären Verzeichnis:

- **Wiederholen und bewahren:** `create` zu wiederholen ändert nichts und respektiert die Änderungen des Autors, und ein Stammverzeichnis mit eigener `CMakeLists.txt` behält sie.
- **Name und Reihenfolge:** `--project` benennt das CMake-Projekt und das Programm eines neuen Stammverzeichnisses, und `--order` legt die Position der Schaltfläche fest; eine doppelte Position ist schon vor dem Schreiben ein Konflikt, eine von Hand bearbeitete erkennen `validate` und `registry`, und Namen, die CMake, die Engine oder Windows reservieren, werden abgelehnt.
- **Konflikte:** Dieselbe ID mit einem anderen Profil oder anderen Optionen oder eine fremde Datei in einem beanspruchten Pfad liefert einen erklärten Konflikt, ohne etwas zu schreiben.
- **Unterbrechungen:** Ein Abbruch nach einem beliebigen Schritt hinterlässt beim erneuten Versuch ein einziges vollständiges Projekt; vor dem Deskriptor gelangt keine halb geschriebene CPP-Datei in den Build, und was der Autor in der Zwischenzeit bearbeitet hat, bleibt erhalten.
- **Inhalt der Vorlage:** `scene-doc@1` veröffentlicht außerdem das Startlevel, das ins Journal eingeht, nach einem Abbruch fertiggestellt wird und nie ein bereits vorhandenes überschreibt.
- **Nebenläufigkeit:** Zwei Autoren, die gleichzeitig dieselbe ID erstellen, erhalten ein vollständiges Projekt oder einen erklärten Konflikt, und `add-part` erkennt gleichzeitige Schreiber und erholt sich, wenn es abgebrochen wird.
- **Bearbeiten des Deskriptors:** Das Ändern eines Felds, wie es der Editor tut, ändert nur dieses Feld, wird nicht geschrieben, wenn `validate` es ablehnen würde, und überschreibt keinen anderen Schreiber.
- **Registry:** `registry` schreibt stabile Bytes, blendet die Schaltfläche eines Projekts mit `menu.visible` auf `false` aus, ohne seine Szene zu entfernen, löscht die abgeleiteten Dateien eines entfernten Deskriptors und schlägt fehl, bevor ein ungültiger Satz veröffentlicht wird, etwa ein Modul, das eine ausgeschaltete Option verlangt.
- **Figurenkatalog:** Mit verfügbarem `character-2d` akzeptieren `validate` und `registry` das Manifest und geben seine Zeile aus; was die Engine nicht öffnen könnte, wird mit Projekt und Feld abgelehnt, und der Verweis kommt ohne `character-2d` im aufgelösten Satz nicht hinein.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_project_publish_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` prüft die Fälle ohne Fenster.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/PublishTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="retirada-de-juegos" aria-hidden="true"></span>

### Entfernen von Spielen

Fünf Gruppen von Fällen prüfen `ae-project remove` und `restore` auf einem Stammverzeichnis mit zwei Spielen, mit Journal und unter der Autorensperre. Nichts wird gelöscht: Deskriptor, Quellen, Paare und die eigenen Dateien des Spiels wandern nach `Games/Projects/.ae-trash/`, und Wiederherstellen bringt sie mit denselben Bytes zurück. Ein Abbruch nach einem beliebigen Schritt wird durch Wiederholen von `remove` abgeschlossen oder mit `restore` rückgängig gemacht, ohne Zwischenzustände. Nichts wird über eine Verknüpfung oder einen Einhängepunkt verschoben, ein neues Spiel mit derselben ID wird nie überschrieben, und einem manipulierten Journal wird nicht gefolgt. Außerdem wird geprüft, dass Verschieben, Löschen und Kopieren von Ordnern auf eine Datei warten, die ein anderer Prozess einen Augenblick öffnet, und dass abgelehnt wird, was nicht in einen Windows-Pfad passt, bevor etwas geschrieben wird.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_project_remove_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_project_remove_tests --parallel
ctest --test-dir Build -R '^tools[.]project_remove$' --output-on-failure --no-tests=error
```

`tools.project_remove` prüft die Fälle ohne Fenster und linkt, wie der Rest des Generators, nur `ae_project_core`.

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/RemoveTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### Befehle von ae-project

Ein vollständiger Durchlauf startet das frisch kompilierte `ae-project` als eigenen Prozess: `list --all`, das nichts Geplantes mehr zeigt; `describe` und `plan`, das nichts schreibt und die mit `--order` und `--project` gesetzte Position und das Projekt zeigt; ein `create`, das nach seinem fünften Schritt hart abgebrochen wird und sein Journal hinterlässt, ohne die Sperre zu halten; den erneuten Versuch, der es mit denselben Bytes wie eine ununterbrochene Erstellung wiederherstellt; und danach `add-part`, `validate --all` und `registry`. Er erstellt außerdem Spiele mit `tactical-stealth@1` und `tactical-hex@1` und vergleicht ihren Deskriptor mit dem der Beispiele, probiert das Netzwerk mit ein- und ausgeschaltetem `AE_ENABLE_LAN`, startet zwei `create` gleichzeitig und bricht `remove` mittendrin ab, um es abzuschließen oder mit `restore` rückgängig zu machen. Die Exitcodes: 2 bei einem Konflikt, mit unveränderten Dateien, und 1 bei einer ID, die mit der Engine kollidiert, einem `--order`, das keine Zahl ist, einer unbekannten Option oder einem unbekannten Befehl oder dem Netzwerk bei `AE_ENABLE_LAN=OFF`.

Um nur diese Suite zu bauen und auszuführen, nutze das Ziel `ae_project_cli_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` startet Prozesse und trägt deshalb das Label `integration` statt `headless`. Der Abbruch wird über die Variable `AE_PROJECT_FAIL_AFTER_STEP` ausgelöst, die es nur für die Tests gibt. Um alle Werkzeug-Suiten auf einmal auszuführen, auch die Beispiele und, mit dem Netzwerk, die von `ae-rooms`:

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[Testquellcode](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/CliTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="muestras-de-los-perfiles-tácticos" aria-hidden="true"></span>

### Beispiele der taktischen Profile

Zwei Tests bauen mit dem Build der Engine das Beispiel, das jedes taktische Profil veröffentlicht, so befüllt, wie es `ae-project` tut, und testen es als Projekt, mit seiner Registry, seinen Fähigkeiten und seinem `Content/`:

- `tools.project_hex_sample`, die Vorlage `hex-demo@1` von `tactical-hex@1`: Jedes Feld wird bei jeder ganzzahligen Skalierung und mit verschobenem Spielbrett über seine Oberseite gewählt, die Wand eines erhöhten Felds gehört zu ihm, und die Figur folgt dem günstigsten Weg, mit einem anderen Algorithmus verglichen, um Blockiertes und Höhenstufen herum.
- `tools.project_stealth_sample`, die Vorlage `stealth-demo@1` von `tactical-stealth@1`: Derselbe Punkt in zwei Höhen fällt in dieselbe Spalte und weiter oben, die Rampe steigt ohne Sprünge an, und der Rand der erhöhten Fläche wird nicht übersprungen; der Beobachter sieht den Akteur, verliert ihn hinter dem Hindernis oder sieht von oben über es hinweg, und wird das Hindernis außer Kraft gesetzt, ändert sich, was er sieht, ohne dass sich jemand bewegt.

```sh
cmake --build Build --target tools_project_hex_sample tools_project_stealth_sample --parallel
ctest --test-dir Build -R '^tools[.]project_(hex|stealth)_sample$' --output-on-failure --no-tests=error
```

Beide tragen die Labels `tools`, `integration` und `graphics`. `tools.project_cli` prüft, dass der Deskriptor jedes Beispiels der ist, den `ae-project create` schreibt.

[HexSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/HexSample/HexSampleTests.cpp) · [StealthSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/StealthSample/StealthSampleTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="mensajes-y-códigos-de-sala" aria-hidden="true"></span>

### Nachrichten und Raumcodes

Die Netzwerk-Suiten gibt es nur mit `-DAE_ENABLE_LAN=ON`, und alles, worauf sie lauschen oder was sie senden, läuft über `127.0.0.1`: Nichts wird ins lokale Netz gesendet, nichts geht ins Internet, und die Windows-Firewall fragt nicht nach. Diese beiden sind reine Logik, ohne SFML:

- `network.compression`, zehn Fälle: Der Codec der Nachrichten gibt dasselbe zurück, mit leeren Daten, mit Zufallsdaten in den Grenzgrößen des Formats und mit sich wiederholenden Daten, auch mit dem entferntesten Treffer, der passt; die Maximalgröße geht durch, und ein Byte mehr wird abgelehnt, bevor etwas reserviert wird, und beschädigte Eingaben, eine Dekompressionsbombe von 100 MB und zufällig veränderte Bytes lesen oder schreiben nie außerhalb der Grenzen.
- `network.room_code`, sechs Fälle: Der Raumcode `XXXX-XXXX-XXXX` macht den Hin- und Rückweg; er wird in Kleinbuchstaben, ohne Bindestriche oder mit Leerzeichen gelesen, mit I oder L für 1 und O für 0; und er lehnt jedes veränderte Zeichen und jedes vertauschte Nachbarpaar ab. Eine nicht kodierte IPv4-Adresse funktioniert ebenfalls, mit oder ohne Port.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_network_compression_tests` und `ae_network_room_code_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_network_compression_tests ae_network_room_code_tests --parallel
ctest --test-dir Build -R '^network[.](compression|room_code)' --output-on-failure --no-tests=error
```

`network.compression.detects_failure` erzwingt mit `AE_TEST_FORCE_FAIL` einen Fehler: Eine Suite, die nicht fehlschlagen kann, beweist nichts.

[CompressionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/CompressionTests.cpp) · [RoomCodeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/RoomCodeTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="transporte-en-la-red-local" aria-hidden="true"></span>

### Transport im lokalen Netz

Drei Suiten prüfen den Transport im lokalen Netz:

- `network.transport`, zwölf Fälle: ein Host und drei Gäste über TCP mit flüchtigen Ports; direkte und gesendete Nachrichten an alle, ein abgelehnter vierter Gast und seine wiederverwendete Nummer, Rauswürfe und das Schließen des Raums; Größenlimits, überlaufende Warteschlangen, Fristen, geteilte oder zusammenhängende Frames, Handshakes einer anderen Version und ein Nachrichtenbudget pro `Update`.
- `network.discovery`, sieben Fälle: die Raumliste mit UDP-Ankündigungen nur an `127.0.0.1`. Ein Raum erscheint mit dem, was er ankündigt, altert und wird nach 3 s vergessen, der Raum eines anderen Spiels erscheint nicht, und ungültige Datagramme werden ignoriert.
- `network.port_mapping`, neun Fälle gegen einen Schein-UPnP-Router im selben Prozess: den Port öffnen und beim Schließen wieder entfernen, ein Router, der ablehnt, einer ohne Verbindungsdienst, gar kein Router, eine „öffentliche“ IP hinter CGNAT, die warnt, dass man über das Internet nicht hineinkommt, und die privaten Adressbereiche.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_network_transport_tests`, `ae_network_discovery_tests` und `ae_network_port_mapping_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_network_transport_tests ae_network_discovery_tests ae_network_port_mapping_tests --parallel
ctest --test-dir Build -R '^network[.](transport|discovery|port_mapping)$' --output-on-failure --no-tests=error
```

Alle drei sind `headless` und tragen das Label `lan`.

[TransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/TransportTests.cpp) · [DiscoveryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/DiscoveryTests.cpp) · [PortMappingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/PortMappingTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="punto-de-encuentro" aria-hidden="true"></span>

### Treffpunkt

Drei Suiten prüfen `ae-rooms`, den Treffpunkt, an dem Räume veröffentlicht und über den ihre Nachrichten weitergeleitet werden:

- `network.room_protocol`: das Protokoll ohne Sockets, mit seinen Frames, den Handshakes jeder Rolle, jeder Nachricht im Hin- und Rückweg, den Texten und Codes der Räume und zufälligen Inhalten, die nie etwas kaputt machen.
- `network.room_server`: der Server im selben Prozess, mit eingespeisten Uhren und von Hand gebauten TCP-Clients. Er veröffentlicht und listet Räume, ohne je Adressen, Ports oder Geheimnisse zu zeigen; er verbirgt private Räume, blättert in stabiler Reihenfolge und leitet zwischen Teilnehmernummern weiter; und er deckt Identitätstäuschung, Abgänge, Rauswürfe, das Geheimnis des Raums und die Obergrenzen jeder Rolle ab.
- `tools.room_server_cli`: die Optionen der Kommandozeile von `ae-rooms` und sein Befehl `probe` gegen einen echten Server in einem anderen Thread, mit einem veröffentlichten Raum, ohne Server und mit einem Spiel, das nicht passt.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_network_room_protocol_tests`, `ae_room_server_tests` und `ae_room_cli_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_network_room_protocol_tests ae_room_server_tests ae_room_cli_tests --parallel
ctest --test-dir Build -R '^(network[.]room_(protocol|server)|tools[.]room_server_cli)' --output-on-failure --no-tests=error
```

Alles lauscht und verbindet sich auf `127.0.0.1` und, um eine andere IPv4-Adresse zu simulieren, auf `127.0.0.2`. `network.room_server.detects_failure` erzwingt mit `AE_TEST_FORCE_FAIL` einen Fehler.

[RoomProtocolTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/RoomProtocolTests.cpp) · [ServerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/RoomServer/ServerTests.cpp) · [CliTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/RoomServer/CliTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="transporte-por-el-punto-de-encuentro" aria-hidden="true"></span>

### Transport über den Treffpunkt

Zwei Suiten schicken den Besitzer und die Gäste durch ein echtes `ae-rooms` im selben Prozess:

- `network.relay_transport`, acht Fälle: ein Raum mit drei Gästen; Abgänge und Rauswürfe mit denselben Gründen wie im lokalen Netz; die Ablehnungen beim Beitreten; das Schließen des Treffpunkts mitten im Spiel; die Liste öffentlicher und privater Räume; eine volle Warteschlange, die nie still Nachrichten verliert; die Herzschläge, die stille Verbindungen am Leben halten; und ein Rechner, der kein Treffpunkt ist.
- `network.transport_parity`: dasselbe Drehbuch, nur als `Transport` gesteuert, ergibt dieselben Ereignisse, Nummern, Nachrichten, Gründe und Ergebnisse in derselben Reihenfolge, im lokalen Netz wie über den Treffpunkt.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_network_relay_transport_tests` und `ae_network_transport_parity_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_network_relay_transport_tests ae_network_transport_parity_tests --parallel
ctest --test-dir Build -R '^network[.](relay_transport|transport_parity)' --output-on-failure --no-tests=error
```

Sie haben ein Zeitlimit von 300 s. `network.relay_transport.detects_failure` erzwingt mit `AE_TEST_FORCE_FAIL` einen Fehler.

[RelayTransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/RelayTransportTests.cpp) · [TransportParityTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/TransportParityTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="preferencias-y-distribuciones-del-editor" aria-hidden="true"></span>

### Einstellungen und Layouts des Editors

Die Suiten des Editors gibt es nur mit `AE_BUILD_EDITOR`, und sie bauen die Module, die sie testen. Diese drei öffnen kein Fenster:

- `editor.preferences`: der Ordner des Editors, also `AE_EDITOR_HOME` oder, ohne diese Variable, `AwesomeEngine/Editor` im Benutzerordner, und `preferences.json`. Der erste Start legt nichts an, Speichern hinterlässt weder temporäre Dateien noch Sperren, Schlüssel einer anderen Version bleiben erhalten, eine beschädigte Datei wird beiseitegelegt statt überschrieben, und eine von einem neueren Editor bleibt unangetastet.
- `editor.layout`: benannte Layouts und die Sitzung, exakt im Hin- und Rückweg und in Dateien mit ASCII-Namen, die nie reservierte Windows-Namen sind, sowie das Standardlayout, auf einem Dear ImGui ohne Fenster und ohne OpenGL.
- `editor.monitor_layout`, zehn Fälle: Beim Speichern wird der Monitor jedes Panels außerhalb des Hauptfensters vermerkt, und beim Zurückkehren folgt jedes Panel seinem Monitor, wenn er den Platz gewechselt hat, oder wandert ins Hauptfenster, wenn er nicht mehr da ist.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_editor_preferences_tests`, `ae_editor_layout_tests` und `ae_editor_monitor_layout_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_editor_preferences_tests ae_editor_layout_tests ae_editor_monitor_layout_tests --parallel
ctest --test-dir Build -R '^editor[.](preferences|layout|monitor_layout)' --output-on-failure --no-tests=error
```

Alle drei sind `headless`. `editor.layout.detects_failure` erzwingt mit `AE_TEST_FORCE_FAIL` einen Fehler.

[PreferencesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/PreferencesTests.cpp) · [LayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/LayoutTests.cpp) · [MonitorLayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/MonitorLayoutTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="entrada-cursor-y-textos-del-editor" aria-hidden="true"></span>

### Eingabe, Cursor und Texte des Editors

Fünf Suiten ohne Fenster prüfen, was der Editor empfängt und zeigt:

- `editor.input`: die Übersetzung von Maus, Mausrad, Tastatur und Fokus aus SFML nach Dear ImGui, auch mit Panels außerhalb des Hauptfensters, Ziehvorgängen, die das Fenster verlassen, und Fenstern, die mit der Maus darüber zerstört werden.
- `editor.game_input`, acht Fälle: wohin jedes Ereignis bei einem gehosteten Spiel geht. Ohne Spielfokus erreicht nichts das Spiel; ein Klick in die Ansicht gibt ihn, die Tastatur geht dann nur noch ans Spiel und ohne Wiederholungen, der Controller zählt nur aus dem Hauptfenster, und Umschalt+F1 gibt den Fokus an den Editor zurück.
- `editor.cursor`: das Bild des Engine-Cursors, auf der CPU aus dem echten Icon der Engine gezeichnet, mit derselben Spitze wie der Cursor des Spiels.
- `editor.fonts`: Die beiden Schriften des Editors decken alle Texte seiner Oberfläche ab.
- `editor.console`: Die „Consola“ behält die Meldungen in ihrer Reihenfolge, verwirft die ältesten, wenn sie voll ist, filtert nach Stufe und Text und empfängt, was das Log der Engine schreibt, auch aus mehreren Threads, ohne etwas zu verlieren oder zu wiederholen.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_editor_input_tests`, `ae_editor_game_input_tests`, `ae_editor_cursor_tests`, `ae_editor_fonts_tests` und `ae_editor_console_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_editor_input_tests ae_editor_game_input_tests ae_editor_cursor_tests ae_editor_fonts_tests ae_editor_console_tests --parallel
ctest --test-dir Build -R '^editor[.](input|game_input|cursor|fonts|console)$' --output-on-failure --no-tests=error
```

Alle fünf sind `headless`.

[InputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/InputTests.cpp) · [GameInputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/GameInputTests.cpp) · [CursorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/CursorTests.cpp) · [FontsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/FontsTests.cpp) · [ConsoleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ConsoleTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="ventanas-del-editor" aria-hidden="true"></span>

### Fenster des Editors

Vier Tests öffnen das echte Fenster des Editors und steuern es mit Nachrichten, die an dieses Fenster gesendet werden, ohne den Fokus zu brauchen oder die Maus der Person zu bewegen, die den Rechner benutzt:

- `editor.frame`: der erste Start mit dem Standardlayout und einem einzigen Cursor; ein Panel in den fünf Zonen eines anderen andocken; ein eigenes Layout speichern; das Fenster auf seine Mindestgröße verkleinern; die Textskalierung in „Preferencias“ ändern; und mit beschädigten Dateien starten. `editor.frame.single_window` wiederholt den Durchlauf mit Panels, die auf das Hauptfenster beschränkt sind.
- `editor.viewports`: ein Panel in ein eigenes Fenster abdocken, das weiter auf Maus und Tastatur reagiert; es in der Größe ändern, ein anderes hineindocken und das Hauptfenster minimieren; und fünfzigmal ab- und andocken, ohne dass Fenster, Systemobjekte, Texturen oder Speicher wachsen.
- `editor.monitors`: Panels außerhalb des Hauptfensters kehren auf ihren Monitor zurück oder ins Hauptfenster, wenn ihr Monitor nicht mehr da ist; mit nur einem Monitor simuliert die Sitzung den fehlenden oder den, der den Platz gewechselt hat.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_editor_frame_tests`, `ae_editor_viewports_tests` und `ae_editor_monitors_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_editor_frame_tests ae_editor_viewports_tests ae_editor_monitors_tests --parallel
ctest --test-dir Build -R '^editor[.](frame|viewports|monitors)' --output-on-failure --no-tests=error
```

Es gibt sie nur unter Windows, sie tragen die Labels `integration` und `graphics` und laufen nacheinander (`RUN_SERIAL`), mit einem Zeitlimit von 300 s. `editor.frame.single_window` gibt es nur mit `AE_EDITOR_MULTIVIEWPORT`, das unter Windows standardmäßig eingeschaltet ist; ist es ausgeschaltet, prüft `editor.viewports`, dass die Panels das Hauptfenster nicht verlassen.

[FrameTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/FrameTests.cpp) · [ViewportsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ViewportsTests.cpp) · [MonitorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/MonitorsTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="gestor-de-proyectos-y-editores-de-raíz" aria-hidden="true"></span>

### Projektmanager und Editoren der Stammverzeichnisse

Fünf Suiten decken den Manager ab, mit dem `AwesomeEditor` startet, und den Editor jedes Stammverzeichnisses:

- `editor.project_store`, ohne Fenster: `projects.json` mit zwei Prozessen, die gleichzeitig schreiben, beschädigten Dateien und zukünftigen Versionen; der Zustand jedes Stammverzeichnisses; und das Hinzufügen eines vorhandenen Stammverzeichnisses, ohne es zu verändern.
- `editor.create_wizard`, ohne Fenster: Der Assistent „Nuevo proyecto“ erstellt bytegenau dasselbe wie `ae-project create` mit denselben Optionen, zeigt den Plan von `ae-project plan` und zeigt jeden Konflikt mit Datei und Feld, bevor etwas geschrieben wird.
- `editor.projects`, mit Fenster: der erste Start nur mit dem Manager, Stammverzeichnisse hinzufügen, mit dem Assistenten per Maus und Tastatur ein Spiel erstellen und den Editor des erstellten Stammverzeichnisses öffnen.
- `editor.root_editors`: Der Manager baut nur `<projekt>_editor`, öffnet ihn in einem eigenen Prozess, holt ihn in den Vordergrund, wenn er schon offen ist, und öffnet ihn nach „Compilar y reabrir“ neu; ein Build-Fehler, ein Abbruch oder ein belegter Ordner öffnen nichts.
- `editor.root_editor`, mit Fenster: Der Editor eines Stammverzeichnisses startet mit geöffnetem Stammverzeichnis und ohne den Manager, speichert seine Sitzung getrennt und stellt beim erneuten Öffnen sein Layout wieder her.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_editor_project_store_tests`, `ae_editor_create_wizard_tests`, `ae_editor_projects_tests`, `ae_editor_root_editors_tests` und `ae_editor_root_editor_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_editor_project_store_tests ae_editor_create_wizard_tests ae_editor_projects_tests ae_editor_root_editors_tests ae_editor_root_editor_tests --parallel
ctest --test-dir Build -R '^editor[.](project_store|create_wizard|projects|root_editors|root_editor)$' --output-on-failure --no-tests=error
```

Die ersten beiden sind `headless` und werden auf jedem System gebaut; die übrigen gibt es nur unter Windows. In `editor.projects` und `editor.root_editors` übernimmt ein Simulator die Rolle von CMake und des Editors des Stammverzeichnisses.

[ProjectStoreTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ProjectStoreTests.cpp) · [CreateWizardTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/CreateWizardTests.cpp) · [ProjectsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ProjectsTests.cpp) · [RootEditorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/RootEditorsTests.cpp) · [RootEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/RootEditorTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="explorador-contenido-y-detalles" aria-hidden="true"></span>

### Panels Explorador, Contenido und Detalles

Vier Suiten decken die Panels ab, mit denen man ein Stammverzeichnis durchsucht:

- `editor.file_tree`, ohne Fenster: der Baum des Stammverzeichnisses, nach Spielen gruppiert, ohne dass gegenüber der Festplatte eine Datei fehlt oder zu viel ist, ohne den Build und die Interna des Generators, ohne Verknüpfungen zu folgen und mit der Basis der Engine separat, schreibgeschützt.
- `editor.asset_index`, ohne Fenster: die Herkunft jedes Assets, die Filter, eine dateigetreue Vorschau, Importieren und Zuweisen mit dem Schreiberprotokoll und das Ändern des Menüs eines Spiels, ohne je außerhalb des Stammverzeichnisses zu schreiben.
- `editor.explorer`, mit Fenster: dasselbe von Anfang bis Ende, mit der Vorschau von Texturen, Sounds, Musik und Schriften und einer von außen hinzugefügten Datei, die ohne Neustart erscheint. Mit `AE_TEST_DEMOS_ROOT` durchläuft sie außerdem eine Kopie der neun Spiele von AwesomeDemos.
- `editor.details`, mit Fenster: Was ungespeichert in „Detalles“ eingegeben wurde, bleibt erhalten, während ein anderer Schreiber das Stammverzeichnis ändert, und ein Zusammenstoß zwischen Lesen und Schreiben überschreibt nichts und lässt sich wiederholen.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_editor_file_tree_tests`, `ae_editor_asset_index_tests`, `ae_editor_explorer_tests` und `ae_editor_details_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_editor_file_tree_tests ae_editor_asset_index_tests ae_editor_explorer_tests ae_editor_details_tests --parallel
ctest --test-dir Build -R '^editor[.](file_tree|asset_index|explorer|details)$' --output-on-failure --no-tests=error
```

Die ersten beiden sind `headless`; die mit Fenster gibt es nur unter Windows, und sie laufen nacheinander (`RUN_SERIAL`).

[FileTreeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/FileTreeTests.cpp) · [AssetIndexTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/AssetIndexTests.cpp) · [ExplorerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ExplorerTests.cpp) · [DetailsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/DetailsTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="eliminar-sin-perder-nada" aria-hidden="true"></span>

### Löschen, ohne etwas zu verlieren

Zwei Suiten prüfen, dass Aufräumen, Entfernen und Löschen nichts verlieren, was bleiben muss:

- `editor.delete_guards`, acht Fälle ohne Fenster: die sieben Schutzprüfungen von „Eliminar del disco“, jede mit ihrer Ursache; bei einer fehlgeschlagenen Prüfung oder einem falsch eingegebenen Namen wird keine Datei angerührt; Git warnt vor nicht committeten Änderungen oder einem fehlenden Remote; „Limpiar la compilación“ löscht `Build` und gibt `Save.json`, die Slots und die Screenshots mit denselben Bytes zurück; und „Quitar de la lista“ ändert nur `projects.json`.
- `editor.root_actions`, mit Fenster: dasselbe aus dem Manager heraus, ein in einem Editor geöffnetes Stammverzeichnis, das sich nicht löschen lässt, sowie ein Spiel, das in „Detalles“ entfernt und im „Explorador“ zurückgeholt wird, auch nach einem unterbrochenen Entfernen.

Mit `AE_TEST_RECYCLE_BIN=1` schicken beide außerdem ein Test-Stammverzeichnis in den Windows-Papierkorb und stellen es von dort wieder her.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_editor_delete_guards_tests` und `ae_editor_root_actions_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_editor_delete_guards_tests ae_editor_root_actions_tests --parallel
ctest --test-dir Build -R '^editor[.](delete_guards|root_actions)$' --output-on-failure --no-tests=error
```

`editor.delete_guards` ist `headless`; `editor.root_actions` gibt es nur unter Windows, und sie läuft allein (`RUN_SERIAL`).

[DeleteGuardsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/DeleteGuardsTests.cpp) · [RootActionsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/RootActionsTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="compilar-y-ejecutar-desde-el-editor" aria-hidden="true"></span>

### Bauen und Ausführen aus dem Editor

Drei Suiten decken ab, wie der Editor Werkzeuge und Prozesse startet:

- `editor.process_runner`, ohne Fenster, mit einem Test-Kindprozess, der CMake, CTest und das Spiel spielt: Die gesamte Ausgabe kommt an, auch mit Akzenten; Abbrechen beendet den ganzen Baum; Fehler von GCC, Clang und MSVC werden mit Datei und Zeile gelesen; genau das fehlende Werkzeug wird genannt; und ein langsamer Build lehnt einen zweiten ab.
- `editor.dialog_thread`: Die Systemdialoge laufen in einem eigenen STA-Thread, während der Thread des Editors im MTA weiter Nachrichten beantwortet; kein Fenster ist sichtbar.
- `editor.build`, mit Fenster und mit dem CMake-Simulator: aus dem Panel bauen, in einem eigenen Fenster spielen, die Tests des Stammverzeichnisses, ein Fehler, der seine Datei an der Zeile öffnet, ein langer Build, der die Oberfläche nicht blockiert, und ein fehlendes Ninja. Mit `AE_TEST_REAL_BUILD=1` und `AE_TEST_DEPS_DIR` wiederholt sie den Durchlauf mit den echten Werkzeugen auf einem frisch erstellten Stammverzeichnis.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_editor_process_runner_tests`, `ae_editor_dialog_thread_tests` und `ae_editor_build_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_editor_process_runner_tests ae_editor_dialog_thread_tests ae_editor_build_tests --parallel
ctest --test-dir Build -R '^editor[.](process_runner|dialog_thread|build)$' --output-on-failure --no-tests=error
```

Alle drei gibt es nur unter Windows, wo der Editor den Prozessbaum mit Job-Objekten beendet.

[ProcessRunnerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ProcessRunnerTests.cpp) · [DialogThreadTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/DialogThreadTests.cpp) · [BuildTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/BuildTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="muestras-opcionales" aria-hidden="true"></span>

### Optionale Beispiele

Zwei Suiten decken die Demos ab, die der Editor zum Herunterladen anbietet:

- `editor.samples`, ohne Fenster: Das Manifest der Engine legt jede Demo über Tag und Commit fest; das Herunterladen per Git oder als Archiv wird mit lokalen Remotes (`file://`) geprüft, und ein veränderter Hash, ein nicht vorhandenes Remote, ein Netzabbruch oder ein Abbrechen hinterlassen nichts Halbfertiges.
- `editor.samples_ui`, mit Fenster: die Willkommenskarte und ihr „No volver a preguntar“, der Reiter „Muestras“, das Herunterladen, Öffnen, Bauen und Spielen des Beispiels mit dem Simulator und sein Entfernen wie bei jedem Stammverzeichnis.

Mit `AE_TEST_NETWORK=1` verwenden beide außerdem die echten Demos von GitHub, festgelegt auf den Tag `v1.0.1`; `editor.samples_ui` braucht zusätzlich `AE_TEST_REAL_BUILD=1` und `AE_TEST_DEPS_DIR`, um bis zu deren Menü zu kommen. Ohne diese Variablen geht nichts ins Internet.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_editor_samples_tests` und `ae_editor_samples_ui_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_editor_samples_tests ae_editor_samples_ui_tests --parallel
ctest --test-dir Build -R '^editor[.]samples' --output-on-failure --no-tests=error
```

Es gibt sie nur unter Windows, und sie haben ein Zeitlimit von 300 s.

[SamplesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/SamplesTests.cpp) · [SamplesUiTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/SamplesUiTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="vista-de-juego-y-paneles-de-los-sistemas" aria-hidden="true"></span>

### Spielansicht und Panels der Systeme

Drei Suiten decken das im Editor gehostete Spiel und die Panels ab, die die Engine auslesen:

- `editor.game_view`, zwanzig Fälle mit dem Testspiel Probe: die Ansicht in ihrem Panel im Maßstab 1:1, ohne Strecken; die Wiedergabeleiste, in der jeder Schritt genau ein `Update` ist; der Spielfokus, den ein Klick in die Ansicht gibt und Umschalt+F1 zurückgibt; der Cursor, Alt+Enter, die Szenenauswahl, die Ansicht in einem Panel außerhalb des Hauptfensters und die Szene, die die Sitzung speichert.
- `editor.system_views`, ohne Fenster: was die Panels berechnen —Frame-Perzentile, Steuerung in Worten, fehlgeschlagene Ladevorgänge, Änderungen an `Save.json`— und der Entwurf von „Ajustes del proyecto“, der `Content/Config.json` gleich zurückschreibt, nur die bearbeitete Zeile ändert und einen ungültigen Wert mit Datei, Feld und Ursache ablehnt.
- `editor.system_panels`: Die Panels von „Depuración“ lesen live und ändern das Spiel über die öffentliche API; „Guardado“ schreibt nicht ohne Bestätigung, und beim Schließen ändert sich keine `Save.json` ohne ausdrückliche Aktion.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_editor_game_view_tests`, `ae_editor_system_views_tests` und `ae_editor_system_panels_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_editor_game_view_tests ae_editor_system_views_tests ae_editor_system_panels_tests --parallel
ctest --test-dir Build -R '^editor[.](game_view|system_views|system_panels)' --output-on-failure --no-tests=error
```

`editor.system_views` ist `headless` und hat ihre Variante `detects_failure`; die anderen beiden gibt es nur unter Windows, sie laufen im Ordner des Editors des Test-Stammverzeichnisses und hinterlassen dessen `Content/` unverändert.

[GameViewTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/GameViewTests.cpp) · [SystemViewsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/SystemViewsTests.cpp) · [SystemPanelsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/SystemPanelsTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="editor-de-niveles" aria-hidden="true"></span>

### Level-Editor

Vier Suiten decken das Bearbeiten von Levels auf dem Test-Stammverzeichnis Isla ab, einem Spiel vom Typ `level-2d`:

- `editor.level_commands`, ohne Fenster: Jeder Befehl lässt sich rückgängig machen und wiederholen, und alle rückgängig zu machen ergibt die Ausgangsbytes; ein Befehl, der das Level ungültig machen würde, kommt nicht hinein; der Wechsel des Elternobjekts behält die Pose in der Welt; ein Ziehen hinterlässt einen einzigen Befehl; und Kopieren, Einfügen, Prefabs und Level-Dateien überschreiben nichts, weil Beiseitegelegtes mit seinen Bytes nach `.ae-trash` wandert.
- `editor.level_picking`, ohne Fenster: die freie Kamera, die dieselbe Rechnung wie SFML macht; die Auswahl des obersten sichtbaren Objekts mit einem Pixel Toleranz; die Rechteckauswahl; ausgeblendete oder gesperrte Ebenen; die primäre Kamera; und die Manipulatoren zum Verschieben, Drehen und Skalieren.
- `editor.level_editor`, mit Fenster: der ganze Bearbeitungsdurchlauf; Speichern, Spielen und Anhalten, ohne das bearbeitete Level zu ändern; und die Bearbeitungsansicht, die dem ersten Frame des Spiels entspricht.
- `editor.level_tools`, mit Fenster: Prefabs, Ebenen, Kamera, Marker, Auslöser und Texturen sowie ein Spiel, das die bearbeitete Kamera nutzt, die Marker findet und die Zone bemerkt.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_editor_level_commands_tests`, `ae_editor_level_picking_tests`, `ae_editor_level_editor_tests` und `ae_editor_level_tools_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_editor_level_commands_tests ae_editor_level_picking_tests ae_editor_level_editor_tests ae_editor_level_tools_tests --parallel
ctest --test-dir Build -R '^editor[.]level_' --output-on-failure --no-tests=error
```

Die ersten beiden sind `headless` und haben ihre Variante `detects_failure`; die mit Fenster gibt es nur unter Windows, sie arbeiten auf einer Kopie des Test-Stammverzeichnisses und laufen nacheinander (`RUN_SERIAL`).

[LevelCommandsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/LevelCommandsTests.cpp) · [LevelPickingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/LevelPickingTests.cpp) · [LevelEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/LevelEditorTests.cpp) · [LevelToolsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/LevelToolsTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="dibujo-en-characterlab" aria-hidden="true"></span>

### Zeichnen in CharacterLab

CharacterLab liegt in `Tools/CharacterLab`, und seine Suiten gibt es nur mit dem Editor. Sieben decken das Zeichnen und den Arbeitsbereich ab:

- `characterlab.document`: das RGBA-Bild, die Ebenen und ihre Zusammensetzung, der Verlauf, begrenzt auf die letzten vierundsechzig Schritte, Transaktionen, Base64 mit den Vektoren aus RFC 4648 und die Texte.
- `characterlab.drafts`: Entwürfe mit kanonischen Bytes, strengem Lesen mit einer Diagnose pro Ursache, gültigen Namen und atomarem Speichern.
- `characterlab.raster` und `characterlab.painter`: lückenlose Linien, Formen, Pinsel, Füllen, Spiegeln, Auswahlen, Lasso, Transformationen und Zwischenablage; jeder Strich ist ein Schritt, der sich rückgängig machen lässt.
- `characterlab.palettes`: eigene Paletten, Paletten von GIMP und `.hex` sowie PNG-Bilder im Hin- und Rückweg.
- `characterlab.workbench`: die Sitzung mit dem Stammverzeichnis, mit ihrem vom Character System geprüften Katalog, dem automatischen Speichern nach zwei Sekunden ohne Zeichnen und den Wechseln von Projekt oder Stammverzeichnis, die speichern und schließen, was offen ist.
- `characterlab.workspace`, mit Fenster: der Arbeitsbereich „Personajes“ des Editors, gesteuert mit Klicks, die an sein Fenster gesendet werden, von „Lienzo“ und „Capas“ bis zum Importtisch, zu den Rigs, zur Zeitleiste und zu den Perspektiven.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_characterlab_document_tests`, `ae_characterlab_drafts_tests`, `ae_characterlab_raster_tests`, `ae_characterlab_painter_tests`, `ae_characterlab_palettes_tests`, `ae_characterlab_workbench_tests` und `ae_characterlab_workspace_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_characterlab_document_tests ae_characterlab_drafts_tests ae_characterlab_raster_tests ae_characterlab_painter_tests ae_characterlab_palettes_tests ae_characterlab_workbench_tests ae_characterlab_workspace_tests --parallel
ctest --test-dir Build -R '^characterlab[.](document|drafts|raster|painter|palettes|workbench|workspace)$' --output-on-failure --no-tests=error
```

Alle sind `headless` außer `characterlab.workspace`, die es nur unter Windows gibt, die allein läuft (`RUN_SERIAL`) und ein Zeitlimit von 300 s hat.

[DocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/DocumentTests.cpp) · [DraftTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/DraftTests.cpp) · [RasterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/RasterTests.cpp) · [PainterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PainterTests.cpp) · [PaletteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PaletteTests.cpp) · [WorkbenchTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/WorkbenchTests.cpp) · [WorkspaceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/WorkspaceTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="piezas-de-characterlab" aria-hidden="true"></span>

### Teile in CharacterLab

Vier Suiten decken ab, wie ein Teil entsteht und veröffentlicht wird:

- `characterlab.import`: Der Importtisch schneidet einen Bogen in Zellen, behält beim Zuschneiden den Fuß jedes Drehpunkts bei, beschriftet und verteilt die Zellen und bereitet einen Kandidatenkatalog vor, den das Character System prüft. Ein synthetischer Bogen in der Form des Einheitenbogens von Plaguefront gelangt bis zur Komposition der Engine, ohne dass seine Grafik ins Repository kommt.
- `characterlab.publish`: Veröffentlichen erzeugt eine neue, unveränderliche Version des Katalogs, vom Character System geprüft, und ändert mit dem Schreiberprotokoll nur `characterCatalog` im Deskriptor; ein anderer Schreiber zur Unzeit überschreibt nichts, und ohne `character-2d` in `enable` wird nichts veröffentlicht.
- `characterlab.parts`: das Datenblatt eines Teils mit seiner Identität, seiner Abdeckung und wer es nutzt; Metadaten oder Grafik mit derselben `partId` zu bearbeiten ist ein PATCH oder MINOR, und die Grafik kehrt unverändert auf den Tisch zurück.
- `characterlab.assembly`: das Teil aus den Ebenen der Zeichnung mit seiner Reihenfolge und die zusammengesetzte Ansicht mit den übrigen Teilen der aktiven Definition, mit Variante und einfärbbarem Kanal; alles öffnet sich in einer anderen Sitzung mit denselben Bytes.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_characterlab_import_tests`, `ae_characterlab_publish_tests`, `ae_characterlab_parts_tests` und `ae_characterlab_assembly_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_characterlab_import_tests ae_characterlab_publish_tests ae_characterlab_parts_tests ae_characterlab_assembly_tests --parallel
ctest --test-dir Build -R '^characterlab[.](import|publish|parts|assembly)$' --output-on-failure --no-tests=error
```

Alle vier sind `headless`. Mit `AE_TEST_PLAGUEFRONT_UNITS` probt `characterlab.import` außerdem mit einer Kopie des echten Einheitenbogens von Plaguefront.

[ImportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/ImportTests.cpp) · [PublishTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PublishTests.cpp) · [PartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PartTests.cpp) · [AssemblyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/AssemblyTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="apariencias-y-equipo" aria-hidden="true"></span>

### Aussehen und Ausrüstung

Drei Suiten decken ab, was eine Figur trägt:

- `characterlab.appearance`: was in jeden Slot passt; das anfängliche Aussehen mit dem Rückfallwert des Pflicht-Slots; die Änderungen, die erst beim Bestätigen mit „Aplicar“ gelten; die Ablehnungen, die Slot und Regel nennen; zwei unabhängige Akteure auf demselben Katalog; und die in eine Definition übernommenen Teile, ohne dass etwas in `Content/` landet.
- `characterlab.saved`: Das angewendete Aussehen wird in einem Slot des SaveManager pro Projekt und Name gespeichert, nur mit logischen IDs, öffnet sich mit denselben Bytes wieder und migriert ausdrücklich zwischen Versionen, auf einer Kopie und ohne vor der Annahme etwas zu schreiben.
- `characterlab.equipment`: die aus CharacterLab montierte Laterne, die mitten in einem Angriff gewechselte Ausrüstung, ohne den Treffer zu wiederholen, und Waffe, Schild, Rüstung und Helm in ihren Sockets mit der Reihenfolge jeder Ansicht.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_characterlab_appearance_tests`, `ae_characterlab_saved_tests` und `ae_characterlab_equipment_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_characterlab_appearance_tests ae_characterlab_saved_tests ae_characterlab_equipment_tests --parallel
ctest --test-dir Build -R '^characterlab[.](appearance|saved|equipment)$' --output-on-failure --no-tests=error
```

Alle drei sind `headless`.

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/AppearanceTests.cpp) · [SavedTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/SavedTests.cpp) · [EquipmentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/EquipmentTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="rigs-y-animación-en-characterlab" aria-hidden="true"></span>

### Rigs und Animation in CharacterLab

Sechs Suiten decken Skelett und Bewegung ab:

- `characterlab.rigs`: das Rig in Bearbeitung mit seinem Skelett, seinen Posen und den Bereichen, die das Ziehen respektiert, seinem Entwurf im Stammverzeichnis, der Prüfung durch das Character System und seiner Veröffentlichung als `rigs2d`.
- `characterlab.rigparts`: die Teile auf dem Rig mit Socket und Ebene jedes Fragments, was sie verdecken, eine Zeichnung pro Frame und die Verbindungen, die vor dem Bestätigen offen zu sehen sind.
- `characterlab.rigtemplates`: ein mit den Operationen des Panels gebautes Rig, als Vorlage gespeichert und auf zwei Definitionen angewendet; eine Ableitung zu bearbeiten berührt die Vorlage nicht, und eine andere Revision ist nicht kompatibel.
- `characterlab.pieces`: eine seitliche Rig-Vorlage aus getrennten Teilen, mit Sockets dort, wo sie sich berühren, Kreuzungsebenen dort, wo eines vor dem anderen vorbeigeht, und dem Hash jeder Quelldatei; der Compositor der Engine gibt jeden Frame Pixel für Pixel wieder, ebenso seine Spiegelung.
- `characterlab.timeline`: die Zeitleiste mit Clips, Frames, Markern, Bewegung und Teilspuren sowie eine Testfigur mit fünf Aktionen in acht Ansichten, die der Akteur im Spiel genauso abtastet wie die Vorschau; drei Sabotagen —ein verkehrt herum gebeugtes Knie, eine offene Verbindung und ein rutschender Fuß— werden erkannt.
- `characterlab.cliptemplates`: der Gang, als Clip-Vorlage gespeichert und auf eine andere kompatible Figur abgeleitet, die ihn abspielt; die Ableitung zu bearbeiten berührt die Vorlage nicht.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_characterlab_rigs_tests`, `ae_characterlab_rigparts_tests`, `ae_characterlab_rigtemplates_tests`, `ae_characterlab_pieces_tests`, `ae_characterlab_timeline_tests` und `ae_characterlab_cliptemplates_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_characterlab_rigs_tests ae_characterlab_rigparts_tests ae_characterlab_rigtemplates_tests ae_characterlab_pieces_tests ae_characterlab_timeline_tests ae_characterlab_cliptemplates_tests --parallel
ctest --test-dir Build -R '^characterlab[.](rigs|rigparts|rigtemplates|pieces|timeline|cliptemplates)$' --output-on-failure --no-tests=error
```

Alle sechs sind `headless`. Mit `AE_TEST_PIECES_RECIPE` liest `characterlab.pieces` außerdem ein Rezept von außerhalb des Repositorys.

[RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/RigTests.cpp) · [RigPartsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/RigPartsTests.cpp) · [RigTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/RigTemplateTests.cpp) · [PiecesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PiecesTests.cpp) · [TimelineTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/TimelineTests.cpp) · [ClipTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/ClipTemplateTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

<span id="biblioteca-perspectivas-y-maniquíes" aria-hidden="true"></span>

### Bibliothek, Perspektiven und Gliederpuppen

Vier Suiten durchlaufen den ganzen Ablauf zwischen Spielen:

- `characterlab.library`: Ein Spiel veröffentlicht ein gemeinsames Paket mit einem Teil und seinen Vorlagen; zwei andere fügen das Teil per deklariertem Import ein, die Vorlagen als Kopie mit ihrer Herkunft und eine Palette, und wird das Paket aktualisiert, entscheidet jedes selbst, wann es auf die neue Version wechselt.
- `characterlab.perspectives`: die Varianten in Draufsicht, isometrisch und seitlich einer Familie, jede mit ihrem Rig, ihrer Definition und ihrem Clip; die Grafik der einen gilt nicht in einer anderen, die Ausrüstung sitzt in jeder Ansicht an ihrem Platz, und ein Spiel, das nur die Engine linkt, lädt alle drei.
- `characterlab.mannequins`: Das Skript baut die Testpuppen der Engine von Grund auf; das Character System prüft ihre Teile und Aktionen, jeder von der Engine zusammengesetzte Frame malt etwas und passt auf seine Leinwand, und den Aufbau zu wiederholen ergibt dieselben Bytes, die des Pakets, das mit der Engine ausgeliefert wird.
- `characterlab.journey`: die elf Schritte von Anfang bis Ende mit zwei Spielen vom Typ `minimal@1`, eine Version, die veröffentlicht wird, während `add-part` läuft, und die Szene jedes Spiels in ihrem eigenen Prozess, der nur die Engine linkt.

Um nur diese Suiten zu bauen und auszuführen, nutze die Ziele `ae_characterlab_library_tests`, `ae_characterlab_perspectives_tests`, `ae_characterlab_mannequins_tests` und `ae_characterlab_journey_tests` und filtere nach Namen.

```sh
cmake --build Build --target ae_characterlab_library_tests ae_characterlab_perspectives_tests ae_characterlab_mannequins_tests ae_characterlab_journey_tests --parallel
ctest --test-dir Build -R '^characterlab[.](library|perspectives|mannequins|journey)$' --output-on-failure --no-tests=error
```

`characterlab.library` und `characterlab.mannequins` sind `headless`; `characterlab.perspectives` und `characterlab.journey` starten Prozesse und tragen das Label `integration`.

[LibraryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/LibraryTests.cpp) · [PerspectiveTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PerspectiveTests.cpp) · [MannequinTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/MannequinTests.cpp) · [JourneyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/JourneyTests.cpp) · [Registrierung in CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)
