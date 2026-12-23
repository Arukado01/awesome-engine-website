---
title: 安装与编译
description: 准备 CMake 和 C++20 编译器，构建可执行文件，并从正确的目录启动。
order: 2
category: 入门
---

<span id="requisitos-del-proyecto" aria-hidden="true"></span>

## 项目要求

| 工具 | 已确认的要求 |
| --- | --- |
| C++ 编译器 | 支持 C++20 以及所用的标准库功能，包括 `std::format`。 |
| CMake | 3.28 或更高版本。 |
| Git | 用于克隆项目，以及通过 FetchContent 下载 SFML。 |
| Ninja | 如果采用本指南命令中的生成器，则需要安装。 |
| 网络连接 | 首次配置会下载依赖项。 |

`.vscode` 中的环境配置使用 Windows、MinGW GCC、Ninja 和 GDB。以下命令来自 `CMakeLists.txt` 和该配置，并不代表经过认证的构建兼容性矩阵。

<span id="obtener-el-código" aria-hidden="true"></span>

## 获取代码

在工具已加入 `PATH` 的终端中执行：

```sh
git clone https://github.com/Arukado01/AwesomeEngine.git
cd AwesomeEngine
```

要查看与本文档完全一致的代码，可以在新克隆的副本中切换到已审查的修订：

```sh
git checkout 5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52
```

最后一条命令会将工作副本切换到特定提交。如果准备开发改动，请在开始前创建自己的分支。文档中的源码链接也指向该修订，方便与后续更新比较。

<span id="configurar-y-compilar" aria-hidden="true"></span>

## 配置与编译

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug
cmake --build Build --parallel
```

自提交 `eab6f07` 起，CMake 将 `Engine/Source` 编译为静态库，同一次构建还会生成项目生成器 `ae-project`。自 `a706f69` 起，游戏不再位于引擎中：`AwesomeEngine` 是只含菜单的最小可执行文件。单独编译引擎时，`AE_BUILD_EDITOR` 处于开启状态，构建还会生成编辑器 `AwesomeEditor`；`-DAE_ENABLE_LAN=ON` 会加入网络功能和房间服务器 `ae-rooms`。依赖项通过 `FetchContent` 获取：

- SFML 3.1.0。
- nlohmann/json 3.12.0。
- spdlog 1.16.0。
- TGUI 1.13.0。
- magic_enum 0.9.8。
- Dear ImGui 1.91.9b（docking 分支）和 ImGui-SFML 3.0，仅在 `AE_BUILD_EDITOR` 时使用。

如需独立的 Release 构建：

```sh
cmake -S . -B BuildRelease -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build BuildRelease --parallel
```

项目也考虑了 MSVC 编译器选项，但上述步骤使用 Ninja 和当前环境中的编译器。不要在同一个构建目录中混用生成器或编译器。

<span id="ejecutar-las-pruebas-unitarias" aria-hidden="true"></span>

## 运行单元测试

请参阅[引擎测试指南](/zh/docs/pruebas/)查看命令和可用的测试套件。

<span id="ejecutar-en-windows" aria-hidden="true"></span>

## 在 Windows 上运行

让终端保持在**仓库根目录**，即 `Content` 所在的目录：

```powershell
.\Build\AwesomeEngine.exe
```

引擎启动后进入主菜单。自提交 `a706f69` 起，引擎不再自带游戏：没有项目时，菜单显示“Sin juegos disponibles”。当项目提供游戏时，点击鼠标左键或按手柄南键可启动光标下的游戏，点击鼠标右键或按西键可查看操作说明。

工作目录很重要。配置、着色器、字体及其他资源通过 `Content/Config.json` 等相对路径加载。从 `Build` 目录启动可能导致引擎找不到资源。

<span id="crear-un-proyecto-propio" aria-hidden="true"></span>

## 创建自己的项目

`ae-project` 自提交 `eab6f07` 起提供，它根据目录中的配置文件，在引擎之外的独立文件夹中创建项目。目录提供四个配置文件：`minimal@1` 是一个可操作的 2D 场景，可从菜单进入、暂停、重新开始并返回菜单；`level-2d@1` 将关卡作为 `Content/Scenes` 中的数据；`tactical-hex@1` 是带按成本寻路的六边形棋盘；`tactical-stealth@1` 是有两层高度和一名观察者的场景。在引擎根目录中，`list` 显示目录，`plan` 在不写入任何内容的情况下列出将要发布的文件，`create` 则发布这些文件：

```sh
./Build/ae-project list
./Build/ae-project plan --id IslaDemo --profile minimal@1 --root ../IslaDemo
./Build/ae-project create --id IslaDemo --profile minimal@1 --root ../IslaDemo
```

`create` 会发布 `CMakeLists.txt`、`Content/Config.json` 以及 `Games/Include` 和 `Games/Source` 中的场景文件，最后写入描述符 `Games/Projects/IslaDemo.json`，它标志着项目已完整。使用相同选项重复执行该命令不会改变任何内容，`create` 也绝不会覆盖你编辑过的文件。要修改项目，请编辑描述符，而不是重复执行 `create`。`add-part` 为项目添加一对 `.h`/`.cpp` 文件，`validate --all` 检查其描述符和文件。

`create` 的两个选项决定项目如何出现：`--order` 以 1 到 999 固定其按钮在菜单中的位置，没有位置的项目按 ID 排在后面；`--project` 在根目录尚无 `CMakeLists.txt` 时为 CMake 项目和可执行文件命名，不指定时使用 ID。九个演示游戏也是这样构建的：自 `a706f69` 起，它们组成 AwesomeDemos 项目。

基于你的引擎副本编译项目，并在其 `Build` 文件夹中运行。CMake 会把引擎 `Content/` 中的基础资源和项目的 `Content/` 复制到那里：

```sh
cd ../IslaDemo
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug "-DAE_ENGINE_DIR=../AwesomeEngine"
cmake --build Build --parallel
```

```powershell
cd Build
.\IslaDemo.exe
```

引擎菜单会显示该项目的按钮。在 PowerShell 中，请保留 `-DAE_ENGINE_DIR` 两侧的引号：没有引号时，该变量传给 CMake 时为空。若要在没有本地副本的情况下进行可复现的构建，请通过 `-DAE_ENGINE_GIT_REPOSITORY` 传入引擎的 URL，并通过 `-DAE_ENGINE_GIT_TAG` 传入固定的标签或提交；`main`、`master`、`develop` 和 `HEAD` 会随时间变化，因此会被拒绝。

要测试项目，可使用 `ae_add_project_test(<name> PROJECT <target> SOURCES <cpp>... [LABELS <label>...])`：它在不含 runner 的 `main` 的情况下，基于项目的场景和注册表编译测试，并将其注册到 CTest，使其从运行目录执行。

`ae-project` 的退出码：成功为 0，输入无效为 1，发生冲突为 2（不会改动你的文件），文件系统错误为 3。

<span id="trabajo-con-vs-code" aria-hidden="true"></span>

## 使用 VS Code

仓库包含构建任务以及使用 GDB 的调试配置。调试配置会启动编辑器 `Build/Editor/AwesomeEditor.exe`，并以该文件夹作为工作目录。

部分编辑器选项包含作者电脑上的绝对路径。请根据本机安装位置调整编译器和工具路径，不要将这些路径当成通用要求直接复制。

<span id="si-la-compilación-o-el-arranque-fallan" aria-hidden="true"></span>

## 编译或启动失败时

请参阅[故障排查](/zh/docs/problemas/)，其中分别说明工具、依赖下载、资源和代码已知限制方面的问题。本指南不提供安装程序或跨平台二进制文件。

<span id="fuentes" aria-hidden="true"></span>

## 源码参考

- [CMakeLists.txt](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/CMakeLists.txt)。
- [构建任务](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/.vscode/tasks.json)。
- [调试与工作目录](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/.vscode/launch.json)。
- [ae-project 命令](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tools/ProjectGenerator/Source/Cli.cpp)。
- [`ae_add_project` 函数](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/cmake/AwesomeEngineProject.cmake)。
- [项目的 CMake 模板](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tools/ProjectGenerator/Templates/scene-basic@1/CMakeLists.txt.in)。
- [无游戏时的菜单文本](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Include/Scene/Menu/MenuConfig.h)。
