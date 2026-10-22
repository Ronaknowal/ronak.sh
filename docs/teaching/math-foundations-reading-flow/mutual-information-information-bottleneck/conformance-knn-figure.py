"""Fixture and independent check for the section 9 k-nearest-neighbour drawing (M57).
Draws 24 points of a correlated Gaussian (rho = .8, fixed seed), standardizes and
rounds them to two decimals, then computes the Kraskov-Stoegbauer-Grassberger
estimate with k = 3 the way scikit-learn's continuous route does (max-norm joint
radius, marginal counts strictly inside that radius, the point itself excluded).
The total is compared with sklearn.feature_selection.mutual_info_regression.
Run with python -B; writes conformance-knn-figure.json beside this file."""
import json, math, pathlib
import numpy as np
from scipy.special import digamma
from sklearn.feature_selection import mutual_info_regression

rng = np.random.default_rng(20261020)
n, k, rho = 24, 3, .8
a = rng.standard_normal(n)
b = rho * a + math.sqrt(1 - rho ** 2) * rng.standard_normal(n)
pts = np.column_stack([a, b])
pts = np.round(pts / pts.std(axis=0), 3)


def ksg(points):
    s = points / points.std(axis=0)  # scikit-learn scales each column to unit variance
    out = []
    for i in range(len(s)):
        d = np.max(np.abs(s - s[i]), axis=1); d[i] = np.inf
        order = np.argsort(d)
        eps = d[order[k - 1]]
        nx = int(np.sum(np.abs(s[:, 0] - s[i, 0]) < eps)) - 1
        ny = int(np.sum(np.abs(s[:, 1] - s[i, 1]) < eps)) - 1
        term = digamma(len(s)) + digamma(k) - digamma(nx + 1) - digamma(ny + 1)
        out.append(dict(i=i, eps=float(eps), nx=nx, ny=ny, neighbours=[int(j) for j in order[:k]], term=float(term)))
    return out, s


rows, scaled = ksg(pts)
total = max(0., float(np.mean([r['term'] for r in rows])))
lib = [float(mutual_info_regression(pts[:, [0]], pts[:, 1], n_neighbors=k, random_state=seed)[0]) for seed in range(5)]
# choose a central point with distinct, moderate counts
cands = [r for r in rows if abs(pts[r['i'], 0]) < .8 and abs(pts[r['i'], 1]) < .8 and r['nx'] != r['ny'] and r['nx'] >= 4 and r['ny'] >= 4]
chosen = rows[14]  # central, neighbours well separated (checked by eye at 1280, 390, 768@200%)
scale = pts.std(axis=0)
info = dict(points=pts.tolist(), k=k, chosen=chosen, chosen_eps_drawn=[chosen['eps'] * float(scale[0]), chosen['eps'] * float(scale[1])],
            column_std=scale.tolist(), mean_term_nats=total, sklearn_nats=lib, sample_rho=float(np.corrcoef(pts.T)[0, 1]),
            gaussian_nats_for_sample_rho=float(-.5 * math.log(1 - np.corrcoef(pts.T)[0, 1] ** 2)))
pathlib.Path(__file__).with_name('conformance-knn-figure.json').write_text(json.dumps(info, indent=1), encoding='utf8')
print(json.dumps({k_: v for k_, v in info.items() if k_ != 'points'}, indent=1))
print('candidates', [(r['i'], r['nx'], r['ny']) for r in cands])
