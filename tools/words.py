"""文字起こし（単語ごとの時刻つき）

使い方:
  python tools/words.py 入力.wav 出力.json
- faster-whisper medium（int8、CPU）。出力は [{"w": 文字, "s": 開始秒, "e": 終了秒}, ...]
- 画面にも 14 文字ずつ時刻つきで表示する
- 長い区間がまとめて1語になってしまう（間が飛ぶ）ことがある。そのときはその区間だけ切り出して文字起こしし直す
"""
import json
import sys
from faster_whisper import WhisperModel

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
src, dst = sys.argv[1], sys.argv[2]
model = WhisperModel("medium", device="cpu", compute_type="int8")
segments, _ = model.transcribe(src, language="ja", word_timestamps=True, vad_filter=False, beam_size=5,
                               condition_on_previous_text=False)
words = []
for s in segments:
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
json.dump(words, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
line, t0 = "", None
for w in words:
    if t0 is None:
        t0 = w["s"]
    line += w["w"]
    if len(line) >= 14:
        print(f"{t0:7.2f} {line}")
        line, t0 = "", None
if line:
    print(f"{t0:7.2f} {line}")
