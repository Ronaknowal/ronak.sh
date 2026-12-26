"""python -B make_results.py : writes src/learn/data/matching-results.js from public/learn-code/matching/runs/ and settings.json.
With the word `draft` it reads the tuning runs instead: only for building the page, never for publishing."""
import json
import os
import sys

import numpy as np
from scipy.stats import t as student

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/matching")
sys.path.insert(0, CODE)
sys.dont_write_bytecode = True
from exams import EXAMS, PENALTIES, STRAIGHT, TAUS  # noqa: E402
from signs import NAMES  # noqa: E402

EVEN, UNEVEN = list(EXAMS)[:5], list(EXAMS)[5:]


def rows(name):
    path = os.path.join(CODE, "runs", name + ".jsonl")
    return [json.loads(line) for line in open(path, encoding="utf8")] if os.path.exists(path) else []


def interval(a, b=None):
    d = np.array(a, float) - (0 if b is None else np.array(b, float))
    return [float(d.mean()), float(student.ppf(.975, len(d) - 1) * d.std(ddof=1) / len(d) ** .5)]


def tidy(x):
    return {k: tidy(v) for k, v in x.items()} if isinstance(x, dict) else [tidy(v) for v in x] if isinstance(x, (list, tuple)) else x if isinstance(x, (str, bool)) else round(float(x), 5)


def build(draft=False):
    worlds = [990, 991, 992] if draft else list(range(910, 922))
    load = lambda f: json.load(open(os.path.join(CODE, f), encoding="utf8"))
    runs, settings = [load(f"runs/{'tune' if draft else 'final'}-{w}.json") for w in worlds], load("settings.json")
    key = {n: {"average": "average", "pulled": "pulled average", "nearest": "nearest",
               "sum": f"sum|{s['sum'][0]}", "vote": f"mean|{s['mean'][0]}", "straight": f"straight|{s['straight'][0]}",
               "corrected": "corrected|{}|{}".format(*s["corrected"]), "known": "forms known"} for n, s in settings.items()}
    get = lambda e, n, r: [run["exams"][e][n]["right"][key[n][r]] for run in runs]
    even = {n: {e: {r: get(e, n, r) for r in ("average", "vote", "nearest", "corrected", "straight") + (("known",) if e in ("2 forms", "4 forms") else ())} for e in EVEN} for n in NAMES}
    curve = {n: {e: [float(np.mean([run["exams"][e][n]["right"][f"mean|{i}"] for run in runs])) for i in range(len(TAUS))] for e in EVEN} for n in NAMES}
    soft = {n: {e: [run["exams"][e][n]["right"]["mean|0"] for run in runs] for e in EVEN} for n in NAMES}
    uneven, count = {}, {}
    for n in NAMES:
        for e in UNEVEN:
            for r in ("average", "pulled", "nearest", "sum", "vote", "corrected"):
                t = np.array([run["exams"][e][n]["by count"][key[n][r]] for run in runs], float)      # [world, 1..10 examples, right and asked]
                share = t[..., 0] / t[..., 1]
                k = np.arange(1, 11)
                uneven.setdefault(n, {}).setdefault(e, {})[r] = {
                    "equal": (t[..., 0].sum(1) / t[..., 1].sum(1)).tolist(),
                    "shares": ((t[..., 0] * k).sum(1) / (t[..., 1] * k).sum(1)).tolist(),
                    "few": (t[:, :2, 0].sum(1) / t[:, :2, 1].sum(1)).tolist()}
                count.setdefault(n, {}).setdefault(e, {})[r] = share.mean(0).tolist()
    d = {}
    for n in NAMES:
        for e in EVEN:
            v = even[n][e]
            for a, b in (("vote", "average"), ("vote", "nearest"), ("corrected", "vote"), ("corrected", "average"), ("straight", "average"), ("known", "vote"), ("straight", "vote"), ("nearest", "vote")):
                if a in v:
                    d[f"{a} - {b}, {e}, {n}"] = interval(v[a], v[b])
            d[f"vote - soft, {e}, {n}"] = interval(v["vote"], soft[n][e])
            d[f"average - soft, {e}, {n}"] = interval(v["average"], soft[n][e])
        for e in UNEVEN:
            for part in ("equal", "shares", "few"):
                for a, b in (("vote", "sum"), ("vote", "average"), ("pulled", "average"), ("vote", "pulled"), ("corrected", "vote")):
                    d[f"{a} - {b}, {part}, {e}, {n}"] = interval(uneven[n][e][a][part], uneven[n][e][b][part])
        for e in UNEVEN:                                  # both ways of counting at the same dial: once the dial of either rule
            for rule in ("sum", "mean"):
                i = settings[n][rule][0]
                few = {}
                for r in ("sum", "mean"):
                    t = np.array([run["exams"][e][n]["by count"][f"{r}|{i}"] for run in runs], float)
                    few[r] = t[:, :2, 0].sum(1) / t[:, :2, 1].sum(1)
                d[f"vote - sum at the dial of {'the vote' if rule == 'mean' else 'the sum'}, few, {e}, {n}"] = interval(few["mean"], few["sum"])
    chosen = {n: {"tau": TAUS[s["mean"][0]], "tau sum": TAUS[s["sum"][0]], "tau corrected": TAUS[s["corrected"][0]], "penalty": PENALTIES[s["corrected"][1]],
                  "straight": STRAIGHT[s["straight"][0]]} for n, s in settings.items()}
    for n in NAMES:                                       # cosine at tau is squared distance at 2 tau, here in units of a sign's squared width
        chosen[n]["in widths"] = [2 * chosen[n]["tau"] / run["width"][n][0] for run in runs]

    kind = "tune" if draft else "test"
    built, signs = {}, {}
    sign_worlds = worlds if draft else list(range(910, 918))
    seeds = [1] if draft else [11, 12, 13, 14]
    for r in rows("card-" + kind):
        if r["where"] == "built" and r["seed"] in seeds and r["steps"] in (0, 2500):
            for k in ("plain vote", "weighted by the card's spread", "told which two count"):
                if k in r:
                    built.setdefault(k, {})[r["seed"]] = r[k]
            if "right" in r:
                built.setdefault(r["arm"], {})[r["seed"]] = r["right"]
                if r["arm"] == "card":
                    built.setdefault("other card", {})[r["seed"]] = r["right with the summary of another card"]
        elif r["where"] != "built":
            for k in ("plain vote", "corrected vote"):
                if k in r:
                    signs.setdefault(str(r["K"]), {}).setdefault(k, {})[r["seed"]] = r[k]
            if "right" in r and r["steps"] == 800:
                signs.setdefault(str(r["K"]), {}).setdefault(r["arm"], {})[r["seed"]] = r["right"]
                if r["arm"] == "card":
                    signs[str(r["K"])].setdefault("other card", {})[r["seed"]] = r["right with the summary of another card"]
    dial = {}
    for r in rows("dial-" + kind):
        if r["steps"] == 600:
            dial.setdefault(r["dial"], {})[r["world"]] = r["right"] + [r["tau"], r["loss"]]
    untrained = {r["world"]: r["right"] for r in rows("dial-untrained")}
    if not draft:
        assert sorted(untrained) == worlds
        for part in [built, *signs.values()]:
            for k, v in part.items():
                assert sorted(v) == (seeds if part is built else sign_worlds), (k, sorted(v))
        for k, v in dial.items():
            assert sorted(v) == worlds, (k, sorted(v))
    built = {k: [v[s] for s in sorted(v)] for k, v in built.items()}
    signs = {K: {k: [v[s] for s in sorted(v)] for k, v in part.items()} for K, part in signs.items()}
    dial = {k: {"5-way": [v[w][0] for w in sorted(v)], "20-way": [v[w][1] for w in sorted(v)], "tau": [v[w][2] for w in sorted(v)], "loss": [v[w][3] for w in sorted(v)]} for k, v in dial.items()}
    if draft:
        d |= {n: [0, 0] for n in ("card - alone, built", "card - alone, signs, 1", "card - alone, signs, 5", "0.1 - 1, dial, 5-way", "0.1 - 1, dial, 20-way",
                                  "learned - 0.1, dial, 5-way", "learned - 0.1, dial, 20-way", "corrected vote - plain vote, signs, 5", "corrected vote - card, signs, 5", "alone - plain vote, signs, 5", "card - plain vote, signs, 5",
                                  "0.1 - linear map, dial, 5-way", "0.1 - linear map, dial, 20-way")}
    if not draft:
        d["card - alone, built"] = interval(built["card"], built["alone"])
        d["card - other card, built"] = interval(built["card"], built["other card"])
        for K, v in signs.items():
            for a, b in (("card", "alone"), ("card", "other card"), ("card", "plain vote"), ("alone", "plain vote"), ("corrected vote", "plain vote"), ("corrected vote", "card")):
                d[f"{a} - {b}, signs, {K}"] = interval(v[a], v[b])
        for i, e in enumerate(("5-way", "20-way")):
            d[f"0.1 - linear map, dial, {e}"] = interval(dial["0.1"][e], [untrained[w]["linear map"][i] for w in worlds])
            d[f"0.1 - 1, dial, {e}"] = interval(dial["0.1"][e], dial["1"][e])
            d[f"learned - 0.1, dial, {e}"] = interval(dial["learned"][e], dial["0.1"][e])
    out = {"worlds": len(worlds), "taus": TAUS, "even": even, "curve": curve, "uneven": uneven, "count": count, "chosen": chosen,
           "differences": d, "built": built, "signs": signs, "dial": dial,
           "untrained": {n: {e: [untrained[w][n][i] for w in untrained] for i, e in enumerate(("5-way", "20-way"))} for n in NAMES}}
    done = tidy(out)
    done["differences"] = {k: [round(float(x), 9) for x in v] for k, v in d.items()}  # rounded once only, on the page
    return done


if __name__ == "__main__":
    draft = "draft" in sys.argv
    out = build(draft)
    page = dict(out, uneven={n: out["uneven"][n] for n in NAMES}, count={"linear map": out["count"]["linear map"]})
    with open(os.path.join(ROOT, "src/learn/data/matching-results.js"), "w", encoding="utf8", newline="\n") as f:
        f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\n" + ("// DRAFT\n" if draft else "") + "export default " + json.dumps(page, separators=(",", ":")) + ";\n")
    for n in NAMES:
        for e, v in out["even"][n].items():
            print(f"{n:18}{e:15}" + "  ".join(f"{r} {np.mean(x):.4f}" for r, x in v.items()), " soft", out["curve"][n][e][0])
        for e, v in out["uneven"][n].items():
            for part in ("equal", "shares", "few"):
                print(f"{n:18}{e:15}{part:7}" + "  ".join(f"{r} {np.mean(x[part]):.4f}" for r, x in v.items()))
    print(out["chosen"])
    for part in ("built", "signs", "dial"):
        print(part, json.dumps(out[part]))
    for k, (m, h) in out["differences"].items():
        print(f"{k:60}{100 * m:7.2f} +- {100 * h:.2f}   {'settled' if abs(m) > h else 'NOT settled'}")
