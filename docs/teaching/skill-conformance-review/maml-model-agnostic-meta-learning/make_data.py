"""Turns the saved results of the sine runs into the data modules of the page.
usage: python -B make_data.py [results.json] [folder with the final runs]   (from the repository root)"""
import json, sys, numpy as np
P = "public/learn-code/maml/"
r = json.load(open(sys.argv[1] if len(sys.argv) > 1 else P + "results.json"))
runs = sys.argv[2] if len(sys.argv) > 2 else P + "runs"
s = json.load(open(P + "settings.json"))
STEPS = [0, 1, 5, 10, 100, 1000]
lines = {K: {a: np.round(np.array([r["table"][f"{a},{K},{t}"]["mean"] for t in STEPS]).T, 4).tolist() for a in ("maml", "joint")} for K in (5, 10)}
levels = {K: {"smooth": round(r["table"][f"smooth,{K}"]["mean"][0], 4), "curves": round(float(np.mean(r["table"][f"curves1000,{K}"]["mean"])), 4)} for K in (5, 10)}
push = {a: np.round(r["movement"][a]["push"], 5).tolist() for a in ("scratch", "joint", "maml")}
js = lambda o: json.dumps(o, separators=(",", ":"))
open("src/learn/data/maml-results.js", "w", encoding="utf-8", newline="\n").write(
    f"/* Written by make_data.py from the saved results of public/learn-code/maml. */\n"
    f"/* Error of every run after 0, 1, 5, 10, 100 and 1000 steps, by number of points. */\nexport const LINES = {js(lines)};\n"
    f"/* Error of the rivals that take no steps. */\nexport const LEVELS = {js(levels)};\n"
    f"/* Change of the whole curve after one step that asks for more at x = 2. */\nexport const PUSH = {js(push)};\n")
nets = {}
for a in ("maml", "joint"):
    i = r["movement"][a]["middle"]
    g = i // 5 * 5
    with np.load(f"{runs}/sine_{a}_{s['trained'][a]['outer']}_{g}-{g + 4}.npz") as f:
        W1, b1, W2, b2, W3, b3 = (np.round(f[k][i - g, 0].astype(float), 5) for k in f.files)
    nets[a] = {"W1": W1.tolist(), "b1": b1[0].tolist(), "W2": W2.tolist(), "b2": b2[0].tolist(), "W3": W3.tolist(), "b3": b3[0].tolist()}
open("src/learn/data/maml-weights.js", "w", encoding="utf-8", newline="\n").write(
    f"/* Written by make_data.py: weights of one run each, the sixth best of ten with 5 points and 10 steps. */\n"
    f"export const JOINT_STEP = {s['trained']['joint']['alpha']['5']['10']};\nexport const NETS = {js(nets)};\n")
print({a: r["movement"][a]["middle"] for a in nets}, s["trained"]["joint"]["alpha"]["5"]["10"])
