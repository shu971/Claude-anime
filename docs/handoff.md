# 引き継ぎ（2026-11-30 時点）

次のセッションの Claude へ。まず [CLAUDE.md](../CLAUDE.md) と [workflow.md](workflow.md) を読むこと。ここには、そこに書いていない「直近の作り方」と「作業中に決まった好み」をまとめる。
「0」が最新。下の節と食い違うときは、CLAUDE.md と「0」を優先する。

---

## 0. いまの作り方（2026-11-30）
3D 正方形の回は、次の順で作る。手本は `works/context/`（最新）と `works/cli/`（ユーザーに好評）。どちらもこのPCにしかない。
1. 台本が来たら `works/<作品>/tts_source.txt`（読みに直した台本。前回の書き方に合わせる）と `direction.md`（場面の表）を書く。
2. `/narration <作品>` → 1.0倍と1.1倍の音声を送る → 演出案といっしょに「これで作っていいですか？」と聞く。OK が出るまで制作しない。`takes/diff.txt` の怪しい読みは、時刻つきで伝える。
3. `works/<作品>/build/` を前回からコピー（`assemble.py` `index.html` `render.mjs` `mix.py` `timeline.js` `part_lib.js` `assets/`）。`render.mjs` は作品名・ポート・長さ、`timeline.js` は DURATION を直す。`part_lib.js`（共通の小さい関数）は context 以降だけにあり、`assemble.py` が `part_stage.js` の前に入れる。
4. 声：`ffmpeg -i narration_1.1x.wav -af "adelay=350:all=1,apad=pad_dur=0.5" -ar 48000 build/voice.wav`。context では `part_stage.js` の時刻を全部「声そのままの秒」で書き、`renderAt` で 0.35 秒ずらしている。静止画で指定する秒は動画の秒。
5. 字幕の時刻：`works/context/subs.txt` の形（1行1字幕、`/` で改行、`*` で強調）で書き、`works/context/align.py` をコピーして作品フォルダで実行すると `SUBS` の行が出る。
6. `part_stage.js` を新しく書く（流用は [reuse_guide.md](reuse_guide.md)）→ `python tools/stills.py` で見て直すのを2〜3回 → `python tools/check_work.py`。
7. 仕上げは `/finish <作品>`。**2分を超える回は10分の制限に掛かりうるので、`python .claude/skills/finish/scripts/finish.py <作品>` を `run_in_background` で回す**。コンタクトシートと `popscan.txt` は自分で見る。
8. `_send.mp4` が 30MB を超えると（約2分以上）スマホに届かない。2パスで `-b:v 1150k`（170秒で27MB）の軽い版も作って送る。

気をつけること（実際に起きた失敗）：
- 中央の文字（HERO）は0.25秒で暗くなる。背景の物の入れ替えは HERO の開始から0.35秒後にする。開始と同時だと、先に物が消えて見える。
- 紙が少しずつ積もる動きでは、増え方が止まると1枚だけ空中に残る。落ちる時間を増える速さで決める（context の `setPiles`）。
- `sit` した人物を別の場面で立たせるときは、先に `resetPose` を呼ぶ。`P.face` を変えたら `faceMat.map` の更新も要る。
- 画面を広く取ると左右の机や名札が切れやすい。実際の静止画で端を確認する。
- 板やカードで AIくんの顔を隠さない。
- 1回目の静止画で小さすぎる・隠れている物が必ず出るので、後半の場面まで全部並べて見る。

待っているもの・保留：
- コンテキストの回（`works/context`）：送付済み、感想待ち。ユーザーはツールサーチの補足をコメント欄に書く予定。
- デザインシステムの回（`works/designsys`）：初稿を送付、感想待ち。1080×1920 の中央に正方形の3Dを置き、録画素材のときだけ全画面のサイバー空間に開く形（`fullK`・`fullOverlay`・`needClips`）。録画は連番 JPG にして `assets/clips/` に置く。`tools/stills.py` は縦型にも対応させた。
- スマホから Claude Code の回（`works/remote`）：初稿を送付、感想待ち。1コマを複数の場所の分割画面にできる（`views`・`LR`・`TB`。場所ごとに `animate(t, place)` を呼んで切り抜く）。セットは駅・電車・ジム・遊園地・家・カフェ・雲のコンピューター。真顔は `flatFaces`。
- `/narration` の実行役が `creative_run_flow_nodes` に余計な引数を付けてフックに止められることがある。`not_run` を確かめ、`narration-runner` に「flow_id と node_ids だけ」と書いて手順5から続けさせる（本体から直接呼ばない。フックが効かないため）。
- バックエンドの回（`works/backend`）：初稿を送付、感想待ち。手前の「手元の島」と奥の「裏側の島」を1つの空間に置き、距離で対比する。ブラウザさん・Webサーバーさんは `templates/3d/part_props.js`、データベースさんは `works/database/part_cyber.js` を `assemble.py` で読み込む。アプリケーションサーバーさん・ファイルストレージさん（`makeFS`）は新しく作った。
- 冒頭だけ声を作り直すときは、別の作品フォルダ（例：`works/backend2`）で `/narration` を実行し、`takes/p*_A.mp3` をつなぎ直す（`works/backend/takes_v2`）。
- Hooks の回（`works/hooks`）：初稿を送付、感想待ち。机が「AIモデル」のガラスのブースになり、その周りを Claude Code（アプリ）のレールとイベントの駅が回る。金色のフックは「応答終了」の駅に掛かる。
- 雛形の scene.js と名前がぶつかることがある（`orb`、`RZ` など）。`pageerror ... already been declared` が出たら名前を変える。
- CLI の回：GitHub「Create new repository」のスクショが届いたら、ブラウザの画面（45.0〜54.6秒と、81.8〜85.9秒の小さい画面）を合わせて書き出し直す。
- 部品ライブラリ：2026-12-02 に `templates/parts/` へ切り出してコミットした（新しい回は `templates/parts/demo/assemble.py` をコピーすると parts を読み込める）。Codex 向けの入口は `AGENTS.md`。
- 保留：雛形づくり（`new_work.py`）、1本まるごと別エージェントで作る案。頼まれるまでやらない。

---

## 1. リポジトリと環境
- リポジトリ：`C:\local-work\Claude-anime`（GitHub `shu971/Claude-anime`、公開、ブランチ main）
- コミットするのは CLAUDE.md・docs・templates・tools・`.claude/skills`・`.claude/agents` だけ。`works/`、素材、音声、動画はコミットしない。素材・音声・動画は `.gitignore` 済みだが、**`works/` のコードは未追跡で出るので `git add -A` は使わず、ファイル名を指定する**。作品のコードは `works/<作品>/` に残っているので、次の回はそこからコピーして始める
- PC：Windows 11、Ryzen 7 7730U（**独立 GPU なし、内蔵 Radeon のみ**）、メモリ 14GB
- Node 24、Python 3.11（faster-whisper medium int8、numpy、librosa、soundfile）、FFmpeg 8.1.1
- Chrome：`C:/Program Files/Google/Chrome/Application/chrome.exe`。描画は puppeteer-core（リポジトリ直下の node_modules、three 0.170 もここ）
- シェル：Git Bash と PowerShell。日本語を含むファイルは Write ツールで書く（heredoc だと文字化けすることがある）。Python から日本語を出力するときは `PYTHONIOENCODING=utf-8`
- 待ち時間のかかる書き出しは `run_in_background` で回す。`sleep` で待たない
- render.mjs のポート番号は作品ごとに変える（使用済み：8797〜8861）。`ROOT` はリポジトリ直下を指す（作品フォルダの深さに合わせて `'..'` の数を直す。ずれると 404 で黙って失敗する）

## 2. 使っているツール・サービス
- **ElevenLabs（MCP、ホスト型）**：ユーザー本人のクローン声でナレーションを作る
  - 声：「白川ナレーション・デフォルト」 voice_id `Lk5VdxJ1tSWCfStYizVA`
  - 手順：`creative_create_flow` → かたまりごとに `creative_add_flow_node`（node_type tts、model `eleven_v4`、voice_id、model_parameters `{"language_code":"ja","voice_settings":{"stability":0.7,"similarity":0.85}}`）→ `creative_run_flow_nodes` → `creative_get_flow_run_status` で content_url を取り、すぐ curl で保存（URL は約2時間で切れる）
  - **ユーザーが「A 採用でいい」と言ったら `generations_count: 1`（1テイク）**。指定がなければ既定の2テイク
  - **生成をやり直しのために再実行しない**（クレジットが二重にかかる）
  - 台本の下処理：`python tools/narration.py prep 台本.txt`（180字以内に区切る）、つなぐ：`python tools/narration.py join 出力.mp3 p01.mp3 ...`
  - 読み上げ用の書き換え：英字は読み方で書く（API→エーピーアイ、Google→グーグル、Uber Eats→ウーバーイーツ、緯度A→緯度エー など）。（ ）の演出指示と「」は外す
  - 1倍速と1.1倍速を両方渡すことが多い：`ffmpeg -i n.mp3 -af atempo=1.1 n_1.1x.mp3`
- **ジェットカット（無音カット）**：`python tools/jetcut.py in.wav out.wav`。**ユーザーが「ちょうどいい」と言った切り方**（0.15秒以上の無音だけ切り、前0.06秒・後0.04秒の余白を残す。小さい「っ」は切らない）。ユーザーが自分で切った MP3 を渡すこともある
- **文字起こし**：`python tools/words.py in.wav words.json`（単語ごとの時刻）。区間がまとめて1語になって飛ぶことがあるので、その区間だけ切り出してやり直す
- **字幕の時刻**：`python tools/subs_from_keys.py words.json keys.json subs.json`（キーワードの位置から自動で付ける。works/apiwhat2/main/subs.py が実例）
- **効果音**：Mixkit の本物（各作品の `assets/sfx/`、出どころは `assets/SOURCES.md`）。mix.py は `works/integration/world/mix.py` をコピーして使う（`python mix.py 175 0` で BGM なし）
- **1コマ飛びの検出**：`python tools/popscan.py out/xxx.mp4`。元の動画（喋り動画など）にある切り替わりも拾うので、元の動画も検査して見比べる
- **Claude in Chrome**：ユーザーの Chrome で画面を撮れる（Cloudflare の手順を撮った）。ログインはユーザーにしてもらう。公開・デプロイ・連携の許可のボタンは押す前に確認する

## 3. ユーザーの好み（2026-11 の作業で決まったこと）
- **効果音は控えめに**。冒頭0秒には音を置かない（ユーザーが CapCut で自分で付ける）。キーワードの列挙は小さい「ポン」（`pop` を音量 0.4 前後）。cue の音量に全体で 0.6〜0.68 を掛けている
- **全体マップ → 1か所にクローズアップ → マップに戻る** の構成が分かりやすいと好評。全体像と細部を1枚に並べて描くと「ごちゃごちゃして分かりづらい」と言われた
- 全体マップの見た目は **基板風**（暗い基板の床、光るガラスのタイル、ガラスのパイプ）を選んだ（島風・RPG風も比較したが不採用）
- AIくん（オレンジのロボット）が走ってマップの場所に飛び込み、中で説明して、背中を向けて走り去って戻る、の繰り返しが好評
- 実在のロゴは基本出さない（名前の文字だけ）。ユーザーが「ロゴは出す」と言った回だけ出す
- 正方形 1080×1080 が基本。縦型を頼まれることもある
- 静止画のモック（タイル状）を先に見せて、OK が出てから動画にすることが多い

## 4. 方式ごとの手本（新しい回はここからコピー）
| 方式 | 手本 | 中身 |
|---|---|---|
| 3D 正方形・家／オフィスの冒頭＋サイバー空間 | `works/apiwhat2/`（APIって何？Uber Eatsの地図） | `home/`：テンプレートのチビキャラ（アニメ調の目）を取り出して家の机のシーン（`assemble.py` が templates/3d/scene.js の必要な行だけ切り出す）→ `frames/` に書き出し。`main/`：本編（アプリくん、Googleくん、窓口、機械室、2D の図、字幕 subs.json） |
| 全体マップ＋クローズアップ（縦型） | `works/integration/world/`（AIの外部連携） | `scene.js`（部品）＋`anim.js`（時間で動かす）→ `assemble.py` で `anim_scene.js` |
| 二軸マップ＋浮かぶ画面（正方形） | `works/sitepub/`（AIでサイトを作る4ステップ） | `mock/`（静止画モック）→ `build/`（本番。マップの上に浮かぶ画面へカメラが飛ぶ、カットなし） |
| 喋り動画に図を重ねる（縦型） | `works/directory/`（作業ディレクトリ） | `mock.html`（部品と静止画モック）＋`anim_part.js` → `build_anim.py` で `overlay.html`。透明な PNG を元動画に ffmpeg の overlay で重ねる。図は顔（あご）より下、y≈850〜1610 |
| 3D オフィス＋2D 図解（正方形） | `works/apiwhat/`、`works/localhost/` | 以前の回（下の旧メモ参照） |

## 5. 制作状況
- 待っているものは「0」の末尾。ほかの回は送付済み（`works/` の各フォルダ）。
- APIキー、晒してみた。（`works/canary`、記録は `実験ログ.md`）：予備実験は終了。次は本番の撮影と台本。

## 6. 報告のしかた（毎回）
- 日本語。結果 → 場面の流れ → 決めたこと → 注意点（「静止画で確認しただけで通しでは見ていない、音は聞いていない」を必ず書く）
- 送るのは 30MB 未満の圧縮版（SendUserFile）。長さに合わせてビットレートを決める（「0」の8）。元の画質の版の場所も書く
- ユーザーは音声入力なので聞き間違いが混ざる。文脈で読む

---

## 旧メモ（3D オフィス＋2D 図解の作り方、works/apiwhat の例）
```
narration_cut.mp3 / voice48k.wav / words_cut_words.json / direction.md / tts_source.txt
office/      3D オフィス。part_ui.js（モニターの画面）・part_stage.js（HK＝きっかけの時刻、SEC3＝3Dの区間、animate）
             → python assemble.py で templates/3d/scene.js と合体して scene.js を作る
             → node render.mjs stills hq 1.0 3.0 …（確認） / node render.mjs frames hq（R の区間だけ frames/fNNNN.jpg に書き出し）
_head.js / _lib.js / _body.js → cat でつなげて scene.js。render.mjs で stills / video、mix.py で効果音
```
- 3D → 2D は円が広がって切り替える（テロップは CLAUDE.md「7. 字幕」の一本化に従う）
- 2D 図解：暗い背景 `#15171c`、字幕は画面下（y≈960〜1020）、強調語は黄色 `#f4c34a`
- **ユーザーは擬人化したアニメーションが好き**（ブラウザさん、AIくん、Webサーバーさん、アプリくん、Googleくん）。文字だけのカードやスライド風の図は嫌がる
- `.mov` の素材は ffmpeg で連番 JPG にしてから使う

## 検討したが今は使っていないもの
- HyperFrames（HeyGen の HTML→動画）：`works/hf_test/proto` で試作。書き出しは速いが不採用
- Remotion：縦型 UI 系の雛形が `templates/remotion/`。最近は使っていない
- VOICEVOX：以前のナレーション方式
