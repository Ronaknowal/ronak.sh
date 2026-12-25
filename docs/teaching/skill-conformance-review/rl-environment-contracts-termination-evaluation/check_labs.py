"""python -B check_labs.py lab.json : every lab value against the lesson's own programs (lab.json from lab_values.mjs)."""
import json, os, sys
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/rl-contracts")); sys.path.insert(0, ".")
import dock, report
d = json.load(open(sys.argv[1])); worst = {}
def see(name, a, b): worst[name] = max(worst.get(name, 0), float(np.abs(np.asarray(a, float) - np.asarray(b, float)).max()))
for l, f, g, Q in d["limit"]: see("limit lab", dock.exact_values(l, f, g), Q)
for l, c in d["share"]: see("share", dock.cut_share(l), c)
for v, end, cut, right, wrong in d["target"]: see("target lab", [dock.td_target(3, end, v), dock.td_target(3, end or cut, v)], [right, wrong])
V = dock.plan_with_clock(30); V = V[0] if isinstance(V, tuple) else V
see("clock table", np.asarray(V)[:31, :5], d["V"])
for L, a, b in d["plan"]:
    got = []
    for plan in ("load", "board"):
        total = 0
        for s in range(5):
            env = dock.TimeLimit(dock.Dock(), L); env.reset(seed=0); env.env.plank = s; at, over = s, False
            while not over:
                at, r, t, u, _ = env.step(2 if at < 4 or plan == "board" else 1); total += r; over = t or u
        got.append(total / 5)
    see("test length", got, [a, b])
for x, i, p in d["iqm"]: see("iqm", [report.iqm(np.array(x, float)), np.percentile(x, 2.5)], [i, p])
print(len(d["limit"]), "limit settings; largest differences", {k: f"{v:.1e}" for k, v in worst.items()})
saved = json.load(open("scores.json"))["final"]; a, b = (np.array(saved[f"CartPole 50 {k} 0 30000"]["scores"]) for k in ("keeps", "stops")); rng = np.random.default_rng(5)
for n, false, found, miss in d["study"]:
    print("runs", n, "| page, 2000 studies: false alarms %.1f, found %.1f, missed gap %.1f" % (false, found, miss), "| report.py: covers IQM, false, found", [float(v) for v in report.coverage(a, b, n, rng, 2000, 400)])
