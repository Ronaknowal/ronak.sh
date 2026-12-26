"""python -B make_results.py : writes src/learn/data/graph-meta-results.js from public/learn-code/graph-meta/runs/ and settings.json."""
import glob
import json
import os
import sys

import numpy as np
from scipy.stats import t as student

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/graph-meta")
sys.path.insert(0, CODE)
sys.dont_write_bytecode = True
WORLDS = range(1200, 1205)
load = lambda f: json.load(open(os.path.join(CODE, f), encoding="utf8"))
USED = {"average": "average", "batch": "batch average", "renewed": "renewed | tau 0.1, weight 1", "careful": "renewed | mixed",
        "spread": "spreading | mixed", "spread usual": "spreading | usual", "told": "renewed, told equal | usual", "told mixed": "renewed, told equal | mixed",
        "equal only": "equal totals only | usual", "equal only mixed": "equal totals only | mixed", "one to one": "one to one",
        "counted": "counted | mixed", "counted usual": "counted | usual", "best usual": "renewed | usual"}


def interval(a, b):
    d = np.array(a, float) - np.array(b, float)
    return [float(d.mean()), float(student.ppf(.975, len(d) - 1) * d.std(ddof=1) / len(d) ** .5)]


def tidy(x):
    return {k: tidy(v) for k, v in x.items()} if isinstance(x, dict) else [tidy(v) for v in x] if isinstance(x, (list, tuple)) else x if isinstance(x, (str, bool)) or x is None else round(float(x), 5)


def card():
    """One card of shaded puzzles for the drawing, from a seed of its own ([500, 20]; neither a tuning nor a final seed): places, true names, names by three rules."""
    import puzzles as p
    import rules as r
    X, Q, y = p.bands(np.random.default_rng([500, 20]), p.same_of_each(200, 3, 20))
    s = {"average": r.average(X, Q), "piece by piece": p.piece_by_piece(X, Q), "side by side": p.side_by_side(X, Q)}
    score = {k: r.right(v, y) for k, v in s.items()}
    # A typical card: the one whose three scores lie nearest to the three means.
    i = int(sum((score[k] - score[k].mean()) ** 2 for k in s).argmin())
    return {"named": X[i, :, 0].round(2).tolist(), "loose": Q[i].round(2).tolist(), "truth": y[i].tolist(), "names": {k: v[i].argmax(-1).tolist() for k, v in s.items()}}


def build():
    runs = [load(f"runs/final-{w}.json")["right"] for w in WORLDS]
    exams, names = [c[9:] for c in runs[0] if c.startswith("1 named")], ("1 named", "5 named")
    five = {**USED, "renewed": "renewed | usual", "spread": "spreading | usual"}
    get = lambda K, e, k: [run[f"{K}, {e}"][k] for run in runs]
    right = {K: {e: {short: get(K, e, k) for short, k in (USED if K == "1 named" else five).items() if k in runs[0][f"{K}, {e}"]} for e in exams} for K in names}
    vote = load("runs/vote.json")
    for e in exams:
        right["5 named"][e]["vote"] = vote["5 named"][e]
    d = {K: {e: {k: interval(v, right[K][e]["average"]) for k, v in right[K][e].items() if k != "average"} for e in exams} for K in names}
    one = right["1 named"]
    extra = {"equal only: 1 minus 15": interval(np.subtract(one["1 of each"]["equal only"], one["1 of each"]["average"]), np.subtract(one["15 of each"]["equal only"], one["15 of each"]["average"])),
             "renewed: 15 minus 1": interval(np.subtract(one["15 of each"]["renewed"], one["15 of each"]["average"]), np.subtract(one["1 of each"]["renewed"], one["1 of each"]["average"])),
             "one to one - equal only": interval(one["1 of each"]["one to one"], one["1 of each"]["equal only"]),
             **{f"renewed - spread, {e}": interval(one[e]["renewed"], one[e]["spread"]) for e in exams},
             **{f"careful - spread, {e}": interval(one[e]["careful"], one[e]["spread"]) for e in exams},
             **{f"one to one - {k}": interval(one["1 of each"]["one to one"], one["1 of each"][k]) for k in ("told", "renewed", "careful", "spread", "counted")}}
    s = load("settings.json")["1 named"]["renewed"]
    tied = [{"tau": c["tau"], "weight": c["weight"], **{e: float(np.mean(get("1 named", e, key))) for e in ("15 of each", "uneven", "one kind")}}
            for c, key in [(s["usual"], "renewed | usual")] + [(c, f"renewed | tau {c['tau']}, weight {c['weight']}") for c in s["tied with it"]]]
    whose = {k: [run["whose"][k] for run in runs] for k in runs[0]["whose"]}
    whose_d = {k: interval(v, whose["average"]) for k, v in whose.items() if k != "average"}
    whose_d.update({f"other drawings - questions | {k}": interval(whose[f"other drawings of the same signs | {k}"], whose[f"the questions | {k}"]) for k in ("usual", "mixed")})
    floors = {k: [load(f"runs/floors-{w}.json")["one question, 1 named, 5 classes"][k] for w in WORLDS] for k in ("raw pixels", "centred pixels", "stroke directions", "linear map")}
    puzzle = load("runs/puzzle-final.json")["right"]
    out = {"worlds": len(runs), "exams": exams, "right": right, "gain": d, "extra": extra, "tied": tied, "whose": whose, "whose gain": whose_d, "floors": floors,
           "puzzle": puzzle, "puzzle gain": {e: {k: interval(v, puzzle[e]["average"]) for k, v in rules.items() if k != "average"} for e, rules in puzzle.items()}, "card": card()}
    from cards import uneven
    mix = {}
    for name, a in (("uneven", 2.), ("very uneven", .5)):
        mix[name] = np.mean([-np.sort(-uneven(np.random.default_rng(w), 200, 5, 30, a, 15), 1) for w in WORLDS], (0, 1)).tolist()
    out["mixture"] = mix
    files = sorted(glob.glob(os.path.join(CODE, "runs/ears-final-*.json")))
    if files:
        parts = [json.load(open(f)) for f in files]
        ears = {e: {c: [v for part in parts for v in part["right"][e][c]] for c in ("open ears", "deaf copy")} for e in parts[0]["right"]}
        assert [s for part in parts for s in part["seeds"]] == load("runs/puzzle-final.json")["seeds"]
        out["ears"] = ears
        out["ears gain"] = {e: interval(v["open ears"], v["deaf copy"]) for e, v in ears.items()}
        out["ears - side by side"] = {e: interval(v["open ears"], puzzle[e]["side by side"]) for e, v in ears.items()}
        out["ears - spreading"] = {e: interval(v["open ears"], puzzle[e]["spreading"]) for e, v in ears.items()}
        out["ears - piece by piece"] = {e: interval(v["open ears"], puzzle[e]["piece by piece"]) for e, v in ears.items()}
        out["side by side - spreading"] = {e: interval(puzzle[e]["side by side"], puzzle[e]["spreading"]) for e in ears}
        out["rates"] = [parts[0]["rate open"], parts[0]["rate deaf"]]
    return tidy(out)


if __name__ == "__main__":
    text = "// Written by make_results.py from the lesson's programs. Do not edit by hand.\nexport default " + json.dumps(build(), separators=(",", ":")) + ";\n"
    open(os.path.join(ROOT, "src/learn/data/graph-meta-results.js"), "w", encoding="utf8", newline="\n").write(text)
    print(len(text), "characters")
