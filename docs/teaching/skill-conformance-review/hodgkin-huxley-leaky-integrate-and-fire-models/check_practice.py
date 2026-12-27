"""Works out the answers of the lesson's practice tasks with the shipped hhlib.py, so that every
printed solution comes from a run. Prints the answers; writes nothing. Run: python check_practice.py"""
import math
import os
import sys

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "firing"))
from hhlib import Integrator, Membrane, Squid, lif_rate, xexp  # noqa: E402

# 1. Three injections into the squid set at 6.3 C, 200 ms each, as steps from rest
M = Squid(6.3)
I = np.array([1.0, 4.0, 10.0])
cells = Membrane(M, I.shape)
times = [[] for _ in I]
for k in range(int(200 / 0.01)):
    s = cells.step(I, 0.01)
    for j in np.where(s)[0]:
        times[j].append(round(k * 0.01, 2))
print("1:", {float(i): (len(t), t[:3]) for i, t in zip(I, times)})

# 2. The integrator by hand
C, g, E, th, vr, tr = 1.0, 0.1, -65.0, -50.0, -70.0, 2.0
rh = g * (th - E)
r3 = float(lif_rate(C, g, E, th, vr, tr, 3.0))
r3s = float(lif_rate(C, g, E, th, vr, tr, 3.0, gc=0.1))
lo, hi = 3.0, 20.0
for _ in range(60):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if lif_rate(C, g, E, th, vr, tr, mid, gc=0.1) < r3 else (lo, mid)
rh_s = (g + 0.1) * (th - E)
print(f"2: rheobase {rh:.2f}; rate at 3 uA/cm2 {r3:.2f} Hz; with the shunt {r3s:.2f} Hz; rheobase with shunt {rh_s:.2f}; "
      f"current for the old rate {hi:.3f} (shift {hi - 3:.3f}); shift at rheobase {rh_s - rh:.2f}")

# 3. The 0/0 point of alpha_n at -55 mV
V = -55.0
with np.errstate(invalid="ignore", divide="ignore"):
    naive = 0.01 * (np.float64(V) + 55.0) / (1.0 - np.exp(-(np.float64(V) + 55.0) / 10.0))
an, bn = M.rates(np.array(V))[:2]
print(f"3: naive {naive}; limit {0.01 * 10.0}; beta_n {float(bn):.4f}; n_inf {float(an / (an + bn)):.4f}; tau_n {float(1 / (an + bn)):.3f} ms")

# 4. Cooling to 0 C: rate factor and the sodium charge ratio of one spike from rest
cold = Squid(0.0)
print(f"4: rate factor {cold.rate_factor:.4f}")
os.chdir(os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "firing"))


def charge_ratio(model):
    amps = np.linspace(0, 400, 401)
    cells = Membrane(model, amps.shape)
    c = np.zeros(amps.shape, int)
    for k in range(int(40 / 0.005)):
        t = k * 0.005
        c += cells.step(np.where(1.0 <= t < 1.5, amps, 0.0) if 1.0 <= t < 1.5 else 0 * amps, 0.005)
    th = amps[np.argmax(c > 0)]
    lo, hi = th - 1.0, th
    for _ in range(12):
        mid = (lo + hi) / 2
        cell = Membrane(model, (1,))
        n = 0
        for k in range(int(40 / 0.005)):
            t = k * 0.005
            n += int(cell.step(np.array([mid if 1.0 <= t < 1.5 else 0.0]), 0.005)[0])
        lo, hi = (mid, hi) if n == 0 else (lo, mid)
    amp = 1.2 * hi
    cell = Membrane(model, (1,))
    q, peak = 0.0, -100.0
    for k in range(int(30 / 0.002)):
        t = k * 0.002
        v_before = cell.V.copy()
        cell.step(np.array([amp if 1.0 <= t < 1.5 else 0.0]), 0.002)
        ina = cell.gNa[0] * (v_before[0] - model.ENa)
        q += -min(ina, 0.0) * 0.002
        peak = max(peak, cell.V[0])
    return hi, q, q / (model.C * (peak + 65.0)), peak


for T in (0.0, 6.3):
    th, q, ratio, peak = charge_ratio(Squid(T))
    print(f"4: {T} C: 0.5 ms threshold {th:.2f}, peak {peak:.2f} mV, Q_Na {q:.1f} nC/cm2, ratio {ratio:.2f}")

# 6. Adaptation, self-consistency: the page's adapting integrator at 2 uA/cm2
import json  # noqa: E402
d = json.load(open("demos.json"))
R = d["adapt_adapting"]["rate"][20]
jump, tau = d["adapt_settings"]["jump"], d["adapt_settings"]["tau"]
P = d["integrator_example"]
Ia = jump * R * tau / 1000.0
left = 2.0 - Ia
pred = float(lif_rate(P["C"], P["gL"], P["EL"], P["theta"], P["Vreset"], P["tref"], left))
print(f"6: adapting rate {R:.2f} Hz; mean adaptation current {Ia:.3f} uA/cm2; current left {left:.3f}; plain rate there {pred:.2f} Hz")
