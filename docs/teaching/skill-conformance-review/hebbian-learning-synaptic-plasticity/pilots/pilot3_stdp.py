"""Pilot 3: STDP. (a) timing; (b) a singing section (50 voices sharing entries) among 150 independent
voices, all 10 Hz; (c) output rate after learning at 10 and 20 Hz input."""
import sys, time
import numpy as np
from stdp import run

part = sys.argv[1]
t0 = time.process_time()
if part == "a":
    w, h, _ = run(np.full(200, 10.0), 20, np.random.default_rng(1), 0.075, plastic=False)
    print("no plasticity, w=0.075: rates", [x["rate_hz"] for x in h[:2]], "cpu", round(time.process_time() - t0, 1))
    for w0 in (0.04, 0.06):
        w, h, _ = run(np.full(200, 10.0), 10, np.random.default_rng(1), w0, plastic=False)
        print("w0", w0, "rate", h[0]["rate_hz"])
if part == "b":
    rates = np.full(200, 10.0)
    w, h, _ = run(rates, float(sys.argv[2]), np.random.default_rng(int(sys.argv[3])), float(sys.argv[4]), shared=(np.arange(50), 0.2), record_every_s=20)
    print("history", [(x["t_s"], x["rate_hz"], round(x["w_mean"], 4)) for x in h])
    print("section mean w / max", round(w[:50].mean() / 0.15, 3), " others", round(w[50:].mean() / 0.15, 3))
    print("share near bounds (<0.1 or >0.9 of max):", round(float(np.mean((w < 0.015) | (w > 0.135))), 3))
if part == "c":
    for r in (10.0, 20.0):
        w, h, _ = run(np.full(200, r), float(sys.argv[2]), np.random.default_rng(3), 0.075, record_every_s=20)
        print("input", r, "Hz: output Hz over time", [x["rate_hz"] for x in h], "mean w/max", round(w.mean() / 0.15, 3))
print("cpu s", round(time.process_time() - t0, 1))
