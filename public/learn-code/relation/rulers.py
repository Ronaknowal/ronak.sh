"""Rulers: give a question q and an example e a score. A larger score means "they belong together".

Every ruler takes questions [cards, A, d] and examples [cards, N, d] and returns scores [cards, A, N].
torch.sigmoid turns a score into a number between 0 and 1.
"""
import math

import torch
import torch.nn as nn
import torch.nn.functional as F


def small_network(*sizes):
    layers = []
    for wide, next_wide in zip(sizes, sizes[1:]):
        layers += [nn.Linear(wide, next_wide), nn.ReLU()]
    return nn.Sequential(*layers[:-1])


def squared_distance(q, e):
    return torch.cdist(q, e).square()


def pairs(q, e):
    """Every question beside every example of its card: two tables [cards, A, N, d]."""
    size = (*q.shape[:2], *e.shape[1:])
    return q[:, :, None].expand(size), e[:, None].expand(size)


class Zero(nn.Module):
    """A distance has no natural "yes". This adds a free zero point and a free scale."""
    def __init__(self):
        super().__init__()
        self.zero, self.scale = nn.Parameter(torch.tensor(1.0)), nn.Parameter(torch.tensor(1.0))

    def forward(self, distance):
        return self.zero - self.scale * distance


class Weights(nn.Module):
    """One weight for each number; with shift=True also a fixed amount added to each number of the question."""
    def __init__(self, d, shift=False):
        super().__init__()
        self.w, self.answer = nn.Parameter(torch.ones(d)), Zero()
        self.shift = nn.Parameter(torch.zeros(d), requires_grad=shift)

    def forward(self, q, e):
        return self.answer(squared_distance((q + self.shift) * self.w, e * self.w))


class Matrix(nn.Module):
    """Every number may be mixed with every other before the distance is taken."""
    def __init__(self, d):
        super().__init__()
        self.W, self.answer = nn.Parameter(torch.eye(d)), Zero()

    def forward(self, q, e):
        return self.answer(squared_distance(q @ self.W, e @ self.W))


class TwoSided(nn.Module):
    """Separate weights for "question above example" and "question below", for the gap and for its square."""
    def __init__(self, d):
        super().__init__()
        self.plain, self.square = nn.Parameter(torch.zeros(2, d)), nn.Parameter(torch.ones(2, d))
        self.zero = nn.Parameter(torch.tensor(1.0))

    def forward(self, q, e):
        q, e = pairs(q, e)
        above, below = (q - e).clamp_min(0), (e - q).clamp_min(0)
        cost = sum(g @ self.plain[i] + g.square() @ self.square[i] for i, g in enumerate((above, below)))
        return self.zero - cost


class EachAlone(nn.Module):
    """A network describes each thing alone, then a plain distance. two=True: another network for examples."""
    def __init__(self, d, two=False, hidden=64, out=40):
        super().__init__()
        self.f = small_network(d, hidden, hidden, out)
        self.g = small_network(d, hidden, hidden, out) if two else self.f
        self.answer = Zero()

    def forward(self, q, e):
        return self.answer(squared_distance(self.f(q), self.g(e)))


class LearnedRuler(nn.Module):
    """One small network looks at question and example together.

    look="joined"  it sees q and e, side by side, as in the paper
    look="helped"  it also sees the size of the gap and the product, number by number
    look="gap"     it sees only q - e
    """
    def __init__(self, d, look="joined", hidden=64):
        super().__init__()
        self.look = look
        self.network = small_network({"joined": 2 * d, "helped": 4 * d, "gap": d}[look], hidden, hidden, 1)

    def forward(self, q, e):
        q, e = pairs(q, e)
        seen = {"joined": (q, e), "helped": (q, e, (q - e).abs(), q * e), "gap": (q - e,)}[self.look]
        return self.network(torch.cat(seen, -1)).squeeze(-1)


ARMS = {"weights": Weights, "weights and shift": lambda d: Weights(d, shift=True), "matrix": Matrix, "two-sided": TwoSided,
        "each alone": EachAlone, "two maps": lambda d: EachAlone(d, two=True),
        "gap only": lambda d: LearnedRuler(d, "gap"), "joined": LearnedRuler, "helped": lambda d: LearnedRuler(d, "helped")}


def loss_of(score, truth, way):
    """truth [cards, A]: which example is the right one."""
    right = F.one_hot(truth, score.shape[-1]).to(score.dtype)
    if way == "squared":                                  # the paper's choice: sigmoid, then squared error
        return (torch.sigmoid(score) - right).square().mean()
    if way == "yes-no":
        return F.binary_cross_entropy_with_logits(score, right)
    return F.cross_entropy(score.flatten(0, 1), truth.flatten())      # "line-up": choose one from the card


def train(ruler, deal, steps, rate, way="squared", decay=0.01):
    """deal() -> q, e, truth. The rate warms up over 50 steps and then falls to 0 along a cosine."""
    optimiser = torch.optim.AdamW([p for p in ruler.parameters() if p.requires_grad], rate, weight_decay=decay)
    for step in range(steps):
        for group in optimiser.param_groups:
            group["lr"] = rate * min(1, (step + 1) / 50) * (1 + math.cos(math.pi * step / steps)) / 2
        q, e, truth = deal()
        loss = loss_of(ruler(q, e), truth, way)
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
    return ruler


def share_right(score, truth):
    return (score.argmax(-1) == truth).float().mean().item()


def yes_no_error(score, truth):
    """One cut-off for all pairs, placed where both kinds of error are equally frequent: that error."""
    own = F.one_hot(truth, score.shape[-1]).bool()
    true, false = score[own].double().sort().values, score[~own].double().sort().values
    refused = torch.arange(len(true), device=score.device) / len(true)                      # cut just below true[i]
    let_in = 1 - torch.searchsorted(false, true) / len(false)
    i = (refused - let_in).abs().argmin()
    return ((refused[i] + let_in[i]) / 2).item()
