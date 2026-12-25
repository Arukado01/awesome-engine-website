---
title: Einführung
description: Was Awesome Engine enthält, was du in seinem Code untersuchen kannst und wie der Status der Systeme zu verstehen ist.
order: 1
category: Erste Schritte
---

<span id="un-motor-2d-que-puedes-recorrer-por-dentro" aria-hidden="true"></span>

## Eine 2D-Engine, die du von innen erkunden kannst

Awesome Engine ist eine in **C++20** geschriebene Spiele-Engine auf Basis von SFML. Ihr Kern verbindet Szenen mit Diensten für Rendering, Ressourcen, Eingabe, Audio, Benutzeroberflächen und Persistenz. Die Demos in AwesomeDemos zeigen die Verwendung dieser Dienste aus C++.

Diese Dokumentation verwendet den [Commit `9d63e66`](https://github.com/Arukado01/AwesomeEngine/tree/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf) als öffentliche Referenz. Seit Commit `90c8a77` gehören die neun Spiele nicht mehr zur Engine: Sie bilden das Projekt AwesomeDemos, das gegen sie gebaut wird.

<span id="lo-que-encontrarás" aria-hidden="true"></span>

## Was du findest

- **Neun Demos:** Bounce, Clicker, MemoryCard, TicTacToe, MineSweeper, Runner, Tetris, Pong und Breakout, in AwesomeDemos. Ohne andere Angabe startet die Engine in ihrem Hauptmenü.
- **2D-Rendering:** darstellbare SFML-Objekte, Zwischentexturen und die Nachbearbeitung mit Bloom und Monitor.
- **Aktionsbasierte Eingabe:** Tastatur, Maus und Controller mit mehreren Belegungen für dieselbe Aktion.
- **Gemeinsame Dienste:** Ressourcen, Zeit, Audio, Partikel, JSON-Speicherung und PNG-Aufnahmen.
- **TGUI-Oberfläche:** Widgets und ein Pausen-Overlay, die in die Fensterereignisse eingebunden sind.

Diese Systeme werden über `EngineContext` verbunden. Jedes Spiel implementiert die Schnittstelle `Scene` und verwaltet seine eigenen Objekte und Regeln. Es gibt keine ECS-Architektur. Der Editor und CharacterLab sind eigene Werkzeuge, die mit `AE_BUILD_EDITOR` gebaut werden.

<span id="el-recorrido-recomendado" aria-hidden="true"></span>

## Der empfohlene Einstieg

1. [Installiere und kompiliere das Projekt](/de/docs/instalacion/).
2. [Prüfe die Laufzeitkonfiguration](/de/docs/configuracion/).
3. [Verfolge die Engine-Schleife und ihre Abhängigkeiten](/de/docs/arquitectura/).
4. [Lies den Vertrag der Szenen](/de/docs/escenas/).
5. Erkunde [Rendering](/de/docs/renderizado/), [Ressourcen](/de/docs/recursos/) sowie [Eingabe und Audio](/de/docs/entrada-audio/).

<span id="cómo-interpretar-los-estados" aria-hidden="true"></span>

## So sind die Statusangaben zu verstehen

| Status | Bedeutung auf dieser Website |
| --- | --- |
| Implementiert | In der Referenzrevision existiert konkreter Code. Das ist keine Zertifizierung sämtlicher Plattformen oder Anwendungsfälle. |
| In Entwicklung | Eine Implementierung oder Änderungen liegen lokal vor, sind aber noch nicht Teil des Referenz-Commits. |
| Experimentell | Der Code existiert, seine Einbindung ist jedoch deaktiviert oder nicht am beschriebenen normalen Ablauf beteiligt. |
| Geplant | Das Projekt muss eine entsprechende Absicht dokumentiert haben. Ohne diesen Nachweis wird keine Funktion so eingeordnet. |

`AudioGroup`, `SpriteAnimator`, `CollisionManager`, `SweptAabb` und die gemeinsamen Uhren sind in der öffentlichen Referenzrevision enthalten.

<span id="alcance-de-la-plataforma" aria-hidden="true"></span>

## Plattformumfang

Das Repository enthält eine Arbeitskonfiguration für **Windows mit MinGW, Ninja und GDB**. Das Audit bestätigt weder Kompilierung noch Ausführung unter Linux, macOS, auf Mobilgeräten oder im Browser. Die verwendeten Bibliotheken allein belegen keine vollständige Plattformkompatibilität der Engine.

Der Engine-Code steht unter der [MIT-Lizenz](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/LICENSE.md). Die Einträge im Änderungsverlauf beziehen sich auf echte Commits, nicht auf erfundene Release-Versionen.

<span id="fuentes" aria-hidden="true"></span>

## Quellen

- [Abhängigkeiten und Build-Optionen](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/CMakeLists.txt).
- [Registrierung der Szenen](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [Dienste von EngineContext](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Core/EngineContext.h).
- [Entfernung der Demos](https://github.com/Arukado01/AwesomeEngine/commit/90c8a77c5309429cfbb0a23570147e3bcc6edb31).
