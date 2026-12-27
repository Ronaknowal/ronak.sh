"""The reversal test (a demonstration; the world is built so that it must pass). One seed per call.

    python reversal.py <seed>        writes runs/r_<seed>.json

The gun sweeps back and forth over 240 degrees. States are smoothed square-root counts (N = 60).
Distances between states on forward and backward sweeps are compared when matched by the same jet
direction (within 3 degrees) and when matched by the same time since the sweep began, each divided by
the mean distance between two random bins.
"""
import json, os, sys
import numpy as np
import field as F
import rules as R


def run(seed):
    rng = np.random.default_rng(seed)
    w = F.make_field(rng, n_bins=3000, mode="sweep", speed_sd=0.0)
    Z = R.smooth(np.sqrt(w["K"] + 3 / 8), 2.0)
    xi = np.unwrap(w["xi"])
    d = np.sign(np.gradient(xi))
    start = np.r_[0, np.flatnonzero(np.diff(d) != 0) + 1]
    since = np.zeros(len(xi), int)
    for a, b in zip(start, np.r_[start[1:], len(xi)]):
        since[a:b] = np.arange(b - a)
    fw, bw = np.flatnonzero(d > 0), np.flatnonzero(d < 0)
    fw, bw = fw[::3], bw[::3]
    D = np.linalg.norm(Z[fw][:, None, :] - Z[bw][None, :, :], axis=2)
    ang = np.degrees(np.abs(np.angle(np.exp(1j * (w["xi"][fw][:, None] - w["xi"][bw][None, :])))))
    same_t = since[fw][:, None] == since[bw][None, :]
    i, j = rng.integers(len(Z), size=(2, 20000))
    d_rand = float(np.linalg.norm(Z[i] - Z[j], axis=1).mean())
    by_angle = float(D[ang < 3].mean()) / d_rand
    by_time = float(D[same_t & (ang >= 3)].mean()) / d_rand
    return {"seed": seed, "by angle": by_angle, "by time": by_time, "random pairs": d_rand}


if __name__ == "__main__":
    seed = int(sys.argv[1])
    res = run(seed)
    os.makedirs("runs", exist_ok=True)
    with open(f"runs/r_{seed}.json", "w", encoding="utf-8", newline="\n") as fh:
        json.dump(res, fh)
    print(f"r {seed}: by angle {res['by angle']:.3f}, by time {res['by time']:.3f}")
