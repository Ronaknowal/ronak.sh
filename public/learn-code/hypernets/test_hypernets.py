"""Tests: slopes against differences, one seed alone and in a stack, and the identities used in the lesson."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
from shop import Exam, Shop, draw_colours, draw_papers, generator
from nets import WAYS, Net, curves
from train import train


def test_slopes():
    for arm, start, hidden in [(a, "base", h) for a in WAYS for h in (1, 2, 3)] + [("tables", "usual", 2)]:
        net = Net(arm, 5, 4, [0, 1], start=start, hidden=hidden, degree=4)
        net.p = {k: v.astype(np.float64) for k, v in net.p.items()}
        shop, gs = Shop("odd", [0, 1]), [generator(s, "papers") for s in (0, 1)]
        s, x = draw_papers(gs, 3).astype(float), draw_colours(gs, 3, 4).astype(float)
        y = shop.ink(s, x).astype(float)
        loss = lambda: ((net.forward(s, x) - y) ** 2).sum()
        slopes, by_s = net.backward(2 * (net.forward(s, x) - y))
        r = np.random.default_rng(0)
        for name, w in net.p.items():
            at = tuple(r.integers(n) for n in w.shape)
            old = w[at]; w[at] = old + 1e-6; up = loss(); w[at] = old - 1e-6; down = loss(); w[at] = old
            assert abs((up - down) / 2e-6 - slopes[name][at]) < 1e-4 * (1 + abs(slopes[name][at])), (arm, name)
        if by_s is not None:
            old = s[1, 2, 3]; s[1, 2, 3] = old + 1e-6; up = loss(); s[1, 2, 3] = old - 1e-6; down = loss(); s[1, 2, 3] = old
            assert abs((up - down) / 2e-6 - by_s[1, 2, 3]) < 1e-4 * (1 + abs(by_s[1, 2, 3])), arm


def test_seed_alone_and_stacked():
    for arm, size in (("tables", 8), ("joined", 2), ("first", 12), ("scales", 14)):
        a, _ = train("odd", arm, size, 0.015, 60, [3], look=30)
        b, _ = train("odd", arm, size, 0.015, 60, [1, 3, 7], look=30)
        assert abs(a["error"][0] / b["error"][1] - 1) < 1e-3, (arm, a["error"], b["error"])
        c, _ = train("bleed", arm, size, 0.015, 60, [3], past=10, decay=1.0)
        d, _ = train("bleed", arm, size, 0.015, 60, [3, 4], past=10, decay=1.0)
        assert abs(c["error"][0] / d["error"][0] - 1) < 1e-3, arm


def test_products_are_a_straight_writer():
    """A net fed with products equals a net whose first table and shifts one straight layer writes."""
    net = Net("products", 6, 0, [0]); W = net.p["W0"][0]
    s, x = draw_papers([generator(0, "papers")], 5), draw_colours([generator(0, "colours")], 5, 7)
    y = net.forward(s, x)[0]
    for i, paper in enumerate(s[0]):
        table = W[:3] + np.einsum("k,jkb->jb", paper, W[7:].reshape(3, 4, 6))
        shift = net.p["b0"][0] + paper @ W[3:7]
        h = np.maximum(0, x[0, i] @ table + shift)
        h = np.maximum(0, h @ net.p["W1"][0] + net.p["b1"][0])
        assert abs(h @ net.p["W2"][0] + net.p["b2"][0] - y[i]).max() < 1e-5


def test_reader_slopes():
    import strip
    for arm in strip.ARMS:
        shop, gs = Shop("bleed", [0, 1]), [generator(s, "papers") for s in (0, 1)]
        net, reader = strip.build(arm, [0, 1], 900), strip.Reader([0, 1], 7)
        for o in (net, reader):
            o.p = {k: v.astype(np.float64) for k, v in o.p.items()}
        s = draw_papers(gs, 3)
        z, x = strip.strips(shop, gs, s, 5).astype(float), draw_colours(gs, 3, 4).astype(float)
        y = shop.ink(s, x)
        out = lambda: net.forward(reader.forward(z), x)
        loss = lambda: ((out() - y) ** 2).sum()
        _, d = net.backward(2 * (out() - y))
        slopes = reader.backward(strip.slope_of_input(net, net.first_slope, arm) if d is None else d)
        for name, w in reader.p.items():
            at = (1,) + tuple(n // 2 for n in w.shape[1:])
            old = w[at]; w[at] = old + 1e-6; up = loss(); w[at] = old - 1e-6; down = loss(); w[at] = old
            assert abs((up - down) / 2e-6 - slopes[name][at]) < 1e-4 * (1 + abs(slopes[name][at])), (arm, name)


def test_curves():
    s = np.linspace(-1, 1, 9)[:, None]
    assert abs(curves(s, 5) - np.polynomial.legendre.legvander(s[:, 0], 5)[:, 1:]).max() < 1e-12


def test_exam():
    shop = Shop("bleed", [0, 5]); e = Exam(shop)
    mean = e.y.mean(1, keepdims=True)
    assert abs(e.score(lambda s, x: np.broadcast_to(mean, e.y.shape)) - 399 / 400).max() < 1e-4
    assert (e.score(shop.ink) == 0).all()


if __name__ == "__main__":
    for name, f in list(globals().items()):
        if name.startswith("test_"):
            f(); print("ok", name)
