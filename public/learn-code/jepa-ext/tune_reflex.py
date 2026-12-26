"""A reflex with four dials, tuned before the final runs: no forecast, no search.

push = d0 * (goal - trolley) - d1 * (trolley speed) + d2 * (claw offset) + d3 * (offset speed)

For each tuning seed and hall: 1,000 random settings, then a polish (Nelder-Mead), on 300 plays
scored on the real machine with goals. That is something no other arm is given.
The dials used in the final runs are the medians over the four tuning seeds.
usage: python tune_reflex.py [--out runs]
"""
import sys, json, time
import claw
import numpy as np
from scipy.optimize import minimize

LOW, HIGH = np.array([0, 0, -6, -15.0]), np.array([8, 25, 6, 5.0])


def tune(seed, sigma, n_plays=300, n_random=1000):
    rng = np.random.default_rng(seed + 31000)
    _, s0, g = claw.starts(n_plays, rng)
    gusts = sigma * rng.standard_normal((claw.TIMER, n_plays))

    def score(G):
        G = np.atleast_2d(G); s = np.broadcast_to(s0, (len(G), n_plays, 4)).copy()
        for t in range(claw.TIMER):
            u = np.clip(G[:, None, 0] * (g - s[..., 0]) - G[:, None, 1] * s[..., 1] + G[:, None, 2] * s[..., 2] + G[:, None, 3] * s[..., 3], -1, 1)
            s = s @ claw.A.T + u[..., None] * claw.B + gusts[t][None, :, None] * claw.GUST
        return np.sqrt(((s[..., 0] + s[..., 2] - g) ** 2).mean(1))
    Gs = rng.uniform(LOW, HIGH, (n_random, 4)); sc = score(Gs); best = Gs[sc.argmin()]
    pol = minimize(lambda G: float(score(G)[0]), best, method="Nelder-Mead", options=dict(maxiter=600, xatol=1e-3, fatol=1e-6)).x
    return dict(seed=seed, random_best=best.tolist(), random_score=float(sc.min()), polished=pol.tolist(),
                polished_score=float(score(pol)[0]), inside=bool(((pol >= LOW) & (pol <= HIGH)).all()))


if __name__ == "__main__":
    out_dir = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "runs"
    t0 = time.process_time(); table = {}
    for hall, sigma in (("draught", 0.08), ("calm", 0.0)):
        rows = [tune(seed, sigma) for seed in (901, 902, 903, 904)]
        table[hall] = dict(rows=rows, median=np.median([r["polished"] for r in rows], 0).tolist())
        for r in rows:
            print(f"{hall:<8s} seed {r['seed']}: best random setting {np.round(r['random_best'], 2)} misses {r['random_score']:.4f}; polished {np.round(r['polished'], 2)} misses {r['polished_score']:.4f}; inside the ranges: {r['inside']}")
        print(f"{hall:<8s} dials for the final runs (medians): {np.round(table[hall]['median'], 3)}")
    json.dump(table, open(f"{out_dir}/reflex.json", "w"))
    print(f"processor seconds {time.process_time() - t0:.1f}")
