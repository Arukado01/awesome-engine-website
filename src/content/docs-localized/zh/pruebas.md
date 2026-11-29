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

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/Core/CollisionTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### 精灵动画

十个用例覆盖初始状态、帧推进、完整循环、`Once` 模式结束、暂停与恢复、重置、通过回调取消推进、每帧矩形、无效参数以及模式切换。

若只编译并运行此套件，请使用 `ae_sprite_animator_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` 无需打开窗口即可检查十个用例：以 `Loop` 和 `Once` 模式播放、暂停时保留帧进度、忽略无效的时长或速度，并通过 `FrameRect` 计算活动帧的矩形。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/Core/SpriteAnimatorTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### 保存与持久化

二十三个用例检查 SaveManager，每个用例都在自己的临时目录中运行：

- **键**：没有文件或文件为空时的启动、修改时保留键，以及在多个键中删除。删除最后一个键和 `Clear` 在重新打开后依然生效。
- **写入**：`Flush` 立即写入，没有待保存的更改时不会触碰磁盘。旧格式的 `Save.json` 会逐字节原样写回。
- **故障**：损坏、被截断或不包含对象的 `Save.json` 会被保留而不被覆盖，异常关闭留下的临时文件永远不会被读取。如果无法写入临时文件或锁已被占用，之前的存档保持不变。不是 UTF-8 的文本会返回错误，而不会关闭程序。
- **存档槽**：与 `Save.json` 分开的带版本文档、旧版本和未来版本、损坏的存档槽、按存档槽加锁，以及不被接受的名称。最后一个用例检查：使用其他根文件夹时，所有内容都保存在该文件夹内。

有两个用例只在 Windows 上编译：一个是因文件只读或被其他程序打开而导致替换失败，另一个是 `Save.json` 存在但无法读取。两种情况下，之前的文件都会被保留。

若只编译并运行此套件，请使用 `ae_save_manager_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` 无需打开窗口即可检查这些用例，不会触碰你真实的 `Content/Save.json`。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/Core/SaveManagerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### 引擎配置

五个用例通过 `AE_CONFIG_CASE` 变量选择的夹具检查 `Config.json` 的加载：`valid` 场景覆盖包含两个游戏和 60 FPS 限制的完整文件；`minimal` 场景确认默认值，包括 120 FPS 和 24 px 光标；`invalid` 读取被截断的 JSON，诊断会指出损坏位置，启动时不抛出异常；`types` 为每个字段生成带名称和原因的诊断，并保留有效内容；`missing` 在没有 `Config.json` 时启动，诊断会给出路径，引擎使用默认值。五个用例中，生成的注册表（这里是替身 `ProjectRegistryStub.cpp`）添加的条目都排在菜单中 `Config.json` 条目之后。

若只编译并运行此套件，请使用 `ae_engine_config_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

五个用例均无需打开窗口。每个用例读取 `Tests/Fixtures/Config` 中自己文件夹里的 `Content/Config.json`，只有 `missing` 从该文件夹的根目录启动，那里没有 `Content/`。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/Core/EngineConfigTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### 资源缓存

四个用例使用在临时目录中准备的文件检查 ResourceManager：

- 缺失或损坏的纹理每次尝试都返回 `nullptr`，文件修复后即可加载。
- 同一名称始终返回同一指针，即使又加入了几十个纹理；已缓存的纹理不会再次读取磁盘。
- 字体遵循同样的约定，进入缓存后仍能继续生成字形。
- 声音原本就会重试失败的加载，现在作为回归测试继续覆盖。

若只编译并运行此套件，请使用 `ae_resource_manager_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

与其他套件不同，`core.resource_manager` 使用 OpenGL 创建纹理和字形。因此它带有 `integration` 和 `graphics` 标签，而不是 `headless`。若只运行不需要图形的 `headless` 测试，请按标签筛选：

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### 输入与边沿

十九个用例无需打开窗口即可检查 InputManager：

- **边沿：** `Pressed` 仍表示任何已绑定输入的当前电平；按住只触发一次边沿，松开触发输出边沿，跨两帧的按下与松开也会被观察到。同一帧内的多次按下只发出一次动作，绑定两个按键时，只要第一个仍被按住，第二个就不会重复边沿。
- **设备：** 鼠标和手柄与键盘一样，随事件生成边沿；按钮按住时断开手柄会释放动作，轴在双向越过阈值时生成边沿。
- **滚轮：** 帧内的滚轮滚动累加，纵向与横向分开处理，下一帧全部归零。
- **暂停：** 菜单打开或无焦点时一切呈中性，到达的输入不被保存；恢复后新的按下是边沿，而暂停期间的松开永远不会是。以相同值重复 `SetPaused` 不会清除任何内容。
- **绑定：** 绑定已按下的输入不会产生假边沿，未绑定的输入不激活任何动作，`Clear` 清除绑定、边沿和滚轮，让下一场景干净开始。边沿不会在场景未更新的帧中存活。
- **相对鼠标：** 移动量在帧内累加，下一帧归零，暂停期间为中性。默认构造函数无需窗口即可读取真实硬件。

若只编译并运行此套件，请使用 `ae_input_manager_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` 无需打开窗口即可检查十九个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/InputManagerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### 场景切换

四个用例检查 SceneManager 的名称验证：无注册表时接受任何名称，与之前一样，且帧内第一次切换获胜；有注册表时，未知名称会被拒绝，且不会阻止同一帧内的有效切换；名称区分大小写，`runner` 不是 `Runner`；在第一个场景之前重置不会安排空名称。

若只编译并运行此套件，请使用 `ae_scene_manager_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` 无需打开窗口即可检查四个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/SceneManagerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### 屏幕模式确认

八个用例检查带确认的显示模式切换：在期限前确认会保留新模式且无任何挂起；取消会恢复上一个模式，让期限到期也同样恢复，不过期限之前什么都不会发生。游戏暂停时只有真实时钟在走，因此期限照样到期。确认前的第二次请求保留最后确认的模式，无挂起时确认、取消或到期都不返回任何内容。模式保存在 `Save.json` 中：格式可以往返，已有存档中的格式可被读取，而其他格式的值不会被解释，引擎保持窗口模式。

若只编译并运行此套件，请使用 `ae_display_settings_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` 无需打开窗口即可检查八个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/DisplaySettingsTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### 视图适配

六个用例检查内容在窗口中的适配方式：无整数缩放时，任何尺寸下适配结果都与之前相同；整数缩放时，内容尺寸为设计尺寸的精确倍数，并从整数像素开始；设计在缩放 1 时也放不下则使用惯常的分数缩放，最小化的窗口返回默认视图而不会除以零。两种模式下拾取都有效——内容的四角和中心即设计坐标——非正方形设计遵循较短的轴。

若只编译并运行此套件，请使用 `ae_view_fit_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` 无需打开窗口即可检查六个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/ViewFitTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### 六边形网格

六个用例检查六边形网格工具：立方距离与自身相距为零、对称且等于期望值；邻居按历史顺序排列，彼此不同且相距一步；一次旋转把每个方向移到顺序中的下一个，六次旋转回到起点，负数旋转方向相反，到原点的距离不变。连续位置的旋转与格子旋转一致，格子按 `q` 再按 `r` 排序，这也是搜索的平局判定。

若只编译并运行此套件，请使用 `ae_hex_grid_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` 无需打开窗口即可检查六个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/HexGridTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### 加权搜索

十二个用例检查网格上带成本的搜索：两条路径的平局由历史顺序决定，两次执行结果相同；每个可达格子都有一条连续路径，其成本与记录一致；被阻挡的格子迫使绕行且路径绝不踩上它，而孤立的格子存在但不可达，因此无法到达的目标会被拒绝。半径为零只返回起点格子且成本为零；预算不足时，成本为 3 的目标在预算 2 时不可达、在 3 时可达；按单位计的成本让步兵在森林中变慢而骑兵不受影响，各自选择自己的路径。允许成本为零并结束搜索；负成本按阻挡处理，不会出现负距离；有洞的不规则地图被绕过且保持一致；巨大的成本不会使整数溢出，用不完整的数据重建也不会凭空造出路径。

若只编译并运行此套件，请使用 `ae_weighted_search_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` 无需打开窗口即可检查十二个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/WeightedSearchTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### 轴测投影

七个用例检查轴测投影：使用历史基底时结果与 Plaguefront 的公式一致；六个方向加缩放的往返以小于一个像素的误差恢复该点，六次旋转精确返回初始基底。逆变换与 Plaguefront 的一致——`q = x / 30`，`r = (y + 6h - 14q) / 28`——且依赖高度：假设不同的高度，同一像素会落在另一点。无法求逆的基底会以正确的原因被拒绝，而非常扁平但有效的基底会被接受，高度也可能不移动任何东西，例如俯视图。

若只编译并运行此套件，请使用 `ae_axonometric_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` 无需打开窗口即可检查七个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/Axonometric2DTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### 菜单网格

五个用例检查负责排布菜单按钮的 `LayoutButtons`：没有游戏时返回空网格，没有列，也不会除以零；一个游戏时占据居中的单列，在 800 × 800 的窗口中位于 (400, 432)；八个游戏时排成两列四行，第五个按钮（演示游戏菜单中的 Runner）位于 (213.3, 510.2)；九个游戏时增加第五行，最后一个按钮位于第一列；1 到 20 个游戏时，即使在 1280 × 720 的窗口中，所有数值都是有限的，按钮都在窗口内且位于页眉下方。每个按钮都留有至少 `CARD_PADDING` 的边距，位于卡片之内。

若只编译并运行此套件，请使用 `ae_menu_layout_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` 无需打开窗口即可检查这五个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/MenuLayoutTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### 项目注册表

两个用例使用替身代替生成的表，检查引擎与 `ae-project` 所生成注册表之间的桥接：同一名称注册两次会失败，错误信息会指出该名称，已注册的场景保持不变；按 `projectId` 查找目录是精确匹配并区分大小写，没有对应行时表示该项目没有目录。

若只编译并运行此套件，请使用 `ae_project_registry_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` 链接引擎库，无需打开窗口即可检查这两个用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/ProjectRegistryTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### 引擎边界

一个 CMake 脚本检查引擎不再包含游戏：如果 `Games/` 中有任何文件、`Content/` 中存放了引擎基础内容（配置、字体、主题、着色器、图标、背景、菜单音乐、截图音效和 README 图片）之外的东西，或 `Engine/` 的源文件包含了九个游戏之一的头文件，它就会失败。`Save.json`、截图和存档槽是用户的本地文件，因此会被忽略。

无需编译：检查通过 `cmake -P` 运行，因此按名称筛选即可。

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` 检查引擎的目录树。`engine.boundary.detects_failure` 在一个 `Games/` 中放有文件的夹具上运行同一脚本，并确认它会失败，以免检查给出虚假的通过结果。

[检查脚本](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Boundary/CheckEngineBoundary.cmake) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### 项目生成器

七组用例在不创建项目的情况下检查 `ae-project` 的各个部件：

- **哈希与文本：** 使用 FIPS 180-4 官方向量的 SHA-256，以及转义为 ASCII 字面量、编译后能还原原始字节的文本。还会识别可用作 CMake 目标的名称，例如 `demos`。
- **目录：** 已发布的目录提供 `minimal@1`，将战术类配置文件标记为计划中，且不再保留演示游戏的名称（目录仍可声明旧有场景）；即使没有场景使用，损坏的条目也会被检测出来。
- **解析：** 每项能力只出现一次，并排在其依赖之后；`--enable` 的顺序不影响结果；冲突、缺失或计划中的模块、计划中的配置文件以及未知版本都会被拒绝。
- **描述符 v1：** 保留的 ID、设备名、大小写变体以及与文件名不一致的 ID 都会被拒绝；UTF-8 文本、文件对、资源路径以及写在 `visible` 和 `title` 之间、取值 1 到 999 的整数 `menu.order` 同样会被校验，有效的描述符会以相同字节重新写出。
- **生成的注册表：** 公开和隐藏的场景、转义后的字面量、稳定的字节，以及按 `menu.order` 排列、其余按 ID 排在后面且不含隐藏项目的按钮。

若只编译并运行此套件，请使用 `ae_project_generator_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` 无需打开窗口即可检查这些用例，只链接工具核心 `ae_project_core`，从不链接引擎。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/GeneratorTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### 项目发布

九组用例在各自的临时目录中发布真实项目：

- **重复与保留：** 重复执行 `create` 不会改变任何内容，并保留作者的修改；自带 `CMakeLists.txt` 的根目录会保留该文件。
- **名称与顺序：** `--project` 为新根目录的 CMake 项目和可执行文件命名，`--order` 固定按钮位置；重复的位置在写入前即为冲突，手动编辑造成的重复由 `validate` 和 `registry` 检测，CMake、引擎或 Windows 保留的名称会被拒绝。
- **冲突：** 同一 ID 使用其他配置文件或其他选项，或被占用的路径上存在无关文件时，会返回附带说明的冲突，且不写入任何内容。
- **中断：** 在任一步骤后中断，重试后都只会留下一个完整的项目；在描述符写入之前，任何写到一半的 CPP 都不会进入构建，作者在此期间的修改也会保留。
- **并发：** 两位作者同时创建同一 ID 时，结果要么是一个完整项目，要么是附带说明的冲突；`add-part` 能检测并发写入者，被打断后也能恢复。
- **注册表：** `registry` 写出稳定的字节；`menu.visible` 为 `false` 时会隐藏项目按钮但保留其场景；会删除已撤回描述符的派生文件；并在发布无效集合之前失败。
- **角色目录：** 只要 `character-2d` 仍处于计划中，描述符中的引用就会被拒绝。

若只编译并运行此套件，请使用 `ae_project_publish_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` 无需打开窗口即可检查这些用例。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/PublishTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### ae-project 命令

一次完整流程把刚编译好的 `ae-project` 作为独立进程启动：`list --all`、`describe` 以及不写入任何内容、并显示 `--order` 和 `--project` 所定位置与项目的 `plan`；在第四步后被强行终止的 `create`，它留下发布记录但不持有锁；重试会以与未中断创建相同的字节完成恢复；随后是 `add-part`、`validate --all` 和 `registry`。它还检查退出码：发生冲突时返回 2 且文件保持不变；ID 与引擎冲突、使用计划中的配置文件或 `--order` 不是数字时返回 1。

若只编译并运行此套件，请使用 `ae_project_cli_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` 会启动进程，因此带有 `integration` 标签而不是 `headless`。中断由仅供测试使用的变量 `AE_PROJECT_FAIL_AFTER_STEP` 触发。要一次运行生成器的三个套件：

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/CliTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)
