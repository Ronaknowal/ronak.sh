"""python -B make_results.py : src/learn/data/mc-td-results.js from the saved results."""
import json, os
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
O = "public/learn-code/mc-td/"
a = json.load(open(O + "batch_answers.json"))
arr = []
for shop, name, truth in (("state is enough, 1 job in 8 by post", "Test tells all; few by post", 5.0), ("arrival matters, half by post", "arrival matters; half by post", 6.5)):
    e = [np.sqrt(((np.array(a[f"{shop}, {n}"]) - truth) ** 2).mean(0)) for n in (5, 20, 80, 1000)]
    arr.append({"name": name, "mc": [round(float(x[0]), 2) for x in e], "td": [round(float(x[1]), 2) for x in e]})
c = json.load(open(O + "learning_curves.json")); t = json.load(open(O + "learning_curves.tuning.json"))
curves = []
for w, name in (("walk, 19 states", "long walk, 19 states"), ("walk, 5 states", "short walk, 5 states"), ("courier grid", "courier grid, 9 cells")):
    rows = c[w]["errors"]; arms = []
    for k, n in (("n = 1", "n = 1"), ("n = 2", "n = 2"), ("n = 4", "n = 4"), ("n = 8", "n = 8"), ("n = to the end", "to end"), ("lambda = 0.8", "mix 0.8")):
        q = np.percentile(rows[k], (25, 50, 75)); arms.append({"name": n, "low": round(q[0], 4), "median": round(q[1], 4), "high": round(q[2], 4)})
    f = c[w]["error of V = 0"]
    curves.append({"name": name, "floor": round(f, 4), "max": round(1.02 * max(f, max(x["high"] for x in arms)), 4), "arms": arms})
lines = [{"n": n, "errors": [round(v, 4) for v in t["worlds"]["walk, 19 states"][k]["mean error at each step"]]} for k, n in (("n = 1", "1"), ("n = 4", "4"), ("n = to the end", "end"))]
js = "/* Written by make_results.py from the saved results in public/learn-code/mc-td. */\n"
for n, v in (("arrivals", arr), ("curves", curves), ("tuning", {"steps": [round(s, 4) for s in t["steps"]], "lines": lines})): js += f"export const {n} = {json.dumps(v)};\n"
open("src/learn/data/mc-td-results.js", "w", encoding="utf-8", newline="\n").write(js); print(js)
