"""A recurrent policy for the two bridges, trained on its exact expected return.

python recurrent_policy.py                     prints the summary of the saved runs
python recurrent_policy.py train road-3 2000   trains one run (arm, seed); about 1 minute
python recurrent_policy.py collect             merges runs/*.npz into recurrent_runs.npz
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "2")
import sys
from pathlib import Path

import numpy as np
import torch

from bridges import COST, LOOKS, P, PRIZE, RIVER, ROAD, START, Z

UNITS, RATE, CLIP, KEEP_EVERY = 16, 0.01, 1.0, 50
ARMS = {                                               # (road, steps), one after the other
    "road-0": [(0, 250)],
    "road-3": [(3, 400)],
    "short-road-first": [(0, 150), (3, 250)],
}
SEEDS = range(2000, 2010)
FAILED_BELOW = {"road-0": 16.0, "road-3": 8.0, "short-road-first": 8.0}   # fixed before the runs


def tree():
    """joints[t][i]: chance of the i-th string of t + 1 readings, with north and with south open."""
    level, out = START[None] * Z.T, []
    for _ in range(LOOKS):
        out.append(torch.tensor(level, dtype=torch.float32))
        level = ((level @ P)[:, None] * Z.T[None]).reshape(-1, 2)
    return out


JOINTS = tree()
ONE_HOT = torch.eye(5)


class RecurrentPolicy(torch.nn.Module):
    def __init__(self):
        super().__init__()
        self.memory = torch.nn.GRUCell(5, UNITS)       # h_t from the observation and h_{t-1}
        self.act = torch.nn.Linear(UNITS, 2)           # two scores: wait?  north?

    def see(self, obs, h):
        return self.memory(ONE_HOT[obs].expand(len(h), 5), h)

    def at_the_lamp(self):
        """The memory after every string of readings, one tensor per length."""
        h, out = torch.zeros(1, UNITS), []
        for _ in range(LOOKS):
            readings = ONE_HOT[:3].repeat(len(h), 1)
            h = self.memory(readings, h.repeat_interleave(3, 0))
            out.append(h)
        return out

    def down_the_road(self, h, road):
        for step in range(road):
            h = self.see(RIVER if step == road - 1 else ROAD, h)
        return h


def expected_return(net, road, likelier=False, at_river=None):
    """Sum over all strings of readings of chance times reward: no sampling, no simulator."""
    lamp = net.at_the_lamp()
    river = net.down_the_road(torch.cat(lamp) if at_river is None else at_river, road)
    wait = torch.sigmoid(net.act(torch.cat(lamp))[:, 0])
    north = torch.sigmoid(net.act(river)[:, 1])
    if likelier:                                       # take the likelier act instead of drawing one
        wait, north = (wait > 0.5).float(), (north > 0.5).float()
    sizes = [len(j) for j in JOINTS]
    wait, north = wait.split(sizes), north.split(sizes)
    far = torch.tensor(np.linalg.matrix_power(P, road), dtype=torch.float32)
    still_waiting, total = torch.ones(3), 0.0
    for t, joint in enumerate(JOINTS):
        chance, there = joint.sum(1), joint @ far
        w = wait[t] if t < LOOKS - 1 else torch.zeros_like(chance)     # no look left: it has to leave
        cross = PRIZE * (there[:, 0] - there[:, 1]) * (2 * north[t] - 1) - COST * road * chance
        total = total + (still_waiting * ((1 - w) * cross - w * COST * chance)).sum()
        still_waiting = (still_waiting * w).repeat_interleave(3)
    return total


def flat(net):
    return torch.cat([p.detach().reshape(-1) for p in net.parameters()]).numpy().copy()


def load(vector):
    net = RecurrentPolicy()
    torch.nn.utils.vector_to_parameters(torch.tensor(vector), net.parameters())
    return net


def train(arm, seed):
    torch.manual_seed(seed)
    net = RecurrentPolicy()
    curve, kept = [], [flat(net)]
    for road, steps in ARMS[arm]:
        optimiser = torch.optim.Adam(net.parameters(), RATE)
        for _ in range(steps):
            loss = -expected_return(net, road)
            optimiser.zero_grad()
            loss.backward()
            torch.nn.utils.clip_grad_norm_(net.parameters(), CLIP)
            optimiser.step()
            curve.append(-loss.item())
            if len(curve) % KEEP_EVERY == 0:
                kept.append(flat(net))
    with torch.no_grad():
        score, drawn = expected_return(net, road, likelier=True).item(), expected_return(net, road).item()
    return {"score": score, "drawn": drawn, "curve": np.array(curve, "f4"), "kept": np.array(kept, "f4")}


def iqm(x):
    """Interquartile mean, the mean of the middle half: the lowest and the highest quarter (rounded down) are dropped."""
    x, quarter = np.sort(x, -1), x.shape[-1] // 4
    return x[..., quarter:x.shape[-1] - quarter].mean(-1)


def interval(x, y=None, draws=20_000):
    """95% bootstrap interval over runs, for iqm(x) or for iqm(x) - iqm(y)."""
    rng = np.random.default_rng(0)
    pick = lambda z: iqm(z[rng.integers(len(z), size=(draws, len(z)))])
    return np.quantile(pick(x) if y is None else pick(x) - pick(y), [0.025, 0.975])


def belief_read_off(net):
    """Fit b(north) as a weighted sum of the 16 memory numbers. Returns share explained, largest miss."""
    with torch.no_grad():
        h = torch.cat(net.at_the_lamp()).numpy().astype(float)
    joint = torch.cat(JOINTS).numpy().astype(float)
    chance = joint.sum(1)
    b, X = joint[:, 0] / chance, np.c_[h, np.ones(len(h))]
    root = np.sqrt(chance)[:, None]
    fit = X @ np.linalg.lstsq(X * root, b * root[:, 0], rcond=None)[0]
    mean = (chance * b).sum() / chance.sum()
    return 1 - (chance * (b - fit) ** 2).sum() / (chance * (b - mean) ** 2).sum(), abs(b - fit).max(), b, fit, chance


def summary():
    runs = np.load("recurrent_runs.npz")
    print(f"exact return of the likelier acts, final weights, seeds {SEEDS[0]} to {SEEDS[-1]}")
    for arm in ARMS:
        x = runs[f"{arm}/score"]
        low, high = interval(x)
        print(f"\n{arm}: " + " ".join(f"{v:.2f}" for v in x))
        print(f"  interquartile mean {iqm(x):.3f}, 95% interval {low:.3f} to {high:.3f}, failed {(x < FAILED_BELOW[arm]).sum()} of {len(x)}")
        if arm == "road-0":                            # the arms share their starting weights, seed by seed
            untrained = [belief_read_off(load(k[0])) for k in runs[f"{arm}/kept"]]
        reads = [belief_read_off(load(k[-1])) for k in runs[f"{arm}/kept"]]
        print("  belief read off, share explained: " + " ".join(f"{r[0]:.2f}" for r in reads))
        print("                      largest miss: " + " ".join(f"{r[1]:.2f}" for r in reads))
    assert all(np.array_equal(runs[f"{arm}/kept"][:, 0], runs["road-0/kept"][:, 0]) for arm in ARMS)
    print("\nuntrained networks (the same ten in every arm)")
    print("  belief read off, share explained: " + " ".join(f"{r[0]:.2f}" for r in untrained))
    print("                      largest miss: " + " ".join(f"{r[1]:.2f}" for r in untrained))
    a, b = runs["short-road-first/score"], runs["road-3/score"]
    low, high = interval(a, b)
    print(f"\nshort road first minus direct: {iqm(a) - iqm(b):.3f}, 95% interval {low:.3f} to {high:.3f}")


if __name__ == "__main__":
    torch.set_num_threads(2)
    if sys.argv[1:2] == ["train"]:
        arm, seed = sys.argv[2], int(sys.argv[3])
        Path("runs").mkdir(exist_ok=True)
        run = train(arm, seed)
        np.savez(f"runs/{arm}-{seed}.npz", **run)
        print(arm, seed, round(run["score"], 4), round(run["drawn"], 4))
    elif sys.argv[1:2] == ["collect"]:
        merged = {}
        for arm in ARMS:
            parts = [np.load(f"runs/{arm}-{seed}.npz") for seed in SEEDS]
            for name in ("score", "drawn", "curve", "kept"):
                merged[f"{arm}/{name}"] = np.stack([part[name] for part in parts])
        np.savez_compressed("recurrent_runs.npz", **merged)
    else:
        summary()
