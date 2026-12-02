"""組み立て → 指定した時刻の静止画 → タイル1枚

使い方: python tools/stills.py <作品> 1.2 5.6 10 ... [--mode hq]
出力  : works/<作品>/build/tiles.jpg（5列。左上に時刻）。長いログは build/stills.log
"""
import io
import os
import subprocess
import sys

from PIL import Image, ImageDraw

sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
a = sys.argv[1:]
mode = "hq"
if "--mode" in a:
    i = a.index("--mode")
    mode = a[i + 1]
    del a[i:i + 2]
if len(a) < 2:
    print(__doc__)
    sys.exit(1)
work, times = a[0], a[1:]
B = os.path.join(ROOT, "works", work, "build")
env = dict(os.environ, PYTHONIOENCODING="utf-8")
if f"works/{work}/build/" not in io.open(os.path.join(B, "render.mjs"), encoding="utf-8").read():
    sys.exit("FAIL render.mjs が別の作品を指している")
log, errs = "", []
for cmd in ([sys.executable, "assemble.py"], ["node", "render.mjs", "stills", mode, *times]):
    r = subprocess.run(cmd, cwd=B, capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
    log += r.stdout + r.stderr
    errs += [l for l in (r.stdout + r.stderr).splitlines() if "[pageerror]" in l]
    if r.returncode:
        errs.append(f"{cmd[1]} exit {r.returncode}")
        break
io.open(os.path.join(B, "stills.log"), "w", encoding="utf-8").write(log)
if errs:
    print("\n".join(errs[:5]))
    sys.exit(f"FAIL works/{work}/build/stills.log")
S, C = 432, 5
w0, h0 = Image.open(os.path.join(B, "stills", f"{mode}_t{times[0]}.jpg")).size
SH = round(S * h0 / w0)  # 縦型にも対応
im = Image.new("RGB", (C * S, (len(times) + C - 1) // C * SH), "black")
for i, t in enumerate(times):
    p = Image.open(os.path.join(B, "stills", f"{mode}_t{t}.jpg")).resize((S, SH))
    ImageDraw.Draw(p).text((8, 8), t, fill="yellow")
    im.paste(p, ((i % C) * S, (i // C) * SH))
out = os.path.join(B, "tiles.jpg")
im.save(out, quality=88)
print(f"OK works/{work}/build/tiles.jpg（{len(times)}枚）")
