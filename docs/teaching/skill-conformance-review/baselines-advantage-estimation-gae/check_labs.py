"""python -B check_labs.py values.json : labs in the page against the programs, which list every walk."""
import json, os, sys
from fractions import Fraction as F
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/gae"))
from gae import gae
from lambda_error import from_all_walks, critic
from rope_trail import all_walks
d = json.load(open(sys.argv[1])); worst = 0
for p, b, mean, var, value, best, up, down in d["base"]:
    c = F(p, 20); w = [(float(q), rope - float(c), sum(r)) for q, rope, r in all_walks(carry=c)]
    q, s, g = np.array(w).T; e = (g - b) * s; m = q @ e
    worst = max(worst, abs(m - mean), abs(q @ (e - m) ** 2 - var), abs(q @ g - value), abs((q * s * s) @ g / (q @ s ** 2) - best),
                abs(q[s > 0] @ e[s > 0] / q[s > 0].sum() - up), abs(q[s < 0] @ e[s < 0] / q[s < 0].sum() - down))
print(len(d["base"]), "baseline states", worst)
rows = {}
for sees, lam, mean, var, credit in d["lam"]:
    m, v = from_all_walks(3, sees, lam); rows[sees, lam] = (m, v); V = critic(3, sees)
    a = [sum(float(q) * sum(lam ** t * (r + V[k][t + 1] - V[k][t]) for t, r in enumerate(rw)) for q, k, rw in all_walks() if k == j) / (.25 if j else .75) for j in (0, 1)]
    worst = max(worst, abs(m - mean), abs(v - var), abs(a[1] - a[0] - credit))
lams = sorted({l for _, l in rows})
for s, line in enumerate(d["best"]):
    for n, got in zip((1, 3, 10, 30, 100, 1000), line):
        e = [(rows[s / 10, l][0] - .5625) ** 2 + rows[s / 10, l][1] / n for l in lams]
        assert e[lams.index(got)] <= min(e) + 1e-12
print(len(d["lam"]), "lambda states", worst)
r = d["rollout"]
for kinds, lam, after, adv in d["rows"]:
    k = np.array(kinds); worst = max(worst, np.abs(gae(r["reward"], r["value"], after, k == "ended", k == "cut", 1.0, lam)[0] - adv).max())
print(len(d["rows"]), "rollouts; largest difference anywhere", worst)
