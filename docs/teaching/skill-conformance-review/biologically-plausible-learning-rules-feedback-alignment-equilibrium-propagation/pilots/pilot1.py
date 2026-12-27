import sys, time
import numpy as np
from lib import *

sys.stdout.reconfigure(encoding="utf-8")
w = make_world(3121, 2000, 2000)
print("class share test", w["yte"].mean())
t0 = time.process_time()
print("linear logreg", logreg(w["xtr"], w["ytr"], w["xte"], w["yte"]))
for C in (0.01, 0.1, 1.0):
    print("quad logreg C", C, logreg(quad_feats(w["xtr"]), w["ytr"], quad_feats(w["xte"]), w["yte"], C=C))
z = lambda x: np.c_[x @ w["u"].T, (x @ w["u"][0]) * (x @ w["u"][1])]
print("limit (told u)", logreg(z(w["xtr"]), w["ytr"], z(w["xte"]), w["yte"]))
print("t", time.process_time() - t0)
for rule in ("shallow", "bp", "fa", "ss"):
    for lr in (0.02, 0.05, 0.1):
        t0 = time.process_time()
        o = train_ff(w, rule, lr=lr, epochs=100, record=(rule == "fa"))
        extra = "" if rule != "fa" else " angles first/last %.0f %.0f" % (o["angles"][0], np.mean(o["angles"][-10:]))
        print(rule, lr, "train %.3f test %.3f" % (o["train"], o["test"]), "t %.1f" % (time.process_time() - t0), extra)
o = train_ff(w, "fa", lr=0.05, epochs=100, freeze_out=True)
print("fa frozen out", o["test"])
o = train_ff(w, "bp", lr=0.05, epochs=100, freeze_out=True)
print("bp frozen out", o["test"])
