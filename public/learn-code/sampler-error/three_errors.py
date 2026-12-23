"""Split the error of a finished sample into start, model and solver parts.

For every quantile u of the data four end points are computed:
  truth   the u-quantile of the data;
  exact   the exact ODE map applied to the start 80 * z, where z is the u-quantile of a normal;
  fine    the network's own ODE from the same start, solved with 1,024 Heun steps;
  few     the same network and start with a cheap solver.
few - truth = (few - fine) + (fine - exact) + (exact - truth) holds for every sample.
"""
import numpy as np
from scipy.special import ndtri
from net import load
from samplers import SOLVERS, grid, heun, steps_for
from two_bumps import cdf, quantile

u = (np.arange(1000) + 0.5) / 1000
start = 80.0 * ndtri(u)
truth = quantile(u, 0.0)
exact = quantile(cdf(start, 80.0), 0.0)
size = lambda gap: np.mean(np.abs(gap))

print("network   start    model    change in the reference when its steps double")
refs = {}
for name in ("silu-0", "silu-1", "silu-2"):
    D = load(name)
    refs[name] = heun(D, start, grid("karras 7", 1024))[0]
    twice = heun(D, start, grid("karras 7", 2048))[0]
    print(f"{name}    {size(exact - truth):.4f}   {size(refs[name] - exact):.4f}   {size(twice - refs[name]):.6f}")

D, fine = load("silu-0"), refs["silu-0"]
print("\nsilu-0, Karras grid, mean absolute gap")
print("calls    Euler solver  total     2M solver  total")
for calls in (7, 15, 31, 63, 127):
    row = f"{calls:<8d}"
    for solver in ("euler", "2M"):
        few = SOLVERS[solver](D, start, grid("karras 7", steps_for(solver, calls)))[0]
        row += f" {size(few - fine):<12.4f} {size(few - truth):<9.4f}"
    print(row.rstrip())

print(f"fine run, total {size(fine - truth):.4f}")
for name, gap in (("start", exact - truth), ("model", fine - exact)):
    k = np.argmax(np.abs(gap))
    print(f"largest {name} error of one sample: {np.abs(gap[k]):.3f} at u = {u[k]:.4f}")

i = 700
few = SOLVERS["euler"](D, start, grid("karras 7", 15))[0]
print(f"\none sample, u = {u[i]:.4f}, Euler with 15 calls: few-step value {few[i]:.4f}, truth {truth[i]:.4f}")
print(f"  solver {few[i] - fine[i]:+.4f}   model {fine[i] - exact[i]:+.4f}   start {exact[i] - truth[i]:+.4f}   sum {few[i] - truth[i]:+.4f}")
