---
title: Installation und Kompilierung
description: Bereite CMake und einen C++20-Compiler vor, erstelle die ausführbare Datei und starte sie aus dem richtigen Verzeichnis.
order: 2
category: Erste Schritte
---

<span id="requisitos-del-proyecto" aria-hidden="true"></span>

## Voraussetzungen des Projekts

| Werkzeug | Verifizierte Voraussetzung |
| --- | --- |
| C++-Compiler | Unterstützung für C++20 und die verwendete Standardbibliothek, einschließlich `std::format`. |
| CMake | Version 3.28 oder neuer. |
| Git | Zum Klonen des Projekts und Herunterladen von SFML über FetchContent erforderlich. |
| Ninja | Erforderlich, wenn du den Generator aus den Befehlen dieses Leitfadens wählst. |
| Internetverbindung | Die erste Konfiguration lädt Abhängigkeiten herunter. |

Die in `.vscode` eingerichtete Umgebung verwendet Windows, MinGW GCC, Ninja und GDB. Die folgenden Befehle leiten sich aus `CMakeLists.txt` und dieser Konfiguration ab; sie stellen keine zertifizierte Build-Matrix dar.

<span id="obtener-el-código" aria-hidden="true"></span>

## Den Code abrufen

In einem Terminal, in dem die Werkzeuge über `PATH` erreichbar sind:

```sh
git clone https://github.com/Arukado01/AwesomeEngine.git
cd AwesomeEngine
```

Um genau den hier beschriebenen Code anzusehen, kannst du in einer neuen Kopie die geprüfte Revision auswählen:

```sh
git checkout 5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52
```

Dieser letzte Befehl setzt die Kopie auf einen bestimmten Commit. Wenn du Änderungen entwickeln möchtest, erstelle vor Beginn einen eigenen Branch. Die Dokumentation verlinkt jede Quelle ebenfalls auf diese Revision, damit du sie mit späteren Aktualisierungen vergleichen kannst.

<span id="configurar-y-compilar" aria-hidden="true"></span>

## Konfigurieren und kompilieren

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug
cmake --build Build --parallel
```

Seit Commit `eab6f07` baut CMake `Engine/Source` als statische Bibliothek, und derselbe Build erzeugt `ae-project`, den Projektgenerator. Seit `a706f69` liegen die Spiele nicht mehr in der Engine: `AwesomeEngine` ist eine minimale ausführbare Datei, die nur das Menü enthält. Wird die Engine allein gebaut, ist `AE_BUILD_EDITOR` aktiv, und der Build erzeugt auch den Editor `AwesomeEditor`; `-DAE_ENABLE_LAN=ON` fügt das Netzwerk und den Raumserver `ae-rooms` hinzu. Die Abhängigkeiten werden mit `FetchContent` bezogen:

- SFML 3.1.0.
- nlohmann/json 3.12.0.
- spdlog 1.16.0.
- TGUI 1.13.0.
- magic_enum 0.9.8.
- Dear ImGui 1.91.9b, Docking-Zweig, und ImGui-SFML 3.0, nur mit `AE_BUILD_EDITOR`.

Für einen getrennten Release-Build:

```sh
cmake -S . -B BuildRelease -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build BuildRelease --parallel
```

Das Projekt sieht auch Optionen für den MSVC-Compiler vor, die obigen Schritte verwenden jedoch Ninja und den Compiler deiner Umgebung. Mische keine Generatoren oder Compiler im selben Build-Verzeichnis.

<span id="ejecutar-las-pruebas-unitarias" aria-hidden="true"></span>

## Unit-Tests ausführen

Befehle und verfügbare Testsuiten findest du in der [Testanleitung der Engine](/de/docs/pruebas/).

<span id="ejecutar-en-windows" aria-hidden="true"></span>

## Unter Windows ausführen

Lass das Terminal im **Stammverzeichnis des Repositorys**, neben `Content`:

```powershell
.\Build\AwesomeEngine.exe
```

Die Engine startet im Hauptmenü. Seit Commit `a706f69` bringt sie keine Spiele mit: Ohne Projekte zeigt das Menü „Sin juegos disponibles“. Wenn ein Projekt Spiele mitbringt, startest du mit der linken Maustaste oder der Süd-Taste am Controller das Spiel unter dem Zeiger; ein Rechtsklick oder die West-Taste zeigt die Steuerung.

Das Arbeitsverzeichnis ist wichtig. Konfiguration, Shader, Schrift und andere Ressourcen werden über relative Pfade wie `Content/Config.json` geladen. Ein Start aus `Build` kann verhindern, dass die Engine sie findet.

<span id="crear-un-proyecto-propio" aria-hidden="true"></span>

## Ein eigenes Projekt erstellen

`ae-project` gibt es seit Commit `eab6f07`; es erstellt aus einem Profil des Katalogs ein Projekt in einem eigenen Ordner außerhalb der Engine. Der Katalog enthält vier Profile: `minimal@1`, eine navigierbare 2D-Szene, die sich über das Menü öffnet, pausiert, neu startet und zum Menü zurückkehrt; `level-2d@1`, mit Levels als Daten in `Content/Scenes`; `tactical-hex@1`, ein Hexfeld mit Routen nach Kosten; und `tactical-stealth@1`, ein Schauplatz auf zwei Höhen mit einem Beobachter. Im Stammverzeichnis der Engine zeigt `list` den Katalog, `plan` die Dateien, die veröffentlicht würden, ohne etwas zu schreiben, und `create` veröffentlicht sie:

```sh
./Build/ae-project list
./Build/ae-project plan --id IslaDemo --profile minimal@1 --root ../IslaDemo
./Build/ae-project create --id IslaDemo --profile minimal@1 --root ../IslaDemo
```

`create` veröffentlicht `CMakeLists.txt`, `Content/Config.json` und die Dateien der Szene in `Games/Include` und `Games/Source`; zuletzt folgt der Deskriptor `Games/Projects/IslaDemo.json`, der das Projekt als vollständig markiert. Wiederholst du den Befehl mit denselben Optionen, ändert sich nichts, und `create` überschreibt nie eine Datei, die du bearbeitet hast. Um das Projekt zu ändern, bearbeite den Deskriptor, statt `create` zu wiederholen. `add-part` fügt dem Projekt ein `.h`/`.cpp`-Paar hinzu, und `validate --all` prüft seine Deskriptoren und Dateien.

Zwei Optionen von `create` bestimmen, wie das Projekt erscheint: `--order` legt die Position seiner Schaltfläche im Menü fest, von 1 bis 999, und Projekte ohne Position folgen danach, nach ID; `--project` benennt das CMake-Projekt und die ausführbare Datei, wenn das Stammverzeichnis noch keine `CMakeLists.txt` hat, und ohne die Option wird die ID verwendet. Auch die neun Demos entstehen so: Seit `a706f69` bilden sie das Projekt AwesomeDemos.

Kompiliere das Projekt gegen deine Kopie der Engine und starte es aus seinem Ordner `Build`, in den CMake die Basisressourcen aus `Content/` der Engine und das `Content/` des Projekts kopiert:

```sh
cd ../IslaDemo
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug "-DAE_ENGINE_DIR=../AwesomeEngine"
cmake --build Build --parallel
```

```powershell
cd Build
.\IslaDemo.exe
```

Das Menü der Engine zeigt die Schaltfläche des Projekts. Behalte in PowerShell die Anführungszeichen um `-DAE_ENGINE_DIR`: Ohne sie kommt die Variable leer bei CMake an. Für einen reproduzierbaren Build ohne lokale Kopie übergib `-DAE_ENGINE_GIT_REPOSITORY` mit der URL der Engine und `-DAE_ENGINE_GIT_TAG` mit einem festen Tag oder Commit; `main`, `master`, `develop` und `HEAD` werden abgelehnt, weil sie sich bewegen.

Um das Projekt zu testen, baut `ae_add_project_test(<name> PROJECT <target> SOURCES <cpp>... [LABELS <label>...])` einen Test gegen seine Szenen und sein Register, ohne das `main` des Runners, und registriert ihn in CTest, sodass er im Ausführungsverzeichnis läuft.

`ae-project` endet mit 0 bei Erfolg, 1 bei ungültiger Eingabe, 2 bei einem Konflikt, ohne deine Dateien anzutasten, und 3 bei einem Dateisystemfehler.

<span id="trabajo-con-vs-code" aria-hidden="true"></span>

## Mit VS Code arbeiten

Das Repository enthält Build-Aufgaben und eine Debugging-Konfiguration für GDB. Die Debugging-Konfiguration startet den Editor, `Build/Editor/AwesomeEditor.exe`, mit diesem Ordner als Arbeitsverzeichnis.

Einige Editoroptionen enthalten absolute Pfade vom Rechner des Autors. Passe die Pfade zu Compiler und Werkzeugen an deine Installation an; übernimm sie nicht als allgemeine Voraussetzungen.

<span id="si-la-compilación-o-el-arranque-fallan" aria-hidden="true"></span>

## Wenn Build oder Start fehlschlagen

Sieh unter [Fehlerbehebung](/de/docs/problemas/) nach: Dort werden Werkzeugprobleme, fehlgeschlagene Downloads, Ressourcenprobleme und bekannte Einschränkungen des Codes unterschieden. Dieser Leitfaden veröffentlicht weder einen Installer noch eine plattformübergreifende Binärdatei.

<span id="fuentes" aria-hidden="true"></span>

## Quellen

- [CMakeLists.txt](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/CMakeLists.txt).
- [Build-Aufgaben](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/.vscode/tasks.json).
- [Debugging und Arbeitsverzeichnis](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/.vscode/launch.json).
- [Befehle von ae-project](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tools/ProjectGenerator/Source/Cli.cpp).
- [Funktion `ae_add_project`](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/cmake/AwesomeEngineProject.cmake).
- [CMake-Vorlage der Projekte](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tools/ProjectGenerator/Templates/scene-basic@1/CMakeLists.txt.in).
- [Text des leeren Menüs](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Include/Scene/Menu/MenuConfig.h).
