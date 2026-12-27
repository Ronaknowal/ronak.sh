"""Pilot 1b: what the cortical set does under steady current (peaks and troughs)."""
import numpy as np
from hhlib import Gerstner, Squid, simulate_hh

for M in (Gerstner(), Squid(6.3)):
    I = np.array([0.3, 0.5, 1, 2, 2.7, 3, 5, 10, 20, 40])
    out = simulate_hh(M, lambda t, r: I, 600.0, dt=0.01, shape=I.shape, record=10)
    V = np.array([r[1] for r in out["rec"]])  # time x cases
    t = np.array([r[0] for r in out["rec"]])
    late = t > 300
    print(M.name)
    for j, i in enumerate(I):
        v = V[late, j]
        # count upward crossings of -20 mV
        c = np.sum((v[1:] > -20) & (v[:-1] <= -20))
        print(f"  I {i:5.1f}: max {v.max():7.2f} min {v.min():7.2f} mV, crossings of -20 mV in 300 ms: {c} -> {c/0.3:.0f} Hz")
