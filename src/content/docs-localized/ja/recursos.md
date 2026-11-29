---
title: リソースと永続化
description: テクスチャ、効果音、フォント、音楽の読み込み、JSON 保存、エンジンのスクリーンショットを説明します。
order: 6
category: システム
---

<span id="dónde-busca-los-archivos" aria-hidden="true"></span>

## ファイルの検索先

ResourceManager は特定のディレクトリ内でファイル名を解決します。ルートからの完全なパスではなく、対象カテゴリーからの相対的なファイル名を渡してください。

| API | ディレクトリ | 戻り値 |
| --- | --- | --- |
| `FetchTexture(filename)` | `Content/Textures/` | `sf::Texture*` |
| `FetchSound(filename)` | `Content/Sounds/` | `sf::SoundBuffer*` |
| `FetchFont(filename)` | `Content/Fonts/` | `sf::Font*` |
| `FetchMusic(filename)` | `Content/Musics/` | `std::optional<sf::Music>` |

パスはアプリケーションの作業ディレクトリに対する相対パスです。そのため `Content` があるリポジトリのルートから実行する必要があります。

<span id="cómo-funciona-la-caché" aria-hidden="true"></span>

## キャッシュの仕組み

テクスチャ、サウンドバッファー、フォントは、ファイル名をキーとするマップに保存されます。同じリソースを再度要求すると、既存の項目を参照します。次の関数は基準コードからの抜粋です。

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

これらのオブジェクトの所有権はマネージャーが保持します。利用側は受け取ったポインターを削除してはいけません。公開されたアンロード、キャッシュ無効化、自動再読み込みの操作もありません。

使用前に結果を確認してください。読み込みに失敗すると `nullptr` が返り、キャッシュには何も残りません。次の要求ではディスクを読み直すため、再起動しなくてもファイルを修復すれば復旧できます。テクスチャ、フォント、サウンドはいずれもこの契約に従います。返されたポインターは、キャッシュが大きくなっても有効なままです。

<span id="música-y-sonido" aria-hidden="true"></span>

## 音楽と効果音

短い効果音はキャッシュされた `sf::SoundBuffer` を使用します。ゲームはそのバッファーを使用する間、音源となる `sf::Sound` を作成して保持します。

`FetchMusic` は `sf::Music` オブジェクトでファイルを開き、`optional` に包んで返します。開けない場合は `std::nullopt` を返します。音楽は ResourceManager のキャッシュには保存されず、受け取ったオブジェクトをシーンが保持し、再生を制御します。

プロジェクト内のすべての読み込みがマネージャーを経由するわけではありません。RenderManager の背景、シェーダー、コアの一部リソースは、それぞれのクラスから直接開かれます。

<span id="guardado-json" aria-hidden="true"></span>

## JSON による保存

SaveManager は構築時に、ルートフォルダーの `Save.json` を読み込みます。既定のルートは `Content` で、コンストラクターには別のフォルダーも指定できます。ファイルがないか空の場合は、空のオブジェクトで開始します。インターフェースには `Set`、`Get`、`Has`、`Erase`、`Clear` があります。

`Set`、`Erase`、`Clear` は保留中の変更を残します。`Flush()` はそれをその場で書き込み、デストラクターも終了時に呼び出します。保留中の変更がなければディスクには触れません。最後のキーの削除や `Clear` による全削除も保存されます。

書き込みは毎回、次の3つの手順で行われます。

1. 書き込み側を1つに限る `Save.json.lock` のロックを取得します。
2. 同じフォルダーに `Save.json.tmp` を書き込み、読み直して内容を確認します。
3. 一時ファイルの名前を変更し、1回の操作で `Save.json` を置き換えます。

途中で失敗した場合、以前のファイルはそのまま残り、変更は次の `Flush()` まで保留されます。形式は変わらず、4スペースでインデントした JSON です。保存先は引き続きローカルのみで、クラウド保存はありません。

`Flush()`、`LoadResult()`、スロット操作は、結果を `SaveResult` で返します。`SaveResult` は状態と、ファイルと原因を示すメッセージから成ります。

| 状態 | 意味 |
| --- | --- |
| `Ok` | 操作が正常に完了しました。 |
| `Missing` | ドキュメントがありません。存在しないか空です。 |
| `InvalidData` | 内容が破損しているか、想定と異なる形をしています。 |
| `FutureVersion` | より新しいバージョンが書き込んだため、変更しません。 |
| `Busy` | 別の書き込み側がロックを保持しています。 |
| `IoError` | ファイルを読み込む、書き込む、または置き換えることができませんでした。 |
| `InvalidArgument` | スロット名またはバージョンが無効です。 |

`Save.json` が破損している、オブジェクトを含まない、または読み込めない場合、ゲームは既定値で続行します。`LoadResult()` が問題を説明し、ログにも記録されます。ファイルはそのまま保持され、修復してゲームを開き直すまで、何も保存されません。

<span id="slots-con-versión" aria-hidden="true"></span>

### バージョン付きスロット

スロットは、`Save.json` のキーとは独立したドキュメントを保存します。スロットごとに1ファイルで、場所は `<ルート>/Slots/<名前>.json` です。各ファイルは、エンジンが解釈しないゲームのデータを、その形式のバージョンと一緒に包みます。

```json
{
    "data": {
        "turn": 12
    },
    "schemaVersion": 2
}
```

- `WriteSlot(name, version, data)` は `Save.json` と同じ手順で書き込み、スロットごとに専用のロックを使います。
- `ReadSlot(name, supportedVersion)` は、結果、バージョン、データを持つ `SlotDocument` を返します。
- 名前に使えるのは小文字、数字、`-`、`_` で、最大64文字です。バージョンは1から始まります。
- 古いバージョンはそのまま返されます。移行はゲーム側の役割です。より新しいバージョンは、データなしで `FutureVersion` を返します。
- `WriteSlot` は、破損したスロットや、より新しいバージョンのスロットを置き換えません。

永続化の変更を試す前に、ファイルを編集する前のデータをバックアップしてください。

<span id="capturas-de-pantalla" aria-hidden="true"></span>

## スクリーンショット

**F12** は `ScreenshotManager::Take` を呼び出します。マネージャーはウィンドウをテクスチャにコピーし、画像を取得して `Content/Screenshots` に PNG を保存します。必要に応じてディレクトリも作成します。

ファイル名には日付とミリ秒単位の時刻が含まれます。結果がログに記録され、保存に成功すると音が鳴ります。アプリケーションには対象ディレクトリへの書き込み権限が必要です。

<span id="fuentes" aria-hidden="true"></span>

## 参照ソース

- [リソースの読み込みとキャッシュ](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Engine/Source/Managers/ResourceManager.cpp)。
- [ResourceManager の API](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Managers/ResourceManager.h)。
- [SaveManager の永続化](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Source/Managers/SaveManager.cpp)。
- [SaveManager の API](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Include/Managers/SaveManager.h)。
- [単一の書き込み側に限るロック](https://github.com/Arukado01/AwesomeEngine/blob/0cd7286d246c24730046fd357491fa2dfacdd8e1/Engine/Source/Utils/FileLock.cpp)。
- [PNG スクリーンショット](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/ScreenshotManager.cpp)。
