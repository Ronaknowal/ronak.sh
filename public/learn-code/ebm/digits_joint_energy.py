"""One network, two trainings: as a digit classifier only, and as a classifier whose logits are also an energy."""
import json
import math

import numpy as np
import torch
from sklearn.datasets import load_digits
from torch import nn

torch.set_num_threads(1)
torch.set_flush_denormal(True)
STEPS, SEEDS, BLUR, ETA = 6000, 3, 0.15, 0.02                       # BLUR: normal noise added to every picture

digits = load_digits()
order = np.random.default_rng(0).permutation(len(digits.data))      # 1,257 training, 269 validation, 271 test digits
cut = int(0.70 * len(order)), int(0.70 * len(order)) + int(0.15 * len(order))
X, Y = torch.tensor(digits.data / 8 - 1, dtype=torch.float32), torch.tensor(digits.target)
TRAIN, TEST = np.sort(order[:cut[0]]), np.sort(order[cut[1]:])


class Classifier(nn.Module):
    def __init__(self, hidden=128):
        super().__init__()
        self.a, self.b, self.c = nn.Linear(64, hidden), nn.Linear(hidden, hidden), nn.Linear(hidden, 10)

    def forward(self, x):
        silu = nn.functional.silu
        return self.c(silu(self.b(silu(self.a(x)))))

    def energy(self, x):
        """-log of the summed exponentials of the ten logits, plus a bowl that keeps Z finite."""
        return -torch.logsumexp(self(x), 1) + 0.5 * (x ** 2).sum(1)

    @torch.no_grad()
    def slope(self, x):
        u = self.a(x)
        s = torch.sigmoid(u)
        h = u * s
        v = self.b(h)
        r = torch.sigmoid(v)
        k = v * r
        p = torch.softmax(self.c(k), 1)
        return x - ((p @ self.c.weight * (r + k * (1 - r))) @ self.b.weight * (s + h * (1 - s))) @ self.a.weight


def langevin(net, x, steps):
    for _ in range(steps):
        x = x - ETA / 2 * net.slope(x) + math.sqrt(ETA) * torch.randn_like(x)
    return x


def noise(n):
    return 2 * torch.rand(n, 64) - 1


def blurred(rows):
    return X[rows] + BLUR * torch.randn(len(rows), 64)


def train(joint, seed, batch=64):
    torch.manual_seed(seed)
    net, rng = Classifier(), np.random.default_rng(seed + 1)
    opt = torch.optim.Adam(net.parameters(), lr=1e-3)
    schedule = torch.optim.lr_scheduler.CosineAnnealingLR(opt, STEPS)
    kept = noise(2000)                                              # chains carried from one update to the next
    for _ in range(STEPS):
        rows = TRAIN[rng.integers(0, len(TRAIN), batch)]
        x = blurred(rows)
        loss = nn.functional.cross_entropy(net(x), Y[rows])         # -log p(y | x)
        if joint:                                                   # and -log p(x), by data term minus model term
            pick = torch.tensor(rng.integers(0, len(kept), batch))
            start = torch.where(torch.rand(batch, 1) < 0.05, noise(batch), kept[pick])
            kept[pick] = langevin(net, start, 20)
            loss = loss + net.energy(x).mean() - net.energy(kept[pick]).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        schedule.step()
    return net


def nearest(x):
    """Distance from each picture to the closest training digit, averaged."""
    return torch.cdist(x, X[TRAIN]).min(1).values.mean().item()


if __name__ == "__main__":
    torch.manual_seed(77)
    real = blurred(TEST)
    values = X[TRAIN].numpy()
    pixels = np.stack([np.random.default_rng(i).choice(values[:, i], 271) for i in range(64)], 1)
    pixels = torch.tensor(pixels) + BLUR * torch.randn(271, 64)
    print("mean distance to the nearest training digit")
    print(f"  test digits with the same blur          {nearest(real):.2f}")
    print(f"  every pixel drawn from its own histogram {nearest(pixels):.2f}")
    print(f"  uniform noise                           {nearest(noise(271)):.2f}\n")
    print("training          seed  test accuracy  distance of 200 chains from noise after 20 / 500 / 10,000 steps", flush=True)
    pictures = {"test digits": real[:10].tolist()}
    for joint, name in ((False, "classifier only"), (True, "classifier+energy")):
        for seed in range(SEEDS):
            net = train(joint, seed)
            with torch.no_grad():
                accuracy = (net(X[TEST]).argmax(1) == Y[TEST]).float().mean().item()
            torch.manual_seed(500 + seed)
            x, done, row = noise(200), 0, []
            for stop in (20, 500, 10_000):
                x, done = langevin(net, x, stop - done), stop
                row.append(nearest(x))
                if seed == 0:
                    pictures[f"{name}, {stop}"] = x[:10].tolist()
            print(f"{name:17s}  {seed}     {accuracy:.3f}          " + " / ".join(f"{r:.2f}" for r in row), flush=True)
    round3 = lambda rows: [[round(v, 2) for v in p] for p in rows]
    with open("digit_chains.json", "w") as f:
        json.dump({k: round3(v) for k, v in pictures.items()}, f, separators=(",", ":"))
