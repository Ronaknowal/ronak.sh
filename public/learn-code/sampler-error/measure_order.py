"""Measure the order of a solver, then the ways the measurement breaks."""
import numpy as np
from scipy.special import ndtri
from net import load
from samplers import SOLVERS, dpmpp_2s, euler, grid, heun
from two_bumps import cdf, denoiser, quantile


def table(title, ns, rows):
    print("\n" + title)
    print("steps      " + "".join(f"{n:>10d}" for n in ns))
    for name, errors in rows:
        print(f"{name:11s}" + "".join(f"{e:10.1e}" for e in errors))
        print("  order    " + " " * 10 + "".join(f"{np.log2(a / b):10.2f}" for a, b in zip(errors, errors[1:])))


def rk4(D, x, sigmas):
    """The classical fourth-order Runge-Kutta step on dx/dlam = D - x."""
    for s, s1 in zip(sigmas[:-1], sigmas[1:]):
        h, mid = np.log(s / s1), np.sqrt(s * s1)
        f = lambda y, level: D(y, level) - y
        a = f(x, s)
        b = f(x + h / 2 * a, mid)
        c = f(x + h / 2 * b, mid)
        d = f(x + h * c, s1)
        x = x + h / 6 * (a + 2 * b + 2 * c + d)
    return x, 0


# one step from the same point, halving the step in log sigma
x0, s0 = np.array([0.6]), 1.0
print("one step from x = 0.6 at sigma = 1: error, and the power of h it follows")
for name, f in (("euler", euler), ("heun", heun), ("2S", dpmpp_2s)):
    e = [abs(f(denoiser, x0, [s0, s0 * np.exp(-h)])[0] - quantile(cdf(x0, s0), s0 * np.exp(-h)))[0] for h in (0.4, 0.2, 0.1, 0.05, 0.025)]
    print(f"  {name:6s}" + "".join(f"{v:10.1e}" for v in e) + "   powers " + " ".join(f"{np.log2(a / b):.2f}" for a, b in zip(e, e[1:])))

u = (np.arange(1000) + 0.5) / 1000
start = 80.0 * ndtri(u)
end = quantile(cdf(start, 80.0), 0.002)
ns = (8, 16, 32, 64, 128, 256)
runs = {name: [np.abs(f(denoiser, start, grid("karras 7", n, zero=False))[0] - end) for n in ns] for name, f in SOLVERS.items()}
table("whole path, sigma 80 to 0.002, Karras grid, exact denoiser: median error over 1,000 starts", ns,
      [(k, [np.median(e) for e in v]) for k, v in runs.items()])
table("the same runs: root-mean-square error", ns, [(k, [np.sqrt(np.mean(e**2)) for e in v]) for k, v in runs.items()])
wrong = [100 * np.mean(e > 0.5) for e in runs["2M"]]
print("2M: share of starts more than 0.5 from their true end, %: " + ", ".join(f"{w:.1f}" for w in wrong))
for name in ("euler", "2S", "2M"):
    print(f"{name}: largest error of one start: " + ", ".join(f"{e.max():.2f}" for e in runs[name]))

truth0 = quantile(cdf(start, 80.0), 0.0)
rows = []
for smin in (0.05, 0.002):
    rows.append((f"to {smin:g}", [np.median(np.abs(heun(denoiser, start, grid("karras 7", n, smin=smin))[0] - truth0)) for n in ns]))
table("Heun with a final step to sigma = 0 from a fixed last level: median error", ns, rows)

# kinks and jumps in the network, on the smooth middle of the path
x = quantile((np.arange(200) + 0.5) / 200, 3.0)
levels = lambda n: np.exp(np.linspace(np.log(3.0), np.log(0.1), n + 1))
known = np.exp(np.linspace(np.log(0.002), np.log(80.0), 100))
smooth = load("silu-0")
rounded = lambda y, s: smooth(y, known[np.argmin(np.abs(np.log(known / s)))])
ns = (4, 8, 16, 32, 64, 128, 256)
rows = []
for name, D in (("smooth", smooth), ("kinks", load("relu-0")), ("jumps", rounded)):
    ref = rk4(D, x, levels(8192))[0]
    rows.append((name, [np.median(np.abs(rk4(D, x, levels(n))[0] - ref)) for n in ns]))
table("fourth-order Runge-Kutta on three networks, sigma 3 to 0.1: median error", ns, rows)

kinked = load("relu-0")
ref = rk4(kinked, x, levels(8192))[0]
ns = (16, 32, 64, 128, 256)
table("the solvers of the lesson on the network with kinks: median error", ns,
      [(k, [np.median(np.abs(f(kinked, x, levels(n))[0] - ref)) for n in ns]) for k, f in SOLVERS.items()])
