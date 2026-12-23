---
title: Instalación y compilación
description: Prepara CMake y un compilador C++20, construye el ejecutable y ejecútalo desde el directorio correcto.
order: 2
category: Primeros pasos
---

## Requisitos del proyecto

| Herramienta | Requisito comprobado |
| --- | --- |
| Compilador C++ | Compatibilidad con C++20 y la biblioteca estándar utilizada, incluido `std::format`. |
| CMake | Versión 3.28 o posterior. |
| Git | Necesario para clonar el proyecto y descargar SFML mediante FetchContent. |
| Ninja | Necesario si eliges el generador de los comandos de esta guía. |
| Conexión a Internet | La configuración inicial descarga las dependencias. |

El entorno configurado en `.vscode` utiliza Windows, MinGW GCC, Ninja y GDB. Los comandos siguientes se derivan del `CMakeLists.txt` y de esa configuración; no representan una matriz de compilaciones certificada.

## Obtener el código

En una terminal con las herramientas disponibles en `PATH`:

```sh
git clone https://github.com/Arukado01/AwesomeEngine.git
cd AwesomeEngine
```

Para consultar exactamente el código descrito en esta documentación, puedes seleccionar la revisión auditada en una copia nueva:

```sh
git checkout 5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52
```

Este último comando deja la copia en un commit concreto. Si vas a desarrollar cambios, crea tu propia rama antes de trabajar. La documentación también enlaza cada fuente con esa revisión para que puedas comparar con futuras actualizaciones.

## Configurar y compilar

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug
cmake --build Build --parallel
```

Desde el commit `eab6f07`, CMake compila `Engine/Source` como una biblioteca estática y el mismo build genera `ae-project`, el generador de proyectos. Desde `a706f69`, los juegos ya no están en el motor: `AwesomeEngine` es un ejecutable mínimo con solo el menú. Al compilar el motor por sí solo, `AE_BUILD_EDITOR` está activa y el build genera también el editor, `AwesomeEditor`; `-DAE_ENABLE_LAN=ON` añade la red y el servidor de salas `ae-rooms`. Las dependencias se obtienen mediante `FetchContent`:

- SFML 3.1.0.
- nlohmann/json 3.12.0.
- spdlog 1.16.0.
- TGUI 1.13.0.
- magic_enum 0.9.8.
- Dear ImGui 1.91.9b, rama docking, e ImGui-SFML 3.0, solo con `AE_BUILD_EDITOR`.

Para una compilación Release independiente:

```sh
cmake -S . -B BuildRelease -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build BuildRelease --parallel
```

El proyecto también contempla opciones del compilador MSVC, pero los pasos anteriores usan Ninja y el compilador disponible en tu entorno. No mezcles generadores ni compiladores dentro del mismo directorio de compilación.

## Ejecutar las pruebas unitarias

Consulta la [guía de pruebas del motor](/docs/pruebas/) para ver los comandos y las suites disponibles.

## Ejecutar en Windows

Mantén la terminal en la **raíz del repositorio**, junto a `Content`:

```powershell
.\Build\AwesomeEngine.exe
```

El motor inicia en el menú principal. Desde el commit `a706f69` no trae juegos: sin proyectos, el menú muestra «Sin juegos disponibles». Cuando un proyecto aporta juegos, usa clic izquierdo o el botón Sur del mando para abrir el juego bajo el cursor, y clic derecho o el botón Oeste para consultar sus controles.

El directorio de trabajo importa. La configuración, los shaders, la fuente y los demás recursos se cargan mediante rutas relativas como `Content/Config.json`. Ejecutar desde `Build` puede impedir que el motor los encuentre.

## Crear un proyecto propio

`ae-project` existe desde el commit `eab6f07` y crea un proyecto en su propia carpeta, fuera del motor, a partir de un perfil del catálogo. El catálogo trae cuatro perfiles: `minimal@1`, una escena 2D navegable que se abre desde el menú, se pausa, se reinicia y vuelve al menú; `level-2d@1`, con niveles como datos en `Content/Scenes`; `tactical-hex@1`, un tablero hexagonal con rutas por coste; y `tactical-stealth@1`, un escenario en dos alturas con un observador. Desde la raíz del motor, `list` muestra el catálogo, `plan` enseña los archivos que publicaría sin escribir nada y `create` los publica:

```sh
./Build/ae-project list
./Build/ae-project plan --id IslaDemo --profile minimal@1 --root ../IslaDemo
./Build/ae-project create --id IslaDemo --profile minimal@1 --root ../IslaDemo
```

`create` publica `CMakeLists.txt`, `Content/Config.json` y los archivos de la escena en `Games/Include` y `Games/Source`; por último, el descriptor `Games/Projects/IslaDemo.json`, que marca el proyecto como completo. Repetir la orden con las mismas opciones no cambia nada, y `create` nunca sobrescribe un archivo que hayas editado. Para cambiar el proyecto, edita el descriptor en lugar de repetir `create`. `add-part` añade un par `.h`/`.cpp` al proyecto y `validate --all` comprueba sus descriptores y archivos.

Dos opciones de `create` deciden cómo aparece el proyecto: `--order` fija la posición de su botón en el menú, de 1 a 999, y los proyectos sin posición van detrás, por ID; `--project` da nombre al proyecto CMake y al ejecutable cuando la raíz aún no tiene `CMakeLists.txt`, y sin él se usa el ID. Así se construyen también las nueve demos: desde `a706f69` forman el proyecto AwesomeDemos.

Compila el proyecto contra tu copia del motor y ejecútalo desde su carpeta `Build`, donde CMake copia los recursos base de `Content/` del motor y el `Content/` del proyecto:

```sh
cd ../IslaDemo
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug "-DAE_ENGINE_DIR=../AwesomeEngine"
cmake --build Build --parallel
```

```powershell
cd Build
.\IslaDemo.exe
```

El menú del motor muestra el botón del proyecto. En PowerShell, conserva las comillas de `-DAE_ENGINE_DIR`: sin ellas, la variable llega vacía a CMake. Para un build reproducible sin copia local, pasa `-DAE_ENGINE_GIT_REPOSITORY` con la URL del motor y `-DAE_ENGINE_GIT_TAG` con un tag o un commit fijo; `main`, `master`, `develop` y `HEAD` se rechazan porque se mueven.

Para probar el proyecto, `ae_add_project_test(<name> PROJECT <target> SOURCES <cpp>... [LABELS <label>...])` compila una prueba contra sus escenas y su registro, sin el `main` del runner, y la registra en CTest para que corra desde su directorio de ejecución.

`ae-project` termina con 0 si todo va bien, 1 ante una entrada inválida, 2 ante un conflicto, sin tocar tus archivos, y 3 ante un error del sistema de archivos.

## Trabajo con VS Code

El repositorio contiene tareas de construcción y una configuración de depuración con GDB. La configuración de depuración lanza el editor, `Build/Editor/AwesomeEditor.exe`, con esa misma carpeta como directorio de trabajo.

Algunas opciones del editor contienen rutas absolutas del equipo del autor. Adapta las rutas de compilador y herramientas a tu instalación; no las copies como requisitos universales.

## Si la compilación o el arranque fallan

Revisa [Solución de problemas](/docs/problemas/): ahí se separan problemas de herramientas, descarga de dependencias, recursos y limitaciones conocidas del código. No se publica un instalador ni un binario multiplataforma como parte de esta guía.

## Fuentes

- [CMakeLists.txt](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/CMakeLists.txt).
- [Tareas de construcción](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/.vscode/tasks.json).
- [Depuración y directorio de trabajo](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/.vscode/launch.json).
- [Órdenes de ae-project](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tools/ProjectGenerator/Source/Cli.cpp).
- [Función `ae_add_project`](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/cmake/AwesomeEngineProject.cmake).
- [Plantilla CMake de los proyectos](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tools/ProjectGenerator/Templates/scene-basic@1/CMakeLists.txt.in).
- [Texto del menú sin juegos](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Include/Scene/Menu/MenuConfig.h).