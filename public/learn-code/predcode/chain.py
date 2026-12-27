"""Stacked levels (linear and Gaussian): plan -> distance -> several lookouts' readings. The settled predictive-coding
network against exact Gaussian conditioning; the free energy along the settle; the step bound; one Kalman step as a
settled two-level network. Seeds 3201-3220. Run: python -B chain.py   (writes chain.json)"""
import time
import numpy as np
from pclib import seeds, save


def settle_chain(y, var_y, plan_mean, var_plan, var_dist, dt, steps):
    """Levels: plan ~ N(plan_mean, var_plan); distance ~ N(plan, var_dist); y_i ~ N(distance, var_y_i).
    Value nodes: plan_hat, dist_hat. Errors: e_plan = (plan_hat - plan_mean)/var_plan,
    e_dist = (dist_hat - plan_hat)/var_dist, e_y = (y - dist_hat)/var_y. Each value node moves by
    (error from below that it predicts) - (its own error)."""
    plan, dist = plan_mean, plan_mean
    F = []
    for _ in range(steps):
        e_plan = (plan - plan_mean) / var_plan
        e_dist = (dist - plan) / var_dist
        e_y = (y - dist) / var_y
        F.append(0.5 * (e_plan * (plan - plan_mean) + e_dist * (dist - plan) + np.sum(e_y * (y - dist))))
        plan, dist = plan + dt * (e_dist - e_plan), dist + dt * (np.sum(e_y) - e_dist)
    return plan, dist, np.array(F)


def exact(y, var_y, plan_mean, var_plan, var_dist):
    n = len(y)
    mu = np.full(2 + n, plan_mean)
    C = np.full((2 + n, 2 + n), var_plan)
    C[1:, 1:] += var_dist
    C[2:, 2:] += np.diag(var_y)
    k = np.linalg.solve(C[2:, 2:], y - mu[2:])
    return mu[:2] + C[:2, 2:] @ k


def curv(var_y, var_plan, var_dist):
    return np.array([[1 / var_plan + 1 / var_dist, -1 / var_dist], [-1 / var_dist, 1 / var_dist + np.sum(1 / var_y)]])


def main():
    t0 = time.process_time()
    out = {'chains': [], 'kalman': []}
    for s in seeds():
        rng = np.random.default_rng(s)
        n = int(rng.integers(2, 9))
        var_y = np.exp(rng.uniform(np.log(0.25), np.log(4), n))
        var_plan, var_dist = np.exp(rng.uniform(np.log(0.25), np.log(4), 2))
        plan_mean = 4.0
        plan = rng.normal(plan_mean, np.sqrt(var_plan)); dist = rng.normal(plan, np.sqrt(var_dist))
        y = dist + rng.normal(0, np.sqrt(var_y))
        lam = np.linalg.eigvalsh(curv(var_y, var_plan, var_dist))
        bound = 2 / lam.max()
        ex = exact(y, var_y, plan_mean, var_plan, var_dist)
        p1, d1, F = settle_chain(y, var_y, plan_mean, var_plan, var_dist, 0.5 * bound, int(60 / (0.5 * bound * lam.min())))
        p2, d2, _ = settle_chain(y, var_y, plan_mean, var_plan, var_dist, 0.25 * bound, int(120 / (0.5 * bound * lam.min())))
        p3, d3, F3 = settle_chain(y, var_y, plan_mean, var_plan, var_dist, 1.2 * bound, 400)
        out['chains'].append({'seed': s, 'readings': n, 'max_err': float(max(abs(p1 - ex[0]), abs(d1 - ex[1]))),
                              'half_step_max_err': float(max(abs(p2 - ex[0]), abs(d2 - ex[1]))),
                              'F_never_rises': bool(np.all(np.diff(F) <= 1e-12)), 'bound': float(bound),
                              'curv_eig': [float(v) for v in lam], 'over_bound_diverged': bool(abs(d3) > 1e6 or not np.isfinite(d3))})
        # one Kalman step (scalar random walk) as a settled two-level network
        x_prev, P_prev, q, r = rng.normal(0, 1), np.exp(rng.uniform(-1, 1)), np.exp(rng.uniform(-1, 1)), np.exp(rng.uniform(-1, 1))
        yk = rng.normal(0, 2)
        P_pred = P_prev + q
        K = P_pred / (P_pred + r)
        kal = x_prev + K * (yk - x_prev)
        # two levels: prior node = prediction (mean x_prev, variance P_pred); one reading with variance r
        x = x_prev
        lamk = 1 / P_pred + 1 / r
        for _ in range(int(40 / (0.5 * lamk) * lamk) + 400):
            x += (0.5 / lamk) * ((yk - x) / r - (x - x_prev) / P_pred)
        out['kalman'].append({'seed': s, 'diff': float(abs(x - kal))})
    c = out['chains']
    print(f"{len(c)} chains with 2 to 8 readings: largest |settled - exact| {max(r['max_err'] for r in c):.2e}; "
          f"at half the step {max(r['half_step_max_err'] for r in c):.2e}")
    print(f"free energy never rose along the settle in {sum(r['F_never_rises'] for r in c)} of {len(c)}; "
          f"a step of 1.2 x the bound diverged in {sum(r['over_bound_diverged'] for r in c)} of {len(c)}")
    print(f"one Kalman step against a settled two-level network: largest difference {max(r['diff'] for r in out['kalman']):.2e} over {len(out['kalman'])} draws")
    out['cpu_s'] = time.process_time() - t0
    save('chain', out)
    print(f"processor time {out['cpu_s']:.1f} s")


if __name__ == '__main__':
    main()
