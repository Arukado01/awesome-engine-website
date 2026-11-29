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
};
```

`Start`, `Update`, and `Render` are required. The other callbacks have empty implementations and are specialized when the game needs them.

<span id="responsabilidades-por-etapa" aria-hidden="true"></span>

## Responsibilities by stage

| Stage | When it happens | Use within the game |
| --- | --- | --- |
| Constructor | When creating the initial scene registry. | Prepare the instance's objects and resources. |
| `Start` | When activating or restarting the scene. | Reset the game and register its controls. |
| `OnEvent` | When receiving events while the overlay is hidden. | Handle discrete game events. |
| `Update` | Every frame, with focus and no visible overlay. | Advance logic, movement, and state. |
| `Render` | When drawing the active scene's frame. | Submit objects to `ctx.renderer`. |
| `OnPause` | When the pause state changes. | Pause or resume the elements controlled by the scene. |
| `OnCleanup` | Before leaving or restarting the scene. | Stop audio and clean up state that must not carry over. |

The constructor and `Start` are not equivalent. Instances remain in the registry and may receive `Start` multiple times.

<span id="registro-de-juegos" aria-hidden="true"></span>

## Game registration

`SceneFactory::Scenes` is an `unordered_map` that associates names with `unique_ptr<Scene>`. The factory registers nine games and the menu scene, followed by the scenes of the projects described in `Games/Projects/*.json`.

```cpp
scenes.emplace("Bounce", std::make_unique<Bounce::Game>(context));
scenes.emplace("Clicker", std::make_unique<Clicker::Game>(context));
scenes.emplace("MemoryCard", std::make_unique<MemoryCard::Game>(context));
scenes.emplace("TicTacToe", std::make_unique<TicTacToe::Game>(context));
scenes.emplace("MineSweeper", std::make_unique<MineSweeper::Game>(context));
scenes.emplace("Runner", std::make_unique<Runner::Game>(context));
scenes.emplace("Tetris", std::make_unique<Tetris::Game>(context));
scenes.emplace("Pong", std::make_unique<Pong::Game>(context));
scenes.emplace("Breakout", std::make_unique<Breakout::Game>(context));
scenes.emplace("Menu", std::make_unique<Menu::Game>(context));
GeneratedProjects::RegisterScenes(scenes, context);
```

`Engine` starts in `Menu`. The menu reads `games` from `Content/Config.json`. Bounce is registered and can be added to the list. After those entries, the menu adds a button for each generated project, except those created with `--hidden`.

<span id="transición-diferida" aria-hidden="true"></span>

## Deferred transitions

`SceneManager::ChangeScene` stores the requested name if no other change is pending. Engine consumes that request at the start of the next event-processing pass.

```text
ChangeScene(name)
     ↓
Pending request
     ↓
Next ProcessEvent
     ↓
OnCleanup of the previous scene
     ↓
Clear particles and input bindings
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

[Bounce](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Games/Source/Bounce.cpp) shows how a game class receives the context, prepares its paddle and statistics, requests sound and music, and uses scene callbacks.

To add a scene in your own copy, follow the existing separation: declaration in `Games/Include`, implementation in `Games/Source`, and explicit registration in `SceneFactory.cpp`. The root `CMakeLists.txt` lists those `.cpp` files one by one, so add yours to the list. If you would rather not touch the engine, [create your own project](/en/docs/instalacion/#crear-un-proyecto-propio) with `ae-project`: its scene is registered from the descriptor on every build. There is no scene plugin loaded at runtime.

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

<span id="menu-access-limitation" aria-hidden="true"></span>

<span id="volver-al-menú-principal" aria-hidden="true"></span>

## Return to the main menu

While playing, return to the menu with **Menu** on the pause panel, **M**, or controller **Select**.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Scene contract](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Scene/Scene.h).
- [SceneFactory registry](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Source/Scene/SceneFactory.cpp).
- [Generated project registry](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Include/Scene/ProjectRegistry.h).
- [SceneManager requests](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/SceneManager.cpp).
- [Engine transitions](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Core/Engine.cpp).
