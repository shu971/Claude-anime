# 流用ガイド（3Dの部品をどの回から持ってくるか）

2026-11-29 にユーザーが挙げた「好みに合う回」の一覧。**最初に見る場所であって、ここだけに限定しない。** 合うものがなく、ほかの回にありそうなら探してよい。仕上がりの質はこれまでと変えない。

- 流用してよい：キャラ、場所（セット）、小物、3Dの関数。場面やカメラもポイント使いなら可（判断は任されている）。
- 避ける：カメラワークまで同じ場面を丸ごと使うこと。
- `works/` はコミットしないので、このPCにしかない。ファイルが無ければ、雛形か別の回を使う。
- 全文は読まず、下の行の前後だけを `sed -n` で読む。行番号は 2026-11-29 のもの。ずれていたら関数名で探す。

**まず [templates/parts](../templates/parts/README.md) を見る**（2026-12-02 に、よく使う部品をここに切り出してコミットした。AIくん、データベースさん、ファイルストレージさん、ノートPC、サイバー空間、浮かぶ台、ブースとレールなど）。下の表は、parts に無いものや、元の使い方を確かめたいときに見る。

## 優先して見る場所

| 部品 | 場所 | 関数（行） | メモ |
|---|---|---|---|
| **差し込み口とプラグ（連携の表現）／金属の歯車／夜のビル（一番新しい好み）** | `templates/parts/cyber_kit.js`、実例は `works/pomerado/build/part_stage.js`（コミット済み） | `ckSocket`・`ckPlug`・`ckCable`、`ckGear`、`ckTower` | 2026-12 にユーザーが「めちゃくちゃ良い」と指定。**全部の回で使うのではなく、サイバー空間・連携（API／MCP）・処理の機械・サイトやサービスの場面が出てきたときに積極的に使う。**API・MCP・連携の話はプラグが刺さる寄りの画、処理の話は歯車の機械、サービスやサイトは夜のビルで見せる。上の 1/4 を空けた縦型の構図も実例どおり |
| オフィス | `templates/3d/scene.js` | `buildWorld`（126） | 各回の `assemble.py` がここから組み立てる。雛形のままで十分 |
| 自分の机のモニターを隠す | `works/cli/build/part_stage.js` | `hideMyMonitor`（145） | モニターの有無は回によって違う。場面に合わせて選ぶ |
| ちび人間キャラ | `templates/3d/scene.js` | `makePerson`（423）、`resetPose`（491）、`walk`（511）、`sit`（550） | 配役は各回の `buildCast`。例は cli（92） |
| 座る・タイピング | `works/cli/build/part_stage.js` | `typingP`（146）、`sitAt`（147） | |
| **AIくん（標準）** | `works/cli/build/part_stage.js` | `botFace`（23）、`makeBot`（32）、`poseBot`（45） | 表情は normal / happy / blink。wow / stop が要るときは `works/cloudbrowser/build/part_stage.js`（24・35・54） |
| AIくん以外のロボット | `works/cli/build/part_stage.js` | `makeRobot`（53）、`poseRobot`（67） | シェルさん、GitHub CLIさん |
| 受付 | `works/cli/build/part_stage.js` | `buildLocations`（108） | |
| 部屋（寝室・家） | `works/goal/build/part_stage.js` | `nightSky`（123）、`daySky`（124）、`buildRoom`（125）、`lieInBed`（249） | 部屋はよい。**この回の AIキャラ（`makeBot`）は使わない** |
| サイバー空間（一番の好み） | `works/github/scene.js` | `buildWorld`（117）、`buildPost`（368） | GitHub入門。夜の床グリッドとネオンの3D地図 |
| サイバー空間（次点） | `works/cpugpu/build/scene.js` | `neon space` の節（47〜63） | CPUとGPUの回。チップは 64〜 |
| 作業机・紙の山・引き出し・レール | `works/context/build/part_stage.js` | `botFace`（13、dizzy / blank / wow つき）、`PILES`（98）、`buildLocations`（108）、`setPiles`（174） | 2026-11-30 追加。まだ感想待ちで、好みに入ったわけではない |
| 中央文字と字幕の一本化 | `works/cli/build/part_stage.js` | `HERO`（6）、`hero`（227）、`subAt`（264）、`subtitle`（265） | CLAUDE.md「7. 字幕」 |

全体の見本：`works/cli`。オフィスの参考は、ほかに `works/cloudbrowser`、`works/grillme/office`。

## 使わないもの
- `works/goal` と `works/musemail` の AIキャラ（`botFace`・`makeBot`・`poseBot`）。その回だけの特別なキャラ。
