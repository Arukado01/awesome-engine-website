---
title: Engine tests
description: How to run the engine tests with CMake and CTest and check what each suite covers.
order: 10
category: Testing
---

<span id="compilar-y-ejecutar-las-pruebas" aria-hidden="true"></span>

## Build and run the tests

From the repository root, configure CMake with testing enabled, build, and run CTest.

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON
cmake --build Build --parallel
ctest --test-dir Build --output-on-failure --no-tests=error
```

The editor and CharacterLab suites exist with `AE_BUILD_EDITOR`, which is on when the engine is the top-level project. The network suites exist only with the optional network:

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON -DAE_ENABLE_LAN=ON
```

With it, on Windows, CTest registers 137 tests. Some suites only build on Windows, and their section says so. The network suites listen and send only on `127.0.0.1`; only the optional samples go out to the internet, and only with `AE_TEST_NETWORK=1`.

<span id="suites-disponibles" aria-hidden="true"></span>

## Available suites

<span id="colisiones-2d" aria-hidden="true"></span>

### 2D collisions

Six cases cover intersection, separate boxes, initial overlap, impact during motion, a sweep with no impact, and corner contact.

To build and run just this suite, use the `ae_collision_tests` target and filter by name.

```sh
cmake --build Build --target ae_collision_tests --parallel
ctest --test-dir Build -R '^core[.]collision(\.|$)' --output-on-failure --no-tests=error
```

To run only the main test (without the negative test), use `-R '^core[.]collision$'`.

`core.collision` checks the six cases without opening a window. `core.collision.detects_failure` uses `AE_TEST_FORCE_FAIL` to trigger a failure and verifies that the executable exits with a nonzero code.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/CollisionTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### Sprite animation

Ten cases cover the initial state, frame advancement, a full loop, the `Once` mode finishing, pausing and resuming, resetting, cancelling the advance from a callback, the rectangle of each frame, invalid parameters, and changing the mode.

To build and run just this suite, use the `ae_sprite_animator_tests` target and filter by name.

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` checks the ten cases without opening a window: it plays in `Loop` and `Once` modes, keeps the frame fraction while paused, ignores invalid durations or speeds, and computes the active frame rectangle with `FrameRect`.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SpriteAnimatorTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### Save and persistence

Twenty-five cases check SaveManager, each in its own temporary directory:

- **Keys:** starting with no file or with an empty file, keys kept when modifying, and deleting one key among several. Deleting the last key and `Clear` persist after reopening.
- **Writing:** `Flush` writes immediately and does not touch the disk when there are no pending changes. A `Save.json` in the previous format is written back identically, byte for byte.
- **Failures:** a damaged or truncated `Save.json`, or one that does not hold an object, is kept without being overwritten, and the temporary file left by an abrupt shutdown is never read. If the temporary file cannot be written or the lock is taken, the previous save stays intact. Text that is not UTF-8 returns an error without closing the program.
- **Slots:** versioned documents separate from `Save.json`, old and future versions, damaged slots, per-slot locking, and rejected names. With another root folder, everything is saved inside it.
- **Queries:** tools read the keys in memory, what is pending to be written, and the slots without touching the disk.

Three cases are only built on Windows: a replacement that fails because the file is read-only or open in another program, a `Save.json` that another program opens for just an instant, like an antivirus scanning what was just written, and a `Save.json` that exists but cannot be read. If the replacement fails or the file cannot be read, the previous one is kept; if another program opens it for an instant, saving waits until it lets go.

To build and run just this suite, use the `ae_save_manager_tests` target and filter by name.

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` checks the cases without opening a window and never touches your real `Content/Save.json`.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SaveManagerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### Engine configuration

Five cases check how `Config.json` loads, using fixtures selected with the `AE_CONFIG_CASE` variable: the `valid` scenario covers a complete file with two games and a 60 FPS limit; the `minimal` scenario confirms the defaults, including 120 FPS and a 24 px cursor; `invalid` reads truncated JSON: the diagnostic points to where it breaks and startup does not throw; `types` produces one diagnostic per field with its name and cause, and keeps what is valid; and `missing` starts without `Config.json`: a diagnostic gives the path and the engine uses the defaults. In all five, the entry provided by the generated registry —here a stand-in, `ProjectRegistryStub.cpp`— stays in the menu after those from `Config.json`.

The `valid` scenario also checks the first scene and the minimum window size the project declares, both optional and diagnosed when misspelled; the title, which is decoded as UTF-8; and that `EngineConfig::Parse`, which a tool would use, reads the same file just as the engine does without touching `gConfig`.

To build and run just this suite, use the `ae_engine_config_tests` target and filter by name.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

The five cases run without opening a window. Each one reads the `Content/Config.json` of its folder in `Tests/Fixtures/Config`, except `missing`, which starts from the root of that folder, where there is no `Content/`.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/EngineConfigTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="carpeta-de-arranque" aria-hidden="true"></span>

### Startup folder

Two suites check where an executable places itself at startup. `core.launch_folder` knows the path of its own executable and, launched from another folder, only moves into its own when what it asks for sits next to it; an empty name or an absolute path does not count, and moving in again changes nothing. `core.runner_start.own` and `core.runner_start.bare` link the runner startup as a game does and are launched from a folder with another `Content/`: the one with its `Content/` next to it moves into its folder and reads its own `Config.json`; the one without it, like the engine’s minimal executable, stays in the folder it was launched from and reads that one’s.

To build and run just these suites, use the `ae_launch_folder_tests`, `ae_runner_start_own_tests` and `ae_runner_start_bare_tests` targets and filter by name.

```sh
cmake --build Build --target ae_launch_folder_tests ae_runner_start_own_tests ae_runner_start_bare_tests --parallel
ctest --test-dir Build -R '^core[.](launch_folder|runner_start)' --output-on-failure --no-tests=error
```

All three tests are `headless`: they open no window.

[LaunchFolderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/LaunchFolderTests.cpp) · [RunnerStartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/RunnerStartTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### Resource cache

Six cases check ResourceManager with files prepared in a temporary directory:

- A texture that is missing or damaged returns `nullptr` on every attempt and loads as soon as the file is repaired.
- The same name always yields the same pointer, even after dozens more textures come in, and a cached texture never reads the disk again.
- Fonts follow the same contract and keep generating glyphs after entering the cache.
- Sounds, which already retried failed loads, are covered as a regression.
- Tools see only what entered the cache, sorted, and querying it loads nothing.
- The engine cursor uses its own texture when the folder has one and, otherwise, the icon; a project’s window icon does not change the cursor.

To build and run just this suite, use the `ae_resource_manager_tests` target and filter by name.

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

`core.resource_manager` creates textures and glyphs with OpenGL. That is why it carries the `integration` and `graphics` labels instead of `headless`, like the other suites that need graphics. To run only the `headless` tests, which do not need graphics, filter by label:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/ResourceManagerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### Input and edges

Thirty cases check InputManager without opening a window:

- **Edges:** `Pressed` still means the current level of any of the bound controls; holding fires a single edge, releasing fires the release edge, and a press and release between two frames is also observed. Several presses in the same frame emit the action once, and with two keys bound the second does not repeat the edge while the first is still held.
- **Devices:** mouse and controller produce edges from their events, just like the keyboard; disconnecting the controller with the button held releases the action, and axes produce edges when crossing the threshold in both directions.
- **Wheel:** the frame’s turns add up, vertical and horizontal stay separate, and everything returns to zero on the next frame.
- **Pause:** with the menu open or without focus everything reads as neutral and incoming input is not stored; on return, a new press is an edge, and releasing during the pause never is. Calling `SetPaused` again with the same value clears nothing.
- **Bindings:** binding a control that is already held does not produce a false edge, an unbound control triggers no action, and `Clear` removes bindings, edges, and wheel so the next scene starts clean. An edge does not survive a frame in which the scene is not updated.
- **Relative mouse:** movement adds up during the frame, returns to zero on the next one, and is neutral while paused. The default constructor reads the real hardware without needing a window.
- **Controller:** preferences are clamped to their range and round-trip through `Save.json`, where a misspelled field invalidates the value. The `Auto` profile chooses by manufacturer and the one the player sets applies to any controller. Where the profile has no button for L2 and R2, they are read from their axis, and triggers the system reports separately, as XInput does with an Xbox controller, can be pressed together even though they cancel out on Z.
- **Prompts and sticks:** the last command’s device is known, to show keyboard or controller prompts, and so is the controller in use. Menu direction gives a pulse when the stick tilts, another after the initial delay, and then one per interval; the cursor stick rests inside the dead zone, and an axis of a given controller goes from -1 to 1 with the player’s dead zone and stays neutral while paused.
- **Queries:** tools read each bound control, sorted by action, and the neutral state.

To build and run just this suite, use the `ae_input_manager_tests` target and filter by name.

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` checks the thirty cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/InputManagerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### Scene switching

Six cases check SceneManager. Four validate names: without a registry any name is accepted, as before, and the frame’s first change wins; with a registry, an unknown name is rejected without blocking a valid change in the same frame; names are case-sensitive, so `runner` is not `Runner`; and restarting before the first scene does not schedule an empty name. The other two check that, by default, pause and close belong to the engine —the scene requests its own and the engine takes them back on a scene change— and that quitting is requested and stays pending until the engine handles it, without changing the scene.

To build and run just this suite, use the `ae_scene_manager_tests` target and filter by name.

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` checks the six cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SceneManagerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### Display mode confirmation

Seventeen cases check a display mode change with confirmation and what gets saved from it: confirming before the deadline keeps the new mode and leaves nothing pending; cancelling restores the previous mode, and letting the deadline expire also reverts it, although nothing happens before the deadline. With the game paused only the real clock advances, so the deadline still expires. A second request before confirming keeps the last confirmed mode, and with nothing pending, confirming, cancelling, or expiring returns nothing. The mode is saved in `Save.json`: the format round-trips and the one already present in existing saves is read, while a value in another format is not interpreted and the engine stays windowed.

Each mode keeps its size, a misspelled size invalidates the whole value, and older saves do not change; borderless is saved only when it is borderless. The window sizes offered are the usual ones that fit on the desktop, plus the design size and the desktop size, without repeats and from smallest to largest; the fullscreen resolutions are the system’s that reach the minimum, plus the desktop’s, and a requested mode is adjusted to what the window allows. The pacing is saved too —vertical sync always and the FPS limit only if one was chosen—: one in another format is not applied and the project’s is used at startup, and with vertical sync no limit is set.

To build and run just this suite, use the `ae_display_settings_tests` target and filter by name.

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` checks the seventeen cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/DisplaySettingsTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### View fitting

Eleven cases check how content fits in the window: without integer scaling the fit is identical to before at any size; with integer scaling the content measures an exact multiple of the design and starts on a whole pixel; if the design does not fit even at scale 1, the usual fractional fit is used, and a minimized window returns the default view without dividing by zero. Picking works in both modes —the corners and center of the content are the design coordinates— and a non-square design respects the shorter axis.

With the extended design the whole window is content: the side that fits measures what the design does and the other one grows, and with integer scaling each design unit covers a whole number of pixels. Extending is opt-in: by default the fit is the usual one, with bars, and a window with no area does not divide by zero when extending either. The engine interface keeps its bars unless the scene extends its design and its interface too; then it uses the same view as the scene.

To build and run just this suite, use the `ae_view_fit_tests` target and filter by name.

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` checks the eleven cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Graphics/ViewFitTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="ventana-y-modos-de-pantalla" aria-hidden="true"></span>

### Window and display modes

Ten cases check WindowManager: what a scene asks of the window and what the engine tells it, with the engine simulated by the test. Until the engine says anything, the manager accepts no requests, as happens with a host’s window. What the engine applies is visible, and the revision only changes when something changes. Fullscreen is requested with the whole mode and each mode keeps its size; maximizing belongs to the window, and setting a size returns it to a normal window. Two requests in the same frame add up, a trial change is seen and answered by the scene, borderless is a window shape that is not maximized, and vertical sync and the FPS limit are requested separately from the mode.

To build and run just this suite, use the `ae_window_manager_tests` target and filter by name.

```sh
cmake --build Build --target ae_window_manager_tests --parallel
ctest --test-dir Build -R '^core[.]window_manager(\.|$)' --output-on-failure --no-tests=error
```

`core.window_manager` checks the ten cases without opening a window. `core.window_manager.detects_failure` uses `AE_TEST_FORCE_FAIL` to trigger a failure and verifies that the executable exits with a nonzero code.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/WindowManagerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="superficie-de-presentación" aria-hidden="true"></span>

### Presentation surface

Five cases check how the game is presented on a surface that is not the whole window, such as a host’s panel, using a fake target of which SFML only uses the size. On each surface the fit stays centered and undistorted, and a design point round-trips with at most one pixel of error. A surface covering the whole window keeps the usual fit, a minimized window neither changes the view nor divides by zero, and a surface with no area leaves a finite, empty viewport. The extended interface fills the surface, also in a host’s panel, and maps each point to the scene’s pixel, like the engine cursor.

To build and run just this suite, use the `ae_presentation_surface_tests` target and filter by name.

```sh
cmake --build Build --target ae_presentation_surface_tests --parallel
ctest --test-dir Build -R '^graphics[.]presentation_surface$' --output-on-failure --no-tests=error
```

`graphics.presentation_surface` checks the five cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Graphics/PresentationSurfaceTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="anfitrión-y-atajos-del-motor" aria-hidden="true"></span>

### Engine host and shortcuts

Two pure-logic suites check what the engine lets its host and the scene decide:

- `core.engine_host`, eighteen cases: the default host is the standalone game, with its own window, menu, and engine cursor, and each seam another host redefines is queried through the base. The default pause stops scene and input together; without pausing the clock when unfocused, the scene keeps going and only input stays neutral. Paused playback advances one `Update` per requested step, with a frame’s delta at the FPS limit, and stopping discards the steps. Mouse and touch events move to the texture’s origin, and the repeat filter lets through each key’s first press and its character, but not the repeats.
- `core.engine_shortcuts`, six cases: by default the shortcuts are the usual ones. A scene that handles its own pause receives Esc, R, M, Start, and Select without the engine doing anything with them, except with an unconfirmed display change, whose prompt takes over. Closing the window closes the engine unless the scene asks to decide that itself, and a scene that asks the display-change question itself receives Enter, Esc, and Start.

To build and run just these suites, use the `ae_engine_host_tests` and `ae_engine_shortcuts_tests` targets and filter by name.

```sh
cmake --build Build --target ae_engine_host_tests ae_engine_shortcuts_tests --parallel
ctest --test-dir Build -R '^core[.]engine_(host|shortcuts)$' --output-on-failure --no-tests=error
```

Both are `headless`: they open no window and do not start the engine.

[EngineHostTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/EngineHostTests.cpp) · [EngineShortcutsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/EngineShortcutsTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### Hexagonal grid

Six cases check the hexagonal grid utilities: the cube distance is zero with itself, symmetric, and matches the expected value; neighbors follow the historical order, all distinct and one step apart; one rotation takes each direction to the next in the order, six rotations return to the start, negative ones go backwards, and the distance to the origin does not change. Rotating continuous positions matches rotating cells, and cells sort by `q` and then by `r`, the tie-break of the searches.

To build and run just this suite, use the `ae_hex_grid_tests` target and filter by name.

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` checks the six cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Navigation/HexGridTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### Weighted search

Twelve cases check the cost-based search over the grid: a tie between two routes is won by the historical order and two runs give the same result; every reachable cell has a continuous route whose cost matches the registered one; a blocked cell forces a detour and the route never steps on it, and an isolated cell exists but is not reached, so an unreachable destination is rejected. Radius zero returns only the start cell with cost zero; an insufficient budget leaves a destination at cost 3 out with 2 and in with 3; per-unit costs slow the infantry in the forest but not the rider, and each picks its route. A zero cost is allowed and ends the search; a negative cost is treated as a block and no negative distances appear; an irregular map with holes is detoured without losing coherence; a huge cost does not overflow the integer, and reconstructing with incomplete data invents no routes.

To build and run just this suite, use the `ae_weighted_search_tests` target and filter by name.

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` checks the twelve cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Navigation/WeightedSearchTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### Axonometric projection

Seven cases check the axonometric projection: with the historical basis the result matches the Plaguefront formula; the round trip across the six orientations and with zoom recovers the point with an error under one pixel, and six rotations return exactly the initial basis. The inverse matches the Plaguefront one —`q = x / 30`, `r = (y + 6h - 14q) / 28`— and depends on the height: the same pixel falls on a different point if another height is assumed. Bases that cannot be inverted are rejected with the right cause, and a very flattened but valid basis is accepted, with heights that may move nothing, like the top-down view.

To build and run just this suite, use the `ae_axonometric_tests` target and filter by name.

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` checks the seven cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Graphics/Axonometric2DTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### Menu grid

Five cases check `LayoutButtons`, which lays out the menu buttons: with no games it returns an empty grid, with no columns and no division by zero; one game takes a single centered column, at (400, 432) in the 800 × 800 window; eight games form two columns and four rows, with the fifth button —Runner in the demos menu— at (213.3, 510.2); nine add a fifth row with the last button in the first column; and from 1 to 20 games, also in a 1280 × 720 window, everything is finite, fits in the window and stays below the header. Every button stays inside the card with at least `CARD_PADDING` of margin.

To build and run just this suite, use the `ae_menu_layout_tests` target and filter by name.

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` checks the five cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/MenuLayoutTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### Project registry

Two cases check the bridge between the engine and the registry that `ae-project` generates, with a double instead of the generated table: registering the same name twice fails with an error that names it and keeps the scene already registered; and the catalog lookup by `projectId` is exact, case-sensitive and, with no row, reports that the project has no catalog.

To build and run just this suite, use the `ae_project_registry_tests` target and filter by name.

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` links the engine library and checks the two cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/ProjectRegistryTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="consultas-de-los-gestores" aria-hidden="true"></span>

### Manager queries

Four cases check the read-only queries the editor panels make to the managers, without changing anything: the pause is read from the game clock; the live audio groups and their sources match what the sources themselves see, and a closed group stops counting; each live animator reports its group, clip, frame, speed, and pause; and live particles never exceed the quota that is read.

To build and run just this suite, use the `ae_manager_queries_tests` target and filter by name.

```sh
cmake --build Build --target ae_manager_queries_tests --parallel
ctest --test-dir Build -R '^core[.]manager_queries(\.|$)' --output-on-failure --no-tests=error
```

`core.manager_queries` creates sound sources and opens the audio device, so it carries the `integration` label. `core.manager_queries.detects_failure` uses `AE_TEST_FORCE_FAIL` to trigger a failure and verifies that the executable reports it.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/ManagerQueriesTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="el-motor-en-marcha" aria-hidden="true"></span>

### The running engine

Three suites start a real `Engine` in a child window of another window that is never shown, so nothing appears and focus is never stolen:

- `core.scene_service`, six cases: the engine calls `OnService` on every iteration even without focus, with the pause open, and with playback paused or stopped, and `GetRealDeltaTime` gives real seconds, capped at 1.
- `core.interface_dialogs`: with `RenderPolicy::extendInterface`, the TGUI interface takes the scene’s extended design and the pause and display prompt are centered on it, both wide (21:9) and tall (5:4); without extending it, nothing changes.
- `core.scene_cycles`: entering a scene from the menu, restarting it, losing focus, opening the pause, and returning to the menu, twenty times, without growth in widgets, sounds, textures, memory, or what the process holds from the system.

To build and run just these suites, use the `ae_scene_service_tests`, `ae_interface_dialogs_tests` and `ae_scene_cycles_tests` targets and filter by name.

```sh
cmake --build Build --target ae_scene_service_tests ae_interface_dialogs_tests ae_scene_cycles_tests --parallel
ctest --test-dir Build -R '^core[.](scene_service|interface_dialogs|scene_cycles)' --output-on-failure --no-tests=error
```

They exist only on Windows, carry the `integration` label, and run one at a time (`RUN_SERIAL`). The `detects_failure` variants of the dialogs and cycles suites force a failure; the cycles one leaves widgets, sounds, textures, and memory behind on each round and only fails if the measurement sees it.

[SceneServiceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SceneServiceTests.cpp) · [InterfaceDialogsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/InterfaceDialogsTests.cpp) · [SceneCyclesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SceneCyclesTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="niveles-como-documentos" aria-hidden="true"></span>

### Levels as documents

Three suites cover the levels the engine stores as documents:

- `core.scene_document`: the v1 scene document, without a window or SFML. Loading the example, writing it, and reading it back gives its same bytes, which do not depend on key order, whitespace, or number formatting; every invalid document is rejected with file, field, and cause without replacing the loaded one; a future version is neither interpreted nor rewritten, and migrations work on a copy.
- `core.document_world`: the running level, without a window or resources. Behaviors update in document order, animation advances once per step, and each trigger crossing yields one enter and one exit; additions, removals, prefabs, and level changes requested midway are applied at the end and in order, and twenty loads leave the animation manager as it was.
- `core.document_scene`: the document scene with a window, textures, and audio, as a game has. It draws by layers with its camera, pauses, resumes, restarts, and returns to the menu twenty times without the counters changing, plays the goal’s sound when crossed, leaves the error screen with a way back to the menu on an unknown behavior or a missing resource, and loads the initial level of the `scene-doc@1` template.

To build and run just these suites, use the `ae_scene_document_tests`, `ae_document_world_tests` and `ae_document_scene_tests` targets and filter by name.

```sh
cmake --build Build --target ae_scene_document_tests ae_document_world_tests ae_document_scene_tests --parallel
ctest --test-dir Build -R '^core[.](scene_document|document_world|document_scene)' --output-on-failure --no-tests=error
```

The first two are `headless` and have their `detects_failure` variant. `core.document_scene` carries the `integration`, `graphics`, and `audio` labels, runs alone (`RUN_SERIAL`), and works on a copy of the base `Content/`, without `Save.json`.

[SceneDocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SceneDocumentTests.cpp) · [DocumentWorldTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/DocumentWorldTests.cpp) · [DocumentSceneTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/DocumentSceneTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="apariencia-de-personajes" aria-hidden="true"></span>

### Character appearance

Two suites check the logical core of the Character System, without a window, SFML, or renderer:

- `characters.appearance`: the workshop example’s catalog loads and is consistent, and each error —a part the catalog lacks, a required slot with no fallback, an impossible exclusion, an unknown field— is diagnosed with file and field. The appearance is written with its five fields and comes back with the same bytes, one from another catalog or version is diagnosed, and each rejection names its slot and rule without changing the input appearance. A fake adapter translates the IDs into “3D models” to show that the core does not depend on the art.
- `characters.representation`, three cases with an executable that links only JSON: the appearance is reopened from disk by its IDs, with nothing from any representation; the simulated pose receives selection, action, and tick separately without changing the actor’s identity, inventory, or equipment; and a compatible revision that relocates the atlas regions only changes the version when migrating.

To build and run just these suites, use the `ae_characters_appearance_tests` and `ae_characters_representation_tests` targets and filter by name.

```sh
cmake --build Build --target ae_characters_appearance_tests ae_characters_representation_tests --parallel
ctest --test-dir Build -R '^characters[.](appearance|representation)' --output-on-failure --no-tests=error
```

Both are `headless`. `characters.representation.detects_failure` uses `AE_TEST_FORCE_FAIL` to force a failure.

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/AppearanceTests.cpp) · [RepresentationTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/RepresentationTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="catálogo-de-personajes" aria-hidden="true"></span>

### Character catalog

Two suites open 2D character catalogs:

- `characters.catalog`, without a window: two games with the same local IDs and a shared package. Each game resolves its own part with its `Content/`, without seeing the other’s files, and the package both import yields the same part. Missing views come from mirroring; parts without art, disallowed imports or imports of another game’s catalog, import cycles, references to another game’s resources, and a page whose hash or size does not match are rejected, and the active catalog stays intact during failed attempts.
- `characters.consumer`: links the whole engine as a game does and opens its catalog through the generated registry’s table. A project without a catalog has no row and runs anyway; the appearance the tool saved is validated against the catalog and applied, and the scene plays the action without CharacterLab in the load path.

To build and run just these suites, use the `ae_characters_catalog_tests` and `ae_characters_consumer_tests` targets and filter by name.

```sh
cmake --build Build --target ae_characters_catalog_tests ae_characters_consumer_tests --parallel
ctest --test-dir Build -R '^characters[.](catalog|consumer)$' --output-on-failure --no-tests=error
```

`characters.catalog` is `headless`; `characters.consumer` carries the `graphics` and `generator` labels.

[CatalogTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/CatalogTests.cpp) · [ConsumerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/ConsumerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="compositor-pistas-y-rigs-de-personajes" aria-hidden="true"></span>

### Character compositor, tracks, and rigs

Five suites check how a 2D character is composed and moves:

- `characters.sprite`: the compositor and the clock, without drawing. The view selector quantizes the heading into four or eight sectors with hysteresis, the visual scale is applied only once, each actor has its own clock, and several updates adding up to the same time give the same frame and the same markers. Equipping or turning midway through an action keeps the frame, and W comes from mirroring E.
- `characters.render`: really draws into a render texture, without a window: the lantern, multiplicative tinting, transparency, mirroring, scale 2 from the feet, and a revision that relocates the atlas regions and draws the same, pixel for pixel.
- `characters.tracks`: legs and torso with different actions, joined at the pelvis. Each track has its own clock and pause, the torso follows the pelvis in every view and frame, and the leg action decides a posture’s order.
- `characters.rigs`: each joint’s range per view, so a backward knee is not published; the joints between parts; and rig templates, whose derived rigs are edited without touching them.
- `characters.motion`: each bone’s length per view, the footholds and advance of each action, so the planted foot does not slide; the silhouette; clip templates with their derived clips; and the projection of a part’s art.

To build and run just these suites, use the `ae_characters_sprite_tests`, `ae_characters_render_tests`, `ae_characters_tracks_tests`, `ae_characters_rigs_tests` and `ae_characters_motion_tests` targets and filter by name.

```sh
cmake --build Build --target ae_characters_sprite_tests ae_characters_render_tests ae_characters_tracks_tests ae_characters_rigs_tests ae_characters_motion_tests --parallel
ctest --test-dir Build -R '^characters[.](sprite|render|tracks|rigs|motion)$' --output-on-failure --no-tests=error
```

All are `headless` except `characters.render`, which draws with OpenGL and carries the `graphics` label.

[SpriteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/SpriteTests.cpp) · [RenderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/RenderTests.cpp) · [TrackTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/TrackTests.cpp) · [RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/RigTests.cpp) · [MotionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/MotionTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### Engine boundary

A CMake script checks that the engine does not contain games again: it fails if there is any file in `Games/`, if `Content/` holds anything outside the engine base —configuration, font, theme, shaders, icon, background, menu music, screenshot sound, and README images— or if a source in `Engine/` includes the header of one of the nine games. `Save.json`, screenshots, and slots are ignored because they are the user’s local files.

It also watches the tools’ dependencies: it fails if an engine source includes the editor, Dear ImGui, or CharacterLab, if `ae-project` includes CharacterLab, if there are CharacterLab files outside `Tools/CharacterLab/` and its tests, or if the Character System includes a game, CharacterLab, or the generator, or its logical core includes SFML.

There is nothing to build: the check runs with `cmake -P`, so the name filter is enough.

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` checks the engine tree. `engine.boundary.detects_failure` runs the same script on a fixture with a file in `Games/` and checks that it fails, so the check cannot give a false pass. Four more negative tests give it a fixture with a single leak —an editor header, a CharacterLab header, a CharacterLab file among the editor sources, and a Character System that includes the generator or SFML— and require that cause’s message.

[Check script](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Boundary/CheckEngineBoundary.cmake) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### Project generator

Seven groups of cases check the pieces of `ae-project` without creating projects:

- **Hashes and text:** SHA-256 with the official FIPS 180-4 vectors, and text escaped as ASCII literals that, once compiled, reproduce the original bytes. Names that work as CMake targets, such as `demos`, are also recognized.
- **Catalog:** the published one offers `minimal@1`, `level-2d@1`, `tactical-hex@1`, and `tactical-stealth@1`, with their samples filled in without leftover markers, and has nothing planned anymore: `character-2d`, the scene document, and the network are available with their integration. It no longer reserves the demo names, although a catalog can still declare legacy scenes, and a broken entry is detected even if no scene uses it.
- **Resolution:** each capability appears once and after its dependencies, the order of `--enable` does not change the result, and conflicts, missing or planned modules, planned profiles, and unknown versions are rejected. Disabling what the closure requires shows the chain, and a profile requirement cannot be turned off. A module that needs a build option, such as the network with `AE_ENABLE_LAN`, comes in with it on; with `enableWhen` it is skipped without error when it is off and, requested unconditionally, it is rejected naming the option.
- **Descriptor v1:** reserved IDs, device names, capitalization variants, and IDs that do not match their file are rejected; UTF-8 text, pairs, asset paths, the `characterCatalog` reference, and `menu.order`, an integer from 1 to 999 written between `visible` and `title`, are also validated. A valid descriptor is written back with the same bytes, and `add-part` only touches `parts`.
- **Generated registry:** public and hidden scenes, escaped literals, stable bytes, and buttons in `menu.order` order, with the rest after them by ID and without the hidden ones.

To build and run just this suite, use the `ae_project_generator_tests` target and filter by name.

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` checks the cases without opening a window and links only the tool’s core, `ae_project_core`; never the engine.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/GeneratorTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### Project publishing

Eleven groups of cases publish real projects, each in its own temporary directory:

- **Repeat and keep:** repeating `create` changes nothing and respects the author’s edits, and a root with its own `CMakeLists.txt` keeps it.
- **Name and order:** `--project` names the CMake project and the executable of a new root, and `--order` sets the button’s position; a repeated position is a conflict before writing, a hand-edited one is detected by `validate` and `registry`, and names reserved by CMake, the engine, or Windows are rejected.
- **Conflicts:** the same ID with another profile or other options, or a foreign file in a claimed path, returns an explained conflict without writing anything.
- **Interruptions:** a cut after any step leaves, on retry, a single complete project; before the descriptor no half-written CPP enters the build, and what the author edited in the meantime is kept.
- **Template content:** `scene-doc@1` also publishes the initial level, which goes into the journal, is finished after a cut, and never overwrites one that already exists.
- **Concurrency:** two authors creating the same ID at once get a complete project or an explained conflict, and `add-part` detects concurrent writers and recovers if it is cut.
- **Descriptor editing:** changing a field, as the editor does, changes only that field, is not written if `validate` would reject it, and does not overwrite another writer.
- **Registry:** `registry` writes stable bytes, hides the button of a project with `menu.visible` set to `false` without removing its scene, deletes the derived files of a removed descriptor, and fails before publishing an invalid set, such as a module that needs an option that is off.
- **Character catalog:** with `character-2d` available, `validate` and `registry` accept the manifest and emit its row; what the engine could not open is rejected with project and field, and the reference does not get in without `character-2d` in the resolved set.

To build and run just this suite, use the `ae_project_publish_tests` target and filter by name.

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` checks the cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/PublishTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="retirada-de-juegos" aria-hidden="true"></span>

### Removing games

Five groups of cases check `ae-project remove` and `restore` on a root with two games, with a journal and under the authoring lock. Nothing is deleted: the game’s descriptor, sources, pairs, and own files go to `Games/Projects/.ae-trash/`, and restoring brings them back with the same bytes. A cut after any step is completed by repeating `remove` or undone with `restore`, with no intermediate states. Nothing is moved through a link or a mount point, a new game with the same ID is never overwritten, and a tampered journal is not followed. The suite also checks that moving, deleting, and copying folders wait for a file another process opens for an instant, and that whatever does not fit in a Windows path is rejected before writing.

To build and run just this suite, use the `ae_project_remove_tests` target and filter by name.

```sh
cmake --build Build --target ae_project_remove_tests --parallel
ctest --test-dir Build -R '^tools[.]project_remove$' --output-on-failure --no-tests=error
```

`tools.project_remove` checks the cases without opening a window and, like the rest of the generator, links only `ae_project_core`.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/RemoveTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### ae-project commands

A full walkthrough launches the freshly built `ae-project` as a separate process: `list --all`, which no longer shows anything planned; `describe` and `plan`, which writes nothing and shows the position and project set by `--order` and `--project`; a `create` killed right after its fifth step, which leaves the journal without holding the lock; the retry, which recovers it with the same bytes as an uninterrupted creation; and then `add-part`, `validate --all`, and `registry`. It also creates games with `tactical-stealth@1` and `tactical-hex@1` and compares their descriptor with the samples’ one, tries the network with `AE_ENABLE_LAN` on and off, launches two `create` runs at once, and cuts `remove` midway to finish it or undo it with `restore`. The exit codes: 2 on a conflict, with the files intact, and 1 for an ID that collides with the engine, an `--order` that is not a number, an unknown option or command, or the network requested with `AE_ENABLE_LAN=OFF`.

To build and run just this suite, use the `ae_project_cli_tests` target and filter by name.

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` launches processes, so it carries the `integration` label instead of `headless`. The cut is triggered with the `AE_PROJECT_FAIL_AFTER_STEP` variable, which exists only for the tests. To run all the tool suites at once, including the samples and, with the network, the `ae-rooms` one:

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/CliTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="muestras-de-los-perfiles-tácticos" aria-hidden="true"></span>

### Tactical profile samples

Two tests build, with the engine build, the sample each tactical profile publishes, filled in as `ae-project` does it, and test it as a project, with its registry, its capabilities, and its `Content/`:

- `tools.project_hex_sample`, the `hex-demo@1` template of `tactical-hex@1`: every tile is picked by its top face at any integer scale and with the board offset, the wall of a raised tile belongs to it, and the piece follows the cheapest route, checked against another algorithm, going around blocked tiles and steep steps.
- `tools.project_stealth_sample`, the `stealth-demo@1` template of `tactical-stealth@1`: the same point at two heights falls in the same column and higher up, the ramp rises without jumps and the edge of the raised area cannot be skipped, and the observer sees the actor, loses it behind the obstacle, or sees it over the top from above; disabling the obstacle changes what it sees without moving anyone.

```sh
cmake --build Build --target tools_project_hex_sample tools_project_stealth_sample --parallel
ctest --test-dir Build -R '^tools[.]project_(hex|stealth)_sample$' --output-on-failure --no-tests=error
```

Both carry the `tools`, `integration`, and `graphics` labels. `tools.project_cli` checks that each sample’s descriptor is the one `ae-project create` writes.

[HexSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/HexSample/HexSampleTests.cpp) · [StealthSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/StealthSample/StealthSampleTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="mensajes-y-códigos-de-sala" aria-hidden="true"></span>

### Messages and room codes

The network suites exist only with `-DAE_ENABLE_LAN=ON`, and everything they listen to or send goes through `127.0.0.1`: nothing is broadcast to the local network, nothing goes out to the internet, and the Windows firewall does not ask. These two are pure logic, without SFML:

- `network.compression`, ten cases: the message codec returns the same data with empty input, with random data at the format’s boundary sizes, and with repetitive data, also with the farthest match that fits; the maximum size passes and one more byte is rejected before allocating anything, and damaged input, a 100 MB decompression bomb, and randomly changed bytes never read or write out of bounds.
- `network.room_code`, six cases: the `XXXX-XXXX-XXXX` room code round-trips; it reads in lowercase, without dashes or with spaces, with I or L for 1 and O for 0; and it rejects any changed symbol or swapped pair of neighbors. An unencoded IPv4 address also works, with or without a port.

To build and run just these suites, use the `ae_network_compression_tests` and `ae_network_room_code_tests` targets and filter by name.

```sh
cmake --build Build --target ae_network_compression_tests ae_network_room_code_tests --parallel
ctest --test-dir Build -R '^network[.](compression|room_code)' --output-on-failure --no-tests=error
```

`network.compression.detects_failure` uses `AE_TEST_FORCE_FAIL` to force a failure: a suite that cannot fail proves nothing.

[CompressionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/CompressionTests.cpp) · [RoomCodeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/RoomCodeTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="transporte-en-la-red-local" aria-hidden="true"></span>

### Local network transport

Three suites check the local network transport:

- `network.transport`, twelve cases: a host and three guests over TCP with ephemeral ports; direct and broadcast messages, a fourth guest rejected and its number reused, kicks and room closing; size limits, overflowing queues, timeouts, split or merged frames, handshakes from another version, and a per-`Update` message budget.
- `network.discovery`, seven cases: the room list, with UDP announcements sent only to `127.0.0.1`. A room appears with what it announces, ages, and is forgotten after 3 s, another game’s room does not appear, and invalid datagrams are ignored.
- `network.port_mapping`, nine cases against a fake UPnP router in the same process: opening the port and removing it on close, a router that refuses, one without a connection service, no router at all, a CGNAT “public” IP that warns that the internet cannot get in, and the private address ranges.

To build and run just these suites, use the `ae_network_transport_tests`, `ae_network_discovery_tests` and `ae_network_port_mapping_tests` targets and filter by name.

```sh
cmake --build Build --target ae_network_transport_tests ae_network_discovery_tests ae_network_port_mapping_tests --parallel
ctest --test-dir Build -R '^network[.](transport|discovery|port_mapping)$' --output-on-failure --no-tests=error
```

All three are `headless` and carry the `lan` label.

[TransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/TransportTests.cpp) · [DiscoveryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/DiscoveryTests.cpp) · [PortMappingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/PortMappingTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="punto-de-encuentro" aria-hidden="true"></span>

### Meeting point

Three suites check `ae-rooms`, the meeting point where rooms are published and through which their messages are relayed:

- `network.room_protocol`: the protocol without sockets, with its frames, each role’s handshake, every message round-tripped, room texts and codes, and random bodies that never break anything.
- `network.room_server`: the server in the same process, with injected clocks and hand-made TCP clients. It publishes and lists rooms without ever showing addresses, ports, or secrets; hides private rooms, pages in a stable order, and relays between participant numbers; and covers impersonation, departures, kicks, the room secret, and each role’s limits.
- `tools.room_server_cli`: the options of the `ae-rooms` command line and its `probe` command against a real server in another thread, with a published room, with no server, and with a game that does not fit.

To build and run just these suites, use the `ae_network_room_protocol_tests`, `ae_room_server_tests` and `ae_room_cli_tests` targets and filter by name.

```sh
cmake --build Build --target ae_network_room_protocol_tests ae_room_server_tests ae_room_cli_tests --parallel
ctest --test-dir Build -R '^(network[.]room_(protocol|server)|tools[.]room_server_cli)' --output-on-failure --no-tests=error
```

Everything listens and connects on `127.0.0.1`, and on `127.0.0.2` to simulate another IPv4 address. `network.room_server.detects_failure` uses `AE_TEST_FORCE_FAIL` to force a failure.

[RoomProtocolTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/RoomProtocolTests.cpp) · [ServerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/RoomServer/ServerTests.cpp) · [CliTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/RoomServer/CliTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="transporte-por-el-punto-de-encuentro" aria-hidden="true"></span>

### Transport through the meeting point

Two suites send the owner and the guests through a real `ae-rooms`, in the same process:

- `network.relay_transport`, eight cases: a room with three guests; departures and kicks with the same reasons as on the local network; rejections on joining; the meeting point closing mid-game; the list of public and private rooms; a full queue that never drops messages silently; the heartbeats that keep quiet connections alive; and a host that is not a meeting point.
- `network.transport_parity`: the same script, driven only as a `Transport`, gives the same events, numbers, messages, reasons, and results, in the same order, over the local network and through the meeting point.

To build and run just these suites, use the `ae_network_relay_transport_tests` and `ae_network_transport_parity_tests` targets and filter by name.

```sh
cmake --build Build --target ae_network_relay_transport_tests ae_network_transport_parity_tests --parallel
ctest --test-dir Build -R '^network[.](relay_transport|transport_parity)' --output-on-failure --no-tests=error
```

They have a 300 s limit. `network.relay_transport.detects_failure` uses `AE_TEST_FORCE_FAIL` to force a failure.

[RelayTransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/RelayTransportTests.cpp) · [TransportParityTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/TransportParityTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="preferencias-y-distribuciones-del-editor" aria-hidden="true"></span>

### Editor preferences and layouts

The editor suites exist only with `AE_BUILD_EDITOR` and build the modules they test. These three open no window:

- `editor.preferences`: the editor folder, which is `AE_EDITOR_HOME` or, without it, `AwesomeEngine/Editor` inside the user folder, and `preferences.json`. The first start creates nothing, saving leaves no temporary files or locks, keys from another version survive, a damaged file is set aside instead of overwritten, and one from a newer editor is left untouched.
- `editor.layout`: named layouts and the session, round-tripped exactly and in files with ASCII names that are never reserved Windows names, and the default layout, on a Dear ImGui without a window or OpenGL.
- `editor.monitor_layout`, ten cases: saving records the monitor of each panel outside the main window, and on return each panel follows its monitor if it moved or goes to the main window if the monitor is gone.

To build and run just these suites, use the `ae_editor_preferences_tests`, `ae_editor_layout_tests` and `ae_editor_monitor_layout_tests` targets and filter by name.

```sh
cmake --build Build --target ae_editor_preferences_tests ae_editor_layout_tests ae_editor_monitor_layout_tests --parallel
ctest --test-dir Build -R '^editor[.](preferences|layout|monitor_layout)' --output-on-failure --no-tests=error
```

All three are `headless`. `editor.layout.detects_failure` uses `AE_TEST_FORCE_FAIL` to force a failure.

[PreferencesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/PreferencesTests.cpp) · [LayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/LayoutTests.cpp) · [MonitorLayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/MonitorLayoutTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="entrada-cursor-y-textos-del-editor" aria-hidden="true"></span>

### Editor input, cursor, and text

Five suites without a window check what the editor receives and shows:

- `editor.input`: translating SFML mouse, wheel, keyboard, and focus into Dear ImGui, also with panels outside the main window, drags that leave the window, and windows destroyed with the mouse over them.
- `editor.game_input`, eight cases: where each event goes with a hosted game. Without game focus nothing reaches the game; a click on the view gives it focus, the keyboard then goes only to the game and without repeats, the controller only counts from the main window, and Shift+F1 returns focus to the editor.
- `editor.cursor`: the engine cursor image, drawn on the CPU from the engine’s real icon, with the same tip as the game cursor.
- `editor.fonts`: the editor’s two fonts cover every text in its interface.
- `editor.console`: the “Consola” keeps messages in order, drops the oldest when full, filters by level and text, and receives what the engine log writes, also from several threads, without losing or repeating anything.

To build and run just these suites, use the `ae_editor_input_tests`, `ae_editor_game_input_tests`, `ae_editor_cursor_tests`, `ae_editor_fonts_tests` and `ae_editor_console_tests` targets and filter by name.

```sh
cmake --build Build --target ae_editor_input_tests ae_editor_game_input_tests ae_editor_cursor_tests ae_editor_fonts_tests ae_editor_console_tests --parallel
ctest --test-dir Build -R '^editor[.](input|game_input|cursor|fonts|console)$' --output-on-failure --no-tests=error
```

All five are `headless`.

[InputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/InputTests.cpp) · [GameInputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/GameInputTests.cpp) · [CursorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/CursorTests.cpp) · [FontsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/FontsTests.cpp) · [ConsoleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ConsoleTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="ventanas-del-editor" aria-hidden="true"></span>

### Editor windows

Four tests open the editor’s real window and drive it with messages posted to it, without needing focus or moving the mouse of whoever is using the computer:

- `editor.frame`: the first start with the default layout and a single cursor; docking a panel in the five zones of another; saving a custom layout; shrinking the window to its minimum; changing the text scale from “Preferencias”; and starting with damaged files. `editor.frame.single_window` repeats the walkthrough with panels limited to the main window.
- `editor.viewports`: undocking a panel into its own window, which keeps responding to mouse and keyboard; resizing it, docking another inside, and minimizing the main window; and undocking and docking fifty times without growth in windows, system objects, textures, or memory.
- `editor.monitors`: panels outside the main window return to their monitor, or to the main window if their monitor is gone; with a single monitor, the session simulates the missing or moved one.

To build and run just these suites, use the `ae_editor_frame_tests`, `ae_editor_viewports_tests` and `ae_editor_monitors_tests` targets and filter by name.

```sh
cmake --build Build --target ae_editor_frame_tests ae_editor_viewports_tests ae_editor_monitors_tests --parallel
ctest --test-dir Build -R '^editor[.](frame|viewports|monitors)' --output-on-failure --no-tests=error
```

They exist only on Windows, carry the `integration` and `graphics` labels, and run one at a time (`RUN_SERIAL`), with a 300 s limit. `editor.frame.single_window` exists only with `AE_EDITOR_MULTIVIEWPORT`, on by default on Windows; with it off, `editor.viewports` checks that panels do not leave the main window.

[FrameTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/FrameTests.cpp) · [ViewportsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ViewportsTests.cpp) · [MonitorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/MonitorsTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="gestor-de-proyectos-y-editores-de-raíz" aria-hidden="true"></span>

### Project manager and root editors

Five suites cover the manager `AwesomeEditor` starts with and the editor of each root:

- `editor.project_store`, without a window: `projects.json`, with two processes writing at once, damaged files, and future versions; each root’s status; and adding an existing root without modifying it.
- `editor.create_wizard`, without a window: the “Nuevo proyecto” wizard creates the same thing, byte for byte, as `ae-project create` with the same options, shows the plan from `ae-project plan`, and shows each conflict with file and field before writing.
- `editor.projects`, with a window: the first start with only the manager, adding roots, creating a game with the wizard using mouse and keyboard, and opening the editor of the created root.
- `editor.root_editors`: the manager builds only `<project>_editor`, opens it in its own process, brings it to the front if it is already open, and reopens it after “Compilar y reabrir”; a build error, a cancellation, or a busy folder opens nothing.
- `editor.root_editor`, with a window: a root’s editor starts with its root open and without the manager, saves its session separately, and restores its layout when reopened.

To build and run just these suites, use the `ae_editor_project_store_tests`, `ae_editor_create_wizard_tests`, `ae_editor_projects_tests`, `ae_editor_root_editors_tests` and `ae_editor_root_editor_tests` targets and filter by name.

```sh
cmake --build Build --target ae_editor_project_store_tests ae_editor_create_wizard_tests ae_editor_projects_tests ae_editor_root_editors_tests ae_editor_root_editor_tests --parallel
ctest --test-dir Build -R '^editor[.](project_store|create_wizard|projects|root_editors|root_editor)$' --output-on-failure --no-tests=error
```

The first two are `headless` and build on any system; the rest exist only on Windows. In `editor.projects` and `editor.root_editors`, a simulator stands in for CMake and for the root’s editor.

[ProjectStoreTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ProjectStoreTests.cpp) · [CreateWizardTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/CreateWizardTests.cpp) · [ProjectsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ProjectsTests.cpp) · [RootEditorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/RootEditorsTests.cpp) · [RootEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/RootEditorTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="explorador-contenido-y-detalles" aria-hidden="true"></span>

### Explorador, Contenido, and Detalles panels

Four suites cover the panels used to browse a root:

- `editor.file_tree`, without a window: the root’s tree grouped by game, with no file missing or extra compared with the disk, without the build or the generator’s internals, without following links, and with the engine base apart, read-only.
- `editor.asset_index`, without a window: each asset’s origin, the filters, a preview true to the file, importing and assigning with the writers’ protocol, and changing a game’s menu, never writing outside the root.
- `editor.explorer`, with a window: the same end to end, with previews of textures, sounds, music, and fonts, and a file added from outside that shows up without restarting. With `AE_TEST_DEMOS_ROOT` it also walks a copy of the nine AwesomeDemos games.
- `editor.details`, with a window: what is typed in “Detalles” without saving survives while another writer changes the root, and a clash between reading and writing overwrites nothing and can be retried.

To build and run just these suites, use the `ae_editor_file_tree_tests`, `ae_editor_asset_index_tests`, `ae_editor_explorer_tests` and `ae_editor_details_tests` targets and filter by name.

```sh
cmake --build Build --target ae_editor_file_tree_tests ae_editor_asset_index_tests ae_editor_explorer_tests ae_editor_details_tests --parallel
ctest --test-dir Build -R '^editor[.](file_tree|asset_index|explorer|details)$' --output-on-failure --no-tests=error
```

The first two are `headless`; the window ones exist only on Windows and run one at a time (`RUN_SERIAL`).

[FileTreeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/FileTreeTests.cpp) · [AssetIndexTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/AssetIndexTests.cpp) · [ExplorerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ExplorerTests.cpp) · [DetailsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/DetailsTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="eliminar-sin-perder-nada" aria-hidden="true"></span>

### Deleting without losing anything

Two suites check that cleaning, removing, and deleting do not lose what they must keep:

- `editor.delete_guards`, eight cases without a window: the seven guards of “Eliminar del disco”, each with its cause; with a failed guard or a mistyped name no file is touched; Git warns about uncommitted changes or a missing remote; “Limpiar la compilación” deletes `Build` and brings back `Save.json`, the slots, and the screenshots with the same bytes; and “Quitar de la lista” only touches `projects.json`.
- `editor.root_actions`, with a window: the same from the manager, a root open in an editor that cannot be deleted, and removing a game from “Detalles” and bringing it back from the “Explorador”, also after an interrupted removal.

With `AE_TEST_RECYCLE_BIN=1`, both also send a test root to the Windows Recycle Bin and restore it from there.

To build and run just these suites, use the `ae_editor_delete_guards_tests` and `ae_editor_root_actions_tests` targets and filter by name.

```sh
cmake --build Build --target ae_editor_delete_guards_tests ae_editor_root_actions_tests --parallel
ctest --test-dir Build -R '^editor[.](delete_guards|root_actions)$' --output-on-failure --no-tests=error
```

`editor.delete_guards` is `headless`; `editor.root_actions` exists only on Windows and runs alone (`RUN_SERIAL`).

[DeleteGuardsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/DeleteGuardsTests.cpp) · [RootActionsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/RootActionsTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="compilar-y-ejecutar-desde-el-editor" aria-hidden="true"></span>

### Building and running from the editor

Three suites cover how the editor launches tools and processes:

- `editor.process_runner`, without a window, with a test child process standing in for CMake, CTest, and the game: all the output arrives, accented characters included; cancelling ends the whole tree; GCC, Clang, and MSVC errors are read with their file and line; exactly the missing tool is named; and a slow build rejects a second one.
- `editor.dialog_thread`: system dialogs run in their own STA thread while the editor thread, in MTA, keeps answering messages; no window is visible.
- `editor.build`, with a window and the CMake simulator: building from the panel, playing in a separate window, the root’s tests, an error that opens its file at the line, a long build that does not block the interface, and a missing Ninja. With `AE_TEST_REAL_BUILD=1` and `AE_TEST_DEPS_DIR` it repeats the walkthrough with the real tools on a freshly created root.

To build and run just these suites, use the `ae_editor_process_runner_tests`, `ae_editor_dialog_thread_tests` and `ae_editor_build_tests` targets and filter by name.

```sh
cmake --build Build --target ae_editor_process_runner_tests ae_editor_dialog_thread_tests ae_editor_build_tests --parallel
ctest --test-dir Build -R '^editor[.](process_runner|dialog_thread|build)$' --output-on-failure --no-tests=error
```

All three exist only on Windows, where the editor ends the process tree with job objects.

[ProcessRunnerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ProcessRunnerTests.cpp) · [DialogThreadTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/DialogThreadTests.cpp) · [BuildTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/BuildTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="muestras-opcionales" aria-hidden="true"></span>

### Optional samples

Two suites cover the demos the editor offers to download:

- `editor.samples`, without a window: the engine manifest pins each demo by tag and commit; downloading by git or by archive is verified with local remotes (`file://`), and an altered hash, a remote that does not exist, a network cut, or a cancellation leave nothing half-done.
- `editor.samples_ui`, with a window: the welcome card and its “No volver a preguntar”, the “Muestras” tab, downloading, opening, building, and playing the sample with the simulator, and removing it like any root.

With `AE_TEST_NETWORK=1`, both also use the real demos from GitHub, pinned at the `v1.0.1` tag; `editor.samples_ui` also needs `AE_TEST_REAL_BUILD=1` and `AE_TEST_DEPS_DIR` to reach their menu. Without those variables, nothing goes out to the internet.

To build and run just these suites, use the `ae_editor_samples_tests` and `ae_editor_samples_ui_tests` targets and filter by name.

```sh
cmake --build Build --target ae_editor_samples_tests ae_editor_samples_ui_tests --parallel
ctest --test-dir Build -R '^editor[.]samples' --output-on-failure --no-tests=error
```

They exist only on Windows and have a 300 s limit.

[SamplesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/SamplesTests.cpp) · [SamplesUiTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/SamplesUiTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="vista-de-juego-y-paneles-de-los-sistemas" aria-hidden="true"></span>

### Game view and system panels

Three suites cover the game hosted in the editor and the panels that read the engine:

- `editor.game_view`, twenty cases with the Probe test game: the view in its panel at 1:1, without stretching; the playback bar, where each step is exactly one `Update`; game focus, which a click on the view gives and Shift+F1 returns; the cursor, Alt+Enter, the scene selector, the view in a panel outside the main window, and the scene the session saves.
- `editor.system_views`, without a window: what the panels compute —frame percentiles, controls in words, failed loads, `Save.json` changes— and the “Ajustes del proyecto” draft, which rewrites `Content/Config.json` identically, changes only the edited line, and rejects an invalid value with file, field, and cause.
- `editor.system_panels`: the “Depuración” panels read live and change the game through the public API; “Guardado” does not write without confirmation, and on close no `Save.json` changes without an explicit action.

To build and run just these suites, use the `ae_editor_game_view_tests`, `ae_editor_system_views_tests` and `ae_editor_system_panels_tests` targets and filter by name.

```sh
cmake --build Build --target ae_editor_game_view_tests ae_editor_system_views_tests ae_editor_system_panels_tests --parallel
ctest --test-dir Build -R '^editor[.](game_view|system_views|system_panels)' --output-on-failure --no-tests=error
```

`editor.system_views` is `headless` and has its `detects_failure` variant; the other two exist only on Windows, run in the folder of the test root’s editor, and leave its `Content/` as it was.

[GameViewTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/GameViewTests.cpp) · [SystemViewsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/SystemViewsTests.cpp) · [SystemPanelsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/SystemPanelsTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="editor-de-niveles" aria-hidden="true"></span>

### Level editor

Four suites cover level editing on the Isla test root, a `level-2d` game:

- `editor.level_commands`, without a window: every command is undone and redone, and undoing them all gives the starting bytes; a command that would leave the level invalid does not get in; reparenting keeps the world pose; a drag leaves a single command; and copying, pasting, prefabs, and level files overwrite nothing, because what is set aside goes to `.ae-trash` with its bytes.
- `editor.level_picking`, without a window: the free camera, which does the same math as SFML; picking the topmost visible object with one pixel of tolerance; box selection; hidden or locked layers; the primary camera; and the move, rotate, and scale gizmos.
- `editor.level_editor`, with a window: the whole editing walkthrough; saving, playing, and stopping without changing the level being edited; and the edit view, which matches the game’s first frame.
- `editor.level_tools`, with a window: prefabs, layers, camera, markers, triggers, and textures, and a game that uses the edited camera, finds the markers, and notices the zone.

To build and run just these suites, use the `ae_editor_level_commands_tests`, `ae_editor_level_picking_tests`, `ae_editor_level_editor_tests` and `ae_editor_level_tools_tests` targets and filter by name.

```sh
cmake --build Build --target ae_editor_level_commands_tests ae_editor_level_picking_tests ae_editor_level_editor_tests ae_editor_level_tools_tests --parallel
ctest --test-dir Build -R '^editor[.]level_' --output-on-failure --no-tests=error
```

The first two are `headless` and have their `detects_failure` variant; the window ones exist only on Windows, work on a copy of the test root, and run one at a time (`RUN_SERIAL`).

[LevelCommandsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/LevelCommandsTests.cpp) · [LevelPickingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/LevelPickingTests.cpp) · [LevelEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/LevelEditorTests.cpp) · [LevelToolsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/LevelToolsTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="dibujo-en-characterlab" aria-hidden="true"></span>

### Drawing in CharacterLab

CharacterLab lives in `Tools/CharacterLab` and its suites exist only with the editor. Seven cover drawing and the workspace:

- `characterlab.document`: the RGBA image, layers and their composition, history limited to the last sixty-four steps, transactions, Base64 with the RFC 4648 vectors, and text.
- `characterlab.drafts`: drafts, with canonical bytes, strict reading with one diagnostic per cause, valid names, and atomic saving.
- `characterlab.raster` and `characterlab.painter`: gapless lines, shapes, brush, fill, mirroring, selections, lasso, transforms, and clipboard; each stroke is one undoable step.
- `characterlab.palettes`: its own palettes, GIMP and `.hex` palettes, and PNG images round-tripped.
- `characterlab.workbench`: the session with the root, with its catalog validated by the Character System, autosaving after two seconds without touching the drawing, and project or root changes, which save and close what is open.
- `characterlab.workspace`, with a window: the editor’s “Personajes” workspace, driven with clicks posted to its window, from the “Lienzo” and the “Capas” to the import table, the rigs, the timeline, and the perspectives.

To build and run just these suites, use the `ae_characterlab_document_tests`, `ae_characterlab_drafts_tests`, `ae_characterlab_raster_tests`, `ae_characterlab_painter_tests`, `ae_characterlab_palettes_tests`, `ae_characterlab_workbench_tests` and `ae_characterlab_workspace_tests` targets and filter by name.

```sh
cmake --build Build --target ae_characterlab_document_tests ae_characterlab_drafts_tests ae_characterlab_raster_tests ae_characterlab_painter_tests ae_characterlab_palettes_tests ae_characterlab_workbench_tests ae_characterlab_workspace_tests --parallel
ctest --test-dir Build -R '^characterlab[.](document|drafts|raster|painter|palettes|workbench|workspace)$' --output-on-failure --no-tests=error
```

All are `headless` except `characterlab.workspace`, which exists only on Windows, runs alone (`RUN_SERIAL`), and has a 300 s limit.

[DocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/DocumentTests.cpp) · [DraftTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/DraftTests.cpp) · [RasterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/RasterTests.cpp) · [PainterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PainterTests.cpp) · [PaletteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PaletteTests.cpp) · [WorkbenchTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/WorkbenchTests.cpp) · [WorkspaceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/WorkspaceTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="piezas-de-characterlab" aria-hidden="true"></span>

### CharacterLab parts

Four suites cover how a part is born and published:

- `characterlab.import`: the import table cuts a sheet into cells, keeps each pivot’s foot when cropping, labels and lays out the cells, and prepares a candidate catalog that the Character System validates. A synthetic sheet shaped like Plaguefront’s unit sheet reaches the engine’s composition without its art entering the repository.
- `characterlab.publish`: publishing creates a new, immutable version of the catalog, validated by the Character System, and changes only `characterCatalog` in the descriptor with the writers’ protocol; a writer coming in late overwrites nothing, and without `character-2d` in `enable` nothing is published.
- `characterlab.parts`: a part’s sheet, with its identity, its coverage, and who uses it; editing metadata or art with the same `partId` is a PATCH or a MINOR, and the art returns to the table unchanged.
- `characterlab.assembly`: the layered part from the drawing, with its order, and the assembled view with the other parts of the active definition, with a variant and a tintable channel; everything reopens in another session with the same bytes.

To build and run just these suites, use the `ae_characterlab_import_tests`, `ae_characterlab_publish_tests`, `ae_characterlab_parts_tests` and `ae_characterlab_assembly_tests` targets and filter by name.

```sh
cmake --build Build --target ae_characterlab_import_tests ae_characterlab_publish_tests ae_characterlab_parts_tests ae_characterlab_assembly_tests --parallel
ctest --test-dir Build -R '^characterlab[.](import|publish|parts|assembly)$' --output-on-failure --no-tests=error
```

All four are `headless`. With `AE_TEST_PLAGUEFRONT_UNITS`, `characterlab.import` also rehearses with a copy of Plaguefront’s real unit sheet.

[ImportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/ImportTests.cpp) · [PublishTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PublishTests.cpp) · [PartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PartTests.cpp) · [AssemblyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/AssemblyTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="apariencias-y-equipo" aria-hidden="true"></span>

### Appearances and equipment

Three suites cover what a character wears:

- `characterlab.appearance`: what can go in each slot; the initial appearance, with the required slot’s fallback; changes, which only apply when validated with “Aplicar”; rejections, which name the slot and the rule; two independent actors on the same catalog; and the parts accepted into a definition without anything reaching `Content/`.
- `characterlab.saved`: the applied appearance is saved in a SaveManager slot per project and name, with logical IDs only, reopens with the same bytes, and migrates between versions explicitly, on a copy and without writing anything until accepted.
- `characterlab.equipment`: the lantern mounted from CharacterLab, equipment changed midway through an attack without repeating the hit, and weapon, shield, armor, and helmet in their sockets with each view’s order.

To build and run just these suites, use the `ae_characterlab_appearance_tests`, `ae_characterlab_saved_tests` and `ae_characterlab_equipment_tests` targets and filter by name.

```sh
cmake --build Build --target ae_characterlab_appearance_tests ae_characterlab_saved_tests ae_characterlab_equipment_tests --parallel
ctest --test-dir Build -R '^characterlab[.](appearance|saved|equipment)$' --output-on-failure --no-tests=error
```

All three are `headless`.

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/AppearanceTests.cpp) · [SavedTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/SavedTests.cpp) · [EquipmentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/EquipmentTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="rigs-y-animación-en-characterlab" aria-hidden="true"></span>

### Rigs and animation in CharacterLab

Six suites cover the skeleton and movement:

- `characterlab.rigs`: the rig being edited, with its skeleton, its poses, and the ranges that dragging respects, its draft in the root, the check with the Character System, and its publication as `rigs2d`.
- `characterlab.rigparts`: parts on the rig, with each fragment’s socket and layer, what they cover, one drawing per frame, and the joints, which show up open before validating.
- `characterlab.rigtemplates`: a rig made with the panel’s operations, saved as a template and applied to two definitions; editing a derived rig does not touch the template, and another revision is not compatible.
- `characterlab.pieces`: a side-view rig template from separate pieces, with sockets where they touch, crossing layers where one passes in front of another, and the hash of each source file; the engine’s compositor reproduces every frame pixel for pixel, and its mirror.
- `characterlab.timeline`: the timeline, with clips, frames, markers, motion, and part tracks, and a test character with five actions in eight views that the game’s actor samples just like the preview; three sabotages —a backward knee, an open joint, and a sliding foot— are detected.
- `characterlab.cliptemplates`: the walk, saved as a clip template and derived in another compatible character, which plays it back; editing the derived clip does not touch the template.

To build and run just these suites, use the `ae_characterlab_rigs_tests`, `ae_characterlab_rigparts_tests`, `ae_characterlab_rigtemplates_tests`, `ae_characterlab_pieces_tests`, `ae_characterlab_timeline_tests` and `ae_characterlab_cliptemplates_tests` targets and filter by name.

```sh
cmake --build Build --target ae_characterlab_rigs_tests ae_characterlab_rigparts_tests ae_characterlab_rigtemplates_tests ae_characterlab_pieces_tests ae_characterlab_timeline_tests ae_characterlab_cliptemplates_tests --parallel
ctest --test-dir Build -R '^characterlab[.](rigs|rigparts|rigtemplates|pieces|timeline|cliptemplates)$' --output-on-failure --no-tests=error
```

All six are `headless`. With `AE_TEST_PIECES_RECIPE`, `characterlab.pieces` also reads a recipe from outside the repository.

[RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/RigTests.cpp) · [RigPartsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/RigPartsTests.cpp) · [RigTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/RigTemplateTests.cpp) · [PiecesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PiecesTests.cpp) · [TimelineTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/TimelineTests.cpp) · [ClipTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/ClipTemplateTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="biblioteca-perspectivas-y-maniquíes" aria-hidden="true"></span>

### Library, perspectives, and mannequins

Four suites walk the whole flow between games:

- `characterlab.library`: one game publishes a shared package with a part and its templates; two others insert the part by declared import, the templates by copy with their provenance, and a palette, and when the package is updated each one decides when to move to the new version.
- `characterlab.perspectives`: the top-down, isometric, and side variants of a family, each with its rig, its definition, and its clip; one’s art does not work in another, the equipment lands in place in each view, and a game that links only the engine loads all three.
- `characterlab.mannequins`: the script builds the engine’s test mannequins from scratch; the Character System validates their parts and actions, every frame composed by the engine paints something and fits its canvas, and repeating the build gives the same bytes, those of the package that ships with the engine.
- `characterlab.journey`: the eleven steps end to end with two `minimal@1` games, a version published while `add-part` runs, and each game’s scene in its own process, which links only the engine.

To build and run just these suites, use the `ae_characterlab_library_tests`, `ae_characterlab_perspectives_tests`, `ae_characterlab_mannequins_tests` and `ae_characterlab_journey_tests` targets and filter by name.

```sh
cmake --build Build --target ae_characterlab_library_tests ae_characterlab_perspectives_tests ae_characterlab_mannequins_tests ae_characterlab_journey_tests --parallel
ctest --test-dir Build -R '^characterlab[.](library|perspectives|mannequins|journey)$' --output-on-failure --no-tests=error
```

`characterlab.library` and `characterlab.mannequins` are `headless`; `characterlab.perspectives` and `characterlab.journey` launch processes and carry the `integration` label.

[LibraryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/LibraryTests.cpp) · [PerspectiveTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PerspectiveTests.cpp) · [MannequinTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/MannequinTests.cpp) · [JourneyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/JourneyTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)
