"""python -B make_results.py <folder with runs/ and out/>
Collects the runs into results.json, copies the printed outputs, and writes src/learn/data/marl-results.js."""
import glob, json, os, subprocess, sys
import numpy as np
work = os.path.abspath(sys.argv[1])
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
PUB = os.path.join(ROOT, "public/learn-code/marl")
runs = lambda pattern: [r for f in sorted(glob.glob(os.path.join(work, "runs", pattern))) for r in json.load(open(f, encoding="utf8"))]
final, tuning = runs("*_1000.json") + runs("*_2000.json"), runs("*_100.json")
assert len(final) == 160 and len(tuning) == 64, (len(final), len(tuning))
cross = {a: json.load(open(os.path.join(work, "runs", f"cross_{a}.json"))) for a in ("00", "01", "10", "11")}
json.dump({"tuning": tuning, "final": final, "cross": cross}, open(os.path.join(PUB, "results.json"), "w", newline="\n"), separators=(",", ":"))
env = {**os.environ, "PYTHONIOENCODING": "utf-8"}
text = subprocess.run([sys.executable, "-B", "summary.py"], cwd=PUB, env=env, capture_output=True, check=True).stdout.decode().replace("\r", "")
open(os.path.join(work, "out/summary.txt"), "w", encoding="utf8", newline="\n").write(text)
names = {"games": "games", "dark": "dark_change", "factorise": "factorise", "credit": "credit", "leaving": "leaving", "penalty": "penalty_game", "cross": "cross_play", "strike": "strike_the_set", "summary": "summary"}
outputs = {}
for key, n in names.items():
    outputs[key] = open(os.path.join(work, f"out/{n}.txt"), encoding="utf8").read().replace("\r", "").rstrip("\n")
    open(os.path.join(PUB, n + ".stdout.txt"), "w", encoding="utf8", newline="\n").write(outputs[key] + "\n")
sys.path.insert(0, PUB); sys.dont_write_bytecode = True
import summary as s
rows, effects, returns = [], [], {}
batches = [("first", [r for r in final if r["seed"] < 2000]), ("second", [r for r in final if r["seed"] >= 2000]), ("both", final)]
fix = lambda v: f"{v:.2f}".replace("-", "\u2212")
rng, found = np.random.default_rng(0), {}                      # the same draws, in the same order, as summary.py
for name, records in batches:
    last = s.by_arm(records, lambda r: r["evaluation_return"][-1])
    draw, centre = s.draw_runs(last, rng), {a: s.middle_half(last[a]) for a in s.ARMS}
    found[name] = (last, draw, centre)
    low = {k: s.interval(v) for k, v in s.main_effects(draw).items()}
    effects.append([{"first": "first batch, 80 runs", "second": "second batch, 80 runs", "both": "all 160 runs"}[name]] + [f"{fix(v)} ({fix(low[k][0])} to {fix(low[k][1])})" for k, v in s.main_effects(centre).items()])
last, draw, centre = found["both"]
cleared, step = s.by_arm(final, lambda r: r["nights_cleared"][-1]), s.by_arm(final, lambda r: r["step_size"])
for a in s.ARMS:
    low, high = s.interval(draw[a])
    rows.append([s.NAMES[a], f"{step[a][0]:g}", fix(found["first"][2][a]), fix(found["second"][2][a]), f"{centre[a]:.2f} ({low:.2f} to {high:.2f})", f"{last[a].min():.2f} to {last[a].max():.2f}", f"{int((cleared[a] >= 1800).sum())} of {len(cleared[a])}"])
    returns[a] = [[round(float(v), 4) for v in found[b][0][a]] for b in ("first", "second")]
js = lambda v: json.dumps(v, ensure_ascii=False)
open(os.path.join(ROOT, "src/learn/data/marl-results.js"), "w", encoding="utf8", newline="\n").write(
    "/* Written by make_results.py from the runs in public/learn-code/marl/results.json and the printed outputs. */\n"
    "export const HAND_RULE = 3.507;\n"
    f"export const armOrder = {js(s.ARMS)};\nexport const armNames = {js(s.NAMES)};\nexport const finalReturns = {js(returns)};\n"
    f"export const armRows = {js(rows)};\nexport const effectRows = {js(effects)};\nexport const crossTables = {js(cross)};\nexport const outputs = {js(outputs)};\n")
print(text)
for r in rows + effects: print(r)
print("nights cleared, all 160:", min(v.min() for v in cleared.values()), "to", max(v.max() for v in cleared.values()))
