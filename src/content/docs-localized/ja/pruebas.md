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

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/Core/CollisionTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### スプライトアニメーション

初期状態、フレームの進行、ループ一周、`Once` モードの終了、一時停止と再開、リセット、コールバックによる進行の中断、各フレームの矩形、無効な引数、モード変更の10ケースを確認します。

このスイートだけをビルドして実行するには、`ae_sprite_animator_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` はウィンドウを開かずに10ケースを確認します。`Loop` と `Once` の両モードで再生し、一時停止中はフレーム位置を保持し、無効な時間や速度を無視し、`FrameRect` でアクティブフレームの矩形を計算することを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/Core/SpriteAnimatorTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### セーブと永続化

23ケースが SaveManager を確認します。各ケースは専用の一時ディレクトリで動作します。

- **キー**：ファイルがない状態や空のファイルからの起動、変更時のキーの保持、複数キーからの削除。最後のキーの削除と `Clear` は、開き直した後も保持されています。
- **書き込み**：`Flush` はその場で書き込み、保留中の変更がなければディスクに触れません。以前の形式の `Save.json` は、1バイトも変わらずに書き戻されます。
- **障害**：破損した `Save.json`、途中で切れた `Save.json`、オブジェクトを含まない `Save.json` は上書きされずに保持され、強制終了で残った一時ファイルは読み込まれません。一時ファイルを書き込めない場合やロックが使用中の場合も、以前のセーブは変わりません。UTF-8 ではないテキストは、プログラムを終了させずにエラーを返します。
- **スロット**：`Save.json` とは別のバージョン付きドキュメント、古いバージョンと新しいバージョン、破損したスロット、スロットごとのロック、受け付けない名前。最後のケースは、別のルートフォルダーを指定すると、すべてがそのフォルダー内に保存されることを確認します。

2つのケースは Windows でのみコンパイルされます。ファイルが読み取り専用、または別のプログラムで開かれているために置き換えが失敗するケースと、`Save.json` が存在するのに読み込めないケースです。どちらでも以前のファイルは保持されます。

このスイートだけをビルドして実行するには、`ae_save_manager_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` はウィンドウを開かずにこれらのケースを確認し、実際の `Content/Save.json` には触れません。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/Core/SaveManagerTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### エンジンの設定

5ケースが `AE_CONFIG_CASE` 変数で選んだフィクスチャにより `Config.json` の読み込みを確認します。`valid` シナリオは2つのゲームと60 FPS制限を含む完全なファイルをカバーし、`minimal` シナリオは120 FPSや24 pxカーソルなど既定値を確認します。`invalid` は途中で切れたJSONを読み、どこで壊れたかを診断が示し、起動時に例外は投げられません。`types` はフィールドごとに名前と原因を含む診断を出し、妥当な値は保持します。`missing` は `Config.json` なしで起動し、診断がパスを示し、エンジンは既定値を使います。5ケースとも、生成されたレジストリ（ここでは代替実装の `ProjectRegistryStub.cpp`）が追加する項目は、メニューで `Config.json` の項目の後に並びます。

このスイートだけをビルドして実行するには、`ae_engine_config_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

5ケースともウィンドウを開かずに実行されます。各ケースは `Tests/Fixtures/Config` 内の自分のフォルダーにある `Content/Config.json` を読みますが、`missing` だけはそのフォルダーの直下から起動し、そこには `Content/` がありません。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/Core/EngineConfigTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### リソースキャッシュ

4ケースが、一時ディレクトリに用意したファイルで ResourceManager を確認します。

- 存在しないテクスチャや破損したテクスチャは毎回 `nullptr` を返し、ファイルを修復するとすぐに読み込まれます。
- 同じ名前には、数十枚のテクスチャを追加した後でも常に同じポインターが返され、キャッシュ済みのテクスチャはディスクを読み直しません。
- フォントも同じ契約に従い、キャッシュに入った後もグリフを生成し続けます。
- 以前から失敗した読み込みを再試行できたサウンドは、回帰テストとして確認され続けます。

このスイートだけをビルドして実行するには、`ae_resource_manager_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

ほかのスイートと異なり、`core.resource_manager` は OpenGL でテクスチャとグリフを作成します。そのため、`headless` ではなく `integration` と `graphics` のラベルが付いています。グラフィックスを必要としない `headless` のテストだけを実行するには、ラベルで絞り込みます。

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### 入力とエッジ

19ケースがウィンドウを開かずに InputManager を確認します。

- **エッジ:** `Pressed` は引き続き、バインドされたどの入力の現在レベルも意味します。押し続けると立ち上がりエッジは1回だけ、離すと立ち下がりエッジが発生し、2フレームにまたがる押して離す動作も観測されます。同じフレームでの複数回の押下でもアクションは1回だけ発行され、2つのキーをバインドした場合、片方を押し続けている間にもう片方がエッジを繰り返しません。
- **デバイス:** マウスとゲームパッドもキーボードと同じくイベント付きでエッジを発生させます。ボタンを押したままゲームパッドを外すとアクションは離れ、軸はしきい値をどちらの方向に超えてもエッジを発生させます。
- **ホイール:** フレーム内のホイール回転は加算され、縦と横は別々に扱われ、次のフレームですべてゼロに戻ります。
- **ポーズ:** メニューが開いている間やフォーカスがない間はすべて中性で応答し、届いた入力は保存されません。復帰後の新しい押下はエッジになりますが、ポーズ中の解放は決してエッジになりません。同じ値で `SetPaused` を繰り返しても何も消えません。
- **バインド:** すでに押されている入力をバインドしても誤ったエッジは発生せず、未バインドの入力は何もアクティブにせず、`Clear` はバインド・エッジ・ホイールを消して次のシーンがクリーンに始まります。シーンが更新されないフレームではエッジは残りません。
- **相対マウス:** 移動量はフレーム内で加算され、次のフレームでゼロに戻り、ポーズ中は中性です。既定のコンストラクターはウィンドウなしで実ハードウェアを読み取ります。

このスイートだけをビルドして実行するには、`ae_input_manager_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` はウィンドウを開かずに19ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/InputManagerTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### シーン切り替え

4ケースが SceneManager の名前検証を確認します。登録がない場合は以前と同じく任意の名前が受け付けられ、フレーム最初の切り替えが優先されます。登録がある場合、未知の名前は同じフレーム内の有効な切り替えを妨げずに拒否されます。名前は大文字小文字を区別し、`runner` は `Runner` ではありません。最初のシーンより前のリセットは空の名前を予約しません。

このスイートだけをビルドして実行するには、`ae_scene_manager_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` はウィンドウを開かずに4ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/SceneManagerTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### 画面モードの確認

8ケースが確認付きの画面モード変更を確認します。期限前に確認すれば新しいモードが保たれ、何も残りません。キャンセルは前のモードへ戻し、期限を過ぎても同じく戻ります。ただし期限前には何も起きません。ゲームがポーズ中でも実時間の時計だけは進むため、期限は同じように過ぎます。確認前の2回目の要求は最後に確認されたモードを保持し、何も保留していないときは確認・キャンセル・期限切れのどれも何も返しません。モードは `Save.json` に保存され、フォーマットは往復し、既存のセーブにある形式は読み取れますが、別の形式の値は解釈されず、エンジンはウィンドウのままです。

このスイートだけをビルドして実行するには、`ae_display_settings_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` はウィンドウを開かずに8ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/DisplaySettingsTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### ビューのフィット

6ケースがコンテンツのウィンドウへの収まりを確認します。整数スケールなしでは、どのサイズでも以前と同じ収まりになります。整数スケールではコンテンツはデザインの正確な倍数となり、整数ピクセルから始まります。デザインがスケール1でも収まらない場合は従来の分数スケールを使い、最小化されたウィンドウはゼロ除算なしで既定のビューを返します。ピッキングは両モードで動作し、コンテンツの四隅と中心がデザイン座標になります。正方形でないデザインは短い軸に従います。

このスイートだけをビルドして実行するには、`ae_view_fit_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` はウィンドウを開かずに6ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/ViewFitTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### 六角グリッド

6ケースが六角形グリッドのユーティリティを確認します。立方体距離は自分自身との距離がゼロで、対称であり、期待値と一致します。隣接は歴史的順序に従い、すべて異なり1ステップ離れます。1回の回転で各方向は順序の次へ進み、6回の回転で元に戻り、負の回転は逆方向に進み、原点からの距離は変わりません。連続座標の回転はセルの回転と一致し、セルは `q`、次に `r` で整列されます。これは探索の順位決めです。

このスイートだけをビルドして実行するには、`ae_hex_grid_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` はウィンドウを開かずに6ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/HexGridTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### 重み付き探索

12ケースがグリッド上のコスト付き探索を確認します。2つの経路の同着は歴史的順序で決まり、2回の実行は同じ結果になります。到達可能な各セルには、登録されたコストと一致する連続した経路があります。ブロックされたセルは迂回を強制し、経路は決して踏まず、孤立したセルは存在しても到達できず、到達不可能な目的地は拒否されます。半径ゼロは開始セルのみをコストゼロで返します。予算不足では、コスト3の目的地は2では届かず3で届きます。単位ごとのコストでは、森で歩兵は遅くなり騎兵はならず、それぞれが自分の経路を選びます。コストゼロは許され探索を終え、負のコストはブロックとして扱われ負の距離は現れません。穴のある不規則なマップも一貫性を保って迂回し、巨大なコストでも整数はオーバーフローせず、不完全なデータでの再構築は経路を捏造しません。

このスイートだけをビルドして実行するには、`ae_weighted_search_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` はウィンドウを開かずに12ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/WeightedSearchTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### アキソノメトリック投影

7ケースがアキソノメトリック投影を確認します。歴史的な基底では結果が Plaguefront の式と一致します。6方向とズームでの往復は誤差1ピクセル未満で点を復元し、6回の回転は初期基底を正確に返します。逆変換は Plaguefront のものと一致し（`q = x / 30`、`r = (y + 6h - 14q) / 28`）、高さに依存します。同じピクセルでも想定する高さが違えば別の点に落ちます。反転できない基底は正しい原因とともに拒否され、非常に扁平でも有効な基底は受け付けられ、真上からのビューのように何も動かさない高さもあり得ます。

このスイートだけをビルドして実行するには、`ae_axonometric_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` はウィンドウを開かずに7ケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/Axonometric2DTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### メニューのグリッド

5つのケースが、メニューのボタンを配置する `LayoutButtons` を確認します。ゲームがなければ列もゼロ除算もない空のグリッドを返し、1本なら 800 × 800 のウィンドウで (400, 432) を中心とする1列になります。8本なら2列4行で、5番目のボタン（デモのメニューでは Runner）が (213.3, 510.2) に来ます。9本なら5行目が加わり、最後のボタンは1列目に置かれます。1〜20本では、1280 × 720 のウィンドウでも、すべての値が有限で、ウィンドウに収まり、ヘッダーの下に位置します。各ボタンは、少なくとも `CARD_PADDING` の余白を保ってカードの内側に収まります。

このスイートだけをビルドして実行するには、`ae_menu_layout_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` はウィンドウを開かずに5つのケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/MenuLayoutTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### プロジェクトのレジストリ

2つのケースが、生成されたテーブルの代わりに代替実装を使い、エンジンと `ae-project` が生成するレジストリの橋渡しを確認します。同じ名前を2回登録すると、その名前を示すエラーで失敗し、登録済みのシーンは保たれます。`projectId` によるカタログの検索は完全一致で大文字と小文字を区別し、行がなければプロジェクトにカタログがないことを示します。

このスイートだけをビルドして実行するには、`ae_project_registry_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` はエンジンのライブラリをリンクし、ウィンドウを開かずに2つのケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/ProjectRegistryTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### エンジンの境界

CMake スクリプトが、エンジンに再びゲームが入っていないことを確認します。`Games/` にファイルが1つでもある場合、`Content/` にエンジンの基本部分（設定、フォント、テーマ、シェーダー、アイコン、背景、メニューの音楽、スクリーンショットの効果音、README の画像）以外のものがある場合、`Engine/` のソースが9本のゲームのいずれかのヘッダーをインクルードしている場合に失敗します。`Save.json`、スクリーンショット、スロットはユーザーのローカルファイルなので無視されます。

ビルドするものはありません。チェックは `cmake -P` で実行されるため、名前で絞り込むだけで済みます。

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` はエンジンのツリーを確認します。`engine.boundary.detects_failure` は `Games/` にファイルを置いたフィクスチャで同じスクリプトを実行し、失敗することを確かめます。これにより、チェックが誤って成功することを防ぎます。

[チェックのスクリプト](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Boundary/CheckEngineBoundary.cmake) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### プロジェクトジェネレーター

7つのケース群が、プロジェクトを作らずに `ae-project` の各部品を確認します。

- **ハッシュとテキスト:** FIPS 180-4 の公式ベクターによる SHA-256 と、ASCII リテラルとしてエスケープされ、コンパイル後に元のバイト列を再現するテキスト。CMake のターゲットとして使える名前（`demos` など）も判定します。
- **カタログ:** 公開カタログは `minimal@1` を提供し、戦術系のプロファイルを計画中として示し、デモの名前はもう予約しません（カタログで従来のシーンを宣言することは引き続き可能です）。どのシーンも使っていなくても、壊れた項目は検出されます。
- **解決:** 各機能は一度だけ、依存先の後に現れ、`--enable` の順序は結果を変えません。競合、存在しないモジュールや計画中のモジュール、計画中のプロファイル、未知のバージョンは拒否されます。
- **記述子 v1:** 予約済みの ID、デバイス名、大文字小文字だけが異なる ID、ファイル名と一致しない ID は拒否されます。UTF-8 のテキスト、ペア、アセットのパス、`visible` と `title` の間に書かれる1〜999の整数 `menu.order` も検証され、有効な記述子は同じバイト列で書き直されます。
- **生成されたレジストリ:** 公開シーンと非表示シーン、エスケープされたリテラル、安定したバイト列、`menu.order` の順に並び、残りは ID 順で非表示のものを含まないボタン。

このスイートだけをビルドして実行するには、`ae_project_generator_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` はウィンドウを開かずにケースを確認し、リンクするのはツールの中核 `ae_project_core` だけで、エンジンはリンクしません。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/GeneratorTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### プロジェクトの公開

9つのケース群が、それぞれ専用の一時ディレクトリで実際のプロジェクトを公開します。

- **繰り返しと保持:** `create` を繰り返しても何も変わらず、作者の編集は保たれます。独自の `CMakeLists.txt` を持つルートでは、それが維持されます。
- **名前と順序:** `--project` は新しいルートの CMake プロジェクトと実行ファイルに名前を付け、`--order` はボタンの位置を固定します。重複した位置は書き込み前に競合となり、手で編集した重複は `validate` と `registry` が検出します。CMake、エンジン、Windows が予約している名前は拒否されます。
- **競合:** 同じ ID に別のプロファイルや別のオプションを指定した場合や、要求されたパスに無関係なファイルがある場合は、何も書き込まずに理由付きの競合を返します。
- **中断:** どの手順の後に中断しても、再試行すれば完全なプロジェクトが1つだけ残ります。記述子より前に書きかけの CPP がビルドに入ることはなく、その間に作者が編集した内容は保持されます。
- **同時実行:** 2人の作者が同じ ID を同時に作成すると、完全なプロジェクトか理由付きの競合のどちらかになります。`add-part` は同時に書き込む相手を検出し、中断されても回復します。
- **レジストリ:** `registry` は安定したバイト列を書き込み、`menu.visible` が `false` のプロジェクトはシーンを残したままボタンを隠し、取り下げた記述子の派生ファイルを削除し、無効な集合を公開する前に失敗します。
- **キャラクターカタログ:** `character-2d` が計画中である間、記述子の参照は拒否されます。

このスイートだけをビルドして実行するには、`ae_project_publish_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` はウィンドウを開かずにケースを確認します。

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/PublishTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### ae-project のコマンド

一連の流れとして、ビルドしたばかりの `ae-project` を別プロセスとして起動します。`list --all`、`describe`、何も書き込まず `--order` と `--project` で決まる位置とプロジェクトを示す `plan`、4番目の手順の直後に強制終了され、ロックを保持しないまま記録を残す `create`、中断のない作成と同じバイト列で回復する再試行、続いて `add-part`、`validate --all`、`registry` を確認します。終了コードも確認し、競合ではファイルを変更せずに2を、エンジンと衝突する ID、計画中のプロファイル、数値でない `--order` では1を返します。

このスイートだけをビルドして実行するには、`ae_project_cli_tests` ターゲットを使い、名前で絞り込みます。

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` はプロセスを起動するため、`headless` ではなく `integration` のラベルが付いています。中断はテスト専用の変数 `AE_PROJECT_FAIL_AFTER_STEP` で起こします。ジェネレーターの3つのスイートをまとめて実行するには、次のようにします。

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[テストのソースコード](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/CliTests.cpp) · [CTest への登録](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)
