---
title: Input, audio, and interface
description: Action bindings, controllers, global shortcuts, audio playback, and TGUI widgets.
order: 8
category: Systems
---

<span id="una-acción-varias-entradas" aria-hidden="true"></span>

## One action, multiple inputs

InputManager uses integer action identifiers and an `unordered_multimap` of bindings. An action can be associated with more than one input. `Pressed(action)` returns true when any of its bindings is pressed.

The binding types in the reference revision are:

```cpp
struct Keyboard {
  sf::Keyboard::Scan key;
};
struct Mouse {
  sf::Mouse::Button button;
};
struct Gamepad {
  GamepadButton button;
  int id = 0;
};
struct Axis {
  sf::Joystick::Axis axis;
  float threshold = 0.5f;
  int id = 0;
};

using Binding = std::variant<Keyboard, Mouse, Gamepad, Axis>;
```

These types belong to the `Input` namespace. `Pressed` queries the current state; `JustPressed` and `JustReleased` give the frame's edge, computed just before `Scene::Update`. Scenes also have `OnEvent` for discrete events.

Axes are normalized by dividing their value by 100, then compared with the configured positive or negative threshold. Engine clears bindings when changing scenes; each game must set up its own again when starting.

<span id="mandos-y-cursor" aria-hidden="true"></span>

## Controllers and cursor

The code contains logical button tables for Xbox and PlayStation; the generic profile uses each physical button as is. With the default `Auto` profile, it selects the Xbox table when it identifies Microsoft's vendor ID and the PlayStation table in all other cases. The player can set another profile in the controller preferences, which the engine saves in `Save.json`. This heuristic does not guarantee the same mapping for every controller.

The L2/R2 triggers have no button in the Xbox table, so an L2 or R2 button binding is read from the triggers: on Windows, through XInput if the controller is Microsoft's; otherwise, from the shared Z axis, or from Z and R if the preferences separate the triggers. Axes are a separate binding type.

CursorManager moves the cursor with the left stick, using the dead zone, sensitivity, and inversion from the controller preferences. It also converts the mouse position into a view's coordinates. GuiManager turns the logical South button into click events for widgets.

<span id="atajos-globales" aria-hidden="true"></span>

## Global shortcuts

| Input | Action |
| --- | --- |
| F12 | Save a PNG screenshot. |
| Alt + Enter | Toggle fullscreen on trial, pending confirmation. The numeric keypad Enter key works too. |
| Enter | Keep the pending display mode and save it. With no pending change, it reaches the scene like any other key. |
| R | Restart the active scene. |
| Escape / controller Start | Toggle the pause panel during a game. With a display change pending, revert it. |
| M / controller Select | Return to the main menu. |

Shortcuts are processed in `EngineVisitor`. A scene that declares `handlesPause` in its `ScenePolicy` receives Escape, Start, R, M, and Select like any other key. Losing focus pauses the scene. On regaining focus, it resumes only if neither the overlay nor the display confirmation is open.

Alt + Enter applies the new mode on trial and opens a window with a 10-second countdown, measured in real time even while the scene is paused. Enter or the Mantener button keep the mode and save it in `Content/Save.json`; Escape, Start, the Revertir button, another Alt + Enter or the end of the countdown restore the previous one. The confirmed mode is applied on the next startup without asking again.

<span id="audio-de-la-revisión-de-referencia" aria-hidden="true"></span>

## Audio in the reference revision

AudioManager provides global volume and Music/Effect channel levels. ResourceManager supplies shared buffers and music; each scene manages its sources.

```cpp
void AudioManager::SetGlobalVolume(float volume) {
  sf::Listener::setGlobalVolume(volume);
}
```

<span id="trabajo-local-en-desarrollo" aria-hidden="true"></span>

<span id="grupos-de-audio" aria-hidden="true"></span>

### Audio groups

`AudioManager::CreateGroup` creates an `AudioGroup` for a scene’s sounds and music. It pauses and resumes only the sources that were playing and can stop or adjust its channels. Runner and Bounce use it.

Keep the group in the scene to retain its sources; for example:

```cpp
auto sound = audioGroup.AddSound(ctx.resources.AcquireSound("RunnerJump.wav"), 20.f);
if (sound) audioGroup.Play(*sound);
```

<span id="interfaz-tgui" aria-hidden="true"></span>

## TGUI interface

GuiManager connects TGUI to the SFML window. It loads `Content/Themes/Dark.txt`, applies the `Relidux.otf` font, enables Tab navigation, and provides methods for adding or removing widgets.

The overlay creates buttons from `OverlaySelection` using `magic_enum`. Each selection is consumed once, and Engine executes the corresponding action. The GUI is drawn after scene post-processing.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Input types](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Include/Utils/InputBindings.h).
- [Binding queries](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Managers/InputManager.cpp).
- [Controller mapping](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Utils/InputBindings.cpp).
- [AudioManager](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Managers/AudioManager.cpp).
- [GuiManager](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Managers/GuiManager.cpp).
- [Global shortcuts](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/EngineVisitor.cpp).
- [Display mode confirmation](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/Engine.cpp).

- [AudioGroup](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Include/Managers/AudioGroup.h).
