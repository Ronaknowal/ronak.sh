"""One hidden cause, one reading (the ferry world): the settled predictive-coding estimate against the exact answer
on a grid and against three plain rivals. Seeds 3201-3220, 1,000 crossings per reading-noise level and seed.
Run: python -B onecause.py   (writes onecause.json)"""
import time
import numpy as np
from pclib import grid_posterior, settle, y_pred, dy_pred, seeds, save, K_HORN, CHI_MAX

CHI_P, VAR_CHI = 4.0, 1.0
LEVELS = [0.05, 0.2, 1.0]
N = 1000


def crossings(rng, n, var_y):
    chi = rng.normal(CHI_P, np.sqrt(VAR_CHI), n)
    while (chi < 0.5).any():                      # distances below 50 m are redrawn
        bad = chi < 0.5
        chi[bad] = rng.normal(CHI_P, np.sqrt(VAR_CHI), bad.sum())
    y = y_pred(chi) + rng.normal(0, np.sqrt(var_y), n)
    return chi, y


def invert(y):
    """Invert the reading: the distance whose predicted loudness equals the reading (capped at 12)."""
    return np.where(y > K_HORN / CHI_MAX ** 2, np.sqrt(K_HORN / np.maximum(y, 1e-12)), CHI_MAX)


def straightened(y, var_y):
    """Straighten the loudness rule at the plan (a line through y_pred(chi_p) with its slope), read the distance off
    that line, and average it with the plan by precision."""
    s = dy_pred(CHI_P)
    read = CHI_P + (y - y_pred(CHI_P)) / s
    var_read = var_y / s ** 2
    return (CHI_P / VAR_CHI + read / var_read) / (1 / VAR_CHI + 1 / var_read)


def main():
    t0 = time.process_time()
    out = {'chi_p': CHI_P, 'var_chi': VAR_CHI, 'levels': LEVELS, 'n': N, 'seeds': seeds(), 'runs': []}
    for var_y in LEVELS:
        for s in seeds():
            rng = np.random.default_rng(s)
            chi, y = crossings(rng, N, var_y)
            mean, sd, mode, _ = grid_posterior(y, CHI_P, VAR_CHI, var_y)
            pc, hit = settle(y, CHI_P, VAR_CHI, var_y, steps=3000, dt=0.01, bounded=True)
            half, _ = settle(y, CHI_P, VAR_CHI, var_y, steps=6000, dt=0.005, bounded=True)
            fixed, _ = settle(y, CHI_P, VAR_CHI, var_y, steps=3000, dt=0.005, bounded=False)
            rmse = lambda e: float(np.sqrt(np.mean((e - chi) ** 2)))
            out['runs'].append({
                'var_y': var_y, 'seed': s,
                'rmse': {'mode': rmse(pc), 'mean': rmse(mean), 'prior': rmse(np.full(N, CHI_P)),
                         'invert': rmse(invert(y)), 'straightened': rmse(straightened(y, var_y))},
                'mode_match': int(np.sum(np.abs(pc - mode) <= 0.001)),
                'bound_hit': int(hit.sum()),
                'half_step_max_diff': float(np.max(np.abs(half - pc))),
                'fixed_runaway': int(np.sum(np.abs(fixed - mode) > 1.0)),
                'fixed_rmse': rmse(fixed),
                'mean_minus_mode_median': float(np.median(mean - mode)),
            })
        rows = [r for r in out['runs'] if r['var_y'] == var_y]
        med = lambda k: float(np.median([r['rmse'][k] for r in rows]))
        print(f"reading variance {var_y}: median RMSE over {len(rows)} seeds (hundreds of m): "
              + ', '.join(f"{k} {med(k):.3f}" for k in ['mode', 'mean', 'prior', 'invert', 'straightened']))
        print(f"  settled = grid mode (within 0.001) in {sum(r['mode_match'] for r in rows)} of {N * len(rows)}; "
              f"step bound used in {sum(r['bound_hit'] for r in rows)}; half step changes the estimate by at most "
              f"{max(r['half_step_max_diff'] for r in rows):.2e}; fixed step 0.005 ran away in "
              f"{sum(r['fixed_runaway'] for r in rows)} (median RMSE {float(np.median([r['fixed_rmse'] for r in rows])):.3f})")
    # one crossing traced for the page: true distance 3 (300 m), reading exactly y_pred(3)
    for var_y in LEVELS:
        y0 = np.array([y_pred(3.0)])
        mean, sd, mode, log_py = grid_posterior(y0, CHI_P, VAR_CHI, var_y)
        chi_t, _, rows = settle(y0, CHI_P, VAR_CHI, var_y, steps=600, dt=0.01, bounded=True, trace=True)
        out.setdefault('example', []).append({
            'var_y': var_y, 'y': float(y0[0]), 'mean': float(mean[0]), 'sd': float(sd[0]), 'mode': float(mode[0]),
            'settled': float(chi_t[0]), 'trace_every_0.05': [[float(r[0][0]), float(r[1][0]), float(r[2][0])] for r in rows[::5]]})
        print(f"example, reading {y0[0]:.4f} (true 300 m), reading variance {var_y}: mean {mean[0]:.3f}, mode {mode[0]:.3f}, "
              f"sd {sd[0]:.3f}, settled after 6 units {chi_t[0]:.3f}")
    out['cpu_s'] = time.process_time() - t0
    save('onecause', out)
    print(f"processor time {out['cpu_s']:.1f} s")


if __name__ == '__main__':
    main()
