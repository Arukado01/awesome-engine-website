---
title: Troubleshooting
description: Practical diagnostics for building, resources, controls, saving, and limitations of the audited revision.
order: 9
category: Reference
---

<span id="cmake-no-configura-el-proyecto" aria-hidden="true"></span>

## CMake cannot configure the project

Check that you are at the correct root and that `cmake --version` reports 3.28 or later. If you chose `-G Ninja`, verify that Ninja and the compiler are available in your terminal.

CMake uses FetchContent to download dependencies. A connection, proxy, or Git error may stop that phase before the engine is compiled. Keep the original message to distinguish a failed download from a C++ error.

If you need to change the generator or compiler, configure in a new directory; do not reuse a cache generated with different tools.

<span id="el-compilador-no-encuentra-funciones-de-c20" aria-hidden="true"></span>

## The compiler cannot find C++20 features

The project requests C++20 and uses standard library features such as `std::format`. Selecting the standard does not add features missing from an older compiler library. Check both the compiler version and its standard library.

The paths in `.vscode` belong to the author's computer. An invalid path in those settings does not mean you must install the tools in that same location.

<span id="el-ejecutable-no-encuentra-configjson-o-los-recursos" aria-hidden="true"></span>

## The executable cannot find Config.json or resources

Run from the root, next to `Content`:

```powershell
.\Build\AwesomeEngine.exe
```

Do not switch to the `Build` directory first. Configuration, shaders, textures, fonts, and sounds use relative paths. Also check that names exactly match the files in your copy. A project created with `ae-project` is the other way round: run it from its `Build` folder, where CMake copies the engine’s base resources and the project’s `Content/`. See [Create your own project](/en/docs/instalacion/#crear-un-proyecto-propio).

Without `Config.json`, or with invalid JSON, the engine still starts with default values and reports it in the log; for example, running it outside the root shows `Content/Config.json: cannot open the file; using default settings`. A key with another type or outside its range only loses its own value. Compare with the [reference file](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Content/Config.json) and preserve the expected types.

<span id="fallos-en-sistemas-sensibles-a-mayúsculas" aria-hidden="true"></span>

## Failures on case-sensitive systems

Until commit `b398853`, Git stored `Engine/Include/utils` in lower case while the includes wrote `Utils`, and the engine did not build on case-sensitive systems. Since that commit the folder is named `Utils` in Git as well.

Windows tolerates these differences in its usual configuration and other systems may reject them: check the case of any new paths you add. Apart from the `ae-rooms` room server, built and tested on Ubuntu 24.04 under WSL, the documentation does not establish Linux/macOS compatibility or present their builds as verified.

<span id="menu-o-la-tecla-m-detienen-la-aplicación" aria-hidden="true"></span>

<span id="menu-or-the-m-key-stops-the-application" aria-hidden="true"></span>

<span id="el-menú-no-muestra-un-juego" aria-hidden="true"></span>

## A game is missing from the menu

Since commit `88783ce`, the engine ships no games: without projects, the menu shows “Sin juegos disponibles”. A generated project’s button comes from its descriptor: check that it was not created with `--hidden` and review it with `ae-project validate --all`. If the game comes from `games` in `Content/Config.json`, check that `name`, `title` and `controls` are text: an entry with another type is skipped and the log says which one. Restart the engine after saving.

If the game appears but its button does nothing, `name` does not match the exact `SceneFactory` key; the log warns about it at startup.

<span id="el-juego-se-pausa-al-cambiar-de-ventana" aria-hidden="true"></span>

## The game pauses when switching windows

This is defined behavior: Engine responds to focus loss by pausing the scene. The loop stops rendering while unfocused and keeps the clock updated. If the overlay is still visible when you return, use Resume or Escape.

The game clock and linked cooldowns stop during a pause; the real clock keeps running. A standalone `Cooldown` uses real time.

<span id="no-aparecen-los-efectos-o-cambia-su-aspecto-al-redimensionar" aria-hidden="true"></span>

## Effects are missing or change appearance after resizing

The chain is configured only if `sf::Shader::isAvailable()` is true. When created, Bloom and Monitor are active; Glitch and inversion are not connected to the normal flow.

On resize, the engine adjusts the main textures and preserves the proportions of the game area. Bloom’s internal textures are sized from the design size when the effect is constructed.

<span id="un-mando-responde-de-forma-inesperada" aria-hidden="true"></span>

## A controller responds unexpectedly

With the `Auto` profile, button mapping distinguishes Microsoft's vendor ID and uses the PlayStation table for other controllers. If a controller does not fit, a scene can set the Xbox, PlayStation, or generic profile, which the engine saves in `Save.json`. Check `InputBindings.cpp` and the identification provided by SFML. There is no universal controller database or button remapping.

<span id="el-guardado-no-se-borra-al-llamar-clear" aria-hidden="true"></span>

<span id="calling-clear-does-not-delete-saved-data" aria-hidden="true"></span>

<span id="el-juego-no-guarda-los-cambios" aria-hidden="true"></span>

## The game does not save changes

Check the log and the status returned by `Flush()` or `LoadResult()`:

- **`InvalidData` or `IoError` at startup:** `Save.json` was damaged or could not be read. SaveManager keeps it as is and saves nothing to it; the log shows the file and the cause. With the application closed, repair the file or move it aside, then reopen the application.
- **`Busy`:** another writer holds `Save.json.lock`, for example another engine instance using the same folder. Close it and try again.
- **`IoError` while writing:** the temporary file could not be written or the file could not be replaced. On Windows this happens, for example, when `Save.json` is read-only or open in another program. The previous save stays intact and the change remains pending for the next `Flush()`.
- **`InvalidData` while writing:** some saved text is not valid UTF-8. Nothing is written and the previous file is preserved.

A `Save.json.tmp` left after an abrupt shutdown is never read; the next save replaces it. Before testing changes, keep a copy of `Content/Save.json`.

<span id="no-se-guarda-una-captura" aria-hidden="true"></span>

## A screenshot is not saved

F12 saves inside `Content/Screenshots`. Check write permissions and available space. ScreenshotManager logs whether it could save the image; the capture sound plays only when the save operation returns success.

<span id="comunicar-un-problema-reproducible" aria-hidden="true"></span>

## Report a reproducible issue

When opening an issue in the [repository](https://github.com/Arukado01/AwesomeEngine), include the commit used, operating system, compiler, command run, working directory, error message, and steps to reproduce. Mention whether your copy has local changes: this helps distinguish published code from work still in development.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Build configuration](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/CMakeLists.txt).
- [Engine behavior](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/Engine.cpp).
- [Config.json diagnostics](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/EngineConfig.cpp).
- [Actual scene registry](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [SaveManager persistence](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Managers/SaveManager.cpp).
