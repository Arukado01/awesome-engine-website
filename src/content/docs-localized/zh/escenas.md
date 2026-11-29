---
title: 场景与生命周期
description: 了解 Scene 接口约定、游戏注册、延迟切换和状态清理。
order: 7
category: 引擎核心
---

<span id="el-contrato-de-una-escena" aria-hidden="true"></span>

## 场景的接口约定

场景通过引用接收 `EngineContext`，并定义如何启动、更新和绘制。参考修订中的接口约定如下：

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

`Start`、`Update` 和 `Render` 必须实现。其余回调默认具有空实现，游戏需要时才对其进行定制。

<span id="responsabilidades-por-etapa" aria-hidden="true"></span>

## 各阶段的职责

| 阶段 | 发生时间 | 在游戏中的用途 |
| --- | --- | --- |
| 构造函数 | 创建初始场景注册表时。 | 准备实例的对象和资源。 |
| `Start` | 激活或重启场景时。 | 重置游戏并注册操作控制。 |
| `OnEvent` | 覆盖层隐藏时收到事件。 | 处理游戏中的离散事件。 |
| `Update` | 有焦点且覆盖层不可见时的每一帧。 | 推进逻辑、运动和状态。 |
| `Render` | 绘制活动场景的一帧时。 | 将对象提交给 `ctx.renderer`。 |
| `OnPause` | 暂停状态改变时。 | 暂停或恢复场景控制的元素。 |
| `OnCleanup` | 离开或重启场景之前。 | 停止音频并清理不应继续保留的状态。 |

构造函数与 `Start` 并不等价。实例会留在注册表中，并且可能多次接收 `Start`。

<span id="registro-de-juegos" aria-hidden="true"></span>

## 游戏注册

`SceneFactory::Scenes` 是将名称与 `unique_ptr<Scene>` 关联的 `unordered_map`。工厂注册了九个游戏和一个菜单场景，最后注册 `Games/Projects/*.json` 中所描述项目的场景。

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

`Engine` 从 `Menu` 启动。菜单读取 `Content/Config.json` 中的 `games` 列表。已注册的 Bounce 可以加入列表。在这些条目之后，菜单会为每个生成的项目添加一个按钮，使用 `--hidden` 创建的项目除外。

<span id="transición-diferida" aria-hidden="true"></span>

## 延迟切换

如果当前没有其他待处理的切换，`SceneManager::ChangeScene` 会保存请求的场景名称。Engine 在下一次事件处理开始时消费该请求。

```text
ChangeScene(名称)
     ↓
待处理请求
     ↓
下一次 ProcessEvent
     ↓
上一场景的 OnCleanup
     ↓
清理粒子与输入绑定
     ↓
切换活动指针
     ↓
请求场景的 Start
     ↓
同步暂停状态
```

`RestartCurrentScene` 用当前名称调用同一机制，不会销毁并重新构造对象。因此，重复调用 `Start` 时，它必须将游戏恢复到有效状态。

<span id="explorar-una-implementación-real" aria-hidden="true"></span>

## 探索真实实现

[Bounce](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Games/Source/Bounce.cpp) 展示了游戏类如何接收上下文、准备挡板和统计信息、请求音效与音乐，以及使用场景回调。

要在自己的副本中添加场景，请遵循现有分工：在 `Games/Include` 中声明，在 `Games/Source` 中实现，并在 `SceneFactory.cpp` 中显式注册。根目录的 `CMakeLists.txt` 会逐一列出这些 `.cpp` 文件，因此也要把你的文件加入列表。如果不想改动引擎，可以用 `ae-project` [创建自己的项目](/zh/docs/instalacion/#crear-un-proyecto-propio)：每次构建时都会根据描述符注册它的场景。系统不存在运行时加载的场景插件。

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

<span id="菜单访问的限制" aria-hidden="true"></span>

<span id="volver-al-menú-principal" aria-hidden="true"></span>

## 返回主菜单

游戏中可用暂停面板上的 **Menu**、**M** 键或手柄 **Select** 返回主菜单。

<span id="fuentes" aria-hidden="true"></span>

## 源码参考

- [Scene 接口约定](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Scene/Scene.h)。
- [SceneFactory 注册](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Source/Scene/SceneFactory.cpp)。
- [生成项目的注册表](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Include/Scene/ProjectRegistry.h)。
- [SceneManager 请求](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/SceneManager.cpp)。
- [Engine 中的切换](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Core/Engine.cpp)。
