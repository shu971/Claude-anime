"""narration-runner 専用のフック。ElevenLabs の操作を記録し、決まりから外れた操作を止める。

pre : 生成前の検査（文章が台本と1文字でも違う、設定が違う、2回目の生成 → 止める）
post: ElevenLabs の返答を works/<作品>/takes/gen.json に記録する（URL を Haiku に書き写させない）
"""
import io
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
WORKS = os.path.join(ROOT, "works")
MODEL = "eleven_v4"
VOICE = "Lk5VdxJ1tSWCfStYizVA"
PARAMS = {"language_code": "ja", "voice_settings": {"stability": 0.7, "similarity": 0.85}}
ALLOWED = {"creative_create_flow", "creative_add_flow_node", "creative_run_flow_nodes", "creative_get_flow_run_status"}


def gen_path(work):
    return os.path.join(WORKS, work, "takes", "gen.json")


def load(work):
    with io.open(gen_path(work), encoding="utf-8") as f:
        return json.load(f)


def save(work, g):
    with io.open(gen_path(work), "w", encoding="utf-8") as f:
        json.dump(g, f, ensure_ascii=False, indent=1)


def find_work(flow_id):
    for w in sorted(os.listdir(WORKS)):
        if os.path.exists(gen_path(w)) and load(w).get("flow_id") == flow_id:
            return w
    return None


def deny(msg):
    sys.stderr.buffer.write(("ブロック: " + msg).encode("utf-8"))
    sys.exit(2)


def response_dict(resp):
    """MCP の返答（文字列／content の配列／dict）から JSON 本体を取り出す"""
    if isinstance(resp, str):
        try:
            return response_dict(json.loads(resp))
        except ValueError:
            return None
    if isinstance(resp, list):
        for x in resp:
            r = response_dict(x)
            if r:
                return r
        return None
    if isinstance(resp, dict):
        if "flow_id" in resp:
            return resp
        for k in ("structuredContent", "text", "content", "result"):
            if k in resp:
                r = response_dict(resp[k])
                if r:
                    return r
    return None


def pre(tool, inp):
    if tool not in ALLOWED:
        deny(f"{tool} は使えません")
    if tool == "creative_create_flow":
        m = re.match(r"^([A-Za-z0-9_\-]+) ナレーション$", inp.get("name", ""))
        if not m:
            deny("name は「<作品名> ナレーション」にする")
        if not os.path.exists(gen_path(m.group(1))):
            deny("先に narr.py start を実行する")
        if load(m.group(1)).get("flow_id"):
            deny("この作品のフローは作成済み")
        return
    work = find_work(inp.get("flow_id"))
    if not work:
        deny("flow_id が記録と違う")
    g = load(work)
    if tool == "creative_add_flow_node":
        label = inp.get("label")
        if label not in g["chunks"]:
            deny(f"label が違う: {label}")
        if label in g["nodes"]:
            deny(f"{label} は追加済み")
        if inp.get("prompt") != g["chunks"][label]:
            deny(f"{label} の prompt が台本と違う。表示された文章を1文字も変えずに渡す")
        if (inp.get("node_type"), inp.get("model_id"), inp.get("voice_id")) != ("tts", MODEL, VOICE):
            deny("node_type / model_id / voice_id が違う")
        if inp.get("model_parameters") != PARAMS:
            deny("model_parameters が違う")
    elif tool == "creative_run_flow_nodes":
        if g.get("run_requested"):
            deny("生成は1回だけ（二重課金になる）。失敗として報告する")
        if set(inp.get("node_ids", [])) != set(g["nodes"].values()) or set(g["nodes"]) != set(g["chunks"]):
            deny("全部のノードがそろっていない、または node_ids が違う")
        if set(inp) - {"flow_id", "node_ids"}:
            deny("flow_id と node_ids 以外は渡さない")
        g["run_requested"] = True
        save(work, g)


def post(tool, inp, resp):
    r = response_dict(resp)
    if not r:
        return
    if tool == "creative_create_flow":
        work = inp["name"].split(" ")[0]
        g = load(work)
        g["flow_id"], g["url"] = r["flow_id"], r.get("url", "").split("?")[0]
        save(work, g)
        return
    work = find_work(r["flow_id"])
    if not work:
        return
    g = load(work)
    if tool == "creative_add_flow_node":
        for n in r.get("created_nodes", []):
            g["nodes"][n["label"]] = n["id"]
    elif tool == "creative_run_flow_nodes":
        by_node = {v: k for k, v in g["nodes"].items()}
        for x in r.get("results", []):  # 各ノードの最初のセッション＝テイクA
            label = by_node.get(x.get("node_id"))
            if label and label not in g["takeA"]:
                ids = list((x.get("credit_costs") or {}).keys())
                g["takeA"][label] = {"session": x.get("session_id"), "gen": ids[0] if ids else None, "ok": bool(x.get("success"))}
        g["credits"] = sum(sum((x.get("credit_costs") or {}).values()) for x in r.get("results", []))
    elif tool == "creative_get_flow_run_status":
        for x in r.get("generations", []):
            g["gens"][x["id"]] = {k: x.get(k) for k in ("status", "prompt", "duration_secs", "content_url")}
    save(work, g)


def main():
    d = json.loads(sys.stdin.buffer.read().decode("utf-8"))
    tool = d.get("tool_name", "").replace("mcp__elevenlabs__", "")
    if sys.argv[1] == "pre":
        pre(tool, d.get("tool_input") or {})
    else:
        post(tool, d.get("tool_input") or {}, d.get("tool_response"))


try:
    main()
except SystemExit:
    raise
except Exception as e:  # 検査が壊れたときは通さず止める
    deny(f"フックのエラー {type(e).__name__}: {e}")
