"""Pilot 4b: repair for grid spikes at 1 ms - solve the decoders on the rates the grid code really gives."""
import sys, time
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from nef import ensemble, rates, decoders, spike_counts

t0 = time.process_time()
f = lambda x: x ** 2
xt = np.linspace(-1, 1, 41)
m = 200
xs = np.linspace(-1, 1, m)
for n in [100, 300]:
    for seed in [1, 2]:
        g, b, e = ensemble(n, seed)
        d, _, _ = decoders(g, b, e, f)
        Jev = g[None, :] * e[None, :] * xs[:, None] + b[None, :]
        A_grid = spike_counts(Jev, 1e-3, 4.2, "grid")          # measured grid rates at the evaluation points
        sigma = 0.1 * A_grid.max()
        G = A_grid.T @ A_grid; G[np.diag_indices_from(G)] += m * sigma ** 2
        d_rep = np.linalg.solve(G, A_grid.T @ f(xs))
        J = g[None, :] * e[None, :] * xt[:, None] + b[None, :]
        r_grid = spike_counts(J, 1e-3, 2.2, "grid")
        r_sub = spike_counts(J, 1e-3, 2.2, "sub")
        rm = lambda r, dd: np.sqrt(np.mean((r @ dd - f(xt)) ** 2))
        print(f"n {n} seed {seed}: sub {rm(r_sub, d):.4f}  grid {rm(r_grid, d):.4f}  grid+repaired decoders {rm(r_grid, d_rep):.4f}")
        sys.stdout.flush()
print("cpu s", round(time.process_time() - t0, 1))
