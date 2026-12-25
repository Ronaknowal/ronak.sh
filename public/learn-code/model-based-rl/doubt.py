"""Five models, each fitted to its own resample of the data: when do they disagree, and when are they wrong?

First the hedge that gives way 7 times in 10 (exact), then five small networks that predict the
change of the pendulum's speed, ten seeds. Under two minutes.
"""
import json
from pathlib import Path

import numpy as np
import torch

from pendulum import advance

torch.set_num_threads(1)
MEMBERS, POINTS = 5, 400


def pendulum_data(rng, n, slow, fast):
    """States with a speed between slow and fast (either direction), a random push, the change of speed."""
    state = np.stack([rng.uniform(-np.pi, np.pi, n), rng.uniform(slow, fast, n) * rng.choice([-1, 1], n)], 1)
    push = rng.uniform(-2, 2, n)
    nxt, _ = advance(state, push)
    free = np.abs(nxt[:, 1]) < 7.99                    # leave out moves that hit the speed limit
    return state[free], push[free], (nxt - state)[free, 1]


def inputs(state, push, hidden):
    x = np.stack([np.cos(state[:, 0]), np.sin(state[:, 0]), state[:, 1] / 8, 0 * push if hidden else push / 2], 1)
    return torch.tensor(x, dtype=torch.float32)


def fit(seed, hidden):
    rng = np.random.default_rng(seed)
    state, push, change = pendulum_data(rng, POINTS, 0, 2)
    x, y = inputs(state, push, hidden), torch.tensor(change / 0.3, dtype=torch.float32)
    w = [torch.tensor(rng.uniform(-1, 1, (MEMBERS,) + shape) / np.sqrt(n), dtype=torch.float32, requires_grad=True)
         for n, m in ((4, 64), (64, 64), (64, 1)) for shape in ((n, m), (1, m))]

    def members(x):
        for i in (0, 2):
            x = torch.nn.functional.silu(torch.baddbmm(w[i + 1], x, w[i]))
        return torch.baddbmm(w[5], x, w[4])[..., 0]

    own = torch.tensor(rng.integers(0, len(x), (MEMBERS, len(x))))      # each member's resample
    adam = torch.optim.Adam(w, 2e-3)
    for _ in range(1500):
        i = own.gather(1, torch.tensor(rng.integers(0, len(x), (MEMBERS, 64))))
        loss = ((members(x[i]) - y[i]) ** 2).mean(1).sum()
        adam.zero_grad()
        loss.backward()
        adam.step()
    return lambda state, push: 0.3 * members(inputs(state, push, hidden).expand(MEMBERS, -1, 4)).detach().numpy()


if __name__ == "__main__":
    print("The hedge gives way with chance 0.7 and was pushed three times.")
    print(f"  it opened each time with chance {0.7**3:.3f}: every resample says 'always opens', disagreement 0, error 0.3")
    print(f"  it was shut each time with chance {0.3**3:.3f}: every resample says 'never opens', disagreement 0, error 0.7")
    print(f"  spread of one result, for ever: {np.sqrt(0.7 * 0.3):.3f}; doubt about the chance after 10, 100, 1000 pushes:",
          *[f"{np.sqrt(0.21 / n):.3f}" for n in (10, 100, 1000)])
    print("\nFive networks. Error of their mean | their disagreement (both: root of the mean square)")
    print("       all inputs                              push hidden from all  ")
    print("seed   speeds seen     speeds never seen       speeds seen     speeds never seen")
    table = []
    for seed in range(200, 210):
        row = []
        for hidden in (False, True):
            predict = fit(seed, hidden)
            for low, high in ((0, 2), (5, 8)):
                state, push, change = pendulum_data(np.random.default_rng([seed, 9]), 4000, low, high)
                all_five = predict(state, push)
                row += [np.sqrt(((all_five.mean(0) - change) ** 2).mean()), np.sqrt(all_five.var(0, ddof=1).mean())]
        table.append(row)
        print(f"{seed}   " + "         ".join("   ".join(f"{e:.3f} | {d:.3f}" for e, d in zip(p[::2], p[1::2])) for p in (row[:4], row[4:])), flush=True)
    (Path(__file__).parent / "results" / "doubt.json").write_text(json.dumps(np.round(table, 6).tolist()))
    t = np.median(table, 0)
    print("median " + "         ".join("   ".join(f"{e:.3f} | {d:.3f}" for e, d in zip(p[::2], p[1::2])) for p in (t[:4], t[4:])))
