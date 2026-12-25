---
title: シーンとライフサイクル
description: Scene の契約、ゲーム登録、遅延遷移、状態の後処理を説明します。
order: 7
category: エンジンのコア
---

<span id="el-contrato-de-una-escena" aria-hidden="true"></span>

## シーンの契約

シーンは `EngineContext` を参照で受け取り、開始、更新、描画の方法を定義します。基準リビジョンには次の契約があります。

```cpp
class Scene {
protected:
  EngineContext &ctx;

public:
  Scene(EngineContext &context) : ctx(context) {}
  virtual ~Scene() = default;

  virtual void Start() = 0;
  virtual void Update() = 0;
  virtual void Render() const = 0;

  virtual void OnEvent(const sf::Event &) {};
  virtual void OnPause(bool /* pausa */) {};
  virtual void OnCleanup() {};
  virtual void OnService() {}
};
```

`Start`、`Update`、`Render` は必須です。そのほかのコールバックには空の実装があり、ゲームが必要とするときだけオーバーライドします。

<span id="responsabilidades-por-etapa" aria-hidden="true"></span>

## 各段階の責務

| 段階 | 実行されるタイミング | ゲームでの用途 |
| --- | --- | --- |
| コンストラクター | 最初のシーン登録表を作るとき。 | インスタンスのオブジェクトとリソースを準備します。 |
| `Start` | シーンを有効化または再開始するとき。 | ゲームをリセットし、操作を登録します。 |
| `OnEvent` | モーダルウィンドウが開いていない状態でイベントを受け取るとき。 | ゲームの個別イベントを処理します。 |
| `Update` | フォーカスがあり、モーダルウィンドウが開いていない各フレーム。 | ロジック、移動、状態を進めます。 |
| `Render` | アクティブなシーンのフレームを描くとき。 | オブジェクトを `ctx.renderer` に渡します。 |
| `OnPause` | 一時停止状態が変わったとき。 | シーンが管理する要素を停止または再開します。 |
| `OnCleanup` | シーンを離れる、または再開始する前。 | 音声を止め、引き継ぐべきでない状態を片付けます。 |
| `OnService` | エンジンの反復ごとに1回。フォーカスがないとき、一時停止中、モーダルウィンドウが開いているときも呼ばれます。 | ローカルネットワークや実時間タイマーなど、セッションのサービスを処理します。 |

コンストラクターと `Start` は同じではありません。インスタンスは登録表に残り、`Start` が何度も呼ばれることがあります。

<span id="registro-de-juegos" aria-hidden="true"></span>

## ゲームの登録

`SceneFactory::Scenes` は、名前と `unique_ptr<Scene>` を対応付ける `unordered_map` です。コミット `bdddbb4` 以降、エンジンのファクトリーはメニューシーンだけを登録し、その後に `Games/Projects/*.json` に記述されたプロジェクトのシーンを登録します。9本のゲームは AwesomeDemos プロジェクトで登録されます。

```cpp
scenes.emplace("Menu", std::make_unique<Menu::Game>(context));
GeneratedProjects::RegisterScenes(scenes, context);
```

指定がなければ `Engine` は `Menu` から起動します。`Config.json` の `firstScene` で、登録済みの別のシーンを指定することもできます。メニューは `Content/Config.json` の `games` から項目を読み込みます。コミット `bdddbb4` 以降、エンジンではこのリストは空です。項目の後ろには、`--hidden` で作成したものを除き、生成された各プロジェクトのボタンが追加されます。`menu.order` を指定したものが小さい順に先に並び、残りは ID 順に続きます。ボタンがなければ「Sin juegos disponibles」と表示されます。

<span id="transición-diferida" aria-hidden="true"></span>

## 遅延遷移

`SceneManager::ChangeScene` は、シーンが登録済みで、ほかの切り替えがまだ保留されていなければ、要求された名前を保存します。未知の名前はログにエラーを記録して拒否されます。Engine は次のイベント処理の開始時に、その要求を取り出します。

```text
ChangeScene(名前)
     ↓
保留中の要求
     ↓
次の ProcessEvent
     ↓
前のシーンの OnCleanup
     ↓
パーティクル、アニメーション、入力、シーンのポリシーをリセット
     ↓
アクティブなポインターを切り替え
     ↓
要求されたシーンの Start
     ↓
一時停止状態を同期
```

`RestartCurrentScene` は現在の名前で同じ仕組みを使います。オブジェクトを破棄して作り直すのではありません。そのため `Start` は、繰り返し呼ばれてもゲームを有効な状態に戻す必要があります。

<span id="explorar-una-implementación-real" aria-hidden="true"></span>

## 実際の実装を調べる

[Bounce](https://github.com/Arukado01/AwesomeDemos/blob/e8431ff7aeb19d1d3319bf333ba8f82db69a8cce/Games/Source/Bounce.cpp) は、ゲームクラスがコンテキストを受け取り、パドルと統計値を準備し、効果音と音楽を要求して、シーンのコールバックを利用する方法を示しています。

コミット `bdddbb4` 以降、エンジン自身のツリーにはゲームのシーンを置けません。`Games/` にファイルが1つでも現れると、`engine.boundary` テストが失敗します。シーンを追加するには、`ae-project` で[独自のプロジェクトを作成](/ja/docs/instalacion/#crear-un-proyecto-propio)し、プロジェクトの `Games/Include` で宣言して `Games/Source` に実装します。生成されたレジストリが、ビルドのたびに記述子からシーンを登録します。実行時に読み込むシーンプラグインはありません。

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

<span id="メニューへのアクセス制限" aria-hidden="true"></span>

<span id="volver-al-menú-principal" aria-hidden="true"></span>

## メインメニューに戻る

ゲーム中はポーズパネルの **Menu**、**M** キー、またはコントローラーの **Select** でメインメニューに戻れます。

<span id="fuentes" aria-hidden="true"></span>

## 参照ソース

- [Scene の契約](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Include/Scene/Scene.h)。
- [シーンのファクトリー](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Scene/ProjectSceneFactory.cpp)。
- [生成されたプロジェクトのレジストリ](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Include/Scene/ProjectRegistry.h)。
- [境界のチェック](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Boundary/CheckEngineBoundary.cmake)。
- [SceneManager の要求](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Managers/SceneManager.cpp)。
- [Engine の遷移処理](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Core/Engine.cpp)。
