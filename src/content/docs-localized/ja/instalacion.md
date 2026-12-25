---
title: 導入とビルド
description: CMake と C++20 コンパイラーを準備し、実行ファイルをビルドして正しいディレクトリから起動します。
order: 2
category: はじめに
---

<span id="requisitos-del-proyecto" aria-hidden="true"></span>

## プロジェクトの必要条件

| ツール | 確認されている要件 |
| --- | --- |
| C++ コンパイラー | C++20 と、`std::format` を含む使用中の標準ライブラリ機能に対応していること。 |
| CMake | バージョン 3.28 以降。 |
| Git | プロジェクトのクローンと FetchContent による SFML の取得に必要です。 |
| Ninja | このガイドのコマンドで指定するジェネレーターを使う場合に必要です。 |
| インターネット接続 | 初回の構成時に依存ライブラリをダウンロードします。 |

`.vscode` の設定は Windows、MinGW GCC、Ninja、GDB を使用しています。以下のコマンドは `CMakeLists.txt` とその設定に基づくもので、認証済みのビルド対応表ではありません。

<span id="obtener-el-código" aria-hidden="true"></span>

## コードを取得する

各ツールを `PATH` から実行できるターミナルで、次を実行します。

```sh
git clone https://github.com/Arukado01/AwesomeEngine.git
cd AwesomeEngine
```

このドキュメントとまったく同じコードを確認するには、新しく取得したコピーで対象リビジョンを選択します。

```sh
git checkout 9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf
```

最後のコマンドは作業コピーを特定のコミットに切り替えます。変更を開発する場合は、作業を始める前に自分のブランチを作成してください。各ソースへのリンクも同じリビジョンを指しているため、将来の更新との差分を比較できます。

<span id="configurar-y-compilar" aria-hidden="true"></span>

## 構成とビルド

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug
cmake --build Build --parallel
```

コミット `341e902` 以降、CMake は `Engine/Source` を静的ライブラリとしてビルドし、同じビルドでプロジェクトジェネレーター `ae-project` も生成されます。`90c8a77` 以降、ゲームはエンジンに含まれず、`AwesomeEngine` はメニューだけを持つ最小限の実行ファイルです。エンジンを単独でビルドすると `AE_BUILD_EDITOR` が有効になり、エディター `AwesomeEditor` も生成されます。`-DAE_ENABLE_LAN=ON` を指定すると、ネットワークとルームサーバー `ae-rooms` が加わります。依存ライブラリは `FetchContent` で取得します。

- SFML 3.1.0。
- nlohmann/json 3.12.0。
- spdlog 1.16.0。
- TGUI 1.13.0。
- magic_enum 0.9.8。
- Dear ImGui 1.91.9b（docking ブランチ）と ImGui-SFML 3.0。`AE_BUILD_EDITOR` のときのみ。

Release ビルドを別に作る場合は、次を実行します。

```sh
cmake -S . -B BuildRelease -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build BuildRelease --parallel
```

プロジェクトには MSVC 向けのコンパイラーオプションもありますが、上記の手順では Ninja と環境内のコンパイラーを使用します。同じビルドディレクトリで異なるジェネレーターやコンパイラーを混在させないでください。

<span id="ejecutar-las-pruebas-unitarias" aria-hidden="true"></span>

## 単体テストを実行する

コマンドと利用できるスイートは[エンジンのテストガイド](/ja/docs/pruebas/)を参照してください。

<span id="ejecutar-en-windows" aria-hidden="true"></span>

## Windows で実行する

ターミナルの作業ディレクトリを、`Content` がある**リポジトリのルート**に保ちます。

```powershell
.\Build\AwesomeEngine.exe
```

起動するとメインメニューが開きます。コミット `90c8a77` 以降、エンジンにはゲームが含まれないため、プロジェクトがなければメニューに「Sin juegos disponibles」と表示されます。プロジェクトがゲームを提供する場合は、左クリックまたはコントローラーの南ボタンでカーソル下のゲームを起動し、右クリックまたは西ボタンで操作方法を表示します。

作業ディレクトリは重要です。設定、シェーダー、フォントなどのリソースは `Content/Config.json` のような相対パスで読み込まれます。`Build` から起動すると、エンジンがそれらを見つけられないことがあります。

<span id="crear-un-proyecto-propio" aria-hidden="true"></span>

## 独自のプロジェクトを作成する

`ae-project` はコミット `341e902` から使えるツールで、カタログのプロファイルをもとに、エンジンの外にある専用フォルダーへプロジェクトを作成します。カタログには4つのプロファイルがあります。`minimal@1` はメニューから入り、一時停止やリスタートができ、メニューへ戻れる、操作可能な2Dシーンです。`level-2d@1` はレベルを `Content/Scenes` のデータとして持ちます。`tactical-hex@1` はコストに基づく経路を持つ六角形の盤面、`tactical-stealth@1` は2つの高さと監視者がいる舞台です。エンジンのルートで、`list` はカタログを表示し、`plan` は何も書き込まずに公開予定のファイルを示し、`create` がそれらを公開します。

```sh
./Build/ae-project list
./Build/ae-project plan --id IslaDemo --profile minimal@1 --root ../IslaDemo
./Build/ae-project create --id IslaDemo --profile minimal@1 --root ../IslaDemo
```

`create` は `CMakeLists.txt`、`Content/Config.json`、`Games/Include` と `Games/Source` のシーンのファイルを公開し、最後に記述子 `Games/Projects/IslaDemo.json` を書き込みます。この記述子がプロジェクトの完成を示します。同じオプションでコマンドを繰り返しても何も変わらず、`create` が編集済みのファイルを上書きすることはありません。プロジェクトを変更するときは、`create` を繰り返さずに記述子を編集します。`add-part` はプロジェクトに `.h`/`.cpp` のペアを追加し、`validate --all` は記述子とファイルを確認します。

`create` の2つのオプションで、プロジェクトの表示方法が決まります。`--order` はメニューでのボタンの位置を1〜999で固定し、位置のないプロジェクトはその後ろに ID 順で並びます。`--project` は、ルートにまだ `CMakeLists.txt` がない場合に CMake プロジェクトと実行ファイルに名前を付け、指定しなければ ID が使われます。9本のデモもこの方法で作られており、`90c8a77` 以降は AwesomeDemos プロジェクトになっています。

エンジンのコピーに対してプロジェクトをビルドし、その `Build` フォルダーから実行します。CMake はそこに、エンジンの `Content/` にある基本リソースとプロジェクトの `Content/` をコピーします。

```sh
cd ../IslaDemo
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug "-DAE_ENGINE_DIR=../AwesomeEngine"
cmake --build Build --parallel
```

```powershell
cd Build
.\IslaDemo.exe
```

エンジンのメニューにプロジェクトのボタンが表示されます。PowerShell では `-DAE_ENGINE_DIR` を囲む引用符を残してください。引用符がないと、変数が空のまま CMake に渡ります。ローカルのコピーを使わずに再現可能なビルドを行うには、`-DAE_ENGINE_GIT_REPOSITORY` にエンジンの URL を、`-DAE_ENGINE_GIT_TAG` に固定のタグかコミットを指定します。`main`、`master`、`develop`、`HEAD` は変化するため拒否されます。

プロジェクトをテストするには、`ae_add_project_test(<name> PROJECT <target> SOURCES <cpp>... [LABELS <label>...])` を使います。ランナーの `main` を含めずにシーンとレジストリに対してテストをビルドし、実行ディレクトリから動くように CTest に登録します。

`ae-project` の終了コードは、成功で0、無効な入力で1、競合で2（ファイルは変更されません）、ファイルシステムのエラーで3です。

<span id="trabajo-con-vs-code" aria-hidden="true"></span>

## VS Code での作業

リポジトリにはビルドタスクと GDB によるデバッグ設定があります。デバッグ設定はエディター `Build/Editor/AwesomeEditor.exe` を起動し、作業ディレクトリは同じフォルダーです。

エディター設定の一部には作者の PC の絶対パスが含まれています。コンパイラーやツールのパスは自分の環境に合わせて変更してください。そのまますべての環境に適用できる要件ではありません。

<span id="si-la-compilación-o-el-arranque-fallan" aria-hidden="true"></span>

## ビルドや起動に失敗した場合

[トラブルシューティング](/ja/docs/problemas/)では、ツール、依存関係のダウンロード、リソース、コードの既知の制限を分けて説明しています。このガイドではインストーラーやマルチプラットフォームのバイナリは配布していません。

<span id="fuentes" aria-hidden="true"></span>

## 参照ソース

- [CMakeLists.txt](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/CMakeLists.txt)。
- [ビルドタスク](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/.vscode/tasks.json)。
- [デバッグと作業ディレクトリ](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/.vscode/launch.json)。
- [ae-project のコマンド](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tools/ProjectGenerator/Source/Cli.cpp)。
- [`ae_add_project` 関数](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/cmake/AwesomeEngineProject.cmake)。
- [プロジェクトの CMake テンプレート](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tools/ProjectGenerator/Templates/scene-basic@1/CMakeLists.txt.in)。
- [ゲームがないときのメニューの文言](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Scene/Menu/MenuConfig.h)。
