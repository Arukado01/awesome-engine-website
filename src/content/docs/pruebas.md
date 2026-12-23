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

Las suites del editor y de CharacterLab existen con `AE_BUILD_EDITOR`, activada cuando el motor es el proyecto principal. Las de red solo existen con la red opcional:

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON -DAE_ENABLE_LAN=ON
```

Así, en Windows, CTest registra 137 pruebas. Algunas suites solo se compilan en Windows, y su sección lo indica. Las de red escuchan y envían solo en `127.0.0.1`; únicamente las muestras opcionales salen a internet, y solo con `AE_TEST_NETWORK=1`.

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

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/CollisionTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Animación de sprites

Diez casos cubren el estado inicial, el avance de cuadros, el bucle completo, la finalización del modo `Once`, la pausa y la reanudación, el reinicio, la cancelación del avance desde un callback, el rectángulo de cada cuadro, los parámetros inválidos y el cambio de modo.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_sprite_animator_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` comprueba los diez casos sin abrir una ventana: reproduce en modo `Loop` y `Once`, conserva la fracción de cuadro durante la pausa, ignora duraciones o velocidades inválidas y calcula el rectángulo del cuadro activo con `FrameRect`.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SpriteAnimatorTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Guardado y persistencia

Veinticinco casos comprueban SaveManager, cada uno en un directorio temporal propio:

- **Claves:** el arranque sin archivo o con un archivo vacío, las claves que se conservan al modificar y el borrado entre varias claves. Borrar la última clave y `Clear` se conservan al reabrir.
- **Escritura:** `Flush` escribe en el momento y no toca el disco si no hay cambios pendientes. Un `Save.json` con el formato anterior se vuelve a escribir igual, byte a byte.
- **Fallos:** un `Save.json` dañado, truncado o que no contiene un objeto se conserva sin sobrescribir, y el temporal que deja un cierre brusco nunca se lee. Si no se puede escribir el temporal o el bloqueo está ocupado, el guardado anterior queda intacto. Un texto que no es UTF-8 devuelve un error sin cerrar el programa.
- **Slots:** documentos con versión separados de `Save.json`, versiones antiguas y futuras, slots dañados, bloqueo por slot y nombres no admitidos. Con otra carpeta raíz, todo se guarda dentro de ella.
- **Consultas:** las herramientas leen las claves en memoria, lo pendiente de escribir y los slots sin tocar el disco.

Tres casos solo se compilan en Windows: una sustitución que falla porque el archivo es de solo lectura o está abierto en otro programa, un `Save.json` que otro programa abre solo un instante, como un antivirus que analiza lo recién escrito, y un `Save.json` que existe pero no se puede leer. Si la sustitución falla o el archivo no se puede leer, el anterior se conserva; si otro programa lo abre un instante, el guardado espera a que lo suelte.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_save_manager_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` comprueba los casos sin abrir una ventana y nunca toca tu `Content/Save.json` real.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SaveManagerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Configuración del motor

Cinco casos comprueban la carga de `Config.json` mediante fixtures seleccionados con la variable `AE_CONFIG_CASE`: el escenario `valid` cubre un archivo completo con dos juegos y límite de 60 FPS; el escenario `minimal` confirma los valores por defecto, incluidos 120 FPS y cursor de 24 px; `invalid` lee un JSON cortado: el diagnóstico señala dónde se rompe y el arranque no lanza una excepción; `types` genera un diagnóstico por campo con su nombre y su causa, y conserva lo válido; y `missing` arranca sin `Config.json`: un diagnóstico indica la ruta y el motor usa los valores por defecto. En los cinco, la entrada que aporta el registro generado —aquí un doble, `ProjectRegistryStub.cpp`— queda en el menú detrás de las de `Config.json`.

El escenario `valid` comprueba además la escena inicial y el tamaño mínimo de la ventana que declara el proyecto, opcionales y diagnosticados si están mal escritos; el título, que se decodifica como UTF-8; y que `EngineConfig::Parse`, lo que usaría una herramienta, lee el mismo archivo igual que el motor sin tocar `gConfig`.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_engine_config_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Los cinco casos se ejecutan sin abrir una ventana. Cada uno lee el `Content/Config.json` de su carpeta en `Tests/Fixtures/Config`, salvo `missing`, que arranca desde la raíz de esa carpeta, donde no hay `Content/`.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/EngineConfigTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Carpeta de arranque

Dos suites comprueban dónde se sitúa un ejecutable al arrancar. `core.launch_folder` conoce la ruta de su propio ejecutable y, lanzado desde otra carpeta, solo entra en la suya si tiene al lado lo que se le pide; un nombre vacío o una ruta absoluta no cuentan, y entrar otra vez no cambia nada. `core.runner_start.own` y `core.runner_start.bare` enlazan el arranque del runner como un juego y se lanzan desde una carpeta con otro `Content/`: el que tiene su `Content/` al lado se sitúa en su carpeta y lee su `Config.json`; el que no lo tiene, como el ejecutable mínimo del motor, sigue en la carpeta desde la que se lanzó y lee el de ella.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_launch_folder_tests`, `ae_runner_start_own_tests` y `ae_runner_start_bare_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_launch_folder_tests ae_runner_start_own_tests ae_runner_start_bare_tests --parallel
ctest --test-dir Build -R '^core[.](launch_folder|runner_start)' --output-on-failure --no-tests=error
```

Las tres pruebas son `headless`: no abren ninguna ventana.

[LaunchFolderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/LaunchFolderTests.cpp) · [RunnerStartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/RunnerStartTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Caché de recursos

Seis casos comprueban ResourceManager con archivos preparados en un directorio temporal:

- Una textura que falta o está dañada devuelve `nullptr` en cada intento y se carga en cuanto el archivo se repara.
- El mismo nombre entrega siempre el mismo puntero, aunque entren decenas de texturas más, y una textura en caché no vuelve a leer el disco.
- Las fuentes cumplen el mismo contrato y siguen generando glifos después de entrar en la caché.
- Los sonidos, que ya reintentaban las cargas fallidas, quedan cubiertos como regresión.
- Las herramientas ven solo lo que entró en la caché, ordenado, y consultarlo no carga nada.
- El cursor del motor usa su propia textura si la carpeta la tiene y, si no, el icono; el icono de ventana de un proyecto no cambia el cursor.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_resource_manager_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

`core.resource_manager` crea texturas y glifos con OpenGL. Por eso lleva las etiquetas `integration` y `graphics` en lugar de `headless`, como las demás suites que necesitan gráficos. Para ejecutar solo las pruebas `headless`, que no necesitan gráficos, filtra por etiqueta:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/ResourceManagerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Entrada y flancos

Treinta casos comprueban InputManager sin abrir una ventana:

- **Flancos:** `Pressed` sigue significando el nivel actual de cualquiera de los controles enlazados; mantener pulsado dispara un solo flanco, soltar dispara el de salida, y pulsar y soltar entre dos frames también se observa. Varias pulsaciones en el mismo frame emiten la acción una sola vez, y con dos teclas enlazadas la segunda no repite el flanco mientras la primera sigue pulsada.
- **Dispositivos:** ratón y mando generan flancos con sus eventos, igual que el teclado; desconectar el mando con el botón pulsado suelta la acción, y los ejes generan flancos al cruzar el umbral en los dos sentidos.
- **Rueda:** los giros del frame se suman, vertical y horizontal van separados y todo vuelve a cero en el frame siguiente.
- **Pausa:** con el menú abierto o sin foco todo responde en neutro y lo que llega no se guarda; al volver, una pulsación nueva sí es un flanco, y soltar durante la pausa nunca lo es. Repetir `SetPaused` con el mismo valor no borra nada.
- **Enlaces:** enlazar un control que ya está pulsado no genera un flanco falso, un control sin enlace no activa ninguna acción, y `Clear` quita bindings, flancos y rueda para que la escena siguiente empiece limpia. Un flanco no sobrevive a un frame en que la escena no se actualiza.
- **Ratón relativo:** el movimiento se suma en el frame, vuelve a cero en el siguiente y es neutro en pausa. El constructor por defecto lee el hardware real sin necesidad de ventana.
- **Mando:** las preferencias se ajustan a su intervalo y hacen la ida y vuelta con `Save.json`, donde un campo mal escrito invalida el valor. El perfil `Auto` elige por el fabricante y el que fija el jugador vale para cualquier mando. Donde el perfil no tiene botón para L2 y R2, se leen de su eje, y los gatillos que el sistema da por separado, como XInput con un mando de Xbox, se pulsan a la vez aunque en Z se anulen.
- **Ayudas y palancas:** se sabe con qué se dio la última orden, para enseñar las ayudas del teclado o las del mando, y qué mando está en uso. La dirección de menú da un pulso al inclinar la palanca, otro tras la espera inicial y uno por intervalo; la palanca del cursor queda en reposo dentro de la zona muerta, y el eje de un mando concreto va de -1 a 1 con la zona muerta del jugador y queda en neutro en pausa.
- **Consultas:** las herramientas leen cada control enlazado, ordenado por acción, y el estado en neutro.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_input_manager_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` comprueba los treinta casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/InputManagerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Cambio de escenas

Seis casos comprueban SceneManager. Cuatro validan los nombres: sin registro se acepta cualquier nombre, como antes, y el primer cambio del frame gana; con registro, un nombre desconocido se rechaza sin bloquear un cambio válido del mismo frame; el nombre distingue mayúsculas, de modo que `runner` no es `Runner`; y reiniciar antes de la primera escena no programa un nombre vacío. Los otros dos comprueban que, por defecto, la pausa y el cierre son del motor —la escena pide los suyos y el motor los recupera al cambiar de escena— y que salir se pide y queda pendiente hasta que el motor lo atiende, sin cambiar la escena.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_scene_manager_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` comprueba los seis casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SceneManagerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Confirmación de pantalla

Diecisiete casos comprueban el cambio de pantalla con confirmación y lo que se guarda de él: confirmar antes del plazo deja el modo nuevo y no queda nada pendiente; cancelar devuelve el modo anterior, y dejar vencer el plazo también revierte, aunque antes del plazo no pasa nada. Con el juego en pausa solo avanza el reloj real, así que el plazo vence igual. Una segunda petición antes de confirmar conserva el último modo confirmado, y sin nada pendiente confirmar, cancelar o vencer no devuelve nada. El modo se guarda en `Save.json`: el formato hace la ida y vuelta y el que ya existe en los guardados se lee, mientras que un valor con otro formato no se interpreta y el motor se queda en ventana.

Cada modo guarda su tamaño, un tamaño mal escrito invalida el valor entero y los guardados de antes no cambian; sin bordes se guarda solo si lo es. Los tamaños de ventana que se ofrecen son los habituales que caben en el escritorio, más el de diseño y el del escritorio, sin repetir y de menor a mayor; las resoluciones de pantalla completa son las del sistema que llegan al mínimo, con la del escritorio, y un modo pedido se ajusta a lo que la ventana admite. El ritmo también se guarda —la sincronización vertical siempre y el límite de FPS solo si se eligió—: uno con otro formato no se aplica y se arranca con el del proyecto, y con la sincronización vertical no se pone ningún límite.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_display_settings_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` comprueba los diecisiete casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/DisplaySettingsTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Ajuste de la vista

Once casos comprueban el encaje del contenido en la ventana: sin escala entera el encaje es idéntico al de antes en cualquier tamaño; con escala entera el contenido mide un múltiplo exacto del diseño y empieza en un píxel entero; si el diseño no cabe ni a escala 1 se usa el encaje fraccionario de siempre, y una ventana minimizada devuelve la vista por defecto sin dividir entre cero. El picking funciona en los dos modos —las esquinas y el centro del contenido son las coordenadas de diseño— y un diseño no cuadrado respeta el eje más corto.

Con el diseño extendido toda la ventana es contenido: el lado que encaja mide lo que el diseño y el otro crece, y con escala entera cada unidad de diseño ocupa un número entero de píxeles. Extender se pide: por defecto el encaje es el de siempre, con bandas, y una ventana sin área tampoco divide entre cero al extender. La interfaz del motor lleva bandas salvo que la escena extienda su diseño y también su interfaz; entonces usa la misma vista que la escena.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_view_fit_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` comprueba los once casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Graphics/ViewFitTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Ventana y modos de pantalla

Diez casos comprueban WindowManager: lo que una escena pide de la ventana y lo que el motor le cuenta, con el motor simulado por la prueba. Sin que el motor diga nada, el gestor no admite peticiones, como ocurre con la ventana de un anfitrión. Lo que el motor aplica se ve y la revisión solo cambia cuando cambia algo. La pantalla completa se pide con el modo entero y cada modo conserva su tamaño; maximizar es cosa de la ventana, y fijar un tamaño la devuelve a ventana normal. Dos peticiones del mismo frame se suman, un cambio a prueba lo ve y lo responde la escena, sin bordes es una forma de ventana sin maximizar, y la sincronización vertical y el límite de FPS se piden aparte del modo.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_window_manager_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_window_manager_tests --parallel
ctest --test-dir Build -R '^core[.]window_manager(\.|$)' --output-on-failure --no-tests=error
```

`core.window_manager` comprueba los diez casos sin abrir una ventana. `core.window_manager.detects_failure` fuerza un fallo con `AE_TEST_FORCE_FAIL` y comprueba que el ejecutable devuelva un código distinto de cero.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/WindowManagerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Superficie de presentación

Cinco casos comprueban cómo se presenta el juego en una superficie que no es toda la ventana, como el panel de un anfitrión, con un destino falso del que SFML solo usa el tamaño. En cada superficie el encaje queda centrado y sin deformar, y un punto de diseño va y vuelve con un píxel de error como mucho. Una superficie que ocupa toda la ventana deja el encaje de siempre, una ventana minimizada no cambia la vista ni divide entre cero, y una superficie sin área deja un viewport finito y vacío. La interfaz extendida llena la superficie, también en el panel de un anfitrión, y lleva cada punto al píxel de la escena, como el cursor del motor.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_presentation_surface_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_presentation_surface_tests --parallel
ctest --test-dir Build -R '^graphics[.]presentation_surface$' --output-on-failure --no-tests=error
```

`graphics.presentation_surface` comprueba los cinco casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Graphics/PresentationSurfaceTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Anfitrión y atajos del motor

Dos suites de lógica pura comprueban lo que el motor deja decidir a quien lo aloja y a la escena:

- `core.engine_host`, dieciocho casos: el anfitrión por defecto es el juego independiente, con ventana propia, menú y cursor del motor, y cada costura que redefine otro anfitrión se consulta a través de la base. La pausa por defecto para escena y entrada juntas; sin pausar el reloj sin foco, la escena sigue y solo la entrada queda en neutro. La reproducción en pausa avanza un `Update` por cada paso pedido, con el delta de un frame al límite de FPS, y detenerla descarta los pasos. Los eventos del ratón y del tacto pasan al origen de la textura, y el filtro de repeticiones deja pasar la primera pulsación de cada tecla y su carácter, pero no las repeticiones.
- `core.engine_shortcuts`, seis casos: por defecto los atajos son los de siempre. Una escena que atiende su pausa recibe Esc, R, M, Start y Select sin que el motor haga nada con ellos, salvo con un cambio de pantalla sin confirmar, cuya pregunta manda. Cerrar la ventana cierra el motor, salvo que la escena pida decidirlo ella, y una escena que hace ella la pregunta del cambio de pantalla recibe Enter, Esc y Start.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_engine_host_tests` y `ae_engine_shortcuts_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_engine_host_tests ae_engine_shortcuts_tests --parallel
ctest --test-dir Build -R '^core[.]engine_(host|shortcuts)$' --output-on-failure --no-tests=error
```

Las dos son `headless`: no abren ninguna ventana ni arrancan el motor.

[EngineHostTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/EngineHostTests.cpp) · [EngineShortcutsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/EngineShortcutsTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Rejilla hexagonal

Seis casos comprueban las utilidades de rejilla hexagonal: la distancia cúbica es cero consigo misma, simétrica y con el valor esperado; los vecinos siguen el orden histórico, todos distintos y a un paso; un giro lleva cada dirección a la siguiente del orden, seis giros vuelven al inicio, los negativos van al revés y la distancia al origen no cambia. El giro de posiciones continuas coincide con el de casillas, y las casillas se ordenan por `q` y luego por `r`, el desempate de las búsquedas.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_hex_grid_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` comprueba los seis casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Navigation/HexGridTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Búsqueda ponderada

Doce casos comprueban la búsqueda con costes sobre la rejilla: un empate de dos rutas lo gana el orden histórico y dos ejecuciones dan lo mismo; cada casilla alcanzable tiene una ruta continua cuyo coste coincide con el registrado; una casilla bloqueada obliga a rodear y la ruta nunca la pisa, y una casilla aislada existe pero no se alcanza, de modo que un destino inaccesible se rechaza. El radio cero devuelve solo la casilla de inicio con coste cero; un presupuesto insuficiente deja el destino a coste 3 fuera con 2 y dentro con 3; los costes por unidad frenan a la infantería en el bosque y no al jinete, y cada uno elige su ruta. Un coste cero está permitido y termina la búsqueda; un coste negativo se trata como bloqueo y no aparecen distancias negativas; un mapa irregular con huecos se rodea sin perder coherencia; un coste enorme no desborda el entero, y reconstruir con datos incompletos no inventa rutas.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_weighted_search_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` comprueba los doce casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Navigation/WeightedSearchTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Proyección axonométrica

Siete casos comprueban la proyección axonométrica: con la base histórica el resultado coincide con la fórmula de Plaguefront; la ida y vuelta en las seis orientaciones y con zoom recupera el punto con error menor de un píxel, y seis giros devuelven exactamente la base inicial. La inversa coincide con la de Plaguefront —`q = x / 30`, `r = (y + 6h - 14q) / 28`— y depende de la altura: el mismo píxel cae en otro punto si se supone otra altura. Las bases que no se pueden invertir se rechazan con la causa correcta, y una base muy aplanada pero válida se acepta, con alturas que pueden no mover nada, como la vista cenital.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_axonometric_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` comprueba los siete casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Graphics/Axonometric2DTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Rejilla del menú

Cinco casos comprueban `LayoutButtons`, que reparte los botones del menú: sin juegos devuelve una rejilla vacía, sin columnas ni divisiones entre cero; un juego ocupa una sola columna centrada, en (400, 432) con la ventana de 800 × 800; ocho juegos forman dos columnas y cuatro filas, con el quinto botón —Runner en el menú de las demos— en (213.3, 510.2); nueve añaden una quinta fila con el último botón en la primera columna; y de 1 a 20 juegos, también con una ventana de 1280 × 720, todo es finito, cabe en la ventana y queda bajo el encabezado. Cada botón queda dentro de la tarjeta con al menos `CARD_PADDING` de margen.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_menu_layout_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` comprueba los cinco casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/MenuLayoutTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Registro de proyectos

Dos casos comprueban el puente entre el motor y el registro que genera `ae-project`, con un doble en lugar de la tabla generada: registrar dos veces el mismo nombre falla con un error que lo nombra y conserva la escena ya registrada; y la búsqueda de catálogo por `projectId` es exacta, distingue mayúsculas y, sin fila, indica que el proyecto no tiene catálogo.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_project_registry_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` enlaza la biblioteca del motor y comprueba los dos casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/ProjectRegistryTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Consultas de los gestores

Cuatro casos comprueban las consultas de solo lectura que los paneles del editor hacen a los gestores, sin cambiar nada: la pausa se lee del reloj de juego; los grupos de audio vivos y sus fuentes coinciden con lo que ven las propias fuentes, y un grupo cerrado deja de contar; cada animador vivo da su grupo, clip, cuadro, velocidad y pausa; y las partículas vivas nunca pasan del cupo que se lee.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_manager_queries_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_manager_queries_tests --parallel
ctest --test-dir Build -R '^core[.]manager_queries(\.|$)' --output-on-failure --no-tests=error
```

`core.manager_queries` crea fuentes de sonido y abre el dispositivo de audio, así que lleva la etiqueta `integration`. `core.manager_queries.detects_failure` fuerza un fallo con `AE_TEST_FORCE_FAIL` y comprueba que el ejecutable lo devuelva.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/ManagerQueriesTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### El motor en marcha

Tres suites arrancan un `Engine` de verdad en una ventana hija de otra que nunca se muestra, así que no aparece nada ni se roba el foco:

- `core.scene_service`, seis casos: el motor llama a `OnService` en cada iteración también sin foco, con la pausa abierta y con la reproducción en pausa o detenida, y `GetRealDeltaTime` da segundos reales, acotados a 1.
- `core.interface_dialogs`: con `RenderPolicy::extendInterface`, la interfaz TGUI ocupa el diseño extendido de la escena y la pausa y la pregunta de pantalla se centran en él, a lo ancho (21:9) y a lo alto (5:4); sin extenderla, nada cambia.
- `core.scene_cycles`: entrar en una escena desde el menú, reiniciarla, perder el foco, abrir la pausa y volver al menú, veinte veces, sin que crezcan los widgets, los sonidos, las texturas, la memoria ni lo que el proceso tiene pedido al sistema.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_scene_service_tests`, `ae_interface_dialogs_tests` y `ae_scene_cycles_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_scene_service_tests ae_interface_dialogs_tests ae_scene_cycles_tests --parallel
ctest --test-dir Build -R '^core[.](scene_service|interface_dialogs|scene_cycles)' --output-on-failure --no-tests=error
```

Solo existen en Windows, llevan la etiqueta `integration` y corren de una en una (`RUN_SERIAL`). Las variantes `detects_failure` de los diálogos y de los ciclos fuerzan un fallo; la de los ciclos deja atrás widgets, sonidos, texturas y memoria en cada vuelta y solo falla si la medida lo ve.

[SceneServiceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SceneServiceTests.cpp) · [InterfaceDialogsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/InterfaceDialogsTests.cpp) · [SceneCyclesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SceneCyclesTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Niveles como documentos

Tres suites cubren los niveles que el motor guarda como documentos:

- `core.scene_document`: el documento de escena v1, sin ventana ni SFML. Cargar el ejemplo, escribirlo y releerlo da sus mismos bytes, que no dependen del orden de las claves, los espacios ni la forma de los números; cada documento inválido se rechaza con archivo, campo y causa sin sustituir al cargado; una versión futura no se interpreta ni se reescribe, y las migraciones trabajan sobre una copia.
- `core.document_world`: el nivel en ejecución, sin ventana ni recursos. Los comportamientos se actualizan en orden de documento, la animación avanza una vez por paso y cada cruce de un disparador da una entrada y una salida; las altas, las bajas, los prefabs y el cambio de nivel pedidos en medio se aplican al final y en orden, y veinte cargas dejan el gestor de animaciones como estaba.
- `core.document_scene`: la escena documental con ventana, texturas y audio, como un juego. Dibuja por capas con su cámara, pausa, reanuda, reinicia y vuelve al menú veinte veces sin que cambien los contadores, hace sonar la meta al cruzarla, deja la pantalla del error con el retorno al menú ante un comportamiento desconocido o un recurso ausente, y carga el nivel inicial de la plantilla `scene-doc@1`.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_scene_document_tests`, `ae_document_world_tests` y `ae_document_scene_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_scene_document_tests ae_document_world_tests ae_document_scene_tests --parallel
ctest --test-dir Build -R '^core[.](scene_document|document_world|document_scene)' --output-on-failure --no-tests=error
```

Las dos primeras son `headless` y tienen su variante `detects_failure`. `core.document_scene` lleva las etiquetas `integration`, `graphics` y `audio`, corre sola (`RUN_SERIAL`) y trabaja sobre una copia de la base de `Content/`, sin `Save.json`.

[SceneDocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/SceneDocumentTests.cpp) · [DocumentWorldTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/DocumentWorldTests.cpp) · [DocumentSceneTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Core/DocumentSceneTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Apariencia de personajes

Dos suites comprueban el núcleo lógico del Character System, sin ventana, SFML ni renderer:

- `characters.appearance`: el catálogo del ejemplo de taller se lee y es coherente, y cada error —una pieza que el catálogo no tiene, un slot obligatorio sin reserva, una exclusión imposible, un campo desconocido— se diagnostica con archivo y campo. La apariencia se escribe con sus cinco campos y vuelve con los mismos bytes, la de otro catálogo o de otra versión se diagnostica, y cada rechazo nombra su slot y su regla sin cambiar la apariencia de entrada. Un adaptador de mentira traduce los IDs a «modelos 3D» para demostrar que el núcleo no depende del arte.
- `characters.representation`, tres casos con un ejecutable que solo enlaza JSON: la apariencia se reabre desde el disco por sus IDs, sin nada de ninguna representación; la pose simulada recibe selección, acción y tick por separado sin cambiar la identidad, el inventario ni el equipo del actor; y una revisión compatible que reubica las regiones del atlas solo cambia la versión al migrar.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_characters_appearance_tests` y `ae_characters_representation_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_characters_appearance_tests ae_characters_representation_tests --parallel
ctest --test-dir Build -R '^characters[.](appearance|representation)' --output-on-failure --no-tests=error
```

Las dos son `headless`. `characters.representation.detects_failure` fuerza un fallo con `AE_TEST_FORCE_FAIL`.

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/AppearanceTests.cpp) · [RepresentationTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/RepresentationTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Catálogo de personajes

Dos suites abren catálogos de personajes 2D:

- `characters.catalog`, sin ventana: dos juegos con los mismos IDs locales y un paquete compartido. Cada juego resuelve su propia pieza con su `Content/`, sin ver los archivos del otro, y el paquete que importan los dos da la misma pieza. Las vistas que faltan salen por espejo; se rechazan las piezas sin arte, las importaciones no permitidas o del catálogo de otro juego, los ciclos de importación, las referencias a recursos de otro juego y una página cuya huella o tamaño no coincide, y el catálogo activo sigue intacto durante los intentos fallidos.
- `characters.consumer`: enlaza el motor entero como un juego y abre su catálogo por la tabla del registro generado. Un proyecto sin catálogo no tiene fila y se ejecuta igual; la apariencia que guardó la herramienta se valida contra el catálogo y se aplica, y la escena reproduce la acción sin CharacterLab en la ruta de carga.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_characters_catalog_tests` y `ae_characters_consumer_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_characters_catalog_tests ae_characters_consumer_tests --parallel
ctest --test-dir Build -R '^characters[.](catalog|consumer)$' --output-on-failure --no-tests=error
```

`characters.catalog` es `headless`; `characters.consumer` lleva las etiquetas `graphics` y `generator`.

[CatalogTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/CatalogTests.cpp) · [ConsumerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/ConsumerTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Compositor, pistas y rigs de personajes

Cinco suites comprueban cómo se compone y se mueve un personaje 2D:

- `characters.sprite`: el compositor y el reloj, sin dibujar. El selector de vista cuantiza el rumbo en cuatro u ocho sectores con histéresis, la escala visual se aplica una sola vez, cada actor tiene su reloj y varias actualizaciones que suman el mismo tiempo dan el mismo cuadro y las mismas marcas. Equipar u orientar a mitad de una acción conserva el cuadro, y W sale del reflejo de E.
- `characters.render`: dibuja de verdad en una textura de render, sin ventana: la linterna, el tinte por multiplicación, la transparencia, el espejo, la escala 2 desde los pies y una revisión que recoloca las regiones del atlas y se dibuja igual, píxel a píxel.
- `characters.tracks`: piernas y torso con acciones distintas, unidos por la pelvis. Cada pista tiene su reloj y su pausa, el torso sigue a la pelvis en cada vista y cada cuadro, y el orden de una postura lo decide la acción de las piernas.
- `characters.rigs`: el rango de cada articulación por vista, de modo que una rodilla al revés no se publica; las uniones entre piezas; y las plantillas de rig, cuyas derivadas se editan sin tocarlas.
- `characters.motion`: el largo de cada hueso por vista, los apoyos y el avance de cada acción, de modo que el pie apoyado no resbala; la silueta; las plantillas de clip con sus derivados y la proyección del arte de una pieza.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_characters_sprite_tests`, `ae_characters_render_tests`, `ae_characters_tracks_tests`, `ae_characters_rigs_tests` y `ae_characters_motion_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_characters_sprite_tests ae_characters_render_tests ae_characters_tracks_tests ae_characters_rigs_tests ae_characters_motion_tests --parallel
ctest --test-dir Build -R '^characters[.](sprite|render|tracks|rigs|motion)$' --output-on-failure --no-tests=error
```

Todas son `headless` salvo `characters.render`, que dibuja con OpenGL y lleva la etiqueta `graphics`.

[SpriteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/SpriteTests.cpp) · [RenderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/RenderTests.cpp) · [TrackTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/TrackTests.cpp) · [RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/RigTests.cpp) · [MotionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Characters/MotionTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Frontera del motor

Un script de CMake comprueba que el motor no vuelve a contener juegos: falla si hay cualquier archivo en `Games/`, si `Content/` guarda algo fuera de la base del motor —configuración, fuente, tema, shaders, icono, fondo, música del menú, sonido de captura e imágenes del README— o si una fuente de `Engine/` incluye la cabecera de uno de los nueve juegos. `Save.json`, las capturas y los slots se ignoran porque son archivos locales del usuario.

También vigila las dependencias de las herramientas: falla si una fuente del motor incluye el editor, Dear ImGui o CharacterLab, si `ae-project` incluye CharacterLab, si hay archivos de CharacterLab fuera de `Tools/CharacterLab/` y de sus pruebas, o si el Character System incluye un juego, CharacterLab o el generador, o su núcleo lógico incluye SFML.

No hay nada que compilar: la comprobación se ejecuta con `cmake -P`, así que basta con el filtro por nombre.

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` revisa el árbol del motor. `engine.boundary.detects_failure` ejecuta el mismo script sobre un fixture con un archivo en `Games/` y comprueba que falle, para que la comprobación no pueda dar un falso verde. Otras cuatro pruebas negativas le dan un fixture con una sola fuga —una cabecera del editor, una de CharacterLab, un archivo de CharacterLab entre las fuentes del editor y un Character System que incluye el generador o SFML— y exigen el mensaje de esa causa.

[Script de la comprobación](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Boundary/CheckEngineBoundary.cmake) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Generador de proyectos

Siete grupos de casos comprueban las piezas de `ae-project` sin crear proyectos:

- **Huellas y textos:** SHA-256 con los vectores oficiales de FIPS 180-4, y textos escapados como literales ASCII que, una vez compilados, reproducen los bytes originales. También se reconocen los nombres que sirven de target de CMake, como `demos`.
- **Catálogo:** el publicado ofrece `minimal@1`, `level-2d@1`, `tactical-hex@1` y `tactical-stealth@1`, con sus muestras rellenadas sin dejar marcadores, y ya no tiene nada planificado: `character-2d`, el documento de escena y la red están disponibles con su integración. Ya no reserva los nombres de las demos, aunque un catálogo puede seguir declarando escenas heredadas, y una ficha rota se detecta aunque ninguna escena la use.
- **Resolución:** cada capacidad aparece una sola vez y después de sus dependencias, el orden de `--enable` no cambia el resultado, y se rechazan los conflictos, los módulos ausentes o planificados, los perfiles planificados y las versiones desconocidas. Desactivar lo que la clausura exige muestra la cadena, y un requisito del perfil no se puede apagar. Un módulo que pide una opción de build, como la red con `AE_ENABLE_LAN`, entra con ella activada; con `enableWhen` se omite sin error si está apagada y, pedido sin condición, se rechaza nombrando la opción.
- **Descriptor v1:** se rechazan los ID reservados, los nombres de dispositivo, las variantes de capitalización y los que no coinciden con su archivo; también se validan los textos UTF-8, los pares, las rutas de assets, la referencia `characterCatalog` y `menu.order`, un entero de 1 a 999 que se escribe entre `visible` y `title`. Un descriptor válido se vuelve a escribir con los mismos bytes, y `add-part` solo toca `parts`.
- **Registro generado:** escenas públicas y ocultas, literales escapados, bytes estables y botones en el orden de `menu.order`, con el resto detrás por ID y sin los ocultos.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_project_generator_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` comprueba los casos sin abrir una ventana y solo enlaza el núcleo de la herramienta, `ae_project_core`; nunca el motor.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/GeneratorTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Publicación de proyectos

Once grupos de casos publican proyectos reales, cada uno en su propio directorio temporal:

- **Repetir y conservar:** repetir `create` no cambia nada y respeta las ediciones del autor, y una raíz con su propio `CMakeLists.txt` lo mantiene.
- **Nombre y orden:** `--project` nombra el proyecto CMake y el ejecutable de una raíz nueva, y `--order` fija la posición del botón; una posición repetida es un conflicto antes de escribir, la que se edita a mano la detectan `validate` y `registry`, y se rechazan los nombres que CMake, el motor o Windows reservan.
- **Conflictos:** el mismo ID con otro perfil u otras opciones, o un archivo ajeno en una ruta reclamada, devuelve un conflicto explicado sin escribir nada.
- **Interrupciones:** un corte tras cualquier paso deja, al reintentar, un único proyecto completo; antes del descriptor ningún CPP a medias entra en el build, y lo que el autor editó entretanto se conserva.
- **Contenido de la plantilla:** `scene-doc@1` publica además el nivel inicial, que entra en el diario, se termina tras un corte y nunca sobrescribe uno que ya esté.
- **Concurrencia:** dos autores que crean el mismo ID a la vez obtienen un proyecto completo o un conflicto explicado, y `add-part` detecta escritores concurrentes y se recupera si se corta.
- **Edición del descriptor:** cambiar un campo, como hace el editor, solo cambia ese campo, no se escribe si `validate` lo rechazaría y no pisa a otro escritor.
- **Registro:** `registry` escribe bytes estables, oculta el botón de un proyecto con `menu.visible` en `false` sin retirar su escena, elimina los derivados de un descriptor retirado y falla antes de publicar un conjunto inválido, como un módulo que exige una opción apagada.
- **Catálogo de personajes:** con `character-2d` disponible, `validate` y `registry` aceptan el manifiesto y emiten su fila; lo que el motor no podría abrir se rechaza con proyecto y campo, y la referencia no entra sin `character-2d` en el conjunto resuelto.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_project_publish_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` comprueba los casos sin abrir una ventana.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/PublishTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Retirada de juegos

Cinco grupos de casos comprueban `ae-project remove` y `restore` sobre una raíz con dos juegos, con diario y bajo el bloqueo de autoría. Nada se borra: el descriptor, las fuentes, los pares y los archivos propios del juego van a `Games/Projects/.ae-trash/`, y restaurar los devuelve con los mismos bytes. Un corte tras cualquier paso se completa al repetir `remove` o se deshace con `restore`, sin estados intermedios. No se mueve nada a través de un enlace o un punto de montaje, ni se pisa un juego nuevo con el mismo ID, ni se sigue un diario manipulado. También se comprueba que mover, borrar y copiar carpetas esperan a un archivo que otro proceso abre un instante, y que lo que no cabe en una ruta de Windows se rechaza antes de escribir.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_project_remove_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_project_remove_tests --parallel
ctest --test-dir Build -R '^tools[.]project_remove$' --output-on-failure --no-tests=error
```

`tools.project_remove` comprueba los casos sin abrir una ventana y, como el resto del generador, solo enlaza `ae_project_core`.

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/RemoveTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Órdenes de ae-project

Un recorrido completo lanza el `ae-project` recién compilado como un proceso más: `list --all`, que ya no muestra nada planificado; `describe` y `plan`, que no escribe nada y muestra la posición y el proyecto que fijan `--order` y `--project`; un `create` cortado en seco tras su quinto paso, que deja el diario sin retener el bloqueo; el reintento, que lo recupera con los mismos bytes que una creación sin cortes; y después `add-part`, `validate --all` y `registry`. Crea también juegos con `tactical-stealth@1` y `tactical-hex@1` y compara su descriptor con el de las muestras, prueba la red con `AE_ENABLE_LAN` encendida y apagada, lanza dos `create` a la vez y corta `remove` a mitad para terminarlo o deshacerlo con `restore`. Los códigos de salida: 2 ante un conflicto, con los archivos intactos, y 1 ante un ID que choca con el motor, un `--order` que no es un número, una opción o una orden desconocidas, o la red pedida con `AE_ENABLE_LAN=OFF`.

Para compilar y ejecutar solo esta suite, usa el objetivo `ae_project_cli_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` lanza procesos, así que lleva la etiqueta `integration` en lugar de `headless`. El corte se provoca con la variable `AE_PROJECT_FAIL_AFTER_STEP`, que existe solo para las pruebas. Para ejecutar a la vez todas las suites de herramientas, también las muestras y, con la red, la de `ae-rooms`:

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[Código de las pruebas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/CliTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Muestras de los perfiles tácticos

Dos pruebas compilan con el build del motor la muestra que publica cada perfil táctico, rellenada como lo hace `ae-project`, y la prueban como un proyecto, con su registro, sus capacidades y su `Content/`:

- `tools.project_hex_sample`, la plantilla `hex-demo@1` de `tactical-hex@1`: cada casilla se elige por su cara superior con cualquier escala entera y con el tablero desplazado, la pared de una casilla elevada es suya, y la ficha sigue la ruta más barata, comparada con otro algoritmo, rodeando lo bloqueado y los desniveles.
- `tools.project_stealth_sample`, la plantilla `stealth-demo@1` de `tactical-stealth@1`: el mismo punto a dos alturas cae en la misma columna y más arriba, la rampa sube sin saltos y el borde de la zona elevada no se salta, y el observador ve al actor, lo pierde tras el obstáculo o lo ve por encima desde arriba; anular el obstáculo cambia lo que ve sin mover a nadie.

```sh
cmake --build Build --target tools_project_hex_sample tools_project_stealth_sample --parallel
ctest --test-dir Build -R '^tools[.]project_(hex|stealth)_sample$' --output-on-failure --no-tests=error
```

Las dos llevan las etiquetas `tools`, `integration` y `graphics`. `tools.project_cli` comprueba que el descriptor de cada muestra es el que escribe `ae-project create`.

[HexSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/HexSample/HexSampleTests.cpp) · [StealthSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/ProjectGenerator/StealthSample/StealthSampleTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Mensajes y códigos de sala

Las suites de red solo existen con `-DAE_ENABLE_LAN=ON`, y todo lo que escuchan o envían va por `127.0.0.1`: nada se difunde a la red local, nada sale a internet y el cortafuegos de Windows no pregunta. Estas dos son lógica pura, sin SFML:

- `network.compression`, diez casos: el códec de los mensajes devuelve lo mismo con datos vacíos, aleatorios en los tamaños frontera del formato y repetitivos, también con la coincidencia más lejana que cabe; el tamaño máximo pasa y uno más se rechaza antes de reservar nada, y las entradas dañadas, una bomba de descompresión de 100 MB y los bytes cambiados al azar nunca leen ni escriben fuera.
- `network.room_code`, seis casos: el código de sala `XXXX-XXXX-XXXX` va y vuelve; se lee en minúsculas, sin guiones o con espacios, con I o L por 1 y O por 0; y rechaza cualquier símbolo cambiado o par de vecinos intercambiado. Una IPv4 sin codificar también vale, con o sin puerto.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_network_compression_tests` y `ae_network_room_code_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_network_compression_tests ae_network_room_code_tests --parallel
ctest --test-dir Build -R '^network[.](compression|room_code)' --output-on-failure --no-tests=error
```

`network.compression.detects_failure` fuerza un fallo con `AE_TEST_FORCE_FAIL`: una suite que no puede fallar no prueba nada.

[CompressionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/CompressionTests.cpp) · [RoomCodeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/RoomCodeTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Transporte en la red local

Tres suites comprueban el transporte de la red local:

- `network.transport`, doce casos: un anfitrión y tres invitados por TCP con puertos efímeros; mensajes directos y difundidos, un cuarto invitado rechazado y su número reutilizado, expulsiones y cierre de sala; límites de tamaño, colas desbordadas, plazos, tramas cortadas o juntas, saludos de otra versión y un presupuesto de mensajes por `Update`.
- `network.discovery`, siete casos: la lista de salas, con anuncios por UDP solo hacia `127.0.0.1`. Una sala aparece con lo que anuncia, envejece y se olvida a los 3 s, la de otro juego no aparece y los datagramas inválidos se ignoran.
- `network.port_mapping`, nueve casos contra un router UPnP de mentira en el propio proceso: abrir el puerto y quitarlo al cerrar, un router que rechaza, uno sin servicio de conexión, ningún router, una IP «pública» de CGNAT que avisa de que por internet no se entra, y los rangos de direcciones privadas.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_network_transport_tests`, `ae_network_discovery_tests` y `ae_network_port_mapping_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_network_transport_tests ae_network_discovery_tests ae_network_port_mapping_tests --parallel
ctest --test-dir Build -R '^network[.](transport|discovery|port_mapping)$' --output-on-failure --no-tests=error
```

Las tres son `headless` y llevan la etiqueta `lan`.

[TransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/TransportTests.cpp) · [DiscoveryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/DiscoveryTests.cpp) · [PortMappingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/PortMappingTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Punto de encuentro

Tres suites comprueban `ae-rooms`, el punto de encuentro donde se publican las salas y por el que se reenvían sus mensajes:

- `network.room_protocol`: el protocolo sin sockets, con sus tramas, los saludos de cada papel, cada mensaje de ida y vuelta, los textos y códigos de sala, y cuerpos al azar que nunca rompen nada.
- `network.room_server`: el servidor en el propio proceso, con relojes inyectados y clientes TCP a mano. Publica y lista salas sin enseñar nunca direcciones, puertos ni secretos; oculta las privadas, pagina en un orden estable y reenvía entre números de participante; y cubre la suplantación, las salidas, las expulsiones, el secreto de la sala y los topes de cada papel.
- `tools.room_server_cli`: las opciones de la línea de órdenes de `ae-rooms` y su orden `probe` contra un servidor de verdad en otro hilo, con una sala publicada, sin servidor y con un juego que no sirve.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_network_room_protocol_tests`, `ae_room_server_tests` y `ae_room_cli_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_network_room_protocol_tests ae_room_server_tests ae_room_cli_tests --parallel
ctest --test-dir Build -R '^(network[.]room_(protocol|server)|tools[.]room_server_cli)' --output-on-failure --no-tests=error
```

Todo escucha y conecta en `127.0.0.1`, y en `127.0.0.2` para simular otra IPv4. `network.room_server.detects_failure` fuerza un fallo con `AE_TEST_FORCE_FAIL`.

[RoomProtocolTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/RoomProtocolTests.cpp) · [ServerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/RoomServer/ServerTests.cpp) · [CliTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/RoomServer/CliTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Transporte por el punto de encuentro

Dos suites hacen pasar al dueño y a los invitados por un `ae-rooms` de verdad, en el propio proceso:

- `network.relay_transport`, ocho casos: una sala con tres invitados; salidas y expulsiones con los mismos motivos que en la red local; los rechazos al entrar; el cierre del punto de encuentro en plena partida; la lista de salas públicas y privadas; una cola llena que no pierde mensajes en silencio; los latidos que mantienen vivas las conexiones calladas; y un equipo que no es un punto de encuentro.
- `network.transport_parity`: el mismo guion, manejado solo como `Transport`, da los mismos eventos, números, mensajes, motivos y resultados, en el mismo orden, por la red local y por el punto de encuentro.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_network_relay_transport_tests` y `ae_network_transport_parity_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_network_relay_transport_tests ae_network_transport_parity_tests --parallel
ctest --test-dir Build -R '^network[.](relay_transport|transport_parity)' --output-on-failure --no-tests=error
```

Tienen un límite de 300 s. `network.relay_transport.detects_failure` fuerza un fallo con `AE_TEST_FORCE_FAIL`.

[RelayTransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/RelayTransportTests.cpp) · [TransportParityTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Network/TransportParityTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Preferencias y distribuciones del editor

Las suites del editor solo existen con `AE_BUILD_EDITOR` y compilan los módulos que prueban. Estas tres no abren ninguna ventana:

- `editor.preferences`: la carpeta del editor, que es `AE_EDITOR_HOME` o, sin ella, `AwesomeEngine/Editor` dentro de la carpeta del usuario, y `preferences.json`. El primer arranque no crea nada, guardar no deja temporales ni bloqueos, las claves de otra versión sobreviven, un archivo dañado se aparta en vez de pisarse y uno de un editor más nuevo no se toca.
- `editor.layout`: las distribuciones con nombre y la sesión, en ida y vuelta exacta y con archivos de nombre ASCII que nunca son nombres reservados de Windows, y la distribución predeterminada, sobre un Dear ImGui sin ventana ni OpenGL.
- `editor.monitor_layout`, diez casos: al guardar se anota el monitor de cada panel fuera de la ventana principal, y al volver cada panel sigue a su monitor si cambió de sitio o pasa a la principal si ya no está.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_editor_preferences_tests`, `ae_editor_layout_tests` y `ae_editor_monitor_layout_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_editor_preferences_tests ae_editor_layout_tests ae_editor_monitor_layout_tests --parallel
ctest --test-dir Build -R '^editor[.](preferences|layout|monitor_layout)' --output-on-failure --no-tests=error
```

Las tres son `headless`. `editor.layout.detects_failure` fuerza un fallo con `AE_TEST_FORCE_FAIL`.

[PreferencesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/PreferencesTests.cpp) · [LayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/LayoutTests.cpp) · [MonitorLayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/MonitorLayoutTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Entrada, cursor y textos del editor

Cinco suites sin ventana comprueban lo que el editor recibe y enseña:

- `editor.input`: la traducción del ratón, la rueda, el teclado y el foco de SFML a Dear ImGui, también con paneles fuera de la principal, arrastres que salen de la ventana y ventanas que se destruyen con el ratón encima.
- `editor.game_input`, ocho casos: a dónde va cada evento con un juego alojado. Sin foco de juego nada llega al juego; un clic en la vista lo da, el teclado va entonces solo al juego y sin repeticiones, el mando solo cuenta desde la ventana principal y Mayús+F1 devuelve el foco al editor.
- `editor.cursor`: la imagen del cursor del motor, dibujada en CPU a partir del icono real del motor, con la misma punta que el cursor del juego.
- `editor.fonts`: las dos fuentes del editor cubren todos los textos de su interfaz.
- `editor.console`: la Consola conserva los mensajes en orden, descarta los más antiguos cuando se llena, filtra por nivel y por texto, y recibe lo que escribe el registro del motor, también desde varios hilos, sin perder ni repetir nada.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_editor_input_tests`, `ae_editor_game_input_tests`, `ae_editor_cursor_tests`, `ae_editor_fonts_tests` y `ae_editor_console_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_editor_input_tests ae_editor_game_input_tests ae_editor_cursor_tests ae_editor_fonts_tests ae_editor_console_tests --parallel
ctest --test-dir Build -R '^editor[.](input|game_input|cursor|fonts|console)$' --output-on-failure --no-tests=error
```

Las cinco son `headless`.

[InputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/InputTests.cpp) · [GameInputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/GameInputTests.cpp) · [CursorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/CursorTests.cpp) · [FontsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/FontsTests.cpp) · [ConsoleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ConsoleTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Ventanas del editor

Cuatro pruebas abren la ventana real del editor y la manejan con mensajes publicados en ella, sin necesitar el foco ni mover el ratón de quien usa el equipo:

- `editor.frame`: el primer arranque con la distribución predeterminada y un solo cursor; acoplar un panel en las cinco zonas de otro; guardar una distribución propia; reducir la ventana al mínimo; cambiar la escala del texto desde Preferencias; y arrancar con archivos dañados. `editor.frame.single_window` repite el recorrido con los paneles limitados a la ventana principal.
- `editor.viewports`: desacoplar un panel en su propia ventana, que sigue respondiendo al ratón y al teclado; redimensionarlo, acoplar otro dentro y minimizar la principal; y desacoplar y acoplar cincuenta veces sin que crezcan las ventanas, los objetos del sistema, las texturas ni la memoria.
- `editor.monitors`: los paneles fuera de la principal vuelven a su monitor, o a la principal si su monitor ya no está; con un solo monitor, la sesión simula el que falta o el que cambió de sitio.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_editor_frame_tests`, `ae_editor_viewports_tests` y `ae_editor_monitors_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_editor_frame_tests ae_editor_viewports_tests ae_editor_monitors_tests --parallel
ctest --test-dir Build -R '^editor[.](frame|viewports|monitors)' --output-on-failure --no-tests=error
```

Solo existen en Windows, llevan las etiquetas `integration` y `graphics` y corren de una en una (`RUN_SERIAL`), con un límite de 300 s. `editor.frame.single_window` solo existe con `AE_EDITOR_MULTIVIEWPORT`, activada por defecto en Windows; con ella apagada, `editor.viewports` comprueba que los paneles no salen de la principal.

[FrameTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/FrameTests.cpp) · [ViewportsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ViewportsTests.cpp) · [MonitorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/MonitorsTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Gestor de proyectos y editores de raíz

Cinco suites cubren el gestor con el que arranca `AwesomeEditor` y el editor de cada raíz:

- `editor.project_store`, sin ventana: `projects.json`, con dos procesos que escriben a la vez, archivos dañados y versiones futuras; el estado de cada raíz; y el alta de una raíz existente sin modificarla.
- `editor.create_wizard`, sin ventana: el asistente «Nuevo proyecto» crea lo mismo, byte a byte, que `ae-project create` con las mismas opciones, enseña el plan de `ae-project plan` y muestra cada conflicto con archivo y campo antes de escribir.
- `editor.projects`, con ventana: el primer arranque solo con el gestor, añadir raíces, crear un juego con el asistente usando el ratón y el teclado, y abrir el editor de la raíz creada.
- `editor.root_editors`: el gestor compila solo `<proyecto>_editor`, lo abre en su propio proceso, lo trae al frente si ya está abierto y lo reabre tras «Compilar y reabrir»; un error de compilación, una cancelación o una carpeta ocupada no abren nada.
- `editor.root_editor`, con ventana: el editor de una raíz arranca con su raíz abierta y sin el gestor, guarda su sesión aparte y recupera su distribución al reabrirse.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_editor_project_store_tests`, `ae_editor_create_wizard_tests`, `ae_editor_projects_tests`, `ae_editor_root_editors_tests` y `ae_editor_root_editor_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_editor_project_store_tests ae_editor_create_wizard_tests ae_editor_projects_tests ae_editor_root_editors_tests ae_editor_root_editor_tests --parallel
ctest --test-dir Build -R '^editor[.](project_store|create_wizard|projects|root_editors|root_editor)$' --output-on-failure --no-tests=error
```

Las dos primeras son `headless` y se compilan en cualquier sistema; las demás solo existen en Windows. En `editor.projects` y `editor.root_editors`, un simulador hace de CMake y del editor de la raíz.

[ProjectStoreTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ProjectStoreTests.cpp) · [CreateWizardTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/CreateWizardTests.cpp) · [ProjectsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ProjectsTests.cpp) · [RootEditorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/RootEditorsTests.cpp) · [RootEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/RootEditorTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Explorador, Contenido y Detalles

Cuatro suites cubren los paneles con los que se recorre una raíz:

- `editor.file_tree`, sin ventana: el árbol de la raíz agrupado por juego, sin que falte ni sobre ningún archivo frente al disco, sin la compilación ni los internos del generador, sin seguir enlaces y con la base del motor aparte, en solo lectura.
- `editor.asset_index`, sin ventana: el origen de cada asset, los filtros, una vista previa fiel al archivo, importar y asignar con el protocolo de escritores y cambiar el menú de un juego, sin escribir nunca fuera de la raíz.
- `editor.explorer`, con ventana: lo mismo de punta a punta, con la vista previa de texturas, sonidos, músicas y fuentes y un archivo añadido desde fuera que aparece sin reiniciar. Con `AE_TEST_DEMOS_ROOT` recorre además una copia de los nueve juegos de AwesomeDemos.
- `editor.details`, con ventana: lo escrito en Detalles sin guardar sobrevive mientras otro escritor cambia la raíz, y un choque entre la lectura y la escritura no pisa nada y se puede repetir.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_editor_file_tree_tests`, `ae_editor_asset_index_tests`, `ae_editor_explorer_tests` y `ae_editor_details_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_editor_file_tree_tests ae_editor_asset_index_tests ae_editor_explorer_tests ae_editor_details_tests --parallel
ctest --test-dir Build -R '^editor[.](file_tree|asset_index|explorer|details)$' --output-on-failure --no-tests=error
```

Las dos primeras son `headless`; las de ventana solo existen en Windows y corren de una en una (`RUN_SERIAL`).

[FileTreeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/FileTreeTests.cpp) · [AssetIndexTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/AssetIndexTests.cpp) · [ExplorerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ExplorerTests.cpp) · [DetailsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/DetailsTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Eliminar sin perder nada

Dos suites comprueban que limpiar, quitar y eliminar no pierden lo que no deben:

- `editor.delete_guards`, ocho casos sin ventana: las siete guardas de «Eliminar del disco», cada una con su causa; con una guarda fallida o un nombre mal escrito no se toca ningún archivo; Git avisa de cambios sin confirmar o sin remoto; «Limpiar la compilación» borra `Build` y devuelve `Save.json`, los slots y las capturas con los mismos bytes; y «Quitar de la lista» solo toca `projects.json`.
- `editor.root_actions`, con ventana: lo mismo desde el gestor, una raíz abierta en un editor que no se deja eliminar, y retirar un juego desde Detalles y devolverlo desde el Explorador, también tras una retirada cortada.

Con `AE_TEST_RECYCLE_BIN=1`, las dos envían además una raíz de prueba a la papelera de Windows y la restauran desde ella.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_editor_delete_guards_tests` y `ae_editor_root_actions_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_editor_delete_guards_tests ae_editor_root_actions_tests --parallel
ctest --test-dir Build -R '^editor[.](delete_guards|root_actions)$' --output-on-failure --no-tests=error
```

`editor.delete_guards` es `headless`; `editor.root_actions` solo existe en Windows y corre sola (`RUN_SERIAL`).

[DeleteGuardsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/DeleteGuardsTests.cpp) · [RootActionsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/RootActionsTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Compilar y ejecutar desde el editor

Tres suites cubren cómo el editor lanza herramientas y procesos:

- `editor.process_runner`, sin ventana, con un proceso hijo de prueba que hace de CMake, CTest y el juego: llega toda la salida, también con tildes; cancelar termina el árbol entero; los errores de GCC, Clang y MSVC se leen con su archivo y su línea; se nombra justo la herramienta que falta; y una compilación lenta rechaza la segunda.
- `editor.dialog_thread`: los diálogos del sistema corren en un hilo STA propio mientras el hilo del editor, en MTA, sigue contestando mensajes; ninguna ventana se ve.
- `editor.build`, con ventana y con el simulador de CMake: compilar desde el panel, jugar en una ventana aparte, las pruebas de la raíz, un error que abre su archivo en la línea, una compilación larga que no bloquea la interfaz y la falta de Ninja. Con `AE_TEST_REAL_BUILD=1` y `AE_TEST_DEPS_DIR` repite el recorrido con las herramientas de verdad sobre una raíz recién creada.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_editor_process_runner_tests`, `ae_editor_dialog_thread_tests` y `ae_editor_build_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_editor_process_runner_tests ae_editor_dialog_thread_tests ae_editor_build_tests --parallel
ctest --test-dir Build -R '^editor[.](process_runner|dialog_thread|build)$' --output-on-failure --no-tests=error
```

Las tres solo existen en Windows, donde el editor termina el árbol de procesos con objetos de trabajo.

[ProcessRunnerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/ProcessRunnerTests.cpp) · [DialogThreadTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/DialogThreadTests.cpp) · [BuildTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/BuildTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Muestras opcionales

Dos suites cubren las demos que el editor ofrece descargar:

- `editor.samples`, sin ventana: el manifiesto del motor fija cada demo por etiqueta y commit; la descarga por git o por archivo se verifica con remotos locales (`file://`), y una huella alterada, un remoto que no existe, un corte de red o una cancelación no dejan nada a medias.
- `editor.samples_ui`, con ventana: la tarjeta de bienvenida y su «No volver a preguntar», la pestaña Muestras, descargar, abrir, compilar y jugar la muestra con el simulador, y quitarla como cualquier raíz.

Con `AE_TEST_NETWORK=1`, las dos usan además las demos de verdad desde GitHub, fijadas en la etiqueta `v1.0.1`; `editor.samples_ui` necesita también `AE_TEST_REAL_BUILD=1` y `AE_TEST_DEPS_DIR` para llegar hasta su menú. Sin esas variables, nada sale a internet.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_editor_samples_tests` y `ae_editor_samples_ui_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_editor_samples_tests ae_editor_samples_ui_tests --parallel
ctest --test-dir Build -R '^editor[.]samples' --output-on-failure --no-tests=error
```

Solo existen en Windows y tienen un límite de 300 s.

[SamplesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/SamplesTests.cpp) · [SamplesUiTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/SamplesUiTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Vista de juego y paneles de los sistemas

Tres suites cubren el juego alojado en el editor y los paneles que leen el motor:

- `editor.game_view`, veinte casos con el juego de prueba Probe: la vista en su panel a 1:1, sin estirarse; la barra de reproducción, donde cada Paso es exactamente un `Update`; el foco de juego, que da un clic en la vista y devuelve Mayús+F1; el cursor, Alt+Enter, el selector de escena, la vista en un panel fuera de la principal y la escena que guarda la sesión.
- `editor.system_views`, sin ventana: lo que calculan los paneles —percentiles de frame, controles en palabras, cargas fallidas, cambios de `Save.json`— y el borrador de «Ajustes del proyecto», que reescribe `Content/Config.json` igual, cambia solo la línea editada y rechaza un valor inválido con archivo, campo y causa.
- `editor.system_panels`: los paneles de Depuración leen en vivo y cambian el juego por la API pública; Guardado no escribe sin confirmar, y al cerrar ningún `Save.json` cambia sin una acción explícita.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_editor_game_view_tests`, `ae_editor_system_views_tests` y `ae_editor_system_panels_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_editor_game_view_tests ae_editor_system_views_tests ae_editor_system_panels_tests --parallel
ctest --test-dir Build -R '^editor[.](game_view|system_views|system_panels)' --output-on-failure --no-tests=error
```

`editor.system_views` es `headless` y tiene su variante `detects_failure`; las otras dos solo existen en Windows, corren en la carpeta del editor de la raíz de prueba y dejan su `Content/` como estaba.

[GameViewTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/GameViewTests.cpp) · [SystemViewsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/SystemViewsTests.cpp) · [SystemPanelsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/SystemPanelsTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Editor de niveles

Cuatro suites cubren la edición de niveles sobre la raíz de prueba Isla, un juego `level-2d`:

- `editor.level_commands`, sin ventana: cada orden se deshace y se rehace, y deshacerlas todas da los bytes de partida; una orden que dejaría el nivel inválido no entra; cambiar de padre conserva la pose en el mundo; un arrastre deja una sola orden; y copiar, pegar, los prefabs y los archivos de nivel no pisan nada, porque lo apartado va a `.ae-trash` con sus bytes.
- `editor.level_picking`, sin ventana: la cámara libre, que hace la misma cuenta que SFML; la selección del objeto visible más alto con un píxel de tolerancia; el recuadro; las capas ocultas o bloqueadas; la cámara primaria y los manipuladores de mover, girar y escalar.
- `editor.level_editor`, con ventana: el recorrido entero de la edición; guardar, jugar y detener sin cambiar el nivel en edición; y la vista de edición, que coincide con el primer frame del juego.
- `editor.level_tools`, con ventana: prefabs, capas, cámara, marcadores, disparadores y texturas, y un juego que usa la cámara editada, encuentra los marcadores y nota la zona.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_editor_level_commands_tests`, `ae_editor_level_picking_tests`, `ae_editor_level_editor_tests` y `ae_editor_level_tools_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_editor_level_commands_tests ae_editor_level_picking_tests ae_editor_level_editor_tests ae_editor_level_tools_tests --parallel
ctest --test-dir Build -R '^editor[.]level_' --output-on-failure --no-tests=error
```

Las dos primeras son `headless` y tienen su variante `detects_failure`; las de ventana solo existen en Windows, trabajan sobre una copia de la raíz de prueba y corren de una en una (`RUN_SERIAL`).

[LevelCommandsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/LevelCommandsTests.cpp) · [LevelPickingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/LevelPickingTests.cpp) · [LevelEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/LevelEditorTests.cpp) · [LevelToolsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/Editor/LevelToolsTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Dibujo en CharacterLab

CharacterLab vive en `Tools/CharacterLab` y sus suites solo existen con el editor. Siete cubren el dibujo y el espacio de trabajo:

- `characterlab.document`: la imagen RGBA, las capas y su composición, el historial acotado a los últimos sesenta y cuatro pasos, las transacciones, Base64 con los vectores de la RFC 4648 y los textos.
- `characterlab.drafts`: los borradores, con bytes canónicos, lectura estricta con un diagnóstico por causa, nombres válidos y guardado atómico.
- `characterlab.raster` y `characterlab.painter`: líneas sin huecos, formas, pincel, relleno, espejo, selecciones, lazo, transformaciones y portapapeles; cada trazo es un paso que se deshace.
- `characterlab.palettes`: paletas propias, de GIMP y `.hex`, e imágenes PNG de ida y vuelta.
- `characterlab.workbench`: la sesión con la raíz, con su catálogo validado por el Character System, el autoguardado tras dos segundos sin tocar el dibujo y los cambios de proyecto o de raíz, que guardan y cierran lo abierto.
- `characterlab.workspace`, con ventana: el espacio de trabajo «Personajes» del editor, manejado con clics publicados en su ventana, del Lienzo y las Capas a la mesa de importación, los rigs, la línea de tiempo y las perspectivas.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_characterlab_document_tests`, `ae_characterlab_drafts_tests`, `ae_characterlab_raster_tests`, `ae_characterlab_painter_tests`, `ae_characterlab_palettes_tests`, `ae_characterlab_workbench_tests` y `ae_characterlab_workspace_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_characterlab_document_tests ae_characterlab_drafts_tests ae_characterlab_raster_tests ae_characterlab_painter_tests ae_characterlab_palettes_tests ae_characterlab_workbench_tests ae_characterlab_workspace_tests --parallel
ctest --test-dir Build -R '^characterlab[.](document|drafts|raster|painter|palettes|workbench|workspace)$' --output-on-failure --no-tests=error
```

Todas son `headless` salvo `characterlab.workspace`, que solo existe en Windows, corre sola (`RUN_SERIAL`) y tiene un límite de 300 s.

[DocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/DocumentTests.cpp) · [DraftTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/DraftTests.cpp) · [RasterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/RasterTests.cpp) · [PainterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PainterTests.cpp) · [PaletteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PaletteTests.cpp) · [WorkbenchTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/WorkbenchTests.cpp) · [WorkspaceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/WorkspaceTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Piezas de CharacterLab

Cuatro suites cubren cómo nace y se publica una pieza:

- `characterlab.import`: la mesa de importación corta una hoja en celdas, conserva el pie de cada pivote al recortar, etiqueta y distribuye las celdas y prepara un catálogo candidato que valida el Character System. Una hoja sintética con la forma de la hoja de unidades de Plaguefront llega hasta la composición del motor sin que su arte entre en el repositorio.
- `characterlab.publish`: publicar crea una versión nueva e inmutable del catálogo, validada por el Character System, y cambia solo `characterCatalog` en el descriptor con el protocolo de escritores; otro escritor a destiempo no pisa nada, y sin `character-2d` en `enable` no se publica.
- `characterlab.parts`: la ficha de una pieza, con su identidad, su cobertura y quién la usa; editar metadatos o arte con el mismo `partId` es PATCH o MINOR, y el arte vuelve a la mesa idéntico.
- `characterlab.assembly`: la pieza por capas del dibujo, con su orden, y la vista ensamblada con las otras piezas de la definición activa, con variante y canal tintable; todo se reabre en otra sesión con los mismos bytes.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_characterlab_import_tests`, `ae_characterlab_publish_tests`, `ae_characterlab_parts_tests` y `ae_characterlab_assembly_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_characterlab_import_tests ae_characterlab_publish_tests ae_characterlab_parts_tests ae_characterlab_assembly_tests --parallel
ctest --test-dir Build -R '^characterlab[.](import|publish|parts|assembly)$' --output-on-failure --no-tests=error
```

Las cuatro son `headless`. Con `AE_TEST_PLAGUEFRONT_UNITS`, `characterlab.import` ensaya además con una copia de la hoja real de unidades de Plaguefront.

[ImportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/ImportTests.cpp) · [PublishTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PublishTests.cpp) · [PartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PartTests.cpp) · [AssemblyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/AssemblyTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Apariencias y equipo

Tres suites cubren lo que se pone un personaje:

- `characterlab.appearance`: lo que puede ir en cada slot; la apariencia inicial, con la reserva del slot obligatorio; los cambios, que solo se aplican al validar con «Aplicar»; los rechazos, que nombran el slot y la regla; dos actores independientes sobre el mismo catálogo; y las piezas que se aceptan en una definición sin que nada llegue a `Content/`.
- `characterlab.saved`: la apariencia aplicada se guarda en un slot de SaveManager por proyecto y nombre, solo con IDs lógicos, se reabre con los mismos bytes y migra de versión de forma explícita, sobre una copia y sin escribir nada hasta aceptar.
- `characterlab.equipment`: la linterna montada desde CharacterLab, el equipo cambiado a mitad de un ataque sin repetir el golpe, y arma, escudo, armadura y casco en sus sockets con el orden de cada vista.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_characterlab_appearance_tests`, `ae_characterlab_saved_tests` y `ae_characterlab_equipment_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_characterlab_appearance_tests ae_characterlab_saved_tests ae_characterlab_equipment_tests --parallel
ctest --test-dir Build -R '^characterlab[.](appearance|saved|equipment)$' --output-on-failure --no-tests=error
```

Las tres son `headless`.

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/AppearanceTests.cpp) · [SavedTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/SavedTests.cpp) · [EquipmentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/EquipmentTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Rigs y animación en CharacterLab

Seis suites cubren el esqueleto y el movimiento:

- `characterlab.rigs`: el rig en edición, con su esqueleto, sus poses y los rangos que el arrastre respeta, su borrador en la raíz, la comprobación con el Character System y su publicación como `rigs2d`.
- `characterlab.rigparts`: las piezas sobre el rig, con el socket y la capa de cada fragmento, lo que tapan, un dibujo por cuadro y las uniones, que se ven abiertas antes de validar.
- `characterlab.rigtemplates`: un rig hecho con las operaciones del panel, guardado como plantilla y aplicado a dos definiciones; editar un derivado no toca la plantilla, y otra revisión no es compatible.
- `characterlab.pieces`: una plantilla de rig lateral a partir de piezas separadas, con sockets donde se tocan, capas de cruce donde una pasa por delante de otra y la huella de cada archivo de origen; el compositor del motor reproduce cada cuadro píxel a píxel, y su espejo.
- `characterlab.timeline`: la línea de tiempo, con clips, cuadros, marcas, movimiento y pistas de pieza, y un personaje de prueba con cinco acciones en ocho vistas que el actor del juego muestrea igual que la vista previa; tres sabotajes —una rodilla al revés, una unión abierta y un pie que resbala— se detectan.
- `characterlab.cliptemplates`: la caminata, guardada como plantilla de clip y derivada en otro personaje compatible, que la reproduce; editar la derivada no toca la plantilla.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_characterlab_rigs_tests`, `ae_characterlab_rigparts_tests`, `ae_characterlab_rigtemplates_tests`, `ae_characterlab_pieces_tests`, `ae_characterlab_timeline_tests` y `ae_characterlab_cliptemplates_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_characterlab_rigs_tests ae_characterlab_rigparts_tests ae_characterlab_rigtemplates_tests ae_characterlab_pieces_tests ae_characterlab_timeline_tests ae_characterlab_cliptemplates_tests --parallel
ctest --test-dir Build -R '^characterlab[.](rigs|rigparts|rigtemplates|pieces|timeline|cliptemplates)$' --output-on-failure --no-tests=error
```

Las seis son `headless`. Con `AE_TEST_PIECES_RECIPE`, `characterlab.pieces` lee además una receta de fuera del repositorio.

[RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/RigTests.cpp) · [RigPartsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/RigPartsTests.cpp) · [RigTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/RigTemplateTests.cpp) · [PiecesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PiecesTests.cpp) · [TimelineTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/TimelineTests.cpp) · [ClipTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/ClipTemplateTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)

### Biblioteca, perspectivas y maniquíes

Cuatro suites recorren el flujo entero entre juegos:

- `characterlab.library`: un juego publica un paquete compartido con una pieza y sus plantillas; otros dos insertan la pieza por importación declarada, las plantillas por copia con su procedencia y una paleta, y al actualizarse el paquete cada uno decide cuándo pasar a la versión nueva.
- `characterlab.perspectives`: las variantes cenital, isométrica y lateral de una familia, cada una con su rig, su definición y su clip; el arte de una no vale en otra, el equipo cae en su sitio en cada vista y un juego que solo enlaza el motor carga las tres.
- `characterlab.mannequins`: el guion monta desde cero los maniquíes de prueba del motor; el Character System valida sus piezas y acciones, cada cuadro compuesto por el motor pinta algo y cabe en su lienzo, y repetir el montaje da los mismos bytes, los del paquete que viaja con el motor.
- `characterlab.journey`: los once pasos de punta a punta con dos juegos `minimal@1`, una versión publicada mientras corre `add-part` y la escena de cada juego en su propio proceso, que solo enlaza el motor.

Para compilar y ejecutar solo estas suites, usa los objetivos `ae_characterlab_library_tests`, `ae_characterlab_perspectives_tests`, `ae_characterlab_mannequins_tests` y `ae_characterlab_journey_tests` y el filtro por nombre.

```sh
cmake --build Build --target ae_characterlab_library_tests ae_characterlab_perspectives_tests ae_characterlab_mannequins_tests ae_characterlab_journey_tests --parallel
ctest --test-dir Build -R '^characterlab[.](library|perspectives|mannequins|journey)$' --output-on-failure --no-tests=error
```

`characterlab.library` y `characterlab.mannequins` son `headless`; `characterlab.perspectives` y `characterlab.journey` lanzan procesos y llevan la etiqueta `integration`.

[LibraryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/LibraryTests.cpp) · [PerspectiveTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/PerspectiveTests.cpp) · [MannequinTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/MannequinTests.cpp) · [JourneyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CharacterLab/JourneyTests.cpp) · [Registro en CTest](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tests/CMakeLists.txt)
