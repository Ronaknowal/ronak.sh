"""The choir, twenty choirs (seeds 2901-2920): plain Hebb, the covariance rule, a fixed leak,
hard bounds, Oja's rule (raw and centred) and subtractive normalisation; then the counted rule
against Oja's rule at equal numbers of bars. Writes e1_brakes.json; run: python -B e1_brakes.py"""
import json
import numpy as np
from scipy import stats
from choir import world, bars, truth, GROUPS
from rules import run_rule, cos_abs, angle_deg, counted_rule

SEEDS = list(range(2901, 2921))
TUNE = list(range(101, 111))
N_BARS = 20000


def draw(mu, C, seeds, n):
    return np.stack([bars(np.random.default_rng(s), n, mu, C) for s in seeds])


def groups_of(w):
    return {g: float(np.nanmean(w[idx])) for g, idx in GROUPS.items()}


res = {}
# ---------------------------------------------------------------- part 1: sections apart
mu, C = world()
tr = truth(mu, C)
uQ, uC, lamQ, lamC = tr['Q']['u1'], tr['C']['u1'], tr['Q']['eig'], tr['C']['eig']
loud = tr['mean'] / np.linalg.norm(tr['mean'])
X = draw(mu, C, SEEDS, N_BARS)
print(f"Choir with sections apart: top eigenvalue of Q_x {lamQ[0]:.3f}, of C_x {lamC[0]:.4f} (second {lamC[1]:.4f})")
print("  PC1 by group:", {g: round(v, 3) for g, v in groups_of(uC).items()})
print("  mean-rate direction by group:", {g: round(v, 3) for g, v in groups_of(loud).items()})
part1 = dict(lamQ=lamQ.tolist(), lamC=lamC.tolist(), pc1=uC.tolist(), eQ=uQ.tolist(), loud=loud.tolist(), rules={})
runs = [('hebb', 1e-4, {}), ('cov', 1e-3, {}), ('clip', 1e-4, {'w_max': 1.0}), ('oja', 1e-4, {}), ('oja_c', 1e-3, {})]
runs += [(f'leak{g}', 1e-4, {'gamma_leak': g * lamQ[0]}) for g in (0.9, 0.98, 1.0, 1.02, 1.1)]
for name, eta, kw in runs:
    rule = 'leak' if name.startswith('leak') else name
    w, norms, alive = run_rule(X, rule, eta, **kw)
    start = norms[:, 0]
    last_finite = np.array([row[np.isfinite(row)][-1] if np.isfinite(row).any() else np.nan for row in norms])
    rec = dict(eta=eta, settings={k: float(v) for k, v in kw.items()}, alive=int(alive.sum()),
               norm_start=float(np.median(start)), norm_median=[float(np.nanmedian(c)) if np.isfinite(c).any() else None for c in norms.T],
               grew_1e6=int(np.sum(~alive | (last_finite > 1e6 * start))),
               shrank_1e2=int(np.sum(alive & (norms[:, -1] < 1e-2 * start))),
               final_norm=[None if not np.isfinite(v) else float(v) for v in norms[:, -1]])
    if alive.any():
        rec['cos_pc1'] = [float(v) for v in cos_abs(w[alive], uC)]
        rec['cos_loud'] = [float(v) for v in cos_abs(w[alive], loud)]
        rec['groups'] = [groups_of(r) for r in w[alive]]
    if rule == 'clip':
        rec['at_top'] = [int(np.sum(r >= 0.99 * kw['w_max'])) for r in w]
    part1['rules'][name] = rec
    msg = f"  {name:9s} eta {eta:g}: alive {alive.sum()}/20, |w| beyond 1e6 x start in {rec['grew_1e6']}/20, below 1e-2 x start in {rec['shrank_1e2']}/20"
    if alive.any():
        msg += f"; cos with PC1 median {np.median(rec['cos_pc1']):.4f}, with mean-rate direction {np.median(rec['cos_loud']):.4f}"
    if rule == 'clip':
        msg += f"; weights at the top: {rec['at_top']}"
    print(msg)

# Directions of the two runaway rules, read before they overflow: weights after 1,000 bars.
for name, eta in (('hebb', 1e-4), ('cov', 1e-3)):
    w, norms, alive = run_rule(X[:, :1000], name, eta)
    part1['rules'][name]['cos_pc1_at1000'] = [float(v) for v in cos_abs(w, uC)]
    part1['rules'][name]['cos_loud_at1000'] = [float(v) for v in cos_abs(w, loud)]
    part1['rules'][name]['norm_at1000'] = [float(v) for v in norms[:, -1]]
    print(f"  {name} after 1,000 bars: |w| median {np.median(norms[:, -1]):.4g}; cos with PC1 median {np.median(cos_abs(w, uC)):.4f}, min {np.min(cos_abs(w, uC)):.4f}; with mean-rate direction median {np.median(cos_abs(w, loud)):.4f}, min {np.min(cos_abs(w, loud)):.4f}")
res['apart'] = part1

# ---------------------------------------------------------------- part 2: graded or sharpened
for label, kw in (('cross', dict(cross=0.25)), ('equal', dict(rho_alto=0.6, rho_tenor=0.6, cross=0.25))):
    mu2, C2 = world(**kw)
    tr2 = truth(mu2, C2)
    u2 = tr2['C']['u1']
    X2 = draw(mu2, C2, SEEDS, N_BARS)
    wm, nm, _ = run_rule(X2, 'oja_c', 1e-3)
    ws, _, _ = run_rule(X2, 'subtr', 1e-3, w0=0.25, w_max=0.75)
    gm = [groups_of(r) for r in wm]; gs = [groups_of(r) for r in ws]
    rec = dict(world=kw, pc1=u2.tolist(), pc1_groups=groups_of(u2), eig=tr2['C']['eig'].tolist(),
               oja_groups=gm, oja_cos=[float(v) for v in cos_abs(wm, u2)], oja_norm=[float(v) for v in nm[:, -1]],
               subtr_groups=gs, subtr_w=ws.tolist(), oja_w=wm.tolist())
    alto_top = [all(r[i] >= 0.99 * 0.75 for i in GROUPS['altos']) for r in ws]
    tenor_top = [all(r[i] >= 0.99 * 0.75 for i in GROUPS['tenors']) for r in ws]
    rec['subtr_altos_top'] = int(sum(alto_top)); rec['subtr_tenors_top'] = int(sum(tenor_top))
    rec['subtr_tenors_low'] = int(sum(g['tenors'] < 0.05 * 0.75 for g in gs))
    rec['subtr_altos_low'] = int(sum(g['altos'] < 0.05 * 0.75 for g in gs))
    res[label] = rec
    pr = groups_of(u2)
    print(f"Choir '{label}' {kw}: PC1 altos {pr['altos']:.3f} tenors {pr['tenors']:.3f} (ratio {pr['tenors'] / pr['altos']:.3f})")
    print(f"  Oja centred: tenor/alto ratio median {np.median([g['tenors'] / g['altos'] for g in gm]):.3f} (range {min(g['tenors'] / g['altos'] for g in gm):.3f} to {max(g['tenors'] / g['altos'] for g in gm):.3f}); cos with PC1 min {min(rec['oja_cos']):.4f}")
    print(f"  Subtractive: altos all at the top in {rec['subtr_altos_top']}/20, tenors all at the top in {rec['subtr_tenors_top']}/20; tenors' mean below 5% of w_max in {rec['subtr_tenors_low']}/20, altos' in {rec['subtr_altos_low']}/20")

# ---------------------------------------------------------------- part 3: the counted rule against Oja
mu3, C3 = world(cross=0.25)
u3 = truth(mu3, C3)['C']['u1']
grid0 = [1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 3e-2, 1e-1, 3e-1]
part3 = []
print("The counted rule against Oja's rule (centred on a running mean, one pass), angle to PC1 in degrees")
for n in (50, 200, 1000, 5000):
    tm = min(1000.0, n / 2)
    Xt = draw(mu3, C3, TUNE, n)
    Xf = draw(mu3, C3, SEEDS, n)
    arms = {}
    for form in ('constant', 'falling'):
        grid = list(grid0)
        t0s = [None] if form == 'constant' else [n / 10, n / 3, n]
        widened = 0
        while True:
            score = {}
            for e in grid:
                for t0 in t0s:
                    w, _, _ = run_rule(Xt, 'oja_c', e, tau_mean=tm, schedule=t0, every=10 ** 9)
                    score[(e, t0)] = float(np.median(angle_deg(w, u3)))
            best = min(score, key=score.get)
            if best[0] == grid[-1] and widened < 3:
                grid.append(grid[-1] * (10 ** 0.5)); widened += 1; continue
            if best[0] == grid[0] and widened < 3:
                grid.insert(0, grid[0] / (10 ** 0.5)); widened += 1; continue
            break
        w, _, _ = run_rule(Xf, 'oja_c', best[0], tau_mean=tm, schedule=best[1], every=10 ** 9)
        arms[form] = dict(eta=best[0], t0=best[1], tune_median=score[best], grid=grid,
                          tune=[[k[0], k[1], v] for k, v in score.items()], widened=widened,
                          angles=angle_deg(w, u3).tolist())
    better = min(arms, key=lambda f: arms[f]['tune_median'])
    a_oja = np.array(arms[better]['angles'])
    a_cnt = angle_deg(counted_rule(Xf), u3)
    wt, _, _ = run_rule(Xf, 'oja_c', arms[better]['eta'], schedule=arms[better]['t0'], true_mean=np.mean(bars(np.random.default_rng(999), 400000, mu3, C3), 0), every=10 ** 9)
    a_true = angle_deg(wt, u3)
    d = a_cnt - a_oja
    half = stats.t.ppf(0.975, len(d) - 1) * d.std(ddof=1) / np.sqrt(len(d))
    lo, hi = d.mean() - half, d.mean() + half
    verdict = 'better' if hi < 0 else ('level' if (lo > -1 and hi < 1) else 'not settled')
    row = dict(n=n, tau_mean=tm, arms=arms, chosen=better, counted=a_cnt.tolist(), oja=a_oja.tolist(), oja_true_mean=a_true.tolist(),
               diff_mean=float(d.mean()), ci=[float(lo), float(hi)], verdict=verdict, oja_worse=int(np.sum(a_oja > a_cnt)))
    part3.append(row)
    print(f"  n={n:5d}: Oja {better} step (eta {arms[better]['eta']:.3g}, t0 {arms[better]['t0']}), median {np.median(a_oja):6.2f}; counted rule median {np.median(a_cnt):6.2f}; "
          f"counted - Oja mean {d.mean():+.2f} [{lo:+.2f}, {hi:+.2f}] -> {verdict}; Oja worse in {row['oja_worse']}/20; Oja with the true mean median {np.median(a_true):6.2f}")
    for f in arms:
        print(f"      {f}: best eta {arms[f]['eta']:.3g} t0 {arms[f]['t0']} tuning median {arms[f]['tune_median']:.2f}, widened {arms[f]['widened']} times, grid {arms[f]['grid'][0]:.2g}..{arms[f]['grid'][-1]:.2g}")
res['counted'] = part3
json.dump(res, open('e1_brakes.json', 'w'), indent=1)
