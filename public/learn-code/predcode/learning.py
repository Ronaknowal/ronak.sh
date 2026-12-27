"""Learning with local rules, one crossing at a time, in the linear and Gaussian case (where the settled estimate is
exact, as chain.py shows, so it is written in closed form here).

(a) The plan's spread. A lookout calls the distance with call noise of variance 1: y = chi + noise, chi ~ N(4, s2).
    The crew knows the plan's mean (4) and the call noise, and learns var_chi:
      the point rule:   var_chi += eta * ((chi_hat - 4)**2 - var_chi)
      the floor:        the point rule, then var_chi = max(var_chi, 1)                      [our choice]
      the Laplace rule: var_chi += eta * ((chi_hat - 4)**2 + post_var - var_chi)
      the counted rule: store every call; var_chi = var(y) - 1 (closed-form maximum likelihood)
    (Each rule is the free-energy gradient times 2 var_chi**2: same resting points, steps that stay finite near 0.)
    Also: the resting points of the averaged point rule, found numerically, against the closed form.
(b) The horn's weight. y = k * chi + noise, chi ~ N(0, 1), noise variance 1, true k = 2:
      the point rule:   k += eta * eps_y * chi_hat
      the Laplace rule: k += eta * (eps_y * chi_hat - k * post_var)
      the counted rule: k = sqrt(var(y) - 1)
Seeds 3201-3220; starts listed below. Run: python -B learning.py   (writes learning.json)"""
import time
import numpy as np
from pclib import seeds, save

S2_LIST = [0.5, 1.0, 2.0, 3.0, 4.0, 8.0]
STARTS = [0.5, 1.0, 4.0]
K_STARTS = [0.5, 2.0, 4.0]


def spread_run(s2, n, eta, rng_seeds):
    """All seeds and starts side by side. Returns final var_chi per arm, shape (seeds, starts), and the counted rule."""
    ys = np.stack([np.random.default_rng(s).normal(4.0, np.sqrt(s2), n) + np.random.default_rng(s + 10 ** 6).normal(0, 1, n) for s in rng_seeds])
    v = {a: np.tile(np.array(STARTS), (len(rng_seeds), 1)) for a in ['point', 'floor', 'laplace']}
    traj = {a: [] for a in v}
    for t in range(n):
        y = ys[:, t][:, None]
        for a in v:
            g = v[a] / (v[a] + 1.0)
            dev = g * (y - 4.0)                     # settled chi_hat - 4
            post = g * 1.0                          # posterior variance var_chi * 1 / (var_chi + 1)
            v[a] = v[a] + eta * (dev ** 2 + (post if a == 'laplace' else 0.0) - v[a])
            if a == 'floor':
                v[a] = np.maximum(v[a], 1.0)
        if t % 500 == 499:
            for a in v:
                traj[a].append(float(np.median(v[a][:, 1])))
    counted = np.maximum(ys.var(axis=1) - 1.0, 0.0)
    return {a: v[a].tolist() for a in v}, counted.tolist(), traj


def resting_points(s2, v=1.0):
    """Resting points of the averaged point rule: var_chi = var_chi**2 (s2 + v) / (var_chi + v)**2, scanned numerically."""
    x = np.linspace(1e-6, 40, 4_000_001)
    drift = x ** 2 * (s2 + v) / (x + v) ** 2 - x
    idx = np.where(np.sign(drift[:-1]) != np.sign(drift[1:]))[0]
    roots = [float(x[i] - drift[i] * (x[i + 1] - x[i]) / (drift[i + 1] - drift[i])) for i in idx]
    stable = [bool(drift[min(i + 10, len(x) - 1)] < 0) for i in idx]   # drift falls through zero: stable
    disc = (s2 - 3 * v) * (s2 + v)
    closed = [] if disc < 0 else sorted([((s2 - v) - np.sqrt(disc)) / 2, ((s2 - v) + np.sqrt(disc)) / 2])
    return {'numeric': roots, 'stable': stable, 'closed': [float(c) for c in closed],
            'zero_stable': bool(drift[1] < 0)}


def weight_run(n, eta, rng_seeds, k_true=2.0):
    data = [np.random.default_rng(s + 2 * 10 ** 6) for s in rng_seeds]
    chis = np.stack([r.normal(0, 1, n) for r in data])
    ys = k_true * chis + np.stack([np.random.default_rng(s + 3 * 10 ** 6).normal(0, 1, n) for s in rng_seeds])
    k = {a: np.tile(np.array(K_STARTS), (len(rng_seeds), 1)) for a in ['point', 'laplace']}
    for t in range(n):
        y = ys[:, t][:, None]
        for a in k:
            chi_hat = k[a] * y / (k[a] ** 2 + 1.0)
            post = 1.0 / (k[a] ** 2 + 1.0)
            eps_y = y - k[a] * chi_hat
            k[a] = k[a] + eta * (eps_y * chi_hat - (k[a] * post if a == 'laplace' else 0.0))
    counted = np.sqrt(np.maximum(ys.var(axis=1) - 1.0, 0.0))
    return {a: k[a].tolist() for a in k}, counted.tolist()


def main():
    t0 = time.process_time()
    S = seeds()
    out = {'spread': [], 'weight': {}, 'roots': {}}
    for s2 in S2_LIST:
        row = {'s2': s2}
        for name, n, eta in [('20000', 20000, 0.002), ('60000', 60000, 0.002), ('slow', 60000, 0.0005)]:
            fin, counted, traj = spread_run(s2, n, eta, S)
            row[name] = fin
            if name == '20000':
                row['counted'] = counted
                row['traj_median_start1'] = traj
        row['roots'] = resting_points(s2)
        out['spread'].append(row)
        med = lambda a: float(np.median(np.array(row['20000'][a])))
        print(f"true spread {s2}: medians after 20,000 crossings (start 1): point {np.median(np.array(row['20000']['point'])[:, 1]):.4f}, "
              f"floor {np.median(np.array(row['20000']['floor'])[:, 1]):.4f}, Laplace {np.median(np.array(row['20000']['laplace'])[:, 1]):.4f}, "
              f"counted {np.median(row['counted']):.4f}; resting points numeric {[round(r, 4) for r in row['roots']['numeric']]} "
              f"closed {[round(r, 4) for r in row['roots']['closed']]}")
    for name, n, eta in [('20000', 20000, 0.002), ('60000', 60000, 0.002)]:
        fin, counted = weight_run(n, eta, S)
        out['weight'][name] = fin
        out['weight']['counted'] = counted
        print(f"horn weight (true 2) after {n} crossings: point rule median {np.median(fin['point']):.3f} "
              f"(range {np.min(fin['point']):.3f} to {np.max(fin['point']):.3f}); Laplace median {np.median(fin['laplace']):.3f}; "
              f"counted median {np.median(counted):.3f}")
    out['cpu_s'] = time.process_time() - t0
    save('learning', out)
    print(f"processor time {out['cpu_s']:.1f} s")


if __name__ == '__main__':
    main()
