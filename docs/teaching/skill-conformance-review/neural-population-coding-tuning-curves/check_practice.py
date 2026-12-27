"""Runs every practice solution of the lesson once and prints the numbers its text states.
    python -B check_practice.py"""
import os, sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "population-coding"))
from world import DEG, Ring, faces, vector_sum, err_deg, score  # noqa: E402

# 1. P: 64 meters evenly inside a 120 degree sector centred on 0; Q: 16 meters around the ring
rng = np.random.default_rng(1)
P = Ring(np.linspace(-60, 60, 64) * DEG)
Q = Ring(faces(16))
for name, lo, hi in (("anywhere", -np.pi, np.pi), ("inside P's sector", -60 * DEG, 60 * DEG)):
    xi = rng.uniform(lo, hi, 20000)
    for label, ring in (("P", P), ("Q", Q)):
        K = ring.counts(xi, 0.25, rng)
        print(f"1. lantern {name}: {label} likelihood {score(err_deg(ring.likelihood(K, 0.25), xi))['rms']:.1f}  vector sum {score(err_deg(vector_sum(K, ring.phi, 0.25), xi))['rms']:.1f}")

# 2. Fisher information by hand
J = 0.5 * (30 ** 2 / 12 + 0 + 18 ** 2 / 6)
print(f"2. J = {J:.2f} rad^-2; 1/sqrt(J) = {1 / np.sqrt(J):.4f} rad = {1 / np.sqrt(J) / DEG:.2f} deg; cell A share {0.5 * 75:.1f}")

# 3. best offset of R'^2/R for R = 5 + 20 exp(3(cos d - 1))
d = np.arange(-1800, 1801) * 0.1 * DEG
R = 5 + 20 * np.exp(3 * (np.cos(d) - 1)); Rp = -20 * 3 * np.sin(d) * np.exp(3 * (np.cos(d) - 1))
print(f"3. best offset {abs(d[np.argmax(Rp ** 2 / R)]) / DEG:.1f} deg")

# 4. counting alone on 2000 trials
print(f"4. sqrt(2/pi)/sqrt(1999) = {np.sqrt(2 / np.pi) / np.sqrt(1999):.4f}")

# 5. crowding weights by hand
f = np.array([0, 20, 40, 180, 270.0]); k = np.array([6, 9, 7, 2, 1.0])
srt = np.sort(f); gaps = np.diff(np.r_[srt, srt[0] + 360])
arcs = (gaps + np.r_[gaps[-1], gaps[:-1]]) / 2
for name, w in (("plain", np.ones(5)), ("weighted", arcs)):
    x, y = np.sum(w * k * np.cos(f * DEG)), np.sum(w * k * np.sin(f * DEG))
    print(f"5. {name}: x {x:.2f} y {y:.2f} angle {np.degrees(np.arctan2(y, x)):.1f}; arcs {arcs.tolist()}")
