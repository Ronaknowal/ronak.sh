"""Small demonstrations, exact arithmetic or tiny simulations.
1. One LIF cell, three input spikes of equal weight: output spike or not against the spread of
   their arrival times, for two synaptic time constants. (Counts equal in every case.)
2. Rate of a non-leaky integrate-and-fire unit with a constant input a (per step) against ReLU(a),
   reset to zero vs reset by subtraction, after N steps.
"""
import numpy as np

dt = 0.1
TH = 20.0
tau_m = 10.0


def cell(spike_times, w, tau_s, T=60.0):
    a, b = np.exp(-dt / tau_s), np.exp(-dt / tau_m)
    steps = int(T / dt)
    I = V = 0.0; out = []; vmax = 0.0
    idx = {int(round(t / dt)) for t in spike_times}
    cnt = {k: sum(int(round(t / dt)) == k for t in spike_times) for k in idx}
    for k in range(steps):
        if V > TH:
            out.append(k * dt); V = 0.0
        I = a * I + w * cnt.get(k, 0)
        V = b * V + dt * I
        vmax = max(vmax, V)
    return out, vmax


for tau_s in (2.0, 5.0, 20.0):
    # weight so that two coincident spikes peak just below threshold, three above
    lo, hi = 0.0, 100.0
    for _ in range(60):
        mid = (lo + hi) / 2
        _, vm = cell([10, 10], mid, tau_s)
        (lo, hi) = (mid, hi) if vm < 0.9 * TH else (lo, mid)
    w = lo
    row = []
    for spread in (0, 1, 2, 4, 8, 16):
        out, vm = cell([10, 10 + spread / 2, 10 + spread], w, tau_s)
        row.append((spread, len(out), round(vm, 1)))
    print(f"tau_s {tau_s} ms, w {w:.2f} mV/ms per spike:", row)

for a in (0.05, 0.3, 0.73):
    for N in (10, 100, 1000):
        for mode in ("zero", "subtract"):
            V = 0.0; s = 0
            for k in range(N):
                V += a
                if V >= 1.0:
                    s += 1
                    V = 0.0 if mode == "zero" else V - 1.0
            print(f"a {a} N {N} {mode}: rate {s / N:.4f} vs ReLU {a}")
