"""Does a random network's copy notice a new place, when the observation has loud dials that mean nothing?

16 dials: 8 loud ones (about 200, spread 30) say nothing about the place, 8 quiet ones (spread 0.5) say where we are.
The copy learns on places 0 to 9. A new place is one of 10 to 19. 10 runs for each way of scaling.

    python scaling.py [first seed]
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import sys
import numpy as np
import torch

torch.set_num_threads(1)


def net(gen):
    m = torch.nn.Sequential(torch.nn.Linear(16, 64), torch.nn.ReLU(), torch.nn.Linear(64, 16))
    for layer in (m[0], m[2]):
        torch.nn.init.orthogonal_(layer.weight, 2 ** 0.5, generator=gen)
        torch.nn.init.zeros_(layer.bias)
    return m


def run(seed, way):
    gen, rng = torch.Generator().manual_seed(seed), np.random.default_rng(seed)
    places = rng.normal(size=(20, 8)) * 0.5

    def dials(which, n):
        p = rng.choice(which, n)
        return np.concatenate([200 + 30 * rng.normal(size=(n, 8)), places[p] + 0.02 * rng.normal(size=(n, 8))], 1)

    known, new = np.arange(10), np.arange(10, 20)
    seen = dials(known, 4000)
    mean, spread = seen.mean(0), seen.std(0)
    scale = {"raw": lambda x: x, "divided by 255": lambda x: x / 255, "whitened": lambda x: np.clip((x - mean) / spread, -5, 5)}[way]
    tensor = lambda x: torch.tensor(scale(x), dtype=torch.float32)
    f_fix, f_w = net(gen), net(gen)
    optimiser, x = torch.optim.Adam(f_w.parameters(), 1e-3), tensor(seen)
    for _ in range(1500):
        batch = x[torch.from_numpy(rng.integers(4000, size=64))]
        loss = ((f_w(batch) - f_fix(batch).detach()) ** 2).mean()
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()

    def error(which):
        with torch.no_grad():
            z = tensor(dials(which, 2000))
            return ((f_w(z) - f_fix(z)) ** 2).mean(1).numpy()

    a, b = error(known), error(new)
    return (b[:, None] > a[None]).mean(), b.mean() / a.mean()


if __name__ == "__main__":
    first = int(sys.argv[1]) if len(sys.argv) > 1 else 100
    print("chance that a new place has the larger error; mean error new / known")
    for way in ("raw", "divided by 255", "whitened"):
        r = np.array([run(seed, way) for seed in range(first, first + 10)])
        print(f"{way:15s} median {np.median(r[:, 0]):.2f}, runs {r[:, 0].min():.2f} to {r[:, 0].max():.2f}; ratio {np.median(r[:, 1]):.2f}", flush=True)
