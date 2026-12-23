---
title: Solución de problemas
description: Diagnósticos concretos para compilación, recursos, controles, guardado y límites de la revisión auditada.
order: 9
category: Referencia
---

## CMake no configura el proyecto

Comprueba que estás en la raíz correcta y que `cmake --version` muestra 3.28 o posterior. Si elegiste `-G Ninja`, verifica que Ninja y el compilador estén disponibles en la terminal.

CMake utiliza FetchContent para descargar dependencias. Un error de conexión, proxy o Git puede detener esa fase antes de compilar el motor. Conserva el mensaje original para distinguir una descarga fallida de un error C++.

Si necesitas cambiar de generador o compilador, configura en un directorio nuevo; no reutilices una caché generada con herramientas diferentes.

## El compilador no encuentra funciones de C++20

El proyecto solicita C++20 y usa funciones de la biblioteca estándar como `std::format`. Seleccionar el estándar no añade funciones que falten en una biblioteca de compilador antigua. Revisa tanto la versión del compilador como su biblioteca estándar.

Las rutas de `.vscode` corresponden al equipo del autor. Una ruta inválida en esas opciones no significa que debas instalar las herramientas en esa misma ubicación.

## El ejecutable no encuentra Config.json o los recursos

Ejecuta desde la raíz, junto a `Content`:

```powershell
.\Build\AwesomeEngine.exe
```

No cambies antes al directorio `Build`. La configuración, shaders, texturas, fuentes y sonidos usan rutas relativas. Revisa también que los nombres coincidan exactamente con los archivos de tu copia. En un proyecto creado con `ae-project` es al revés: ejecútalo desde su carpeta `Build`, donde CMake copia los recursos base del motor y el `Content/` del proyecto. Consulta [Crear un proyecto propio](/docs/instalacion/#crear-un-proyecto-propio).

Sin `Config.json`, o con un JSON inválido, el motor arranca igualmente con valores por defecto y lo indica en el registro; por ejemplo, al ejecutarlo fuera de la raíz aparece `Content/Config.json: cannot open the file; using default settings`. Una clave con otro tipo o fuera de su rango solo pierde su propio valor. Compara con el [archivo de referencia](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Content/Config.json) y conserva los tipos esperados.

## Fallos en sistemas sensibles a mayúsculas

Hasta el commit `e51bae0`, Git guardaba `Engine/Include/utils` en minúscula mientras los includes escribían `Utils`, y el motor no compilaba en sistemas que distinguen mayúsculas. Desde ese commit la carpeta se llama `Utils` también en Git.

Windows tolera estas diferencias en su configuración habitual y otros sistemas pueden rechazarlas: revisa las mayúsculas de las rutas nuevas que añadas. Salvo el servidor de salas `ae-rooms`, compilado y probado en Ubuntu 24.04 sobre WSL, la documentación no acredita compatibilidad Linux/macOS ni presenta su compilación como verificada.

<span id="menu-o-la-tecla-m-detienen-la-aplicación" aria-hidden="true"></span>

## El menú no muestra un juego

Desde el commit `a706f69`, el motor no trae juegos: sin proyectos, el menú muestra «Sin juegos disponibles». El botón de un proyecto generado sale de su descriptor: comprueba que no se creó con `--hidden` y revísalo con `ae-project validate --all`. Si el juego viene de `games` en `Content/Config.json`, comprueba que `name`, `title` y `controls` sean textos: una entrada con otro tipo se omite y el registro indica cuál. Reinicia el motor después de guardar.

Si el juego aparece pero su botón no hace nada, `name` no coincide con la clave exacta de `SceneFactory`; el registro lo avisa al arrancar.

## El juego se pausa al cambiar de ventana

Es comportamiento definido: Engine responde a la pérdida de foco pausando la escena. El bucle deja de renderizar mientras no tiene foco y mantiene el reloj actualizado. Si al volver sigue visible el overlay, utiliza Resume o Escape.

El reloj de juego y los cooldowns vinculados se detienen durante la pausa; el reloj real sigue avanzando. Un `Cooldown` independiente usa tiempo real.

## No aparecen los efectos o cambia su aspecto al redimensionar

La cadena se configura solo si `sf::Shader::isAvailable()` es verdadero. Cuando se crea, Bloom y Monitor están activos; Glitch e inversión no están conectados al flujo normal.

Al redimensionar, el motor ajusta las texturas principales y conserva las proporciones del área de juego. Las texturas internas de Bloom se dimensionan al crear el efecto, a partir del tamaño de diseño.

## Un mando responde de forma inesperada

Con el perfil `Auto`, el mapeo de botones distingue el vendor Microsoft y utiliza la tabla de PlayStation para los demás mandos. Si un mando no encaja, una escena puede fijar el perfil Xbox, PlayStation o genérico, que el motor guarda en `Save.json`. Revisa `InputBindings.cpp` y la identificación que proporciona SFML. No hay una base de datos universal de controles ni remapeo de botones.

<span id="el-guardado-no-se-borra-al-llamar-clear" aria-hidden="true"></span>

## El juego no guarda los cambios

Revisa el registro y el estado que devuelven `Flush()` o `LoadResult()`:

- **`InvalidData` o `IoError` al arrancar:** `Save.json` estaba dañado o no se podía leer. SaveManager lo conserva tal cual y no guarda nada en él; el registro indica el archivo y la causa. Con la aplicación cerrada, repara el archivo o apártalo y vuelve a abrirla.
- **`Busy`:** otro escritor tiene `Save.json.lock`, por ejemplo otra instancia del motor que usa la misma carpeta. Ciérrala y vuelve a intentarlo.
- **`IoError` al escribir:** no se pudo escribir el temporal o sustituir el archivo. En Windows ocurre, por ejemplo, si `Save.json` es de solo lectura o está abierto en otro programa. El guardado anterior queda intacto y el cambio sigue pendiente para el siguiente `Flush()`.
- **`InvalidData` al escribir:** algún texto guardado no es UTF-8 válido. No se escribe nada y el archivo anterior se conserva.

Un `Save.json.tmp` que quede tras un cierre brusco nunca se lee; el siguiente guardado lo sustituye. Antes de probar cambios, guarda una copia de `Content/Save.json`.

## No se guarda una captura

F12 guarda dentro de `Content/Screenshots`. Comprueba permisos de escritura y espacio disponible. ScreenshotManager registra si pudo guardar la imagen; el sonido de captura se reproduce únicamente cuando la operación de guardado devuelve éxito.

## Comunicar un problema reproducible

Al abrir una incidencia en el [repositorio](https://github.com/Arukado01/AwesomeEngine), incluye el commit utilizado, sistema operativo, compilador, comando ejecutado, directorio de trabajo, mensaje de error y pasos para reproducirlo. Indica si tu copia tiene cambios locales: permite distinguir el código publicado de trabajo todavía en desarrollo.

## Fuentes

- [Configuración de compilación](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/CMakeLists.txt).
- [Comportamiento de Engine](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Core/Engine.cpp).
- [Diagnósticos de Config.json](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Core/EngineConfig.cpp).
- [Registro real de escenas](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [Persistencia de SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Managers/SaveManager.cpp).