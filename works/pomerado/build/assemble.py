# 部品の見本：templates/3d/scene.js の共通部分 ＋ templates/parts/*.js ＋ part_demo.js → scene.js
# 新しい回では、このファイルを works/<作品>/build/ にコピーし、part_demo.js を part_stage.js に置き換えて使う。
# 雛形 scene.js は行番号ではなく、目印のコメントで切り出す（雛形を少し直しても壊れにくい）。
import io
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
T = io.open(os.path.join(ROOT, "templates/3d/scene.js"), encoding="utf-8").read()
PARTS = os.path.join(ROOT, "templates/parts")
STAGE = sys.argv[1] if len(sys.argv) > 1 else "part_stage.js"


def cut(a, b):
    """雛形から、目印 a の行から目印 b の直前までを切り出す"""
    i = T.index(a)
    i = T.rindex("\n", 0, i) + 1
    j = T.index(b, i)
    j = T.rindex("\n", 0, j) + 1
    return T[i:j]


def P(n):
    return io.open(os.path.join(PARTS, n) if os.path.exists(os.path.join(PARTS, n)) else os.path.join(HERE, n), encoding="utf-8").read().rstrip("\n")


head = cut("import * as THREE", "// ---------- sections ----------")
SEC = "const SEC = { full: 999 };"
pre = cut("// ---------- renderer ----------", "function buildWorld() {").replace("new THREE.PerspectiveCamera(40, 1, 0.05, 60)", "new THREE.PerspectiveCamera(40, 1, 0.05, 400)")
world = cut("function buildWorld() {", "// cyber space: glowing grid floor").replace("  buildCyber();\n", "  buildLocations();\n")
shaft = cut("function buildShaft(", "function buildDust() {")
dust = "function buildDust() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3), 3)); dust = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.01 })); dust.visible = false; scene.add(dust); dustBase = []; }"
mascots = cut("// ---------- mascots:", "// ---------- your monitor content ----------")
people = cut("// ---------- people ----------", "// ---------- cast ----------")
post = cut("// ---------- post ----------", "// ================= 2D overlay =================")
boot = cut("// ---------- boot ----------", "window.ready.then(() => {").replace(
    "buildTextures(); buildWorld(); buildCast(); buildPost();",
    "buildTextures(); buildWorld(); await loadModels(); buildCast(); buildPost(); window.CUES = (typeof CUES === 'undefined' ? [] : CUES).sort((a, b) => a.t - b.t);").replace(
    "['700 40px", """['500 40px "Noto Sans JP"', '700 40px""")
parts = [head, SEC, pre, world, shaft, dust, mascots, people, post, P("stage_lib.js"), P("ai_kun.js"), P("props.js"), P("sets.js"), P("motion.js"), P(STAGE), boot]
src = "\n\n".join(parts) + "\n"
# vertical 1080x1920 (top quarter kept free for the user's fixed telop)
for x, y in [("const W = 1080, H = 1080;", "const W = 1080, H = 1920;"), ("new THREE.PerspectiveCamera(40, 1, 0.05, 400)", "new THREE.PerspectiveCamera(40, W / H, 0.05, 400)"), ("y0 = 978 - (n - 1) * lh / 2", "y0 = SUB_Y - (n - 1) * lh / 2")]:
    assert x in src, x
    src = src.replace(x, y)
io.open(os.path.join(HERE, "scene.js"), "w", encoding="utf-8", newline="\n").write(src)
print("scene.js", len(src), "chars")
