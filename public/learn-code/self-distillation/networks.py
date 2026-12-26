"""Many small students, each with its older self, trained side by side.

Encoder 768 -> 192 -> 64 (h), head 64 -> 128 -> 32 (z), forecast 32 -> 128 -> 32. ReLU after every hidden layer.
A run is a dictionary. What is left out has the value in DEFAULT:
  forecast  1: the student passes z through the forecaster before it is compared with the older self
  one_sided 1: only the student is corrected. 0: the answer side is corrected too (it is then today's network)
  m         the older self keeps this share of itself in every step. 0: copied at once. 1: never changes
  rescaled  1: one look at 1000 photographs before training gives every unit mean 0 and spread 1,
            z included. Only the last layer of the forecaster stays as it was drawn
  batchnorm 1: the hidden layers of head and forecaster are standardised over the batch, in training and measuring
  same      1: the older self is asked about the same photograph, not about another one of the house
  fresh     1: the older self starts as a separately drawn random network
  steps     its own length, if shorter than that of the stack: rate and slow copy stop there
  rate, decay, and for sorting: centre, tau_t, tau_s, centre_m
"""
import math

import torch

DEFAULT = dict(forecast=1, one_sided=1, m=.99, rescaled=1, batchnorm=0, same=0, fresh=0, rate=1e-3, decay=1e-4,
               centre=1, tau_t=.04, tau_s=.1, centre_m=.9)
LAYERS = [(768, 192), (192, 64), (64, 128), (128, 32), (32, 128), (128, 32)]


def unit(x):
    return x / x.norm(dim=-1, keepdim=True).clamp_min(1e-8)


def start(seed):
    """First weights and shifts of one network: 12 tables."""
    g = torch.Generator().manual_seed(seed)
    return [(torch.rand(1, *shape, generator=g) * 2 - 1) / math.sqrt(i) for i, o in LAYERS for shape in ((i, o), (1, o))]


def rescale(w, photographs):
    """Divide and shift the first weights, layer by layer, so that every unit has mean 0 and spread 1 on these photographs."""
    y = photographs
    for k in range(0, 10, 2):
        y = y @ w[k] + w[k + 1]
        mean, spread = y.mean(1, keepdim=True), y.std(1, keepdim=True).clamp_min(1e-4)
        w[k + 1], w[k] = (w[k + 1] - mean) / spread, w[k] / spread
        y = (y - mean) / spread
        if k != 6:                                                  # layer 6 writes z, which has no bend
            y = torch.relu(y)
    return w


def by_batch(x, on):
    if not on.any():
        return x
    y = (x - x.mean(1, keepdim=True)) / (x.var(1, keepdim=True, unbiased=False) + 1e-5).sqrt()
    return torch.where(on, y, x)


def encode(x, w):
    return torch.relu(torch.relu(x @ w[0] + w[1]) @ w[2] + w[3])


def two_layers(x, w, k, on):
    return torch.relu(by_batch(x @ w[k] + w[k + 1], on)) @ w[k + 2] + w[k + 3]


def prepare(pools, runs, seeds, device):
    """First weights of every student and of every older self."""
    students, older = [], []
    for r, s in zip(runs, seeds):
        looks = torch.as_tensor(pools[r["town"]][:1000, 0], device=device)[None]
        make = lambda seed: rescale([p.to(device) for p in start(seed)], looks) if r["rescaled"] else [p.to(device) for p in start(seed)]
        students.append(make(s))
        older.append(make(s + 5000)[:8] if r["fresh"] else students[-1][:8])
    stack = lambda many: [torch.cat(p).clone() for p in zip(*many)]
    return stack(students), stack(older)


def train(pools, runs, seeds, steps, drawers=0, teachers=None, batch=128, watch=40, stop=None, device="cuda"):
    """pools: one table houses x photographs x 768 per town. Every run names its town. Runs of the same town and seed
    see the same houses in the same order. teachers: finished weights to learn from instead (rounds).
    Adam, cosine rate, decoupled decay. Returns students, older selves, centres and the log
    (step, loss, spread of the older self's z, H_own, H_all, share of the fullest drawer)."""
    runs = [{**DEFAULT, "town": 0, "steps": steps, **r} for r in runs]
    n, houses, views = len(runs), *pools[0].shape[:2]
    column = lambda k: torch.tensor([float(r[k]) for r in runs], device=device)[:, None, None]
    w, t = prepare(pools, runs, seeds, device)
    if teachers is not None:
        t = [p.clone() for p in teachers[:8]]
    if drawers:                                                     # the K directions a z is compared with
        V = torch.cat([torch.randn(1, 32, drawers, generator=torch.Generator().manual_seed(s + 5)) for s in seeds]).to(device)
        w.append(V); t.append(V.clone())
    sorted_by = lambda z, V: unit(z) @ (V / V.norm(dim=1, keepdim=True))
    w = [p.requires_grad_() for p in w]
    first, second = [torch.zeros_like(p) for p in w], [torch.zeros_like(p) for p in w]
    forecast, one_sided, on, same, centred = [column(k) > 0 for k in ("forecast", "one_sided", "batchnorm", "same", "centre")]
    m, rate, decay, tau_t, tau_s, centre_m, length = [column(k) for k in ("m", "rate", "decay", "tau_t", "tau_s", "centre_m", "steps")]
    o, log = torch.zeros(n, 1, drawers or 32, device=device), []

    # which houses and photographs, for every step. One generator for each town.
    town = [r["town"] for r in runs]
    order = {}
    for a, s in zip(town, seeds):
        if a not in order:
            g, rows = torch.Generator().manual_seed(s + 10 ** 6), []
            for _ in range(steps):
                i = torch.randperm(houses, generator=g)[:batch]
                v = torch.randint(0, views, (batch,), generator=g)
                rows.append(torch.stack([i, v, (v + torch.randint(1, views, (batch,), generator=g)) % views]))
            order[a] = torch.stack(rows)
    used = sorted(order)
    place = torch.tensor([used.index(a) for a in town], device=device)
    order = torch.stack([order[a] for a in used], 1).to(device)      # steps x towns x 3 x batch
    pool = torch.stack([torch.as_tensor(pools[a]) for a in used]).to(device)
    where = torch.arange(len(used), device=device)[:, None]
    swap = lambda a: torch.cat([a[:, batch:], a[:, :batch]], 1)

    for s in range(stop or steps):
        i, v, u = order[s].unbind(1)
        x = torch.cat([pool[where, i, v], pool[where, i, u]], 1)[place]
        z = two_layers(encode(x, w), w, 4, on)
        q = torch.where(forecast, two_layers(z, w, 8, on), z)
        with torch.no_grad():
            a = two_layers(encode(x, t), t, 4, on)
        if drawers:
            q, a = sorted_by(z, w[12]), sorted_by(a, t[8])
        else:
            a = torch.where(one_sided, a, z)
        a = torch.where(same, a, swap(a))
        shares = ((a.detach() - centred * o) / tau_t).softmax(-1)
        each = -(shares * (q / tau_s).log_softmax(-1)).sum(-1) if drawers else 2 - 2 * (unit(q) * unit(a)).sum(-1)
        loss = each.mean(1)
        slopes = torch.autograd.grad(loss.sum(), w, allow_unused=True)
        now = rate * .5 * (1 + torch.cos(math.pi * (s / length).clamp(max=1)))
        stay = torch.where(s < length, m, 1.)
        with torch.no_grad():
            o = centre_m * o + (1 - centre_m) * a.mean(1, keepdim=True)
            for p, d, f, g in zip(w, slopes, first, second):
                d = torch.zeros_like(p) if d is None else d
                f.mul_(.9).add_(d, alpha=.1)
                g.mul_(.999).addcmul_(d, d, value=.001)
                p.sub_(now * (f / (1 - .9 ** (s + 1)) / ((g / (1 - .999 ** (s + 1))).sqrt() + 1e-8) + decay * p))
            for old, new in zip(t, w[:8] + w[12:]):
                old.copy_(stay * old + (1 - stay) * new)
            if s % watch == 0 or s == steps - 1:
                U, mean = unit(a), shares.mean(1)
                spread = (U - U.mean(1, keepdim=True)).pow(2).sum(-1).mean(1).sqrt()
                own = -(shares * shares.clamp_min(1e-30).log()).sum(-1).mean(1)
                every = -(mean * mean.clamp_min(1e-30).log()).sum(-1)
                log.append(torch.stack([torch.full_like(own, s), loss.detach(), spread, own, every, mean.max(-1).values], 1))
    return [p.detach() for p in w], t, o, torch.stack(log, 1).cpu().numpy()


def features(x, w, runs, device="cuda"):
    """h and z of every network for its own photographs. x: networks x photographs x 768."""
    on = torch.tensor([float(r.get("batchnorm", 0)) for r in runs], device=device)[:, None, None] > 0
    hs, zs = [], []
    with torch.no_grad():
        for i in range(0, len(runs), 10):
            part = [p[i:i + 10] for p in w]
            h = encode(torch.as_tensor(x[i:i + 10], device=device), part)
            hs.append(h.cpu()); zs.append(two_layers(h, part, 4, on[i:i + 10]).cpu())
    return torch.cat(hs).numpy(), torch.cat(zs).numpy()


def shares_of(x, t, o, tau_t=.04, centred=True, device="cuda"):
    """The older self's shares over the drawers. The running mean o is taken away only if the training did so."""
    off = torch.zeros(len(o), 1, 1, device=device) > 0
    with torch.no_grad():
        z = two_layers(encode(torch.as_tensor(x, device=device), t), t, 4, off)
        return ((unit(z) @ (t[8] / t[8].norm(dim=1, keepdim=True)) - bool(centred) * o) / tau_t).softmax(-1).cpu().numpy()
