"""Learn from sock photographs by finding the partner. One drawer, on the processor.

python contrast.py            SimCLR with 1 and with 254 strangers, beside pixels and an untrained encoder
python contrast.py list       the same encoder with batches of 32 and a list of 1,024 old keys (MoCo)
"""
import copy
import sys
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
import ssl_eval
from socks import Drawer

SHOTS = 10


def encoder():
    return nn.Sequential(nn.Linear(768, 256), nn.ReLU(), nn.Linear(256, 64), nn.ReLU())


def head():
    return nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 32))


def simclr_loss(z1, z2, tau, strangers=None):
    """Every one of the 2B photographs looks for its partner. strangers: use only so many per row."""
    B = len(z1)
    z = F.normalize(torch.cat([z1, z2]), dim=1)                    # (2B, 32), length 1
    table = z @ z.T / tau                                          # (2B, 2B) similarities
    itself = torch.eye(2 * B, dtype=torch.bool)
    partner = torch.cat([torch.arange(B) + B, torch.arange(B)])    # row 0 looks for column B
    out = itself.clone()
    if strangers:
        order = torch.rand(2 * B, 2 * B).masked_fill(itself, 9)
        order[torch.arange(2 * B), partner] = -1                   # the partner always stays
        out |= order.argsort(1).argsort(1) > strangers
    return F.cross_entropy(table.masked_fill(out, -torch.inf), partner)


def list_loss(query, key, keys, tau):
    """One partner (fresh key) and a list of old keys. No gradient reaches a key."""
    query = F.normalize(query, dim=1)
    partner = (query * key).sum(1, keepdim=True)                   # (B, 1)
    strangers = query @ keys.T.clone()                             # (B, length); a copy, see train_list
    return F.cross_entropy(torch.cat([partner, strangers], 1) / tau, torch.zeros(len(query), dtype=torch.long))


@torch.no_grad()
def follow(slow, fast, m):
    for a, b in zip(slow.parameters(), fast.parameters()):
        a.mul_(m).add_(b, alpha=1 - m)


def rows(pictures):
    return torch.from_numpy(pictures.reshape(len(pictures), -1)) * 3 - 0.8


def photographs(drawer, rng):
    return torch.stack([rows(drawer.view(np.arange(drawer.pairs), rng)[0]) for _ in range(SHOTS)], 1)


def two_views(bank, B, rng):
    who = rng.choice(len(bank), B, replace=False)
    a = rng.integers(0, SHOTS, B)
    b = (a + rng.integers(1, SHOTS, B)) % SHOTS                    # never the same photograph twice
    return bank[who, a], bank[who, b]


def train(bank, steps=1500, B=128, tau=0.1, rate=1e-3, strangers=None, seed=0):
    torch.manual_seed(seed)
    rng = np.random.default_rng(seed)
    f, g = encoder(), head()
    optimiser = torch.optim.AdamW([*f.parameters(), *g.parameters()], rate, weight_decay=1e-4)
    plan = torch.optim.lr_scheduler.CosineAnnealingLR(optimiser, steps)
    for step in range(steps):
        x1, x2 = two_views(bank, B, rng)
        loss = simclr_loss(g(f(x1)), g(f(x2)), tau, strangers)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        plan.step()
    return f, loss.item()


def train_list(bank, length=1024, m=0.99, steps=8000, B=32, tau=0.1, rate=1e-3, seed=0):
    torch.manual_seed(seed)
    rng = np.random.default_rng(seed)
    f, g = encoder(), head()
    fast = nn.Sequential(f, g)
    slow = copy.deepcopy(fast).requires_grad_(False)               # never handed to the optimiser
    keys, place = F.normalize(torch.randn(length, 32), dim=1), 0
    optimiser = torch.optim.AdamW(fast.parameters(), rate, weight_decay=1e-4)
    plan = torch.optim.lr_scheduler.CosineAnnealingLR(optimiser, steps)
    for step in range(steps):
        x1, x2 = two_views(bank, B, rng)
        query = fast(x1)
        follow(slow, fast, m)
        with torch.no_grad():
            key = F.normalize(slow(x2), dim=1)
        loss = list_loss(query, key, keys, tau)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        plan.step()
        keys[(place + torch.arange(B)) % length] = key             # the oldest keys leave
        place = (place + B) % length
    return f, loss.item()


def measure(name, f, sets, loss=None):
    (shots, y), (val, y_val), (test, y_test) = sets
    with torch.no_grad():
        many, val, test = f(shots.flatten(0, 1)).double().numpy(), f(val).double().numpy(), f(test).double().numpy()
    shots = many.reshape(len(shots), SHOTS, -1)
    scores = []
    for take in (ssl_eval.few_label_draws(y, np.arange(len(y)), 5, 1, 0)[0], np.arange(len(y))):
        said = ssl_eval.linear_probe(shots[take].reshape(-1, shots.shape[2]), np.repeat(y[take], SHOTS), test, val, y_val)
        scores.append(np.mean(said == y_test))
    print(f"{name:26s} {scores[0]:.3f} {scores[1]:.3f}  " + ("" if loss is None else f"{loss:.3f}"), flush=True)


if __name__ == "__main__":
    torch.set_num_threads(1)
    rng = np.random.default_rng(1)
    drawers = Drawer(3000, 0), Drawer(1200, 1), Drawer(600, 2), Drawer(1500, 3)      # different pairs in each
    bank, shots = photographs(drawers[0], rng), photographs(drawers[1], rng)
    sets = [(shots, drawers[1].design)] + [(rows(d.view(np.arange(d.pairs), rng)[0]), d.design) for d in drawers[2:]]
    print("share of designs read      5 lab. 50 lab. last loss")
    measure("raw pixels", nn.Identity(), sets)
    torch.manual_seed(0)
    measure("untrained encoder", encoder(), sets)
    if "list" in sys.argv:
        for length in (32, 1024):
            f, loss = train_list(bank, length)
            measure(f"list of {length} keys", f, sets, loss)
    else:
        for n in (1, 254):
            f, loss = train(bank, strangers=None if n == 254 else n)
            measure(f"{n} stranger" + "s" * (n > 1), f, sets, loss)
