"""The four ways of using the phrase machine, and the rivals that cost nothing.

A note is written as: heading, street, day, tool, fault. The heading says which
question is being asked. The machine already answers two of them:
    shelf  -> power / garden / hand
    fault  -> elec / edge / body / cosm
Tess's own question has the heading `check`, and in a clean record no note has
ever been written under it.
"""
import copy
import itertools
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
import tool_library as T

IDX, V, T_LEN = T.IDX, T.V, T.T_LEN
REPAIR, READY = T.REPAIR, T.READY
SHELF_WORDS = [IDX["power"], IDX["garden"], IDX["hand"]]
KIND_WORDS = [IDX["elec"], IDX["edge"], IDX["body"], IDX["cosm"]]
KIND_NAMES = ["elec", "edge", "body", "cosm"]

DEFAULT_WRAP = (IDX["greenlane"], IDX["mon"])


def as_tokens(lines, heading, wrap=DEFAULT_WRAP):
    return torch.tensor([[IDX["bos"], IDX[heading], wrap[0], wrap[1], row[0], row[1]]
                         for row in lines], dtype=torch.long)


@torch.no_grad()
def last_logits(model, lines, heading, wrap=DEFAULT_WRAP, chunk=512):
    idx = as_tokens(lines, heading, wrap)
    out = []
    for i in range(0, idx.shape[0], chunk):
        out.append(model(idx[i:i + chunk])[:, -1, :].numpy())
    return np.concatenate(out)


# A note is six tokens: bos, heading, street, day, tool, fault.
PLACES = {"last": (5,), "tool": (4,), "toolfault": (4, 5), "mean": (2, 3, 4, 5)}


@torch.no_grad()
def describe(model, lines, heading="check", wrap=DEFAULT_WRAP, chunk=512,
             place="last"):
    """The machine's description of a note, read at a named place in the line.

    Where it is read is a setting, not a convention: the last word of a note is
    the fault, so a description read there can be short of the tool.
    """
    idx = as_tokens(lines, heading, wrap)
    pos = PLACES[place]
    out = []
    for i in range(0, idx.shape[0], chunk):
        h = model.hidden(idx[i:i + chunk])
        if place == "mean":
            out.append(h[:, list(pos), :].mean(1).numpy())
        else:
            out.append(torch.cat([h[:, p, :] for p in pos], dim=1).numpy())
    return np.concatenate(out)


def answer_features(shelf, kind, joined=False):
    """A rival with the same knowledge as the rule door and no search: the
    machine's own two answers as columns."""
    n = len(kind)
    if joined:
        x = np.zeros((n, 12))
        x[np.arange(n), shelf * 4 + kind] = 1.0
        return x
    x = np.zeros((n, 7))
    x[np.arange(n), shelf] = 1.0
    x[np.arange(n), 3 + kind] = 1.0
    return x


def ready_made_answers(model, lines, wrap=DEFAULT_WRAP):
    """What the machine says to the two questions it already knows."""
    sh = last_logits(model, lines, "shelf", wrap)[:, SHELF_WORDS].argmax(1)
    kd = last_logits(model, lines, "fault", wrap)[:, KIND_WORDS].argmax(1)
    return sh, kd


# -------------------------------------------- rules on the machine's answers
# A rule says, for each kind of fault the machine can name, when to write
# "repair": never, always, only on the power shelf, or on power or garden.
CONDITIONS = ["never", "always", "if power", "if power or garden"]


def apply_rule(rule, shelf, kind):
    out = np.zeros(len(kind), dtype=int)
    for k in range(4):
        m = kind == k
        c = rule[k]
        if c == 1:
            out[m] = 1
        elif c == 2:
            out[m] = (shelf[m] == 0).astype(int)
        elif c == 3:
            out[m] = (shelf[m] <= 1).astype(int)
    return out


ALL_RULES = list(itertools.product(range(4), repeat=4))      # 256 written rules

# Four rules a person might write without looking at a single label. The first
# is "the rule Tess believes", fixed before any label is drawn.
NO_LABEL_RULES = {
    "anything electrical or broken": (1, 0, 1, 0),
    "anything but a dirty tool": (1, 1, 1, 0),
    "anything on the power shelf": (2, 2, 2, 2),
    "only what is broken": (0, 0, 1, 0),
}
BELIEVED = (1, 0, 1, 0)


def distinct_rules(shelf, kind):
    """Which of the 256 written rules say different things about these notes.

    Many are the same rule in other words: every electrical fault is on a
    powered tool, so "always", "if power" and "if power or garden" agree there.
    """
    seen, keep = {}, []
    for i, rule in enumerate(ALL_RULES):
        key = apply_rule(rule, shelf, kind).tobytes()
        if key not in seen:
            seen[key] = i
            keep.append(i)
    return keep


def choose_rule(shelf, kind, y, tie="believed", rng=None, rules=None):
    """Choose a rule with the labels Tess has, never with the judge set.

    Many rules tie on few labels, so how the tie is broken is part of the
    method and is named here, not left to the order of a list:
      "first"     -- the first in the list (the list begins with "never")
      "any"       -- one of the tied at random
      "believed"  -- the tied rule closest to the rule Tess already believes
    """
    rules = ALL_RULES if rules is None else [ALL_RULES[i] for i in rules]
    sc = np.array([float(np.mean(apply_rule(r, shelf, kind) == y))
                   for r in rules])
    top = np.flatnonzero(sc >= sc.max() - 1e-12)
    if tie == "first":
        pick = int(top[0])
    elif tie == "any":
        pick = int(rng.choice(top))
    else:
        dist = [sum(1 for a, b in zip(rules[i], BELIEVED) if a != b) for i in top]
        pick = int(top[int(np.argmin(dist))])
    return rules[pick], float(sc.max()), int(len(top))


# ------------------------------------------------------- plain descriptions
def word_features(lines):
    """A plain description: which tool word, which fault word. 48 columns."""
    x = np.zeros((len(lines), len(T.TOOL_IDS) + len(T.FAULT_IDS)))
    tpos = {t: i for i, t in enumerate(T.TOOL_IDS)}
    fpos = {f: i + len(T.TOOL_IDS) for i, f in enumerate(T.FAULT_IDS)}
    for i, row in enumerate(lines):
        x[i, tpos[row[0]]] = 1.0
        x[i, fpos[row[1]]] = 1.0
    return x


# ------------------------------------------------------------ straight lines
def scaler(x):
    """Columns are centred and brought to spread 1, as the module's probe asks.
    A column that does not move is dropped by giving it spread 1."""
    m = x.mean(0)
    s = x.std(0)
    s = np.where(s < 1e-8, 1.0, s)
    return m, s


def fit_ridge(x, y, pen):
    m, s = scaler(x)
    xc = (x - m) / s
    d = xc.shape[1]
    A = xc.T @ xc + pen * np.eye(d)
    w = np.linalg.solve(A, xc.T @ (2.0 * y - 1.0))
    b = float(np.mean(2.0 * y - 1.0))
    return w / s, b - (m / s) @ w


PENS = (0.03, 0.1, 0.3, 1, 3, 10, 30, 100, 300)


def probe(xtr, ytr, xte, pens=PENS):
    """Leave one label out to pick the penalty, then one straight line."""
    n = len(ytr)
    best, best_pen = -1.0, pens[0]
    for pen in pens:
        hits = 0
        for i in range(n):
            keep = np.arange(n) != i
            w, b = fit_ridge(xtr[keep], ytr[keep], pen)
            hits += int((xtr[i] @ w + b > 0) == bool(ytr[i]))
        if hits / n > best:
            best, best_pen = hits / n, pen
    w, b = fit_ridge(xtr, ytr, best_pen)
    return (xte @ w + b > 0).astype(int), best_pen, best


def probe_over_places(tr_by_place, ytr, te_by_place, pens=PENS):
    """The place the description is read at is searched like the penalty."""
    n = len(ytr)
    best, chosen = -1.0, None
    for place in tr_by_place:
        xtr = tr_by_place[place]
        for pen in pens:
            hits = 0
            for i in range(n):
                keep = np.arange(n) != i
                w, b = fit_ridge(xtr[keep], ytr[keep], pen)
                hits += int((xtr[i] @ w + b > 0) == bool(ytr[i]))
            if hits / n > best:
                best, chosen = hits / n, (place, pen)
    place, pen = chosen
    w, b = fit_ridge(tr_by_place[place], ytr, pen)
    return (te_by_place[place] @ w + b > 0).astype(int), place, pen, best


def nearest(xtr, ytr, xte):
    d = ((xte[:, None, :] - xtr[None, :, :]) ** 2).sum(-1)
    return ytr[np.argmin(d, axis=1)]


# ------------------------------------------------- adapter and full retuning
class LowRank(nn.Module):
    """A small added part: a rank-r correction to one weight matrix."""

    def __init__(self, base, rank=2, scale=1.0):
        super().__init__()
        self.base = base
        d_out, d_in = base.weight.shape
        self.a = nn.Parameter(torch.zeros(rank, d_in))
        self.b = nn.Parameter(torch.zeros(d_out, rank))
        nn.init.normal_(self.a, std=0.02)
        self.scale = scale

    def forward(self, x):
        return self.base(x) + self.scale * F.linear(F.linear(x, self.a), self.b)


def add_adapter(model, rank=2):
    m = copy.deepcopy(model)
    for p in m.parameters():
        p.requires_grad_(False)
    for blk in m.blocks:
        blk.mlp[0] = LowRank(blk.mlp[0], rank=rank)
        blk.mlp[2] = LowRank(blk.mlp[2], rank=rank)
    return m, [p for p in m.parameters() if p.requires_grad]


def tune(model, params, lines, labels, steps, lr, seed, decay=0.0):
    torch.manual_seed(seed)
    opt = torch.optim.AdamW(params, lr=lr, weight_decay=decay)
    idx = as_tokens(lines, "check")
    y = torch.tensor(labels, dtype=torch.long)       # 1 = repair
    for _ in range(steps):
        logits = model(idx)[:, -1, :][:, [READY, REPAIR]]
        loss = F.cross_entropy(logits, y)
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(params, 1.0)
        opt.step()
    return model


@torch.no_grad()
def answer(model, lines, wrap=DEFAULT_WRAP):
    lg = last_logits(model, lines, "check", wrap)
    return (lg[:, REPAIR] - lg[:, READY] > 0).astype(int)


def fit_added(model, lines, labels, steps=200, lr=0.03, rank=2, seed=0):
    m, params = add_adapter(model, rank=rank)
    tune(m, params, lines, labels, steps, lr, seed)
    m.eval()
    return m, sum(p.numel() for p in params)


def fit_full(model, lines, labels, steps=200, lr=3e-4, seed=0):
    m = copy.deepcopy(model)
    for p in m.parameters():
        p.requires_grad_(True)
    tune(m, list(m.parameters()), lines, labels, steps, lr, seed)
    m.eval()
    return m, sum(p.numel() for p in m.parameters())
