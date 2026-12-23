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
  virtual void OnService() {}
};
```

`Start`、`Update` 和 `Render` 必须实现。其余回调默认具有空实现，游戏需要时才对其进行定制。

<span id="responsabilidades-por-etapa" aria-hidden="true"></span>

## 各阶段的职责

| 阶段 | 发生时间 | 在游戏中的用途 |
| --- | --- | --- |
| 构造函数 | 创建初始场景注册表时。 | 准备实例的对象和资源。 |
| `Start` | 激活或重启场景时。 | 重置游戏并注册操作控制。 |
| `OnEvent` | 未打开模态窗口时收到事件。 | 处理游戏中的离散事件。 |
| `Update` | 有焦点且未打开模态窗口时的每一帧。 | 推进逻辑、运动和状态。 |
| `Render` | 绘制活动场景的一帧时。 | 将对象提交给 `ctx.renderer`。 |
| `OnPause` | 暂停状态改变时。 | 暂停或恢复场景控制的元素。 |
| `OnCleanup` | 离开或重启场景之前。 | 停止音频并清理不应继续保留的状态。 |
| `OnService` | 引擎每次迭代调用一次，失去焦点、暂停或打开模态窗口时也会调用。 | 处理会话服务，例如局域网或实时计时器。 |

构造函数与 `Start` 并不等价。实例会留在注册表中，并且可能多次接收 `Start`。

<span id="registro-de-juegos" aria-hidden="true"></span>

## 游戏注册

`SceneFactory::Scenes` 是将名称与 `unique_ptr<Scene>` 关联的 `unordered_map`。自提交 `a706f69` 起，引擎的工厂只注册菜单场景，随后注册 `Games/Projects/*.json` 中所描述项目的场景；九个游戏在 AwesomeDemos 项目中注册。

```cpp
scenes.emplace("Menu", std::make_unique<Menu::Game>(context));
GeneratedProjects::RegisterScenes(scenes, context);
```

如无其他指定，`Engine` 从 `Menu` 启动；`Config.json` 中的 `firstScene` 可以指定另一个已注册的场景。菜单读取 `Content/Config.json` 中的 `games` 列表。自提交 `a706f69` 起，引擎中的该列表为空；在其条目之后，菜单会为每个生成的项目添加一个按钮（使用 `--hidden` 创建的除外）：先按从小到大排列设置了 `menu.order` 的项目，其余按 ID 排在后面。没有按钮时，菜单显示“Sin juegos disponibles”。

<span id="transición-diferida" aria-hidden="true"></span>

## 延迟切换

如果场景已注册且当前没有其他待处理的切换，`SceneManager::ChangeScene` 会保存请求的场景名称；未知名称会被拒绝，并在日志中记录错误。Engine 在下一次事件处理开始时消费该请求。

```text
ChangeScene(名称)
     ↓
待处理请求
     ↓
下一次 ProcessEvent
     ↓
上一场景的 OnCleanup
     ↓
重置粒子、动画、输入和场景策略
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

[Bounce](https://github.com/Arukado01/AwesomeDemos/blob/72ae0d3159d045886da7620b1dc0b74ee2535458/Games/Source/Bounce.cpp) 展示了游戏类如何接收上下文、准备挡板和统计信息、请求音效与音乐，以及使用场景回调。

自提交 `a706f69` 起，引擎自身的目录树中不再接受游戏场景：只要 `Games/` 中出现任何文件，`engine.boundary` 测试就会失败。要添加场景，请用 `ae-project` [创建自己的项目](/zh/docs/instalacion/#crear-un-proyecto-propio)：在项目的 `Games/Include` 中声明，在其 `Games/Source` 中实现，生成的注册表会在每次构建时根据描述符注册它。系统不存在运行时加载的场景插件。

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

<span id="菜单访问的限制" aria-hidden="true"></span>

<span id="volver-al-menú-principal" aria-hidden="true"></span>

## 返回主菜单

游戏中可用暂停面板上的 **Menu**、**M** 键或手柄 **Select** 返回主菜单。

<span id="fuentes" aria-hidden="true"></span>

## 源码参考

- [Scene 接口约定](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Include/Scene/Scene.h)。
- [场景工厂](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Scene/ProjectSceneFactory.cpp)。
- [生成项目的注册表](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Include/Scene/ProjectRegistry.h)。
- [边界检查](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Boundary/CheckEngineBoundary.cmake)。
- [SceneManager 请求](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Managers/SceneManager.cpp)。
- [Engine 中的切换](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Core/Engine.cpp)。
