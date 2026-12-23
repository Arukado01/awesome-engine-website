---
title: Installation and build
description: Set up CMake and a C++20 compiler, build the executable, and run it from the correct directory.
order: 2
category: Getting started
---

<span id="requisitos-del-proyecto" aria-hidden="true"></span>

## Project requirements

| Tool | Verified requirement |
| --- | --- |
| C++ compiler | Support for C++20 and the standard library features used, including `std::format`. |
| CMake | Version 3.28 or later. |
| Git | Required to clone the project and download SFML through FetchContent. |
| Ninja | Required if you choose the generator used in this guide's commands. |
| Internet connection | Initial configuration downloads dependencies. |

The environment configured in `.vscode` uses Windows, MinGW GCC, Ninja, and GDB. The following commands are derived from `CMakeLists.txt` and that configuration; they do not represent a certified build matrix.

<span id="obtener-el-código" aria-hidden="true"></span>

## Get the code

In a terminal with the tools available in `PATH`:

```sh
git clone https://github.com/Arukado01/AwesomeEngine.git
cd AwesomeEngine
```

To inspect exactly the code described in this documentation, you can select the audited revision in a fresh clone:

```sh
git checkout e0412a8fa0ba5af11b1050eeb030f7232996882c
```

This last command leaves the clone at a specific commit. If you intend to develop changes, create your own branch before working. The documentation also links every source to that revision so you can compare it with future updates.

<span id="configurar-y-compilar" aria-hidden="true"></span>

## Configure and build

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug
cmake --build Build --parallel
```

Since commit `2162083`, CMake builds `Engine/Source` as a static library, and the same build produces `ae-project`, the project generator. Since `88783ce`, the games are no longer in the engine: `AwesomeEngine` is a minimal executable with just the menu. When the engine is built on its own, `AE_BUILD_EDITOR` is on and the build also produces the editor, `AwesomeEditor`; `-DAE_ENABLE_LAN=ON` adds networking and the `ae-rooms` room server. Dependencies are fetched through `FetchContent`:

- SFML 3.1.0.
- nlohmann/json 3.12.0.
- spdlog 1.16.0.
- TGUI 1.13.0.
- magic_enum 0.9.8.
- Dear ImGui 1.91.9b, docking branch, and ImGui-SFML 3.0, only with `AE_BUILD_EDITOR`.

For a separate Release build:

```sh
cmake -S . -B BuildRelease -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build BuildRelease --parallel
```

The project also includes MSVC compiler options, but the steps above use Ninja and the compiler available in your environment. Do not mix generators or compilers in the same build directory.

<span id="ejecutar-las-pruebas-unitarias" aria-hidden="true"></span>

## Run the unit tests

See the [engine testing guide](/en/docs/pruebas/) for the commands and available suites.

<span id="ejecutar-en-windows" aria-hidden="true"></span>

## Run on Windows

Keep the terminal at the **repository root**, next to `Content`:

```powershell
.\Build\AwesomeEngine.exe
```

The engine starts in the main menu. Since commit `88783ce` it ships no games: without projects, the menu shows “Sin juegos disponibles”. When a project provides games, left-click or press the controller’s South button to launch the game under the cursor, and right-click or press West to see its controls.

The working directory matters. Configuration, shaders, the font, and other resources are loaded through relative paths such as `Content/Config.json`. Running from `Build` may prevent the engine from finding them.

<span id="crear-un-proyecto-propio" aria-hidden="true"></span>

## Create your own project

`ae-project` exists since commit `2162083` and creates a project in its own folder, outside the engine, from a catalog profile. The catalog has four profiles: `minimal@1`, a navigable 2D scene that opens from the menu, pauses, restarts, and returns to the menu; `level-2d@1`, with levels as data in `Content/Scenes`; `tactical-hex@1`, a hexagonal board with cost-based routes; and `tactical-stealth@1`, a two-level setting with an observer. From the engine root, `list` shows the catalog, `plan` shows the files it would publish without writing anything, and `create` publishes them:

```sh
./Build/ae-project list
./Build/ae-project plan --id IslaDemo --profile minimal@1 --root ../IslaDemo
./Build/ae-project create --id IslaDemo --profile minimal@1 --root ../IslaDemo
```

`create` publishes `CMakeLists.txt`, `Content/Config.json`, and the scene files in `Games/Include` and `Games/Source`; last comes the descriptor `Games/Projects/IslaDemo.json`, which marks the project as complete. Repeating the command with the same options changes nothing, and `create` never overwrites a file you have edited. To change the project, edit the descriptor instead of repeating `create`. `add-part` adds a `.h`/`.cpp` pair to the project, and `validate --all` checks its descriptors and files.

Two `create` options decide how the project appears: `--order` fixes the position of its button in the menu, from 1 to 999, and projects without a position go after them, by ID; `--project` names the CMake project and the executable when the root has no `CMakeLists.txt` yet, and without it the ID is used. The nine demos are built this way too: since `88783ce` they form the AwesomeDemos project.

Build the project against your engine copy and run it from its `Build` folder, where CMake copies the engine’s base resources from `Content/` and the project’s `Content/`:

```sh
cd ../IslaDemo
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug "-DAE_ENGINE_DIR=../AwesomeEngine"
cmake --build Build --parallel
```

```powershell
cd Build
.\IslaDemo.exe
```

The engine menu shows the project’s button. In PowerShell, keep the quotes around `-DAE_ENGINE_DIR`: without them, the variable reaches CMake empty. For a reproducible build without a local copy, pass `-DAE_ENGINE_GIT_REPOSITORY` with the engine URL and `-DAE_ENGINE_GIT_TAG` with a fixed tag or commit; `main`, `master`, `develop`, and `HEAD` are rejected because they move.

To test the project, `ae_add_project_test(<name> PROJECT <target> SOURCES <cpp>... [LABELS <label>...])` builds a test against its scenes and registry, without the runner’s `main`, and registers it in CTest so that it runs from its run directory.

`ae-project` exits with 0 on success, 1 for invalid input, 2 for a conflict, leaving your files untouched, and 3 for a file system error.

<span id="trabajo-con-vs-code" aria-hidden="true"></span>

## Work with VS Code

The repository contains build tasks and a GDB debugging configuration. The debugging configuration launches the editor, `Build/Editor/AwesomeEditor.exe`, with that same folder as its working directory.

Some editor settings contain absolute paths from the author's computer. Adjust compiler and tool paths to your installation; do not copy them as universal requirements.

<span id="si-la-compilación-o-el-arranque-fallan" aria-hidden="true"></span>

## If building or startup fails

See [Troubleshooting](/en/docs/problemas/), which separates tool, dependency download, resource, and known code limitations. No installer or cross-platform binary is published as part of this guide.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [CMakeLists.txt](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/CMakeLists.txt).
- [Build tasks](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/.vscode/tasks.json).
- [Debugging and working directory](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/.vscode/launch.json).
- [ae-project commands](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tools/ProjectGenerator/Source/Cli.cpp).
- [The `ae_add_project` function](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/cmake/AwesomeEngineProject.cmake).
- [Project CMake template](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tools/ProjectGenerator/Templates/scene-basic@1/CMakeLists.txt.in).
- [Empty menu text](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Include/Scene/Menu/MenuConfig.h).
