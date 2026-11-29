---
title: Recursos y persistencia
description: Carga de texturas, sonidos, fuentes y música; guardado JSON y capturas del motor.
order: 6
category: Sistemas
---

## Dónde busca los archivos

ResourceManager resuelve los nombres dentro de directorios concretos. Entrega un nombre de archivo relativo a la categoría correspondiente, no la ruta completa desde la raíz.

| API | Directorio | Resultado |
| --- | --- | --- |
| `FetchTexture(filename)` | `Content/Textures/` | `sf::Texture*` |
| `FetchSound(filename)` | `Content/Sounds/` | `sf::SoundBuffer*` |
| `FetchFont(filename)` | `Content/Fonts/` | `sf::Font*` |
| `FetchMusic(filename)` | `Content/Musics/` | `std::optional<sf::Music>` |

Las rutas son relativas al directorio de trabajo de la aplicación. Por eso debes ejecutar desde la raíz del repositorio, donde existe `Content`.

## Cómo funciona la caché

Texturas, buffers de sonido y fuentes se guardan en mapas indexados por nombre de archivo. Una solicitud posterior consulta la entrada existente. La siguiente función procede del código de referencia:

```cpp
sf::Texture *ResourceManager::FetchTexture(const std::string &filename) {
  if (const auto cached = textures_.find(filename); cached != textures_.end()) {
    return &cached->second;
  }

  sf::Texture texture;
  if (!texture.loadFromFile("Content/Textures/" + filename)) {
    LOG_ERROR("Failed to load texture: {}", filename);
    return nullptr;
  }

  return &textures_.emplace(filename, std::move(texture)).first->second;
}
```

El manager conserva la propiedad de esos objetos. Los consumidores no deben eliminar los punteros que reciben. Tampoco existe una operación pública de descarga, invalidación de caché o recarga automática.

Comprueba el resultado antes de usarlo. Si una carga falla, recibes `nullptr` y la caché no guarda nada, así que la siguiente solicitud vuelve a leer el disco: basta con reparar el archivo para recuperarlo, sin reiniciar. Texturas, fuentes y sonidos cumplen ese contrato. Los punteros entregados siguen siendo válidos aunque la caché crezca.

## Música y sonido

Los sonidos cortos utilizan `sf::SoundBuffer` cacheados. El juego crea y mantiene sus fuentes `sf::Sound` mientras usa esos buffers.

`FetchMusic` abre un archivo en un objeto `sf::Music` y lo devuelve dentro de un `optional`; si no puede abrirlo, devuelve `std::nullopt`. La música no se conserva en la caché de ResourceManager: la escena mantiene el objeto recibido y controla su reproducción.

No todas las cargas del proyecto pasan por el manager. El fondo de RenderManager, los shaders y ciertos recursos del núcleo se abren directamente desde sus clases.

## Guardado JSON

SaveManager lee `Save.json` de su carpeta raíz al construirse. La raíz por defecto es `Content`, y el constructor acepta otra carpeta. Si el archivo no existe o está vacío, comienza con un objeto vacío. Su interfaz ofrece `Set`, `Get`, `Has`, `Erase` y `Clear`.

`Set`, `Erase` y `Clear` dejan cambios pendientes. `Flush()` los escribe en el momento, y el destructor lo llama al salir; si no hay cambios pendientes, no toca el disco. Borrar la última clave o vaciar todo con `Clear` también se guarda.

Cada escritura sigue tres pasos:

1. Toma el bloqueo `Save.json.lock`, que admite un solo escritor.
2. Escribe `Save.json.tmp` en la misma carpeta y lo vuelve a leer para comprobarlo.
3. Renombra el temporal sobre `Save.json` en un solo paso.

Si algo falla, el archivo anterior queda intacto y el cambio sigue pendiente para el siguiente `Flush()`. El formato no cambia: JSON con sangría de cuatro espacios. Sigue siendo almacenamiento local, sin guardado en la nube.

`Flush()`, `LoadResult()` y las operaciones de slots informan con un `SaveResult`: un estado y un mensaje con el archivo y la causa.

| Estado | Significado |
| --- | --- |
| `Ok` | La operación terminó bien. |
| `Missing` | No hay documento: no existe o está vacío. |
| `InvalidData` | El contenido está dañado o no tiene la forma esperada. |
| `FutureVersion` | Lo escribió una versión más nueva; no se toca. |
| `Busy` | Otro escritor tiene el bloqueo. |
| `IoError` | No se pudo leer, escribir o sustituir el archivo. |
| `InvalidArgument` | El nombre del slot o la versión no son válidos. |

Si `Save.json` está dañado, no contiene un objeto o no se puede leer, el juego continúa con los valores por defecto. `LoadResult()` describe el problema, el registro lo anota y el archivo se conserva tal cual: no se guarda nada en él hasta que lo repares y vuelvas a abrir el juego.

### Slots con versión

Los slots guardan documentos independientes de las claves de `Save.json`, un archivo por slot en `<raíz>/Slots/<nombre>.json`. Cada archivo envuelve los datos del juego, que el motor no interpreta, junto con la versión de su formato:

```json
{
    "data": {
        "turn": 12
    },
    "schemaVersion": 2
}
```

- `WriteSlot(name, version, data)` escribe con los mismos pasos que `Save.json` y un bloqueo propio para cada slot.
- `ReadSlot(name, supportedVersion)` devuelve un `SlotDocument` con el resultado, la versión y los datos.
- Los nombres admiten minúsculas, dígitos, `-` y `_`, hasta 64 caracteres. Las versiones empiezan en 1.
- Una versión antigua se entrega tal cual; migrarla corresponde al juego. Una versión más nueva devuelve `FutureVersion` sin datos.
- `WriteSlot` nunca sustituye un slot dañado o de una versión más nueva.

Para probar cambios en persistencia, conserva una copia de tus datos antes de modificar el archivo.

## Capturas de pantalla

**F12** invoca `ScreenshotManager::Take`. El manager copia la ventana a una textura, obtiene la imagen y guarda un PNG en `Content/Screenshots`, creando el directorio si hace falta.

El nombre contiene la fecha y la hora con milisegundos. Se registra el resultado y se reproduce un sonido cuando se guarda correctamente. La aplicación necesita permisos de escritura en ese directorio.

## Fuentes

- [Carga y caché de recursos](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Engine/Source/Managers/ResourceManager.cpp).
- [API de ResourceManager](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Managers/ResourceManager.h).
- [Persistencia de SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Source/Managers/SaveManager.cpp).
- [API de SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Include/Managers/SaveManager.h).
- [Bloqueo de un solo escritor](https://github.com/Arukado01/AwesomeEngine/blob/0cd7286d246c24730046fd357491fa2dfacdd8e1/Engine/Source/Utils/FileLock.cpp).
- [Capturas PNG](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/ScreenshotManager.cpp).