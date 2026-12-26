"""A small network reads three readings and writes its belief about the habit: one bell or two.

It is trained on past clocks by the log score of their result after 30 days. It is handed the mean
and the spread of the readings and the wobble of a day. Nobody tells it how many makers there are.
"""
import math
import numpy as np
import torch
from books import past_habits
from clocks import CELL, DAYS, MEANS, READINGS, mark, two_makers

DECAYS, FOLDS = (0.0, 0.3, 1.0, 3.0), 5      # how strongly the weights are pulled to zero
EVERY, STEPS, RATE, UNITS = 25, 1500, 0.01, 16


def features(m, s):
    return torch.stack([m / 2, torch.log(s)], 1)


class Net(torch.nn.Module):
    """`copies` networks side by side, each with its own weights."""
    def __init__(self, bells, copies):
        super().__init__()
        self.bells = bells
        new = lambda *shape: torch.nn.Parameter(torch.randn(copies, *shape))
        self.a, self.b = new(2, UNITS), new(1, UNITS)
        self.c, self.d = torch.nn.Parameter(torch.randn(copies, UNITS, 3 * bells) / 4), new(1, 3 * bells)

    def forward(self, z):
        out = torch.tanh(z @ self.a + self.b) @ self.c + self.d
        share, middle, spread = out.split(self.bells, 2)
        return torch.log_softmax(share, 2), 2 * middle, torch.exp(spread)


def score(net, z, off, wobble):
    share, habit, spread = net(z)
    var = DAYS**2 * spread**2 + DAYS * wobble**2
    logs = share - (off[:, None] - DAYS * habit)**2 / (2 * var) - torch.log(2 * math.pi * var) / 2
    return torch.logsumexp(logs, 2)                        # one row for each network, one column for each clock


def train(net, decays, z, off, wobble, steps, used=None):
    """Adam steps; the pull to zero is applied apart from the gradient.
    `used` says which clocks each network learns from; it is then scored on the others as it goes."""
    pull = 1 - RATE * torch.as_tensor(decays)[:, None, None]
    optimiser, seen = torch.optim.Adam(net.parameters(), RATE), []
    share = torch.ones(1, len(off)) if used is None else used
    share = share / share.sum(1, keepdim=True)
    for step in range(steps + 1):
        logs = score(net, z, off, wobble)
        if used is not None and step % EVERY == 0:
            seen.append(((1 - used) * logs.detach()).sum(1))
        optimiser.zero_grad()
        (-(share * logs).sum()).backward()
        optimiser.step()
        with torch.no_grad():
            net.a *= pull
            net.c *= pull
    return seen


def learn(x, off, bells, seed, steps=STEPS):
    """Choose decay and number of steps inside the book, then learn from the whole book.
    In a small book each fifth is hidden once; in a book of 1,000 one hidden fifth is enough."""
    wobble = past_habits(x, off)[1]
    z = features(torch.tensor(x.mean(1)), torch.tensor(x.std(1, ddof=1)))
    off, fold = torch.tensor(off), torch.arange(len(x)) % FOLDS
    folds = FOLDS if len(x) < 1000 else 1
    used = torch.stack([(fold != f).double() for f in range(folds)]).repeat(len(DECAYS), 1)
    decays = torch.tensor(DECAYS).repeat_interleave(folds)
    torch.manual_seed(seed)
    seen = torch.stack(train(Net(bells, len(decays)), decays, z, off, wobble, steps, used))
    total = seen.reshape(len(seen), len(DECAYS), folds).sum(2)
    best = int(total.argmax())
    stop, decay = best // len(DECAYS) * EVERY, DECAYS[best % len(DECAYS)]
    torch.manual_seed(seed)
    net = Net(bells, 1)
    train(net, (decay,), z, off, wobble, max(0, stop - 1))
    return net, wobble, stop, decay


def write_belief(net, wobble, m, s):
    with torch.no_grad():
        share, habit, spread = (v[0].numpy() for v in net(features(torch.tensor(m), torch.tensor(s))))
    return np.exp(share), DAYS * habit, np.sqrt(DAYS**2 * spread**2 + DAYS * wobble**2)


# The spread of three readings says nothing about the habit, but the network may use it: average over 8 equal parts.
SPREADS = 2.0 * np.sqrt(-np.log(1 - (np.arange(8) + 0.5) / 8))


def mark_net(net, wobble):
    marks = [mark(write_belief(net, wobble, MEANS, np.full_like(MEANS, s)), two_makers(MEANS)) for s in SPREADS]
    return tuple(np.mean([m[k] for m in marks], axis=0) for k in range(3))


torch.set_default_dtype(torch.float64)
torch.set_num_threads(1)
