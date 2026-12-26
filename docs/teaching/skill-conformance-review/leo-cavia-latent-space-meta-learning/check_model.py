"""python -B check_model.py <file from check_model.mjs> : labs of the page against the lesson's Python programs, in double precision."""
import json, os, sys
import numpy as np
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/small-codes")
sys.path.insert(0, P)
import torch, shirt, small_codes as sc, sine_tasks as st
torch.set_default_dtype(torch.float64)
d = json.load(open(sys.argv[1])); n = d["net"]; t = lambda v, *s: torch.tensor(v, dtype=torch.float64).reshape(1, 1, *s)
m = {"arm": "code2", "theta": [t(n["W1"], 1, 40), t(n["b1"], 1, 40), t(n["W2"], 40, 40), t(n["b2"], 1, 40), t(n["W3"], 40, 1), t(n["b3"], 1, 1)], "C": t(n["C"], 2, 40), "reader": []}
grid, worst = t(st.GRID, 101, 1), {}
def near(what, u, v): worst[what] = max(worst.get(what, 0), float(np.max(np.abs(np.subtract(u, v)))))
for q in d["dials"]: near("dials", q["y"], sc.predict(m, t(q["z"], 1, 2), grid)[0, 0, :, 0].numpy())
def points(f, K): x = np.array(d["places"][:K]); return t(x, K, 1), t(f(x), K, 1)
F = {"family": lambda x: 3 * np.sin(x - 1), "lifted": lambda x: 3 * np.sin(x - 1) + 2, "line": lambda x: .7 * x}
for q in d["outside"]:
    x, y = points(F[q["kind"]], q["K"]); z = sc.inner_steps(m, x, y, d["alpha"][0], q["steps"]).detach()
    near("code", q["code"], sc.predict(m, z, grid)[0, 0, :, 0].numpy())
    near("all weights", q["all"], st.forward(st.fine_tune(st.spread(m["theta"], 1), x, y, d["alpha"][1], q["steps"]), grid)[0, 0, :, 0].detach().numpy())
for q in d["rings"]:
    x, y = points(lambda v: q["A"] * np.sin(v - q["b"]), 10); near("rings", q["z"], sc.inner_steps(m, x, y, d["alpha"][0], 10).detach()[0, 0, 0].numpy())
for q in d["shirts"]:
    near("shirt", q["alone"], shirt.fit(np.eye(4), np.array(q["wanted"]), np.array(q["seen"]), .3, q["s"])[1]); near("shirt", q["sized"], shirt.fit(shirt.SIZES, np.array(q["wanted"]), np.array(q["seen"]), .02, q["s"])[1])
print("largest difference", worst); assert max(worst.values()) < 1e-6
err = lambda q, k: float(np.mean((np.array(q[k]) - F[q["kind"]](st.GRID)) ** 2))
for kind in F:
    print(kind, "error, code / all weights:", {(q["K"], q["steps"]): (round(err(q, "code"), 3), round(err(q, "all"), 3)) for q in d["outside"] if q["kind"] == kind and q["steps"] in (100,) and q["K"] in (5, 10, 20, 40, 60)})
own = lambda q: float(np.mean((np.interp(np.array(d["places"][:q["K"]]), st.GRID, q["code"]) - F[q["kind"]](np.array(d["places"][:q["K"]]))) ** 2))
print("error of the code on its own 20 points after 100 steps (read off the drawn curve):", {q["kind"]: round(own(q), 3) for q in d["outside"] if q["K"] == 20 and q["steps"] == 100})
