import sys, time
import numpy as np
from lib import *

sys.stdout.reconfigure(encoding="utf-8")
for seed in (3191, 3192):
    w = make_world(seed, 2000, 2000)
    print("== world", seed)
    for H in (32, 1024):
        print("rf ridge H", H, " ".join("%.3f" % random_features_ridge(w, H, lam) for lam in (0.01, 1, 100)))
    print("quad C", " ".join("%.3f" % logreg(quad_feats(w["xtr"]), w["ytr"], quad_feats(w["xte"]), w["yte"], C=C) for C in (1, 10, 100)))
    for rule in ("bp", "fa", "ss", "kp"):
        res = []
        for lr in (0.02, 0.05, 0.1):
            t0 = time.process_time()
            res.append(train_ff(w, rule, lr=lr, epochs=200, bias_scale=0.5, wd=(1e-3 if rule == "kp" else 0))["test"])
        print(rule, " ".join("%.3f" % v for v in res), "t/run %.1f" % (time.process_time() - t0))
    print("fa frozen-out", train_ff(w, "fa", lr=0.05, epochs=200, bias_scale=0.5, freeze_out=True)["test"],
          "bp frozen-out", train_ff(w, "bp", lr=0.05, epochs=200, bias_scale=0.5, freeze_out=True)["test"])
    for kind, kw in (("ep1", dict(beta=0.5)), ("ep1b", dict(beta=0.2)), ("eps", dict(beta=0.5, sym=True)), ("rbp", dict(exact=True))):
        t0 = time.process_time()
        o = train_ep(w, epochs=100, lrs=(0.3, 0.1), **kw)
        print(kind, "train %.3f test %.3f" % (o["train"], o["test"]), "t %.1f" % (time.process_time() - t0), flush=True)
