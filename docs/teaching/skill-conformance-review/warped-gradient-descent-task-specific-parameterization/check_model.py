"""python -B check_model.py <file written by check_model.mjs> : the labs against the programs of the lesson."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/warped-steps"))
os.chdir(sys.path[0])
from curves_net import DAYS, copies, demand, draw, forward, slopes
d = json.load(open(sys.argv[1])); G = np.array([[2., 1], [1, 2]]); weak = np.array([[2., -1], [-1, 2]]); worst = 0
for s in d["map"]:
    T = np.array([[s["own"], s["other"]], [s["other"], s["own"]]]); P = T @ T.T; r = np.array(s["wish"], float); w = np.zeros(2); left = []
    for _ in range(7): left.append(.5 * ((G @ w - r) ** 2).sum()); w = w - P @ G.T @ (G @ w - r)
    worst = max(worst, np.max(np.abs(np.array(left) - s["left"]) / (1 + np.abs(left)))); H = P @ G.T @ G
    worst = max(worst, np.abs(np.sort(np.linalg.eigvals(H).real) - np.sort(s["sharp"])).max(), abs((G @ T)[0, 0] - s["near"]), abs((G @ T)[0, 1] - s["far"]))
for s in d["mixed"]:
    P = np.linalg.inv((1 - s["share"]) * G.T @ G + s["share"] * weak.T @ weak); A = weak if s["weak"] else G; r = np.array([3., 0]); w = np.zeros(2); left = []
    for _ in range(5): left.append(.5 * ((A @ w - r) ** 2).sum()); w = w - P @ A.T @ (A @ w - r)
    worst = max(worst, np.max(np.abs(np.array(left) - s["left"]) / (1 + np.abs(left))))
print("houses: largest relative gap %.1e" % worst); assert worst < 1e-8
z = np.load("results/nets-421.npz"); names = {"plain": "ordinary start, plain steps", "fixed": "fixed layers, through the walk", "start": "learned start", "both": "learned start and fixed layers"}
x, y, p = draw(np.random.default_rng(6421), 400, DAYS); x, y, p = x[:6], y[:6], {k: v[:6] for k, v in p.items()}
grid = np.broadcast_to(np.stack(np.meshgrid(np.linspace(-1, 1, 9), np.linspace(-1, 1, 9)), -1).reshape(-1, 2), (6, 81, 2)); truth = demand(p, grid); gap = 0; saved = json.load(open("results/curves-421.json"))
for arm, name in names.items():
    w = [z[f"{name}|{i}"] for i in range(9)]; a = copies(w[:6], 6)
    for n in range(11):
        for s in (q for q in d["nets"] if q["arm"] == arm and q["n"] == n):
            e = ((forward(a, w[6:8], grid)[0] - truth) ** 2).mean(1)[s["h"]]; gap = max(gap, abs(e - s["error"]))
            if n == 10: assert abs(e - saved[name]["houses"][s["h"]]) < 2e-6
        a = [q - k * g for q, k, g in zip(a, w[8], slopes(a, w[6:8], x, y)[1])]
for s in d["nets"]:
    if s["arm"] == "none": gap = max(gap, abs(s["error"] - saved["no network"]["houses"][s["h"]]))
print("networks: largest gap in a house's error %.1e" % gap); assert gap < 2e-4
