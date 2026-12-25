---
title: トラブルシューティング
description: ビルド、リソース、操作、保存、および対象リビジョンの制限に関する具体的な診断方法です。
order: 9
category: リファレンス
---

<span id="cmake-no-configura-el-proyecto" aria-hidden="true"></span>

## CMake でプロジェクトを構成できない

正しいルートディレクトリにいることと、`cmake --version` が 3.28 以降を示すことを確認してください。`-G Ninja` を選んだ場合は、Ninja とコンパイラーをターミナルから実行できることも確認します。

CMake は FetchContent を使用して依存関係をダウンロードします。接続、プロキシ、Git のエラーがあると、エンジンをコンパイルする前にこの段階で停止することがあります。ダウンロードの失敗と C++ のエラーを区別できるよう、元のメッセージを残してください。

ジェネレーターやコンパイラーを変更する場合は、新しいディレクトリで構成してください。別のツールで生成されたキャッシュを再利用しないでください。

<span id="el-compilador-no-encuentra-funciones-de-c20" aria-hidden="true"></span>

## コンパイラーが C++20 の機能を見つけられない

プロジェクトは C++20 を要求し、`std::format` などの標準ライブラリ機能を使用します。言語標準を選択しても、古いコンパイラー付属ライブラリに欠けている機能は追加されません。コンパイラーと標準ライブラリの両方のバージョンを確認してください。

`.vscode` のパスは作者の PC のものです。設定内のパスが無効だからといって、同じ場所にツールをインストールする必要はありません。

<span id="el-ejecutable-no-encuentra-configjson-o-los-recursos" aria-hidden="true"></span>

## 実行ファイルが Config.json やリソースを見つけられない

`Content` があるルートから実行します。

```powershell
.\Build\AwesomeEngine.exe
```

先に `Build` ディレクトリへ移動しないでください。設定、シェーダー、テクスチャ、フォント、音声は相対パスを使います。名前がローカルのファイルと完全に一致するかも確認します。`ae-project` で作成したプロジェクトでは逆に、その `Build` フォルダーから実行します。CMake はそこにエンジンの基本リソースとプロジェクトの `Content/` をコピーします。詳しくは[独自のプロジェクトを作成する](/ja/docs/instalacion/#crear-un-proyecto-propio)を参照してください。

`Config.json` がない場合や JSON が不正な場合でも、エンジンは既定値で起動し、そのことをログに記録します。たとえばルート以外から実行すると `Content/Config.json: cannot open the file; using default settings` と表示されます。型が違うキーや範囲外のキーは、そのキーの値だけが失われます。[基準ファイル](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Content/Config.json)と比較し、想定される型を保ってください。

<span id="fallos-en-sistemas-sensibles-a-mayúsculas" aria-hidden="true"></span>

## 大文字と小文字を区別する環境での失敗

コミット `cb15321` までは、Git 上の `Engine/Include/utils` が小文字のままで include は `Utils` と書いていたため、大文字と小文字を区別するシステムではエンジンをビルドできませんでした。このコミット以降、Git 上でもフォルダー名は `Utils` です。

一般的な Windows 設定ではこうした違いが許容されますが、ほかのシステムでは拒否される場合があります。新しく追加するパスの大文字と小文字を確認してください。WSL 上の Ubuntu 24.04 でビルドとテストを行ったルームサーバー `ae-rooms` を除き、このドキュメントでは Linux/macOS への対応やビルドを検証済みとはしていません。

<span id="menu-o-la-tecla-m-detienen-la-aplicación" aria-hidden="true"></span>

<span id="menu-や-m-キーでアプリが停止する" aria-hidden="true"></span>

<span id="el-menú-no-muestra-un-juego" aria-hidden="true"></span>

## メニューにゲームが表示されない

コミット `bdddbb4` 以降、エンジンにはゲームが含まれないため、プロジェクトがなければメニューに「Sin juegos disponibles」と表示されます。生成されたプロジェクトのボタンは記述子から作られます。`--hidden` で作成していないかを確かめ、`ae-project validate --all` で確認してください。ゲームが `Content/Config.json` の `games` にある場合は、`name`・`title`・`controls` が文字列であることを確認してください。型が違う項目は除外され、どの項目かがログに記録されます。保存後に再起動してください。

ゲームは表示されるのにボタンを押しても何も起きない場合は、`name` が `SceneFactory` のキーと完全には一致していません。起動時にログで警告されます。

<span id="el-juego-se-pausa-al-cambiar-de-ventana" aria-hidden="true"></span>

## ウィンドウを切り替えるとゲームが一時停止する

これは定義された動作です。Engine はフォーカスを失うとシーンを一時停止します。フォーカスがない間は描画を止め、クロックの更新は続けます。戻ったときにオーバーレイが表示されていれば、Resume または Escape を使ってください。

一時停止中はゲームクロックと紐付いたクールダウンが停止し、実時間のクロックは進み続けます。独立した `Cooldown` は実時間を使います。

<span id="no-aparecen-los-efectos-o-cambia-su-aspecto-al-redimensionar" aria-hidden="true"></span>

## エフェクトが表示されない、またはサイズ変更で見え方が変わる

エフェクトチェーンは `sf::Shader::isAvailable()` が真の場合だけ設定されます。作成時には Bloom と Monitor が有効で、Glitch と色反転は通常の処理フローには接続されていません。

ウィンドウのサイズを変えると、主要なテクスチャが調整され、ゲーム領域の縦横比は保たれます。Bloom の内部テクスチャは、エフェクトの作成時に基準サイズから決まります。

<span id="un-mando-responde-de-forma-inesperada" aria-hidden="true"></span>

## コントローラーが予想と異なる反応をする

`Auto` プロファイルでは、ボタンマッピングは Microsoft のベンダーを識別し、それ以外のコントローラーには PlayStation の表を使用します。合わないコントローラーでは、シーンが Xbox、PlayStation、汎用のいずれかのプロファイルを指定でき、エンジンはそれを `Save.json` に保存します。`InputBindings.cpp` と SFML が返す識別情報を確認してください。汎用のコントローラーデータベースやボタンの再割り当て機能はありません。

<span id="el-guardado-no-se-borra-al-llamar-clear" aria-hidden="true"></span>

<span id="clear-を呼んでも保存データが消えない" aria-hidden="true"></span>

<span id="el-juego-no-guarda-los-cambios" aria-hidden="true"></span>

## ゲームが変更を保存しない

ログと、`Flush()` または `LoadResult()` が返す状態を確認してください。

- **起動時の `InvalidData` または `IoError`**：`Save.json` が破損していたか、読み込めませんでした。SaveManager はファイルをそのまま保持し、何も保存しません。ログにはファイルと原因が記録されます。アプリケーションを終了した状態でファイルを修復するか別の場所に移し、アプリケーションを開き直してください。
- **`Busy`**：別の書き込み側が `Save.json.lock` を保持しています。たとえば、同じフォルダーを使うエンジンの別インスタンスです。それを終了してから、もう一度試してください。
- **書き込み時の `IoError`**：一時ファイルを書き込めなかったか、ファイルを置き換えられませんでした。Windows では、たとえば `Save.json` が読み取り専用の場合や、別のプログラムで開かれている場合に起こります。以前のセーブはそのまま残り、変更は次の `Flush()` まで保留されます。
- **書き込み時の `InvalidData`**：保存するテキストに、有効な UTF-8 ではないものが含まれています。何も書き込まれず、以前のファイルは保持されます。

強制終了で残った `Save.json.tmp` は読み込まれず、次の保存で置き換えられます。変更を試す前に、`Content/Save.json` のコピーを保存してください。

<span id="no-se-guarda-una-captura" aria-hidden="true"></span>

## スクリーンショットが保存されない

F12 は `Content/Screenshots` に保存します。書き込み権限と空き容量を確認してください。ScreenshotManager は画像の保存結果を記録します。撮影音は保存処理が成功を返した場合だけ鳴ります。

<span id="comunicar-un-problema-reproducible" aria-hidden="true"></span>

## 再現可能な問題を報告する

[リポジトリ](https://github.com/Arukado01/AwesomeEngine)で issue を作るときは、使用したコミット、OS、コンパイラー、実行コマンド、作業ディレクトリ、エラーメッセージ、再現手順を含めてください。ローカルの変更があるかも明記すると、公開コードと開発中の作業を区別できます。

<span id="fuentes" aria-hidden="true"></span>

## 参照ソース

- [ビルド設定](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/CMakeLists.txt)。
- [Engine の動作](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Core/Engine.cpp)。
- [Config.json の診断](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Core/EngineConfig.cpp)。
- [実際のシーン登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Scene/ProjectSceneFactory.cpp)。
- [SaveManager の永続化](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Managers/SaveManager.cpp)。
