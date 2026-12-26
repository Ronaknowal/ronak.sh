"""python -B check_model.py SAVED_FOLDER OUT.json : states for check_model.mjs"""
import json, os, sys
saved, out = map(os.path.abspath, sys.argv[1:3])
root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
sys.path.insert(0, os.path.join(root, "public/learn-code/neural-processes"))
import numpy as np, torch
from van import exact, nights, one_bell, pick_readings
from networks import everywhere
S = []
for world in ("steady", "fault"):
    for k in (1, 3, 10, 40):
        rng = np.random.default_rng([31, k]); Y = nights(rng, 10, world); idx = pick_readings(rng, 10, k); y = np.take_along_axis(Y, idx, 1)
        for name in ("exact", "cnp", "attentive"):
            if name == "exact": m, s = one_bell(exact(idx, y, world))
            else: m, s = (a[0] for a in everywhere(name, torch.load(f"{saved}/{name}-{world}-runs5-steps8000-width64.pt"), idx, y))
            S += [dict(world=world, name=name, idx=idx[n].tolist(), y=y[n].tolist(), m=m[n].tolist(), s=s[n].tolist()) for n in range(10)]
json.dump(S, open(out, "w"))
