"""Judge the 20 final worlds of bench.py against the rules written down before they were opened.

Reads results.json (per world and kind: the median |log10 error| of every arm). Prints the tables
by kind, the four success lines and the three checks. A table cell is 10 ** (mean over worlds).
"""
import json
import math
import sys

import numpy as np
from scipy import stats

R = json.load(open("results.json", encoding="utf-8"))
S = R["settings"]
ZETAS, KINDS = S["zetas"], ["same", "size", "lineage"]
SE = S["sigma"] / math.sqrt(S["readings"])
Z = 0.6744897501960817  # median of |N(0, 1)|


def cell(zeta, kind, arm, zp=0.05):
    return np.array(R["medians"][f"{zeta}|{zp}"][kind][arm])


def factor(v):
    return 10 ** float(np.mean(v))


def paired(a, b):
    """Mean of a - b over worlds and the half-width of its 95 % t interval."""
    d = a - b
    half = stats.t.ppf(0.975, len(d) - 1) * d.std(ddof=1) / math.sqrt(len(d))
    return float(d.mean()), float(half)


def show(d, h):
    return f"{d:+.4f} (95 % t interval {d - h:+.4f} to {d + h:+.4f})"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    allok = True
    print("Median factor off at the 70 kg primate, mean over 20 worlds; zeta_prep = 0.05")
    for zeta in ZETAS:
        print(f"\nzeta = {zeta}          same    size  lineage")
        for arm in R["medians"][f"{zeta}|0.05"]["size"]:
            vals = []
            for kind in KINDS:
                v = R["medians"][f"{zeta}|0.05"][kind].get(arm)
                vals.append(f"{factor(v):6.2f}" if v else "     -")
            print(f"  {arm:50s} {'  '.join(vals)}")
        print(f"  shrink chosen on validation worlds: {R['shrink'][str(zeta)]['chosen']}")

    print("\nSUCCESS LINES, fixed before the final worlds were opened")
    best = "mouse+dog+macaque | line + primate step"
    rivals = ["mouse+dog+macaque | nearest relative", "mouse+dog+macaque | nearest in size",
              "mouse+macaque | one line", "mouse+dog+macaque | one line"]
    ok1 = True
    print("S1. zeta 0.05, lineage kind: line + primate step (mouse+dog+macaque) minus each rival")
    for r in rivals:
        d, h = paired(cell(0.05, "lineage", best), cell(0.05, "lineage", r))
        ok = d + h < 0
        ok1 &= ok
        print(f"    {r:42s} {show(d, h)}  {'below 0' if ok else 'NOT below 0'}")
    d, h = paired(cell(0.05, "lineage", best), cell(0.05, "lineage", "mouse+macaque | fixed exponent 0.25"))
    print(f"    reported, no line: minus the fixed exponent from the macaque {show(d, h)}")
    print(f"    -> {'YES' if ok1 else 'NO'}")
    allok &= ok1

    ok2 = True
    print("S2. the line through two close species (mouse+rat)")
    for zeta in ZETAS:
        a = cell(zeta, "size", "mouse+rat | one line")
        for other, sign, label in [("mouse+dog | one line", 1, "worse than mouse+dog's line"),
                                   ("mouse+rat | nearest in size", -1, "better than carrying the rat")]:
            d, h = paired(a, cell(zeta, "size", other))
            ok = (d - h > 0) if sign > 0 else (d + h < 0)
            ok2 &= ok
            print(f"    size, zeta {zeta}: {label:30s} {show(d, h)}  {'yes' if ok else 'NO'}")
    for zeta in ZETAS[1:]:
        d, h = paired(cell(zeta, "same", "mouse+rat | one line"), cell(zeta, "same", "carry the mouse number"))
        ok = d - h > 0
        ok2 &= ok
        print(f"    same, zeta {zeta}: worse than carrying the mouse    {show(d, h)}  {'yes' if ok else 'NO'}")
    print(f"    -> {'YES' if ok2 else 'NO'}")
    allok &= ok2

    ok3 = True
    print("S3. formulas against the simulation (log10 error, within 5 %)")
    for dn in ["mouse+rat", "mouse+dog", "mouse+dog+macaque"]:
        lev = R["lever"][dn]
        for zeta in ZETAS:
            formula = Z * math.sqrt((zeta ** 2 + SE ** 2) * lev + zeta ** 2)
            sim = float(np.mean(cell(zeta, "size", f"{dn} | one line")))
            ok = abs(sim / formula - 1) <= 0.05
            ok3 &= ok
            print(f"    {dn:18s} lever arm {lev:5.2f}  zeta {zeta}: formula {formula:.4f}, simulated {sim:.4f}"
                  f"  ({100 * (sim / formula - 1):+.1f} %)")
    for zp in S["zeta_preps"]:
        formula = Z * math.sqrt(3 * SE ** 2 + 2 * zp ** 2)
        sim = float(np.mean(cell(0.05, "size", "dish, shift from mouse", zp)))
        ok = abs(sim / formula - 1) <= 0.05
        ok3 &= ok
        print(f"    corrected dish, zeta_prep {zp}: formula {formula:.4f}, simulated {sim:.4f}"
              f"  ({100 * (sim / formula - 1):+.1f} %)")
    print(f"    -> {'YES' if ok3 else 'NO'}")
    allok &= ok3

    ok4 = True
    print("S4. lineage kind: line + primate step minus one line (mouse+dog+macaque)")
    for zeta in ZETAS:
        d, h = paired(cell(zeta, "lineage", best), cell(zeta, "lineage", "mouse+dog+macaque | one line"))
        verdict = "below 0" if d + h < 0 else ("above 0" if d - h > 0 else "not settled")
        if zeta in (0.02, 0.05):
            ok4 &= d + h < 0
        print(f"    zeta {zeta}: {show(d, h)}  {verdict}")
    for kind in ["same", "size"]:
        for zeta in ZETAS:
            d, h = paired(cell(zeta, kind, best), cell(zeta, kind, "mouse+dog+macaque | one line"))
            verdict = "below 0" if d + h < 0 else ("above 0" if d - h > 0 else "not settled")
            print(f"    reported, {kind} kind, zeta {zeta}: {show(d, h)}  {verdict}")
    print(f"    -> {'YES' if ok4 else 'NO'}")
    allok &= ok4

    print("\nCHECKS (consequences of how the bench is built)")
    c1 = c2 = c3 = True
    for zeta in ZETAS:
        for zp in S["zeta_preps"]:
            for kind in KINDS:
                arms = R["medians"][f"{zeta}|{zp}"][kind]
                person = np.array(arms["measure the person"])
                limit = np.array(arms["the rule-perfect limit"])
                for arm, v in arms.items():
                    v = np.array(v)
                    if arm not in ("measure the person", "the rule-perfect limit"):
                        c1 &= bool(np.all(person < v))
                    if arm not in ("measure the person", "human tissue in a dish", "dish, shift from mouse", "the rule-perfect limit"):
                        c3 &= bool(np.all(v >= limit - 0.005))
                c2 &= bool(np.all(np.array(arms["dish, shift from mouse"]) < np.array(arms["human tissue in a dish"])))
    print(f"C1. measuring the person beats every other arm in every world: {'YES' if c1 else 'NO'}")
    print(f"C2. the corrected dish beats the raw dish in every world: {'YES' if c2 else 'NO'}")
    print(f"C3. no animal rule falls below the rule-perfect limit by more than 0.005: {'YES' if c3 else 'NO'}")
    print("\nREPORTED AFTER THE FINALS (no line was drawn beforehand; differences in log10)")
    hand = "mouse+macaque | fixed exponent 0.25"
    for kind in ["size", "lineage"]:
        for zeta in ZETAS:
            d, h = paired(cell(zeta, kind, best), cell(zeta, kind, hand))
            verdict = "below 0" if d + h < 0 else ("above 0" if d - h > 0 else "not settled")
            print(f"    {kind}, zeta {zeta}: line + primate step minus the fixed exponent from the macaque {show(d, h)}  {verdict}")
    avg = "mouse+dog+macaque | average"
    for zeta in ZETAS:
        for other in ["carry the mouse number", "measure the person", "mouse+dog+macaque | one line"]:
            d, h = paired(cell(zeta, "same", avg), cell(zeta, "same", other))
            verdict = "below 0" if d + h < 0 else ("above 0" if d - h > 0 else "not settled")
            print(f"    same, zeta {zeta}: average (mouse+dog+macaque) minus {other} {show(d, h)}  {verdict}")
    for zeta in ZETAS:
        d, h = paired(cell(zeta, "lineage", "mouse+dog+marmoset+macaque | line + primate step"), cell(zeta, "lineage", best))
        verdict = "below 0" if d + h < 0 else ("above 0" if d - h > 0 else "not settled")
        print(f"    lineage, zeta {zeta}: adding a marmoset to the line + primate step {show(d, h)}  {verdict}")
    for zeta in ZETAS:
        d, h = paired(cell(zeta, "size", "mouse+rat | fixed exponent 0.25"), cell(zeta, "size", "mouse+rat | one line"))
        verdict = "below 0" if d + h < 0 else ("above 0" if d - h > 0 else "not settled")
        print(f"    size, zeta {zeta}: fixed exponent from the rat minus the mouse+rat line {show(d, h)}  {verdict}")
    print(f"\nALL SUCCESS LINES: {'YES' if allok else 'NO'}")


if __name__ == "__main__":
    main()
