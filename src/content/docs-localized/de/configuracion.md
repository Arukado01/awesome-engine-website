---
title: Konfiguration
description: Einstellungen für Fenster, Zeit, Audio und Cursor sowie Grenzen der aktuellen JSON-Konfiguration.
order: 3
category: Erste Schritte
---

<span id="el-archivo-de-configuración" aria-hidden="true"></span>

## Die Konfigurationsdatei

Die Engine liest `Content/Config.json` beim Start. Das Beispiel zeigt einen Eintrag in `games`. Seit Commit `865759c` lässt die Datei der Engine diese Liste leer.

```json
{
  "windowTitle": "Awesome Engine",
  "windowSize": [800, 800],
  "frameRateLimit": 120,
  "disableSfmlLogs": true,
  "maximumDeltaTime": 0.03,
  "globalVolume": 100,
  "backgroundColor": [100, 100, 100],
  "cursorSize": 21,
  "cursorSpeed": 800,
  "joystickDeadzone": 0.1,
  "games": [
    {
      "name": "Clicker",
      "title": "Clicker",
      "controls": "Hit: Left Click / South"
    }
  ]
}
```

<span id="qué-controla-cada-valor" aria-hidden="true"></span>

## Was die einzelnen Werte steuern

| Schlüssel | Wirkung |
| --- | --- |
| `windowTitle` | Titel des SFML-Fensters. |
| `windowSize` | Anfängliche Fenstergröße und logische Größe des Spielbereichs. |
| `frameRateLimit` | Für das Fenster angeforderte Bildratenbegrenzung; standardmäßig 120, wenn der Schlüssel fehlt. |
| `disableSfmlLogs` | Unterdrückt den SFML-Fehlerstream, wenn der Wert `true` ist. |
| `maximumDeltaTime` | Maximaler Simulationszeitschritt in Sekunden, den TimeManager pro Frame liefert. |
| `globalVolume` | Globale Lautstärke des SFML-Listeners. |
| `backgroundColor` | RGB-Färbung des von RenderManager verwendeten Hintergrunds. |
| `cursorSize` | Längste Seite des Zeigers aus `Icon.png` in Pixeln. Der Standardwert ist 24. |
| `cursorSpeed` | Geschwindigkeit des Cursors bei Steuerung mit dem Controller. |
| `joystickDeadzone` | Schwelle, unter der kleine Stickbewegungen beim Bewegen des Cursors ignoriert werden. |

Die Begrenzung auf 120 Frames ist eine Einstellung, **keine Leistungsmessung**. Sie bedeutet auch nicht, dass die Simulation einen festen Zeitschritt verwendet: Die Zeit variiert pro Frame und wird durch `maximumDeltaTime` begrenzt.

<span id="cambiar-la-configuración" aria-hidden="true"></span>

## Die Konfiguration ändern

Ändere das JSON bei geschlossener Anwendung und starte sie erneut aus dem Repository-Stammverzeichnis. Die Konfiguration wird beim Start geladen; es gibt weder automatisches Neuladen noch ein Einstellungsfenster, das diese Werte schreibt.

Behalte die Schlüssel und Typen des Beispiels bei. Eine fehlende Datei oder ungültiges JSON verhindert den Start nicht: Die Engine verwendet alle Standardwerte. Fehlt ein Schlüssel, hat er einen anderen Typ oder liegt er außerhalb seines Bereichs, erhält nur dieser Schlüssel seinen Standardwert, der Rest bleibt erhalten. Jedes Problem landet beim Start mit Datei, Feld und Ursache im Protokoll, zum Beispiel `Content/Config.json: field 'globalVolume' must be between 0 and 100 (found 150); using the default value`.

`windowSize` legt die Referenzgröße für die Spiele fest. Ändert sich die Fenstergröße, passt die Engine die Darstellung an die tatsächliche Größe an und behält die Koordinaten und Proportionen bei.

<span id="configuración-de-cada-juego" aria-hidden="true"></span>

## Konfiguration der einzelnen Spiele

Die Liste `games` bestimmt die Spiele im Menü und ihre Reihenfolge. `name` muss dem Schlüssel in `SceneFactory` entsprechen. `title` ist die Beschriftung und `controls` der Hilfetext. Starte die Engine nach Änderungen neu. Ein Eintrag, dessen `name`, `title` oder `controls` kein Text ist, wird im Menü ausgelassen; entspricht `name` keiner registrierten Szene, erscheint die Schaltfläche, bewirkt aber nichts. Das Protokoll meldet beide Fälle beim Start.

Nach diesen Einträgen fügt das Menü für jedes mit `ae-project` generierte Projekt eine Schaltfläche hinzu, auch wenn `Config.json` fehlt oder ungültig ist; mit `--hidden` erstellte Projekte werden nur über ihren Namen registriert. Projekte mit `menu.order` kommen zuerst, aufsteigend, die übrigen danach nach ID; ganz ohne Schaltflächen zeigt das Menü „Sin juegos disponibles“. Die `Config.json` der Engine und die jedes generierten Projekts lassen `games` leer, weil die Schaltflächen aus den Deskriptoren stammen. Siehe [Ein eigenes Projekt erstellen](/de/docs/instalacion/#crear-un-proyecto-propio).

Die Regeln liegen im `Games/Include/Config` des jeweiligen Projekts. Änderungen erfordern eine Neukompilierung. `Engine` startet die Szene `Menu`.

<span id="preferencias-del-sitio-y-del-motor" aria-hidden="true"></span>

## Einstellungen der Website und der Engine

Die Auswahl zwischen hellem, dunklem und System-Design auf dieser Website verändert nur ihre Weboberfläche. Die Engine richtet TGUI mit `Content/Themes/Dark.txt` ein; die Dokumentation setzt nicht voraus, dass die Web-Designauswahl im Programm existiert.

<span id="fuentes" aria-hidden="true"></span>

## Quellen

- [Originalwerte von Config.json](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Content/Config.json).
- [Config.json ohne Spiele](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Content/Config.json).
- [Einlesen von EngineConfig](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Source/Core/EngineConfig.cpp).
- [Reihenfolge der generierten Schaltflächen](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tools/ProjectGenerator/Source/Registry.cpp).
- [Registrierung der Szenen beim Start](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Engine/Source/Core/Engine.cpp).
- [Berechnung der Delta-Zeit](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/TimeManager.cpp).
