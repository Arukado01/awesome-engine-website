---
title: エンジンのテスト
description: CMake と CTest でテストを実行する方法と、各テストスイートの対象を確認します。
order: 10
category: テスト
---

<span id="compilar-y-ejecutar-las-pruebas" aria-hidden="true"></span>

## テストのビルドと実行

リポジトリのルートで、テストを有効にして CMake を設定し、ビルドしてから CTest を実行します。

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON
cmake --build Build --parallel
ctest --test-dir Build --output-on-failure --no-tests=error
```

エディターと CharacterLab のスイートは `AE_BUILD_EDITOR` があるときに存在し、エンジンが最上位のプロジェクトであれば有効になります。ネットワークのスイートは、オプションのネットワークを有効にしたときだけ存在します。

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON -DAE_ENABLE_LAN=ON
```

これにより、Windows では CTest に137個のテストが登録されます。一部のスイートは Windows でのみビルドされ、その旨は各セクションに記載しています。ネットワークのスイートは `127.0.0.1` でのみ待ち受けと送信を行い、インターネットに出るのはオプションのサンプルだけで、それも `AE_TEST_NETWORK=1` のときに限られます。

<span id="suites-disponibles" aria-hidden="true"></span>

## 利用できるテストスイート

<span id="colisiones-2d" aria-hidden="true"></span>

### 2D 衝突判定

AABB の交差と分離、初期の重なり、移動中の衝突、衝突しない掃引、角での接触の6ケースを確認します。

このスイートだけをビルドして実行するには、`ae_collision_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_collision_tests --parallel
ctest --test-dir Build -R '^core[.]collision(\.|$)' --output-on-failure --no-tests=error
```

メインテストのみ（ネガティブテストを除く）を実行するには、`-R '^core[.]collision$'` を使用してください。

`core.collision` はウィンドウを開かずに6ケースを確認します。`core.collision.detects_failure` は `AE_TEST_FORCE_FAIL` で意図的に失敗させ、実行ファイルが0以外の終了コードを返すことを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/CollisionTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### スプライトアニメーション

初期状態、フレームの進行、ループ一周、`Once` モードの終了、一時停止と再開、リセット、コールバックによる進行の中断、各フレームの矩形、無効な引数、モード変更の10ケースを確認します。

このスイートだけをビルドして実行するには、`ae_sprite_animator_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` はウィンドウを開かずに10ケースを確認します。`Loop` と `Once` の両モードで再生し、一時停止中はフレーム位置を保持し、無効な時間や速度を無視し、`FrameRect` でアクティブフレームの矩形を計算することを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SpriteAnimatorTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### セーブと永続化

25ケースが SaveManager を確認し、各ケースはそれぞれ専用の一時ディレクトリで動作します。

- **キー：** ファイルがない場合や空のファイルでの起動、変更時に保持されるキー、複数のキーからの削除。最後のキーの削除と `Clear` は、開き直しても保持されます。
- **書き込み：** `Flush` はその場で書き込み、保留中の変更がなければディスクに触れません。以前の形式の `Save.json` は、1バイトも変えずに同じ内容で書き戻されます。
- **障害：** 破損した `Save.json`、途中で切れたもの、オブジェクトを含まないものは上書きされずに保持され、強制終了で残った一時ファイルは決して読み込まれません。一時ファイルを書き込めない場合やロックが使用中の場合も、以前のセーブはそのまま残ります。UTF-8 ではないテキストは、プログラムを終了させずにエラーを返します。
- **スロット：** `Save.json` とは別のバージョン付きドキュメント、古いバージョンと将来のバージョン、破損したスロット、スロットごとのロック、受け付けない名前。別のルートフォルダーを指定すると、すべてがその中に保存されます。
- **問い合わせ：** ツールは、メモリ上のキー、書き込み待ちの内容、スロットを、ディスクに触れずに読み取ります。

3つのケースは Windows でのみビルドされます。ファイルが読み取り専用、または別のプログラムで開かれているために置き換えが失敗する場合、書き込まれたばかりのファイルをウイルス対策ソフトが検査するように、別のプログラムが `Save.json` を一瞬だけ開く場合、そして `Save.json` は存在するが読み取れない場合です。置き換えが失敗した場合や読み取れない場合は以前のファイルが保持され、別のプログラムが一瞬開いた場合は、セーブはそのプログラムが手放すまで待ちます。

このスイートだけをビルドして実行するには、`ae_save_manager_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` はウィンドウを開かずにケースを確認し、実際の `Content/Save.json` には一切触れません。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SaveManagerTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### エンジンの設定

5ケースが、`AE_CONFIG_CASE` 変数で選ぶフィクスチャを使って `Config.json` の読み込みを確認します。`valid` シナリオは2つのゲームと60 FPS の上限を持つ完全なファイルを扱います。`minimal` シナリオは、120 FPS と24 px のカーソルを含む既定値を確かめます。`invalid` は途中で切れた JSON を読み込み、診断は壊れている位置を示し、起動時に例外は発生しません。`types` はフィールドごとに名前と原因を示す診断を出し、有効な部分は保持します。`missing` は `Config.json` なしで起動し、診断がパスを示して、エンジンは既定値を使います。5つすべてで、生成されたレジストリが提供する項目（ここでは代用の `ProjectRegistryStub.cpp`）は、`Config.json` の項目の後ろにメニューとして残ります。

`valid` シナリオでは、プロジェクトが宣言する開始シーンとウィンドウの最小サイズも確認します。どちらも省略可能で、書き間違いは診断されます。さらに、タイトルが UTF-8 としてデコードされること、ツールが使う `EngineConfig::Parse` が `gConfig` に触れずにエンジンと同じように同じファイルを読むことも確認します。

このスイートだけをビルドして実行するには、`ae_engine_config_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

5ケースはいずれもウィンドウを開かずに実行されます。各ケースは `Tests/Fixtures/Config` 内の自分のフォルダーにある `Content/Config.json` を読み込みます。ただし `missing` は、`Content/` のないそのフォルダーのルートから起動します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/EngineConfigTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="carpeta-de-arranque" aria-hidden="true"></span>

### 起動フォルダー

2つのスイートが、実行ファイルが起動時にどのフォルダーで動作するかを確認します。`core.launch_folder` は自分の実行ファイルのパスを知っており、別のフォルダーから起動された場合は、求められたものが隣にあるときだけ自分のフォルダーに移ります。空の名前や絶対パスは対象にならず、もう一度移っても何も変わりません。`core.runner_start.own` と `core.runner_start.bare` は、ゲームと同じように runner の起動処理をリンクし、別の `Content/` があるフォルダーから起動されます。隣に自分の `Content/` があるほうは自分のフォルダーに移って自分の `Config.json` を読み、ないほうは、エンジンの最小の実行ファイルと同じく、起動されたフォルダーに留まってそこにあるファイルを読みます。

これらのスイートだけをビルドして実行するには、`ae_launch_folder_tests`、`ae_runner_start_own_tests`、`ae_runner_start_bare_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_launch_folder_tests ae_runner_start_own_tests ae_runner_start_bare_tests --parallel
ctest --test-dir Build -R '^core[.](launch_folder|runner_start)' --output-on-failure --no-tests=error
```

3つのテストはいずれも `headless` で、ウィンドウを開きません。

[LaunchFolderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/LaunchFolderTests.cpp) · [RunnerStartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/RunnerStartTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### リソースキャッシュ

6ケースが、一時ディレクトリに用意したファイルで ResourceManager を確認します。

- 見つからないテクスチャや破損したテクスチャは、試すたびに `nullptr` を返し、ファイルが修復されるとすぐに読み込まれます。
- 同じ名前は、さらに数十個のテクスチャが追加された後でも常に同じポインターを返し、キャッシュ済みのテクスチャがディスクを読み直すことはありません。
- フォントも同じ約束を守り、キャッシュに入った後もグリフを生成し続けます。
- 失敗した読み込みを以前から再試行していたサウンドは、リグレッションとして確認しています。
- ツールはキャッシュに入ったものだけを整列して参照し、参照しても何も読み込みません。
- エンジンのカーソルは、フォルダーに専用のテクスチャがあればそれを使い、なければアイコンを使います。プロジェクトのウィンドウアイコンでカーソルは変わりません。

このスイートだけをビルドして実行するには、`ae_resource_manager_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

`core.resource_manager` は OpenGL でテクスチャとグリフを作成します。そのため、グラフィックスを必要とするほかのスイートと同じく、`headless` ではなく `integration` と `graphics` のラベルが付いています。グラフィックスを必要としない `headless` のテストだけを実行するには、ラベルで絞り込みます。

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/ResourceManagerTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### 入力とエッジ

30ケースが、ウィンドウを開かずに InputManager を確認します。

- **エッジ：** `Pressed` は引き続き、バインドされた入力のいずれかの現在の状態を表します。押し続けてもエッジは1回だけで、離すと離したときのエッジが発生し、2つのフレームの間に押して離した場合も検出されます。同じフレーム内で何度押してもアクションは1回だけで、2つのキーをバインドしている場合、1つ目が押されたままなら2つ目でエッジは繰り返されません。
- **デバイス：** マウスとコントローラーも、キーボードと同じくそれぞれのイベントでエッジを生成します。ボタンを押したままコントローラーを切断するとアクションは離された扱いになり、軸はしきい値をどちらの向きに越えてもエッジを生成します。
- **ホイール：** フレーム内の回転は合計され、縦と横は別々に扱われ、次のフレームではすべて0に戻ります。
- **一時停止：** メニューが開いているときやフォーカスがないときは、すべてが中立の状態を返し、届いた入力は保持されません。戻った後の新しい押下はエッジになり、一時停止中に離してもエッジにはなりません。同じ値で `SetPaused` を繰り返しても何も消えません。
- **バインド：** すでに押されている入力をバインドしても偽のエッジは生じず、バインドされていない入力はどのアクションも起動しません。`Clear` はバインド、エッジ、ホイールを消去し、次のシーンをまっさらな状態で始めます。シーンが更新されないフレームを越えてエッジが残ることはありません。
- **相対マウス：** 移動量はフレーム内で合計され、次のフレームで0に戻り、一時停止中は中立です。既定のコンストラクターはウィンドウなしで実際のハードウェアを読み取ります。
- **コントローラー：** 設定値はそれぞれの範囲に収められ、`Save.json` との往復で保たれます。書き間違えたフィールドがあるとその値は無効になります。`Auto` プロファイルはメーカーで選び、プレイヤーが固定したプロファイルはどのコントローラーにも適用されます。プロファイルに L2 と R2 のボタンがない場合は軸から読み取り、Xbox コントローラーでの XInput のようにシステムが別々に渡すトリガーは、Z 軸では打ち消し合っても同時に押せます。
- **操作ガイドとスティック：** 最後の操作に何が使われたかが分かるので、キーボードとコントローラーのどちらの操作ガイドを表示するかを決められ、使用中のコントローラーも分かります。メニューの方向入力は、スティックを倒したときに1回、最初の待ち時間の後にもう1回、その後は一定間隔ごとに1回パルスを出します。カーソル用のスティックはデッドゾーン内では静止し、特定のコントローラーの軸はプレイヤーのデッドゾーンを適用して-1から1までの値を取り、一時停止中は中立になります。
- **問い合わせ：** ツールは、バインドされた各入力をアクション順に並べて読み取り、中立の状態も読み取ります。

このスイートだけをビルドして実行するには、`ae_input_manager_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` はウィンドウを開かずに30ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/InputManagerTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### シーン切り替え

6ケースが SceneManager を確認します。4ケースは名前を検証します。レジストリがない場合は従来どおりどの名前も受け付け、フレーム内で最初の切り替えが優先されます。レジストリがある場合、未知の名前は拒否されますが、同じフレーム内の有効な切り替えは妨げられません。名前は大文字と小文字を区別するため、`runner` は `Runner` とは別物です。最初のシーンより前に再起動しても空の名前は予約されません。残りの2ケースは、既定では一時停止と終了がエンジンの管轄であること（シーンが自分で扱うよう要求でき、シーンが切り替わるとエンジンに戻ります）と、終了は要求として出され、シーンを変えずにエンジンが処理するまで保留されることを確認します。

このスイートだけをビルドして実行するには、`ae_scene_manager_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` はウィンドウを開かずに6ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SceneManagerTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### 画面モードの確認

17ケースが、確認付きの画面モード変更と、そこから保存される内容を確認します。期限前に確定すると新しいモードが残り、保留は何も残りません。キャンセルすると前のモードに戻り、期限切れでも元に戻りますが、期限前には何も起きません。ゲームが一時停止中でも実時間の時計だけは進むため、期限は同じように切れます。確定前の2回目の要求は最後に確定したモードを保持し、保留がなければ確定、キャンセル、期限切れのいずれも何も返しません。モードは `Save.json` に保存されます。形式は往復で保たれ、既存のセーブにある形式も読み込まれますが、別の形式の値は解釈されず、エンジンはウィンドウモードのままになります。

各モードはそれぞれのサイズを保持し、サイズを書き間違えると値全体が無効になり、古いセーブは変わりません。ボーダーレスは、そのモードのときだけ保存されます。提示されるウィンドウサイズは、デスクトップに収まる一般的なサイズに、デザインのサイズとデスクトップのサイズを加えたもので、重複なしに小さい順に並びます。フルスクリーンの解像度は、最小値に達するシステムの解像度にデスクトップの解像度を加えたもので、要求されたモードはウィンドウが受け付ける範囲に調整されます。フレームの刻み方も保存されます。垂直同期は常に、FPS の上限は選ばれた場合だけ保存されます。別の形式の値は適用されず、プロジェクトの設定で起動し、垂直同期を使う場合は上限を設けません。

このスイートだけをビルドして実行するには、`ae_display_settings_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` はウィンドウを開かずに17ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/DisplaySettingsTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### ビューのフィット

11ケースが、ウィンドウ内へのコンテンツの収め方を確認します。整数スケールなしでは、どのサイズでも以前と同じ収め方になります。整数スケールありでは、コンテンツはデザインのちょうど整数倍の大きさになり、整数ピクセルの位置から始まります。スケール1でもデザインが収まらない場合は従来の小数倍の収め方を使い、最小化されたウィンドウでは0で割ることなく既定のビューを返します。ピッキングはどちらのモードでも機能し（コンテンツの四隅と中心がデザイン座標になります）、正方形でないデザインでは短いほうの軸に合わせます。

デザインを拡張すると、ウィンドウ全体がコンテンツになります。合うほうの辺はデザインと同じ長さになり、もう一方の辺が伸びます。整数スケールでは、デザインの1単位が整数個のピクセルを占めます。拡張は要求したときだけ行われます。既定では従来どおり帯の付いた収め方になり、面積のないウィンドウでも拡張時に0で割ることはありません。エンジンのインターフェースは、シーンがデザインとインターフェースの両方を拡張しない限り帯付きのままで、両方を拡張した場合はシーンと同じビューを使います。

このスイートだけをビルドして実行するには、`ae_view_fit_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` はウィンドウを開かずに11ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Graphics/ViewFitTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="ventana-y-modos-de-pantalla" aria-hidden="true"></span>

### ウィンドウと画面モード

10ケースが WindowManager を確認します。シーンがウィンドウに求める内容と、エンジンがシーンに伝える内容を、テスト側でエンジンを模擬して確かめます。エンジンが何も伝えていない間は、ホストのウィンドウの場合と同じく、マネージャーは要求を受け付けません。エンジンが適用した内容は参照でき、リビジョンは何かが変わったときだけ変わります。フルスクリーンはモード全体を指定して要求し、各モードはそれぞれのサイズを保持します。最大化はウィンドウ側の操作で、サイズを固定すると通常のウィンドウに戻ります。同じフレーム内の2つの要求はまとめられ、試行中の変更はシーンから見えてシーンが応答し、ボーダーレスは最大化しないウィンドウの形の1つで、垂直同期と FPS の上限はモードとは別に要求します。

このスイートだけをビルドして実行するには、`ae_window_manager_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_window_manager_tests --parallel
ctest --test-dir Build -R '^core[.]window_manager(\.|$)' --output-on-failure --no-tests=error
```

`core.window_manager` はウィンドウを開かずに10ケースを確認します。`core.window_manager.detects_failure` は `AE_TEST_FORCE_FAIL` で意図的に失敗させ、実行ファイルが0以外の終了コードを返すことを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/WindowManagerTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="superficie-de-presentación" aria-hidden="true"></span>

### 表示サーフェス

5ケースが、ホストのパネルのようにウィンドウ全体ではないサーフェスにゲームをどう表示するかを、SFML がサイズしか使わない偽の描画先で確認します。どのサーフェスでも収め方は中央揃えで歪まず、デザイン上の点は最大1ピクセルの誤差で往復します。ウィンドウ全体を占めるサーフェスでは従来の収め方のままで、最小化されたウィンドウではビューは変わらず0で割ることもなく、面積のないサーフェスは有限で空のビューポートを残します。拡張したインターフェースは、ホストのパネルでもサーフェスを満たし、エンジンのカーソルと同じく、各点をシーンのピクセルに対応させます。

このスイートだけをビルドして実行するには、`ae_presentation_surface_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_presentation_surface_tests --parallel
ctest --test-dir Build -R '^graphics[.]presentation_surface$' --output-on-failure --no-tests=error
```

`graphics.presentation_surface` はウィンドウを開かずに5ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Graphics/PresentationSurfaceTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="anfitrión-y-atajos-del-motor" aria-hidden="true"></span>

### ホストとエンジンのショートカット

純粋なロジックの2つのスイートが、エンジンがホストとシーンに委ねる判断を確認します。

- `core.engine_host`、18ケース：既定のホストは独立したゲームで、専用のウィンドウ、エンジンのメニューとカーソルを持ちます。別のホストが再定義する各接点は、基底クラスを通して問い合わせます。既定の一時停止はシーンと入力をまとめて止めます。フォーカスがないときに時計を止めない場合、シーンは動き続け、入力だけが中立になります。一時停止中の再生は、要求されたステップごとに FPS 上限での1フレーム分のデルタで `Update` を1回進め、停止すると残りのステップは破棄されます。マウスとタッチのイベントはテクスチャの原点基準に変換され、リピートのフィルターは各キーの最初の押下とその文字を通しますが、リピートは通しません。
- `core.engine_shortcuts`、6ケース：既定ではショートカットは従来どおりです。自分で一時停止を扱うシーンは、Esc、R、M、Start、Select を受け取り、エンジンはそれらに何もしません。ただし、未確定の画面モード変更がある場合は、その確認が優先されます。ウィンドウを閉じるとエンジンが終了しますが、シーンが自分で判断すると要求した場合は別です。画面モード変更の確認を自分で行うシーンは、Enter、Esc、Start を受け取ります。

これらのスイートだけをビルドして実行するには、`ae_engine_host_tests`、`ae_engine_shortcuts_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_engine_host_tests ae_engine_shortcuts_tests --parallel
ctest --test-dir Build -R '^core[.]engine_(host|shortcuts)$' --output-on-failure --no-tests=error
```

どちらも `headless` で、ウィンドウを開かず、エンジンも起動しません。

[EngineHostTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/EngineHostTests.cpp) · [EngineShortcutsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/EngineShortcutsTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### 六角グリッド

6ケースが六角形グリッドのユーティリティを確認します。立方体距離は自分自身との距離がゼロで、対称であり、期待値と一致します。隣接は歴史的順序に従い、すべて異なり1ステップ離れます。1回の回転で各方向は順序の次へ進み、6回の回転で元に戻り、負の回転は逆方向に進み、原点からの距離は変わりません。連続座標の回転はセルの回転と一致し、セルは `q`、次に `r` で整列されます。これは探索の順位決めです。

このスイートだけをビルドして実行するには、`ae_hex_grid_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` はウィンドウを開かずに6ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Navigation/HexGridTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### 重み付き探索

12ケースがグリッド上のコスト付き探索を確認します。2つの経路の同着は歴史的順序で決まり、2回の実行は同じ結果になります。到達可能な各セルには、登録されたコストと一致する連続した経路があります。ブロックされたセルは迂回を強制し、経路は決して踏まず、孤立したセルは存在しても到達できず、到達不可能な目的地は拒否されます。半径ゼロは開始セルのみをコストゼロで返します。予算不足では、コスト3の目的地は2では届かず3で届きます。単位ごとのコストでは、森で歩兵は遅くなり騎兵はならず、それぞれが自分の経路を選びます。コストゼロは許され探索を終え、負のコストはブロックとして扱われ負の距離は現れません。穴のある不規則なマップも一貫性を保って迂回し、巨大なコストでも整数はオーバーフローせず、不完全なデータでの再構築は経路を捏造しません。

このスイートだけをビルドして実行するには、`ae_weighted_search_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` はウィンドウを開かずに12ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Navigation/WeightedSearchTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### アキソノメトリック投影

7ケースがアキソノメトリック投影を確認します。歴史的な基底では結果が Plaguefront の式と一致します。6方向とズームでの往復は誤差1ピクセル未満で点を復元し、6回の回転は初期基底を正確に返します。逆変換は Plaguefront のものと一致し（`q = x / 30`、`r = (y + 6h - 14q) / 28`）、高さに依存します。同じピクセルでも想定する高さが違えば別の点に落ちます。反転できない基底は正しい原因とともに拒否され、非常に扁平でも有効な基底は受け付けられ、真上からのビューのように何も動かさない高さもあり得ます。

このスイートだけをビルドして実行するには、`ae_axonometric_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` はウィンドウを開かずに7ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Graphics/Axonometric2DTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### メニューのグリッド

5つのケースが、メニューのボタンを配置する `LayoutButtons` を確認します。ゲームがなければ列もゼロ除算もない空のグリッドを返し、1本なら 800 × 800 のウィンドウで (400, 432) を中心とする1列になります。8本なら2列4行で、5番目のボタン（デモのメニューでは Runner）が (213.3, 510.2) に来ます。9本なら5行目が加わり、最後のボタンは1列目に置かれます。1〜20本では、1280 × 720 のウィンドウでも、すべての値が有限で、ウィンドウに収まり、ヘッダーの下に位置します。各ボタンは、少なくとも `CARD_PADDING` の余白を保ってカードの内側に収まります。

このスイートだけをビルドして実行するには、`ae_menu_layout_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` はウィンドウを開かずに5つのケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/MenuLayoutTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### プロジェクトのレジストリ

2つのケースが、生成されたテーブルの代わりに代替実装を使い、エンジンと `ae-project` が生成するレジストリの橋渡しを確認します。同じ名前を2回登録すると、その名前を示すエラーで失敗し、登録済みのシーンは保たれます。`projectId` によるカタログの検索は完全一致で大文字と小文字を区別し、行がなければプロジェクトにカタログがないことを示します。

このスイートだけをビルドして実行するには、`ae_project_registry_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` はエンジンのライブラリをリンクし、ウィンドウを開かずに2つのケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/ProjectRegistryTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="consultas-de-los-gestores" aria-hidden="true"></span>

### マネージャーへの問い合わせ

4ケースが、エディターのパネルがマネージャーに対して行う読み取り専用の問い合わせを、何も変更せずに確認します。一時停止はゲームの時計から読み取ります。生きているオーディオグループとそのソースは、ソース自身から見える内容と一致し、閉じたグループは数に入らなくなります。生きている各アニメーターは、グループ、クリップ、フレーム、速度、一時停止を報告します。生きているパーティクルは、読み取った上限を決して超えません。

このスイートだけをビルドして実行するには、`ae_manager_queries_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_manager_queries_tests --parallel
ctest --test-dir Build -R '^core[.]manager_queries(\.|$)' --output-on-failure --no-tests=error
```

`core.manager_queries` はサウンドソースを作成してオーディオデバイスを開くため、`integration` ラベルが付いています。`core.manager_queries.detects_failure` は `AE_TEST_FORCE_FAIL` で意図的に失敗させ、実行ファイルがそれを報告することを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/ManagerQueriesTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="el-motor-en-marcha" aria-hidden="true"></span>

### 動作中のエンジン

3つのスイートが、表示されることのないウィンドウの子ウィンドウで本物の `Engine` を起動します。そのため、画面には何も現れず、フォーカスも奪いません。

- `core.scene_service`、6ケース：エンジンは、フォーカスがないとき、一時停止を開いているとき、再生が一時停止中または停止中のときも、反復ごとに `OnService` を呼び出します。`GetRealDeltaTime` は1を上限とする実時間の秒数を返します。
- `core.interface_dialogs`：`RenderPolicy::extendInterface` を指定すると、TGUI のインターフェースはシーンの拡張デザイン全体を占め、一時停止と画面モードの確認はその中央に配置されます。横長（21:9）でも縦長（5:4）でも同じです。拡張しなければ何も変わりません。
- `core.scene_cycles`：メニューからシーンに入り、再起動し、フォーカスを失い、一時停止を開いてメニューに戻る操作を20回繰り返し、ウィジェット、サウンド、テクスチャ、メモリ、プロセスがシステムから確保しているものが増えないことを確かめます。

これらのスイートだけをビルドして実行するには、`ae_scene_service_tests`、`ae_interface_dialogs_tests`、`ae_scene_cycles_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_scene_service_tests ae_interface_dialogs_tests ae_scene_cycles_tests --parallel
ctest --test-dir Build -R '^core[.](scene_service|interface_dialogs|scene_cycles)' --output-on-failure --no-tests=error
```

Windows でのみ存在し、`integration` ラベルが付き、1つずつ順番に実行されます（`RUN_SERIAL`）。ダイアログとサイクルの `detects_failure` 版は意図的に失敗させます。サイクルのほうは、毎回ウィジェット、サウンド、テクスチャ、メモリを残し、計測がそれを捉えた場合にだけ失敗します。

[SceneServiceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SceneServiceTests.cpp) · [InterfaceDialogsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/InterfaceDialogsTests.cpp) · [SceneCyclesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SceneCyclesTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="niveles-como-documentos" aria-hidden="true"></span>

### ドキュメントとしてのレベル

3つのスイートが、エンジンがドキュメントとして保存するレベルを扱います。

- `core.scene_document`：ウィンドウも SFML も使わない、シーンドキュメント v1。サンプルを読み込み、書き出して読み直すと同じバイト列になり、その結果はキーの順序、空白、数値の書き方に左右されません。無効なドキュメントはファイル、フィールド、原因を示して拒否され、読み込み済みのものは置き換えられません。将来のバージョンは解釈も書き直しもされず、移行はコピーに対して行われます。
- `core.document_world`：ウィンドウもリソースも使わない、実行中のレベル。ビヘイビアはドキュメント順に更新され、アニメーションは1ステップにつき1回進み、トリガー領域を通過するたびに進入と退出が1回ずつ発生します。途中で要求された追加、削除、プレハブ、レベルの切り替えは最後に順番どおり適用され、20回読み込んでもアニメーションマネージャーは元のままです。
- `core.document_scene`：ゲームと同じく、ウィンドウ、テクスチャ、オーディオを使うドキュメントシーン。カメラを使ってレイヤーごとに描画し、一時停止、再開、再起動、メニューへの復帰を20回繰り返してもカウンターは変わりません。ゴールを通過するとその音を鳴らし、未知のビヘイビアやリソースの欠落があれば、メニューに戻れるエラー画面を表示します。さらに、`scene-doc@1` テンプレートの初期レベルを読み込みます。

これらのスイートだけをビルドして実行するには、`ae_scene_document_tests`、`ae_document_world_tests`、`ae_document_scene_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_scene_document_tests ae_document_world_tests ae_document_scene_tests --parallel
ctest --test-dir Build -R '^core[.](scene_document|document_world|document_scene)' --output-on-failure --no-tests=error
```

最初の2つは `headless` で、それぞれ `detects_failure` 版があります。`core.document_scene` には `integration`、`graphics`、`audio` のラベルが付き、単独で実行され（`RUN_SERIAL`）、`Save.json` を除いた `Content/` のベースのコピーで動作します。

[SceneDocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/SceneDocumentTests.cpp) · [DocumentWorldTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/DocumentWorldTests.cpp) · [DocumentSceneTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Core/DocumentSceneTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="apariencia-de-personajes" aria-hidden="true"></span>

### キャラクターの外見

2つのスイートが、ウィンドウ、SFML、レンダラーを使わずに Character System の論理的な中核を確認します。

- `characters.appearance`：工房サンプルのカタログが読み込めて整合していること、そしてカタログにないパーツ、代替のない必須スロット、成立しない除外、未知のフィールドといった各エラーがファイルとフィールドを示して診断されることを確かめます。外見は5つのフィールドで書き出され、同じバイト列で戻ります。別のカタログや別のバージョンの外見は診断され、拒否のたびにスロットと規則が示され、入力した外見は変わりません。偽のアダプターが ID を「3D モデル」に変換し、中核がアートに依存しないことを示します。
- `characters.representation`、3ケース。JSON だけをリンクする実行ファイルで確認します。外見は ID によってディスクから開き直され、どの表現の情報も含みません。模擬したポーズは選択、アクション、ティックを別々に受け取り、アクターの識別情報、インベントリ、装備は変わりません。アトラスの領域を移動する互換リビジョンは、移行時にバージョンだけを変えます。

これらのスイートだけをビルドして実行するには、`ae_characters_appearance_tests`、`ae_characters_representation_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_characters_appearance_tests ae_characters_representation_tests --parallel
ctest --test-dir Build -R '^characters[.](appearance|representation)' --output-on-failure --no-tests=error
```

どちらも `headless` です。`characters.representation.detects_failure` は `AE_TEST_FORCE_FAIL` で意図的に失敗させます。

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/AppearanceTests.cpp) · [RepresentationTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/RepresentationTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="catálogo-de-personajes" aria-hidden="true"></span>

### キャラクターカタログ

2つのスイートが、2D キャラクターのカタログを開きます。

- `characters.catalog`、ウィンドウなし：同じローカル ID を持つ2つのゲームと、共有パッケージ。各ゲームは自分の `Content/` で自分のパーツを解決し、もう一方のファイルは見えません。両方がインポートするパッケージからは同じパーツが得られます。足りないビューはミラーで補われます。アートのないパーツ、許可されていないインポートや別のゲームのカタログからのインポート、インポートの循環、別のゲームのリソースへの参照、ハッシュやサイズが一致しないページは拒否され、失敗した試行の間もアクティブなカタログはそのまま保たれます。
- `characters.consumer`：ゲームと同じようにエンジン全体をリンクし、生成されたレジストリの表からカタログを開きます。カタログのないプロジェクトには行がなく、それでも問題なく動作します。ツールが保存した外見はカタログに照らして検証されてから適用され、シーンは読み込み経路に CharacterLab がなくてもアクションを再生します。

これらのスイートだけをビルドして実行するには、`ae_characters_catalog_tests`、`ae_characters_consumer_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_characters_catalog_tests ae_characters_consumer_tests --parallel
ctest --test-dir Build -R '^characters[.](catalog|consumer)$' --output-on-failure --no-tests=error
```

`characters.catalog` は `headless` で、`characters.consumer` には `graphics` と `generator` のラベルが付いています。

[CatalogTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/CatalogTests.cpp) · [ConsumerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/ConsumerTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="compositor-pistas-y-rigs-de-personajes" aria-hidden="true"></span>

### キャラクターのコンポジター、トラック、リグ

5つのスイートが、2D キャラクターの合成と動きを確認します。

- `characters.sprite`：描画せずに、コンポジターと時計を確認します。ビューの選択は向きをヒステリシス付きで4つまたは8つの区画に量子化し、見た目のスケールは1回だけ適用され、各アクターは自分の時計を持ちます。合計時間が同じなら、更新を何回に分けても同じフレームと同じマーカーになります。アクションの途中で装備したり向きを変えたりしてもフレームは保たれ、W は E のミラーから作られます。
- `characters.render`：ウィンドウなしで、実際にレンダーテクスチャに描画します。ランタン、乗算による色付け、透明度、ミラー、足元を基準にした2倍のスケール、そしてアトラスの領域を配置し直しても1ピクセルも変わらずに描画されるリビジョンを確認します。
- `characters.tracks`：骨盤でつながった脚と胴体に、別々のアクションを割り当てます。各トラックは自分の時計と一時停止を持ち、胴体はどのビューのどのフレームでも骨盤に追従し、姿勢の描画順は脚のアクションが決めます。
- `characters.rigs`：ビューごとの各関節の可動域（逆向きに曲がった膝が公開されないようにします）、パーツ同士の接合、そしてリグのテンプレート。テンプレートから派生したものは、テンプレートに触れずに編集できます。
- `characters.motion`：ビューごとの各ボーンの長さ、各アクションの接地と前進量（接地した足が滑らないようにします）、シルエット、派生を含むクリップのテンプレート、そしてパーツのアートの投影。

これらのスイートだけをビルドして実行するには、`ae_characters_sprite_tests`、`ae_characters_render_tests`、`ae_characters_tracks_tests`、`ae_characters_rigs_tests`、`ae_characters_motion_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_characters_sprite_tests ae_characters_render_tests ae_characters_tracks_tests ae_characters_rigs_tests ae_characters_motion_tests --parallel
ctest --test-dir Build -R '^characters[.](sprite|render|tracks|rigs|motion)$' --output-on-failure --no-tests=error
```

OpenGL で描画し `graphics` ラベルが付いた `characters.render` を除き、すべて `headless` です。

[SpriteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/SpriteTests.cpp) · [RenderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/RenderTests.cpp) · [TrackTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/TrackTests.cpp) · [RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/RigTests.cpp) · [MotionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Characters/MotionTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### エンジンの境界

CMake スクリプトが、エンジンに再びゲームが入っていないことを確認します。`Games/` にファイルが1つでもある場合、`Content/` にエンジンの基本部分（設定、フォント、テーマ、シェーダー、アイコン、背景、メニューの音楽、スクリーンショットの効果音、README の画像）以外のものがある場合、`Engine/` のソースが9本のゲームのいずれかのヘッダーをインクルードしている場合に失敗します。`Save.json`、スクリーンショット、スロットはユーザーのローカルファイルなので無視されます。

ツールの依存関係も監視します。エンジンのソースがエディター、Dear ImGui、CharacterLab をインクルードしている場合、`ae-project` が CharacterLab をインクルードしている場合、`Tools/CharacterLab/` とそのテストの外に CharacterLab のファイルがある場合、Character System がゲーム、CharacterLab、ジェネレーターをインクルードしている場合、その論理的な中核が SFML をインクルードしている場合にも失敗します。

ビルドするものはありません。チェックは `cmake -P` で実行されるため、名前で絞り込むだけで済みます。

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` はエンジンのツリーを確認します。`engine.boundary.detects_failure` は `Games/` にファイルを置いたフィクスチャで同じスクリプトを実行し、失敗することを確かめます。これにより、チェックが誤って成功することを防ぎます。さらに4つのネガティブテストが、漏れを1つだけ含むフィクスチャ（エディターのヘッダー、CharacterLab のヘッダー、エディターのソースに紛れた CharacterLab のファイル、ジェネレーターまたは SFML をインクルードする Character System）を与え、その原因を示すメッセージを要求します。

[チェックのスクリプト](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Boundary/CheckEngineBoundary.cmake) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### プロジェクトジェネレーター

7つのグループのケースが、プロジェクトを作成せずに `ae-project` の部品を確認します。

- **ハッシュとテキスト：** FIPS 180-4 の公式ベクターによる SHA-256 と、コンパイルすると元のバイト列を再現する ASCII リテラルとしてエスケープしたテキスト。`demos` のように CMake のターゲットとして使える名前も認識します。
- **カタログ：** 公開カタログは `minimal@1`、`level-2d@1`、`tactical-hex@1`、`tactical-stealth@1` を提供し、それぞれのサンプルはマーカーを残さずに埋め込まれます。計画中のものはもうありません。`character-2d`、シーンドキュメント、ネットワークは、統合を含めて利用できます。デモの名前はもう予約しませんが、カタログで従来のシーンを宣言することは引き続きできます。壊れた項目は、どのシーンも使っていなくても検出されます。
- **解決：** 各ケイパビリティは1回だけ、依存先の後に現れ、`--enable` の順序で結果は変わりません。競合、存在しないモジュールや計画中のモジュール、計画中のプロファイル、未知のバージョンは拒否されます。閉包が必要とするものを無効にすると依存の連鎖が表示され、プロファイルの必須要件は無効にできません。`AE_ENABLE_LAN` を使うネットワークのようにビルドオプションを必要とするモジュールは、そのオプションを有効にした状態で入ります。`enableWhen` を指定した場合はオプションが無効ならエラーなしで省かれ、条件なしで要求した場合はオプション名を示して拒否されます。
- **記述子 v1：** 予約済みの ID、デバイス名、大文字と小文字だけが違う表記、ファイル名と一致しない ID は拒否されます。UTF-8 のテキスト、ペア、アセットのパス、`characterCatalog` の参照、そして `visible` と `title` の間に書かれる1から999の整数である `menu.order` も検証します。有効な記述子は同じバイト列で書き戻され、`add-part` は `parts` だけを変更します。
- **生成されたレジストリ：** 公開シーンと非表示シーン、エスケープしたリテラル、安定したバイト列、そして `menu.order` の順に並ぶボタン。残りはその後に ID 順で並び、非表示のものは含まれません。

このスイートだけをビルドして実行するには、`ae_project_generator_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` はウィンドウを開かずにケースを確認し、ツールの中核である `ae_project_core` だけをリンクします。エンジンは決してリンクしません。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/GeneratorTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### プロジェクトの公開

11のグループのケースが、それぞれ専用の一時ディレクトリで実際のプロジェクトを公開します。

- **繰り返しと保持：** `create` を繰り返しても何も変わらず、作成者の編集は尊重されます。独自の `CMakeLists.txt` を持つルートは、それを保持します。
- **名前と順序：** `--project` は新しいルートの CMake プロジェクトと実行ファイルに名前を付け、`--order` はボタンの位置を決めます。位置の重複は書き込み前に競合となり、手で編集した位置の重複は `validate` と `registry` が検出します。CMake、エンジン、Windows が予約している名前は拒否されます。
- **競合：** 同じ ID で別のプロファイルや別のオプションを指定した場合や、要求したパスに無関係なファイルがある場合は、何も書き込まずに理由付きの競合を返します。
- **中断：** どの手順の後で中断しても、再試行すると完全なプロジェクトが1つだけ残ります。記述子より前に、書きかけの CPP がビルドに入ることはなく、その間に作成者が編集した内容は保持されます。
- **テンプレートの内容：** `scene-doc@1` は初期レベルも公開します。初期レベルは記録に含まれ、中断後にも完成し、既存のレベルを上書きすることはありません。
- **並行実行：** 2人の作成者が同時に同じ ID を作成すると、完全なプロジェクトか理由付きの競合のどちらかになります。`add-part` は並行する書き込み手を検出し、中断されても回復します。
- **記述子の編集：** エディターと同じようにフィールドを1つ変更すると、そのフィールドだけが変わります。`validate` が拒否する内容なら書き込まれず、別の書き込み手の内容を上書きすることもありません。
- **レジストリ：** `registry` は安定したバイト列を書き込み、`menu.visible` が `false` のプロジェクトはシーンを残したままボタンを非表示にし、取り外した記述子から派生したファイルを削除します。オプションが無効なのにそれを必要とするモジュールのような無効な組み合わせは、公開前に失敗します。
- **キャラクターカタログ：** `character-2d` が利用できる場合、`validate` と `registry` はマニフェストを受け入れてその行を出力します。エンジンが開けないものはプロジェクトとフィールドを示して拒否され、解決済みの組み合わせに `character-2d` がなければ参照は入りません。

このスイートだけをビルドして実行するには、`ae_project_publish_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` はウィンドウを開かずにケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/PublishTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="retirada-de-juegos" aria-hidden="true"></span>

### ゲームの取り外し

5つのグループのケースが、2つのゲームを持つルートで、記録を付け、作成用のロックを取った状態で `ae-project remove` と `restore` を確認します。何も削除されません。ゲームの記述子、ソース、ペア、ゲーム固有のファイルは `Games/Projects/.ae-trash/` に移され、復元すると同じバイト列で戻ります。どの手順の後で中断しても、`remove` を繰り返せば完了し、`restore` で元に戻せて、中途半端な状態は残りません。リンクやマウントポイントを経由して移動することはなく、同じ ID の新しいゲームを上書きすることも、改ざんされた記録に従うこともありません。さらに、フォルダーの移動、削除、コピーが別のプロセスに一瞬開かれたファイルを待つこと、Windows のパスに収まらないものが書き込み前に拒否されることも確認します。

このスイートだけをビルドして実行するには、`ae_project_remove_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_project_remove_tests --parallel
ctest --test-dir Build -R '^tools[.]project_remove$' --output-on-failure --no-tests=error
```

`tools.project_remove` はウィンドウを開かずにケースを確認し、ジェネレーターのほかの部分と同じく `ae_project_core` だけをリンクします。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/RemoveTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### ae-project のコマンド

一連の流れとして、ビルドしたばかりの `ae-project` を別プロセスとして起動します。計画中のものを何も表示しなくなった `list --all`、`describe`、何も書き込まず `--order` と `--project` で決まる位置とプロジェクトを示す `plan`、5番目の手順の直後に強制終了され、ロックを保持しないまま記録を残す `create`、中断のない作成と同じバイト列で回復する再試行、続いて `add-part`、`validate --all`、`registry` を確認します。さらに、`tactical-stealth@1` と `tactical-hex@1` でゲームを作成してその記述子をサンプルの記述子と比較し、`AE_ENABLE_LAN` のオンとオフでネットワークを試し、2つの `create` を同時に起動し、`remove` を途中で中断して完了させるか `restore` で元に戻します。終了コードは、競合ではファイルを変更せずに2を、エンジンと衝突する ID、数値でない `--order`、未知のオプションやコマンド、`AE_ENABLE_LAN=OFF` でのネットワークの要求では1を返します。

このスイートだけをビルドして実行するには、`ae_project_cli_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` はプロセスを起動するため、`headless` ではなく `integration` のラベルが付いています。中断はテスト専用の変数 `AE_PROJECT_FAIL_AFTER_STEP` で起こします。サンプルと、ネットワークがあれば `ae-rooms` のスイートも含め、ツールのスイートをすべてまとめて実行するには、次のようにします。

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/CliTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="muestras-de-los-perfiles-tácticos" aria-hidden="true"></span>

### タクティカルプロファイルのサンプル

2つのテストが、各タクティカルプロファイルが公開するサンプルを `ae-project` と同じように埋め込んでエンジンのビルドでビルドし、レジストリ、ケイパビリティ、`Content/` を備えたプロジェクトとしてテストします。

- `tools.project_hex_sample`、`tactical-hex@1` の `hex-demo@1` テンプレート：任意の整数スケールで、盤面をずらしても、各マスは上面で選択されます。高くなったマスの壁はそのマスに属し、駒は最も安い経路を、別のアルゴリズムと比較しながら、通れないマスと段差を避けて進みます。
- `tools.project_stealth_sample`、`tactical-stealth@1` の `stealth-demo@1` テンプレート：2つの高さにある同じ点は同じ列のより上に来ます。スロープは途切れずに上り、高台の縁は飛び越えられません。観察者はアクターを見つけ、障害物の陰で見失い、高い位置からは障害物越しに見ます。障害物を無効にすると、誰も動かさずに見えるものが変わります。

```sh
cmake --build Build --target tools_project_hex_sample tools_project_stealth_sample --parallel
ctest --test-dir Build -R '^tools[.]project_(hex|stealth)_sample$' --output-on-failure --no-tests=error
```

どちらにも `tools`、`integration`、`graphics` のラベルが付いています。`tools.project_cli` は、各サンプルの記述子が `ae-project create` が書き出すものと同じであることを確認します。

[HexSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/HexSample/HexSampleTests.cpp) · [StealthSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/ProjectGenerator/StealthSample/StealthSampleTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="mensajes-y-códigos-de-sala" aria-hidden="true"></span>

### メッセージとルームコード

ネットワークのスイートは `-DAE_ENABLE_LAN=ON` のときだけ存在し、待ち受けや送信はすべて `127.0.0.1` を通ります。ローカルネットワークには何もブロードキャストされず、インターネットにも何も出ず、Windows のファイアウォールの確認も表示されません。次の2つは SFML を使わない純粋なロジックです。

- `network.compression`、10ケース：メッセージのコーデックは、空のデータ、形式の境界となるサイズのランダムなデータ、繰り返しの多いデータで、収まる範囲で最も遠い一致も含めて、元と同じデータを返します。最大サイズは通り、1バイトでも超えると何も確保する前に拒否されます。破損した入力、100 MB の展開爆弾、ランダムに書き換えたバイト列でも、範囲外の読み書きは起きません。
- `network.room_code`、6ケース：`XXXX-XXXX-XXXX` 形式のルームコードは往復で保たれます。小文字、ハイフンなし、空白入り、1の代わりの I や L、0の代わりの O でも読み取れ、記号の1つを変えたものや隣り合う2つを入れ替えたものは拒否されます。エンコードしていない IPv4 アドレスも、ポートの有無にかかわらず使えます。

これらのスイートだけをビルドして実行するには、`ae_network_compression_tests`、`ae_network_room_code_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_network_compression_tests ae_network_room_code_tests --parallel
ctest --test-dir Build -R '^network[.](compression|room_code)' --output-on-failure --no-tests=error
```

`network.compression.detects_failure` は `AE_TEST_FORCE_FAIL` で意図的に失敗させます。失敗し得ないスイートは何も証明しないからです。

[CompressionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/CompressionTests.cpp) · [RoomCodeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/RoomCodeTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="transporte-en-la-red-local" aria-hidden="true"></span>

### ローカルネットワークのトランスポート

3つのスイートが、ローカルネットワークのトランスポートを確認します。

- `network.transport`、12ケース：エフェメラルポートを使う TCP 上の1つのホストと3人のゲスト。個別メッセージと全体への送信、拒否された4人目のゲストと再利用されるその番号、キックとルームの終了、サイズの上限、あふれたキュー、期限、分割されたフレームや連結されたフレーム、別バージョンのハンドシェイク、`Update` ごとのメッセージの処理量を確認します。
- `network.discovery`、7ケース：`127.0.0.1` にだけ送る UDP のアナウンスによるルームの一覧。ルームはアナウンスした内容で現れ、時間とともに古くなり、3秒後に忘れられます。別のゲームのルームは現れず、無効なデータグラムは無視されます。
- `network.port_mapping`、9ケース：同じプロセス内の偽の UPnP ルーターを相手に、ポートを開いて終了時に削除する場合、拒否するルーター、接続サービスのないルーター、ルーターがない場合、インターネットからは入れないと警告する CGNAT の「グローバル」IP、プライベートアドレスの範囲を確認します。

これらのスイートだけをビルドして実行するには、`ae_network_transport_tests`、`ae_network_discovery_tests`、`ae_network_port_mapping_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_network_transport_tests ae_network_discovery_tests ae_network_port_mapping_tests --parallel
ctest --test-dir Build -R '^network[.](transport|discovery|port_mapping)$' --output-on-failure --no-tests=error
```

3つとも `headless` で、`lan` ラベルが付いています。

[TransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/TransportTests.cpp) · [DiscoveryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/DiscoveryTests.cpp) · [PortMappingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/PortMappingTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="punto-de-encuentro" aria-hidden="true"></span>

### 待ち合わせポイント

3つのスイートが、ルームを公開し、そのメッセージを中継する待ち合わせポイントである `ae-rooms` を確認します。

- `network.room_protocol`：ソケットを使わないプロトコル。フレーム、各役割のハンドシェイク、各メッセージの往復、ルームのテキストとコード、そして何も壊さないランダムな本文を確認します。
- `network.room_server`：時計を注入し、手作りの TCP クライアントを使う、同じプロセス内のサーバー。アドレス、ポート、秘密を一切見せずにルームを公開して一覧にし、非公開のルームを隠し、安定した順序でページ分けし、参加者番号の間で中継します。なりすまし、退出、キック、ルームの秘密、各役割の上限も扱います。
- `tools.room_server_cli`：`ae-rooms` のコマンドラインのオプションと、別スレッドで動く本物のサーバーに対する `probe` コマンド。公開されたルームがある場合、サーバーがない場合、合わないゲームの場合を確認します。

これらのスイートだけをビルドして実行するには、`ae_network_room_protocol_tests`、`ae_room_server_tests`、`ae_room_cli_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_network_room_protocol_tests ae_room_server_tests ae_room_cli_tests --parallel
ctest --test-dir Build -R '^(network[.]room_(protocol|server)|tools[.]room_server_cli)' --output-on-failure --no-tests=error
```

すべての待ち受けと接続は `127.0.0.1` で行い、別の IPv4 アドレスを模擬するときは `127.0.0.2` を使います。`network.room_server.detects_failure` は `AE_TEST_FORCE_FAIL` で意図的に失敗させます。

[RoomProtocolTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/RoomProtocolTests.cpp) · [ServerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/RoomServer/ServerTests.cpp) · [CliTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/RoomServer/CliTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="transporte-por-el-punto-de-encuentro" aria-hidden="true"></span>

### 待ち合わせポイント経由のトランスポート

2つのスイートが、同じプロセス内の本物の `ae-rooms` を経由して、オーナーとゲストを通信させます。

- `network.relay_transport`、8ケース：3人のゲストがいるルーム、ローカルネットワークと同じ理由による退出とキック、参加時の拒否、対戦中の待ち合わせポイントの終了、公開ルームと非公開ルームの一覧、メッセージを黙って失わない満杯のキュー、静かな接続を維持するハートビート、そして待ち合わせポイントではない相手を確認します。
- `network.transport_parity`：`Transport` としてだけ操作する同じ台本で、ローカルネットワークでも待ち合わせポイント経由でも、同じイベント、番号、メッセージ、理由、結果が同じ順序で得られます。

これらのスイートだけをビルドして実行するには、`ae_network_relay_transport_tests`、`ae_network_transport_parity_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_network_relay_transport_tests ae_network_transport_parity_tests --parallel
ctest --test-dir Build -R '^network[.](relay_transport|transport_parity)' --output-on-failure --no-tests=error
```

制限時間は300秒です。`network.relay_transport.detects_failure` は `AE_TEST_FORCE_FAIL` で意図的に失敗させます。

[RelayTransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/RelayTransportTests.cpp) · [TransportParityTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Network/TransportParityTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="preferencias-y-distribuciones-del-editor" aria-hidden="true"></span>

### エディターの設定とレイアウト

エディターのスイートは `AE_BUILD_EDITOR` があるときだけ存在し、テスト対象のモジュールをビルドします。次の3つはウィンドウを開きません。

- `editor.preferences`：エディターのフォルダー（`AE_EDITOR_HOME`、またはそれがなければユーザーフォルダー内の `AwesomeEngine/Editor`）と `preferences.json`。初回起動では何も作成せず、保存しても一時ファイルやロックを残さず、別バージョンのキーは残ります。破損したファイルは上書きされずに退避され、より新しいエディターのファイルには触れません。
- `editor.layout`：名前付きのレイアウトとセッション。正確な往復と、Windows の予約名には決してならない ASCII 名のファイル、そして既定のレイアウトを、ウィンドウも OpenGL も使わない Dear ImGui で確認します。
- `editor.monitor_layout`、10ケース：保存時に、メインウィンドウの外にある各パネルのモニターを記録します。復帰時には、各パネルはモニターが移動していればそのモニターに従い、モニターがなくなっていればメインウィンドウに移ります。

これらのスイートだけをビルドして実行するには、`ae_editor_preferences_tests`、`ae_editor_layout_tests`、`ae_editor_monitor_layout_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_editor_preferences_tests ae_editor_layout_tests ae_editor_monitor_layout_tests --parallel
ctest --test-dir Build -R '^editor[.](preferences|layout|monitor_layout)' --output-on-failure --no-tests=error
```

3つとも `headless` です。`editor.layout.detects_failure` は `AE_TEST_FORCE_FAIL` で意図的に失敗させます。

[PreferencesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/PreferencesTests.cpp) · [LayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/LayoutTests.cpp) · [MonitorLayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/MonitorLayoutTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="entrada-cursor-y-textos-del-editor" aria-hidden="true"></span>

### エディターの入力、カーソル、テキスト

ウィンドウを使わない5つのスイートが、エディターが受け取るものと表示するものを確認します。

- `editor.input`：SFML のマウス、ホイール、キーボード、フォーカスの Dear ImGui への変換。メインウィンドウの外にあるパネル、ウィンドウの外に出るドラッグ、マウスが上にある状態で破棄されるウィンドウも扱います。
- `editor.game_input`、8ケース：ゲームをホストしているときに各イベントがどこへ行くか。ゲームのフォーカスがなければゲームには何も届きません。ビューをクリックするとフォーカスが移り、キーボードはゲームだけに、リピートなしで届きます。コントローラーはメインウィンドウからのものだけが有効で、Shift+F1 でフォーカスがエディターに戻ります。
- `editor.cursor`：エンジンの実際のアイコンから CPU で描画した、エンジンのカーソルの画像。ゲームのカーソルと同じ先端を持ちます。
- `editor.fonts`：エディターの2つのフォントが、インターフェースのすべてのテキストをカバーしていること。
- `editor.console`：「Consola」はメッセージを順序どおりに保持し、いっぱいになると古いものから捨て、レベルとテキストで絞り込みます。エンジンのログが書き込む内容は、複数のスレッドからでも、失うことも重複することもなく受け取ります。

これらのスイートだけをビルドして実行するには、`ae_editor_input_tests`、`ae_editor_game_input_tests`、`ae_editor_cursor_tests`、`ae_editor_fonts_tests`、`ae_editor_console_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_editor_input_tests ae_editor_game_input_tests ae_editor_cursor_tests ae_editor_fonts_tests ae_editor_console_tests --parallel
ctest --test-dir Build -R '^editor[.](input|game_input|cursor|fonts|console)$' --output-on-failure --no-tests=error
```

5つとも `headless` です。

[InputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/InputTests.cpp) · [GameInputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/GameInputTests.cpp) · [CursorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/CursorTests.cpp) · [FontsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/FontsTests.cpp) · [ConsoleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ConsoleTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="ventanas-del-editor" aria-hidden="true"></span>

### エディターのウィンドウ

4つのテストがエディターの実際のウィンドウを開き、そのウィンドウにメッセージを送って操作します。フォーカスは不要で、コンピューターを使っている人のマウスも動かしません。

- `editor.frame`：既定のレイアウトとカーソル1つでの初回起動、別のパネルの5つの領域へのパネルのドッキング、独自レイアウトの保存、ウィンドウの最小サイズへの縮小、「Preferencias」でのテキストのスケール変更、破損したファイルでの起動。`editor.frame.single_window` は、パネルをメインウィンドウ内に限定して同じ流れを繰り返します。
- `editor.viewports`：パネルを独立したウィンドウに切り離し、そのウィンドウがマウスとキーボードに反応し続けること、そのウィンドウのサイズ変更、別のパネルのドッキング、メインウィンドウの最小化、そしてウィンドウ、システムオブジェクト、テクスチャ、メモリを増やさずに切り離しとドッキングを50回繰り返すこと。
- `editor.monitors`：メインウィンドウの外にあるパネルは自分のモニターに戻り、モニターがなくなっていればメインウィンドウに戻ります。モニターが1台だけの場合は、セッションがなくなったモニターや移動したモニターを模擬します。

これらのスイートだけをビルドして実行するには、`ae_editor_frame_tests`、`ae_editor_viewports_tests`、`ae_editor_monitors_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_editor_frame_tests ae_editor_viewports_tests ae_editor_monitors_tests --parallel
ctest --test-dir Build -R '^editor[.](frame|viewports|monitors)' --output-on-failure --no-tests=error
```

Windows でのみ存在し、`integration` と `graphics` のラベルが付き、制限時間300秒で1つずつ順番に実行されます（`RUN_SERIAL`）。`editor.frame.single_window` は Windows で既定で有効な `AE_EDITOR_MULTIVIEWPORT` があるときだけ存在し、これを無効にすると、`editor.viewports` はパネルがメインウィンドウの外に出ないことを確認します。

[FrameTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/FrameTests.cpp) · [ViewportsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ViewportsTests.cpp) · [MonitorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/MonitorsTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="gestor-de-proyectos-y-editores-de-raíz" aria-hidden="true"></span>

### プロジェクトマネージャーとルートのエディター

5つのスイートが、`AwesomeEditor` の起動時に開くマネージャーと、各ルートのエディターを扱います。

- `editor.project_store`、ウィンドウなし：2つのプロセスが同時に書き込む場合、破損したファイル、将来のバージョンを含む `projects.json`、各ルートの状態、そして既存のルートを変更せずに追加する処理。
- `editor.create_wizard`、ウィンドウなし：「Nuevo proyecto」アシスタントは、同じオプションの `ae-project create` とバイト単位で同じものを作成し、`ae-project plan` の計画を表示し、書き込む前に各競合をファイルとフィールド付きで示します。
- `editor.projects`、ウィンドウあり：マネージャーだけでの初回起動、ルートの追加、マウスとキーボードによるアシスタントでのゲーム作成、作成したルートのエディターを開く操作。
- `editor.root_editors`：マネージャーは `<project>_editor` だけをビルドし、専用のプロセスで開き、すでに開いていれば前面に出し、「Compilar y reabrir」の後に開き直します。ビルドエラー、キャンセル、使用中のフォルダーの場合は何も開きません。
- `editor.root_editor`、ウィンドウあり：ルートのエディターは、そのルートを開いた状態でマネージャーなしに起動し、セッションを別に保存し、開き直すとレイアウトを復元します。

これらのスイートだけをビルドして実行するには、`ae_editor_project_store_tests`、`ae_editor_create_wizard_tests`、`ae_editor_projects_tests`、`ae_editor_root_editors_tests`、`ae_editor_root_editor_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_editor_project_store_tests ae_editor_create_wizard_tests ae_editor_projects_tests ae_editor_root_editors_tests ae_editor_root_editor_tests --parallel
ctest --test-dir Build -R '^editor[.](project_store|create_wizard|projects|root_editors|root_editor)$' --output-on-failure --no-tests=error
```

最初の2つは `headless` でどのシステムでもビルドされ、残りは Windows でのみ存在します。`editor.projects` と `editor.root_editors` では、シミュレーターが CMake とルートのエディターの役を務めます。

[ProjectStoreTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ProjectStoreTests.cpp) · [CreateWizardTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/CreateWizardTests.cpp) · [ProjectsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ProjectsTests.cpp) · [RootEditorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/RootEditorsTests.cpp) · [RootEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/RootEditorTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="explorador-contenido-y-detalles" aria-hidden="true"></span>

### Explorador・Contenido・Detalles パネル

4つのスイートが、ルートを閲覧するためのパネルを扱います。

- `editor.file_tree`、ウィンドウなし：ゲームごとにまとめたルートのツリー。ディスクと比べてファイルの過不足がなく、ビルドやジェネレーターの内部ファイルを含まず、リンクをたどらず、エンジンのベースは別扱いで読み取り専用です。
- `editor.asset_index`、ウィンドウなし：各アセットの出どころ、フィルター、ファイルに忠実なプレビュー、書き込み手のプロトコルに従ったインポートと割り当て、ゲームのメニューの変更。ルートの外には決して書き込みません。
- `editor.explorer`、ウィンドウあり：同じ内容を最初から最後まで確認し、テクスチャ、サウンド、音楽、フォントのプレビューと、外部から追加されて再起動なしで現れるファイルも扱います。`AE_TEST_DEMOS_ROOT` を指定すると、AwesomeDemos の9本のゲームのコピーも巡回します。
- `editor.details`、ウィンドウあり：「Detalles」に入力した未保存の内容は、別の書き込み手がルートを変更している間も残ります。読み取りと書き込みが衝突しても何も上書きされず、やり直せます。

これらのスイートだけをビルドして実行するには、`ae_editor_file_tree_tests`、`ae_editor_asset_index_tests`、`ae_editor_explorer_tests`、`ae_editor_details_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_editor_file_tree_tests ae_editor_asset_index_tests ae_editor_explorer_tests ae_editor_details_tests --parallel
ctest --test-dir Build -R '^editor[.](file_tree|asset_index|explorer|details)$' --output-on-failure --no-tests=error
```

最初の2つは `headless` です。ウィンドウを使うものは Windows でのみ存在し、1つずつ順番に実行されます（`RUN_SERIAL`）。

[FileTreeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/FileTreeTests.cpp) · [AssetIndexTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/AssetIndexTests.cpp) · [ExplorerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ExplorerTests.cpp) · [DetailsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/DetailsTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="eliminar-sin-perder-nada" aria-hidden="true"></span>

### 何も失わない削除

2つのスイートが、クリーンアップ、取り外し、削除で、残すべきものが失われないことを確認します。

- `editor.delete_guards`、ウィンドウなしの8ケース：「Eliminar del disco」の7つのガードと、それぞれの原因。ガードが1つでも失敗した場合や名前を打ち間違えた場合は、どのファイルにも触れません。Git は未コミットの変更やリモートの欠如を警告します。「Limpiar la compilación」は `Build` を削除し、`Save.json`、スロット、スクリーンショットを同じバイト列で戻します。「Quitar de la lista」は `projects.json` だけを変更します。
- `editor.root_actions`、ウィンドウあり：同じ内容をマネージャーから確認し、エディターで開いているため削除できないルート、「Detalles」からのゲームの取り外しと「Explorador」からの復元を、中断された取り外しの後も含めて扱います。

`AE_TEST_RECYCLE_BIN=1` を指定すると、どちらもテスト用のルートを Windows のごみ箱に送り、そこから復元することも確認します。

これらのスイートだけをビルドして実行するには、`ae_editor_delete_guards_tests`、`ae_editor_root_actions_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_editor_delete_guards_tests ae_editor_root_actions_tests --parallel
ctest --test-dir Build -R '^editor[.](delete_guards|root_actions)$' --output-on-failure --no-tests=error
```

`editor.delete_guards` は `headless` です。`editor.root_actions` は Windows でのみ存在し、単独で実行されます（`RUN_SERIAL`）。

[DeleteGuardsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/DeleteGuardsTests.cpp) · [RootActionsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/RootActionsTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="compilar-y-ejecutar-desde-el-editor" aria-hidden="true"></span>

### エディターからのビルドと実行

3つのスイートが、エディターがツールやプロセスを起動する仕組みを扱います。

- `editor.process_runner`、ウィンドウなし。CMake、CTest、ゲームの役を務めるテスト用の子プロセスを使います。アクセント付きの文字も含めてすべての出力が届き、キャンセルするとプロセスツリー全体が終了し、GCC、Clang、MSVC のエラーはファイルと行付きで読み取られ、足りないツールが正確に名指しされ、時間のかかるビルドの実行中は2つ目のビルドが拒否されます。
- `editor.dialog_thread`：システムのダイアログは専用の STA スレッドで動き、その間も MTA にあるエディターのスレッドはメッセージに応答し続けます。どのウィンドウも表示されません。
- `editor.build`、ウィンドウあり、CMake のシミュレーター付き：パネルからのビルド、別ウィンドウでのプレイ、ルートのテスト、該当する行でファイルを開くエラー、インターフェースを止めない長いビルド、Ninja がない場合。`AE_TEST_REAL_BUILD=1` と `AE_TEST_DEPS_DIR` を指定すると、作成したばかりのルートで、本物のツールを使って同じ流れを繰り返します。

これらのスイートだけをビルドして実行するには、`ae_editor_process_runner_tests`、`ae_editor_dialog_thread_tests`、`ae_editor_build_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_editor_process_runner_tests ae_editor_dialog_thread_tests ae_editor_build_tests --parallel
ctest --test-dir Build -R '^editor[.](process_runner|dialog_thread|build)$' --output-on-failure --no-tests=error
```

3つとも Windows でのみ存在します。Windows では、エディターはジョブオブジェクトを使ってプロセスツリーを終了します。

[ProcessRunnerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/ProcessRunnerTests.cpp) · [DialogThreadTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/DialogThreadTests.cpp) · [BuildTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/BuildTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="muestras-opcionales" aria-hidden="true"></span>

### オプションのサンプル

2つのスイートが、エディターがダウンロードを提案するデモを扱います。

- `editor.samples`、ウィンドウなし：エンジンのマニフェストは、各デモをタグとコミットで固定します。git またはアーカイブによるダウンロードはローカルのリモート（`file://`）で検証し、ハッシュの改変、存在しないリモート、ネットワークの切断、キャンセルのいずれでも、中途半端なものは残りません。
- `editor.samples_ui`、ウィンドウあり：ようこそカードとその「No volver a preguntar」、「Muestras」タブ、シミュレーターを使ったサンプルのダウンロード、オープン、ビルド、プレイ、そしてほかのルートと同じ方法での取り外し。

`AE_TEST_NETWORK=1` を指定すると、どちらも `v1.0.1` タグに固定した GitHub 上の本物のデモも使います。`editor.samples_ui` がデモのメニューまで到達するには、さらに `AE_TEST_REAL_BUILD=1` と `AE_TEST_DEPS_DIR` が必要です。これらの変数がなければ、インターネットには何も出ません。

これらのスイートだけをビルドして実行するには、`ae_editor_samples_tests`、`ae_editor_samples_ui_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_editor_samples_tests ae_editor_samples_ui_tests --parallel
ctest --test-dir Build -R '^editor[.]samples' --output-on-failure --no-tests=error
```

Windows でのみ存在し、制限時間は300秒です。

[SamplesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/SamplesTests.cpp) · [SamplesUiTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/SamplesUiTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="vista-de-juego-y-paneles-de-los-sistemas" aria-hidden="true"></span>

### ゲームビューとシステムのパネル

3つのスイートが、エディターにホストされたゲームと、エンジンを読み取るパネルを扱います。

- `editor.game_view`、テスト用ゲーム Probe による20ケース：引き伸ばさずに1:1で表示されるパネル内のビュー、各ステップがちょうど1回の `Update` になる再生バー、ビューのクリックで得て Shift+F1 で戻すゲームのフォーカス、カーソル、Alt+Enter、シーンの選択、メインウィンドウの外のパネルでのビュー、セッションが保存するシーン。
- `editor.system_views`、ウィンドウなし：パネルが計算する内容（フレームのパーセンタイル、言葉で表した操作方法、失敗した読み込み、`Save.json` の変更）と「Ajustes del proyecto」の下書き。下書きは `Content/Config.json` を同じ内容で書き戻し、編集した行だけを変え、無効な値はファイル、フィールド、原因を示して拒否します。
- `editor.system_panels`：「Depuración」のパネルはライブで読み取り、公開 API を通じてゲームを変更します。「Guardado」は確認なしには書き込まず、閉じるときも、明示的な操作なしに `Save.json` が変わることはありません。

これらのスイートだけをビルドして実行するには、`ae_editor_game_view_tests`、`ae_editor_system_views_tests`、`ae_editor_system_panels_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_editor_game_view_tests ae_editor_system_views_tests ae_editor_system_panels_tests --parallel
ctest --test-dir Build -R '^editor[.](game_view|system_views|system_panels)' --output-on-failure --no-tests=error
```

`editor.system_views` は `headless` で、`detects_failure` 版があります。残りの2つは Windows でのみ存在し、テスト用ルートのエディターのフォルダーで実行され、その `Content/` を元のまま残します。

[GameViewTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/GameViewTests.cpp) · [SystemViewsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/SystemViewsTests.cpp) · [SystemPanelsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/SystemPanelsTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="editor-de-niveles" aria-hidden="true"></span>

### レベルエディター

4つのスイートが、`level-2d` のゲームであるテスト用ルート Isla でのレベル編集を扱います。

- `editor.level_commands`、ウィンドウなし：各コマンドは取り消しとやり直しができ、すべて取り消すと元のバイト列に戻ります。レベルを無効にするコマンドは受け付けられず、親を変えてもワールド上の姿勢は保たれ、ドラッグ1回はコマンド1つになります。コピー、貼り付け、プレハブ、レベルファイルは何も上書きしません。退避されたものは、同じバイト列のまま `.ae-trash` に移るからです。
- `editor.level_picking`、ウィンドウなし：SFML と同じ計算をするフリーカメラ、1ピクセルの許容範囲で最も手前にある可視オブジェクトの選択、矩形選択、非表示またはロックされたレイヤー、プライマリカメラ、移動、回転、拡大縮小のマニピュレーター。
- `editor.level_editor`、ウィンドウあり：編集の流れ全体、編集中のレベルを変えない保存、プレイ、停止、そしてゲームの最初のフレームと一致する編集ビュー。
- `editor.level_tools`、ウィンドウあり：プレハブ、レイヤー、カメラ、マーカー、トリガー領域、テクスチャ、そして編集したカメラを使い、マーカーを見つけ、領域に気付くゲーム。

これらのスイートだけをビルドして実行するには、`ae_editor_level_commands_tests`、`ae_editor_level_picking_tests`、`ae_editor_level_editor_tests`、`ae_editor_level_tools_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_editor_level_commands_tests ae_editor_level_picking_tests ae_editor_level_editor_tests ae_editor_level_tools_tests --parallel
ctest --test-dir Build -R '^editor[.]level_' --output-on-failure --no-tests=error
```

最初の2つは `headless` で、それぞれ `detects_failure` 版があります。ウィンドウを使うものは Windows でのみ存在し、テスト用ルートのコピーで動作し、1つずつ順番に実行されます（`RUN_SERIAL`）。

[LevelCommandsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/LevelCommandsTests.cpp) · [LevelPickingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/LevelPickingTests.cpp) · [LevelEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/LevelEditorTests.cpp) · [LevelToolsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/Editor/LevelToolsTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="dibujo-en-characterlab" aria-hidden="true"></span>

### CharacterLab での描画

CharacterLab は `Tools/CharacterLab` にあり、そのスイートはエディターがあるときだけ存在します。7つのスイートが描画とワークスペースを扱います。

- `characterlab.document`：RGBA の画像、レイヤーとその合成、直近64ステップまでに制限された履歴、トランザクション、RFC 4648 のベクターによる Base64、テキスト。
- `characterlab.drafts`：正規化されたバイト列、原因ごとに診断を出す厳密な読み込み、有効な名前、アトミックな保存を備えた下書き。
- `characterlab.raster` と `characterlab.painter`：すき間のない線、図形、ブラシ、塗りつぶし、ミラー、選択範囲、なげなわ、変形、クリップボード。各ストロークは取り消せる1つのステップです。
- `characterlab.palettes`：独自のパレット、GIMP と `.hex` のパレット、PNG 画像の往復。
- `characterlab.workbench`：ルートとのセッション。Character System が検証したカタログ、描画に2秒触れなかった後の自動保存、そして開いているものを保存して閉じるプロジェクトやルートの切り替えを扱います。
- `characterlab.workspace`、ウィンドウあり：エディターの「Personajes」ワークスペースを、そのウィンドウに送ったクリックで操作し、「Lienzo」と「Capas」から、インポート台、リグ、タイムライン、視点までをたどります。

これらのスイートだけをビルドして実行するには、`ae_characterlab_document_tests`、`ae_characterlab_drafts_tests`、`ae_characterlab_raster_tests`、`ae_characterlab_painter_tests`、`ae_characterlab_palettes_tests`、`ae_characterlab_workbench_tests`、`ae_characterlab_workspace_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_characterlab_document_tests ae_characterlab_drafts_tests ae_characterlab_raster_tests ae_characterlab_painter_tests ae_characterlab_palettes_tests ae_characterlab_workbench_tests ae_characterlab_workspace_tests --parallel
ctest --test-dir Build -R '^characterlab[.](document|drafts|raster|painter|palettes|workbench|workspace)$' --output-on-failure --no-tests=error
```

Windows でのみ存在し、単独で実行され（`RUN_SERIAL`）、制限時間が300秒の `characterlab.workspace` を除き、すべて `headless` です。

[DocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/DocumentTests.cpp) · [DraftTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/DraftTests.cpp) · [RasterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/RasterTests.cpp) · [PainterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PainterTests.cpp) · [PaletteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PaletteTests.cpp) · [WorkbenchTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/WorkbenchTests.cpp) · [WorkspaceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/WorkspaceTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="piezas-de-characterlab" aria-hidden="true"></span>

### CharacterLab のパーツ

4つのスイートが、パーツが生まれて公開されるまでを扱います。

- `characterlab.import`：インポート台はシートをセルに分割し、切り抜くときに各ピボットの足元を保ち、セルにラベルを付けて配置し、Character System が検証する候補カタログを用意します。Plaguefront のユニットシートと同じ形の合成シートは、そのアートをリポジトリに入れずに、エンジンの合成まで到達します。
- `characterlab.publish`：公開すると、Character System が検証した、変更不可の新しいバージョンのカタログが作られ、書き込み手のプロトコルに従って記述子の `characterCatalog` だけが変わります。遅れて来た別の書き込み手は何も上書きせず、`enable` に `character-2d` がなければ何も公開されません。
- `characterlab.parts`：パーツの詳細情報。識別情報、カバー範囲、そのパーツを使っているもの。同じ `partId` でメタデータやアートを編集すると PATCH または MINOR になり、アートは同一のままインポート台に戻ります。
- `characterlab.assembly`：描画のレイヤーから作るパーツとその順序、そしてアクティブな定義のほかのパーツと組み合わせた、バリエーションと色付け可能なチャンネルを持つ組み立てビュー。すべて別のセッションでも同じバイト列で開き直せます。

これらのスイートだけをビルドして実行するには、`ae_characterlab_import_tests`、`ae_characterlab_publish_tests`、`ae_characterlab_parts_tests`、`ae_characterlab_assembly_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_characterlab_import_tests ae_characterlab_publish_tests ae_characterlab_parts_tests ae_characterlab_assembly_tests --parallel
ctest --test-dir Build -R '^characterlab[.](import|publish|parts|assembly)$' --output-on-failure --no-tests=error
```

4つとも `headless` です。`AE_TEST_PLAGUEFRONT_UNITS` を指定すると、`characterlab.import` は Plaguefront の実際のユニットシートのコピーでも試します。

[ImportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/ImportTests.cpp) · [PublishTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PublishTests.cpp) · [PartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PartTests.cpp) · [AssemblyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/AssemblyTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="apariencias-y-equipo" aria-hidden="true"></span>

### 外見と装備

3つのスイートが、キャラクターが身に着けるものを扱います。

- `characterlab.appearance`：各スロットに入れられるもの、必須スロットの代替を含む初期の外見、「Aplicar」で確定したときだけ適用される変更、スロットと規則を示す拒否、同じカタログ上の独立した2人のアクター、そして `Content/` に何も届かないまま定義に受け入れられるパーツ。
- `characterlab.saved`：適用した外見は、論理 ID だけを使って、プロジェクトと名前ごとに SaveManager のスロットに保存され、同じバイト列で開き直せます。バージョンの移行は明示的に、コピーに対して行い、受け入れるまでは何も書き込みません。
- `characterlab.equipment`：CharacterLab から取り付けたランタン、攻撃の途中で交換しても攻撃が繰り返されない装備、そして各ビューの順序に従ってソケットに収まる武器、盾、鎧、兜。

これらのスイートだけをビルドして実行するには、`ae_characterlab_appearance_tests`、`ae_characterlab_saved_tests`、`ae_characterlab_equipment_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_characterlab_appearance_tests ae_characterlab_saved_tests ae_characterlab_equipment_tests --parallel
ctest --test-dir Build -R '^characterlab[.](appearance|saved|equipment)$' --output-on-failure --no-tests=error
```

3つとも `headless` です。

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/AppearanceTests.cpp) · [SavedTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/SavedTests.cpp) · [EquipmentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/EquipmentTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="rigs-y-animación-en-characterlab" aria-hidden="true"></span>

### CharacterLab のリグとアニメーション

6つのスイートが、骨格と動きを扱います。

- `characterlab.rigs`：編集中のリグ。骨格、ポーズ、ドラッグで守られる可動域、ルート内の下書き、Character System による確認、`rigs2d` としての公開を扱います。
- `characterlab.rigparts`：リグ上のパーツ。各断片のソケットとレイヤー、隠す範囲、フレームごとの描画、確定前には開いて見える接合を扱います。
- `characterlab.rigtemplates`：パネルの操作で作ったリグをテンプレートとして保存し、2つの定義に適用します。派生したリグを編集してもテンプレートには触れず、別のリビジョンとは互換性がありません。
- `characterlab.pieces`：分かれたパーツから作る横向きのリグのテンプレート。パーツが触れる場所にはソケットを、一方が他方の前を通る場所には交差用のレイヤーを置き、元の各ファイルのハッシュを記録します。エンジンのコンポジターは各フレームとそのミラーを1ピクセルも違えずに再現します。
- `characterlab.timeline`：クリップ、フレーム、マーカー、動き、パーツのトラックを持つタイムラインと、8つのビューで5つのアクションを持つテスト用キャラクター。ゲームのアクターはプレビューと同じようにサンプリングします。逆向きの膝、開いた接合、滑る足という3つの妨害も検出されます。
- `characterlab.cliptemplates`：クリップのテンプレートとして保存し、互換性のある別のキャラクターに派生させた歩行。派生先で再生され、派生したクリップを編集してもテンプレートには触れません。

これらのスイートだけをビルドして実行するには、`ae_characterlab_rigs_tests`、`ae_characterlab_rigparts_tests`、`ae_characterlab_rigtemplates_tests`、`ae_characterlab_pieces_tests`、`ae_characterlab_timeline_tests`、`ae_characterlab_cliptemplates_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_characterlab_rigs_tests ae_characterlab_rigparts_tests ae_characterlab_rigtemplates_tests ae_characterlab_pieces_tests ae_characterlab_timeline_tests ae_characterlab_cliptemplates_tests --parallel
ctest --test-dir Build -R '^characterlab[.](rigs|rigparts|rigtemplates|pieces|timeline|cliptemplates)$' --output-on-failure --no-tests=error
```

6つとも `headless` です。`AE_TEST_PIECES_RECIPE` を指定すると、`characterlab.pieces` はリポジトリの外にあるレシピも読み込みます。

[RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/RigTests.cpp) · [RigPartsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/RigPartsTests.cpp) · [RigTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/RigTemplateTests.cpp) · [PiecesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PiecesTests.cpp) · [TimelineTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/TimelineTests.cpp) · [ClipTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/ClipTemplateTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)

<span id="biblioteca-perspectivas-y-maniquíes" aria-hidden="true"></span>

### ライブラリ、視点、マネキン

4つのスイートが、ゲーム間の流れ全体をたどります。

- `characterlab.library`：1つのゲームが、パーツとそのテンプレートを含む共有パッケージを公開します。ほかの2つのゲームは、宣言したインポートでパーツを、出どころを記録したコピーでテンプレートとパレットを取り込みます。パッケージが更新されると、各ゲームは新しいバージョンに移るタイミングを自分で決めます。
- `characterlab.perspectives`：1つのファミリーの真上、アイソメトリック、横の各バリエーション。それぞれにリグ、定義、クリップがあります。あるバリエーションのアートは別のバリエーションでは使えず、装備は各ビューで正しい位置に収まり、エンジンだけをリンクするゲームが3つすべてを読み込みます。
- `characterlab.mannequins`：スクリプトがエンジンのテスト用マネキンを一から組み立てます。Character System がそのパーツとアクションを検証し、エンジンが合成した各フレームは何かを描いてキャンバスに収まり、組み立てを繰り返すと同じバイト列、つまりエンジンに同梱されるパッケージのバイト列になります。
- `characterlab.journey`：`minimal@1` の2つのゲームで11の手順を最初から最後までたどります。`add-part` の実行中に公開されるバージョンと、エンジンだけをリンクする専用のプロセスで動く各ゲームのシーンも含みます。

これらのスイートだけをビルドして実行するには、`ae_characterlab_library_tests`、`ae_characterlab_perspectives_tests`、`ae_characterlab_mannequins_tests`、`ae_characterlab_journey_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_characterlab_library_tests ae_characterlab_perspectives_tests ae_characterlab_mannequins_tests ae_characterlab_journey_tests --parallel
ctest --test-dir Build -R '^characterlab[.](library|perspectives|mannequins|journey)$' --output-on-failure --no-tests=error
```

`characterlab.library` と `characterlab.mannequins` は `headless` です。`characterlab.perspectives` と `characterlab.journey` はプロセスを起動し、`integration` ラベルが付いています。

[LibraryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/LibraryTests.cpp) · [PerspectiveTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/PerspectiveTests.cpp) · [MannequinTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/MannequinTests.cpp) · [JourneyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CharacterLab/JourneyTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Tests/CMakeLists.txt)
