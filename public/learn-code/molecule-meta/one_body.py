"""Practice 4: twelve readings, all on ONE body, against twelve readings spread over four bodies.

    python one_body.py 0

The exam is the usual one (24 flies on four other bodies). Fixed settings: line ridge 1,
pull 10, look-up of the 10 most similar past waters.
"""
import sys
import numpy as np
from flies import World, split, average_precision, shuffled_expectation
from arms import Book, ridge_multi

sys.stdout.reconfigure(encoding="utf-8")
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 0
w = World(seed); book = Book(w); X = w.fp
rows = {}
for wi, t in enumerate(w.exam):
    spread, q = split(t, 12, 0.0, seed, 1, wi)                    # 3 readings on each of the 4 other bodies
    other = [b for b in t["bodies"] if b not in set(t["body"][q])]
    one = np.flatnonzero(t["body"] == other[0])                   # all 12 flies of one of them
    works = t["works"][q]
    for name, s in (("spread over four bodies", spread), ("all on one body", one)):
        gs, gq, ys = t["idx"][s], t["idx"][q], t["p"][s]
        order = book.similar_order(gs, ys)[:10]
        answers = {"line": ridge_multi(X[gs], X[gq], ys, [1.0])[0],
                   "pull to the average": ridge_multi(X[gs], X[gq], ys, [10.0], book.w_bar)[0],
                   "past average, readings unused": X[gq] @ book.w_bar,
                   "similar past waters": book.G[gq][:, order].mean(1)}
        for arm, pred in answers.items():
            rows.setdefault((arm, name), []).append(average_precision(pred, works) - works.mean())
    rows.setdefault("floor", []).append(shuffled_expectation(24, int(works.sum())))
print(f"world {seed}, 30 exam waters, 12 readings, 24 exam flies; a shuffled list is expected to score {np.mean(rows['floor']):+.3f}")
for arm in ("line", "pull to the average", "past average, readings unused", "similar past waters"):
    print(f"  {arm:32s} spread over four bodies {np.mean(rows[(arm, 'spread over four bodies')]):+.3f}   all on one body {np.mean(rows[(arm, 'all on one body')]):+.3f}")
