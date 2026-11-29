---
name: narration
description: 読み台本 works/<作品>/tts_source.txt から、ElevenLabs のナレーション（テイクA・ジェットカット・1.0倍と1.1倍・文字起こし）を作る。クレジットを使う。引数は作品のフォルダ名。
argument-hint: <作品のフォルダ名>
context: fork
agent: narration-runner
model: haiku
---

作品名：`$ARGUMENTS`（以下 WORK）。この手順だけを、上から順に実行する。前の手順の結果を見てから次に進み、複数の手順を同時に呼ばない。

NARR は `python "${CLAUDE_SKILL_DIR}/scripts/narr.py"`。

1. Bash：`NARR start WORK`。`p01<タブ>文章` の一覧が出る。
2. ToolSearch で次を読み込む：`select:mcp__elevenlabs__creative_create_flow,mcp__elevenlabs__creative_add_flow_node,mcp__elevenlabs__creative_run_flow_nodes,mcp__elevenlabs__creative_get_flow_run_status`（見つからないときは1回だけ再検索）
3. `creative_create_flow`：name は `WORK ナレーション`（間は半角スペース1つ）。
4. 一覧の p01, p02… を1つずつ `creative_add_flow_node` で追加する。渡す値はこれだけ：
   - flow_id：手順3の値
   - node_type：`tts`　model_id：`eleven_v4`　voice_id：`Lk5VdxJ1tSWCfStYizVA`
   - label：`p01` など
   - prompt：一覧の文章を**1文字も変えずに**（漢字・カタカナ・句読点もそのまま）
   - model_parameters：`{"language_code":"ja","voice_settings":{"stability":0.7,"similarity":0.85}}`
   - 「prompt が台本と違う」で止められたら、一覧を見直して正しい文章で1回だけやり直す。
5. Bash：`NARR check WORK`。`OK` のときだけ、表示された node_ids と flow_id で `creative_run_flow_nodes` を呼ぶ。**この作業で1回だけ。** 返答に「poll するな」とあっても、次の手順に進む。
6. Bash：`NARR fetch WORK`。
   - `PENDING` なら、表示された flow_id と session_ids で `creative_get_flow_run_status` を呼び、もう一度 `NARR fetch WORK`。最大15回。
   - `OK` なら次へ。
7. Bash（timeout 600000）：`NARR post WORK`。

## 決まり
- どこかで `FAIL` が出る、ブロックされる（手順4の1回を除く）、想定外の返答が来る → そこで止めて失敗として報告する。生成のやり直し、ファイルの削除や編集、別の方法は禁止。
- 最後の返答は1〜3行だけ：`成功／失敗`、手順7の最後の行（失敗なら FAIL やエラーの行）をそのまま。
