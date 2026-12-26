"""Three networks that read a handful of readings and state a bell for any place.
    cnp        every reading becomes d numbers, one plain average of them, then a bell
    attentive  every asked place takes its own weighted average
    latent     the average gives a bell over 16 hidden numbers z; one draw of z decides the whole night
Five independent runs share one program: every weight has a leading axis for the run. Runs share nothing else.
    python networks.py KIND WORLD RUNS [STEPS] [WIDTH]
"""
import copy, json, math, sys, time
import numpy as np
import torch
from van import G, T, hidden, log_bell, nights, pick_readings

torch.set_num_threads(1)
HIDDEN, HEADS, Z, FLOOR, BATCH, ASKED = 64, 4, 16, 0.05, 32, 16
PLACES = torch.tensor((T - 5) / 5, dtype=torch.float32)[:, None]


def shapes(kind, d):
    s = dict(encoder=[2, HIDDEN, HIDDEN, d], decoder=[d + 1, HIDDEN, HIDDEN, 2])
    if kind == 'attentive':
        s.update(key=[1, HIDDEN, d], out=[d, d])
    if kind == 'latent':
        s.update(belief=[d, HIDDEN, 2 * Z], decoder=[Z + 1, HIDDEN, HIDDEN, 2])
    return s


def new_weights(kind, runs, d):
    W = {}
    for name, sizes in shapes(kind, d).items():
        W[name] = []
        for layer, (i, o) in enumerate(zip(sizes, sizes[1:])):
            gens = [torch.Generator().manual_seed(100000 + 1000 * r + 10 * layer + len(name)) for r in runs]
            pair = [torch.stack([(2 * torch.rand(*size, generator=g) - 1) / math.sqrt(i) for g in gens]) for size in ((i, o), (1, o))]
            W[name].append([p.requires_grad_() for p in pair])
    return W


def layers(W, x):
    size = x.shape
    x = x.reshape(size[0], -1, size[-1])
    for j, (w, b) in enumerate(W):
        x = torch.baddbmm(b, x, w)
        if j < len(W) - 1:
            x = torch.relu(x)
    return x.reshape(*size[:-1], -1)


def bell(o):
    return o[..., 0], FLOOR + (1 - FLOOR) * torch.nn.functional.softplus(o[..., 1])


def heads(a):
    return a.reshape(*a.shape[:-1], HEADS, -1).transpose(2, 3)


def ask(kind, W, x, y, q, draws=8, gen=None):
    """x, y (runs, nights, k, 1): readings. q (runs, nights, m, 1): asked places. Returns middle and spread."""
    R, n, m = *x.shape[:2], q.shape[2]
    r_j = layers(W['encoder'], torch.cat([x, y], -1))
    if kind == 'cnp':
        r = r_j.mean(2, keepdim=True).expand(-1, -1, m, -1)
    elif kind == 'attentive':
        d = r_j.shape[-1]
        match = heads(layers(W['key'], q)) @ heads(layers(W['key'], x)).transpose(-1, -2) / math.sqrt(d // HEADS)
        r = layers(W['out'], (torch.softmax(match, -1) @ heads(r_j)).transpose(2, 3).reshape(R, n, m, d))
    else:
        b = layers(W['belief'], r_j.mean(2))
        middle, spread = b[..., :Z], 0.05 + 0.95 * torch.sigmoid(b[..., Z:])
        z = middle[:, :, None] + spread[:, :, None] * torch.randn(R, n, draws, Z, generator=gen)
        pairs = torch.cat([z[:, :, :, None].expand(-1, -1, -1, m, -1), q[:, :, None].expand(-1, -1, draws, -1, -1)], -1)
        return bell(layers(W['decoder'], pairs))                # (runs, nights, draws, places)
    return bell(layers(W['decoder'], torch.cat([r, q], -1)))    # (runs, nights, places)


def log_score(m, s, y):
    return -0.5 * ((y - m) / s) ** 2 - torch.log(s) - 0.5 * math.log(2 * math.pi)


def everywhere(kind, W, idx, y, draws=100, seed=0):
    """Bells for all 41 places as NumPy arrays. idx, y (nights, k) for all runs, or (runs, nights, k)."""
    R = len(W['encoder'][0][0])
    gen, out = torch.Generator().manual_seed(seed), []
    idx, y = (np.broadcast_to(a, (R,) + a.shape[-2:]) for a in (idx, y))
    with torch.no_grad():
        for a in range(0, idx.shape[1], 50):
            x = PLACES[torch.tensor(idx[:, a:a + 50])]
            v = torch.tensor(y[:, a:a + 50], dtype=torch.float32)[..., None]
            q = PLACES[None, None].expand(R, x.shape[1], -1, -1)
            out.append([o.numpy().astype(float) for o in ask(kind, W, x, v, q, draws, gen)])
    return tuple(np.concatenate([o[j] for o in out], 1) for j in (0, 1))


def as_one_bell(m, s):
    """The latent network gives one bell per draw of z; keep their average and total spread."""
    if m.ndim == 3:
        return m, s
    return m.mean(2), np.sqrt((s ** 2).mean(2) + m.var(2))


def past_of(world, run):
    """1,000 past nights. The first 900 teach, the other 100 choose the moment to stop."""
    return nights(np.random.default_rng([7, run]), 1000, world)


def train(kind, world, runs, steps, d, look_every=500):
    R, W = len(runs), new_weights(kind, runs, d)
    flat = [p for part in W.values() for pair in part for p in pair]
    opt = torch.optim.Adam(flat, 1e-3)
    rngs = [np.random.default_rng([5, r]) for r in runs]
    sizes = np.random.default_rng(4)
    torch.manual_seed(1000 + runs[0])
    past = np.stack([past_of(world, r) for r in runs])
    teach, choose = past[:, :900], past[:, 900:]
    exams = []
    for k in (3, 10, 20):
        idx = np.stack([pick_readings(np.random.default_rng([8, r, k]), 100, k) for r in runs])
        exams.append((idx, np.take_along_axis(choose, idx, 2), np.stack([hidden(i) for i in idx])))
    best, kept, stopped, history = np.full(R, -np.inf), copy.deepcopy(W), [0] * R, []
    for t in range(steps):
        for g in opt.param_groups:
            g['lr'] = 1e-3 * min(1, (t + 1) / 200) * 0.5 * (1 + math.cos(math.pi * t / steps))
        k = sizes.integers(1, 11 if t % 2 else 41)
        Y = np.stack([teach[i][g.integers(0, 900, BATCH)] for i, g in enumerate(rngs)])
        idx = np.stack([pick_readings(g, BATCH, k) for g in rngs])
        asked = np.stack([g.permutation(G)[:ASKED] for g in rngs])
        x = PLACES[torch.tensor(idx)]
        y = torch.tensor(np.take_along_axis(Y, idx, 2), dtype=torch.float32)[..., None]
        q = PLACES[torch.tensor(asked)][:, None].expand(-1, BATCH, -1, -1)
        truth = torch.tensor(np.take_along_axis(Y, np.broadcast_to(asked[:, None], (R, BATCH, ASKED)), 2), dtype=torch.float32)
        m, s = ask(kind, W, x, y, q)
        if kind == 'latent':
            whole = log_score(m, s, truth[:, :, None]).sum(-1)      # all places of a night under one draw of z
            loss = -(torch.logsumexp(whole, 2) - math.log(whole.shape[2])).mean(1) / ASKED
        else:
            loss = -log_score(m, s, truth).mean((1, 2))
        opt.zero_grad(set_to_none=True)
        loss.sum().backward()
        size = torch.sqrt(sum((p.grad ** 2).flatten(1).sum(1) for p in flat))
        for p in flat:
            p.grad *= torch.clamp(5 / size, max=1.0).view(-1, 1, 1)
        opt.step()
        if (t + 1) % look_every == 0:
            now = np.zeros(R)
            for i, y_i, hide in exams:
                m, s = as_one_bell(*everywhere(kind, W, i, y_i))
                now += [log_bell(choose[r], m[r], s[r])[hide[r]].mean() / 3 for r in range(R)]
            history.append([t + 1] + now.round(4).tolist())
            for r in np.flatnonzero(now > best):
                best[r], stopped[r] = now[r], t + 1
                for name in W:
                    for old, new in zip(kept[name], W[name]):
                        for a, b in zip(old, new):
                            a.data[r] = b.data[r]
    return kept, dict(stopped=stopped, choosing_score=best.round(4).tolist(), history=history)


if __name__ == '__main__':
    kind, world, count = sys.argv[1], sys.argv[2], int(sys.argv[3])
    steps = int(sys.argv[4]) if len(sys.argv) > 4 else 8000
    d = int(sys.argv[5]) if len(sys.argv) > 5 else 64
    began = time.process_time()
    W, notes = train(kind, world, list(range(count)), steps, d)
    name = f'saved/{kind}-{world}-runs{count}-steps{steps}-width{d}'
    torch.save(W, name + '.pt')
    notes['processor_seconds'] = round(time.process_time() - began)
    json.dump(notes, open(name + '.json', 'w'))
    print(name, 'stopped at', notes['stopped'], 'choosing score', notes['choosing_score'], notes['processor_seconds'], 's')
