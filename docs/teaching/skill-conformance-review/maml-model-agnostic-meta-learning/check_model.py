import json, os, sys
import numpy as np, torch
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/maml"))
import sine_tasks as st
d = json.load(open(sys.argv[1])); worst = 0
nets = {n: [torch.tensor(np.array(w[k], float).reshape(1, 1, *s)) for k, s in (("W1", (1, 40)), ("b1", (1, 40)), ("W2", (40, 40)), ("b2", (1, 40)), ("W3", (40, 1)), ("b3", (1, 1)))] for n, w in d["NETS"].items()}
for s in d["states"]:
    p = torch.tensor(s["points"], dtype=torch.float64)[None, None]
    phi = st.fine_tune(nets[s["net"]], p[..., :1], p[..., 1:], s["alpha"], s["steps"])
    worst = max(worst, np.abs(st.forward(phi, torch.tensor(st.GRID)[None, None, :, None])[0, 0, :, 0].numpy() - s["curve"]).max())
print("curve lab: largest difference", worst); assert worst < 1e-8
worst = 0
for s in d["dial"]:
    al, tasks = s["alpha"], ((1.6, 2.0), (s["a"], 8.0)); f = [1 - al * a for a, _ in tasks]
    slope = lambda t: sum((1 if s["rule"] != "maml" else k) * a * ((1 if s["rule"] == "joint" else k) * (t - c)) for k, (a, c) in zip(f, tasks)) / 2
    g0, g1 = slope(0.0), slope(1.0)
    if s["place"] is None: assert abs(g1 - g0) < 1e-9; continue
    t = -g0 / (g1 - g0); worst = max(worst, abs(t - s["place"]) / (1 + abs(t)), abs(sum(.5 * a * (k * (t - c)) ** 2 for k, (a, c) in zip(f, tasks)) / 2 - s["after"]) / (1 + s["after"]))
print("dial lab:", len(d["dial"]), "states, largest relative difference", worst); assert worst < 1e-8
