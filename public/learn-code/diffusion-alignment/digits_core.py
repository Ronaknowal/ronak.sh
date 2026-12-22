"""The digit generator, the simulated person who judges it, and the reward model fitted to that
person's choices. The data split and the scores come from the evaluation lesson's metrics_core.py."""
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F
from torch import nn

from align_core import Steps, rollout
from ddpm_core import EpsNet, Schedule, linear_betas, train
from metrics_core import Reader, frechet, load_digit_splits, neighbour_scores

HERE = Path(__file__).resolve().parent
pixels, labels, train_rows, held_rows = load_digit_splits()
known = torch.tensor(pixels[train_rows], dtype=torch.float32)        # 1,257 digits
held = pixels[held_rows]                                             # 540 digits no model was trained on
sched = Schedule(linear_betas(1000))
steps = Steps(sched, 25)
to_image = lambda x: ((x + 1) / 2).clamp(0, 1)                       # model scale [-1, 1] -> grey levels [0, 1]


def base_model():
    """The reference generator: the DDPM lesson's network and loss on the 1,257 training digits."""
    torch.manual_seed(0)
    model = EpsNet(64, 1000, hidden=256, depth=3)
    path = HERE / "base-model.pt"
    if path.exists():
        model.load_state_dict(torch.load(path, weights_only=True))
    else:
        train(model, sched, known * 2 - 1, steps=40000, batch=256, lr=1e-3, seed=1, report=(10000, 20000, 40000))
        torch.save(model.state_dict(), path)
    return model


# ---------------------------------------------------------------- the simulated person
def ink(image):
    return image.mean(1)


def strangeness(image):
    """RMS pixel distance to the nearest training digit."""
    return torch.cdist(image, known).min(1).values / 8


def judge(x):
    """What the simulated person values: bright strokes, as long as the image still looks like a digit."""
    image = to_image(x)
    return INK_VALUE * ink(image) - STRANGE_COST * strangeness(image)


INK_VALUE, STRANGE_COST = 30.0, 60.0


def pairs(model, n, seed):
    """n pairs of generated images and the person's choice: P(a preferred) = sigmoid(judge(a) - judge(b))."""
    g = torch.Generator().manual_seed(seed)
    x = rollout(model, model, steps, 2 * n, 64, g)[-1]
    a, b = x[:n], x[n:]
    a_wins = torch.rand(n, 1, generator=g) < torch.sigmoid(judge(a) - judge(b))[:, None]
    return torch.where(a_wins, a, b), torch.where(a_wins, b, a)


# ---------------------------------------------------------------- the reward model
class RewardModel(nn.Module):
    """64 pixels -> 64 hidden units -> one number."""

    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Linear(64, 1))

    def forward(self, x):
        return self.net(to_image(x))[:, 0]


def fit_reward(winner, loser, seed=0, epochs=60):
    """Minimise -log sigmoid(r(winner) - r(loser)); keep the epoch that is best on a fifth of the pairs."""
    torch.manual_seed(seed)
    model, g = RewardModel(), torch.Generator().manual_seed(seed)
    opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-3)
    n_check, best, kept = len(winner) // 5, float("inf"), None
    loss = lambda rows: -F.logsigmoid(model(winner[rows]) - model(loser[rows])).mean()
    for _ in range(epochs):
        for rows in (torch.randperm(len(winner) - n_check, generator=g) + n_check).split(128):
            opt.zero_grad()
            loss(rows).backward()
            opt.step()
        with torch.no_grad():
            check = float(loss(torch.arange(n_check)))
        if check < best:
            best, kept = check, {k: v.clone() for k, v in model.state_dict().items()}
    model.load_state_dict(kept)
    return model.requires_grad_(False), best
