# 引き継ぎ（2026-11-27 時点）

次のセッションの Claude へ。まず [CLAUDE.md](../CLAUDE.md) と [workflow.md](workflow.md) を読むこと。ここには、そこに書いていない「直近の作り方」と「作業中に決まった好み」をまとめる。

---

## 1. リポジトリと環境
- リポジトリ：`C:\local-work\Claude-anime`（GitHub `shu971/Claude-anime`、公開、ブランチ main）
- コミットするのは CLAUDE.md・docs・templates・tools だけ。`works/`、素材、音声、動画はコミットしない（`.gitignore` 済み）。作品のコードは `works/<作品>/` に残っているので、次の回はそこからコピーして始める
- PC：Windows 11、Ryzen 7 7730U（**独立 GPU なし、内蔵 Radeon のみ**）、メモリ 14GB
- Node 24、Python 3.11（faster-whisper medium int8、numpy、librosa、soundfile）、FFmpeg 8.1.1
- Chrome：`C:/Program Files/Google/Chrome/Application/chrome.exe`。描画は puppeteer-core（リポジトリ直下の node_modules、three 0.170 もここ）
- シェル：Git Bash と PowerShell。日本語を含むファイルは Write ツールで書く（heredoc だと文字化けすることがある）。Python から日本語を出力するときは `PYTHONIOENCODING=utf-8`
- 待ち時間のかかる書き出しは `run_in_background` で回す。`sleep` で待たない
- render.mjs のポート番号は作品ごとに変える（使用済み：8797〜8852）。`ROOT` はリポジトリ直下を指す（作品フォルダの深さに合わせて `'..'` の数を直す。ずれると 404 で黙って失敗する）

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

## 5. 直近の制作状況
| 作品 | フォルダ | 状態 |
|---|---|---|
| APIって何？（Uber Eatsの地図、115.5秒） | `works/apiwhat2` | 書き出し・送付済み（`main/out/api_map.mp4`）。感想待ち |
| 作業ディレクトリ（喋り動画＋図、98.7秒） | `works/directory` | 書き出し・送付済み（`out/directory.mp4`） |
| AIでサイトを作る4ステップ（79.2秒） | `works/sitepub` | 書き出し・送付済み（`build/out/sitepub.mp4`）。Cloudflare のロゴは仮の手描き。台本「Save & Deploy」に対し今の画面は「Deploy」 |
| AIの外部連携（98.1秒） | `works/integration` | 基板風ワールドマップ版（縦型）が最新（`world/out/integration_world.mp4`）。正方形版・縦型の旧版もある |
| それ以前の回 | `works/apiwhat` ほか | 完成 |
| APIキー、晒してみた。（予備実験） | `works/canary`（記録は `実験ログ.md`） | 予備実験は終了。次は本番の撮影と台本 |

## 6. 報告のしかた（毎回）
- 日本語。結果 → 場面の流れ → 決めたこと → 注意点（「静止画で確認しただけで通しでは見ていない、音は聞いていない」を必ず書く）
- 送るのは 30MB 未満の圧縮版（SendUserFile）。2パスで `-b:v 1900k〜2250k`。元の画質の版の場所も書く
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
- 3D の上に重ねるのは吹き出し・大きいテロップだけ。3D → 2D は円が広がって切り替える
- 2D 図解：暗い背景 `#15171c`、字幕は画面下（y≈960〜1020）、強調語は黄色 `#f4c34a`
- **ユーザーは擬人化したアニメーションが好き**（ブラウザさん、AIくん、Webサーバーさん、アプリくん、Googleくん）。文字だけのカードやスライド風の図は嫌がる
- `.mov` の素材は ffmpeg で連番 JPG にしてから使う

## 検討したが今は使っていないもの
- HyperFrames（HeyGen の HTML→動画）：`works/hf_test/proto` で試作。書き出しは速いが不採用
- Remotion：縦型 UI 系の雛形が `templates/remotion/`。最近は使っていない
- VOICEVOX：以前のナレーション方式
