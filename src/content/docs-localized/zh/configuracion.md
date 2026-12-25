---
title: 配置
description: 了解窗口、时间、音频和光标的配置项，以及当前 JSON 配置的限制。
order: 3
category: 入门
---

<span id="el-archivo-de-configuración" aria-hidden="true"></span>

## 配置文件

引擎在启动时读取 `Content/Config.json`。示例仅展示一条 `games` 记录。自提交 `90c8a77` 起，引擎自带文件中的该列表为空。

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

## 每个配置值控制什么

| 键 | 作用 |
| --- | --- |
| `windowTitle` | SFML 窗口标题。 |
| `windowSize` | 窗口模式下的初始尺寸，也是游戏区域的逻辑尺寸。 |
| `frameRateLimit` | 向窗口请求的帧率上限；缺少该键时默认为 120。 |
| `disableSfmlLogs` | 为 `true` 时屏蔽 SFML 的错误输出流。 |
| `maximumDeltaTime` | TimeManager 每帧提供的最大模拟时间增量，单位为秒。 |
| `globalVolume` | 应用于 SFML 监听器的全局音量。 |
| `backgroundColor` | RenderManager 使用的背景 RGB 颜色。 |
| `cursorSize` | 使用 `Icon.png` 的光标最长边的像素尺寸，默认值为 24。 |
| `cursorSpeed` | 通过手柄移动光标时的速度。 |
| `joystickDeadzone` | 手柄摇杆的默认死区，用于光标和场景。玩家保存在 `Save.json` 中的值优先。 |

120 帧的上限是配置值，**不是性能测量结果**。它也不表示模拟使用固定时间步长：每帧的时间会变化，并由 `maximumDeltaTime` 限制。

<span id="cambiar-la-configuración" aria-hidden="true"></span>

## 修改配置

关闭应用后编辑 JSON，然后从仓库根目录重新启动。配置只在启动时读取，没有自动重新加载文件的功能。在编辑器中，“Ajustes del proyecto”会编辑当前打开根目录的 `Config.json`，并按引擎启动时的方式进行校验。

请保留示例中的键名和数据类型。文件缺失或 JSON 无效不会阻止启动：引擎会使用全部默认值。某个键缺失、类型不同或超出范围时，只有该键采用默认值，其余值保持不变。每个问题都会在启动时连同文件、字段和原因写入日志，例如 `Content/Config.json: field 'globalVolume' must be between 0 and 100 (found 150); using the default value`。

`windowSize` 设置游戏使用的设计尺寸。窗口尺寸变化时，引擎会按实际尺寸调整渲染，并保留设计坐标和比例。

<span id="configuración-de-cada-juego" aria-hidden="true"></span>

## 各个游戏的配置

`games` 决定菜单中显示的游戏及其顺序。`name` 必须与 `SceneFactory` 的注册键一致，`title` 是显示名称，`controls` 是操作说明。修改后请重启引擎。`name`、`title` 或 `controls` 不是文本的条目会从菜单中省略；如果 `name` 与任何已注册场景都不匹配，按钮会显示但不起作用。这两种情况都会在启动时写入日志。

在这些条目之后，菜单会为每个用 `ae-project` 生成的项目添加一个按钮，即使 `Config.json` 缺失或无效也是如此；使用 `--hidden` 创建的项目只按名称注册。设置了 `menu.order` 的项目按从小到大排在前面，其余按 ID 排在后面；一个按钮都没有时，菜单显示“Sin juegos disponibles”。引擎的 `Config.json` 和每个生成项目的 `Config.json` 中 `games` 都为空，因为按钮来自描述符。请参阅[创建自己的项目](/zh/docs/instalacion/#crear-un-proyecto-propio)。

游戏规则位于各自项目的 `Games/Include/Config`，修改后需要重新编译。如无其他指定，`Engine` 启动 `Menu` 场景；`firstScene` 键可以指定另一个已注册的场景。

<span id="preferencias-del-sitio-y-del-motor" aria-hidden="true"></span>

## 网站与引擎的偏好设置

本站的浅色、深色或跟随系统选项只影响网页界面。引擎通过 `Content/Themes/Dark.txt` 配置 TGUI。本文档不假定网页上的主题选择器也存在于可执行程序中。

<span id="fuentes" aria-hidden="true"></span>

## 源码参考

- [Config.json 原始值](https://github.com/Arukado01/AwesomeEngine/blob/ac217def71f218546c04777161952b91ec9fe2b0/Content/Config.json)。
- [不含游戏的 Config.json](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Content/Config.json)。
- [EngineConfig 读取逻辑](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/EngineConfig.cpp)。
- [生成按钮的顺序](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tools/ProjectGenerator/Source/Registry.cpp)。
- [启动时的场景注册](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/Engine.cpp)。
- [时间增量计算](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/TimeManager.cpp)。
