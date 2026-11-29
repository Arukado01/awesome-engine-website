---
title: Pruebas del motor
description: Cómo ejecutar las pruebas del motor con CMake y CTest y consultar qué cubre cada suite.
order: 10
category: Pruebas
---

## Compilar y ejecutar las pruebas

Desde la raíz del repositorio, configura CMake con las pruebas habilitadas, compila y ejecuta CTest.

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON
cmake --build Build --parallel
ctest --test-dir Build --output-on-failure --no-tests=error
```

## Suites disponibles

### Colisiones 2D

Seis casos cubren intersección, cajas separadas, solapamiento inicial, impacto durante el movimiento, barrido sin impacto y contacto en una esquina.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_collision_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_collision_tests --parallel
ctest --test-dir Build -R '^core[.]collision(\.|$)' --output-on-failure --no-tests=error
```

Para ejecutar solo el test principal (sin el test negativo), usa `-R '^core[.]collision$'`.

`core.collision` comprueba los seis casos sin abrir una ventana. `core.collision.detects_failure` fuerza un fallo con `AE_TEST_FORCE_FAIL` y comprueba que el ejecutable devuelva un código distinto de cero.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/Core/CollisionTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/CMakeLists.txt)

### Animación de sprites

Diez casos cubren el estado inicial, el avance de cuadros, el bucle completo, la finalización del modo `Once`, la pausa y la reanudación, el reinicio, la cancelación del avance desde un callback, el rectángulo de cada cuadro, los parámetros inválidos y el cambio de modo.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_sprite_animator_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` comprueba los diez casos sin abrir una ventana: reproduce en modo `Loop` y `Once`, conserva la fracción de cuadro durante la pausa, ignora duraciones o velocidades inválidas y calcula el rectángulo del cuadro activo con `FrameRect`.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/Core/SpriteAnimatorTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/CMakeLists.txt)

### Guardado y persistencia

Veintitrés casos comprueban SaveManager, cada uno en un directorio temporal propio:

- **Claves:** el arranque sin archivo o con un archivo vacío, las claves que se conservan al modificar y el borrado entre varias claves. Borrar la última clave y `Clear` se conservan al reabrir.
- **Escritura:** `Flush` escribe en el momento y no toca el disco si no hay cambios pendientes. Un `Save.json` con el formato anterior se vuelve a escribir igual, byte a byte.
- **Fallos:** un `Save.json` dañado, truncado o que no contiene un objeto se conserva sin sobrescribir, y el temporal que deja un cierre brusco nunca se lee. Si no se puede escribir el temporal o el bloqueo está ocupado, el guardado anterior queda intacto. Un texto que no es UTF-8 devuelve un error sin cerrar el programa.
- **Slots:** documentos con versión separados de `Save.json`, versiones antiguas y futuras, slots dañados, bloqueo por slot y nombres no admitidos. El último caso comprueba que, con otra carpeta raíz, todo se guarda dentro de ella.

Dos casos solo se compilan en Windows: una sustitución que falla porque el archivo es de solo lectura o está abierto en otro programa, y un `Save.json` que existe pero no se puede leer. En ambos, el archivo anterior se conserva.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_save_manager_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` comprueba los casos sin abrir una ventana y nunca toca tu `Content/Save.json` real.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/Core/SaveManagerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/CMakeLists.txt)

### Configuración del motor

Dos casos comprueban la carga de `Config.json` mediante fixtures seleccionados con la variable `AE_CONFIG_CASE`: el escenario `valid` cubre un archivo completo con dos juegos y límite de 60 FPS; el escenario `minimal` confirma los valores por defecto, incluidos 120 FPS y cursor de 24 px.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_engine_config_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Los casos `core.engine_config.valid` y `core.engine_config.minimal` se ejecutan sin abrir una ventana, cada uno desde su fixture en `Tests/Fixtures/Config`.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/d20cf006b765bbc7c9f09c2726d99e5f34746610/Tests/Core/EngineConfigTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/d20cf006b765bbc7c9f09c2726d99e5f34746610/Tests/CMakeLists.txt)

### Caché de recursos

Cuatro casos comprueban ResourceManager con archivos preparados en un directorio temporal:

- Una textura que falta o está dañada devuelve `nullptr` en cada intento y se carga en cuanto el archivo se repara.
- El mismo nombre entrega siempre el mismo puntero, aunque entren decenas de texturas más, y una textura en caché no vuelve a leer el disco.
- Las fuentes cumplen el mismo contrato y siguen generando glifos después de entrar en la caché.
- Los sonidos, que ya reintentaban las cargas fallidas, quedan cubiertos como regresión.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_resource_manager_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

A diferencia de las demás suites, `core.resource_manager` crea texturas y glifos con OpenGL. Por eso lleva las etiquetas `integration` y `graphics` en lugar de `headless`. Para ejecutar solo las pruebas que no necesitan gráficos, filtra por etiqueta:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)
