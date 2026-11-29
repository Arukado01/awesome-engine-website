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

两个用例通过 `AE_CONFIG_CASE` 变量选择的夹具检查 `Config.json` 的加载：`valid` 场景覆盖包含两个游戏和 60 FPS 限制的完整文件；`minimal` 场景确认默认值，包括 120 FPS 和 24 px 光标。

若只编译并运行此套件，请使用 `ae_engine_config_tests` 目标并按名称筛选。

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

`core.engine_config.valid` 和 `core.engine_config.minimal` 用例无需打开窗口，各自从 `Tests/Fixtures/Config` 中的夹具运行。

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/d20cf006b765bbc7c9f09c2726d99e5f34746610/Tests/Core/EngineConfigTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/d20cf006b765bbc7c9f09c2726d99e5f34746610/Tests/CMakeLists.txt)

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

与其他套件不同，`core.resource_manager` 使用 OpenGL 创建纹理和字形。因此它带有 `integration` 和 `graphics` 标签，而不是 `headless`。若只运行不需要图形的测试，请按标签筛选：

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[测试源码](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [CTest 注册配置](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)
