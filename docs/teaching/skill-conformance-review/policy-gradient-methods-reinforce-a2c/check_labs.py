"""python -B check_labs.py lab.json : lab values against the lesson's Python programs."""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "public/learn-code/policy-gradients"))
from corridors import exact, settles
d, worst, rest, n = json.load(open(sys.argv[1])), 0, 0, 0
for share, g, a, b, rows in d["climb"]:
    for key, r in (("gradient", a), ("without", b)):
        if r < .9999: rest = max(rest, abs(settles(key, g, share) - r))
        else: assert exact(1 - 1e-6, g, share)[key] > 0
    for p, J, grad, without, vw, ve in rows:
        e = exact(p, g, share); n += 1
        worst = max(worst, abs(e["J"] - J), abs(e["gradient"] - grad), abs(e["without"] - without), *abs(np.array(e["visits"]) - [vw, ve]))
print(n, "corridor states, largest difference", worst, "; rest points", rest)
pi = np.array([.6, .3, .1])
for r, s, mean, sd in d["draws"]:
    e = np.array(r)[:, None] * (np.eye(3) - pi); m = pi @ e; v = np.sqrt(pi @ (e - m)**2)
    assert np.allclose(m, s["slope"]) and np.allclose(v, s["spread"], atol=1e-6)
    print(r, "exact", m.round(3), "sampled", np.round(mean, 3), "spread of 100 draws", (v / 10).round(3), np.round(sd, 3))
for row in d["bonus"]: print(*row)
