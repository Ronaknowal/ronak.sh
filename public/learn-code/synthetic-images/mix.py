"""Train one small network on a chosen mixture of real and drawn digits, and score it on real ones.

python mix.py              needs draw.py, real.py and optdigits.tra; runs on a processor"""
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import WeightedRandomSampler

from draw import SECOND, many
from real import load, split

torch.set_num_threads(4)


def mixed_batches(real, made, share, steps, batch=64, seed=0):
    """In every batch round(share x batch) drawn digits, the rest real. Both are picked at random, with replacement."""
    g = torch.Generator().manual_seed(seed)
    n_made = round(share * batch)
    for _ in range(steps):
        i = torch.randint(len(real[1]), (batch - n_made,), generator=g)
        j = torch.randint(len(made[1]), (n_made,), generator=g)
        yield torch.cat([real[0][i], made[0][j]]), torch.cat([real[1][i], made[1][j]])


def train(batches, width=16, rate=.002, seed=0):
    torch.manual_seed(seed)
    net = nn.Sequential(nn.Conv2d(1, width, 3, padding=1), nn.ReLU(), nn.Conv2d(width, 2 * width, 3, padding=1), nn.ReLU(),
                        nn.MaxPool2d(2), nn.Flatten(), nn.Dropout(.3), nn.Linear(32 * width, 10))
    optimiser = torch.optim.AdamW(net.parameters(), rate)
    for x, y in batches:
        loss = F.cross_entropy(net(x.view(-1, 1, 8, 8) / 16), y)
        optimiser.zero_grad(); loss.backward(); optimiser.step()
    return net.eval()


@torch.inference_mode()
def right(net, x, y):
    return float((net(x.view(-1, 1, 8, 8) / 16).argmax(1) == y).float().mean())


if __name__ == "__main__":
    x, y = load("tra")
    look, develop, few, _ = split(y)
    pair = lambda a, b: (torch.tensor(a).float(), torch.tensor(b))
    real, made, ask = pair(x[few[0]], y[few[0]]), pair(*many(4000, 31, SECOND)), pair(x[develop], y[develop])

    print("share of drawn digits   drawn per batch   right on 200 real development digits (3 starts)")
    for share in (0, .5, 1):
        scores = [right(train(mixed_batches(real, made, share, 300, seed=s), seed=s), *ask) for s in range(3)]
        print(f"{share:12.2f} {round(share * 64):20} {'':10}", " ".join(f"{s:.3f}" for s in scores))

    # the ordinary tool: one weight per picture, so that half of the picks are drawn digits on average
    weight = torch.cat([torch.full((50,), .5 / 50), torch.full((4000,), .5 / 4000)])
    picks = torch.tensor(list(WeightedRandomSampler(weight, 64 * 300, generator=torch.Generator().manual_seed(0)))).view(300, 64)
    n = (picks >= 50).sum(1)
    print(f"\nWeightedRandomSampler at half: {n.float().mean():.1f} drawn digits per batch on average, from {n.min()} to {n.max()}")
