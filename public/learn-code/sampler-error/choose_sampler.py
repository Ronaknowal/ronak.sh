"""Choose a sampler and a step count for a frozen denoiser, using only the denoiser.

No exact answer is used. The reference is a fine run of the same network from the same starts, and it is
checked by doubling its own steps with a second solver. The winner is picked on one set of starts and
its error is reported on another.
"""
import numpy as np
from net import load
from samplers import SOLVERS, grid, heun, dpmpp_2m, steps_for

D = load("silu-0")
TOLERANCE = 0.01
size = lambda gap: np.mean(np.abs(gap))


def reference(starts):
    a = heun(D, starts, grid("karras 7", 512))[0]
    b = dpmpp_2m(D, starts, grid("even log sigma", 1024))[0]
    return a, size(a - b)


pick = 80.0 * np.random.default_rng(1).standard_normal(500)
report = 80.0 * np.random.default_rng(2).standard_normal(500)
ref, doubt = reference(pick)
print(f"tolerance {TOLERANCE}; the two reference runs differ by {doubt:.6f} on average")
print("\ncalls  " + "".join(f"{k + ', ' + g:>22s}" for k in SOLVERS for g in ("karras 7",)) + f"{'2M, even log sigma':>22s}")
found = None
for calls in (7, 11, 15, 19, 23, 27, 31, 39, 47, 63):
    row = []
    for solver, g in [(k, "karras 7") for k in SOLVERS] + [("2M", "even log sigma")]:
        e = size(SOLVERS[solver](D, pick, grid(g, steps_for(solver, calls)))[0] - ref)
        row.append(e)
        if e <= TOLERANCE and (found is None or (found[0] == calls and e < found[3])):
            found = (calls, solver, g, e)
    print(f"{calls:<7d}" + "".join(f"{e:22.4f}" for e in row))
calls, solver, g, e = found
ref2, _ = reference(report)
gaps = np.abs(SOLVERS[solver](D, report, grid(g, steps_for(solver, calls)))[0] - ref2)
print(f"\nchosen: {solver} on the {g} grid, {calls} calls")
print(f"on fresh starts: mean gap {gaps.mean():.4f}, median {np.median(gaps):.4f}, 99th percentile {np.quantile(gaps, 0.99):.4f}, largest {gaps.max():.4f}")
