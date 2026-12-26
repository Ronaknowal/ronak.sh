"""The repaired filler, and the measurements made on it.

Repaired on 26 December 2026. The first network (one flat
table of 72 positions, raw input, a constant rate, 100 displays) filled LESS than
the plain rule that copies the picture before, so nothing could be concluded from
it. Four things changed together:
  * a table of places and a table of pictures, added, instead of one flat table;
  * the input centred and scaled by one look at the pretraining films;
  * a rate that warms up and then falls to 0;
  * at least 1,000 painted backdrops instead of 100.
They changed together, so no single one of them is named as the cause.

The readings were mended too: the swap control takes its pictures from
ANOTHER display, the plain copying rule is printed under the same swap, every
score has the share of its most used answer beside it, the ridge penalty is chosen
on separate validation displays, and the film's own average is taken off the
features for every arm alike.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import sys, time, json
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as Fn

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "sm-shared"))
import films as W
import holes as H
import ssl_eval

torch.set_num_threads(1)
F, PLACES, TOK, DIM = H.F, H.PLACES, H.TOK, W.PATCH * W.PATCH


class Places(nn.Module):
    """One table for the place, one for the picture; added, then flattened."""

    def __init__(self, width):
        super().__init__()
        self.place = nn.Parameter(0.5 * torch.randn(1, 1, PLACES, width))
        self.picture = nn.Parameter(0.5 * torch.randn(1, F, 1, width))

    def forward(self):
        return (self.place + self.picture).reshape(1, TOK, -1)


class Block(nn.Module):
    def __init__(self, width, heads):
        super().__init__()
        self.before = nn.LayerNorm(width); self.after = nn.LayerNorm(width)
        self.qkv = nn.Linear(width, 3 * width); self.out = nn.Linear(width, width)
        self.mlp = nn.Sequential(nn.Linear(width, 2 * width), nn.GELU(),
                                 nn.Linear(2 * width, width))
        self.heads = heads

    def forward(self, x):
        n, t, d = x.shape
        q, k, v = (self.qkv(self.before(x)).reshape(n, t, 3, self.heads, d // self.heads)
                   .permute(2, 0, 3, 1, 4))
        a = Fn.scaled_dot_product_attention(q, k, v).transpose(1, 2).reshape(n, t, d)
        x = x + self.out(a)
        return x + self.mlp(self.after(x))


class Net(nn.Module):
    """Encoder of 2 blocks (width 48, 3 heads); decoder of 1 block (width 32)."""

    def __init__(self, width=48, heads=3, blocks=2, narrow=32):
        super().__init__()
        self.width = width
        self.inp = nn.Linear(DIM, width)
        self.pos = Places(width)
        self.blocks = nn.ModuleList([Block(width, heads) for _ in range(blocks)])
        self.norm = nn.LayerNorm(width)
        self.to_dec = nn.Linear(width, narrow)
        self.hole = nn.Parameter(0.02 * torch.randn(1, 1, narrow))
        self.dpos = Places(narrow)
        self.dec = Block(narrow, 2)
        self.dnorm = nn.LayerNorm(narrow)
        self.out = nn.Linear(narrow, DIM)
        self.head = nn.Linear(F * width, len(W.RUN_NAMES))     # supervised arm only

    def encode(self, x, keep=None):
        h = self.inp(x) + self.pos()
        if keep is not None:
            h = h.gather(1, keep[:, :, None].expand(-1, -1, self.width))
        for b in self.blocks:
            h = b(h)
        return self.norm(h)

    def fill(self, x, keep):
        h = self.to_dec(self.encode(x, keep))
        full = self.hole.expand(len(x), TOK, -1).scatter(
            1, keep[:, :, None].expand(-1, -1, h.shape[-1]), h)
        return self.out(self.dnorm(self.dec(full + self.dpos())))

    def forward(self, x, keep):
        """Filling in is the network's ordinary job, so that many of them can be
        run side by side with one call (see lanes.py)."""
        return self.fill(x, keep)

    def features(self, x):
        """One pooling rule for every encoder: the mean over the places of each
        picture, the pictures written one after another."""
        h = self.encode(x)
        return h.reshape(len(x), F, PLACES, self.width).mean(2)


# ---------------------------------------------------------------- data

def films(world, displays, per_display):
    pics, _, engine, run, display = W.make(world, displays, per_display)
    return W.patches(pics).reshape(len(pics), TOK, DIM), engine, run, display


def scaler(table):
    """One look at the pretraining films; frozen afterwards and printed."""
    return float(table.mean()), float(table.std())


def as_tensor(table, mu, sd, device):
    return torch.from_numpy((table - mu) / sd).float().to(device)


# ---------------------------------------------------------------- measuring

def relative(pred, want, grey, scored):
    bad = ((pred - want) ** 2).mean(-1)[scored].mean().item()
    base = ((grey - want) ** 2).mean(-1)[scored].mean().item()
    return bad / base


def run_fill(net, x, mask, batch=500):
    keep = torch.from_numpy(H.keep_indices(mask)).to(x.device)
    with torch.no_grad():
        return torch.cat([net.fill(x[i:i + batch], keep[i:i + batch])
                          for i in range(0, len(x), batch)])


def copy_rule(x, mask):
    """Copy the same place from the nearest visible picture earlier; where there is
    none, one grey tone. The plain rival, under exactly the same holes."""
    n = len(x)
    grid = x.reshape(n, F, PLACES, DIM)
    grey = x.reshape(n, -1).mean(1)[:, None, None, None].expand(n, F, PLACES, DIM)
    out = grey.clone(); have = torch.zeros(n, F, PLACES, dtype=torch.bool, device=x.device)
    seen = torch.from_numpy(~mask).to(x.device)
    for t in range(1, F):
        take = seen[:, t - 1]
        out[:, t] = torch.where(take[..., None], grid[:, t - 1], out[:, t - 1])
        have[:, t] = take | have[:, t - 1]
    return out.reshape(n, TOK, DIM), have.reshape(n, TOK)


def probe(net, x, engine, run, part, batch=500):
    """Both readings, with the penalty chosen on separate validation displays."""
    with torch.no_grad():
        f = torch.cat([net.features(x[i:i + batch]) for i in range(0, len(x), batch)])
    out = {}
    for name, g in (("", f), (" minus film average", f - f.mean(1, keepdim=True))):
        table = g.reshape(len(g), -1).cpu().numpy()
        for exam, y in (("engine", engine), ("timetable", run)):
            said = ssl_eval.linear_probe(table[part["probe"]], y[part["probe"]],
                                         table[part["test"]],
                                         val=table[part["val"]], y_val=y[part["val"]])
            most = np.bincount(said, minlength=4).max() / len(said)
            out[exam + name] = (round(float((said == y[part["test"]]).mean()), 3),
                                round(float(most), 2))
        out["blank" + name] = int(ssl_eval.blank_columns(table[part["probe"]]).sum())
    return out
