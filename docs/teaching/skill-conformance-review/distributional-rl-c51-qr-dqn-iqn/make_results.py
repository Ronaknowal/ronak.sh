"""python -B make_results.py : src/learn/data/distributional-rl-results.js from the saved results."""
import json, os
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
O = "public/learn-code/distributional-rl/"
h = json.load(open(O + "four-heads.json"))
heads = [{"name": k, "limit": round(v["limit"], 4), "w1": [round(x, 4) for x in v["W1"]]} for k, v in h.items()]
means = []
for key, v in json.load(open(O + "means.json")).items():
    sale, n = key.rsplit(", ", 1)
    means.append({"sale": sale, "updates": int(n), "td": round(float(np.median(v["errors"]["TD"])), 4), "quantiles": round(float(np.median(v["errors"]["quantiles"])), 4)})
js = "/* Written by make_results.py from the saved results in public/learn-code/distributional-rl. */\n"
for n, v in (("heads", heads), ("meansTest", means)): js += f"export const {n} = {json.dumps(v)};\n"
open("src/learn/data/distributional-rl-results.js", "w", encoding="utf-8", newline="\n").write(js)
