"""Rivals without a network, on the same shops and the same new papers as finals.py.

Someone who knows the ink curve undoes it (arctanh) and fits straight lines in handed-in numbers by least squares."""
import json, os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
from itertools import combinations_with_replacement
from shop import Exam, Shop, draw_colours, draw_papers, generator


def products(s, x, powers=1):
    """colour, and colour times s, s^2, ... : 3 + 12 * powers numbers for each patch"""
    s = np.repeat(s, x.shape[1], 0)
    x = x.reshape(-1, 3)
    parts = [x] + [(x[:, :, None] * (s ** k)[:, None]).reshape(len(x), -1) for k in range(1, powers + 1)]
    return np.concatenate(parts, 1)


def polynomial(s, x, degree):
    z = np.concatenate([np.repeat(s, x.shape[1], 0), x.reshape(-1, 3)], 1)
    columns = [np.ones(len(z))]
    for d in range(1, degree + 1):
        columns += [np.prod(z[:, list(c)], 1) for c in combinations_with_replacement(range(7), d)]
    return np.stack(columns, 1)


def rival(world, seed, past, make, curve):
    """past papers with 16 patches each; the ink is used in full precision"""
    shop, exam = Shop(world, [seed]), Exam(Shop(world, [seed]))
    ink = lambda s, x: np.tanh(x @ shop.table(s))
    s, x = draw_papers([generator(seed, "pool")], past).astype(float), draw_colours([generator(seed, "colours")], past, 16).astype(float)
    y = ink(s, x)[0].reshape(-1, 3)
    fit = np.linalg.lstsq(make(s[0], x[0]), np.arctanh(y) if curve else y, rcond=None)[0]
    s, x = exam.s.astype(float), exam.x.astype(float)
    guess = make(s[0], x[0]) @ fit
    guess = np.tanh(guess) if curve else guess
    return float(((guess - ink(s, x)[0].reshape(-1, 3)) ** 2).mean() / exam.ignoring[0]), fit.size


if __name__ == "__main__":
    rows = []
    for world in ("bleed", "odd"):
        for name, past, make, curve in [
                ("curve known, 12 products", 1500, products, True), ("curve known, 12 products", 10, products, True),
                ("curve known, powers to 3", 1500, lambda s, x: products(s, x, 3), True),
                ("curve known, powers to 5", 1500, lambda s, x: products(s, x, 5), True),
                ("curve known, powers to 5", 30, lambda s, x: products(s, x, 5), True),
                ("curve unknown, polynomial of degree 4", 1500, lambda s, x: polynomial(s, x, 4), False)]:
            got = [rival(world, seed, past, make, curve) for seed in range(10)]
            errors = [e for e, _ in got]
            rows.append(dict(world=world, name=name, past=past, weights=got[0][1], error=errors))
            print(f"{world:6s}{name:39s}{past:6d} papers {got[0][1]:6d} weights  mean {np.mean(errors):.5f}  worst {max(errors):.5f}", flush=True)
    json.dump(rows, open("runs/rivals.json", "w"), indent=1)
