"""The same dial on a second world: the sail cart and its notebooks. Tables, exact scores.

python cart.py tune mixed 2000      all settings on notebooks 200 to 219; writes the chosen ones
python cart.py final mixed 2000     the chosen settings on fresh notebooks 3000 to 3019
python cart.py versions 2000        four versions of the fresh mixed notebooks, sharpness 10
python cart.py report               the tables, from the saved results
sail_cart.py and make_notebooks.py are the files of the lesson on offline RL, copied.
"""
import sys

import numpy as np
import arms
from compare import load, save
from make_notebooks import best_trips, count_table, make_notebook
from sail_cart import GAMMA, P, R, always, score
from tables import bootstrap

TUNE, FRESH = range(200, 220), range(3000, 3020)
GRIDS = {
    "clone": [{}],
    "best_trips": [{"share": x} for x in (0.02, 0.05, 0.1, 0.2, 0.3, 0.5)],
    "one_step": [{"sharpness": x} for x in (0.3, 1, 3, 10, 30, 100)],
    "iql": [{"tau_V": t, "sharpness": x} for t in (0.6, 0.9, 0.99) for x in (1, 10)],
    "allowed_actions": [{"min_share": x} for x in (0.05, 0.1, 0.15, 0.2, 0.3, 0.5)],
    "cql": [{"c_cql": x} for x in (0.01, 0.03, 0.1, 0.3, 1, 3)],
}
BEYOND = {("share", 0.02): 0.01, ("share", 0.5): 0.7, ("sharpness", 0.3): 0.1, ("sharpness", 100): 300,
          ("min_share", 0.05): 0.02, ("min_share", 0.5): 0.7, ("c_cql", 0.01): 0.003, ("c_cql", 3): 10}
IQL_BEYOND = {("tau_V", 0.6): 0.55, ("tau_V", 0.99): 0.999, ("sharpness", 1): 0.3, ("sharpness", 10): 30}


def policy_of(arm, setting, book, tables):
    if arm == "best_trips":
        M = count_table(book, best_trips(book, setting["share"]))[0]
        return arms.likeliest(np.where(M.sum(1, keepdims=True) > 0, M, tables[0]), tables[0])
    extra = {} if arm == "clone" else {"gamma": GAMMA}
    return getattr(arms, arm)(book, *tables, **setting, **extra)


def run(arm, setting, books):
    choices = [policy_of(arm, setting, book, tables) for book, tables in books]
    return {"setting": setting, "scores": [round(score(always(c)), 4) for c in choices], "sails": [[int(x) for x in c] for c in choices]}


def open_books(kind, hours, seeds):
    books = [make_notebook(kind, hours, seed) for seed in seeds]
    return [(book, count_table(book)) for book in books]


def tune(kind, hours):
    books, report = open_books(kind, hours, TUNE), {}
    for arm, grid in GRIDS.items():
        entries = [run(arm, s, books) for s in grid]
        best = max(entries, key=lambda e: np.median(e["scores"]))        # max keeps the first of equals
        for k, v in list(best["setting"].items()):                      # an edge winner gets one more value beyond
            beyond = (IQL_BEYOND if arm == "iql" else BEYOND).get((k, v))
            if beyond is not None:
                entries.append(run(arm, {**best["setting"], k: beyond}, books))
        best = max(entries, key=lambda e: np.median(e["scores"]))
        report[arm] = {"chosen": best["setting"], "tried": [{"setting": e["setting"], "median": round(float(np.median(e["scores"])), 2)} for e in entries]}
        print(kind, hours, arm, best["setting"], report[arm]["tried"][entries.index(best)]["median"], flush=True)
    save(f"cart-tune-{kind}-{hours}.json", report)


def final(kind, hours):
    chosen, books = load(f"cart-tune-{kind}-{hours}.json"), open_books(kind, hours, FRESH)
    save(f"cart-final-{kind}-{hours}.json", {arm: run(arm, chosen[arm]["chosen"], books) for arm in GRIDS})


def true_averages(tables):
    N = tables[0]
    return N, np.where(N > 0, R, 0.0), np.where(N[..., None] > 0, P, 0.0)


def without(book, rows):
    keep = np.ones(len(book["sail"]), bool)
    keep[rows] = False
    return count_table(book, keep)


def versions(hours):
    out = []
    for seed, (book, tables) in zip(FRESH, open_books("mixed", hours, FRESH)):
        N = tables[0]
        s = (book["miles"] - 1) * 5 + book["wind"]
        rare = np.flatnonzero(N[s, book["sail"]] < 5)                    # lines of pairs with fewer than five tries
        others = np.random.default_rng(seed).choice(len(s), len(rare), replace=False)
        four = {"as it is": tables, "true averages": true_averages(tables), "rare pairs out": without(book, rare), "as many random lines out": without(book, others)}
        for name, t in four.items():
            for tau_V in (0.5, 0.9, 0.999):
                c = arms.iql(book, *t, tau_V=tau_V, sharpness=10, gamma=GAMMA)
                out.append({"seed": seed, "version": name, "tau_V": tau_V, "score": round(score(always(c)), 4), "lines_out": len(rare)})
    save(f"cart-versions-{hours}.json", out)


def middle(x):
    """Median with its 95% bootstrap interval over notebooks."""
    x = np.asarray(x, float)
    draws = np.median(x[np.random.default_rng(0).integers(len(x), size=(10000, len(x)))], axis=1)
    return np.median(x), *np.percentile(draws, [2.5, 97.5])


def report():
    text = lambda x: "{:6.1f} ({:.1f} to {:.1f})".format(*middle(x))
    print("Score: 0 = even random sail, 100 = best policy. Median of 20 fresh notebooks (95% bootstrap interval).")
    for kind in ("mixed", "random", "careful"):
        for hours in (2000, 8000):
            data = load(f"cart-final-{kind}-{hours}.json")
            gate = np.array(data["allowed_actions"]["scores"])
            print(f"\n{kind} notebook, {hours:,} hours")
            for arm in ("allowed_actions", "iql", "cql", "one_step", "best_trips", "clone"):
                setting = ", ".join(f"{k} {v}" for k, v in data[arm]["setting"].items()) or "none"
                less = "" if arm == "allowed_actions" else f"   minus allowed actions {text(np.array(data[arm]['scores']) - gate)}"
                print(f"  {arm:16}{setting:28}{text(data[arm]['scores']):26}{less}")
            for one, other in (("iql", "one_step"), ("iql", "cql"), ("best_trips", "iql")):
                print(f"  {one} minus {other}: {text(np.array(data[one]['scores']) - np.array(data[other]['scores']))}")
    print("\nFour versions of the mixed notebooks. Sharpness 10. Median score at tau_V 0.5, 0.9 and 0.999, and the fall from 0.5 to 0.999\n(the median of the 20 paired falls, not the difference of the two medians)")
    for hours in (2000, 8000):
        rows = load(f"cart-versions-{hours}.json")
        print(f"{hours:,} hours, {np.mean([r['lines_out'] for r in rows]):.0f} lines out on average")
        for name in ("as it is", "true averages", "rare pairs out", "as many random lines out"):
            x = [np.array([r["score"] for r in rows if r["version"] == name and r["tau_V"] == t]) for t in (0.5, 0.9, 0.999)]
            print(f"  {name:26}" + "".join(f"{np.median(v):8.1f}" for v in x) + f"    fall {text(x[0] - x[2])}")


if __name__ == "__main__":
    what = sys.argv[1]
    if what == "report":
        report()
    elif what == "versions":
        versions(int(sys.argv[2]))
    else:
        {"tune": tune, "final": final}[what](sys.argv[2], int(sys.argv[3]))
