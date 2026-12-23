---
title: Configuration
description: Window, time, audio, and cursor settings, and the limits of the current JSON configuration.
order: 3
category: Getting started
---

<span id="el-archivo-de-configuración" aria-hidden="true"></span>

## The configuration file

The engine reads `Content/Config.json` on startup. This example shows a single `games` entry. Since commit `88783ce`, the engine’s file leaves that list empty.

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

## What each value controls

| Key | Effect |
| --- | --- |
| `windowTitle` | Title of the SFML window. |
| `windowSize` | Initial windowed size and logical size of the game area. |
| `frameRateLimit` | Frame limit requested from the window; defaults to 120 if the key is absent. |
| `disableSfmlLogs` | Silences the SFML error stream when set to `true`. |
| `maximumDeltaTime` | Maximum simulation delta, in seconds, delivered by TimeManager per frame. |
| `globalVolume` | Global volume applied to the SFML listener. |
| `backgroundColor` | RGB tint of the background used by RenderManager. |
| `cursorSize` | Size in pixels of the longest side of the `Icon.png` cursor. Defaults to 24. |
| `cursorSpeed` | Cursor speed when moved with a controller. |
| `joystickDeadzone` | Default dead zone of the controller sticks, for the cursor and for scenes. One the player saves in `Save.json` takes precedence. |

The 120-frame limit is a setting, **not a performance measurement**. It does not imply a fixed simulation timestep either: time varies per frame and is capped by `maximumDeltaTime`.

<span id="cambiar-la-configuración" aria-hidden="true"></span>

## Change the configuration

Edit the JSON while the application is closed, then run it again from the repository root. Configuration is loaded at startup, and there is no automatic file reload. In the editor, “Ajustes del proyecto” edits the `Config.json` of the open root and validates it the same way the engine does at startup.

Keep the keys and types shown in the example. A missing file or invalid JSON does not prevent startup: the engine uses all the default values. If a key is missing, has another type or falls outside its range, only that key takes its default value and the rest is kept. Each problem is written to the log at startup with the file, the field and the cause, for example `Content/Config.json: field 'globalVolume' must be between 0 and 100 (found 150); using the default value`.

`windowSize` sets the design size used by games. When the window changes size, the engine adapts rendering to the actual size and keeps the design coordinates and proportions.

<span id="configuración-de-cada-juego" aria-hidden="true"></span>

## Per-game configuration

The `games` list defines which games the menu shows and in what order. `name` must match the `SceneFactory` key. `title` is the label and `controls` is the help text. Restart the engine after editing the file. An entry whose `name`, `title` or `controls` is not text is left out of the menu; if `name` does not match any registered scene, its button appears but does nothing. The log reports both cases at startup.

After those entries, the menu adds a button for each project generated with `ae-project`, even if `Config.json` is missing or invalid; those created with `--hidden` are registered by name only. Those that set `menu.order` come first, from lowest to highest, and the rest follow by ID; with no buttons at all, the menu shows “Sin juegos disponibles”. The engine’s `Config.json` and that of each generated project leave `games` empty, because the buttons come from the descriptors. See [Create your own project](/en/docs/instalacion/#crear-un-proyecto-propio).

Game rules live in their project’s `Games/Include/Config` and require a rebuild when changed. Unless told otherwise, `Engine` starts the `Menu` scene; the `firstScene` key can name another registered scene.

<span id="preferencias-del-sitio-y-del-motor" aria-hidden="true"></span>

## Website and engine preferences

This site's light, dark, or system selector changes only its web interface. The engine configures TGUI with `Content/Themes/Dark.txt`; this documentation does not assume that the web selector exists inside the executable.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Original Config.json values](https://github.com/Arukado01/AwesomeEngine/blob/843ff80279f1a12efdbd940d0ded5068246daf81/Content/Config.json).
- [Config.json without games](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Content/Config.json).
- [EngineConfig loading](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/EngineConfig.cpp).
- [Order of the generated buttons](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tools/ProjectGenerator/Source/Registry.cpp).
- [Scene registration at startup](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/Engine.cpp).
- [Delta time calculation](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Managers/TimeManager.cpp).
