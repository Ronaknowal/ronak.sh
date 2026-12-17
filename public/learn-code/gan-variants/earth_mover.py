"""The earth mover's distance against the Jensen-Shannon divergence on museum visits.

Part 1  W1 and JS between the visit process and a narrow generator, as the generator moves.
Part 2  The best 1-Lipschitz critic for one generator, and which way it pushes each sample.
Part 3  W1 from samples: sorting by hand, the CDF formula, and SciPy.
"""
import numpy as np
from scipy.stats import wasserstein_distance

from variants_common import load_visits, normal_cdf, normal_pdf, visit_cdf, visit_pdf

GRID = np.linspace(-1.0, 6.0, 7001)
DX = GRID[1] - GRID[0]
P, FP = visit_pdf(GRID), visit_cdf(GRID)


def js(q):
    """Jensen-Shannon divergence in nats, by the midpoint rule on GRID."""
    m = 0.5 * (P + q)
    with np.errstate(divide="ignore", invalid="ignore"):
        a = np.where(P > 0, P * np.log(P / m), 0.0)
        b = np.where(q > 0, q * np.log(q / m), 0.0)
    return 0.5 * (a.sum() + b.sum()) * DX


def w1(fq):
    """W1 on the line is the area between the two cumulative distribution functions."""
    return np.abs(FP - fq).sum() * DX


SPREAD = 0.1
print("Part 1. Generator: a normal with spread 0.1 h centred at mu")
print("   mu     W1 (h)    JS (nats)   (log 2 = 0.6931)")
for mu in [1.3, 2.0, 2.5, 3.0, 3.5, 4.5]:
    q, fq = normal_pdf(GRID, mu, SPREAD), normal_cdf(GRID, mu, SPREAD)
    print(f"  {mu:4.1f}   {w1(fq):7.4f}   {js(q):8.4f}")
h = 0.01
for mu in [3.5, 4.5]:
    dw = (w1(normal_cdf(GRID, mu + h, SPREAD)) - w1(normal_cdf(GRID, mu - h, SPREAD))) / (2 * h)
    dj = (js(normal_pdf(GRID, mu + h, SPREAD)) - js(normal_pdf(GRID, mu - h, SPREAD))) / (2 * h)
    print(f"  slope at mu = {mu}: dW1/dmu = {dw:.4f}, dJS/dmu = {dj:.2e}")
print(f"  mean visit duration E_p[x] = {np.sum(GRID * P) * DX:.4f} h")

print("\nPart 2. The best critic for the generator at mu = 1.3")
fq = normal_cdf(GRID, 1.3, SPREAD)
q = normal_pdf(GRID, 1.3, SPREAD)
slope = np.sign(fq - FP)              # f*'(x) = sign(F_q(x) - F_p(x)), so |f*'| = 1
f_star = np.cumsum(slope) * DX
f_star -= np.interp(1.3, GRID, f_star)  # put f*(1.3 h) = 0; a constant does not matter
inside = (GRID > 0.2) & (GRID < 3.0)
turns = GRID[1:][(np.diff(slope) != 0) & inside[1:]]
kink = turns[np.argmin(np.abs(turns - 1.3))]
print(f"  f* turns from slope -1 to +1 at x = {kink:.3f} h")
print(f"  share of generated mass left of the turn (pushed towards quick visits): {np.interp(kink, GRID, fq):.4f}")
print(f"  visit process share below the same point: {np.interp(kink, GRID, FP):.4f}")
for x in [0.75, 1.3, 2.0]:
    print(f"  f*({x}) = {np.interp(x, GRID, f_star):+.4f}")
gap = (np.sum(P * f_star) - np.sum(q * f_star)) * DX
print(f"  E_p f* - E_q f* = {gap:.4f};  W1 from the CDF area = {w1(fq):.4f}")

print("\nPart 3. W1 from samples")
visits = np.array(load_visits()["train"])
rng = np.random.default_rng(3)
fake = rng.normal(1.3, SPREAD, len(visits))
by_sorting = np.mean(np.abs(np.sort(visits) - np.sort(fake)))   # equal sizes: match in order
pts = np.sort(np.concatenate([visits, fake]))
emp_p = np.searchsorted(np.sort(visits), pts[:-1], side="right") / len(visits)
emp_q = np.searchsorted(np.sort(fake), pts[:-1], side="right") / len(fake)
by_cdf = np.sum(np.abs(emp_p - emp_q) * np.diff(pts))
print(f"  128 training visits against 128 generated samples")
print(f"  sorted pairs: {by_sorting:.6f}   CDF area: {by_cdf:.6f}   scipy: {wasserstein_distance(visits, fake):.6f}")
