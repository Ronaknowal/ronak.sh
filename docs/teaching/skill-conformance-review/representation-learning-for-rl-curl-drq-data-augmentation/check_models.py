"""python -B check_models.py : the labs' JavaScript against the public Python programs, over all states."""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../../../../public/learn-code/rl-representation"))
from changes import EXCHANGE, values_with_stream
from keeps import least_loss
from views import two_orders
d = json.loads(subprocess.run(["node", "lab_states.mjs"], cwd=HERE, capture_output=True, text=True, check=True).stdout)
q = {s: values_with_stream(s) for s in (0, .1, .2, .3, .4, .5)}
worst = max(np.abs(q[s][25 * a + b] - x).max() for s, a, b, x in d["values"]); print(len(d["values"]), "value rows, largest gap", worst); assert worst < 1e-9
n = none = 0
for kind, s, a, b, c in d["change"]:
    if c is None: none += 1; assert kind == "animals" and max(a % 5, b % 5) == 4; continue
    da, be = a + (kind == "animals"), b + (kind == "animals")
    if kind in ("mirror", "exchange"): da, be = (5 * (x // 5) + 4 - x % 5 for x in (a, b))
    assert c["duck"] == [da // 5, da % 5] and c["berry"] == [be // 5, be % 5]
    label = q[s][25 * a + b][EXCHANGE] if kind == "exchange" else q[s][25 * a + b]
    assert np.allclose(c["label"], label, atol=1e-9) and np.allclose(c["truth"], q[s][25 * da + be], atol=1e-9); n += 1
print(n, "changed pictures equal,", none, "without a changed picture")
gap = max(abs(least_loss(k, b) - x) for k, b, x in d["loss"]); print(len(d["loss"]), "matching losses, largest gap", gap); assert gap < 1e-9
gap = 0
for order, v, a, mean, spread in d["targets"]:
    x = two_orders(v, a, np.random.default_rng(v))[order == "mean"]; gap = max(gap, abs(x.mean() - mean), abs(x.std() - spread))
print(len(d["targets"]), "averages, largest gap between two samples", round(gap, 3)); assert gap < .03
