# templates/parts：作品をまたいで使い回す 3D の部品

これまでの回（`works/` はコミットしていない）で何度も使ったキャラ・場所・小物を、どの回からでも読み込めるように切り出したもの。
three.js の素の JavaScript で、ビルドの仕組みはない。ファイルをつなげて 1 本の `scene.js` にして、ブラウザ（puppeteer-core ＋ Chrome）で描く。

## ファイル

| ファイル | 中身 |
|---|---|
| `stage_lib.js` | 時間の補間（`popS` `winA` `fin`）、2D の文字やカード（`T2` `card2` `tag` 用の部品）、中央の文字 `hero`、字幕 `subtitle` / `subAt` |
| `ai_kun.js` | **AIくん**（標準のオレンジのロボット）。`buildBotFaces()` → `makeBot()` → 毎フレーム `poseBot()` |
| `props.js` | データベースさん `makeDB`、ファイルストレージさん `makeFS`、サーバーさんの色違い `tintServer`、ノートPC（ふたの角度）`makeLap` / `setLap`、スマホ `makePhone`、チビキャラの真顔 `flatFaces`、ハート、汎用の写真 |
| `sets.js` | 作業場、サイバー空間、浮かぶ台、光る道、ガラスのブースとレール、本棚、名札 |
| `motion.js` | GSAP を時刻 t で動かす：`tlAt`（一時停止したタイムラインを seek）、`popIn`（下から弾んで出る）、`anticipate`（ため→動く）、`camPush`（カメラの寄り）。index.html の importmap に `gsap` が必要 |
| `cyber_kit.js` | **ネオンのサイバー空間の部品**（2026-12 の Pomerado の回から。ユーザーが特に気に入った表現）：差し込み口の機器 `ckSocket`・プラグ `ckPlug`・光るケーブル `ckCable`、金属の平歯車 `ckGear`、夜のビル `ckTower`、グリッドの床 `ckGridFloor`、ネオンの縁 `ckEdges`・ガラスの箱 `ckNeonBox`。使い方の実例は `works/pomerado/build/part_stage.js`（コミット済み） |
| `demo/` | 全部品を並べる見本（組み立て方の手本）。`assemble.py` は新しい回でもそのまま使える |

**ほかに雛形 `templates/3d/scene.js` に入っているもの**（`assemble.py` が切り出して使う）
- チビキャラ `makePerson`（表情 12 種、歩く `walk`、座る `sit`、物を持つ `holdFront`、腕の IK `solveArm`）
- ブラウザさん `makeBrowser`、Webサーバーさん `makeServer`（顔 `mascotFace`、動き `mascotPose` / `mascotWalk`）
- オフィス `buildWorld`（窓の日差し、机の島、同僚の席）、手続き的テクスチャ `TEX`、ポスト処理 `buildPost`

## 使い方（新しい回）

```
works/<作品>/build/
  assemble.py   ← templates/parts/demo/assemble.py をコピー
  part_stage.js ← その回の場面（buildCast / buildLocations / renderAt などを書く）
  index.html, render.mjs, timeline.js ← demo/ からコピーして、作品名・ポート・長さを直す
```

1. `python assemble.py part_stage.js` で `scene.js` ができる（雛形の共通部分 ＋ parts ＋ 場面）。
2. `node render.mjs stills hq 1.0 5.5` で静止画、`node render.mjs video hq` で動画（無音）。
3. 音と仕上げは `docs/workflow.md` と `.claude/skills/finish` の手順。

`part_stage.js` に必ず書くもの：`buildCast()`、`buildLocations()`、`renderAt(t)`、`T_`（`T_.end` を含む）、`HERO`、`SUBS`、色 `INK` `GREEN` `RED`、`CUES`（効果音。無ければ空配列）。
見本は `demo/part_demo.js`。実際の回の書き方は `works/` の各回（このPCにだけある）。

## 決まりごと

- 動きは**時刻 t だけ**で決める（タイマー、`Math.random`、フレーム間の状態は使わない）。乱数は `hash()` / `h1()`。
- キャラはチビキャラとオリジナルのマスコットだけ。実在のロゴや製品 UI は使わない（詳しくは `CLAUDE.md`）。
- 名前がぶつかることがある：雛形の中に `orb` `RZ` `RX` `G` などがあるので、場面のコードで同じ名前を `const` / `let` で宣言しない（`pageerror ... already been declared` が出たら名前を変える）。
- 素材（効果音・音声・動画・画像）はリポジトリに入れない。各作品の `assets/` に置く。
