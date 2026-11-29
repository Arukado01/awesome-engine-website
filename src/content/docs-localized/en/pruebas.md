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

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/Core/CollisionTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### Sprite animation

Ten cases cover the initial state, frame advancement, a full loop, the `Once` mode finishing, pausing and resuming, resetting, cancelling the advance from a callback, the rectangle of each frame, invalid parameters, and changing the mode.

To build and run just this suite, use the `ae_sprite_animator_tests` target and filter by name.

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` checks the ten cases without opening a window: it plays in `Loop` and `Once` modes, keeps the frame fraction while paused, ignores invalid durations or speeds, and computes the active frame rectangle with `FrameRect`.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/Core/SpriteAnimatorTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### Save and persistence

Twenty-three cases check SaveManager, each in its own temporary directory:

- **Keys:** starting with no file or with an empty file, keys preserved when modifying, and erasing among several keys. Erasing the last key and `Clear` persist after reopening.
- **Writing:** `Flush` writes immediately and does not touch the disk when there are no pending changes. A `Save.json` in the previous format is written back identically, byte for byte.
- **Failures:** a damaged or truncated `Save.json`, or one that does not contain an object, is preserved without being overwritten, and the temporary file left by an abrupt shutdown is never read. If the temporary file cannot be written or the lock is taken, the previous save stays intact. Text that is not UTF-8 returns an error without closing the program.
- **Slots:** versioned documents kept apart from `Save.json`, older and future versions, damaged slots, per-slot locking, and rejected names. The last case checks that, with a different root folder, everything is saved inside it.

Two cases are compiled only on Windows: a replacement that fails because the file is read-only or open in another program, and a `Save.json` that exists but cannot be read. In both, the previous file is preserved.

To build and run just this suite, use the `ae_save_manager_tests` target and filter by name.

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` checks the cases without opening a window and never touches your real `Content/Save.json`.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/Core/SaveManagerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### Engine configuration

Five cases check the `Config.json` load through fixtures selected with the `AE_CONFIG_CASE` variable: the `valid` scenario covers a complete file with two games and a 60 FPS limit; the `minimal` scenario confirms the default values, including 120 FPS and a 24 px cursor; `invalid` reads a truncated JSON: the diagnosis points where it breaks and startup throws no exception; `types` produces one diagnosis per field with its name and its cause, and keeps what is valid; and `missing` starts without `Config.json`: a diagnosis gives the path and the engine uses the default values. In all five, the entry added by the generated registry —here a double, `ProjectRegistryStub.cpp`— stays in the menu after the `Config.json` ones.

To build and run just this suite, use the `ae_engine_config_tests` target and filter by name.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

All five cases run without opening a window. Each reads the `Content/Config.json` in its folder under `Tests/Fixtures/Config`, except `missing`, which starts from the root of that folder, where there is no `Content/`.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/Core/EngineConfigTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### Resource cache

Four cases check ResourceManager with files prepared in a temporary directory:

- A missing or damaged texture returns `nullptr` on every attempt and loads as soon as the file is repaired.
- The same name always returns the same pointer, even after dozens more textures are added, and a cached texture does not read the disk again.
- Fonts follow the same contract and keep generating glyphs after entering the cache.
- Sounds, which already retried failed loads, stay covered as a regression test.

To build and run just this suite, use the `ae_resource_manager_tests` target and filter by name.

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

Unlike the other suites, `core.resource_manager` creates textures and glyphs with OpenGL. That is why it carries the `integration` and `graphics` labels instead of `headless`. To run only the `headless` tests, which do not need graphics, filter by label:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### Input and edges

Nineteen cases check InputManager without opening a window:

- **Edges:** `Pressed` still means the current level of any bound control; holding fires a single edge, releasing fires the outgoing one, and a press and release between two frames is observed. Several presses in the same frame emit the action once, and with two bound keys the second does not repeat the edge while the first stays held.
- **Devices:** mouse and gamepad generate edges with their events, just like the keyboard; unplugging the gamepad with the button held releases the action, and the axes generate edges when crossing the threshold in both directions.
- **Wheel:** the frame's wheel turns add up, vertical and horizontal stay separate, and everything returns to zero on the next frame.
- **Pause:** with the menu open or without focus everything responds neutrally and what arrives is not stored; on return a fresh press is an edge, and releasing during the pause never is. Repeating `SetPaused` with the same value erases nothing.
- **Bindings:** binding a control that is already pressed does not produce a false edge, an unbound control activates nothing, and `Clear` removes bindings, edges and wheel so the next scene starts clean. An edge does not survive a frame in which the scene is not updated.
- **Relative mouse:** movement adds up within the frame, returns to zero on the next one and is neutral during the pause. The default constructor reads the real hardware without needing a window.

To build and run just this suite, use the `ae_input_manager_tests` target and filter by name.

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` checks the nineteen cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/InputManagerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### Scene switching

Four cases check name validation in SceneManager: without a registry any name is accepted, as before, and the first change of the frame wins; with a registry, an unknown name is rejected without blocking a valid change in the same frame; the name is case-sensitive, so `runner` is not `Runner`; and restarting before the first scene does not schedule an empty name.

To build and run just this suite, use the `ae_scene_manager_tests` target and filter by name.

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` checks the four cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/SceneManagerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### Display mode confirmation

Eight cases check the display change with confirmation: confirming before the deadline keeps the new mode and nothing stays pending; cancelling restores the previous mode, and letting the deadline expire reverts too, though nothing happens before the deadline. With the game paused only the real clock advances, so the deadline expires all the same. A second request before confirming keeps the last confirmed mode, and with nothing pending, confirming, cancelling or expiring returns nothing. The mode is stored in `Save.json`: the format round-trips and the one already present in saves is read, while a value in another format is not interpreted and the engine stays windowed.

To build and run just this suite, use the `ae_display_settings_tests` target and filter by name.

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` checks the eight cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/DisplaySettingsTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### View fitting

Six cases check how the content fits the window: without integer scaling the fit is identical to the previous one at any size; with integer scaling the content measures an exact multiple of the design and starts on a whole pixel; if the design does not fit even at scale 1 the usual fractional fit is used, and a minimized window returns the default view without dividing by zero. Picking works in both modes —the corners and the center of the content are the design coordinates— and a non-square design respects the shorter axis.

To build and run just this suite, use the `ae_view_fit_tests` target and filter by name.

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` checks the six cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/ViewFitTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### Hexagonal grid

Six cases check the hexagonal grid utilities: the cube distance is zero with itself, symmetric, and matches the expected value; neighbors follow the historical order, all distinct and one step apart; one rotation takes each direction to the next in the order, six rotations return to the start, negative ones go backwards, and the distance to the origin does not change. Rotating continuous positions matches rotating cells, and cells sort by `q` and then by `r`, the tie-break of the searches.

To build and run just this suite, use the `ae_hex_grid_tests` target and filter by name.

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` checks the six cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/HexGridTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### Weighted search

Twelve cases check the cost-based search over the grid: a tie between two routes is won by the historical order and two runs give the same result; every reachable cell has a continuous route whose cost matches the registered one; a blocked cell forces a detour and the route never steps on it, and an isolated cell exists but is not reached, so an unreachable destination is rejected. Radius zero returns only the start cell with cost zero; an insufficient budget leaves a destination at cost 3 out with 2 and in with 3; per-unit costs slow the infantry in the forest but not the rider, and each picks its route. A zero cost is allowed and ends the search; a negative cost is treated as a block and no negative distances appear; an irregular map with holes is detoured without losing coherence; a huge cost does not overflow the integer, and reconstructing with incomplete data invents no routes.

To build and run just this suite, use the `ae_weighted_search_tests` target and filter by name.

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` checks the twelve cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/WeightedSearchTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### Axonometric projection

Seven cases check the axonometric projection: with the historical basis the result matches the Plaguefront formula; the round trip across the six orientations and with zoom recovers the point with an error under one pixel, and six rotations return exactly the initial basis. The inverse matches the Plaguefront one —`q = x / 30`, `r = (y + 6h - 14q) / 28`— and depends on the height: the same pixel falls on a different point if another height is assumed. Bases that cannot be inverted are rejected with the right cause, and a very flattened but valid basis is accepted, with heights that may move nothing, like the top-down view.

To build and run just this suite, use the `ae_axonometric_tests` target and filter by name.

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` checks the seven cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/Axonometric2DTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### Menu grid

Five cases check `LayoutButtons`, which lays out the menu buttons: with no games it returns an empty grid, with no columns and no division by zero; one game takes a single centered column, at (400, 432) in the 800 × 800 window; eight games form two columns and four rows, with the fifth button —Runner in the demos menu— at (213.3, 510.2); nine add a fifth row with the last button in the first column; and from 1 to 20 games, also in a 1280 × 720 window, everything is finite, fits in the window and stays below the header. Every button stays inside the card with at least `CARD_PADDING` of margin.

To build and run just this suite, use the `ae_menu_layout_tests` target and filter by name.

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` checks the five cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/MenuLayoutTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### Project registry

Two cases check the bridge between the engine and the registry that `ae-project` generates, with a double instead of the generated table: registering the same name twice fails with an error that names it and keeps the scene already registered; and the catalog lookup by `projectId` is exact, case-sensitive and, with no row, reports that the project has no catalog.

To build and run just this suite, use the `ae_project_registry_tests` target and filter by name.

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` links the engine library and checks the two cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/ProjectRegistryTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### Engine boundary

A CMake script checks that the engine does not contain games again: it fails if there is any file in `Games/`, if `Content/` holds anything outside the engine base —configuration, font, theme, shaders, icon, background, menu music, screenshot sound and README images— or if an `Engine/` source includes the header of one of the nine games. `Save.json`, screenshots and slots are ignored because they are the user’s local files.

There is nothing to build: the check runs with `cmake -P`, so the name filter is enough.

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` checks the engine tree. `engine.boundary.detects_failure` runs the same script on a fixture with a file in `Games/` and checks that it fails, so the check cannot give a false pass.

[Check script](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Boundary/CheckEngineBoundary.cmake) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### Project generator

Seven groups of cases check the pieces of `ae-project` without creating projects:

- **Hashes and text:** SHA-256 with the official FIPS 180-4 vectors, and text escaped as ASCII literals that, once compiled, reproduce the original bytes. Names that can serve as a CMake target, such as `demos`, are recognized too.
- **Catalog:** the published one offers `minimal@1`, marks the tactical profiles as planned and no longer reserves the demo names, although a catalog can still declare legacy scenes; a broken entry is detected even if no scene uses it.
- **Resolution:** each capability appears once and after its dependencies, the order of `--enable` does not change the result, and conflicts, missing or planned modules, planned profiles and unknown versions are rejected.
- **Descriptor v1:** reserved IDs, device names, capitalization variants and IDs that do not match their file are rejected; UTF-8 texts, pairs, asset paths and `menu.order`, a whole number from 1 to 999 written between `visible` and `title`, are validated too, and a valid descriptor is written back with the same bytes.
- **Generated registry:** public and hidden scenes, escaped literals, stable bytes, and buttons in `menu.order` order, the rest after them by ID and the hidden ones left out.

To build and run just this suite, use the `ae_project_generator_tests` target and filter by name.

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` checks the cases without opening a window and links only the tool’s core, `ae_project_core`; never the engine.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/GeneratorTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### Project publishing

Nine groups of cases publish real projects, each in its own temporary directory:

- **Repeat and keep:** repeating `create` changes nothing and respects the author’s edits, and a root with its own `CMakeLists.txt` keeps it.
- **Name and order:** `--project` names the CMake project and executable of a new root, and `--order` fixes the button position; a repeated position is a conflict before anything is written, one edited by hand is caught by `validate` and `registry`, and names reserved by CMake, the engine or Windows are rejected.
- **Conflicts:** the same ID with another profile or other options, or a foreign file on a claimed path, returns an explained conflict without writing anything.
- **Interruptions:** a cut after any step leaves, on retry, a single complete project; before the descriptor no half-written CPP enters the build, and whatever the author edited in between is kept.
- **Concurrency:** two authors creating the same ID at once get one complete project or an explained conflict, and `add-part` detects concurrent writers and recovers if it is cut.
- **Registry:** `registry` writes stable bytes, hides a project’s button when `menu.visible` is `false` without removing its scene, deletes the derived files of a withdrawn descriptor and fails before publishing an invalid set.
- **Character catalog:** the descriptor’s reference is rejected while `character-2d` remains planned.

To build and run just this suite, use the `ae_project_publish_tests` target and filter by name.

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` checks the cases without opening a window.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/PublishTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### ae-project commands

A full walkthrough launches the freshly built `ae-project` as a separate process: `list --all`, `describe` and `plan`, which writes nothing and shows the position and project set by `--order` and `--project`; a `create` killed right after its fourth step, which leaves the journal without holding the lock; the retry, which recovers it with the same bytes as an uninterrupted creation; and then `add-part`, `validate --all` and `registry`. It also checks the exit codes: 2 on a conflict, with the files intact, and 1 for an ID that collides with the engine, a planned profile or an `--order` that is not a number.

To build and run just this suite, use the `ae_project_cli_tests` target and filter by name.

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` launches processes, so it carries the `integration` label instead of `headless`. The cut is triggered with the `AE_PROJECT_FAIL_AFTER_STEP` variable, which exists only for the tests. To run the three generator suites at once:

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/CliTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)
