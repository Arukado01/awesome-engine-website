---
title: 资源与持久化
description: 了解纹理、音效、字体和音乐的加载，以及 JSON 存档和引擎截图。
order: 6
category: 系统
---

<span id="dónde-busca-los-archivos" aria-hidden="true"></span>

## 文件查找位置

ResourceManager 在特定目录中解析文件名。请传入相对于对应资源类别的文件名，而不是从仓库根目录开始的完整路径。

| API | 目录 | 返回值 |
| --- | --- | --- |
| `FetchTexture(filename)` | `Content/Textures/` | `sf::Texture*` |
| `FetchSound(filename)` | `Content/Sounds/` | `sf::SoundBuffer*` |
| `FetchFont(filename)` | `Content/Fonts/` | `sf::Font*` |
| `FetchMusic(filename)` | `Content/Musics/` | `std::optional<sf::Music>` |

这些路径相对于应用的工作目录。因此必须从存在 `Content` 的仓库根目录运行程序。

<span id="cómo-funciona-la-caché" aria-hidden="true"></span>

## 缓存如何工作

纹理、声音缓冲区和字体保存在以文件名索引的映射中。后续请求会查询已有条目。以下函数来自参考代码：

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

管理器保留这些对象的所有权。使用方不应删除收到的指针。系统也没有公开的资源卸载、缓存失效或自动重新加载操作。

使用前请检查结果。加载失败时会返回 `nullptr`，缓存中不会留下任何内容，因此下一次请求会重新读取磁盘：只要修复文件就能恢复，无需重启。纹理、字体和声音都遵循这一约定。即使缓存增长，已返回的指针仍然有效。

<span id="música-y-sonido" aria-hidden="true"></span>

## 音乐与音效

短音效使用缓存的 `sf::SoundBuffer`。游戏在使用这些缓冲区时，创建并持有自己的 `sf::Sound` 音源。

`FetchMusic` 使用 `sf::Music` 对象打开文件，并通过 `optional` 返回；无法打开时返回 `std::nullopt`。ResourceManager 不缓存音乐：场景持有收到的对象，并控制播放。

项目中并非所有加载都经过管理器。RenderManager 的背景、着色器及部分核心资源由各自的类直接打开。

<span id="guardado-json" aria-hidden="true"></span>

## JSON 存档

SaveManager 在构造时从其根文件夹读取 `Save.json`。默认根文件夹是 `Content`，构造函数也接受其他文件夹。文件不存在或为空时，从空对象开始。其接口提供 `Set`、`Get`、`Has`、`Erase` 和 `Clear`。

`Set`、`Erase` 和 `Clear` 会留下待保存的更改。`Flush()` 立即写入这些更改，析构函数在退出时也会调用它；没有待保存的更改时不会触碰磁盘。删除最后一个键或用 `Clear` 清空全部内容同样会被保存。

每次写入都遵循三个步骤：

1. 获取 `Save.json.lock` 锁，同一时间只允许一个写入方。
2. 在同一文件夹中写入 `Save.json.tmp`，并重新读取以进行校验。
3. 将临时文件重命名覆盖 `Save.json`，一步完成。

如果任何一步失败，之前的文件保持不变，更改仍会等待下一次 `Flush()`。格式不变：使用四个空格缩进的 JSON。它仍然是本地存储，没有云存档。

`Flush()`、`LoadResult()` 和存档槽操作通过 `SaveResult` 报告结果：一个状态，以及一条包含文件和原因的消息。

| 状态 | 含义 |
| --- | --- |
| `Ok` | 操作成功完成。 |
| `Missing` | 没有文档：文件不存在或为空。 |
| `InvalidData` | 内容已损坏，或结构不符合预期。 |
| `FutureVersion` | 由更新的版本写入，不作改动。 |
| `Busy` | 另一个写入方持有锁。 |
| `IoError` | 无法读取、写入或替换文件。 |
| `InvalidArgument` | 存档槽名称或版本无效。 |

如果 `Save.json` 已损坏、不包含对象或无法读取，游戏会使用默认值继续运行。`LoadResult()` 会描述问题，日志也会记录，文件则原样保留：在你修复文件并重新打开游戏之前，不会向其中保存任何内容。

<span id="slots-con-versión" aria-hidden="true"></span>

### 带版本的存档槽

存档槽保存独立于 `Save.json` 键的文档，每个存档槽一个文件，位于 `<根目录>/Slots/<名称>.json`。每个文件把引擎不解析的游戏数据与其格式版本一起封装：

```json
{
    "data": {
        "turn": 12
    },
    "schemaVersion": 2
}
```

- `WriteSlot(name, version, data)` 使用与 `Save.json` 相同的步骤写入，并为每个存档槽使用独立的锁。
- `ReadSlot(name, supportedVersion)` 返回一个包含结果、版本和数据的 `SlotDocument`。
- 名称允许小写字母、数字、`-` 和 `_`，最多 64 个字符。版本从 1 开始。
- 旧版本会原样返回，迁移由游戏负责。更新的版本返回 `FutureVersion`，不附带数据。
- `WriteSlot` 永远不会替换已损坏或来自更新版本的存档槽。

测试持久化改动时，请在修改文件之前备份数据。

<span id="capturas-de-pantalla" aria-hidden="true"></span>

## 屏幕截图

**F12** 调用 `ScreenshotManager::Take`。管理器把窗口复制到纹理、获取图像，并将 PNG 保存到 `Content/Screenshots`，必要时会创建目录。

文件名包含日期和精确到毫秒的时间。结果会记入日志，保存成功后播放提示音。应用需要对该目录具有写入权限。

<span id="fuentes" aria-hidden="true"></span>

## 源码参考

- [资源加载与缓存](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Engine/Source/Managers/ResourceManager.cpp)。
- [ResourceManager API](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Managers/ResourceManager.h)。
- [SaveManager 持久化](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Source/Managers/SaveManager.cpp)。
- [SaveManager API](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Include/Managers/SaveManager.h)。
- [单一写入方锁](https://github.com/Arukado01/AwesomeEngine/blob/0cd7286d246c24730046fd357491fa2dfacdd8e1/Engine/Source/Utils/FileLock.cpp)。
- [PNG 截图](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/ScreenshotManager.cpp)。
