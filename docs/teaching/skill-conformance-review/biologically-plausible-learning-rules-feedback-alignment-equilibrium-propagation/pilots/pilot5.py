"""Exact-gradient arm on the Hopfield network: without and with the eigenvalue guard."""
import sys, time
import numpy as np
import exactgrad
from lib import *

sys.stdout.reconfigure(encoding="utf-8")
w = make_world(3191, 2000, 2000)
for guard in (-np.inf, 1e-2):
    exactgrad.GUARD = guard
    for ep in (3, 10, 30):
        exactgrad.SKIPPED[0] = 0
        t0 = time.process_time()
        o = train_ep(w, epochs=ep, lrs=(0.3, 0.1), exact=True)
        print("guard", guard, "epochs", ep, "train %.3f test %.3f" % (o["train"], o["test"]),
              "max|W_out| %.2f" % np.abs(o["W2"]).max(), "skipped", exactgrad.SKIPPED[0], "of", ep * 2000,
              "t %.1f" % (time.process_time() - t0), flush=True)
