---
title: 引擎测试
description: 了解如何使用 CMake 和 CTest 运行测试，以及各测试套件的覆盖范围。
order: 10
category: 测试
---

<span id="compilar-y-ejecutar-las-pruebas" aria-hidden="true"></span>

## 编译并运行测试

在仓库根目录使用 CMake 启用测试，编译后运行 CTest。

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON
cmake --build Build --parallel
ctest --test-dir Build --output-on-failure --no-tests=error
```

编辑器和 CharacterLab 的套件在启用 `AE_BUILD_EDITOR` 时存在；当引擎是顶层项目时，该选项默认开启。网络套件只在启用可选网络功能时存在：

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON -DAE_ENABLE_LAN=ON
```

这样，在 Windows 上 CTest 会注册 137 个测试。部分套件只在 Windows 上编译，各自的小节会注明。网络套件只在 `127.0.0.1` 上监听和发送；只有可选示例会访问互联网，而且仅在设置 `AE_TEST_NETWORK=1` 时才会如此。

<span id="suites-disponibles" aria-hidden="true"></span>

## 可用测试套件

<span id="colisiones-2d" aria-hidden="true"></span>

### 2D 碰撞

六个用例覆盖边界框相交与分离、初始重叠、运动中发生碰撞、扫掠时无碰撞和角点接触。

若只编译并运行此套件，请使用 `ae_collision_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_collision_tests --parallel
ctest --test-dir Build -R '^core[.]collision(\.|$)' --output-on-failure --no-tests=error
```

如需只运行主测试（不含负面测试），请使用 `-R '^core[.]collision$'`。

`core.collision` 无需打开窗口即可检查六个用例。`core.collision.detects_failure` 通过 `AE_TEST_FORCE_FAIL` 触发失败，并验证可执行文件返回非零退出码。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/CollisionTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### 精灵动画

十个用例覆盖初始状态、帧推进、完整循环、`Once` 模式结束、暂停与恢复、重置、通过回调取消推进、每帧矩形、无效参数以及模式切换。

若只编译并运行此套件，请使用 `ae_sprite_animator_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` 无需打开窗口即可检查十个用例：以 `Loop` 和 `Once` 模式播放、暂停时保留帧进度、忽略无效的时长或速度，并通过 `FrameRect` 计算活动帧的矩形。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SpriteAnimatorTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### 保存与持久化

二十五个用例检查 SaveManager，每个用例都在自己的临时目录中运行：

- **键：** 没有文件或文件为空时的启动、修改时保留的键，以及在多个键中删除其中一个。删除最后一个键和 `Clear` 的结果在重新打开后依然保留。
- **写入：** `Flush` 立即写入；没有待写入的更改时不会触碰磁盘。旧格式的 `Save.json` 会逐字节原样写回。
- **故障：** 损坏、被截断或不包含对象的 `Save.json` 会被保留而不被覆盖，强制关闭留下的临时文件永远不会被读取。如果临时文件无法写入或锁已被占用，之前的存档保持不变。不是 UTF-8 的文本会返回错误，而不会关闭程序。
- **存档槽：** 与 `Save.json` 分开的带版本文档、旧版本和未来版本、损坏的存档槽、按存档槽加锁，以及不被接受的名称。指定另一个根文件夹时，所有内容都保存在该文件夹内。
- **查询：** 工具在不触碰磁盘的情况下读取内存中的键、待写入的内容和存档槽。

有三个用例只在 Windows 上编译：文件为只读或在另一个程序中打开而导致替换失败；另一个程序只短暂打开 `Save.json`，就像杀毒软件扫描刚写入的文件那样；以及 `Save.json` 存在却无法读取。替换失败或文件无法读取时，旧文件会被保留；另一个程序短暂打开它时，保存会等到该程序释放文件。

若只编译并运行此套件，请使用 `ae_save_manager_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` 无需打开窗口即可检查这些用例，并且绝不会触碰你真实的 `Content/Save.json`。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SaveManagerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### 引擎配置

五个用例通过 `AE_CONFIG_CASE` 变量选择夹具，检查 `Config.json` 的加载：`valid` 场景覆盖一个包含两个游戏、上限为 60 FPS 的完整文件；`minimal` 场景确认默认值，包括 120 FPS 和 24 px 的光标；`invalid` 读取一个被截断的 JSON：诊断指出断开的位置，启动时不会抛出异常；`types` 为每个字段生成一条带有字段名和原因的诊断，并保留有效的部分；`missing` 在没有 `Config.json` 的情况下启动：一条诊断给出路径，引擎使用默认值。在这五个用例中，生成的注册表提供的条目（这里是替身 `ProjectRegistryStub.cpp`）都会排在 `Config.json` 的条目之后留在菜单中。

`valid` 场景还会检查项目声明的初始场景和最小窗口尺寸，两者都是可选的，写错时会给出诊断；检查标题按 UTF-8 解码；并检查工具会使用的 `EngineConfig::Parse` 读取同一个文件的方式与引擎完全相同，且不触碰 `gConfig`。

若只编译并运行此套件，请使用 `ae_engine_config_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

这五个用例都无需打开窗口即可运行。每个用例读取 `Tests/Fixtures/Config` 中自己文件夹里的 `Content/Config.json`；只有 `missing` 从该文件夹的根目录启动，那里没有 `Content/`。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/EngineConfigTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="carpeta-de-arranque" aria-hidden="true"></span>

### 启动文件夹

两个套件检查可执行文件在启动时进入哪个文件夹。`core.launch_folder` 知道自身可执行文件的路径；从另一个文件夹启动时，只有当所需的内容就在旁边时，才会进入自己的文件夹；空名称或绝对路径不算数，再次进入也不会改变任何东西。`core.runner_start.own` 和 `core.runner_start.bare` 像游戏一样链接 runner 的启动代码，并从一个带有另一个 `Content/` 的文件夹启动：旁边有自己 `Content/` 的那个会进入自己的文件夹并读取自己的 `Config.json`；没有的那个（就像引擎的最小可执行文件）会留在启动它的文件夹中，并读取那里的文件。

若只编译并运行这些套件，请使用 `ae_launch_folder_tests`、`ae_runner_start_own_tests` 和 `ae_runner_start_bare_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_launch_folder_tests ae_runner_start_own_tests ae_runner_start_bare_tests --parallel
ctest --test-dir Build -R '^core[.](launch_folder|runner_start)' --output-on-failure --no-tests=error
```

这三个测试都是 `headless`：它们不会打开任何窗口。

[LaunchFolderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/LaunchFolderTests.cpp) · [RunnerStartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/RunnerStartTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### 资源缓存

六个用例使用在临时目录中准备的文件检查 ResourceManager：

- 缺失或损坏的纹理每次尝试都返回 `nullptr`，文件修复后会立即加载。
- 同一个名称始终返回同一个指针，即使之后又加入了几十个纹理；已缓存的纹理不会再次读取磁盘。
- 字体遵循同样的约定，进入缓存后仍能继续生成字形。
- 声音原本就会重试失败的加载，这里作为回归测试覆盖。
- 工具只能看到已进入缓存的内容，并按顺序排列；查询本身不会加载任何东西。
- 引擎光标在文件夹中有专用纹理时使用该纹理，否则使用图标；项目的窗口图标不会改变光标。

若只编译并运行此套件，请使用 `ae_resource_manager_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

`core.resource_manager` 使用 OpenGL 创建纹理和字形。因此，与其他需要图形的套件一样，它带有 `integration` 和 `graphics` 标签，而不是 `headless`。若只运行不需要图形的 `headless` 测试，请按标签筛选：

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/ResourceManagerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### 输入与边沿

三十个用例在不打开窗口的情况下检查 InputManager：

- **边沿：** `Pressed` 仍表示任一已绑定输入的当前电平；持续按住只触发一次边沿，松开时触发释放边沿，在两帧之间按下又松开也能被检测到。同一帧内多次按下只发出一次动作；绑定两个键时，只要第一个键仍按着，第二个键就不会重复触发边沿。
- **设备：** 鼠标和手柄也像键盘一样通过各自的事件产生边沿；按住按钮时断开手柄会松开该动作，轴在两个方向上越过阈值时都会产生边沿。
- **滚轮：** 一帧内的滚动量会累加，垂直和水平分开计算，下一帧全部归零。
- **暂停：** 菜单打开或失去焦点时，一切都以中立状态响应，收到的输入不会被保留；恢复后，新的按下是一次边沿，而在暂停期间松开永远不是。用相同的值重复调用 `SetPaused` 不会清除任何东西。
- **绑定：** 绑定一个已经按下的输入不会产生虚假边沿，未绑定的输入不会触发任何动作，`Clear` 会清除绑定、边沿和滚轮，让下一个场景从干净的状态开始。边沿不会保留到场景未更新的那一帧之后。
- **相对鼠标：** 移动量在一帧内累加，下一帧归零，暂停时保持中立。默认构造函数无需窗口即可读取真实硬件。
- **手柄：** 偏好值会被限制在各自的范围内，并能与 `Save.json` 往返保存；字段写错时该值无效。`Auto` 配置文件按厂商选择，玩家固定的配置文件适用于任何手柄。当配置文件没有 L2 和 R2 的按钮时，会从它们的轴读取；系统分开提供的扳机键（例如 Xbox 手柄在 XInput 下）即使在 Z 轴上互相抵消，也可以同时按下。
- **提示与摇杆：** 能知道最后一次操作来自哪种设备，以便显示键盘或手柄的按键提示，也能知道正在使用哪个手柄。菜单方向在推动摇杆时发出一次脉冲，在初始等待后再发出一次，之后每隔一个间隔发出一次；光标摇杆在死区内保持静止；特定手柄的轴应用玩家的死区后取值范围为 -1 到 1，暂停时保持中立。
- **查询：** 工具按动作顺序读取每个已绑定的输入，以及中立状态。

若只编译并运行此套件，请使用 `ae_input_manager_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` 无需打开窗口即可检查这三十个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/InputManagerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### 场景切换

六个用例检查 SceneManager。其中四个验证名称：没有注册表时，与以前一样接受任何名称，同一帧中的第一次切换生效；有注册表时，未知名称会被拒绝，但不会阻止同一帧中的有效切换；名称区分大小写，因此 `runner` 不是 `Runner`；在第一个场景之前重启不会安排一个空名称。另外两个用例检查：默认情况下，暂停和关闭由引擎负责（场景可以申请自己处理，切换场景时引擎会收回）；退出以请求的形式发出，并在引擎处理之前保持挂起，且不会切换场景。

若只编译并运行此套件，请使用 `ae_scene_manager_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` 无需打开窗口即可检查这六个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SceneManagerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### 屏幕模式确认

十七个用例检查带确认的屏幕模式切换，以及其中被保存的内容：在期限前确认会保留新模式，不留下任何待处理项；取消会恢复之前的模式，期限到期也会恢复，但期限之前什么都不会发生。游戏暂停时只有真实时钟在走，因此期限照样会到期。确认前的第二次请求会保留最后确认的模式；没有待处理项时，确认、取消或到期都不会返回任何内容。模式保存在 `Save.json` 中：该格式可以往返保存，现有存档中的格式也能读取；而其他格式的值不会被解析，引擎保持窗口模式。

每种模式保留各自的尺寸，尺寸写错会使整个值无效，旧存档不会改变；无边框只有在启用时才会保存。提供的窗口尺寸是能放进桌面的常见尺寸，再加上设计尺寸和桌面尺寸，不重复，并按从小到大排列；全屏分辨率是系统中达到最小值的分辨率，再加上桌面分辨率；请求的模式会调整为窗口允许的范围。帧节奏也会保存：垂直同步总是保存，FPS 上限只有在选择时才保存。其他格式的帧节奏不会被应用，启动时使用项目的设置；启用垂直同步时不设置任何上限。

若只编译并运行此套件，请使用 `ae_display_settings_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` 无需打开窗口即可检查这十七个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/DisplaySettingsTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### 视图适配

十一个用例检查内容在窗口中的适配方式：不使用整数缩放时，在任何尺寸下适配结果都与以前相同；使用整数缩放时，内容的尺寸恰好是设计尺寸的整数倍，并从整数像素处开始；如果设计连 1 倍缩放都放不下，就使用以往的小数倍适配；最小化的窗口会返回默认视图，而不会除以零。拾取在两种模式下都能工作（内容的四角和中心就是设计坐标），非正方形的设计会以较短的轴为准。

扩展设计后，整个窗口都是内容：匹配的那条边与设计等长，另一条边则会延伸；使用整数缩放时，每个设计单位占据整数个像素。扩展需要主动请求：默认情况下仍是带黑边的以往适配方式，没有面积的窗口在扩展时同样不会除以零。除非场景同时扩展其设计和界面，引擎界面都会保留黑边；两者都扩展时，界面使用与场景相同的视图。

若只编译并运行此套件，请使用 `ae_view_fit_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` 无需打开窗口即可检查这十一个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Graphics/ViewFitTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="ventana-y-modos-de-pantalla" aria-hidden="true"></span>

### 窗口与屏幕模式

十个用例检查 WindowManager：场景向窗口提出的请求，以及引擎告知场景的内容，其中引擎由测试模拟。在引擎发出任何通知之前，管理器不接受请求，就像宿主的窗口那样。引擎应用的内容可以查看，而修订号只有在内容变化时才会改变。全屏通过完整的模式来请求，每种模式保留各自的尺寸；最大化属于窗口本身，固定尺寸会使其回到普通窗口。同一帧内的两次请求会合并，试用中的切换由场景看到并回应，无边框是一种不最大化的窗口形式，而垂直同步和 FPS 上限与模式分开请求。

若只编译并运行此套件，请使用 `ae_window_manager_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_window_manager_tests --parallel
ctest --test-dir Build -R '^core[.]window_manager(\.|$)' --output-on-failure --no-tests=error
```

`core.window_manager` 无需打开窗口即可检查这十个用例。`core.window_manager.detects_failure` 通过 `AE_TEST_FORCE_FAIL` 触发失败，并验证可执行文件返回非零退出码。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/WindowManagerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="superficie-de-presentación" aria-hidden="true"></span>

### 呈现表面

五个用例检查游戏如何呈现在不是整个窗口的表面上（例如宿主的面板），所用的假目标只有尺寸会被 SFML 使用。在每个表面上，适配结果都保持居中且不变形，设计坐标中的点往返转换的误差最多一个像素。占满整个窗口的表面保持以往的适配方式，最小化的窗口不会改变视图，也不会除以零，没有面积的表面会留下一个有限的空视口。扩展后的界面会填满表面（在宿主的面板中也是如此），并像引擎光标一样把每个点映射到场景的像素。

若只编译并运行此套件，请使用 `ae_presentation_surface_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_presentation_surface_tests --parallel
ctest --test-dir Build -R '^graphics[.]presentation_surface$' --output-on-failure --no-tests=error
```

`graphics.presentation_surface` 无需打开窗口即可检查这五个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Graphics/PresentationSurfaceTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="anfitrión-y-atajos-del-motor" aria-hidden="true"></span>

### 宿主与引擎快捷键

两个纯逻辑套件检查引擎允许宿主和场景决定的内容：

- `core.engine_host`，十八个用例：默认宿主是独立运行的游戏，拥有自己的窗口、引擎菜单和引擎光标；其他宿主重新定义的每个接入点都通过基类查询。默认暂停会同时停止场景和输入；如果失去焦点时不暂停时钟，场景会继续运行，只有输入保持中立。暂停中的回放每请求一步就推进一次 `Update`，其增量为 FPS 上限下一帧的时长；停止回放会丢弃剩余的步数。鼠标和触摸事件会换算到纹理的原点，重复过滤器会放行每个键的第一次按下及其字符，但不放行重复输入。
- `core.engine_shortcuts`，六个用例：默认情况下，快捷键与以往相同。自行处理暂停的场景会收到 Esc、R、M、Start 和 Select，引擎不会对它们做任何处理；但存在未确认的屏幕模式切换时，以该确认提示为准。关闭窗口会关闭引擎，除非场景要求自行决定；自行提出屏幕模式切换确认的场景会收到 Enter、Esc 和 Start。

若只编译并运行这些套件，请使用 `ae_engine_host_tests` 和 `ae_engine_shortcuts_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_engine_host_tests ae_engine_shortcuts_tests --parallel
ctest --test-dir Build -R '^core[.]engine_(host|shortcuts)$' --output-on-failure --no-tests=error
```

两者都是 `headless`：既不打开任何窗口，也不启动引擎。

[EngineHostTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/EngineHostTests.cpp) · [EngineShortcutsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/EngineShortcutsTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### 六边形网格

六个用例检查六边形网格工具：立方距离与自身相距为零、对称且等于期望值；邻居按历史顺序排列，彼此不同且相距一步；一次旋转把每个方向移到顺序中的下一个，六次旋转回到起点，负数旋转方向相反，到原点的距离不变。连续位置的旋转与格子旋转一致，格子按 `q` 再按 `r` 排序，这也是搜索的平局判定。

若只编译并运行此套件，请使用 `ae_hex_grid_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` 无需打开窗口即可检查六个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Navigation/HexGridTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### 加权搜索

十二个用例检查网格上带成本的搜索：两条路径的平局由历史顺序决定，两次执行结果相同；每个可达格子都有一条连续路径，其成本与记录一致；被阻挡的格子迫使绕行且路径绝不踩上它，而孤立的格子存在但不可达，因此无法到达的目标会被拒绝。半径为零只返回起点格子且成本为零；预算不足时，成本为 3 的目标在预算 2 时不可达、在 3 时可达；按单位计的成本让步兵在森林中变慢而骑兵不受影响，各自选择自己的路径。允许成本为零并结束搜索；负成本按阻挡处理，不会出现负距离；有洞的不规则地图被绕过且保持一致；巨大的成本不会使整数溢出，用不完整的数据重建也不会凭空造出路径。

若只编译并运行此套件，请使用 `ae_weighted_search_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` 无需打开窗口即可检查十二个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Navigation/WeightedSearchTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### 轴测投影

七个用例检查轴测投影：使用历史基底时结果与 Plaguefront 的公式一致；六个方向加缩放的往返以小于一个像素的误差恢复该点，六次旋转精确返回初始基底。逆变换与 Plaguefront 的一致——`q = x / 30`，`r = (y + 6h - 14q) / 28`——且依赖高度：假设不同的高度，同一像素会落在另一点。无法求逆的基底会以正确的原因被拒绝，而非常扁平但有效的基底会被接受，高度也可能不移动任何东西，例如俯视图。

若只编译并运行此套件，请使用 `ae_axonometric_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` 无需打开窗口即可检查七个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Graphics/Axonometric2DTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### 菜单网格

五个用例检查负责排布菜单按钮的 `LayoutButtons`：没有游戏时返回空网格，没有列，也不会除以零；一个游戏时占据居中的单列，在 800 × 800 的窗口中位于 (400, 432)；八个游戏时排成两列四行，第五个按钮（演示游戏菜单中的 Runner）位于 (213.3, 510.2)；九个游戏时增加第五行，最后一个按钮位于第一列；1 到 20 个游戏时，即使在 1280 × 720 的窗口中，所有数值都是有限的，按钮都在窗口内且位于页眉下方。每个按钮都留有至少 `CARD_PADDING` 的边距，位于卡片之内。

若只编译并运行此套件，请使用 `ae_menu_layout_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` 无需打开窗口即可检查这五个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/MenuLayoutTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### 项目注册表

两个用例使用替身代替生成的表，检查引擎与 `ae-project` 所生成注册表之间的桥接：同一名称注册两次会失败，错误信息会指出该名称，已注册的场景保持不变；按 `projectId` 查找目录是精确匹配并区分大小写，没有对应行时表示该项目没有目录。

若只编译并运行此套件，请使用 `ae_project_registry_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` 链接引擎库，无需打开窗口即可检查这两个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/ProjectRegistryTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="consultas-de-los-gestores" aria-hidden="true"></span>

### 管理器查询

四个用例检查编辑器面板向各管理器发出的只读查询，且不改变任何内容：暂停状态从游戏时钟读取；存活的音频组及其音源与音源自身看到的一致，已关闭的组不再计入；每个存活的动画器报告其组、片段、帧、速度和暂停状态；存活的粒子数量永远不会超过读取到的配额。

若只编译并运行此套件，请使用 `ae_manager_queries_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_manager_queries_tests --parallel
ctest --test-dir Build -R '^core[.]manager_queries(\.|$)' --output-on-failure --no-tests=error
```

`core.manager_queries` 会创建音源并打开音频设备，因此带有 `integration` 标签。`core.manager_queries.detects_failure` 通过 `AE_TEST_FORCE_FAIL` 触发失败，并验证可执行文件会报告该失败。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/ManagerQueriesTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="el-motor-en-marcha" aria-hidden="true"></span>

### 运行中的引擎

三个套件在一个永不显示的窗口的子窗口中启动真正的 `Engine`，因此屏幕上不会出现任何东西，也不会抢走焦点：

- `core.scene_service`，六个用例：即使没有焦点、暂停菜单打开，或回放处于暂停或停止状态，引擎在每次迭代中都会调用 `OnService`；`GetRealDeltaTime` 返回真实的秒数，上限为 1。
- `core.interface_dialogs`：使用 `RenderPolicy::extendInterface` 时，TGUI 界面会占据场景的扩展设计，暂停菜单和屏幕模式确认会在其中居中，无论是横向（21:9）还是纵向（5:4）；不扩展时一切不变。
- `core.scene_cycles`：从菜单进入场景、重启场景、失去焦点、打开暂停菜单再回到菜单，重复二十次，检查控件、声音、纹理、内存以及进程向系统申请的资源都不会增长。

若只编译并运行这些套件，请使用 `ae_scene_service_tests`、`ae_interface_dialogs_tests` 和 `ae_scene_cycles_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_scene_service_tests ae_interface_dialogs_tests ae_scene_cycles_tests --parallel
ctest --test-dir Build -R '^core[.](scene_service|interface_dialogs|scene_cycles)' --output-on-failure --no-tests=error
```

它们只在 Windows 上存在，带有 `integration` 标签，并逐个运行（`RUN_SERIAL`）。对话框和循环套件的 `detects_failure` 变体会强制失败；循环套件的变体每一轮都会留下控件、声音、纹理和内存，只有在测量发现时才会失败。

[SceneServiceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SceneServiceTests.cpp) · [InterfaceDialogsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/InterfaceDialogsTests.cpp) · [SceneCyclesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SceneCyclesTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="niveles-como-documentos" aria-hidden="true"></span>

### 作为文档的关卡

三个套件覆盖引擎以文档形式保存的关卡：

- `core.scene_document`：场景文档 v1，不使用窗口或 SFML。加载示例、写出后再读回，得到的字节完全相同，且不受键的顺序、空白或数字写法的影响；每个无效文档都会以文件、字段和原因被拒绝，且不会替换已加载的文档；未来版本既不会被解析也不会被重写，迁移在副本上进行。
- `core.document_world`：运行中的关卡，不使用窗口或资源。行为按文档顺序更新，动画每一步推进一次，每次穿过触发区都会产生一次进入和一次离开；中途请求的添加、移除、预制体和关卡切换会在最后按顺序应用，加载二十次后动画管理器仍保持原样。
- `core.document_scene`：像游戏一样带有窗口、纹理和音频的文档场景。它使用自己的摄像机按图层绘制，暂停、恢复、重启并返回菜单二十次，计数器都不会变化；穿过终点时播放终点的声音；遇到未知行为或缺失资源时，显示可返回菜单的错误画面；并加载 `scene-doc@1` 模板的初始关卡。

若只编译并运行这些套件，请使用 `ae_scene_document_tests`、`ae_document_world_tests` 和 `ae_document_scene_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_scene_document_tests ae_document_world_tests ae_document_scene_tests --parallel
ctest --test-dir Build -R '^core[.](scene_document|document_world|document_scene)' --output-on-failure --no-tests=error
```

前两个是 `headless`，并各有 `detects_failure` 变体。`core.document_scene` 带有 `integration`、`graphics` 和 `audio` 标签，单独运行（`RUN_SERIAL`），并在 `Content/` 基础内容的副本上工作，其中没有 `Save.json`。

[SceneDocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SceneDocumentTests.cpp) · [DocumentWorldTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/DocumentWorldTests.cpp) · [DocumentSceneTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/DocumentSceneTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="apariencia-de-personajes" aria-hidden="true"></span>

### 角色外观

两个套件在不使用窗口、SFML 或渲染器的情况下检查 Character System 的逻辑核心：

- `characters.appearance`：工坊示例的目录可以读取且保持一致；每个错误（目录中没有的部件、没有备选的必需槽位、不可能成立的排除、未知字段）都会以文件和字段给出诊断。外观以五个字段写出，并以相同的字节读回；来自其他目录或其他版本的外观会给出诊断；每次拒绝都会指明槽位和规则，且不改变输入的外观。一个假的适配器把 ID 转换为“3D 模型”，以证明核心不依赖美术资源。
- `characters.representation`，三个用例，使用一个只链接 JSON 的可执行文件：外观按 ID 从磁盘重新打开，不含任何表现层的内容；模拟的姿势分别接收选择、动作和时刻，而不改变角色的身份、物品栏和装备；移动图集区域的兼容修订在迁移时只改变版本。

若只编译并运行这些套件，请使用 `ae_characters_appearance_tests` 和 `ae_characters_representation_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_characters_appearance_tests ae_characters_representation_tests --parallel
ctest --test-dir Build -R '^characters[.](appearance|representation)' --output-on-failure --no-tests=error
```

两者都是 `headless`。`characters.representation.detects_failure` 通过 `AE_TEST_FORCE_FAIL` 强制失败。

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/AppearanceTests.cpp) · [RepresentationTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/RepresentationTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="catálogo-de-personajes" aria-hidden="true"></span>

### 角色目录

两个套件打开 2D 角色目录：

- `characters.catalog`，无窗口：两个使用相同本地 ID 的游戏和一个共享包。每个游戏用自己的 `Content/` 解析自己的部件，看不到另一个游戏的文件；两者都导入的共享包给出同一个部件。缺少的视图通过镜像补全；没有美术资源的部件、不被允许的导入或来自其他游戏目录的导入、导入循环、对其他游戏资源的引用，以及哈希或尺寸不匹配的页面都会被拒绝；在失败的尝试期间，当前目录保持不变。
- `characters.consumer`：像游戏一样链接整个引擎，并通过生成的注册表中的表格打开其目录。没有目录的项目没有对应行，照样可以运行；工具保存的外观会根据目录验证后再应用，场景在加载路径中没有 CharacterLab 的情况下播放动作。

若只编译并运行这些套件，请使用 `ae_characters_catalog_tests` 和 `ae_characters_consumer_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_characters_catalog_tests ae_characters_consumer_tests --parallel
ctest --test-dir Build -R '^characters[.](catalog|consumer)$' --output-on-failure --no-tests=error
```

`characters.catalog` 是 `headless`；`characters.consumer` 带有 `graphics` 和 `generator` 标签。

[CatalogTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/CatalogTests.cpp) · [ConsumerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/ConsumerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="compositor-pistas-y-rigs-de-personajes" aria-hidden="true"></span>

### 角色的合成器、轨道与 rig

五个套件检查 2D 角色如何合成和运动：

- `characters.sprite`：在不绘制的情况下检查合成器和时钟。视图选择器带滞回地把朝向量化为四个或八个扇区，视觉缩放只应用一次，每个角色都有自己的时钟；总时长相同的多次更新会得到相同的帧和相同的标记。在动作中途装备或转身会保留当前帧，W 由 E 的镜像得到。
- `characters.render`：在无窗口的情况下真正绘制到渲染纹理中：提灯、乘法着色、透明度、镜像、以脚底为基准的 2 倍缩放，以及一个重新排列图集区域、却逐像素绘制得完全相同的修订。
- `characters.tracks`：腿部和躯干使用不同的动作，并在骨盆处相连。每条轨道都有自己的时钟和暂停，躯干在每个视图、每一帧都跟随骨盆，而姿势的绘制顺序由腿部的动作决定。
- `characters.rigs`：每个关节在各视图中的活动范围，确保反向弯曲的膝盖不会被发布；部件之间的连接；以及 rig 模板，其派生版本可以在不触碰模板的情况下编辑。
- `characters.motion`：每根骨骼在各视图中的长度、每个动作的支撑点和前进量，确保着地的脚不会打滑；剪影；带派生版本的片段模板；以及部件美术资源的投影。

若只编译并运行这些套件，请使用 `ae_characters_sprite_tests`、`ae_characters_render_tests`、`ae_characters_tracks_tests`、`ae_characters_rigs_tests` 和 `ae_characters_motion_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_characters_sprite_tests ae_characters_render_tests ae_characters_tracks_tests ae_characters_rigs_tests ae_characters_motion_tests --parallel
ctest --test-dir Build -R '^characters[.](sprite|render|tracks|rigs|motion)$' --output-on-failure --no-tests=error
```

除了使用 OpenGL 绘制并带有 `graphics` 标签的 `characters.render` 之外，其余都是 `headless`。

[SpriteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/SpriteTests.cpp) · [RenderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/RenderTests.cpp) · [TrackTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/TrackTests.cpp) · [RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/RigTests.cpp) · [MotionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/MotionTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### 引擎边界

一个 CMake 脚本检查引擎不再包含游戏：如果 `Games/` 中有任何文件、`Content/` 中存放了引擎基础内容（配置、字体、主题、着色器、图标、背景、菜单音乐、截图音效和 README 图片）之外的东西，或 `Engine/` 的源文件包含了九个游戏之一的头文件，它就会失败。`Save.json`、截图和存档槽是用户的本地文件，因此会被忽略。

它还会监视工具的依赖关系：如果引擎的源文件包含了编辑器、Dear ImGui 或 CharacterLab，`ae-project` 包含了 CharacterLab，`Tools/CharacterLab/` 及其测试之外存在 CharacterLab 的文件，或者 Character System 包含了某个游戏、CharacterLab 或生成器，又或者它的逻辑核心包含了 SFML，检查都会失败。

无需编译：检查通过 `cmake -P` 运行，因此按名称筛选即可。

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` 检查引擎的目录树。`engine.boundary.detects_failure` 在一个 `Games/` 中放有文件的夹具上运行同一脚本，并确认它会失败，以免检查给出虚假的通过结果。另外四个负面测试各给它一个只含一处泄漏的夹具（编辑器的头文件、CharacterLab 的头文件、混在编辑器源文件中的 CharacterLab 文件，以及包含生成器或 SFML 的 Character System），并要求给出对应原因的消息。

[检查脚本](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Boundary/CheckEngineBoundary.cmake) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### 项目生成器

七组用例在不创建项目的情况下检查 `ae-project` 的各个组成部分：

- **哈希与文本：** 使用 FIPS 180-4 官方向量验证 SHA-256，并检查转义为 ASCII 字面量的文本在编译后能还原原始字节。也会识别可用作 CMake 目标的名称，例如 `demos`。
- **目录：** 已发布的目录提供 `minimal@1`、`level-2d@1`、`tactical-hex@1` 和 `tactical-stealth@1`，它们的示例在填充后不会残留标记；目录中已不再有计划中的内容：`character-2d`、场景文档和网络都已可用，并带有各自的集成。它不再保留演示的名称，不过目录仍可以声明旧有的场景；损坏的条目即使没有场景使用也会被检测出来。
- **解析：** 每项能力只出现一次，并排在其依赖之后；`--enable` 的顺序不会改变结果；冲突、缺失或计划中的模块、计划中的配置文件和未知版本都会被拒绝。禁用闭包所需的内容会显示依赖链，配置文件的必需项无法关闭。需要构建选项的模块（例如需要 `AE_ENABLE_LAN` 的网络）在加入时会启用该选项；使用 `enableWhen` 时，如果该选项关闭，模块会被无错误地跳过；若无条件请求，则会以该选项的名称被拒绝。
- **描述符 v1：** 保留的 ID、设备名、仅大小写不同的写法以及与文件名不一致的 ID 都会被拒绝；还会验证 UTF-8 文本、配对、资源路径、`characterCatalog` 引用，以及写在 `visible` 和 `title` 之间、取值为 1 到 999 的整数 `menu.order`。有效的描述符会以相同的字节写回，`add-part` 只修改 `parts`。
- **生成的注册表：** 公开和隐藏的场景、转义后的字面量、稳定的字节，以及按 `menu.order` 排列的按钮，其余按钮按 ID 排在后面，隐藏的不显示。

若只编译并运行此套件，请使用 `ae_project_generator_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` 无需打开窗口即可检查这些用例，并且只链接工具的核心 `ae_project_core`，从不链接引擎。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/GeneratorTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### 项目发布

十一组用例发布真实的项目，每组都在自己的临时目录中进行：

- **重复与保留：** 重复执行 `create` 不会改变任何内容，并尊重作者的修改；拥有自己 `CMakeLists.txt` 的根目录会保留该文件。
- **名称与顺序：** `--project` 为新根目录的 CMake 项目和可执行文件命名，`--order` 设定按钮的位置；重复的位置在写入前就会被判为冲突，手动编辑造成的重复会被 `validate` 和 `registry` 检测出来；CMake、引擎或 Windows 保留的名称会被拒绝。
- **冲突：** 同一个 ID 搭配其他配置文件或其他选项，或者所需路径中存在无关文件时，会返回附带说明的冲突，且不写入任何内容。
- **中断：** 在任何一步之后中断，重试后都只会留下一个完整的项目；在描述符写入之前，写了一半的 CPP 不会进入构建，作者在此期间修改的内容会被保留。
- **模板内容：** `scene-doc@1` 还会发布初始关卡，它会进入发布记录，在中断后被补全，并且永远不会覆盖已存在的关卡。
- **并发：** 两位作者同时创建同一个 ID 时，结果要么是一个完整的项目，要么是附带说明的冲突；`add-part` 能检测并发的写入方，并在中断后恢复。
- **编辑描述符：** 像编辑器那样修改一个字段时，只会改变该字段；如果 `validate` 会拒绝，就不会写入；也不会覆盖其他写入方的内容。
- **注册表：** `registry` 写出稳定的字节，对 `menu.visible` 为 `false` 的项目隐藏按钮而不移除其场景，删除已移除描述符的派生文件，并在发布无效组合（例如需要某个已关闭选项的模块）之前失败。
- **角色目录：** 当 `character-2d` 可用时，`validate` 和 `registry` 接受清单并输出其对应行；引擎无法打开的内容会以项目和字段被拒绝；如果解析后的组合中没有 `character-2d`，该引用不会被加入。

若只编译并运行此套件，请使用 `ae_project_publish_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` 无需打开窗口即可检查这些用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/PublishTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="retirada-de-juegos" aria-hidden="true"></span>

### 移除游戏

五组用例在一个包含两个游戏的根目录上，在有发布记录并持有创作锁的情况下检查 `ae-project remove` 和 `restore`。不会删除任何东西：游戏的描述符、源文件、配对和游戏自有的文件会移到 `Games/Projects/.ae-trash/`，恢复时以相同的字节放回。在任何一步之后中断，重复执行 `remove` 即可完成，或用 `restore` 撤销，不会留下中间状态。不会经由链接或挂载点移动任何东西，不会覆盖使用相同 ID 的新游戏，也不会遵循被篡改的记录。还会检查移动、删除和复制文件夹时会等待被其他进程短暂打开的文件，以及放不进 Windows 路径的内容会在写入前被拒绝。

若只编译并运行此套件，请使用 `ae_project_remove_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_project_remove_tests --parallel
ctest --test-dir Build -R '^tools[.]project_remove$' --output-on-failure --no-tests=error
```

`tools.project_remove` 无需打开窗口即可检查这些用例，并且与生成器的其他部分一样，只链接 `ae_project_core`。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/RemoveTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### ae-project 命令

一次完整流程把刚编译好的 `ae-project` 作为独立进程启动：不再显示任何计划中内容的 `list --all`；`describe` 以及不写入任何内容、并显示 `--order` 和 `--project` 所定位置与项目的 `plan`；在第五步后被强行终止的 `create`，它留下发布记录但不持有锁；重试会以与未中断创建相同的字节完成恢复；随后是 `add-part`、`validate --all` 和 `registry`。它还会用 `tactical-stealth@1` 和 `tactical-hex@1` 创建游戏，并把它们的描述符与示例的描述符比较；在 `AE_ENABLE_LAN` 开启和关闭时试用网络；同时启动两个 `create`；并在中途打断 `remove`，再完成它或用 `restore` 撤销。退出码：发生冲突时返回 2 且文件保持不变；ID 与引擎冲突、`--order` 不是数字、选项或命令未知，或在 `AE_ENABLE_LAN=OFF` 时请求网络时返回 1。

若只编译并运行此套件，请使用 `ae_project_cli_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` 会启动进程，因此带有 `integration` 标签而不是 `headless`。中断由仅供测试使用的变量 `AE_PROJECT_FAIL_AFTER_STEP` 触发。要一次运行所有工具套件，包括示例以及启用网络时的 `ae-rooms` 套件：

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/CliTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="muestras-de-los-perfiles-tácticos" aria-hidden="true"></span>

### 战术配置文件的示例

两个测试用引擎的构建编译每个战术配置文件发布的示例（按 `ae-project` 的方式填充），并把它当作一个项目来测试，包括其注册表、能力和 `Content/`：

- `tools.project_hex_sample`，`tactical-hex@1` 的 `hex-demo@1` 模板：在任意整数缩放下、棋盘偏移时，每个格子都通过其顶面选中；高起格子的侧壁属于该格子；棋子沿代价最低的路线前进（并与另一种算法比较），绕开被阻挡的格子和高差。
- `tools.project_stealth_sample`，`tactical-stealth@1` 的 `stealth-demo@1` 模板：同一点在两个高度上落在同一列且位置更高；坡道连续上升而不跳跃，高台的边缘无法被越过；观察者能看到角色，会在障碍物后失去目标，或从高处越过障碍物看到它；让障碍物失效会改变观察者看到的内容，而无需移动任何人。

```sh
cmake --build Build --target tools_project_hex_sample tools_project_stealth_sample --parallel
ctest --test-dir Build -R '^tools[.]project_(hex|stealth)_sample$' --output-on-failure --no-tests=error
```

两者都带有 `tools`、`integration` 和 `graphics` 标签。`tools.project_cli` 会检查每个示例的描述符与 `ae-project create` 写出的描述符相同。

[HexSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/HexSample/HexSampleTests.cpp) · [StealthSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/StealthSample/StealthSampleTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="mensajes-y-códigos-de-sala" aria-hidden="true"></span>

### 消息与房间码

网络套件只在 `-DAE_ENABLE_LAN=ON` 时存在，它们监听和发送的一切都经过 `127.0.0.1`：不会向局域网广播任何内容，不会访问互联网，Windows 防火墙也不会弹出询问。下面两个是纯逻辑，不使用 SFML：

- `network.compression`，十个用例：消息编解码器在空数据、处于格式边界尺寸的随机数据和重复性数据（包括可容纳的最远匹配）下都能返回相同的数据；最大尺寸可以通过，多一个字节就会在分配任何内存之前被拒绝；损坏的输入、100 MB 的解压炸弹以及随机改动的字节都不会造成越界读写。
- `network.room_code`，六个用例：`XXXX-XXXX-XXXX` 形式的房间码可以往返转换；小写、没有连字符或带空格、用 I 或 L 代替 1、用 O 代替 0 时都能读取；改动任何一个符号或交换任意一对相邻符号都会被拒绝。未编码的 IPv4 地址也可以使用，带不带端口均可。

若只编译并运行这些套件，请使用 `ae_network_compression_tests` 和 `ae_network_room_code_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_network_compression_tests ae_network_room_code_tests --parallel
ctest --test-dir Build -R '^network[.](compression|room_code)' --output-on-failure --no-tests=error
```

`network.compression.detects_failure` 通过 `AE_TEST_FORCE_FAIL` 强制失败：一个不可能失败的套件什么也证明不了。

[CompressionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/CompressionTests.cpp) · [RoomCodeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/RoomCodeTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="transporte-en-la-red-local" aria-hidden="true"></span>

### 局域网传输

三个套件检查局域网传输：

- `network.transport`，十二个用例：一个主机和三个访客通过使用临时端口的 TCP 连接；定向消息和广播消息、被拒绝的第四个访客及其被复用的编号、踢出和关闭房间；尺寸限制、溢出的队列、超时、被拆分或粘连的帧、来自其他版本的握手，以及每次 `Update` 的消息预算。
- `network.discovery`，七个用例：房间列表，UDP 公告只发往 `127.0.0.1`。房间以其公告的内容出现，随时间老化，并在 3 秒后被遗忘；其他游戏的房间不会出现，无效的数据报会被忽略。
- `network.port_mapping`，九个用例，针对同一进程中的假 UPnP 路由器：打开端口并在关闭时移除、拒绝请求的路由器、没有连接服务的路由器、没有路由器、提示无法从互联网进入的 CGNAT“公网”IP，以及私有地址范围。

若只编译并运行这些套件，请使用 `ae_network_transport_tests`、`ae_network_discovery_tests` 和 `ae_network_port_mapping_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_network_transport_tests ae_network_discovery_tests ae_network_port_mapping_tests --parallel
ctest --test-dir Build -R '^network[.](transport|discovery|port_mapping)$' --output-on-failure --no-tests=error
```

三者都是 `headless`，并带有 `lan` 标签。

[TransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/TransportTests.cpp) · [DiscoveryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/DiscoveryTests.cpp) · [PortMappingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/PortMappingTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="punto-de-encuentro" aria-hidden="true"></span>

### 汇合点

三个套件检查 `ae-rooms`，即发布房间并转发其消息的汇合点：

- `network.room_protocol`：不使用套接字的协议，包括其帧、各角色的握手、每种消息的往返、房间的文本和房间码，以及永远不会弄坏任何东西的随机消息体。
- `network.room_server`：同一进程中的服务器，使用注入的时钟和手工编写的 TCP 客户端。它发布并列出房间，却从不显示地址、端口或密钥；隐藏私有房间，以稳定的顺序分页，并在参与者编号之间转发；还覆盖冒名顶替、离开、踢出、房间密钥以及各角色的上限。
- `tools.room_server_cli`：`ae-rooms` 的命令行选项及其 `probe` 命令，对象是在另一个线程中运行的真实服务器，分别检查有已发布房间、没有服务器以及游戏不匹配的情况。

若只编译并运行这些套件，请使用 `ae_network_room_protocol_tests`、`ae_room_server_tests` 和 `ae_room_cli_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_network_room_protocol_tests ae_room_server_tests ae_room_cli_tests --parallel
ctest --test-dir Build -R '^(network[.]room_(protocol|server)|tools[.]room_server_cli)' --output-on-failure --no-tests=error
```

所有监听和连接都在 `127.0.0.1` 上进行，模拟另一个 IPv4 地址时使用 `127.0.0.2`。`network.room_server.detects_failure` 通过 `AE_TEST_FORCE_FAIL` 强制失败。

[RoomProtocolTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/RoomProtocolTests.cpp) · [ServerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/RoomServer/ServerTests.cpp) · [CliTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/RoomServer/CliTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="transporte-por-el-punto-de-encuentro" aria-hidden="true"></span>

### 经由汇合点的传输

两个套件让房主和访客经由同一进程中真实的 `ae-rooms` 通信：

- `network.relay_transport`，八个用例：一个有三个访客的房间；与局域网相同原因的离开和踢出；加入时的拒绝；对局中途汇合点关闭；公开和私有房间的列表；不会悄悄丢失消息的满队列；让沉默的连接保持存活的心跳；以及一台不是汇合点的设备。
- `network.transport_parity`：同一个脚本只通过 `Transport` 驱动，无论经由局域网还是经由汇合点，都会以相同的顺序得到相同的事件、编号、消息、原因和结果。

若只编译并运行这些套件，请使用 `ae_network_relay_transport_tests` 和 `ae_network_transport_parity_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_network_relay_transport_tests ae_network_transport_parity_tests --parallel
ctest --test-dir Build -R '^network[.](relay_transport|transport_parity)' --output-on-failure --no-tests=error
```

它们的时限为 300 秒。`network.relay_transport.detects_failure` 通过 `AE_TEST_FORCE_FAIL` 强制失败。

[RelayTransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/RelayTransportTests.cpp) · [TransportParityTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/TransportParityTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="preferencias-y-distribuciones-del-editor" aria-hidden="true"></span>

### 编辑器的偏好设置与布局

编辑器套件只在启用 `AE_BUILD_EDITOR` 时存在，并会编译它们所测试的模块。下面三个不会打开任何窗口：

- `editor.preferences`：编辑器文件夹（即 `AE_EDITOR_HOME`，未设置时为用户文件夹中的 `AwesomeEngine/Editor`）和 `preferences.json`。首次启动不会创建任何东西，保存不会留下临时文件或锁，其他版本的键会被保留，损坏的文件会被移到一旁而不是被覆盖，来自更新版本编辑器的文件不会被触碰。
- `editor.layout`：命名布局和会话，能精确往返保存，文件名使用 ASCII 且永远不会是 Windows 保留名；还包括默认布局，运行在一个不使用窗口或 OpenGL 的 Dear ImGui 上。
- `editor.monitor_layout`，十个用例：保存时会记录主窗口之外每个面板所在的显示器；恢复时，若显示器换了位置，面板会跟随它，若显示器已不存在，面板会回到主窗口。

若只编译并运行这些套件，请使用 `ae_editor_preferences_tests`、`ae_editor_layout_tests` 和 `ae_editor_monitor_layout_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_editor_preferences_tests ae_editor_layout_tests ae_editor_monitor_layout_tests --parallel
ctest --test-dir Build -R '^editor[.](preferences|layout|monitor_layout)' --output-on-failure --no-tests=error
```

三者都是 `headless`。`editor.layout.detects_failure` 通过 `AE_TEST_FORCE_FAIL` 强制失败。

[PreferencesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/PreferencesTests.cpp) · [LayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/LayoutTests.cpp) · [MonitorLayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/MonitorLayoutTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="entrada-cursor-y-textos-del-editor" aria-hidden="true"></span>

### 编辑器的输入、光标与文本

五个无窗口的套件检查编辑器接收和显示的内容：

- `editor.input`：把 SFML 的鼠标、滚轮、键盘和焦点转换给 Dear ImGui，也包括位于主窗口之外的面板、拖出窗口的拖动，以及鼠标悬停其上时被销毁的窗口。
- `editor.game_input`，八个用例：托管游戏时每个事件的去向。没有游戏焦点时，游戏收不到任何输入；点击视图会给予焦点，此后键盘只发往游戏且没有重复输入，手柄只在主窗口中有效，Shift+F1 把焦点还给编辑器。
- `editor.cursor`：引擎光标的图像，由 CPU 根据引擎的真实图标绘制，尖端与游戏光标相同。
- `editor.fonts`：编辑器的两种字体覆盖其界面中的所有文本。
- `editor.console`：“Consola”按顺序保留消息，满了就丢弃最旧的消息，可按级别和文本筛选，并接收引擎日志写入的内容（包括来自多个线程的内容），既不丢失也不重复。

若只编译并运行这些套件，请使用 `ae_editor_input_tests`、`ae_editor_game_input_tests`、`ae_editor_cursor_tests`、`ae_editor_fonts_tests` 和 `ae_editor_console_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_editor_input_tests ae_editor_game_input_tests ae_editor_cursor_tests ae_editor_fonts_tests ae_editor_console_tests --parallel
ctest --test-dir Build -R '^editor[.](input|game_input|cursor|fonts|console)$' --output-on-failure --no-tests=error
```

五者都是 `headless`。

[InputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/InputTests.cpp) · [GameInputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/GameInputTests.cpp) · [CursorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/CursorTests.cpp) · [FontsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/FontsTests.cpp) · [ConsoleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ConsoleTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="ventanas-del-editor" aria-hidden="true"></span>

### 编辑器窗口

四个测试打开编辑器的真实窗口，并通过向该窗口投递消息来操作它，既不需要焦点，也不会移动正在使用电脑的人的鼠标：

- `editor.frame`：使用默认布局和单个光标首次启动；把面板停靠到另一个面板的五个区域；保存自定义布局；把窗口缩小到最小尺寸；在“Preferencias”中更改文本缩放；以及在文件损坏时启动。`editor.frame.single_window` 在面板限制于主窗口的情况下重复这一流程。
- `editor.viewports`：把面板分离到独立窗口中，该窗口继续响应鼠标和键盘；调整其大小、在其中停靠另一个面板并最小化主窗口；再把分离与停靠重复五十次，检查窗口、系统对象、纹理和内存都不会增长。
- `editor.monitors`：主窗口之外的面板会回到各自的显示器上，若显示器已不存在则回到主窗口；只有一台显示器时，会话会模拟缺失的或换了位置的显示器。

若只编译并运行这些套件，请使用 `ae_editor_frame_tests`、`ae_editor_viewports_tests` 和 `ae_editor_monitors_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_editor_frame_tests ae_editor_viewports_tests ae_editor_monitors_tests --parallel
ctest --test-dir Build -R '^editor[.](frame|viewports|monitors)' --output-on-failure --no-tests=error
```

它们只在 Windows 上存在，带有 `integration` 和 `graphics` 标签，并逐个运行（`RUN_SERIAL`），时限为 300 秒。`editor.frame.single_window` 只在启用 `AE_EDITOR_MULTIVIEWPORT` 时存在，该选项在 Windows 上默认开启；关闭它时，`editor.viewports` 会检查面板不会离开主窗口。

[FrameTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/FrameTests.cpp) · [ViewportsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ViewportsTests.cpp) · [MonitorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/MonitorsTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="gestor-de-proyectos-y-editores-de-raíz" aria-hidden="true"></span>

### 项目管理器与根目录编辑器

五个套件覆盖 `AwesomeEditor` 启动时打开的管理器，以及每个根目录的编辑器：

- `editor.project_store`，无窗口：`projects.json`，包括两个进程同时写入、文件损坏和未来版本；每个根目录的状态；以及在不修改的情况下添加已有的根目录。
- `editor.create_wizard`，无窗口：“Nuevo proyecto”向导创建的内容与使用相同选项的 `ae-project create` 逐字节相同，显示 `ae-project plan` 的计划，并在写入前以文件和字段列出每个冲突。
- `editor.projects`，有窗口：只有管理器时的首次启动、添加根目录、使用鼠标和键盘通过向导创建游戏，以及打开所创建根目录的编辑器。
- `editor.root_editors`：管理器只编译 `<project>_editor`，在独立进程中打开它；若已打开则将其置于前台；在“Compilar y reabrir”之后重新打开它。编译错误、取消或文件夹被占用时不会打开任何东西。
- `editor.root_editor`，有窗口：根目录的编辑器在打开该根目录、且没有管理器的情况下启动，单独保存自己的会话，并在重新打开时恢复布局。

若只编译并运行这些套件，请使用 `ae_editor_project_store_tests`、`ae_editor_create_wizard_tests`、`ae_editor_projects_tests`、`ae_editor_root_editors_tests` 和 `ae_editor_root_editor_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_editor_project_store_tests ae_editor_create_wizard_tests ae_editor_projects_tests ae_editor_root_editors_tests ae_editor_root_editor_tests --parallel
ctest --test-dir Build -R '^editor[.](project_store|create_wizard|projects|root_editors|root_editor)$' --output-on-failure --no-tests=error
```

前两个是 `headless`，可在任何系统上编译；其余的只在 Windows 上存在。在 `editor.projects` 和 `editor.root_editors` 中，由一个模拟器充当 CMake 和根目录的编辑器。

[ProjectStoreTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ProjectStoreTests.cpp) · [CreateWizardTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/CreateWizardTests.cpp) · [ProjectsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ProjectsTests.cpp) · [RootEditorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/RootEditorsTests.cpp) · [RootEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/RootEditorTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="explorador-contenido-y-detalles" aria-hidden="true"></span>

### Explorador、Contenido 和 Detalles 面板

四个套件覆盖用于浏览根目录的面板：

- `editor.file_tree`，无窗口：按游戏分组的根目录树，与磁盘相比不多也不少任何文件，不含构建产物和生成器的内部文件，不跟随链接，引擎的基础内容单独列出且为只读。
- `editor.asset_index`，无窗口：每个资源的来源、筛选器、忠实于文件的预览、按写入方协议进行的导入和分配，以及修改游戏的菜单，且从不在根目录之外写入。
- `editor.explorer`，有窗口：从头到尾检查同样的内容，包括纹理、声音、音乐和字体的预览，以及从外部添加、无需重启即可出现的文件。设置 `AE_TEST_DEMOS_ROOT` 时，还会遍历 AwesomeDemos 九个游戏的副本。
- `editor.details`，有窗口：在“Detalles”中输入但尚未保存的内容，会在另一个写入方修改根目录期间保留下来；读取与写入发生冲突时不会覆盖任何内容，并且可以重试。

若只编译并运行这些套件，请使用 `ae_editor_file_tree_tests`、`ae_editor_asset_index_tests`、`ae_editor_explorer_tests` 和 `ae_editor_details_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_editor_file_tree_tests ae_editor_asset_index_tests ae_editor_explorer_tests ae_editor_details_tests --parallel
ctest --test-dir Build -R '^editor[.](file_tree|asset_index|explorer|details)$' --output-on-failure --no-tests=error
```

前两个是 `headless`；带窗口的只在 Windows 上存在，并逐个运行（`RUN_SERIAL`）。

[FileTreeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/FileTreeTests.cpp) · [AssetIndexTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/AssetIndexTests.cpp) · [ExplorerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ExplorerTests.cpp) · [DetailsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/DetailsTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="eliminar-sin-perder-nada" aria-hidden="true"></span>

### 删除而不丢失任何内容

两个套件检查清理、移除和删除不会丢失应当保留的内容：

- `editor.delete_guards`，八个无窗口用例：“Eliminar del disco”的七道防护，每道都给出自己的原因；只要有一道防护失败或名称输错，就不会触碰任何文件；Git 会提示未提交的更改或缺少远程仓库；“Limpiar la compilación”删除 `Build`，并以相同的字节放回 `Save.json`、存档槽和截图；“Quitar de la lista”只修改 `projects.json`。
- `editor.root_actions`，有窗口：从管理器执行同样的操作；一个在编辑器中打开、因而无法删除的根目录；以及从“Detalles”移除游戏、再从“Explorador”恢复，包括在移除被中断之后。

设置 `AE_TEST_RECYCLE_BIN=1` 时，两者还会把一个测试根目录送进 Windows 回收站，再从回收站恢复。

若只编译并运行这些套件，请使用 `ae_editor_delete_guards_tests` 和 `ae_editor_root_actions_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_editor_delete_guards_tests ae_editor_root_actions_tests --parallel
ctest --test-dir Build -R '^editor[.](delete_guards|root_actions)$' --output-on-failure --no-tests=error
```

`editor.delete_guards` 是 `headless`；`editor.root_actions` 只在 Windows 上存在，并单独运行（`RUN_SERIAL`）。

[DeleteGuardsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/DeleteGuardsTests.cpp) · [RootActionsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/RootActionsTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="compilar-y-ejecutar-desde-el-editor" aria-hidden="true"></span>

### 从编辑器编译并运行

三个套件覆盖编辑器如何启动工具和进程：

- `editor.process_runner`，无窗口，使用一个充当 CMake、CTest 和游戏的测试子进程：所有输出都能到达，包括带重音的字符；取消会结束整个进程树；GCC、Clang 和 MSVC 的错误会连同文件和行号一起读取；能准确指出缺少的是哪个工具；一次缓慢的编译进行中时会拒绝第二次编译。
- `editor.dialog_thread`：系统对话框在独立的 STA 线程中运行，同时处于 MTA 的编辑器线程继续响应消息；不会显示任何窗口。
- `editor.build`，有窗口，并使用 CMake 模拟器：从面板编译、在单独的窗口中游玩、根目录的测试、在对应行打开文件的错误、不阻塞界面的长时间编译，以及缺少 Ninja 的情况。设置 `AE_TEST_REAL_BUILD=1` 和 `AE_TEST_DEPS_DIR` 时，会在一个刚创建的根目录上用真实的工具重复这一流程。

若只编译并运行这些套件，请使用 `ae_editor_process_runner_tests`、`ae_editor_dialog_thread_tests` 和 `ae_editor_build_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_editor_process_runner_tests ae_editor_dialog_thread_tests ae_editor_build_tests --parallel
ctest --test-dir Build -R '^editor[.](process_runner|dialog_thread|build)$' --output-on-failure --no-tests=error
```

三者都只在 Windows 上存在；在 Windows 上，编辑器使用作业对象结束进程树。

[ProcessRunnerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ProcessRunnerTests.cpp) · [DialogThreadTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/DialogThreadTests.cpp) · [BuildTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/BuildTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="muestras-opcionales" aria-hidden="true"></span>

### 可选示例

两个套件覆盖编辑器提供下载的演示：

- `editor.samples`，无窗口：引擎的清单按标签和提交固定每个演示；通过 git 或压缩包下载的过程使用本地远程仓库（`file://`）验证；哈希被篡改、远程仓库不存在、网络中断或取消，都不会留下半成品。
- `editor.samples_ui`，有窗口：欢迎卡片及其“No volver a preguntar”、“Muestras”标签页、使用模拟器下载、打开、编译并游玩示例，以及像任何根目录一样移除它。

设置 `AE_TEST_NETWORK=1` 时，两者还会使用 GitHub 上固定在 `v1.0.1` 标签的真实演示；`editor.samples_ui` 要进入演示的菜单，还需要 `AE_TEST_REAL_BUILD=1` 和 `AE_TEST_DEPS_DIR`。没有这些变量时，不会访问互联网。

若只编译并运行这些套件，请使用 `ae_editor_samples_tests` 和 `ae_editor_samples_ui_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_editor_samples_tests ae_editor_samples_ui_tests --parallel
ctest --test-dir Build -R '^editor[.]samples' --output-on-failure --no-tests=error
```

它们只在 Windows 上存在，时限为 300 秒。

[SamplesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/SamplesTests.cpp) · [SamplesUiTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/SamplesUiTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="vista-de-juego-y-paneles-de-los-sistemas" aria-hidden="true"></span>

### 游戏视图与系统面板

三个套件覆盖托管在编辑器中的游戏，以及读取引擎的面板：

- `editor.game_view`，使用测试游戏 Probe 的二十个用例：面板中以 1:1 显示、不拉伸的视图；回放栏，其中每一步恰好是一次 `Update`；通过点击视图获得、按 Shift+F1 交还的游戏焦点；光标、Alt+Enter、场景选择器、主窗口之外面板中的视图，以及会话保存的场景。
- `editor.system_views`，无窗口：面板计算的内容（帧时间百分位数、用文字描述的操作方式、失败的加载、`Save.json` 的变化），以及“Ajustes del proyecto”的草稿：它会原样写回 `Content/Config.json`，只改变被编辑的那一行，并以文件、字段和原因拒绝无效值。
- `editor.system_panels`：“Depuración”的面板实时读取，并通过公开 API 修改游戏；“Guardado”未经确认不会写入；关闭时，没有明确操作就不会改变任何 `Save.json`。

若只编译并运行这些套件，请使用 `ae_editor_game_view_tests`、`ae_editor_system_views_tests` 和 `ae_editor_system_panels_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_editor_game_view_tests ae_editor_system_views_tests ae_editor_system_panels_tests --parallel
ctest --test-dir Build -R '^editor[.](game_view|system_views|system_panels)' --output-on-failure --no-tests=error
```

`editor.system_views` 是 `headless`，并有 `detects_failure` 变体；另外两个只在 Windows 上存在，在测试根目录的编辑器文件夹中运行，并让其 `Content/` 保持原样。

[GameViewTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/GameViewTests.cpp) · [SystemViewsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/SystemViewsTests.cpp) · [SystemPanelsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/SystemPanelsTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="editor-de-niveles" aria-hidden="true"></span>

### 关卡编辑器

四个套件覆盖在测试根目录 Isla（一个 `level-2d` 游戏）上编辑关卡：

- `editor.level_commands`，无窗口：每条命令都可以撤销和重做，全部撤销后会回到初始字节；会让关卡无效的命令不会被接受；更换父对象时保持其在世界中的姿态；一次拖动只留下一条命令；复制、粘贴、预制体和关卡文件都不会覆盖任何内容，因为被移到一旁的内容会以原有字节进入 `.ae-trash`。
- `editor.level_picking`，无窗口：与 SFML 计算方式相同的自由摄像机；以一个像素的容差选中最上层的可见对象；框选；隐藏或锁定的图层；主摄像机；以及移动、旋转和缩放的操纵器。
- `editor.level_editor`，有窗口：完整的编辑流程；保存、游玩和停止都不会改变正在编辑的关卡；以及与游戏第一帧一致的编辑视图。
- `editor.level_tools`，有窗口：预制体、图层、摄像机、标记、触发区和纹理，以及一个使用编辑后的摄像机、找到标记并察觉到区域的游戏。

若只编译并运行这些套件，请使用 `ae_editor_level_commands_tests`、`ae_editor_level_picking_tests`、`ae_editor_level_editor_tests` 和 `ae_editor_level_tools_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_editor_level_commands_tests ae_editor_level_picking_tests ae_editor_level_editor_tests ae_editor_level_tools_tests --parallel
ctest --test-dir Build -R '^editor[.]level_' --output-on-failure --no-tests=error
```

前两个是 `headless`，并各有 `detects_failure` 变体；带窗口的只在 Windows 上存在，在测试根目录的副本上工作，并逐个运行（`RUN_SERIAL`）。

[LevelCommandsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/LevelCommandsTests.cpp) · [LevelPickingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/LevelPickingTests.cpp) · [LevelEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/LevelEditorTests.cpp) · [LevelToolsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/LevelToolsTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="dibujo-en-characterlab" aria-hidden="true"></span>

### 在 CharacterLab 中绘制

CharacterLab 位于 `Tools/CharacterLab`，其套件只在启用编辑器时存在。其中七个覆盖绘制和工作区：

- `characterlab.document`：RGBA 图像、图层及其合成、限制为最近六十四步的历史记录、事务、使用 RFC 4648 向量验证的 Base64，以及文本。
- `characterlab.drafts`：草稿，包括规范化的字节、按原因逐条给出诊断的严格读取、有效的名称和原子保存。
- `characterlab.raster` 和 `characterlab.painter`：没有缺口的线条、形状、画笔、填充、镜像、选区、套索、变换和剪贴板；每一笔都是一个可以撤销的步骤。
- `characterlab.palettes`：自有调色板、GIMP 和 `.hex` 调色板，以及 PNG 图像的往返。
- `characterlab.workbench`：与根目录的会话，包括经 Character System 验证的目录、停止绘制两秒后的自动保存，以及切换项目或根目录时保存并关闭已打开的内容。
- `characterlab.workspace`，有窗口：编辑器的“Personajes”工作区，通过向其窗口投递点击来操作，从“Lienzo”和“Capas”一直到导入台、rig、时间轴和视角。

若只编译并运行这些套件，请使用 `ae_characterlab_document_tests`、`ae_characterlab_drafts_tests`、`ae_characterlab_raster_tests`、`ae_characterlab_painter_tests`、`ae_characterlab_palettes_tests`、`ae_characterlab_workbench_tests` 和 `ae_characterlab_workspace_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_characterlab_document_tests ae_characterlab_drafts_tests ae_characterlab_raster_tests ae_characterlab_painter_tests ae_characterlab_palettes_tests ae_characterlab_workbench_tests ae_characterlab_workspace_tests --parallel
ctest --test-dir Build -R '^characterlab[.](document|drafts|raster|painter|palettes|workbench|workspace)$' --output-on-failure --no-tests=error
```

除 `characterlab.workspace` 只在 Windows 上存在、单独运行（`RUN_SERIAL`）且时限为 300 秒之外，其余都是 `headless`。

[DocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/DocumentTests.cpp) · [DraftTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/DraftTests.cpp) · [RasterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/RasterTests.cpp) · [PainterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PainterTests.cpp) · [PaletteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PaletteTests.cpp) · [WorkbenchTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/WorkbenchTests.cpp) · [WorkspaceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/WorkspaceTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="piezas-de-characterlab" aria-hidden="true"></span>

### CharacterLab 的部件

四个套件覆盖部件如何产生和发布：

- `characterlab.import`：导入台把图集切成单元格，裁剪时保留每个枢轴点的脚底位置，为单元格加标签并排布，再准备一个由 Character System 验证的候选目录。一张形状与 Plaguefront 单位图集相同的合成图集可以一路走到引擎的合成环节，而其美术资源不会进入仓库。
- `characterlab.publish`：发布会创建经 Character System 验证、不可变的新版本目录，并按写入方协议只修改描述符中的 `characterCatalog`；迟到的另一个写入方不会覆盖任何内容；`enable` 中没有 `character-2d` 时不会发布任何东西。
- `characterlab.parts`：部件的详情，包括其身份、覆盖范围和使用者；用同一个 `partId` 编辑元数据或美术资源属于 PATCH 或 MINOR，美术资源会原样回到导入台。
- `characterlab.assembly`：由绘图图层构成的部件及其顺序，以及与当前定义中其他部件组合而成、带变体和可着色通道的组装视图；所有内容都能在另一个会话中以相同的字节重新打开。

若只编译并运行这些套件，请使用 `ae_characterlab_import_tests`、`ae_characterlab_publish_tests`、`ae_characterlab_parts_tests` 和 `ae_characterlab_assembly_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_characterlab_import_tests ae_characterlab_publish_tests ae_characterlab_parts_tests ae_characterlab_assembly_tests --parallel
ctest --test-dir Build -R '^characterlab[.](import|publish|parts|assembly)$' --output-on-failure --no-tests=error
```

四者都是 `headless`。设置 `AE_TEST_PLAGUEFRONT_UNITS` 时，`characterlab.import` 还会用 Plaguefront 真实单位图集的副本进行演练。

[ImportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/ImportTests.cpp) · [PublishTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PublishTests.cpp) · [PartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PartTests.cpp) · [AssemblyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/AssemblyTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="apariencias-y-equipo" aria-hidden="true"></span>

### 外观与装备

三个套件覆盖角色穿戴的内容：

- `characterlab.appearance`：每个槽位可以放入的内容；带有必需槽位备选的初始外观；只有用“Aplicar”确认后才会应用的更改；指明槽位和规则的拒绝；同一目录上的两个独立角色；以及被接纳进定义、却没有任何内容进入 `Content/` 的部件。
- `characterlab.saved`：已应用的外观按项目和名称保存在 SaveManager 的存档槽中，只使用逻辑 ID，能以相同的字节重新打开，并以显式方式迁移版本：在副本上进行，接受之前不写入任何内容。
- `characterlab.equipment`：从 CharacterLab 挂载的提灯、在攻击中途更换而不会重复出招的装备，以及按各视图顺序装在挂点上的武器、盾牌、护甲和头盔。

若只编译并运行这些套件，请使用 `ae_characterlab_appearance_tests`、`ae_characterlab_saved_tests` 和 `ae_characterlab_equipment_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_characterlab_appearance_tests ae_characterlab_saved_tests ae_characterlab_equipment_tests --parallel
ctest --test-dir Build -R '^characterlab[.](appearance|saved|equipment)$' --output-on-failure --no-tests=error
```

三者都是 `headless`。

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/AppearanceTests.cpp) · [SavedTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/SavedTests.cpp) · [EquipmentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/EquipmentTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="rigs-y-animación-en-characterlab" aria-hidden="true"></span>

### CharacterLab 中的 rig 与动画

六个套件覆盖骨架和运动：

- `characterlab.rigs`：编辑中的 rig，包括其骨架、姿势和拖动时遵守的活动范围，在根目录中的草稿，用 Character System 进行的检查，以及以 `rigs2d` 的形式发布。
- `characterlab.rigparts`：rig 上的部件，包括每个片段的挂点和图层、遮挡的范围、每帧一幅绘图，以及确认前会显示为断开的连接。
- `characterlab.rigtemplates`：用面板操作制作的 rig 被保存为模板并应用到两个定义上；编辑派生版本不会触碰模板，另一个修订版本则不兼容。
- `characterlab.pieces`：由分离部件构成的侧视 rig 模板，在部件相接处放置挂点，在一个部件从另一个前方穿过处放置交叉图层，并记录每个源文件的哈希；引擎的合成器逐像素重现每一帧及其镜像。
- `characterlab.timeline`：带有片段、帧、标记、运动和部件轨道的时间轴，以及一个在八个视图中拥有五个动作的测试角色，游戏中的角色以与预览相同的方式采样；三种破坏（反向弯曲的膝盖、断开的连接和打滑的脚）都会被检测出来。
- `characterlab.cliptemplates`：保存为片段模板、并派生到另一个兼容角色上的行走动作，该角色可以播放它；编辑派生的片段不会触碰模板。

若只编译并运行这些套件，请使用 `ae_characterlab_rigs_tests`、`ae_characterlab_rigparts_tests`、`ae_characterlab_rigtemplates_tests`、`ae_characterlab_pieces_tests`、`ae_characterlab_timeline_tests` 和 `ae_characterlab_cliptemplates_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_characterlab_rigs_tests ae_characterlab_rigparts_tests ae_characterlab_rigtemplates_tests ae_characterlab_pieces_tests ae_characterlab_timeline_tests ae_characterlab_cliptemplates_tests --parallel
ctest --test-dir Build -R '^characterlab[.](rigs|rigparts|rigtemplates|pieces|timeline|cliptemplates)$' --output-on-failure --no-tests=error
```

六者都是 `headless`。设置 `AE_TEST_PIECES_RECIPE` 时，`characterlab.pieces` 还会读取仓库之外的配方。

[RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/RigTests.cpp) · [RigPartsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/RigPartsTests.cpp) · [RigTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/RigTemplateTests.cpp) · [PiecesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PiecesTests.cpp) · [TimelineTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/TimelineTests.cpp) · [ClipTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/ClipTemplateTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="biblioteca-perspectivas-y-maniquíes" aria-hidden="true"></span>

### 资源库、视角与人体模型

四个套件走完游戏之间的完整流程：

- `characterlab.library`：一个游戏发布包含一个部件及其模板的共享包；另外两个游戏通过声明的导入插入该部件，通过带来源记录的复制取得模板和一个调色板；共享包更新后，每个游戏自行决定何时切换到新版本。
- `characterlab.perspectives`：同一家族的俯视、等距和侧视变体，每个都有自己的 rig、定义和片段；一个变体的美术资源不能用于另一个，装备在每个视图中都落在正确的位置，只链接引擎的游戏能加载全部三种。
- `characterlab.mannequins`：脚本从零组装引擎的测试用人体模型；Character System 验证其部件和动作，引擎合成的每一帧都会画出内容并能放进画布，重复组装得到相同的字节，即随引擎一起提供的包的字节。
- `characterlab.journey`：用两个 `minimal@1` 游戏从头到尾走完十一个步骤，其中包括在 `add-part` 运行期间发布的一个版本，以及每个游戏在各自进程中运行、只链接引擎的场景。

若只编译并运行这些套件，请使用 `ae_characterlab_library_tests`、`ae_characterlab_perspectives_tests`、`ae_characterlab_mannequins_tests` 和 `ae_characterlab_journey_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_characterlab_library_tests ae_characterlab_perspectives_tests ae_characterlab_mannequins_tests ae_characterlab_journey_tests --parallel
ctest --test-dir Build -R '^characterlab[.](library|perspectives|mannequins|journey)$' --output-on-failure --no-tests=error
```

`characterlab.library` 和 `characterlab.mannequins` 是 `headless`；`characterlab.perspectives` 和 `characterlab.journey` 会启动进程，并带有 `integration` 标签。

[LibraryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/LibraryTests.cpp) · [PerspectiveTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PerspectiveTests.cpp) · [MannequinTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/MannequinTests.cpp) · [JourneyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/JourneyTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)
