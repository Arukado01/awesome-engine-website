---
title: はじめに
description: Awesome Engine の構成、ソースコードから学べること、各システムの状態の読み方を紹介します。
order: 1
category: はじめに
---

<span id="un-motor-2d-que-puedes-recorrer-por-dentro" aria-hidden="true"></span>

## 内部をたどって学べる 2D エンジン

Awesome Engine は、SFML を基盤とする **C++20** 製のゲームエンジンです。コアはシーンと、描画、リソース、入力、音声、UI、永続化のサービスを結び付けます。AwesomeDemos のデモは、それらのサービスを C++ コードから利用する方法を示しています。

このドキュメントは公開リビジョン [コミット `e2efa3a`](https://github.com/Arukado01/AwesomeEngine/tree/e2efa3af6776169ba3b1bc3e364cb14fb134fed5) を基準としています。コミット `bdddbb4` 以降、9本のゲームはエンジンに含まれず、エンジンに対してビルドされる AwesomeDemos プロジェクトになっています。

<span id="lo-que-encontrarás" aria-hidden="true"></span>

## 含まれているもの

- **9 本のデモ：** Bounce、Clicker、MemoryCard、TicTacToe、MineSweeper、Runner、Tetris、Pong、Breakout は AwesomeDemos にあります。指定がなければ、エンジンは自身のメインメニューで起動します。
- **2D 描画：** SFML の描画可能オブジェクト、中間テクスチャ、Bloom と Monitor のポストプロセス。
- **アクションベースの入力：** キーボード、マウス、コントローラー。同じアクションに複数の入力を割り当てられます。
- **共有サービス：** リソース、時間、音声、パーティクル、JSON 保存、PNG スクリーンショット。
- **TGUI インターフェース：** ウィンドウイベントと統合されたウィジェットと一時停止オーバーレイ。

これらのシステムは `EngineContext` を介して接続されます。各ゲームは `Scene` インターフェースを実装し、独自のオブジェクトとルールを管理します。ECS アーキテクチャはありません。エディターと CharacterLab は `AE_BUILD_EDITOR` でビルドされる別のツールです。

<span id="el-recorrido-recomendado" aria-hidden="true"></span>

## おすすめの学習順序

1. [プロジェクトを導入してビルドする](/ja/docs/instalacion/)。
2. [実行時の設定を確認する](/ja/docs/configuracion/)。
3. [エンジンのライフサイクルと依存関係をたどる](/ja/docs/arquitectura/)。
4. [シーンの契約を確認する](/ja/docs/escenas/)。
5. [描画](/ja/docs/renderizado/)、[リソース](/ja/docs/recursos/)、[入力と音声](/ja/docs/entrada-audio/)を調べる。

<span id="cómo-interpretar-los-estados" aria-hidden="true"></span>

## 状態表示の意味

| 状態 | このサイトでの意味 |
| --- | --- |
| 実装済み | 基準リビジョンに具体的なコードがあります。すべてのプラットフォームや利用状況で動作が認証されているという意味ではありません。 |
| 開発中 | 基準コミットにまだ含まれていない実装や変更がローカルの作業ツリーにあります。 |
| 実験的 | コードは存在しますが、統合が無効になっているか、説明対象の通常の処理フローに参加していません。 |
| 計画中 | プロジェクトによる明文化された意思が必要です。その根拠なしに機能をこの状態に分類することはありません。 |

`AudioGroup`、`SpriteAnimator`、`CollisionManager`、`SweptAabb`、共有クロックは公開基準リビジョンに含まれています。

<span id="alcance-de-la-plataforma" aria-hidden="true"></span>

## プラットフォームの対応範囲

リポジトリには **Windows、MinGW、Ninja、GDB** 向けの作業設定が含まれています。今回の調査では、Linux、macOS、モバイル、ブラウザーでのビルドや実行は確認していません。利用ライブラリの対応範囲だけを根拠に、エンジン全体が対応しているとは判断できません。

エンジンのコードは [MIT ライセンス](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/LICENSE.md)です。履歴の項目名は実際のコミットに対応しており、架空のリリースバージョンではありません。

<span id="fuentes" aria-hidden="true"></span>

## 参照ソース

- [依存関係とビルドオプション](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/CMakeLists.txt)。
- [シーンの登録](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Scene/ProjectSceneFactory.cpp)。
- [EngineContext のサービス](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Include/Core/EngineContext.h)。
- [デモの削除](https://github.com/Arukado01/AwesomeEngine/commit/bdddbb43b3a3af155928a7dc013fba33c8933686)。
