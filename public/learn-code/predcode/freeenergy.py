"""The free energy of one ferry crossing (nats): F(q) = E_q[ln q - ln p(y, chi)] for several q, beside the surprise
-ln p(y). Plan chi_p = 4 (400 m), variance 1; reading 16/9 horn units (the loudness predicted at 300 m); reading
variance 0.2. Run: python -B freeenergy.py   (writes freeenergy.json)"""
import numpy as np
from pclib import log_joint, curvature, grid_posterior, y_pred, save

CHI_P, VAR_CHI, VAR_Y = 4.0, 1.0, 0.2
Y = float(y_pred(3.0))
chi = np.linspace(0.3, 12, 100001)
d = chi[1] - chi[0]
lj = log_joint(chi, Y, CHI_P, VAR_CHI, VAR_Y)
log_py = float(np.log(np.exp(lj - lj.max()).sum() * d) + lj.max())
post = np.exp(lj - log_py)


def F_gauss(m, s):
    """Free energy of a Gaussian q with mean m and sd s, on the grid."""
    q = np.exp(-0.5 * (chi - m) ** 2 / s ** 2) / np.sqrt(2 * np.pi * s ** 2)
    return float(np.sum(q * (np.log(np.maximum(q, 1e-300)) - lj)) * d)


def kl_gauss(m, s):
    """KL(q || posterior), computed separately on the same grid."""
    q = np.exp(-0.5 * (chi - m) ** 2 / s ** 2) / np.sqrt(2 * np.pi * s ** 2)
    return float(np.sum(q * (np.log(np.maximum(q, 1e-300)) - np.log(np.maximum(post, 1e-300)))) * d)


mean, sd, mode, _ = grid_posterior(np.array([Y]), CHI_P, VAR_CHI, VAR_Y)
mode = float(mode[0])
lap_sd = float(1 / np.sqrt(curvature(mode, Y, CHI_P, VAR_CHI, VAR_Y)))
# best Gaussian: coarse grid, then a finer grid around the best point
best = min((F_gauss(m, s), m, s) for m in np.linspace(2.8, 4.0, 61) for s in np.linspace(0.2, 0.9, 71))
best = min((F_gauss(m, s), m, s) for m in np.linspace(best[1] - 0.02, best[1] + 0.02, 41) for s in np.linspace(best[2] - 0.01, best[2] + 0.01, 41))
rows = {'surprise': -log_py, 'best_gauss': {'F': best[0], 'm': best[1], 's': best[2], 'kl': kl_gauss(best[1], best[2])},
        'laplace': {'F': F_gauss(mode, lap_sd), 'm': mode, 's': lap_sd, 'kl': kl_gauss(mode, lap_sd)},
        'narrow': [{'s': s, 'F': F_gauss(mode, s)} for s in [0.1, 0.05, 0.02, 0.01]],
        'posterior': {'mean': float(mean[0]), 'sd': float(sd[0]), 'mode': mode}, 'y': Y}
check = max(abs(rows['best_gauss']['F'] - (-log_py) - rows['best_gauss']['kl']), abs(rows['laplace']['F'] - (-log_py) - rows['laplace']['kl']))
rows['identity_check'] = check
print(f"reading {Y:.4f} horn units; posterior mean {mean[0]:.3f}, sd {sd[0]:.3f}, mode {mode:.3f} (hundreds of m)")
print(f"surprise -ln p(y) = {-log_py:.4f} nats")
print(f"best Gaussian q (mean {best[1]:.3f}, sd {best[2]:.3f}): F = {best[0]:.4f} nats, KL = {rows['best_gauss']['kl']:.4f}")
print(f"Laplace q (Gaussian at the mode, sd {lap_sd:.3f}): F = {rows['laplace']['F']:.4f} nats, KL = {rows['laplace']['kl']:.4f}")
for r in rows['narrow']:
    print(f"q of sd {r['s']} at the mode: F = {r['F']:.4f} nats")
print(f"F - (-ln p(y)) - KL, largest: {check:.1e}  (the identity F = surprise + KL)")
save('freeenergy', rows)
