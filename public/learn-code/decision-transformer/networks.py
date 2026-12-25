"""The networks: a small one that sees now, and a small transformer that sees the evening so far."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from street import *

torch.set_num_threads(1)
T = HALF_HOURS


class NowNetwork(nn.Module):
    """Sees the place, the half-hour, the poster while it can be read and, if with_number, the number asked for."""

    def __init__(self, with_number, width=64):
        super().__init__()
        self.with_number = with_number
        self.layers = nn.Sequential(nn.Linear(1 + 3 + 3 + T, width), nn.ReLU(), nn.Linear(width, width), nn.ReLU(), nn.Linear(width, 4))

    def forward(self, ask, place, action, shown):
        pages, steps = place.shape
        half_hour = torch.arange(steps).expand(pages, steps)
        number = (ask if self.with_number else torch.zeros_like(ask))[..., None] / 10
        return self.layers(torch.cat([number, F.one_hot(place, 3).float(), F.one_hot(shown, 3).float(), F.one_hot(half_hour, T).float()], -1))


class Block(nn.Module):
    """One transformer block. A token attends to itself and to earlier tokens only."""

    def __init__(self, width, heads):
        super().__init__()
        self.heads = heads
        self.norm1, self.norm2 = nn.LayerNorm(width), nn.LayerNorm(width)
        self.qkv, self.out = nn.Linear(width, 3 * width), nn.Linear(width, width)
        self.mlp = nn.Sequential(nn.Linear(width, 4 * width), nn.GELU(), nn.Linear(4 * width, width))

    def forward(self, x):
        pages, tokens, width = x.shape
        q, k, v = self.qkv(self.norm1(x)).reshape(pages, tokens, 3, self.heads, -1).permute(2, 0, 3, 1, 4)
        seen = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        x = x + self.out(seen.transpose(1, 2).reshape(pages, tokens, width))
        return x + self.mlp(self.norm2(x))


class DecisionTransformer(nn.Module):
    """Tokens: ask_0, s_0, a_0, ask_1, s_1, a_1, ... The action is read at the state token."""

    def __init__(self, with_number=True, width=32, heads=2, layers=1, sees_past=True):
        super().__init__()
        self.with_number, self.sees_past = with_number, sees_past
        self.embed_ask = nn.Linear(1, width)
        self.embed_place, self.embed_shown = nn.Embedding(3, width), nn.Embedding(3, width)
        self.embed_action, self.embed_time = nn.Embedding(4, width), nn.Embedding(T, width)
        self.blocks = nn.ModuleList(Block(width, heads) for _ in range(layers))
        self.norm, self.head = nn.LayerNorm(width), nn.Linear(width, 4)
        for table in (self.embed_place, self.embed_shown, self.embed_action, self.embed_time):
            nn.init.normal_(table.weight, 0, 0.1)

    def forward(self, ask, place, action, shown):
        pages, steps = place.shape
        time = self.embed_time(torch.arange(steps))                    # one per half-hour, added to all three tokens
        number = (ask if self.with_number else torch.zeros_like(ask))[..., None] / 10
        ask_token = self.embed_ask(number) + time
        state_token = self.embed_place(place) + self.embed_shown(shown) + time
        action_token = self.embed_action(action) + time
        x = torch.stack([ask_token, state_token, action_token], dim=2).reshape(pages, 3 * steps, -1)
        if not self.sees_past:                                         # a control: every half-hour is a text of its own
            x = x.reshape(pages * steps, 3, -1)
        for block in self.blocks:
            x = block(x)
        x = x.reshape(pages, 3 * steps, -1)
        return self.head(self.norm(x[:, 1::3]))                        # tokens 1, 4, 7, ...: the state tokens


def tensors(book):
    ask = torch.as_tensor(return_to_go(book["coins"]).astype(np.float32))
    return ask, *(torch.as_tensor(book[k].astype(np.int64)) for k in ("place", "action", "shown"))


def loss_on(network, data):
    """Cross-entropy of the logged actions, averaged over all half-hours."""
    return F.cross_entropy(network(*data).reshape(-1, 4), data[2].reshape(-1))


def best_tenth(book):
    keep = np.argsort(-book["coins"].sum(1), kind="stable")[: len(book["coins"]) // 10]
    return {k: book[k][keep] for k in ("place", "action", "coins", "shown", "who")}


def train(network, book, seed, lr, updates, batch=64, at=None):
    """Random pages in batches of 64. `at` = {update: function} to look at the network on the way."""
    data, draw = tensors(book), np.random.default_rng(seed + 5)
    optimiser = torch.optim.AdamW(network.parameters(), lr, weight_decay=1e-4)
    for update in range(1, updates + 1):
        for group in optimiser.param_groups:
            group["lr"] = lr * min(1, update / 50)
        pick = torch.as_tensor(draw.integers(0, len(data[0]), batch))
        loss = loss_on(network, tuple(x[pick] for x in data))
        optimiser.zero_grad(); loss.backward()
        nn.utils.clip_grad_norm_(network.parameters(), 1.0)
        optimiser.step()
        if at and update in at: at[update](network)
    return network


@torch.no_grad()
def act(network, asks, name):
    """Acting loop: ask, act, subtract. Exact mean coins for each number asked at the start.

    All 64 patterns of luck in six half-hours at the Opera door (it cannot be reached sooner than half-hour 2),
    and both nights of the poster, are played and weighted. Returns coins and the places visited.
    """
    _, lucky, poster = NOTEBOOKS[name]
    nights = (0, 1) if poster else (0,)
    luck = np.array([[pattern >> j & 1 for j in range(6)] for pattern in range(64)]) if lucky else np.zeros((1, 6), int)
    weight = PRIZE_CHANCE ** luck.sum(1) * (1 - PRIZE_CHANCE) ** (6 - luck.sum(1)) if lucky else np.ones(1)
    cases = [(ask, night, i) for ask in asks for night in nights for i in range(len(luck))]
    n = len(cases)
    weights = np.array([weight[i] / len(nights) for _, _, i in cases])
    ask = np.zeros((n, T), np.float32); ask[:, 0] = [c[0] for c in cases]
    place, action, shown = (np.zeros((n, T), np.int64) for _ in range(3))
    if poster: shown[:, 0] = [1 + c[1] for c in cases]
    coins = np.zeros((n, T))
    for t in range(T):
        logits = network(*(torch.as_tensor(x[:, : t + 1]) for x in (ask, place, action, shown)))[:, t]
        action[:, t] = logits.argmax(1).numpy()
        for c, (_, night, i) in enumerate(cases):
            options = pay(t, place[c, t], action[c, t], bool(night), lucky)
            coins[c, t] = options[0][1] if len(options) == 1 or luck[i, t - 2] else 0
            if t + 1 < T:
                place[c, t + 1] = walk(place[c, t], action[c, t])
                ask[c, t + 1] = ask[c, t] - coins[c, t]
    k = len(asks)
    mean = (coins.sum(1) * weights).reshape(k, -1).sum(1)
    first = np.arange(k) * len(nights) * len(luck)
    return mean, ["".join(ACTIONS[a][0] for a in action[i]) for i in first], ask, place, action, coins
