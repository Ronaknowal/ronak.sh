"""Turns the saved scores of run_finals.py and shelf.py (runs/) into results.json: every number the page prints,
with full digits. Trains nothing.   python -B make_results.py [folder for the output; default: this folder]

miss        root of the mean squared error over all unseen squares of a cell, against the minutes without timing noise
difference  miss of arm A minus miss of arm B, festival by festival (root of the mean squared error on that
            festival's unseen squares), averaged over the festivals both arms were run on, with a 95% t interval
"""
import os, sys, json
import numpy as np
from scipy import stats

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.path.join(HERE, "runs")
SEENS = (7, 9, 12, 15)
RULES = {"one crew": 1.0, "two crews": 0.0, "half": 0.5, "outside": 1.5}


def load(name):
    f = np.load(os.path.join(RUNS, name))
    cells = [(float(q), int(s)) for q, s in f["cells"]]
    return {"cells": cells, "count": f["count"], "se": {k: f[k] for k in f.files if k not in ("cells", "count")}}


def miss(book, arm, cell):
    i = book["cells"].index(cell)
    se, ok = book["se"][arm][i], ~np.isnan(book["se"][arm][i])
    return float(np.sqrt(se[ok].sum() / book["count"][i][ok].sum()))


def per_festival(book, arm, cell):
    i = book["cells"].index(cell)
    return np.sqrt(book["se"][arm][i] / book["count"][i])


def difference(a, b):
    """a, b: per-festival misses (nan where an arm was not run). Mean of a - b, its 95% t interval, the festivals used."""
    d = (a - b)[~np.isnan(a - b)]
    half = stats.t.ppf(0.975, len(d) - 1) * d.std(ddof=1) / np.sqrt(len(d))
    return {"mean": float(d.mean()), "low": float(d.mean() - half), "high": float(d.mean() + half), "festivals": int(len(d)),
            "a ahead": int((d < 0).sum()), "b ahead": int((d > 0).sum())}


def build():
    main, alone, pooled, per_count = load("main.npz"), load("alone.npz"), load("pooled.npz"), load("pooled-per-count.npz")
    look, other, pairs, sizes = load("lookup.npz"), load("between.npz"), load("pair-numbers.npz"), load("pooled-sizes.npz")
    books = [main, alone, pooled, per_count, look]
    where = {arm: b for b in books for arm in b["se"]}
    out = {"seens": list(SEENS), "miss": {}, "difference": {}, "bells": {}}

    def row(arm, rule):
        return [miss(where[arm], arm, (RULES[rule], s)) if (RULES[rule], s) in where[arm]["cells"] else None for s in SEENS]

    for arm in where:
        out["miss"][arm] = {rule: row(arm, rule) for rule in ("one crew", "two crews")}
    for arm in other["se"]:
        out["miss"].setdefault("other: " + arm, {}).update({rule: [miss(other, arm, (RULES[rule], s)) for s in SEENS] for rule in ("half", "outside")})

    def diff(a, b, rule, book_a=None, book_b=None, name=None):
        ba, bb = book_a or where[a], book_b or where[b]
        out["difference"][name or f"{a} - {b}, {rule}"] = [
            difference(per_festival(ba, a, (RULES[rule], s)), per_festival(bb, b, (RULES[rule], s)))
            if (RULES[rule], s) in ba["cells"] and (RULES[rule], s) in bb["cells"] else None for s in SEENS]

    plain, pool, count = "plain network per festival", "one plain network for all 1,600 new festivals", "one plain network for the 400 new festivals of a count"
    for rule in ("one crew", "two crews"):
        for b in ("nearest seen", plain, count, "told both rules (sampled)"):
            diff("told the sum", b, rule)
        diff(plain, "nearest seen", rule)
        diff(count, plain, rule)
        diff(pool, plain, rule)
        diff("reader practised on sums, past 201", "told the sum", rule)
        diff("reader practised on spread, past 201", "reader, past 201", rule)
        diff("look-up, past 201", "reader, past 201", rule)
        diff("look-up, past 201", "bells chosen, past 201", rule)
        diff("look-up, past 201", plain, rule)
        diff("look-up, past 201", count, rule)
        diff("look-up, past 201", "told both rules (sampled)", rule)
        for seed in (201, 202, 203):
            reader, bells, bell = f"reader, past {seed}", f"bells chosen, past {seed}", f"one bell, past {seed}"
            for b in ("told the sum", "told both rules (sampled)", plain, pool, count, bell, bells, "nearest seen"):
                diff(reader, b, rule)
            for b in ("told the sum", "told both rules (sampled)", plain, count, bell, "nearest seen"):
                diff(bells, b, rule)
            diff(f"bells 2, past {seed}", "told the sum", rule)
            diff(f"bells 16, past {seed}", bells, rule)
            diff(bell, "told the sum", rule)
    for rule in ("half", "outside"):
        o = lambda a, b: diff(a, b, rule, other, other, f"other: {a} - {b}, {rule}")
        for a in ("reader practised on both", "reader practised on spread", "reader practised on sums", "bells chosen, both", "bells chosen, spread", "one bell, both", "one bell, spread", "told the family 0 to 1 (sampled)", "told this rule (sampled)"):
            o(a, "told the sum")
        o("reader practised on both", "one bell, both"); o("bells chosen, both", "one bell, both"); o("reader practised on both", "bells chosen, both")
        o("reader practised on spread", "one bell, spread"); o("reader practised on spread", "bells chosen, spread"); o("reader practised on spread", "reader practised on both")
        o("told this rule (sampled)", "reader practised on spread"); o("told the family 0 to 1 (sampled)", "reader practised on spread")
    # sizes of the mixtures
    for seed, kind in ((201, "both"), (202, "both"), (203, "both"), (201, "spread")):
        f = np.load(os.path.join(RUNS, f"bells-{kind}-past{seed}.npz"))
        out["bells"][f"{kind} {seed}"] = {str(int(k)): float(v) for k, v in zip(f["sizes"], f["held"])}
    # the control with pair numbers, and the pools: 12 seen squares, the festivals each arm was run on
    twelve = [("one crew", (1.0, 12)), ("two crews", (0.0, 12))]
    out["pair numbers"] = {arm: {rule: miss(pairs, arm, c) for rule, c in twelve} for arm in pairs["se"]}
    out["pools"] = {}
    for size, n in (("pools of 1", 10), ("pools of 20", 40)):
        cut = lambda book, arm, c: float(np.sqrt(book["se"][arm][book["cells"].index(c)][:n].sum() / book["count"][book["cells"].index(c)][:n].sum()))
        out["pools"][size] = {"festivals per rule": n, **{rule: {size: cut(sizes, size, c), "400 of this count": cut(per_count, count, c), "1,600": cut(pooled, pool, c), "plain network per festival": cut(alone, plain, c), "nearest seen": cut(main, "nearest seen", c)} for rule, c in twelve}}
        for rule, c in twelve:
            out["difference"][f"{size} - 400 of this count, {rule}, 12 seen"] = difference(per_festival(sizes, size, c), per_festival(per_count, count, c))
            out["difference"][f"{size} - plain network per festival, {rule}, 12 seen"] = difference(per_festival(sizes, size, c), per_festival(alone, plain, c))
    # the exception
    odd = json.load(open(os.path.join(RUNS, "odd.json"), encoding="utf8"))
    out["odd"] = {}
    for key, v in odd.items():
        cnt, found, true = np.array(v["count"]), np.array(v["set aside"]), np.array(v["odd square"])
        se = {k: np.array(x) for k, x in v["se"].items()}
        r = {k: float(np.sqrt(x.sum() / cnt.sum())) for k, x in se.items()}
        r["difference set aside - told the sum"] = difference(np.sqrt(se["told the sum, most surprising square set aside"] / cnt), np.sqrt(se["told the sum"] / cnt))
        r["difference told the sum - nearest seen"] = difference(np.sqrt(se["told the sum"] / cnt), np.sqrt(se["nearest seen"] / cnt))
        r["something set aside"] = float((found >= 0).mean())
        if "no exception" not in key:
            r.update({"right square set aside": float((found == true).mean()), "wrong square set aside": float(((found != true) & (found >= 0)).mean())})
        out["odd"][key] = r
    # the shelf
    worlds = json.load(open(os.path.join(RUNS, "shelf.json"), encoding="utf8"))["worlds"]
    a, b = "shelf, 40 plain starts", "shelf, evenings grouped first"
    for w in worlds:
        best = a if w["past loss"][a] <= w["past loss"][b] else b
        w["past loss"]["shelf, the search with the lower past loss"] = w["past loss"][best]
        for m in w["miss"].values():
            m["shelf, the search with the lower past loss"] = m[best]
    arms = list(worlds[0]["miss"]["new 3"])
    out["shelf"] = {"worlds": [{"seed": w["seed"], "groups": w["groups"], "past loss": w["past loss"], "new 3": w["miss"]["new 3"]} for w in worlds],
                    "median": {key: {arm: float(np.median([w["miss"][key][arm] for w in worlds])) for arm in arms} for key in worlds[0]["miss"]},
                    "worst": {key: {arm: float(np.max([w["miss"][key][arm] for w in worlds])) for arm in arms} for key in worlds[0]["miss"]},
                    "not arrived": {arm: int(sum(w["past loss"][arm] > 0.6 for w in worlds)) for arm in worlds[0]["past loss"]},
                    "median past loss": {arm: float(np.median([w["past loss"][arm] for w in worlds])) for arm in worlds[0]["past loss"]},
                    "below nearest and bell": {arm: int(sum(w["miss"]["new 3"][arm] < min(w["miss"]["new 3"]["nearest past evening"], w["miss"]["new 3"]["one bell from past evenings"]) for w in worlds)) for arm in arms}}
    return out


if __name__ == "__main__":
    folder = sys.argv[1] if len(sys.argv) > 1 else HERE
    json.dump(build(), open(os.path.join(folder, "results.json"), "w", encoding="utf8", newline="\n"), indent=1)
    print("results.json written")
