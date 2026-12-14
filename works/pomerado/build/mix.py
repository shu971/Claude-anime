"""ナレーション＋効果音 → audio/mix.wav（効果音だけの audio/bed.wav も出す）。BGM なし。

- cues.json（render.mjs が scene.js の CUES から書き出す）の時刻に、効果音を「ピーク位置ぶん早く」置く。
- BGM なしなので、全体の最大音量を -3 dBFS 前後に合わせる（CLAUDE.md「5. 音」）。
"""
import json
import os
import subprocess
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

import librosa
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(HERE, *a)
SR = 48000

# cue id -> (Mixkit file id, gain, skip seconds, max length seconds)
SFX = {
    "pop": ("2354", 0.5, 0, None), "bleep": ("2521", 0.5, 0, None), "click": ("900", 0.6, 0, None), "type": ("2531", 0.45, 0.4, 0.6),
    "swA": ("3005", 0.5, 0, None), "swB": ("2618", 0.5, 0, None), "swC": ("913", 0.5, 0, None), "swD": ("3114", 0.5, 0.05, 0.6),
    "jump": ("3124", 0.6, 0, None), "appear": ("3124", 0.5, 0, None), "thud": ("2182", 0.6, 0, None), "buzz": ("2594", 0.4, 0, 0.6),
    "reject": ("896", 0.4, 0, 1.2), "sparkle": ("2350", 0.35, 0, 1.5), "data": ("903", 0.4, 0, 0.8), "select": ("2573", 0.45, 0, 0.6),
    "confirm": ("914", 0.5, 0, None), "connect": ("1109", 0.45, 0, 1.2), "down": ("2594", 0.3, 0, 0.6),
}

peaks = {os.path.splitext(os.path.basename(p["file"]))[0]: p["peak"] for p in json.load(open(P("assets/sfx/peaks.json"), encoding="utf-8"))}
cues = json.load(open(P("cues.json"), encoding="utf-8"))
voice, _ = librosa.load(P("voice.wav"), sr=SR, mono=True)
N = len(voice)
bed = np.zeros(N, dtype=np.float32)
cache = {}
for c in cues:
    sid, gain, skip, maxlen = SFX[c["id"]]
    key = (sid, skip, maxlen)
    if key not in cache:
        x, _ = librosa.load(P(f"assets/sfx/{sid}.mp3"), sr=SR, mono=True)
        x = x[int(skip * SR):]
        if maxlen:
            x = x[:int(maxlen * SR)].copy(); f = min(len(x), int(0.08 * SR)); x[-f:] *= np.linspace(1, 0, f)
        cache[key] = x
    x = cache[key] * gain * c["vol"]
    pk = max(0.0, peaks.get(sid, 0.0) - skip)
    if maxlen and pk > maxlen: pk = 0.0
    s = int(round(max(0.0, c["t"] - pk) * SR)); e = min(N, s + len(x))
    if s < N: bed[s:e] += x[: e - s]

os.makedirs(P("audio"), exist_ok=True)
mix = voice + bed
peak = np.abs(mix).max()
g = 10 ** (-3 / 20) / peak
sf.write(P("audio/mix.wav"), np.stack([mix * g] * 2, 1), SR)
sf.write(P("audio/bed.wav"), np.stack([bed * g] * 2, 1), SR)
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", P("audio/mix.wav"), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
I = [l.strip() for l in r.stderr.splitlines() if l.strip().startswith("I:")][-1]
print(f"cues {len(cues)}  gain {20 * np.log10(g):+.1f}dB  peak -3.0 dBFS  {I}  {N / SR:.2f}s")
