---
title: 設定
description: ウィンドウ、時間、音声、カーソルの値と、現在の JSON 設定の制限を説明します。
order: 3
category: はじめに
---

<span id="el-archivo-de-configuración" aria-hidden="true"></span>

## 設定ファイル

起動時に `Content/Config.json` を読み込みます。例では `games` の項目を1つだけ示しています。コミット `bdddbb4` 以降、エンジンのファイルではこのリストは空です。

```json
{
  "windowTitle": "Awesome Engine",
  "windowSize": [800, 800],
  "frameRateLimit": 120,
  "disableSfmlLogs": true,
  "maximumDeltaTime": 0.03,
  "globalVolume": 100,
  "backgroundColor": [100, 100, 100],
  "cursorSize": 21,
  "cursorSpeed": 800,
  "joystickDeadzone": 0.1,
  "games": [
    {
      "name": "Clicker",
      "title": "Clicker",
      "controls": "Hit: Left Click / South"
    }
  ]
}
```

<span id="qué-controla-cada-valor" aria-hidden="true"></span>

## 各設定値の役割

| キー | 効果 |
| --- | --- |
| `windowTitle` | SFML ウィンドウのタイトル。 |
| `windowSize` | ウィンドウモードの初期サイズと、ゲーム領域の論理サイズです。 |
| `frameRateLimit` | ウィンドウに指定するフレーム上限。キーがない場合の既定値は 120 です。 |
| `disableSfmlLogs` | `true` のとき、SFML のエラーストリームの出力を抑制します。 |
| `maximumDeltaTime` | TimeManager が各フレームで渡すシミュレーションの最大デルタ時間。単位は秒です。 |
| `globalVolume` | SFML のリスナーに適用する全体音量。 |
| `backgroundColor` | RenderManager が使用する背景の RGB 色。 |
| `cursorSize` | `Icon.png` を使うカーソルの長辺のピクセル数です。既定値は24です。 |
| `cursorSpeed` | コントローラーで移動させる場合のカーソル速度。 |
| `joystickDeadzone` | コントローラーのスティックの既定のデッドゾーン。カーソルとシーンの両方に使われます。プレイヤーが `Save.json` に保存した値が優先されます。 |

120 フレームという上限は設定値であり、**性能の測定結果ではありません**。シミュレーションが固定タイムステップを使うことも意味しません。時間はフレームごとに変動し、`maximumDeltaTime` で制限されます。

<span id="cambiar-la-configuración" aria-hidden="true"></span>

## 設定を変更する

アプリケーションを終了した状態で JSON を編集し、リポジトリのルートから再起動します。設定は起動時に読み込まれ、ファイルの自動再読み込みはありません。エディターの「Ajustes del proyecto」は、開いているルートの `Config.json` を編集し、エンジンが起動時に行うのと同じ検証をします。

例と同じキーと型を保ってください。ファイルがない場合や JSON が不正な場合でも起動は妨げられず、エンジンはすべて既定値を使います。キーが欠けている、型が違う、範囲外のいずれかの場合は、そのキーだけが既定値になり、ほかの値は保持されます。問題は起動時にファイル・項目・原因とともにログに記録されます。例: `Content/Config.json: field 'globalVolume' must be between 0 and 100 (found 150); using the default value`。

`windowSize` は各ゲームの基準サイズです。ウィンドウのサイズを変更すると、描画は実際のサイズに合わせて調整され、基準の座標と縦横比は保たれます。

<span id="configuración-de-cada-juego" aria-hidden="true"></span>

## 各ゲームの設定

`games` でメニューに表示するゲームと順序を指定します。`name` は `SceneFactory` の登録キー、`title` は表示名、`controls` は操作説明です。編集後は再起動してください。`name`・`title`・`controls` のいずれかが文字列でない項目はメニューから除外されます。`name` が登録済みのシーンと一致しない場合、ボタンは表示されますが何も起きません。どちらの場合も起動時にログで通知されます。

これらの項目の後ろに、`ae-project` で生成した各プロジェクトのボタンが追加されます。`Config.json` がない場合や無効な場合も同じです。`--hidden` で作成したプロジェクトは名前だけで登録されます。`menu.order` を指定したものが小さい順に先に並び、残りは ID 順に続きます。ボタンが1つもなければ、メニューに「Sin juegos disponibles」と表示されます。エンジンの `Config.json` と生成された各プロジェクトの `Config.json` では `games` が空です。ボタンは記述子から作られるためです。詳しくは[独自のプロジェクトを作成する](/ja/docs/instalacion/#crear-un-proyecto-propio)を参照してください。

ルールは各プロジェクトの `Games/Include/Config` にあり、変更後は再ビルドが必要です。指定がなければ `Engine` は `Menu` シーンを開きます。`firstScene` キーで登録済みの別のシーンを指定できます。

<span id="preferencias-del-sitio-y-del-motor" aria-hidden="true"></span>

## サイトとエンジンの設定の違い

このサイトのライト、ダーク、システムの選択は、Web インターフェースだけを変更します。エンジンは `Content/Themes/Dark.txt` で TGUI を設定します。Web 側の選択機能が実行ファイルにも存在するとは想定していません。

<span id="fuentes" aria-hidden="true"></span>

## 参照ソース

- [Config.json の元の値](https://github.com/Arukado01/AwesomeEngine/blob/b60c7fdab4bf23f6bf3b7b226c50f7e3087927c2/Content/Config.json)。
- [ゲームのない Config.json](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Content/Config.json)。
- [EngineConfig の読み込み](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Core/EngineConfig.cpp)。
- [生成されたボタンの順序](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tools/ProjectGenerator/Source/Registry.cpp)。
- [起動時のシーン登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Core/Engine.cpp)。
- [デルタ時間の計算](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Managers/TimeManager.cpp)。
