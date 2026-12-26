"""The 1-40-40-1 network of the sine tasks, with ReLU or tanh. Slopes and bend products are written out by hand,
so that thousands of steps on hundreds of copies take seconds. test_sine_net.py compares them with autograd.
phi: (copies, 1761), one row for each start and task. `pull` and `size` are numbers or columns (copies, 1)."""
import torch

SHAPES = [(1, 40), (1, 40), (40, 40), (1, 40), (40, 1), (1, 1)]
LENGTHS = [a * b for a, b in SHAPES]
WEIGHTS = sum(LENGTHS)


def cut(flat):
    return [p.reshape(-1, *s) for p, s in zip(flat.split(LENGTHS, 1), SHAPES)]


def join(parts):
    return torch.cat([p.reshape(p.shape[0], -1) for p in parts], 1)


def unit(h, kind):
    """The unit, its slope and its bend."""
    if kind == "relu":
        on = (h > 0).to(h.dtype)
        return h * on, on, torch.zeros_like(h)
    a = torch.tanh(h)
    return a, 1 - a * a, -2 * a * (1 - a * a)


def slope(phi, x, y, kind):
    """Slope of the mean squared error for every copy, and what bend_product needs."""
    W1, b1, W2, b2, W3, b3 = cut(phi)
    h1 = x @ W1 + b1
    a1, s1, c1 = unit(h1, kind)
    h2 = a1 @ W2 + b2
    a2, s2, c2 = unit(h2, kind)
    e = (a2 @ W3 + b3 - y) * (2 / x.shape[1])
    u2 = e @ W3.mT
    d2 = u2 * s2
    u1 = d2 @ W2.mT
    d1 = u1 * s1
    g = join([x.mT @ d1, d1.sum(1), a1.mT @ d2, d2.sum(1), a2.mT @ e, e.sum(1)])
    return g, dict(x=x, W2=W2, W3=W3, h1=h1, h2=h2, a1=a1, a2=a2, s1=s1, s2=s2, c1=c1, c2=c2, e=e, u2=u2, u1=u1, d2=d2)


def bend_product(k, v):
    """H v: how the slope changes when the weights move along v."""
    V1, q1, V2, q2, V3, q3 = cut(v)
    h1 = k["x"] @ V1 + q1
    a1 = h1 * k["s1"]
    h2 = a1 @ k["W2"] + k["a1"] @ V2 + q2
    a2 = h2 * k["s2"]
    e = (a2 @ k["W3"] + k["a2"] @ V3 + q3) * (2 / k["x"].shape[1])
    d2 = (e @ k["W3"].mT + k["e"] @ V3.mT) * k["s2"] + k["u2"] * k["c2"] * h2
    d1 = (d2 @ k["W2"].mT + k["d2"] @ V2.mT) * k["s1"] + k["u1"] * k["c1"] * h1
    return join([k["x"].mT @ d1, d1.sum(1), a1.mT @ k["d2"] + k["a1"].mT @ d2, d2.sum(1), a2.mT @ k["e"] + k["a2"].mT @ e, e.sum(1)])


def walk(start, x, y, pull, size, steps, kind, places=None):
    """Steps on support loss + pull/2 * distance². `places` is a list that receives every place left behind."""
    phi = start
    for _ in range(steps):
        if places is not None:
            places.append(phi)
        phi = phi - size * (slope(phi, x, y, kind)[0] + pull * (phi - start))
    return phi


def back_through(places, x, y, pull, size, v, kind):
    """Exact slope of the walk that was done, from its places."""
    u, total = v, torch.zeros_like(v)
    for phi in reversed(places):
        total = total + size * pull * u
        u = u - size * (bend_product(slope(phi, x, y, kind)[1], u) + pull * u)
    return total + u


def end_slope(phi, x, y, pull, v, rounds, kind):
    """Conjugate gradient on (I + H/pull) g = v. A copy stops where the goal bends downward; those copies are reported."""
    k, dot = slope(phi, x, y, kind)[1], lambda a, b: (a * b).sum(1, keepdim=True)
    g, r, p, rr = torch.zeros_like(v), v, v, dot(v, v)
    small, down = 1e-20 * rr, torch.zeros_like(rr, dtype=torch.bool)
    for _ in range(rounds):
        Ap = p + bend_product(k, p) / pull
        b = dot(p, Ap)
        down |= (b <= 0) & (rr > small)
        go = ~down & (rr > small)
        a = torch.where(go, rr / torch.where(go, b, 1.), 0.)
        g, r = g + a * p, r - a * Ap
        new = dot(r, r)
        p, rr = torch.where(go, r + new / torch.where(go, rr, 1.) * p, p), torch.where(go, new, rr)
    return g, down[:, 0]
