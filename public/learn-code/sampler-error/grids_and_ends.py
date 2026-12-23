"""Where the steps go, what the last step costs and what the first level leaves behind."""
import numpy as np
from scipy.special import ndtri
from samplers import GRIDS, SOLVERS, grid
from two_bumps import cdf, denoiser, quantile

u = (np.arange(1000) + 0.5) / 1000
start = 80.0 * ndtri(u)
end = quantile(cdf(start, 80.0), 0.0)
size = lambda gap: np.mean(np.abs(gap))

print("grids with 10 levels before 0")
for g in GRIDS:
    print(f"{g:16s}" + " ".join(f"{s:7.3g}" for s in grid(g, 10)))

print("\nshare of the 10 levels in each range of sigma, %: above 5, 5 to 0.1, below 0.1")
for g in GRIDS:
    s = grid(g, 10)[:-1]
    print(f"{g:16s}{100 * np.mean(s > 5):6.0f}{100 * np.mean((s <= 5) & (s >= 0.1)):6.0f}{100 * np.mean(s < 0.1):6.0f}")

print("\nexact denoiser, mean error from the solver alone")
for calls in (15, 31):
    print(f"{calls} calls        " + "".join(f"{k:>9s}" for k in SOLVERS))
    for g in GRIDS:
        n = {k: (calls + 1) // 2 if k in ("heun", "2S") else calls for k in SOLVERS}
        print(f"  {g:16s}" + "".join(f"{size(f(denoiser, start, grid(g, n[k]))[0] - end):9.4f}" for k, f in SOLVERS.items()))

print("\nlast level   error of the final jump to 0 from exact points")
for smin in (0.2, 0.1, 0.05, 0.02, 0.01, 0.002):
    print(f"{smin:<12g} {size(denoiser(quantile(u, smin), smin) - quantile(u, 0.0)):.6f}")

print("\nfirst level  start error, exact map from sigma_max * z")
for smax in (2.0, 5.0, 14.6, 40.0, 80.0, 157.4):
    print(f"{smax:<12g} {size(quantile(cdf(smax * ndtri(u), smax), 0.0) - quantile(u, 0.0)):.4f}")

print("\nsignal left at the first level: mean 0.5 shared by d values, in standard errors of their average")
for smax in (14.6, 157.4):
    print(f"sigma_max {smax:<6g}" + "".join(f"  d = {d}: {0.5 * np.sqrt(d) / smax:.2f}" for d in (1, 4096)))
