"""python -B make_data.py [--check] : numbers of the drawings and of the last lab, read from the saved results."""
import json
import os
import sys

import numpy as np

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
P, OUT = "public/learn-code/warped-steps/", "src/learn/data/warped-results.js"
sys.path.insert(0, P)
import summary
from curves_net import DAYS, copies, demand, draw, forward

round_all = lambda v, d: np.round(np.asarray(v, float), d).tolist()
ARMS = {"plain": "ordinary start, plain steps", "fixed": "fixed layers, through the walk", "start": "learned start", "both": "learned start and fixed layers"}


def lab():
    """World 421: the networks, and the first six of the 400 test houses (not picked)."""
    z = np.load(P + "results/nets-421.npz")
    nets, mean = {}, {}
    x, y, p = draw(np.random.default_rng(6000 + 421), 400, DAYS)
    grid = np.broadcast_to(np.stack(np.meshgrid(np.linspace(-1, 1, 9), np.linspace(-1, 1, 9)), -1).reshape(-1, 2), (400, 81, 2))
    truth = demand(p, grid)
    for key, name in ARMS.items():
        w = [z[f"{name}|{i}"] for i in range(9)]
        first = ((forward(copies(w[:6], 400), w[6:8], grid)[0] - truth) ** 2).mean()
        nets[key] = {"start": [round_all(q, 5) for q in w[:6]], "fixed": None if name.endswith(("plain steps", "learned start")) else [round_all(q, 5) for q in w[6:8]], "steps": round_all(w[8], 5)}
        mean[key] = [round(float(first), 4)] + round_all(summary.worlds[421][name]["mean"], 4)
    powers = lambda q: np.stack([q[..., 0] ** i * q[..., 1] ** j for i in range(6) for j in range(3) if i + j <= 5], -1)
    houses = []
    for i in range(6):
        F, inverse, noise = powers(x[i]), np.linalg.inv(z["spread"]), float(z["noise"])
        m = np.linalg.solve(F.T @ F / noise + inverse, F.T @ y[i] / noise + inverse @ z["mean"])
        houses.append({"loss": round(p["loss"][i], 6), "wind": round(p["wind"][i], 6), "base": round(p["base"][i], 6), "sun": round(p["sun"][i], 6),
                       "days": round_all(np.c_[x[i], y[i]], 4), "powers": round_all(m, 6)})
    return {"nets": nets, "mean": mean, "noNetwork": round(summary.worlds[421]["no network"]["mean"][-1], 4), "houses": houses}


if __name__ == "__main__":
    s, w = summary.streets, summary.worlds
    names = ["nothing", "one step, shrinking", "momentum, shrinking", "learned step for each valve", "one step for each evening", "curvature from nudges", "learned box"]
    streets = {c: {a: round_all([s[k][c][a]["mean"] for k in s], 4) for a in names} for c in ("one plan", "plans vary")}
    pump = [s[k]["plans vary"]["pump"] for k in s]
    middle = lambda a, tail: [float("%.4g" % v) for v in np.median([q[a][tail + "median each evening"] for q in pump], 0)]
    growth = {f"{a}, {n}": middle(a, t) for a in ("one step, shrinking", "learned box") for n, t in (("ordinary", "ordinary houses, "), ("weak pump", ""))}
    curves = {a: round_all([w[k][a]["mean"][-1] for k in w if a in w[k]], 5) for a in w[421] if isinstance(w[421][a], dict)}
    text = ("/* Written by make_data.py from the saved results of street_test.py, pacing_test.py and curves_test.py. */\n"
            f"export const STREETS = {json.dumps(streets)};\nexport const GROWTH = {json.dumps(growth)};\nexport const CURVES = {json.dumps(curves)};\nexport const LAB = {json.dumps(lab(), separators=(',', ':'))};\n")
    if "--check" in sys.argv:
        assert open(OUT, encoding="utf-8").read() == text, "the page's data differ from the results"
        print("data module agrees with the results")
    else:
        open(OUT, "w", encoding="utf-8", newline="\n").write(text)
        print(len(text), "characters", growth)
