---
name: finish
description: 作品の仕上げ（本番書き出し→ミックス→合成→送信用の圧縮→飛び検出→コンタクトシート→検査）をまとめて行う。静止画の確認とユーザーの承認が済んだあとに使う。引数は作品のフォルダ名。
argument-hint: <作品のフォルダ名> [出力先フォルダ名]
context: fork
agent: light-runner
model: haiku
---

1. Bash（timeout 600000）で、次を1回だけ実行する。6〜10分かかる。途中で止めない。

```
python "${CLAUDE_SKILL_DIR}/scripts/finish.py" $ARGUMENTS
```

2. 時間切れで止まったときだけ、同じコマンドに `--resume` を付けて1回だけ実行する。
3. 最後の行（`OK` か `FAIL` で始まる）をそのまま返す。1〜3行。

- `FAIL` のときは直そうとせず、その行を失敗として報告する。
- 動画や画像の良し悪しは判断しない。ファイルの編集や削除はしない。
