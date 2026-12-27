"""The experiment: a shunt at rest in a firing membrane. Does it divide or subtract the rate?

usage:
  python finals.py S steady        the squid set, steady currents; also fits the integrator
  python finals.py S half          the same at half the time step (0.005 ms)
  python finals.py S noise2 1001   OU current noise scaled to 2 mV r.m.s. at rest, noise path 1001
  (S = squid set at 6.3 C, W = interneuron; noise2 / noise4; paths 1001 and 1002)
Run each model's "steady" part first: the noisy parts read the integrator fitted there.
Every current is applied as a step from rest; spikes are upward crossings of -20 mV counted
from 200 to 3200 ms. Writes finals-<model>-<part>[-<path>].json.
"""
import json
import sys
import time

import numpy as np
from scipy.optimize import least_squares

from hhlib import Integrator, Interneuron, Membrane, Squid, lif_rate, rest, slope_conductance

t_start = time.process_time()
key, part = sys.argv[1], sys.argv[2]
path = int(sys.argv[3]) if len(sys.argv) > 3 else None
model = Squid(6.3) if key == "S" else Interneuron()
# Currents between the points used while designing (0, 0.5, ... and 0, 0.05, ...).
I = np.arange(0.25, 40.0, 0.5) if key == "S" else np.arange(0.025, 3.0, 0.05)
if part == "half":
    I = I[::4]                                    # the step check uses every fourth current (budget)
SHUNTS = np.array([0.0, 0.7, 1.4, 2.8])          # multiples of the leak g_L
GC = SHUNTS * model.gL
T_END, T_COUNT = 3200.0, 200.0
dt = 0.005 if part == "half" else 0.01
TAU_NOISE = 5.0                                   # ms, the noise's own time constant [choice]
V_REST = rest(model)
G0 = slope_conductance(model)                     # slope conductance at rest
TAU0 = model.C / G0
SD_MV = {"noise2": 2.0, "noise4": 4.0}.get(part, 0.0)
# current SD that gives SD_MV of voltage at rest for a linear membrane: sd_V = (sd_I/g0) sqrt(tau_n/(tau_n+tau0))
SD_I = SD_MV * G0 / np.sqrt(TAU_NOISE / (TAU_NOISE + TAU0))


def run(cells, sd_i, seed):
    """Step every cell together; the same noise path drives every shunt of one current."""
    rng = np.random.default_rng(seed)
    a = np.exp(-dt / TAU_NOISE)
    b = sd_i * np.sqrt(1.0 - a * a)
    xi = np.zeros(len(I))
    count = np.zeros((len(GC), len(I)), dtype=int)
    vsum = np.zeros((len(GC), len(I)))
    steps = int(round(T_END / dt))
    n_counted = 0
    for k in range(steps):
        if sd_i > 0:
            xi = a * xi + b * rng.standard_normal(len(I))
        drive = I[None, :] + xi[None, :]
        spikes = [c.step(drive, dt) for c in cells]
        if k * dt >= T_COUNT:
            for c, s in zip(cells, spikes):
                count += s
                vsum += c.V
            n_counted += 1
    return count / ((T_END - T_COUNT) / 1000.0), vsum / n_counted


shape = (len(GC), len(I))
out = dict(model=model.name, part=part, path=path, dt=dt, I=I.tolist(), shunts_gL=SHUNTS.tolist(),
           gc=GC.tolist(), rest=V_REST, g0_slope=G0, tau0=TAU0, sd_mV=SD_MV, sd_I=SD_I,
           window_ms=[T_COUNT, T_END])
hh = Membrane(model, shape, gc=GC[:, None] * np.ones(shape))
f, vbar = run([hh], SD_I, path if path else 0)
out["rate"] = f.tolist()
out["mean_V"] = vbar.tolist()
print(f"{model.name}, {part}{'' if path is None else ' path ' + str(path)}: rest {V_REST:.3f} mV, "
      f"slope conductance {G0:.4f} mS/cm2, noise {SD_I:.4f} uA/cm2")

if part == "steady":
    # The integrator: C_m and E_L fixed, g_L, theta, V_reset and t_ref fitted to the unshunted curve.
    f0 = f[0]
    lo = [0.005, V_REST + 0.2, V_REST - 80.0, 0.05]
    hi = [10.0, V_REST + 40.0, V_REST, 30.0]
    best = None
    for th in (1.0, 3.0, 6.0, 12.0, 20.0):
        for tr in (0.5, 2.0, 6.0):
            for vr in (-2.0, -10.0, -25.0):
                x0 = [G0 if G0 > 0.02 else 0.05, V_REST + th, V_REST + vr, tr]
                try:
                    r = least_squares(lambda p: lif_rate(model.C, p[0], V_REST, p[1], p[2], p[3], I) - f0,
                                      x0=x0, bounds=(lo, hi))
                except ValueError:
                    continue
                if best is None or r.cost < best.cost:
                    best = r
    p = best.x
    out["lif"] = dict(gL=p[0], theta=p[1], Vreset=p[2], tref=p[3],
                      on_bound=[bool(abs(p[i] - lo[i]) < 1e-6 or abs(p[i] - hi[i]) < 1e-6) for i in range(4)],
                      bounds=[lo, hi])
    out["lif_rate_exact"] = [lif_rate(model.C, p[0], V_REST, p[1], p[2], p[3], I, gc=g).tolist() for g in GC]
    print(f"  integrator fitted: g_L {p[0]:.4f}, theta {p[1]:.2f}, V_reset {p[2]:.2f}, t_ref {p[3]:.3f}; "
          f"on a bound: {out['lif']['on_bound']}")

if part in ("steady", "noise2", "noise4"):
    if part == "steady":
        p = out["lif"]
    else:
        p = json.load(open(f"finals-{key}-steady.json"))["lif"]
    lif = Integrator(model.C, p["gL"], V_REST, p["theta"], p["Vreset"], p["tref"], shape,
                     gc=GC[:, None] * np.ones(shape))
    fl, _ = run([lif], SD_I, path if path else 0)
    out["lif_rate"] = fl.tolist()

out["cpu_s"] = time.process_time() - t_start
name = f"finals-{key}-{part}" + ("" if path is None else f"-{path}") + ".json"
json.dump(out, open(name, "w"), indent=1)
print(f"  saved {name}; processor time {out['cpu_s']:.1f} s")
