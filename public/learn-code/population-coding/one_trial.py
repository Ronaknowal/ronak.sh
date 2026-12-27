"""One ring of 8 meters, one lantern at 30 degrees, one quarter-second window: the counts, the four
readouts, and the bound 1/sqrt(J) for this ring.   python one_trial.py"""
import numpy as np
from world import DEG, R0, Ring, FittedLine, faces, vector_sum

rng = np.random.default_rng(7)
dt, xi = 0.25, 30 * DEG
ring = Ring(faces(8))

print("meter faces (deg)  expected clicks  clicks this trial")
K = ring.counts(np.array([xi]), dt, rng)
for phi, lam, k in zip(ring.phi, ring.rates(np.array([xi]))[0] * dt, K[0]):
    print(f"{phi / DEG:16.1f}  {lam:15.2f}  {k:17d}")

past = rng.uniform(-np.pi, np.pi, 2000)
line = FittedLine().fit(ring.counts(past, dt, rng), past, rng)
answers = {
    "brightest meter": ring.brightest(K, rng)[0],
    "vector sum": vector_sum(K, ring.phi, dt)[0],
    "likelihood readout": ring.likelihood(K, dt)[0],
    "fitted line (2000 past trials)": line.predict(K)[0],
}
print("\nreadout                         answer (deg)   error (deg)")
for name, est in answers.items():
    err = abs((est - xi + np.pi) % (2 * np.pi) - np.pi) / DEG
    print(f"{name:30s}  {est / DEG:12.1f}  {err:12.1f}")
J = ring.J(np.array([xi]), dt)[0]
print(f"\nFisher information at 30 deg: J = {J:.2f} rad^-2, so 1/sqrt(J) = {1 / np.sqrt(J) / DEG:.1f} deg")
print("(the smallest RMS error an unbiased readout can reach, as counts grow; one trial is one draw)")
