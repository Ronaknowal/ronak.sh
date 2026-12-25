"""python -B check_labs.py : the browser models of the labs against Python, in all their states."""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../../public/learn-code/reward-shaping"))
sys.path.insert(0, os.getcwd())
from house import CELLS, GAMMA, NEXT, RING, S, START, best_values, distances
from moving_target import RATES, true_value
from payments import hall
from rare_reward import seen
o = json.loads(subprocess.run(["node", os.path.join(HERE, "lab_states.mjs")], capture_output=True, text=True, check=True).stdout)
assert [tuple(c) for c in o["cells"]] == CELLS and (np.array(o["next"]) == NEXT).all() and (np.array(o["distance"]) == distances()).all()
assert o["start"] == START and o["ring"] == RING and np.allclose(o["visits"], seen)
d, n = distances(), 0
beside = CELLS.index((8, 10))
for kind in ("nearer", "score"):
    for i, x in enumerate(o["pay"][kind]):
        c = i / 100
        pay = c * (d[NEXT] < d[:, None]) if kind == "nearer" else GAMMA * -c * d[NEXT] + c * d[:, None]
        q, _ = best_values(pay)
        assert np.isclose(x["take"], q[beside, 3], atol=1e-6) and np.isclose(x["away"], max(q[beside, 0], q[beside, 2]), atol=1e-6)
        assert x["reached"] == (kind == "score" or c < 0.1144) and (not x["reached"] or (x["steps"] == 17 and np.isclose(x["real"], GAMMA ** 16)))
        for a, b in zip(x["path"], x["path"][1:]):                      # every step of the drawn path is a best action
            assert q[a][NEXT[a] == b].max() > q[a].max() - 1e-6
        n += 1
for i, x in enumerate(o["hall"]):
    out, ring = hall(i / 10)
    assert np.isclose(x["out"], out) and np.isclose(x["ring"], ring) and x["leaves"] == (out > ring)
    n += 1
for x in o["target"]:
    q, marks = 0.0, iter(zip(o["marks"], x["learned"], x["truth"]))
    k0, want, truth = next(marks)
    for k in range(1, 10001):
        q += RATES[x["r"]](k) * ((k ** -0.5 if x["f"] else 1.0) + x["g"] * q - q)
        if k == k0:
            assert np.isclose(q, want) and np.isclose(truth, true_value(k, x["f"], x["g"]), atol=1e-6)
            k0, want, truth = next(marks, (0, 0, 0))
    n += 1


# the television: the same generator, pictures and networks again, written with matrices
def generator(seed):
    a, m = seed, 0xFFFFFFFF
    while True:
        a = (a + 0x6D2B79F5) & m
        t = ((a ^ (a >> 15)) * (a | 1)) & m
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & m)) & m
        yield ((t ^ (t >> 14)) & m) / 4294967296


for x in o["tv"]:
    g = generator(7)
    draw = lambda: np.array([-1.0 if next(g) < 0.5 else 1.0 for _ in range(16)])
    layer = lambda r, c, size: np.array([[size * (2 * next(g) - 1) for _ in range(c)] for _ in range(r)])
    pictures = [draw() for _ in range(x["d"])]
    f1, f2, w1, w2 = layer(24, 16, .4), layer(8, 24, .35), layer(24, 16, .4), layer(8, 24, .35)
    seen_, mean = {}, np.zeros(16)
    for t in range(1, 401):
        p = pictures[int(next(g) * x["d"])] if x["d"] else draw()
        assert np.isclose(x["forward"][t - 1], ((p - mean) ** 2).mean())
        mean += (p - mean) / t
        seen_[p.tobytes()] = seen_.get(p.tobytes(), 0) + 1
        assert np.isclose(x["count"][t - 1], seen_[p.tobytes()] ** -0.5)
        h = np.maximum(0, w1 @ p)
        e = w2 @ h - f2 @ np.maximum(0, f1 @ p)
        assert np.isclose(x["rnd"][t - 1], (e ** 2).mean())
        back = (h > 0) * (w2.T @ e)
        w2, w1 = w2 - 0.03 * np.outer(e, h), w1 - 0.03 * np.outer(back, p)
    n += 3
print("lab models agree with Python in", n, "states")
