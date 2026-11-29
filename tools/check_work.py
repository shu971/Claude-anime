"""字幕と効果音の決まりを機械で調べる（直さない）。

使い方: python tools/check_work.py <作品>
字幕  : part_stage.js の SUBS（[開始秒, [行, 行]]）。1行17文字・最大2行・行頭の句読点や助詞・時刻の順番
        助詞は「言葉の一部」のこともあるので「確認」として出す（NG は確実な違反だけ）
効果音: part_stage.js の cue(...) 一覧と mix.py の SFX。0秒の音、2602、1492、同じ好み音の連発（6秒以内）
"""
import io
import json
import os
import re
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
if len(sys.argv) != 2:
    print(__doc__)
    sys.exit(1)
work = sys.argv[1]
B = os.path.join(ROOT, "works", work, "build")
src = io.open(os.path.join(B, "part_stage.js"), encoding="utf-8").read()
ng, chk = [], []

# ---- 字幕 ----
m = re.search(r"const SUBS = (\[.*?\n\]);", src, re.S)
if not m:
    sys.exit("FAIL SUBS が見つからない")
T = re.search(r"const T_ = (\{.*?\});", src, re.S)
js = f"const T_ = {T.group(1) if T else '{}'}; const SUBS = {m.group(1)}; process.stdout.write(JSON.stringify(SUBS));"
r = subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8")
if r.returncode:
    sys.exit("FAIL SUBS を読めない: " + r.stderr.strip().splitlines()[-1])
subs = json.loads(r.stdout)
prev = -1
for t, lines in subs:
    lines = lines or []
    if t <= prev:
        ng.append(f"字幕 {t}s: 時刻が前より早い")
    prev = t
    if len(lines) > 2:
        ng.append(f"字幕 {t}s: {len(lines)}行")
    for l in lines:
        s = l.replace("*", "")
        w = sum(0.5 if ord(c) < 128 else 1 for c in s)  # half-width letters take half the space
        if w > 17:
            ng.append(f"字幕 {t}s: {len(s)}文字「{s}」")
        elif len(s) > 17:
            chk.append(f"字幕 {t}s: 半角込みで{len(s)}文字「{s}」（横幅は全角{w:g}文字分）")
        if re.match(r"[、。，．！？!?」』）)]", s):
            ng.append(f"字幕 {t}s: 行頭が記号「{s}」")
        elif re.match(r"(が|を|に|は|へ|も|の|と|で)(?![ぁ-ん])", s):
            chk.append(f"字幕 {t}s: 行頭が助詞？「{s}」")

# ---- 効果音 ----
sfx = dict(re.findall(r'"(\w+)":\s*\("(\d+)"', io.open(os.path.join(B, "mix.py"), encoding="utf-8").read()))
cp = os.path.join(B, "cues.json")
cues = []
if not os.path.exists(cp) or os.path.getmtime(cp) < os.path.getmtime(os.path.join(B, "part_stage.js")):
    chk.append("cues.json が古い（または無い）。先に tools/stills.py を実行する")
if os.path.exists(cp):
    cues = json.load(io.open(cp, encoding="utf-8"))
last, count = {}, {}
for c in sorted(cues, key=lambda c: c["t"]):
    sid = sfx.get(c["id"])
    if not sid:
        ng.append(f"音 {c['t']}s: mix.py に無い {c['id']}")
        continue
    if c["t"] < 0.2:
        ng.append(f"音 {c['t']}s: 冒頭に音がある")
    if sid == "2602":
        ng.append(f"音 {c['t']}s: 使わない 2602")
    if sid == "1492":
        chk.append(f"音 {c['t']}s: 1492（長いので基本は使わない）")
    if sid in ("2573", "1109", "914"):
        count[sid] = count.get(sid, 0) + 1
        if sid in last and c["t"] - last[sid] < 6:
            ng.append(f"音 {c['t']}s: {sid} が {c['t'] - last[sid]:.1f}秒前にも鳴っている")
        last[sid] = c["t"]

for x in ng:
    print("NG  ", x)
for x in chk:
    print("確認", x)
print(f"{'NG' if ng else 'OK'} 字幕{len(subs)}件、音{len(cues)}件、違反{len(ng)}件、確認{len(chk)}件 / 2573・1109・914: "
      + (", ".join(f"{k}×{v}" for k, v in count.items()) or "なし"))
sys.exit(1 if ng else 0)
