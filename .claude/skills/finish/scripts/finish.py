"""作品の仕上げをまとめて行う。

  python finish.py <作品> [出力先=out] [--resume]
--resume：本番書き出しが済んでいれば飛ばす（時間切れのとき用）
最後の行は OK か FAIL で始まる。長いログは works/<作品>/build/finish.log。
"""
import io
import json
import os
import re
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
ENV = dict(os.environ, PYTHONIOENCODING="utf-8")
args = [a for a in sys.argv[1:] if a != "--resume"]
resume = "--resume" in sys.argv


def fail(msg):
    print("FAIL " + msg)
    sys.exit(1)


if not args or not all(re.match(r"^[A-Za-z0-9_\-]+$", a) for a in args) or len(args) > 2:
    fail("使い方: finish.py <作品> [出力先] [--resume]")
work, outname = args[0], (args[1] if len(args) > 1 else "out")
W = os.path.join(ROOT, "works", work)
B = os.path.join(W, "build")
OUT = os.path.join(W, outname)
LOG = os.path.join(B, "finish.log")
if outname in ("build", "takes"):
    fail("出力先に使えない名前")
for n in ("assemble.py", "render.mjs", "mix.py", "timeline.js", "voice.wav", "part_stage.js"):
    if not os.path.exists(os.path.join(B, n)):
        fail(f"works/{work}/build/{n} がない")
if f"works/{work}/build/" not in io.open(os.path.join(B, "render.mjs"), encoding="utf-8").read():
    fail("render.mjs が別の作品を指している")
if not resume:
    io.open(LOG, "w").close()


def run(cmd, cwd=B):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace", env=ENV)
    with io.open(LOG, "a", encoding="utf-8") as f:
        f.write("$ " + " ".join(cmd) + "\n" + r.stdout + r.stderr + "\n")
    if r.returncode:
        fail(f"{os.path.basename(cmd[1] if len(cmd) > 1 else cmd[0])} が失敗。ログ: works/{work}/build/finish.log")
    return r.stdout + r.stderr


def probe(p, entries, stream=None):
    return subprocess.run(["ffprobe", "-v", "error"] + (["-select_streams", stream] if stream else []) +
                          ["-show_entries", entries, "-of", "csv=p=0", p], capture_output=True, text=True, check=True).stdout.strip().strip(",")


tl = io.open(os.path.join(B, "timeline.js"), encoding="utf-8").read()
fps, D = (float(re.search(rf"{k}\s*=\s*([\d.]+)", tl).group(1)) for k in ("FPS", "DURATION"))
voice = float(probe(os.path.join(B, "voice.wav"), "format=duration"))
if abs(voice - D) > 0.15:
    fail(f"timeline.js の長さ {D}s と voice.wav {voice:.2f}s が合わない")
py = sys.executable
silent = os.path.join(B, "out", f"{work}_silent.mp4")
stamp = os.path.join(B, "out", ".rendered")
fresh = lambda: os.path.exists(stamp) and os.path.getmtime(stamp) > max(
    os.path.getmtime(os.path.join(B, n)) for n in ("part_stage.js", "assemble.py", "render.mjs", "timeline.js", "index.html"))

if not (resume and fresh()):
    if os.path.exists(stamp):
        os.remove(stamp)
    run([py, "assemble.py"])
    o = run(["node", "render.mjs", "video", "hq"])
    if "[pageerror]" in o or "video done" not in o:
        fail(f"書き出しでエラー。ログ: works/{work}/build/finish.log")
    io.open(stamp, "w").close()
n = int(probe(silent, "stream=nb_frames", "v:0"))
if abs(n - round(D * fps)) > 1:
    fail(f"コマ数が {n}、予定は {round(D * fps)}")

run([py, "mix.py"])
os.makedirs(OUT, exist_ok=True)
full, send = os.path.join(OUT, f"{work}.mp4"), os.path.join(OUT, f"{work}_send.mp4")
run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", os.path.join(B, "audio", "mix.wav"), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", full])
run(["ffmpeg", "-v", "error", "-y", "-i", full, "-c:v", "libx264", "-b:v", "2000k", "-maxrate", "2800k", "-bufsize", "5600k",
     "-preset", "medium", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", send])
for p in (full, send):
    d = float(probe(p, "format=duration"))
    if abs(d - D) > 0.2:
        fail(f"{os.path.basename(p)} の長さが {d:.2f}s、予定は {D}s")
    if "audio" not in probe(p, "stream=codec_type"):
        fail(f"{os.path.basename(p)} に音声がない")
o = run(["ffmpeg", "-hide_banner", "-i", os.path.join(B, "audio", "mix.wav"), "-af", "volumedetect", "-f", "null", "-"])
peak = float(re.search(r"max_volume: (-?[\d.]+) dB", o).group(1))
if abs(peak + 3) > 0.5:
    fail(f"最大音量が {peak} dB（予定 -3 dB）")

o = run([py, os.path.join(ROOT, "tools", "popscan.py"), full])
io.open(os.path.join(OUT, "popscan.txt"), "w", encoding="utf-8").write(o)
pops = len(re.findall(r"^frame ", o, re.M))
run([py, os.path.join(ROOT, "tools", "sheet.py"), "contact", full, "1", "10"])
mb = os.path.getsize(send) / 1e6
print(f"OK works/{work}/{outname}/{work}_send.mp4（{D}s、{n}コマ、{mb:.0f}MB、最大音量{peak}dB）飛び候補{pops}件→popscan.txt、コンタクトシート→works/{work}/{outname}/sheets/")
