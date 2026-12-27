import sys, time
import numpy as np
from lib import *

sys.stdout.reconfigure(encoding="utf-8")
w = make_world(3121, 2000, 2000)
for bs in (0.5, 1.0):
    for H in (32, 256, 1024):
        for act in ("tanh", "relu"):
            best = max(train_ff(w, "shallow", H=H, lr=lr, epochs=100, bias_scale=bs, act=act)["test"] for lr in (0.01, 0.05))
            print("shallow bias", bs, "H", H, act, "%.3f" % best)
for bs in (0.5,):
    for rule in ("bp", "fa"):
        o = train_ff(w, rule, lr=0.05, epochs=100, bias_scale=bs)
        print(rule, "bias", bs, "%.3f" % o["test"])
for beta, sym in ((0.5, False), (0.5, True), (0.1, False)):
    for lrs in ((0.1, 0.05), (0.3, 0.1)):
        t0 = time.process_time()
        o = train_ep(w, epochs=30, beta=beta, sym=sym, lrs=lrs)
        print("ep beta", beta, "sym", sym, "lrs", lrs, "train %.3f test %.3f" % (o["train"], o["test"]), "t %.1f" % (time.process_time() - t0), flush=True)
