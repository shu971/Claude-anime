"""ナレーション作成の決まった処理（ElevenLabs の操作以外）

  python narr.py start <作品>   # 台本を区切り、takes/gen.json を作る
  python narr.py check <作品>   # 生成（課金）の前に、フックの記録がそろっているか確かめる
  python narr.py fetch <作品>   # テイクAをダウンロード。未完成なら PENDING と出す
  python narr.py post  <作品>   # つなぐ→ジェットカット→1.0倍/1.1倍→文字起こし→検査
最後の行は必ず OK / PENDING / FAIL のどれかで始まる。長いログは takes/*.log に書く。
"""
import difflib
import io
import json
import os
import re
import subprocess
import sys
import time
import unicodedata
import urllib.request

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
TOOLS = os.path.join(ROOT, "tools")
sys.path.insert(0, TOOLS)
sys.dont_write_bytecode = True
import narration  # noqa: E402

ENV = dict(os.environ, PYTHONIOENCODING="utf-8")
MIN_RATIO = 0.72      # 文字起こしと台本の一致（読みがな表記の差があるので緩め）
CPS = (4.0, 10.5)     # 1秒あたりの文字数（早口・欠け・余計な読みを見つける）


def fail(msg):
    print("FAIL " + msg)
    sys.exit(1)


def run(cmd, log):
    with io.open(log, "a", encoding="utf-8") as f:
        f.write("$ " + " ".join(cmd) + "\n")
        r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", env=ENV)
        f.write(r.stdout + r.stderr + "\n")
    if r.returncode:
        fail(f"{os.path.basename(cmd[1] if cmd[0] == sys.executable else cmd[0])} が失敗。ログ: {log}")
    return r.stdout


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True, check=True).stdout)


def norm(s):
    s = unicodedata.normalize("NFKC", s).lower()
    s = "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)
    return re.sub(r"[^\w]|[ー_]", "", s)


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ("start", "check", "fetch", "post"):
        fail("使い方: narr.py start|check|fetch|post <作品>")
    cmd, work = sys.argv[1:]
    if not re.match(r"^[A-Za-z0-9_\-]+$", work):
        fail("作品名は半角英数字のフォルダ名だけ")
    W = os.path.join(ROOT, "works", work)
    src, takes = os.path.join(W, "tts_source.txt"), os.path.join(W, "takes")
    gp = os.path.join(takes, "gen.json")
    P = lambda n: os.path.join(W, n)
    if not os.path.exists(src):
        fail(f"台本がない: works/{work}/tts_source.txt")

    if cmd == "start":
        if os.path.exists(gp) or (os.path.isdir(takes) and any(f.endswith(".mp3") for f in os.listdir(takes))):
            fail(f"works/{work}/takes に生成済みの記録がある（二重課金を防ぐため止めた）")
        chunks = narration.split(narration.prep(io.open(src, encoding="utf-8-sig").read()))
        os.makedirs(takes, exist_ok=True)
        g = {"flow_id": None, "chunks": {f"p{i:02d}": c for i, c in enumerate(chunks, 1)}, "nodes": {}, "takeA": {}, "gens": {}}
        json.dump(g, io.open(gp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        for k, v in g["chunks"].items():
            print(f"{k}\t{v}")
        print(f"OK {len(chunks)} chunks")
        return

    if not os.path.exists(gp):
        fail("takes/gen.json がない。先に start")
    g = json.load(io.open(gp, encoding="utf-8"))
    labels = sorted(g["chunks"])

    if cmd == "check":
        if not g["flow_id"] or set(g["nodes"]) != set(labels) or g.get("run_requested"):
            fail("フックの記録がそろっていない（生成の前に止めた）")
        print("OK node_ids=" + json.dumps([g["nodes"][k] for k in labels]))
        return

    if cmd == "fetch":
        if set(g["takeA"]) != set(labels):
            fail("テイクAの記録がそろっていない（フックが動いていない、または生成の開始に失敗）")
        bad = [k for k in labels if not g["takeA"][k]["ok"] or not g["takeA"][k]["gen"]]
        if bad:
            fail("生成の開始に失敗: " + ",".join(bad))
        pend = []
        for k in labels:
            out = os.path.join(takes, f"{k}_A.mp3")
            if os.path.exists(out) and os.path.getsize(out) > 1000:
                continue
            x = g["gens"].get(g["takeA"][k]["gen"])
            if x and x["status"] == "failed":
                fail(f"{k} の生成が失敗")
            if not x or x["status"] != "completed" or not x.get("content_url"):
                pend.append(g["takeA"][k]["session"])
                continue
            if x["prompt"] != g["chunks"][k]:
                fail(f"{k} の文章が台本と違う")
            if not x["content_url"].startswith("https://elevenlabsusercontent.com/"):
                fail(f"{k} の URL が想定外")
            try:
                data = urllib.request.urlopen(x["content_url"], timeout=60).read()
            except Exception as e:
                fail(f"{k} のダウンロードに失敗 {e}")
            with open(out, "wb") as f:
                f.write(data)
        if pend:
            time.sleep(10)
            print("PENDING flow_id=" + g["flow_id"] + " session_ids=" + json.dumps(pend))
        else:
            print(f"OK {len(labels)} takes")
        return

    # post
    log = os.path.join(takes, "post.log")
    io.open(log, "w").close()
    files = [os.path.join(takes, f"{k}_A.mp3") for k in labels]
    miss = [os.path.basename(f) for f in files if not os.path.exists(f)]
    if miss:
        fail("音声がない: " + ",".join(miss))
    warn = []
    for k, f in zip(labels, files):
        c = len(re.sub(r"[、。！？!?]", "", g["chunks"][k])) / dur(f)
        if not CPS[0] <= c <= CPS[1]:
            warn.append(f"{k} の速さが {c:.1f} 文字/秒")
    py = sys.executable
    run([py, os.path.join(TOOLS, "narration.py"), "join", P("narration_A.mp3"), *files], log)
    run(["ffmpeg", "-v", "error", "-y", "-i", P("narration_A.mp3"), "-ar", "48000", "-ac", "1", P("narration_A.wav")], log)
    o = run([py, os.path.join(TOOLS, "jetcut.py"), P("narration_A.wav"), P("narration_A_cut.wav")], log)
    m = re.search(r"loudest removed frame dB (-?[\d.]+)", o)
    if not m or float(m.group(1)) >= -50:
        fail("ジェットカットが声の部分を切った可能性")
    run(["ffmpeg", "-v", "error", "-y", "-i", P("narration_A_cut.wav"), "-b:a", "192k", P("narration_A_cut_1.0x.mp3")], log)
    run(["ffmpeg", "-v", "error", "-y", "-i", P("narration_A_cut.wav"), "-filter:a", "atempo=1.1", "-b:a", "192k", P("narration_A_cut_1.1x.mp3")], log)
    run(["ffmpeg", "-v", "error", "-y", "-i", P("narration_A_cut_1.1x.mp3"), "-ar", "48000", "-ac", "1", P("narration_1.1x.wav")], log)
    d10, d11 = dur(P("narration_A_cut_1.0x.mp3")), dur(P("narration_A_cut_1.1x.mp3"))
    if abs(d10 / 1.1 - d11) > 0.3:
        fail(f"1.1倍の長さがおかしい {d10:.1f} → {d11:.1f}")
    run([py, os.path.join(TOOLS, "words.py"), P("narration_1.1x.wav"), P("words_11.json")], log)
    heard = norm("".join(w["w"] for w in json.load(io.open(P("words_11.json"), encoding="utf-8"))))
    want = norm("".join(g["chunks"][k] for k in labels))
    sm = difflib.SequenceMatcher(None, want, heard, autojunk=False)
    gaps = [(want[a:b], heard[c:d]) for op, a, b, c, d in sm.get_opcodes() if op != "equal"]
    with io.open(os.path.join(takes, "diff.txt"), "w", encoding="utf-8") as f:
        f.write(f"ratio {sm.ratio():.3f}\n" + "\n".join(f"台本「{a}」→ 聞こえた「{b}」" for a, b in gaps))
    if sm.ratio() < MIN_RATIO:
        fail(f"文字起こしが台本と合わない（一致 {sm.ratio():.2f}）。works/{work}/takes/diff.txt")
    long = [a for a, b in gaps if len(a) >= 12 and len(b) < len(a) * 0.34]
    if long:
        fail(f"読み飛ばしの疑い「{long[0][:20]}」。works/{work}/takes/diff.txt")
    print(f"OK 1.0x {d10:.1f}s / 1.1x {d11:.1f}s / 一致 {sm.ratio():.2f} / works/{work}/narration_A_cut_1.0x.mp3 と 1.1x.mp3、words_11.json"
          + (" / 注意: " + "、".join(warn) if warn else ""))


main()
