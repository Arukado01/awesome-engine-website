---
title: Scenes and lifecycle
description: The Scene contract, game registration, deferred transitions, and state cleanup.
order: 7
category: Engine core
---

<span id="el-contrato-de-una-escena" aria-hidden="true"></span>

## The scene contract

A scene receives `EngineContext` by reference and defines how it starts, updates, and draws. This contract exists in the reference revision:

```cpp
class Scene {
protected:
  EngineContext &ctx;

public:
  Scene(EngineContext &context) : ctx(context) {}
  virtual ~Scene() = default;

  virtual void Start() = 0;
  virtual void Update() = 0;
  virtual void Render() const = 0;

  virtual void OnEvent(const sf::Event &) {};
  virtual void OnPause(bool /* pausa */) {};
  virtual void OnCleanup() {};
  virtual void OnService() {}
};
```

`Start`, `Update`, and `Render` are required. The other callbacks have empty implementations and are specialized when the game needs them.

<span id="responsabilidades-por-etapa" aria-hidden="true"></span>

## Responsibilities by stage

| Stage | When it happens | Use within the game |
| --- | --- | --- |
| Constructor | When creating the initial scene registry. | Prepare the instance's objects and resources. |
| `Start` | When activating or restarting the scene. | Reset the game and register its controls. |
| `OnEvent` | When receiving events while no modal window is open. | Handle discrete game events. |
| `Update` | Every frame, with focus and no modal window open. | Advance logic, movement, and state. |
| `Render` | When drawing the active scene's frame. | Submit objects to `ctx.renderer`. |
| `OnPause` | When the pause state changes. | Pause or resume the elements controlled by the scene. |
| `OnCleanup` | Before leaving or restarting the scene. | Stop audio and clean up state that must not carry over. |
| `OnService` | Once per engine iteration, even without focus, while paused, or with a modal window open. | Serve session services, such as the local network or real-time timers. |

The constructor and `Start` are not equivalent. Instances remain in the registry and may receive `Start` multiple times.

<span id="registro-de-juegos" aria-hidden="true"></span>

## Game registration

`SceneFactory::Scenes` is an `unordered_map` that associates names with `unique_ptr<Scene>`. Since commit `90c8a77`, the engine factory registers only the menu scene, followed by the scenes of the projects described in `Games/Projects/*.json`; the nine games are registered in the AwesomeDemos project.

```cpp
scenes.emplace("Menu", std::make_unique<Menu::Game>(context));
GeneratedProjects::RegisterScenes(scenes, context);
```

Unless told otherwise, `Engine` starts in `Menu`; `firstScene` in `Config.json` can set another registered scene. The menu reads `games` from `Content/Config.json`. Since commit `90c8a77` the engine leaves that list empty, and after its entries the menu adds a button for each generated project, except those created with `--hidden`: first those that set `menu.order`, from lowest to highest, then the rest, by ID. With no buttons, it shows “Sin juegos disponibles”.

<span id="transición-diferida" aria-hidden="true"></span>

## Deferred transitions

`SceneManager::ChangeScene` stores the requested name if the scene is registered and no other change is pending; an unknown name is rejected with an error in the log. Engine consumes that request at the start of the next event-processing pass.

```text
ChangeScene(name)
     ↓
Pending request
     ↓
Next ProcessEvent
     ↓
OnCleanup of the previous scene
     ↓
Clear particles, animations, input, and scene policies
     ↓
Switch the active pointer
     ↓
Start of the requested scene
     ↓
Synchronize pause state
```

`RestartCurrentScene` uses the same mechanism with the current name. It does not destroy and reconstruct the object, which is why repeated calls to `Start` must leave the game in a valid state.

<span id="explorar-una-implementación-real" aria-hidden="true"></span>

## Explore a real implementation

[Bounce](https://github.com/Arukado01/AwesomeDemos/blob/d9621ec9f2ab9792eebb4f41e2d3c3a817bea990/Games/Source/Bounce.cpp) shows how a game class receives the context, prepares its paddle and statistics, requests sound and music, and uses scene callbacks.

Since commit `90c8a77`, the engine does not accept game scenes in its own tree: the `engine.boundary` test fails if any file appears in `Games/`. To add a scene, [create your own project](/en/docs/instalacion/#crear-un-proyecto-propio) with `ae-project`: declare it in the project’s `Games/Include`, implement it in its `Games/Source`, and the generated registry adds it from the descriptor on every build. There is no scene plugin loaded at runtime.

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

<span id="menu-access-limitation" aria-hidden="true"></span>

<span id="volver-al-menú-principal" aria-hidden="true"></span>

## Return to the main menu

While playing, return to the menu with **Menu** on the pause panel, **M**, or controller **Select**.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Scene contract](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Scene/Scene.h).
- [Scene factory](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [Generated project registry](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Scene/ProjectRegistry.h).
- [Boundary check](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Boundary/CheckEngineBoundary.cmake).
- [SceneManager requests](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/SceneManager.cpp).
- [Engine transitions](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/Engine.cpp).
