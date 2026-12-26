"""Minutes and seconds: a score on waters where there is nothing to learn.

    python units.py 4601 --out results

60 waters in which no fly is better than another: strength = level + noise.
One member tied the flies of two of the eight bodies (drawn at random) and timed them in
seconds. The club's book copies her numbers and is read as minutes throughout.
The exam is the usual one: 16 readings with siblings, 24 exam flies.
"""
import argparse, json, os, sys, time
import numpy as np
from flies import World, split, average_precision, shuffled_expectation, SD_LEVEL, SD_NOISE
from arms import ridge_multi

ap = argparse.ArgumentParser()
ap.add_argument("seed", type=int)
ap.add_argument("--out", default="results")
args = ap.parse_args()
sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
world = World(args.seed, n_past=1, n_choose=1, n_exam=1)
X = world.fp
rng = np.random.default_rng([46, args.seed, 9])
SHIFT = float(np.log10(60.0))
RIDGE = 3.0
rows = {}
copies_exact = copies_other = 0


def add(name, pred, works):
    if works.all() or not works.any():
        return
    rows.setdefault(name, []).append(average_precision(pred, works) - works.mean())


for wi in range(60):
    t = world._water(rng, "exam")
    n = len(t["idx"])
    true = SD_LEVEL * rng.normal() + SD_NOISE * rng.normal(0, 1, n)          # no fly is better than another
    minutes = 10 ** (1 - true)
    seconds_writer = np.isin(t["body"], rng.choice(t["bodies"], 2, replace=False))
    notebook = np.where(seconds_writer, minutes * 60, minutes)               # the number each member wrote
    book = 1 - np.log10(notebook)                                            # the club reads every number as minutes
    # the check that needs the same casting twice: her notebook converted properly, against the club's book
    proper = 1 - np.log10(np.where(seconds_writer, notebook / 60, notebook))
    gap = proper - book
    copies_exact += int(np.sum(np.abs(gap[seconds_writer] - SHIFT) < 1e-9)); copies_other += int(np.sum(np.abs(gap[~seconds_writer]) > 1e-9))
    works_book = book > np.median(book); works_true = true > np.median(true)
    s, q = split(t, 16, 0.5, args.seed, 9, wi)
    gs, gq = t["idx"][s], t["idx"][q]
    line_book = ridge_multi(X[gs], X[gq], book[s], [RIDGE])[0]
    add("line, scored against the book", line_book, works_book[q])
    add("line fitted on the book, scored against the truth", line_book, works_true[q])
    add("line on a clean book, scored against the truth", ridge_multi(X[gs], X[gq], true[s], [RIDGE])[0], works_true[q])
    # a rule that sees only WHO wrote each reading: the average of that writer's measured flies
    w_s, w_q = seconds_writer[s], seconds_writer[q]
    mean_sec = book[s][w_s].mean() if w_s.any() else book[s].mean()
    mean_min = book[s][~w_s].mean() if (~w_s).any() else book[s].mean()
    add("writer only, scored against the book", np.where(w_q, mean_sec, mean_min), works_book[q])
    add("shuffled list, scored against the book", rng.normal(size=len(q)), works_book[q])
    # the readings put in a new order inside each writer: the fly no longer matters, the writer still does
    mixed = book.copy()
    for group in (seconds_writer, ~seconds_writer):
        ii = np.flatnonzero(group); mixed[ii] = mixed[rng.permutation(ii)]
    add("line after reshuffling inside each writer, scored against that book",
        ridge_multi(X[gs], X[gq], mixed[s], [RIDGE])[0], (mixed > np.median(mixed))[q])
    rows.setdefault("expected score of a shuffled list", []).append(shuffled_expectation(24, int(works_book[q].sum())))

out = dict(seed=args.seed, ridge=RIDGE, shift=SHIFT, rows={k: [float(x) for x in v] for k, v in rows.items()},
           copies_exact=copies_exact, copies_other=copies_other)
print(f"world {args.seed}: 60 waters with nothing to learn; two of eight bodies written in seconds; 16 readings with siblings, 24 exam flies")
for k, v in rows.items():
    print(f"  {k:68s} {np.nanmean(v):+.3f}   ({len(v)} waters)")
print(f"  castings of the seconds writer whose two copies differ by exactly {SHIFT:.3f}: {copies_exact}; castings of the others that differ at all: {copies_other}")
out["cpu_seconds"] = time.process_time() - t0
os.makedirs(args.out, exist_ok=True)
json.dump(out, open(os.path.join(args.out, f"units_{args.seed}.json"), "w"))
print(f"processor seconds {out['cpu_seconds']:.1f}")
