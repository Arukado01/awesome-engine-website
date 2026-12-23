---
title: 故障排查
description: 针对编译、资源、控制、存档及已审查修订限制的具体诊断方法。
order: 9
category: 参考
---

<span id="cmake-no-configura-el-proyecto" aria-hidden="true"></span>

## CMake 无法配置项目

确认当前位于正确的仓库根目录，且 `cmake --version` 显示 3.28 或更高版本。如果选择了 `-G Ninja`，请确认终端中可以使用 Ninja 和编译器。

CMake 使用 FetchContent 下载依赖项。连接、代理或 Git 错误可能在编译引擎之前就中断该阶段。请保留原始错误消息，以区分下载失败和 C++ 错误。

如果需要更换生成器或编译器，请在新目录中配置，不要复用其他工具生成的缓存。

<span id="el-compilador-no-encuentra-funciones-de-c20" aria-hidden="true"></span>

## 编译器找不到 C++20 功能

项目要求 C++20，并使用 `std::format` 等标准库功能。选择语言标准不会为旧版编译器库补充缺失功能。请同时检查编译器及其标准库版本。

`.vscode` 中的路径来自作者的电脑。这些选项中的路径无效，并不意味着你必须把工具安装到同一位置。

<span id="el-ejecutable-no-encuentra-configjson-o-los-recursos" aria-hidden="true"></span>

## 可执行文件找不到 Config.json 或资源

从 `Content` 所在的根目录运行：

```powershell
.\Build\AwesomeEngine.exe
```

不要先切换到 `Build` 目录。配置、着色器、纹理、字体和音效都使用相对路径。还要确认名称与当前副本中的文件完全一致。用 `ae-project` 创建的项目则相反：请在其 `Build` 文件夹中运行，CMake 会把引擎的基础资源和项目的 `Content/` 复制到那里。请参阅[创建自己的项目](/zh/docs/instalacion/#crear-un-proyecto-propio)。

缺少 `Config.json` 或 JSON 无效时，引擎仍会以默认值启动，并在日志中说明；例如在根目录之外运行时会出现 `Content/Config.json: cannot open the file; using default settings`。类型不同或超出范围的键只会失去自身的值。请对照[参考文件](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Content/Config.json)，并保持预期的数据类型。

<span id="fallos-en-sistemas-sensibles-a-mayúsculas" aria-hidden="true"></span>

## 区分大小写的系统上出现错误

在提交 `b398853` 之前，Git 中的 `Engine/Include/utils` 为小写，而 include 写作 `Utils`，因此引擎无法在区分大小写的系统上编译。自该提交起，Git 中的文件夹也命名为 `Utils`。

Windows 的常见配置允许这种差异，其他系统则可能拒绝：请检查你新增路径的大小写。除了在 WSL 上的 Ubuntu 24.04 中编译并测试过的房间服务器 `ae-rooms`，本文档没有认证 Linux/macOS 兼容性，也没有声称已验证在这些系统上构建。

<span id="menu-o-la-tecla-m-detienen-la-aplicación" aria-hidden="true"></span>

<span id="menu-或-m-键使应用停止" aria-hidden="true"></span>

<span id="el-menú-no-muestra-un-juego" aria-hidden="true"></span>

## 菜单中看不到某款游戏

自提交 `88783ce` 起，引擎不再自带游戏：没有项目时，菜单显示“Sin juegos disponibles”。生成项目的按钮来自其描述符：请确认它不是用 `--hidden` 创建的，并用 `ae-project validate --all` 检查。如果游戏来自 `Content/Config.json` 的 `games`，请确认 `name`、`title` 和 `controls` 都是文本：类型不同的条目会被跳过，日志会指出是哪一项。保存后重启引擎。

如果游戏出现了但按钮不起作用，说明 `name` 与 `SceneFactory` 的注册键不完全一致；引擎会在启动时在日志中发出警告。

<span id="el-juego-se-pausa-al-cambiar-de-ventana" aria-hidden="true"></span>

## 切换窗口时游戏暂停

这是已定义的行为：Engine 在失去焦点时暂停场景。没有焦点时，循环停止渲染但持续更新时钟。如果切回后覆盖层仍然可见，请使用 Resume 或 Escape。

暂停时游戏时钟和关联的冷却计时器停止，真实时钟继续运行。独立的 `Cooldown` 使用真实时间。

<span id="no-aparecen-los-efectos-o-cambia-su-aspecto-al-redimensionar" aria-hidden="true"></span>

## 效果未出现，或调整窗口尺寸后外观改变

只有 `sf::Shader::isAvailable()` 为真时才会配置效果链。创建后 Bloom 和 Monitor 启用；Glitch 和颜色反转没有连接到常规流程。

调整窗口尺寸时，引擎会更新主要纹理并保持游戏区域的宽高比。Bloom 的内部纹理在效果创建时根据设计尺寸确定。

<span id="un-mando-responde-de-forma-inesperada" aria-hidden="true"></span>

## 手柄响应异常

使用 `Auto` 配置时，按钮映射会识别 Microsoft 厂商，并为其他手柄使用 PlayStation 表。如果某个手柄不匹配，场景可以指定 Xbox、PlayStation 或通用配置，引擎会将其保存到 `Save.json`。请检查 `InputBindings.cpp` 以及 SFML 提供的设备标识。没有通用控制器数据库，也没有按钮重新映射功能。

<span id="el-guardado-no-se-borra-al-llamar-clear" aria-hidden="true"></span>

<span id="调用-clear-后存档未删除" aria-hidden="true"></span>

<span id="el-juego-no-guarda-los-cambios" aria-hidden="true"></span>

## 游戏没有保存更改

请检查日志以及 `Flush()` 或 `LoadResult()` 返回的状态：

- **启动时的 `InvalidData` 或 `IoError`**：`Save.json` 已损坏或无法读取。SaveManager 会原样保留它，不向其中保存任何内容；日志会注明文件和原因。请在应用关闭时修复该文件或将其移到别处，然后重新打开应用。
- **`Busy`**：另一个写入方持有 `Save.json.lock`，例如使用同一文件夹的另一个引擎实例。关闭它后再试一次。
- **写入时的 `IoError`**：无法写入临时文件或无法替换文件。在 Windows 上，例如 `Save.json` 为只读或被其他程序打开时就会发生。之前的存档保持不变，更改仍会等待下一次 `Flush()`。
- **写入时的 `InvalidData`**：某段保存的文本不是有效的 UTF-8。不会写入任何内容，之前的文件会被保留。

异常关闭后留下的 `Save.json.tmp` 永远不会被读取，下一次保存会替换它。测试改动前，请备份 `Content/Save.json`。

<span id="no-se-guarda-una-captura" aria-hidden="true"></span>

## 截图没有保存

F12 将截图保存在 `Content/Screenshots`。请检查写入权限和可用空间。ScreenshotManager 会记录保存是否成功；只有保存操作返回成功时才播放截图提示音。

<span id="comunicar-un-problema-reproducible" aria-hidden="true"></span>

## 报告可复现的问题

在[仓库](https://github.com/Arukado01/AwesomeEngine)创建问题时，请提供所用提交、操作系统、编译器、执行命令、工作目录、错误消息和复现步骤。说明副本是否包含本地改动，以便区分已发布代码和仍在开发中的工作。

<span id="fuentes" aria-hidden="true"></span>

## 源码参考

- [构建配置](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/CMakeLists.txt)。
- [Engine 行为](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/Engine.cpp)。
- [Config.json 诊断](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/EngineConfig.cpp)。
- [实际场景注册](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Scene/ProjectSceneFactory.cpp)。
- [SaveManager 持久化](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Managers/SaveManager.cpp)。
