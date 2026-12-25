---
title: Konfiguration
description: Einstellungen für Fenster, Zeit, Audio und Cursor sowie Grenzen der aktuellen JSON-Konfiguration.
order: 3
category: Erste Schritte
---

<span id="el-archivo-de-configuración" aria-hidden="true"></span>

## Die Konfigurationsdatei

Die Engine liest `Content/Config.json` beim Start. Das Beispiel zeigt einen Eintrag in `games`. Seit Commit `90c8a77` lässt die Datei der Engine diese Liste leer.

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
| `joystickDeadzone` | Standard-Totzone der Controller-Sticks, für den Cursor und für die Szenen. Eine vom Spieler in `Save.json` gespeicherte hat Vorrang. |

Die Begrenzung auf 120 Frames ist eine Einstellung, **keine Leistungsmessung**. Sie bedeutet auch nicht, dass die Simulation einen festen Zeitschritt verwendet: Die Zeit variiert pro Frame und wird durch `maximumDeltaTime` begrenzt.

<span id="cambiar-la-configuración" aria-hidden="true"></span>

## Die Konfiguration ändern

Ändere das JSON bei geschlossener Anwendung und starte sie erneut aus dem Repository-Stammverzeichnis. Die Konfiguration wird beim Start geladen, und die Datei wird nicht automatisch neu geladen. Im Editor bearbeitet „Ajustes del proyecto“ die `Config.json` des geöffneten Stammverzeichnisses und prüft sie so, wie die Engine es beim Start tut.

Behalte die Schlüssel und Typen des Beispiels bei. Eine fehlende Datei oder ungültiges JSON verhindert den Start nicht: Die Engine verwendet alle Standardwerte. Fehlt ein Schlüssel, hat er einen anderen Typ oder liegt er außerhalb seines Bereichs, erhält nur dieser Schlüssel seinen Standardwert, der Rest bleibt erhalten. Jedes Problem landet beim Start mit Datei, Feld und Ursache im Protokoll, zum Beispiel `Content/Config.json: field 'globalVolume' must be between 0 and 100 (found 150); using the default value`.

`windowSize` legt die Referenzgröße für die Spiele fest. Ändert sich die Fenstergröße, passt die Engine die Darstellung an die tatsächliche Größe an und behält die Koordinaten und Proportionen bei.

<span id="configuración-de-cada-juego" aria-hidden="true"></span>

## Konfiguration der einzelnen Spiele

Die Liste `games` bestimmt die Spiele im Menü und ihre Reihenfolge. `name` muss dem Schlüssel in `SceneFactory` entsprechen. `title` ist die Beschriftung und `controls` der Hilfetext. Starte die Engine nach Änderungen neu. Ein Eintrag, dessen `name`, `title` oder `controls` kein Text ist, wird im Menü ausgelassen; entspricht `name` keiner registrierten Szene, erscheint die Schaltfläche, bewirkt aber nichts. Das Protokoll meldet beide Fälle beim Start.

Nach diesen Einträgen fügt das Menü für jedes mit `ae-project` generierte Projekt eine Schaltfläche hinzu, auch wenn `Config.json` fehlt oder ungültig ist; mit `--hidden` erstellte Projekte werden nur über ihren Namen registriert. Projekte mit `menu.order` kommen zuerst, aufsteigend, die übrigen danach nach ID; ganz ohne Schaltflächen zeigt das Menü „Sin juegos disponibles“. Die `Config.json` der Engine und die jedes generierten Projekts lassen `games` leer, weil die Schaltflächen aus den Deskriptoren stammen. Siehe [Ein eigenes Projekt erstellen](/de/docs/instalacion/#crear-un-proyecto-propio).

Die Regeln liegen im `Games/Include/Config` des jeweiligen Projekts. Änderungen erfordern eine Neukompilierung. Ohne andere Angabe startet `Engine` die Szene `Menu`; der Schlüssel `firstScene` kann eine andere registrierte Szene nennen.

<span id="preferencias-del-sitio-y-del-motor" aria-hidden="true"></span>

## Einstellungen der Website und der Engine

Die Auswahl zwischen hellem, dunklem und System-Design auf dieser Website verändert nur ihre Weboberfläche. Die Engine richtet TGUI mit `Content/Themes/Dark.txt` ein; die Dokumentation setzt nicht voraus, dass die Web-Designauswahl im Programm existiert.

<span id="fuentes" aria-hidden="true"></span>

## Quellen

- [Originalwerte von Config.json](https://github.com/Arukado01/AwesomeEngine/blob/ac217def71f218546c04777161952b91ec9fe2b0/Content/Config.json).
- [Config.json ohne Spiele](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Content/Config.json).
- [Einlesen von EngineConfig](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/EngineConfig.cpp).
- [Reihenfolge der generierten Schaltflächen](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tools/ProjectGenerator/Source/Registry.cpp).
- [Registrierung der Szenen beim Start](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/Engine.cpp).
- [Berechnung der Delta-Zeit](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/TimeManager.cpp).
