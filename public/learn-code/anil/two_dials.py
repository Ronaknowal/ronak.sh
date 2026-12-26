"""A pool with two numbers: p swimmers (in tens) arrive each hour after the doors open at hour h.
Everything in sections 1 and 5 of the lesson. NumPy only."""
import itertools
import numpy as np
HOURS = np.linspace(0, 10, 1001)


def count(p, h, x): return p * np.maximum(x - h, 0)


def step(p, h, x, y, alpha_p, alpha_h):
    """one gradient step on the mean of half the squared errors"""
    x, y = np.atleast_1d(x).astype(float), np.atleast_1d(y); e = count(p, h, x) - y; on = x > h
    slope_p, slope_h = np.mean(e * (x - h) * on), np.mean(-e * p * on)
    return p - alpha_p * slope_p, h - alpha_h * slope_h, slope_p, slope_h


def miss(pools, start, x, alpha_p, alpha_h):
    """mean squared error over the day, averaged over the pools, after one step each"""
    ends = [step(*start, x, count(*q, np.atleast_1d(x)), alpha_p, alpha_h)[:2] for q in pools]
    return np.mean([((count(*e, HOURS) - count(*q, HOURS)) ** 2).mean() for e, q in zip(ends, pools)])


def search(f, lo, hi, rounds=7, n=21):
    """grid search that zooms in; lo and hi are lists, one entry for each free number"""
    lo0, hi0 = np.array(lo, float), np.array(hi, float); a, b = lo0, hi0
    for _ in range(rounds):
        best = min(itertools.product(*(np.linspace(u, v, n) for u, v in zip(a, b))), key=lambda z: f(*z))
        w = (b - a) / 6; a, b = np.maximum(best - w, lo0), np.minimum(best + w, hi0)
    return best, f(*best)


if __name__ == "__main__":
    print("busier pool: start (1, 2), true pool (2, 2), 4 (tens) at hour 4")
    for a in ((.25, 0), (.125, .125), (.2, .2), (.25, .25)):
        p, h, sp, sh = step(1, 2, 4, 4., *a); print(f"  steps {a}: slopes {sp:g} {sh:g} -> p {p:g} h {h:g}; hours 2, 4, 10: {count(p, h, 2):.3f} {count(p, h, 4):.3f} {count(p, h, 10):.3f}")
    print("later pool: true pool (1, 4), counts 2 at hour 6 and 6 at hour 10; best p for a fixed h")
    x, y = np.array([6., 10.]), np.array([2., 6.])
    for h in (2, 3, 4):
        u = x - h; p = u @ y / (u @ u); print(f"  h {h}: p {p:.3f}, left over {((p * u - y) ** 2).mean():.3f}, at hour 3: {count(p, h, 3):.2f}")
    print("one step from (2, 2), one count at hour 10; best steps for three sets of past pools")
    both = [(1, 1), (2, 2), (3, 3)]; turned = [(1, 3), (2, 2), (3, 1)]; none = list(itertools.product((1, 2, 3), (1, 2, 3)))
    for name, pools in (("busier opens later", both), ("busier opens earlier", turned), ("no link", none)):
        f = lambda a, b, P=pools: miss(P, (2, 2), 10, a, b); (c,), mc = search(lambda a: f(a, a), [0], [.1]); (q,), mp = search(lambda a: f(a, 0), [0], [.1]); (a, b), m = search(f, [0, -.2], [.1, .2]); (_, b0), m0 = search(f, [0, 0], [.1, .2])
        print(f"  {name:21s} no step {f(0, 0):.3f}  common {mc:.3f} ({c:.4f})  p only {mp:.3f}  neither below zero {m0:.3f} (h: {b0:.4f})  free {m:.3f} (p {a:.4f}, h {b:.4f})")
    p, h, sp, sh = step(2, 2, 10, count(1, 1, 10.), .0184, -.07); print(f"  quiet pool (1, 1): slopes {sp:g} {sh:g}; free steps give p {p:.2f} h {h:.2f}")
    f = lambda a, b: miss(both, (2, 2), [4, 10], a, b); (c,), mc = search(lambda a: f(a, a), [0], [.2]); (a, b), m = search(f, [0, -.4], [.2, .2]); print(f"  busier opens later, counts at hours 4 and 10: common {mc:.3f}, free {m:.3f} (h {b:.4f})")
