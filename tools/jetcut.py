"""Cut only silence. Removed audio is always strictly inside a measured silent gap."""
import sys
import numpy as np
import librosa
import soundfile as sf

src, out = sys.argv[1], sys.argv[2]
THR_DB = -50.0
MIN_GAP = 0.15   # shorter gaps (e.g. small-tsu closures) are left alone
TAIL = 0.06      # kept after the previous speech
HEAD = 0.04      # kept before the next speech
FADE = 0.003

y, sr = sf.read(src, always_2d=False)
if y.ndim > 1:
    y = y.mean(axis=1)
hop = int(sr * 0.002)
win = int(sr * 0.006)
rms = librosa.feature.rms(y=y, frame_length=win, hop_length=hop, center=True)[0]
db = 20 * np.log10(rms + 1e-9)
silent = db < THR_DB

gaps = []
i = 0
while i < len(silent):
    if silent[i]:
        j = i
        while j < len(silent) and silent[j]:
            j += 1
        gaps.append((i * hop, min(j * hop, len(y))))
        i = j
    else:
        i += 1

removed = []
for a, b in gaps:
    if a == 0 or b >= len(y) or (b - a) / sr < MIN_GAP:
        continue
    ra, rb = a + int(TAIL * sr), b - int(HEAD * sr)
    if rb > ra:
        removed.append((ra, rb))

parts = []
pos = 0
nf = int(FADE * sr)
env = np.linspace(0, 1, nf)
for ra, rb in removed:
    p = y[pos:ra].copy()
    p[-nf:] *= env[::-1]
    if pos > 0:
        p[:nf] *= env
    parts.append(p)
    pos = rb
last = y[pos:].copy()
if pos > 0:
    last[:nf] *= env
parts.append(last)
res = np.concatenate(parts)
sf.write(out, res, sr, subtype="PCM_16")

# verification: every removed region must be below the threshold
worst = -200.0
for ra, rb in removed:
    fa, fb = ra // hop, rb // hop + 1
    worst = max(worst, float(db[fa:fb].max()))
print("cuts", len(removed), "removed", round(sum(b - a for a, b in removed) / sr, 2), "s")
print("before", round(len(y) / sr, 2), "after", round(len(res) / sr, 2))
print("loudest removed frame dB", round(worst, 1), "(threshold", THR_DB, ")")
