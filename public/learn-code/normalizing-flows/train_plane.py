"""RealNVP on two crescents in the plane, where the true density is known, with three numerical checks."""
import json
import math
import time

import numpy as np
import torch

from flow_common import RealNVP

torch.set_num_threads(1)
SD = 0.12
MASKS = lambda layers: [torch.tensor([1, 0]) if k % 2 == 0 else torch.tensor([0, 1]) for k in range(layers)]


def crescents(n, rng):
    a, upper = rng.uniform(0, math.pi, n), rng.random(n) < 0.5
    x = np.where(upper, np.cos(a) - 0.5, 0.5 - np.cos(a))
    y = np.where(upper, np.sin(a) - 0.25, 0.25 - np.sin(a))
    return np.stack([x, y], 1) + SD * rng.standard_normal((n, 2))


def true_log_density(X, m=1000):
    """The average of m normal bumps along each crescent."""
    a = (np.arange(m) + 0.5) * math.pi / m
    c = np.concatenate([np.stack([np.cos(a) - 0.5, np.sin(a) - 0.25], 1), np.stack([0.5 - np.cos(a), 0.25 - np.sin(a)], 1)])
    d2 = np.concatenate([((q[:, None] - c[None]) ** 2).sum(-1) for q in np.array_split(X, max(1, len(X) // 250))])
    return np.log(np.exp(-0.5 * d2 / SD ** 2).mean(1)) - math.log(2 * math.pi * SD ** 2)


def fit(draw, layers, steps, seed=0, hidden=24):
    torch.manual_seed(seed)
    flow, rng = RealNVP(MASKS(layers), hidden), np.random.default_rng(seed + 1)
    opt = torch.optim.Adam(flow.parameters(), lr=5e-3)
    schedule = torch.optim.lr_scheduler.CosineAnnealingLR(opt, steps)
    for _ in range(steps):
        loss = -flow.log_prob(torch.tensor(draw(256, rng), dtype=torch.float32)).mean()
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(flow.parameters(), 10.0)
        opt.step()
        schedule.step()
    return flow.double()                                            # the checks below use double precision


def grid_mass(flow, half, cells):
    """Midpoint rule over [-half, half]^2."""
    g = (np.arange(cells) + 0.5) * 2 * half / cells - half
    G = torch.tensor(np.stack(np.meshgrid(g, g), -1).reshape(-1, 2))
    return sum(flow.log_prob(q).exp().sum().item() for q in G.split(50_000)) * (2 * half / cells) ** 2


if __name__ == "__main__":
    test = crescents(5000, np.random.default_rng(100))
    X = torch.tensor(test)
    truth = true_log_density(test)
    print(f"5,000 test points; mean log density under the true density {truth.mean():.3f}")
    S = np.cov(crescents(200_000, np.random.default_rng(5)).T)
    print(f"best single normal distribution                        {-math.log(2 * math.pi) - 0.5 * math.log(np.linalg.det(S)) - 1:.3f}")
    for layers in (2, 4, 8):
        start = time.time()
        flow = fit(crescents, layers, 4000)
        with torch.no_grad():
            lp = flow.log_prob(X)
            gap = truth - lp.numpy()
            print(f"{layers} coupling layers: {lp.mean():.3f}, short of the truth by {gap.mean():.3f} +/- {gap.std() / math.sqrt(len(gap)):.3f}   ({time.time() - start:.0f} s)", flush=True)
    with torch.no_grad():
        print("\nchecks on the 8-layer flow, double precision")
        z, logdet = flow(X)
        print(f"  x -> z -> x, largest error over 5,000 points: {(flow.inverse(z) - X).abs().max():.1e}")
        worst = 0.0
        for i in range(100):
            J = torch.autograd.functional.jacobian(lambda v: flow(v[None])[0][0], X[i])
            worst = max(worst, abs(torch.linalg.slogdet(J)[1] - logdet[i]).item())
        print(f"  log|det|, sum of s against autograd Jacobian, largest difference over 100 points: {worst:.1e}")
        for half, cells in ((3, 100), (3, 200), (3, 400), (3, 800), (6, 800)):
            print(f"  density summed over [-{half}, {half}]^2 with {cells} x {cells} cells: {grid_mass(flow, half, cells):.6f}")
        half, cells = 2.2, 88
        g = (np.arange(cells) + 0.5) * 2 * half / cells - half
        G = np.stack(np.meshgrid(g, g), -1).reshape(-1, 2)
        layers = [{"keep": k % 2, "W": [np.round(l.net[j].weight.numpy(), 5).tolist() for j in (0, 3, 6)],
                   "b": [np.round(l.net[j].bias.numpy(), 5).tolist() for j in (0, 3, 6)],
                   "scale": np.round(l.scale.numpy(), 5).tolist()} for k, l in enumerate(flow.layers)]
        # weights and test points only: the page recomputes the maps and densities
        json.dump({"layers": layers, "test": np.round(test[:400], 4).tolist(), "sd": SD,
                   "check": {"x": test[0].tolist(), "z": z[0].tolist(), "logdet": logdet[0].item()}}, open("plane_flow.json", "w"), separators=(",", ":"))
