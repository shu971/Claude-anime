"""字幕の時刻を、文字起こしの中のキーワードの位置から自動で付ける

使い方:
  python tools/subs_from_keys.py words.json keys.json subs.json
- keys.json: [["キー", ["1行目", "2行目"]], ...]  （キーは文字起こしの表記で書く。例：「グーグル」と認識されていればそのまま）
- 上から順に、前のキーより後ろで最初に出てくる位置を探す。見つからなければ止まる
- subs.json: [[開始秒, "キー", ["1行目", "2行目"]], ...]  → シーンの SUBS にそのまま使える（*で囲んだ語は黄色）
"""
import json
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
words = json.load(open(sys.argv[1], encoding="utf-8"))
keys = json.load(open(sys.argv[2], encoding="utf-8"))
text, tmap = "", []
for w in words:
    for ch in w["w"]:
        text += ch
        tmap.append(w["s"])
out, pos = [], 0
for key, lines in keys:
    i = text.find(key, pos)
    if i < 0:
        sys.exit(f"not found: {key} (after char {pos})")
    out.append([round(tmap[i], 2), key, lines])
    pos = i + len(key)
json.dump(out, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
for t, k, _ in out:
    print(f"{t:7.2f} {k}")
