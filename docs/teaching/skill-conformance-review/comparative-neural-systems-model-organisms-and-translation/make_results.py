"""Write src/learn/data/comparative-results.js from the lesson's saved program outputs.

Inputs (public/learn-code/comparative/): results.json (bench.py, the 20 final worlds),
delays.json (delays.py), draws.json (draws.py).  Nothing is rounded for the tables; the lab's
example readings are rounded to 4 decimals of log10 (a thousandth of a per cent).
Run:  python -B make_results.py   (from any folder)
"""
import json
import math
from pathlib import Path

import numpy as np
from scipy import stats

ROOT = Path(__file__).resolve().parents[4]
CODE = ROOT / "public" / "learn-code" / "comparative"
OUT = ROOT / "src" / "learn" / "data" / "comparative-results.js"
Z = 0.6744897501960817

R = json.loads((CODE / "results.json").read_text(encoding="utf-8"))
D = json.loads((CODE / "delays.json").read_text(encoding="utf-8"))
W = json.loads((CODE / "draws.json").read_text(encoding="utf-8"))
S = R["settings"]
KINDS = ["same", "size", "lineage"]
SE = S["sigma"] / math.sqrt(S["readings"])


def arr(zeta, kind, arm, zp=0.05):
    return np.array(R["medians"][f"{zeta}|{zp}"][kind][arm])


def paired(a, b):
    d = a - b
    half = stats.t.ppf(0.975, len(d) - 1) * d.std(ddof=1) / math.sqrt(len(d))
    return {"mean": float(d.mean()), "half": float(half)}


# Tables: factor off = 10 ** (mean over worlds of the per-world median |log10 error|)
table = {}
for zeta in S["zetas"]:
    for kind in KINDS:
        for arm, v in R["medians"][f"{zeta}|0.05"][kind].items():
            table.setdefault(str(zeta), {}).setdefault(kind, {})[arm] = 10 ** float(np.mean(v))
dish = {str(zp): {k: 10 ** float(np.mean(arr(0.05, "size", k, zp))) for k in ["human tissue in a dish", "dish, shift from mouse"]}
        for zp in S["zeta_preps"]}

best = "mouse+dog+macaque | line + primate step"
diffs = {
    "s1": {r: paired(arr(0.05, "lineage", best), arr(0.05, "lineage", r)) for r in [
        "mouse+dog+macaque | nearest relative", "mouse+dog+macaque | nearest in size", "mouse+macaque | one line",
        "mouse+dog+macaque | one line", "mouse+macaque | fixed exponent 0.25"]},
    "s2": {str(z): {
        "ratMinusDog": paired(arr(z, "size", "mouse+rat | one line"), arr(z, "size", "mouse+dog | one line")),
        "ratMinusCarryRat": paired(arr(z, "size", "mouse+rat | one line"), arr(z, "size", "mouse+rat | nearest in size")),
        "sameRatMinusMouse": paired(arr(z, "same", "mouse+rat | one line"), arr(z, "same", "carry the mouse number")),
    } for z in S["zetas"]},
    "s4": {kind: {str(z): paired(arr(z, kind, best), arr(z, kind, "mouse+dog+macaque | one line")) for z in S["zetas"]} for kind in KINDS},
}
after = {  # reported after the finals, no line drawn beforehand (also printed by judge.py)
    "stepMinusHand": {kind: {str(z): paired(arr(z, kind, best), arr(z, kind, "mouse+macaque | fixed exponent 0.25")) for z in S["zetas"]} for kind in ["size", "lineage"]},
    "avgMinus": {str(z): {o: paired(arr(z, "same", "mouse+dog+macaque | average"), arr(z, "same", o)) for o in ["carry the mouse number", "measure the person", "mouse+dog+macaque | one line"]} for z in S["zetas"]},
    "marmoset": {str(z): paired(arr(z, "lineage", "mouse+dog+marmoset+macaque | line + primate step"), arr(z, "lineage", best)) for z in S["zetas"]},
    "ratHandMinusLine": {str(z): paired(arr(z, "size", "mouse+rat | fixed exponent 0.25"), arr(z, "size", "mouse+rat | one line")) for z in S["zetas"]},
}
formula = {dn: {str(z): {"formula": Z * math.sqrt((z ** 2 + SE ** 2) * R["lever"][dn] + z ** 2),
                         "simulated": float(np.mean(arr(z, "size", f"{dn} | one line")))} for z in S["zetas"]}
           for dn in ["mouse+rat", "mouse+dog", "mouse+dog+macaque"]}
dishFormula = {str(zp): {"formula": Z * math.sqrt(3 * SE ** 2 + 2 * zp ** 2),
                         "simulated": float(np.mean(arr(0.05, "size", "dish, shift from mouse", zp)))} for zp in S["zeta_preps"]}

# C1: where an animal rule beat measuring the person, world by world
c1 = []
for key, cell in R["medians"].items():
    zeta, zp = key.split("|")
    if zp != "0.05":
        continue
    for kind, arms in cell.items():
        person = np.array(arms["measure the person"])
        for arm, v in arms.items():
            if arm in ("measure the person", "the rule-perfect limit"):
                continue
            n = int((np.array(v) <= person).sum())
            if n:
                c1.append({"zeta": float(zeta), "kind": kind, "arm": arm, "worlds": n,
                           "factor": 10 ** float(np.mean(v)), "person": 10 ** float(np.mean(person))})


def lever(masses):
    x = np.log10(np.array(masses))
    xh = math.log10(70)
    return float(1 / len(x) + (xh - x.mean()) ** 2 / ((x - x.mean()) ** 2).sum())


extra = {"dog10": lever([0.025, 10]), "dog40": lever([0.025, 40])}
floor = {str(z): 10 ** (Z * z) for z in S["zetas"]}
person = 10 ** (Z * SE)


def r4(v):
    return round(v, 4)


examples = {k: [{"readings": {s: r4(v) for s, v in e["readings"].items()}, "truth": r4(e["truth"]),
                 "predictions": {p: r4(v) for p, v in e["predictions"].items() if "shrunk" not in p},
                 "lines": {dn: {n: [r4(c) for c in v] for n, v in ls.items()} for dn, ls in e["lines"].items()}}
                for e in items] for k, items in W["examples"].items()}
fan = [{dn: [r4(v) for v in row[dn]] for dn in row} for row in W["fan"]]

parts = {name: {"M": m["M"], "parts": m["parts"], "total": m["total"], "fit": m["fit"], "replaced": m["replaced"],
                "inherited": m["inherited"], "nerveShare": m["nerve_share"]} for name, m in D["masses"].items()}

blocks = {
    "settings": {"species": S["species"], "designs": S["designs"], "sigma": S["sigma"], "readings": S["readings"],
                 "b0": S["b0"], "perKind": S["per_kind"], "seeds": [S["seeds"][0], S["seeds"][-1]],
                 "validationSeeds": [S["validation_seeds"][0], S["validation_seeds"][-1]], "zetas": S["zetas"],
                 "zetaPreps": S["zeta_preps"], "shrinkList": S["shrink_list"], "worlds": len(S["seeds"]),
                 "t975": float(stats.t.ppf(0.975, len(S["seeds"]) - 1))},
    "lever": {**R["lever"], **extra},
    "shrink": {z: v["chosen"] for z, v in R["shrink"].items()},
    "shrinkScores": {z: v["scores"] for z, v in R["shrink"].items()},
    "table": table, "dish": dish, "diffs": diffs, "after": after, "formula": formula, "dishFormula": dishFormula,
    "c1": c1, "floor": floor, "personFactor": person, "se": SE,
    "delays": {"parts": parts, "carry": D["carry"], "nerveHand": D["nerve_hand"], "neurons": D["neurons"]},
    "examples": examples, "fan": fan, "fanX": W["fan_x"],
}
head = """/* Results of the lesson "Comparative Neural Systems, Model Organisms and Translation".
 * GENERATED by the lesson's make_results.py from public/learn-code/comparative/results.json,
 * delays.json and draws.json.  Do not edit by hand.
 * table[zeta][kind][arm] = factor off at the 70 kg primate: 10 ** (mean over the 20 final worlds
 * of each world's median |log10 error|).  diffs: paired differences of those log10 medians,
 * mean and half-width of a 95 % t interval over the 20 worlds.  Nothing is rounded for tables. */
"""
body = "".join(f"export const {k} = {json.dumps(v, ensure_ascii=False)};\n" for k, v in blocks.items())
OUT.write_text(head + body, encoding="utf-8")
print(f"wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size} bytes)")
