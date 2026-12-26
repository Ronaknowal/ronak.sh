"""python -B check_model.py : the page's own model (exact shares, near neighbours, network) against the Python programs."""
import json, os, subprocess, sys
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent
CODE = HERE.parents[3] / "public/learn-code/table-reader"
sys.path.insert(0, str(CODE))
import carts as C, rivals as R, torch  # noqa: E402
from reader import Readers  # noqa: E402
dice, jobs = np.random.default_rng(77), []
for kind in ("step", "slope", "ring"):
    for n in (0, 1, 6, 12, 40):
        x, y = C.draw(dice, {kind: 1.}, 1, n + 30)
        jobs.append((x[:, :n], y[:, :n], x[:, n:]))
sent = json.dumps([dict(known=[[p.tolist(), int(s)] for p, s in zip(x[0], y[0])], asked=q[0].tolist()) for x, y, q in jobs])
got = json.loads(subprocess.run(["node", str(HERE / "check_model.mjs")], input=sent, capture_output=True, text=True, check=True).stdout)
saved = np.load(CODE / "runs/weights-finals.npz")
net = Readers([0])
net.set(torch.tensor(saved["flat"][[i for i, g in enumerate(saved["groups"]) if str(g).startswith("both:")][:1]]))
f = lambda v: torch.tensor(v, dtype=torch.float32)[None]
worst = {}
note = lambda name, a, b: worst.__setitem__(name, max(worst.get(name, 0), float(np.abs(np.array(a) - b).max())))
for (x, y, q), g in zip(jobs, got["out"]):
    note("near", g["near"], R.near(x, y, q, .4, .3)[0])
    note("network, bytes against full weights", g["net"], torch.sigmoid(net(f(x), f(y), f(q), torch.ones(1)))[0, 0].numpy())
    for name, program in (("both", C.BOTH), ("steps", {"step": 1.}), ("slopes", C.SLOPES), ("all", C.ALL)):
        note("exact " + name, g[name], C.exact_share(*C.rule_table(program), x, y, q)[0])
for name, value in worst.items():
    print(f"{name:40s} largest difference {value:.6f}")
    assert value < (.032 if name.startswith("network") else 2.5e-6), name  # .032: the bound on 600 tables in check_claims.py
assert np.allclose(got["tiny"], [.6, .47 / .6, .8426, .8942], atol=1e-4)
print("drawn carts, share sweet and mean chance:", [[k, round(a, 3), round(b, 3)] for k, a, b in got["carts"]])
