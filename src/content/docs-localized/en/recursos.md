---
title: Resources and persistence
description: Loading textures, sounds, fonts, and music; JSON saves and engine screenshots.
order: 6
category: Systems
---

<span id="dónde-busca-los-archivos" aria-hidden="true"></span>

## Where files are located

ResourceManager resolves names within specific directories. Pass a filename relative to the corresponding category, not the full path from the root.

| API | Directory | Result |
| --- | --- | --- |
| `FetchTexture(filename)` | `Content/Textures/` | `sf::Texture*` |
| `FetchSound(filename)` | `Content/Sounds/` | `sf::SoundBuffer*` |
| `FetchFont(filename)` | `Content/Fonts/` | `sf::Font*` |
| `FetchMusic(filename)` | `Content/Musics/` | `std::optional<sf::Music>` |

Paths are relative to the application's working directory. This is why you must run from the repository root, where `Content` exists.

<span id="cómo-funciona-la-caché" aria-hidden="true"></span>

## How the cache works

Textures, sound buffers, and fonts are stored in maps indexed by filename. A subsequent request looks up the existing entry. The following function comes from the reference code:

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

The manager retains ownership of these objects. Consumers must not delete the pointers they receive. There is also no public unload, cache invalidation, or automatic reload operation.

Check results before use. If a load fails, you get `nullptr` and the cache stores nothing, so the next request reads the disk again: repairing the file is enough to recover it, without restarting. Textures, fonts, and sounds follow this contract. Returned pointers stay valid as the cache grows.

<span id="música-y-sonido" aria-hidden="true"></span>

## Music and sound

Short sounds use cached `sf::SoundBuffer` objects. The game creates and maintains its `sf::Sound` sources while using those buffers.

`FetchMusic` opens a file in an `sf::Music` object and returns it inside an `optional`; if it cannot open the file, it returns `std::nullopt`. Music is not retained in ResourceManager's cache: the scene keeps the returned object and controls playback.

Not every project asset is loaded through the manager. The RenderManager background, shaders, and certain core resources are opened directly by their classes.

<span id="guardado-json" aria-hidden="true"></span>

## JSON saves

SaveManager reads `Save.json` from its root folder when constructed. The default root is `Content`, and the constructor accepts another folder. If the file does not exist or is empty, it starts with an empty object. Its interface provides `Set`, `Get`, `Has`, `Erase`, and `Clear`.

`Set`, `Erase`, and `Clear` leave pending changes. `Flush()` writes them immediately, and the destructor calls it on exit; when nothing is pending, it does not touch the disk. Erasing the last key or emptying everything with `Clear` is saved too.

Every write follows three steps:

1. It takes the `Save.json.lock` lock, which allows a single writer.
2. It writes `Save.json.tmp` in the same folder and reads it back to verify it.
3. It renames the temporary file over `Save.json` in a single step.

If anything fails, the previous file stays intact and the change remains pending for the next `Flush()`. The format does not change: JSON indented with four spaces. It is still local storage, with no cloud saves.

`Flush()`, `LoadResult()`, and the slot operations report with a `SaveResult`: a status and a message with the file and the cause.

| Status | Meaning |
| --- | --- |
| `Ok` | The operation succeeded. |
| `Missing` | There is no document: it does not exist or is empty. |
| `InvalidData` | The content is damaged or does not have the expected shape. |
| `FutureVersion` | A newer version wrote it; it is left untouched. |
| `Busy` | Another writer holds the lock. |
| `IoError` | The file could not be read, written, or replaced. |
| `InvalidArgument` | The slot name or version is not valid. |

If `Save.json` is damaged, does not contain an object, or cannot be read, the game continues with default values. `LoadResult()` describes the problem, the log records it, and the file is kept as is: nothing is saved to it until you repair it and reopen the game.

<span id="slots-con-versión" aria-hidden="true"></span>

### Versioned slots

Slots store documents independent of the `Save.json` keys, one file per slot in `<root>/Slots/<name>.json`. Each file wraps the game's data, which the engine does not interpret, together with the version of its format:

```json
{
    "data": {
        "turn": 12
    },
    "schemaVersion": 2
}
```

- `WriteSlot(name, version, data)` writes with the same steps as `Save.json` and its own lock for each slot.
- `ReadSlot(name, supportedVersion)` returns a `SlotDocument` with the result, the version, and the data.
- Names accept lowercase letters, digits, `-`, and `_`, up to 64 characters. Versions start at 1.
- An older version is returned as is; migrating it is up to the game. A newer version returns `FutureVersion` with no data.
- `WriteSlot` never replaces a damaged slot or one from a newer version.

When testing persistence changes, keep a copy of your data before modifying the file.

<span id="capturas-de-pantalla" aria-hidden="true"></span>

## Screenshots

**F12** invokes `ScreenshotManager::Take`. The manager copies the window to a texture, retrieves the image, and saves a PNG in `Content/Screenshots`, creating the directory if needed.

The filename contains the date and time with milliseconds. The result is logged, and a sound plays when saving succeeds. The application needs write permission for that directory.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Resource loading and caching](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Engine/Source/Managers/ResourceManager.cpp).
- [ResourceManager API](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Managers/ResourceManager.h).
- [SaveManager persistence](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Source/Managers/SaveManager.cpp).
- [SaveManager API](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Include/Managers/SaveManager.h).
- [Single-writer lock](https://github.com/Arukado01/AwesomeEngine/blob/0cd7286d246c24730046fd357491fa2dfacdd8e1/Engine/Source/Utils/FileLock.cpp).
- [PNG screenshots](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/ScreenshotManager.cpp).
