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

Cinco casos comprueban la carga de `Config.json` mediante fixtures seleccionados con la variable `AE_CONFIG_CASE`: el escenario `valid` cubre un archivo completo con dos juegos y límite de 60 FPS; el escenario `minimal` confirma los valores por defecto, incluidos 120 FPS y cursor de 24 px; `invalid` lee un JSON cortado: el diagnóstico señala dónde se rompe y el arranque no lanza una excepción; `types` genera un diagnóstico por campo con su nombre y su causa, y conserva lo válido; y `missing` arranca sin `Config.json`: un diagnóstico indica la ruta y el motor usa los valores por defecto. En los cinco, la entrada que aporta el registro generado —aquí un doble, `ProjectRegistryStub.cpp`— queda en el menú detrás de las de `Config.json`.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_engine_config_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Los cinco casos se ejecutan sin abrir una ventana. Cada uno lee el `Content/Config.json` de su carpeta en `Tests/Fixtures/Config`, salvo `missing`, que arranca desde la raíz de esa carpeta, donde no hay `Content/`.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/Core/EngineConfigTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/CMakeLists.txt)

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

A diferencia de las demás suites, `core.resource_manager` crea texturas y glifos con OpenGL. Por eso lleva las etiquetas `integration` y `graphics` en lugar de `headless`. Para ejecutar solo las pruebas `headless`, que no necesitan gráficos, filtra por etiqueta:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)

### Entrada y flancos

Diecinueve casos comprueban InputManager sin abrir una ventana:

- **Flancos:** `Pressed` sigue significando el nivel actual de cualquiera de los controles enlazados; mantener pulsado dispara un solo flanco, soltar dispara el de salida, y pulsar y soltar entre dos frames también se observa. Varias pulsaciones en el mismo frame emiten la acción una sola vez, y con dos teclas enlazadas la segunda no repite el flanco mientras la primera sigue pulsada.
- **Dispositivos:** ratón y mando generan flancos con sus eventos, igual que el teclado; desconectar el mando con el botón pulsado suelta la acción, y los ejes generan flancos al cruzar el umbral en los dos sentidos.
- **Rueda:** los giros del frame se suman, vertical y horizontal van separados y todo vuelve a cero en el frame siguiente.
- **Pausa:** con el menú abierto o sin foco todo responde en neutro y lo que llega no se guarda; al volver, una pulsación nueva sí es un flanco, y soltar durante la pausa nunca lo es. Repetir `SetPaused` con el mismo valor no borra nada.
- **Enlaces:** enlazar un control que ya está pulsado no genera un flanco falso, un control sin enlace no activa ninguna acción, y `Clear` quita bindings, flancos y rueda para que la escena siguiente empiece limpia. Un flanco no sobrevive a un frame en que la escena no se actualiza.
- **Ratón relativo:** el movimiento se suma en el frame, vuelve a cero en el siguiente y es neutro en pausa. El constructor por defecto lee el hardware real sin necesidad de ventana.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_input_manager_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` comprueba los diecinueve casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/InputManagerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

### Cambio de escenas

Cuatro casos comprueban la validación de nombres en SceneManager: sin registro se acepta cualquier nombre, como antes, y el primer cambio del frame gana; con registro, un nombre desconocido se rechaza sin bloquear un cambio válido del mismo frame; el nombre distingue mayúsculas, de modo que `runner` no es `Runner`; y reiniciar antes de la primera escena no programa un nombre vacío.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_scene_manager_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` comprueba los cuatro casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/SceneManagerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

### Confirmación de pantalla

Ocho casos comprueban el cambio de pantalla con confirmación: confirmar antes del plazo deja el modo nuevo y no queda nada pendiente; cancelar devuelve el modo anterior, y dejar vencer el plazo también revierte, aunque antes del plazo no pasa nada. Con el juego en pausa solo avanza el reloj real, así que el plazo vence igual. Una segunda petición antes de confirmar conserva el último modo confirmado, y sin nada pendiente confirmar, cancelar o vencer no devuelve nada. El modo se guarda en `Save.json`: el formato hace la ida y vuelta y el que ya existe en los guardados se lee, mientras que un valor con otro formato no se interpreta y el motor se queda en ventana.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_display_settings_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` comprueba los ocho casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/DisplaySettingsTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

### Ajuste de la vista

Seis casos comprueban el encaje del contenido en la ventana: sin escala entera el encaje es idéntico al de antes en cualquier tamaño; con escala entera el contenido mide un múltiplo exacto del diseño y empieza en un píxel entero; si el diseño no cabe ni a escala 1 se usa el encaje fraccionario de siempre, y una ventana minimizada devuelve la vista por defecto sin dividir entre cero. El picking funciona en los dos modos —las esquinas y el centro del contenido son las coordenadas de diseño— y un diseño no cuadrado respeta el eje más corto.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_view_fit_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` comprueba los seis casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/ViewFitTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

### Rejilla hexagonal

Seis casos comprueban las utilidades de rejilla hexagonal: la distancia cúbica es cero consigo misma, simétrica y con el valor esperado; los vecinos siguen el orden histórico, todos distintos y a un paso; un giro lleva cada dirección a la siguiente del orden, seis giros vuelven al inicio, los negativos van al revés y la distancia al origen no cambia. El giro de posiciones continuas coincide con el de casillas, y las casillas se ordenan por `q` y luego por `r`, el desempate de las búsquedas.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_hex_grid_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` comprueba los seis casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/HexGridTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

### Búsqueda ponderada

Doce casos comprueban la búsqueda con costes sobre la rejilla: un empate de dos rutas lo gana el orden histórico y dos ejecuciones dan lo mismo; cada casilla alcanzable tiene una ruta continua cuyo coste coincide con el registrado; una casilla bloqueada obliga a rodear y la ruta nunca la pisa, y una casilla aislada existe pero no se alcanza, de modo que un destino inaccesible se rechaza. El radio cero devuelve solo la casilla de inicio con coste cero; un presupuesto insuficiente deja el destino a coste 3 fuera con 2 y dentro con 3; los costes por unidad frenan a la infantería en el bosque y no al jinete, y cada uno elige su ruta. Un coste cero está permitido y termina la búsqueda; un coste negativo se trata como bloqueo y no aparecen distancias negativas; un mapa irregular con huecos se rodea sin perder coherencia; un coste enorme no desborda el entero, y reconstruir con datos incompletos no inventa rutas.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_weighted_search_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` comprueba los doce casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/WeightedSearchTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

### Proyección axonométrica

Siete casos comprueban la proyección axonométrica: con la base histórica el resultado coincide con la fórmula de Plaguefront; la ida y vuelta en las seis orientaciones y con zoom recupera el punto con error menor de un píxel, y seis giros devuelven exactamente la base inicial. La inversa coincide con la de Plaguefront —`q = x / 30`, `r = (y + 6h - 14q) / 28`— y depende de la altura: el mismo píxel cae en otro punto si se supone otra altura. Las bases que no se pueden invertir se rechazan con la causa correcta, y una base muy aplanada pero válida se acepta, con alturas que pueden no mover nada, como la vista cenital.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_axonometric_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` comprueba los siete casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/Axonometric2DTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

### Rejilla del menú

Cinco casos comprueban `LayoutButtons`, que reparte los botones del menú: sin juegos devuelve una rejilla vacía, sin columnas ni divisiones entre cero; un juego ocupa una sola columna centrada, en (400, 432) con la ventana de 800 × 800; ocho juegos forman dos columnas y cuatro filas, con el quinto botón —Runner en el menú de las demos— en (213.3, 510.2); nueve añaden una quinta fila con el último botón en la primera columna; y de 1 a 20 juegos, también con una ventana de 1280 × 720, todo es finito, cabe en la ventana y queda bajo el encabezado. Cada botón queda dentro de la tarjeta con al menos `CARD_PADDING` de margen.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_menu_layout_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` comprueba los cinco casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/MenuLayoutTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

### Registro de proyectos

Dos casos comprueban el puente entre el motor y el registro que genera `ae-project`, con un doble en lugar de la tabla generada: registrar dos veces el mismo nombre falla con un error que lo nombra y conserva la escena ya registrada; y la búsqueda de catálogo por `projectId` es exacta, distingue mayúsculas y, sin fila, indica que el proyecto no tiene catálogo.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_project_registry_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` enlaza la biblioteca del motor y comprueba los dos casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/ProjectRegistryTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

### Frontera del motor

Un script de CMake comprueba que el motor no vuelve a contener juegos: falla si hay cualquier archivo en `Games/`, si `Content/` guarda algo fuera de la base del motor —configuración, fuente, tema, shaders, icono, fondo, música del menú, sonido de captura e imágenes del README— o si una fuente de `Engine/` incluye la cabecera de uno de los nueve juegos. `Save.json`, las capturas y los slots se ignoran porque son archivos locales del usuario.

No hay nada que compilar: la comprobación se ejecuta con `cmake -P`, así que basta con el filtro por nombre.

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` revisa el árbol del motor. `engine.boundary.detects_failure` ejecuta el mismo script sobre un fixture con un archivo en `Games/` y comprueba que falle, para que la comprobación no pueda dar un falso verde.

[Script de la comprobación](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Boundary/CheckEngineBoundary.cmake) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

### Generador de proyectos

Siete grupos de casos comprueban las piezas de `ae-project` sin crear proyectos:

- **Huellas y textos:** SHA-256 con los vectores oficiales de FIPS 180-4, y textos escapados como literales ASCII que, una vez compilados, reproducen los bytes originales. También se reconocen los nombres que sirven de target de CMake, como `demos`.
- **Catálogo:** el publicado ofrece `minimal@1`, marca como planificados los perfiles tácticos y ya no reserva los nombres de las demos, aunque un catálogo puede seguir declarando escenas heredadas; una ficha rota se detecta aunque ninguna escena la use.
- **Resolución:** cada capacidad aparece una sola vez y después de sus dependencias, el orden de `--enable` no cambia el resultado, y se rechazan los conflictos, los módulos ausentes o planificados, los perfiles planificados y las versiones desconocidas.
- **Descriptor v1:** se rechazan los ID reservados, los nombres de dispositivo, las variantes de capitalización y los que no coinciden con su archivo; también se validan los textos UTF-8, los pares, las rutas de assets y `menu.order`, un entero de 1 a 999 que se escribe entre `visible` y `title`, y un descriptor válido se vuelve a escribir con los mismos bytes.
- **Registro generado:** escenas públicas y ocultas, literales escapados, bytes estables y botones en el orden de `menu.order`, con el resto detrás por ID y sin los ocultos.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_project_generator_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` comprueba los casos sin abrir una ventana y solo enlaza el núcleo de la herramienta, `ae_project_core`; nunca el motor.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/GeneratorTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

### Publicación de proyectos

Nueve grupos de casos publican proyectos reales, cada uno en su propio directorio temporal:

- **Repetir y conservar:** repetir `create` no cambia nada y respeta las ediciones del autor, y una raíz con su propio `CMakeLists.txt` lo mantiene.
- **Nombre y orden:** `--project` nombra el proyecto CMake y el ejecutable de una raíz nueva, y `--order` fija la posición del botón; una posición repetida es un conflicto antes de escribir, la que se edita a mano la detectan `validate` y `registry`, y se rechazan los nombres que CMake, el motor o Windows reservan.
- **Conflictos:** el mismo ID con otro perfil u otras opciones, o un archivo ajeno en una ruta reclamada, devuelve un conflicto explicado sin escribir nada.
- **Interrupciones:** un corte tras cualquier paso deja, al reintentar, un único proyecto completo; antes del descriptor ningún CPP a medias entra en el build, y lo que el autor editó entretanto se conserva.
- **Concurrencia:** dos autores que crean el mismo ID a la vez obtienen un proyecto completo o un conflicto explicado, y `add-part` detecta escritores concurrentes y se recupera si se corta.
- **Registro:** `registry` escribe bytes estables, oculta el botón de un proyecto con `menu.visible` en `false` sin retirar su escena, elimina los derivados de un descriptor retirado y falla antes de publicar un conjunto inválido.
- **Catálogo de personajes:** la referencia del descriptor se rechaza mientras `character-2d` siga planificada.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_project_publish_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` comprueba los casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/PublishTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

### Órdenes de ae-project

Un recorrido completo lanza el `ae-project` recién compilado como un proceso más: `list --all`, `describe` y `plan`, que no escribe nada y muestra la posición y el proyecto que fijan `--order` y `--project`; un `create` cortado en seco tras su cuarto paso, que deja el diario sin retener el bloqueo; el reintento, que lo recupera con los mismos bytes que una creación sin cortes; y después `add-part`, `validate --all` y `registry`. También comprueba los códigos de salida: 2 ante un conflicto, con los archivos intactos, y 1 ante un ID que choca con el motor, un perfil planificado o un `--order` que no es un número.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_project_cli_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` lanza procesos, así que lleva la etiqueta `integration` en lugar de `headless`. El corte se provoca con la variable `AE_PROJECT_FAIL_AFTER_STEP`, que existe solo para las pruebas. Para ejecutar las tres suites del generador a la vez:

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/CliTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)
