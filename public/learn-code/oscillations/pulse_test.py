"""The lag rule and the pulse test on two wirings: A drives B (5 ms), and a hidden source S drives A
(2 ms) and B (7 ms) with no link. Weights are the ones f2_locking.py calibrated (phase-locking value
0.80 on its tuning run). 15 s, pulses into A every 250 to 450 ms.
Run from this folder:  python -B pulse_test.py   (about half a minute)"""
import sys

import numpy as np

import engine as eng

sys.stdout.reconfigure(encoding="utf-8")
rng = np.random.default_rng(27701)
times, t = [], 300.0
while t < 15000.0 - 300.0:
    times.append(t)
    t += rng.uniform(250.0, 450.0)
times = np.array(times)
null95 = np.sqrt(-np.log(0.05) / len(times))      # 95 % chance level for the concentration of n random angles

# sites: 0 A, 1 B (link) | 2 A, 3 B, 4 S (hidden source)
drives = [0.90, 0.95, 0.90, 0.95, 0.92]
links = [(1, 0, 0.4151, 5.0), (2, 4, 0.5783, 2.0), (3, 4, 0.5783, 7.0)]
x = eng.run_sites(drives, 0.1, [27702 * 10 + k for k in range(5)], 15000.0, links=links,
                  pulses=dict(sites=[0, 2], times=times))
for name, a, b in (("A drives B", 0, 1), ("hidden source", 2, 3)):
    xa, xb = x[:, a].astype(float), x[:, b].astype(float)
    f0 = eng.peak(xb)[0]
    pa, pb = eng.phases(xa, f0), eng.phases(xb, f0)
    d = np.exp(1j * (pa[500:-500] - pb[500:-500]))
    lag = np.angle(d.mean()) / (2 * np.pi * f0) * 1000.0
    conc = abs(np.exp(1j * pb[np.round(times + 20).astype(int)]).mean())
    print(f"{name:14s}: PLV {abs(d.mean()):.2f}, B behind A by {lag:+.1f} ms; "
          f"B's phase 20 ms after {len(times)} pulses: concentration {conc:.2f} (chance level {null95:.2f})")
