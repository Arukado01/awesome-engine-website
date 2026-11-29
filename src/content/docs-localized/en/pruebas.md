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

Two cases check the `Config.json` load through fixtures selected with the `AE_CONFIG_CASE` variable: the `valid` scenario covers a complete file with two games and a 60 FPS limit; the `minimal` scenario confirms the default values, including 120 FPS and a 24 px cursor.

To build and run just this suite, use the `ae_engine_config_tests` target and filter by name.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

The `core.engine_config.valid` and `core.engine_config.minimal` cases run without opening a window, each from its fixture in `Tests/Fixtures/Config`.

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/d20cf006b765bbc7c9f09c2726d99e5f34746610/Tests/Core/EngineConfigTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/d20cf006b765bbc7c9f09c2726d99e5f34746610/Tests/CMakeLists.txt)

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

Unlike the other suites, `core.resource_manager` creates textures and glyphs with OpenGL. That is why it carries the `integration` and `graphics` labels instead of `headless`. To run only the tests that do not need graphics, filter by label:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Test source](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [CTest registration](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)
