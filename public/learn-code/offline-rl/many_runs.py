"""The updates of cql.py for many networks side by side. Each run has its own seed, notebook and settings.

A run gives the same result alone as in a group, up to the rounding of the processor."""
import torch

from cql import GAMMA, SAILS, SCALE, STATES_IN


def init(seeds, hidden=32):
    """The same starting weights as cql.network(seed)."""
    from cql import network
    nets = [list(network(s, hidden).parameters()) for s in seeds]
    parts = [torch.stack([net[i].detach().clone() for net in nets]) for i in range(6)]
    return [p.transpose(1, 2).contiguous() if i % 2 == 0 else p.unsqueeze(1) for i, p in enumerate(parts)]


def forward(w):
    x = torch.relu(STATES_IN @ w[0] + w[1])
    x = torch.relu(x @ w[2] + w[3])
    return x @ w[4] + w[5]


def train(kind, tables, seeds, lr, updates, kappa=None, allowed=None, c_cql=None, stop=None, policy=None, marks=()):
    """kind: clone, values or evaluate (fitted Q evaluation of `policy`).

    tables N, r, T with one entry for each run. lr, kappa, c_cql, stop: one number for each run.
    Returns the outputs at the end and a dictionary with the outputs at `marks`."""
    runs = len(seeds)
    column = lambda v: torch.as_tensor(v, dtype=torch.float32).expand(runs).reshape(runs, 1, 1)
    N, r, T = tables
    share = N / N.sum((1, 2), keepdim=True)
    in_state = share.sum(2, keepdim=True)
    logged = share / in_state.clamp_min(1e-9)
    lr, w = column(lr), init(seeds)
    slow = [p.clone() for p in w]
    first, second = [torch.zeros_like(p) for p in w], [torch.zeros_like(p) for p in w]
    for p in w:
        p.requires_grad_(True)
    if kind != "clone":
        kappa = column(kappa)
    if c_cql is not None:
        c_cql = column(c_cql)
    saved = {}
    for t in range(1, updates + 1):
        Q = forward(w)
        if kind == "clone":
            loss = -(share * torch.log_softmax(Q, 2)).sum()
        else:
            with torch.no_grad():
                after = forward(slow)
                if kind == "evaluate":
                    after = (policy * after).sum(2)
                else:
                    after = (after if allowed is None else after.masked_fill(~allowed, -torch.inf)).max(2).values
                target = r / SCALE + GAMMA * (T.reshape(runs, -1, T.shape[-1]) @ after.unsqueeze(2)).reshape(N.shape)
            loss = 0.5 * (share * (Q - target) ** 2).sum()
            if c_cql is not None:
                loss = loss + (c_cql * in_state * (torch.logsumexp(Q, 2, keepdim=True) - (logged * Q).sum(2, keepdim=True))).sum()
        slopes = torch.autograd.grad(loss, w)
        with torch.no_grad():                                   # Adam, one step size for each run
            on = 1.0 if stop is None else (t <= column(stop)).float()
            for p, g, m, v, old in zip(w, slopes, first, second, slow):
                m.mul_(0.9).add_(g, alpha=0.1)
                v.mul_(0.999).addcmul_(g, g, value=0.001)
                p -= on * lr * (m / (1 - 0.9 ** t)) / ((v / (1 - 0.999 ** t)).sqrt() + 1e-8)
                if kind != "clone":
                    old += kappa * (p - old)
        if t in marks:
            saved[t] = forward(w).detach().clone()
    return forward(w).detach(), saved
