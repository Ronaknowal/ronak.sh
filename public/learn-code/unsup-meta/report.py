"""Reads runs/final-101.json to final-112.json and prints every table of the lesson.
Median over the twelve gardens for each arm; for a comparison the 95% t interval of the paired difference
(mean +/- 2.201 x standard error over 12 gardens). Exams: A = pots in the pile's patches, B = pots in new
patches, C = which patch. Also writes results.json, which the page and its labs read."""
import json, os, sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
here = os.path.dirname(os.path.abspath(__file__))
GARDENS = list(range(101, 113))
runs = [json.load(open(os.path.join(here, "runs", f"final-{g}.json"))) for g in GARDENS]
T = 2.200985160082949          # t for 95%, 11 degrees of freedom


def arm(name, key="one"):
    """[gardens, exams]"""
    return np.array([r[name][key] for r in runs])


def med(name, key="one"):
    return np.median(arm(name, key), 0)


def interval(d):
    """d [gardens, ...] -> mean, low, high."""
    m = d.mean(0); h = T * d.std(0, ddof=1) / np.sqrt(len(d))
    return m, m - h, m + h


def row(label, name, key="one", n=3):
    a = arm(name, key)[:, :n]
    print(f"{label:58s}" + "  ".join(f"{np.median(a[:, j]):.3f} ({a[:, j].min():.3f} to {a[:, j].max():.3f})" for j in range(n)))


def diff(label, a, b, exams="ABC"):
    """Paired difference a - b over gardens: mean and 95% interval for each exam; share of gardens with a ahead."""
    d = a - b; m, lo, hi = interval(d)
    print(f"{label:74s}" + "  ".join(f"{e}: {m[j]:+.3f} [{lo[j]:+.3f}, {hi[j]:+.3f}] {int((d[:, j] > 0).sum())}/12" for j, e in enumerate(exams)))
    return m, lo, hi


out = {"gardens": GARDENS, "arms": {}, "differences": {}}
def keep(name, key="one"):
    a = arm(name, key); out["arms"][name + ("" if key == "one" else " | " + key)] = {"median": np.median(a, 0).tolist(), "min": a.min(0).tolist(), "max": a.max(0).tolist(), "gardens": a.tolist()}
def keepdiff(label, a, b):
    d = a - b; m, lo, hi = interval(d)
    out["differences"][label] = {"mean": m.tolist(), "low": lo.tolist(), "high": hi.tolist(), "ahead": (d > 0).sum(0).tolist(), "gardens": d.tolist()}
    return diff(label, a, b)

print("Median over 12 gardens (lowest to highest garden). Columns: A pots, pile's patches | B pots, new patches | C which patch\n")
TABLE = [
    ("guessing", None),
    ("raw readings", "raw readings"),
    ("card alone (ridge on the card)", "card alone"),
    ("whitened start (10 directions)", "whitened start (10 directions)"),
    ("directions of the pile, chosen for pots", "directions of the pile, chosen for pots"),
    ("directions of the pile, chosen for patches", "directions of the pile, chosen for patches"),
    ("three strongest directions, unscaled", "three strongest directions, unscaled"),
    ("strongest 2 dropped, next 8 whitened", "strongest 2 directions dropped, next 8 whitened"),
    ("groups as classes, cards (chosen for patches)", "groups as classes, cards (chosen for patches)"),
    ("groups as classes, cards (chosen for pots)", "groups as classes, cards (chosen for pots)"),
    ("groups as classes, formula", "groups as classes, formula"),
    ("random groups (300), cards", "random groups (300), cards"),
    ("groups as what to ignore (30 groups)", "groups as what to ignore"),
    ("6 groups as what to ignore", "6 groups as what to ignore"),
    ("patch of each piece known, ignored", "patch of each piece known, ignored"),
    ("patches named, formula", "patches named, formula"),
    ("copies (stain), formula", "copies (stain), formula"),
    ("copies (stain), cards", "copies (stain), cards"),
    ("copies (stain), line-up of 80", "copies (stain), line-up of 80"),
    ("copies (stain), cards, 4,500 steps", "copies (stain), cards, 4,500 steps"),
    ("copies (stain told as .5), formula", "copies (stain told as .5), formula"),
    ("copies (stain told as .5), formula, setting of true strength", "copies (stain told as .5), formula at the setting of the true strength"),
    ("copies (stain told as .5), cards", "copies (stain told as .5), cards"),
    ("copies (stain+part), formula", "copies (stain+part), formula"),
    ("copies (stain+part), cards", "copies (stain+part), cards"),
    ("copies (stain+part+glaze), formula", "copies (stain+part+glaze), formula"),
    ("copies (stain+part+glaze), cards", "copies (stain+part+glaze), cards"),
    ("copies (part), formula", "copies (part), formula"), ("copies (glaze), formula", "copies (glaze), formula"),
    ("copies (stain+glaze), formula", "copies (stain+glaze), formula"), ("copies (part+glaze), formula", "copies (part+glaze), formula"),
] + [(f"{n} named pots, formula (mean of 8 draws)", f"{n} named pots, formula") for n in (1, 2, 3, 5, 10, 20)] + [
    ("300 named pots, formula", "300 named pots, formula"),
    ("300 named pots, cards", "300 named pots, cards"),
] + [(f"{n} named pots + {p}", f"{n} named pots + {p}") for n in (1, 5) for p in ("stain copies", "6 groups ignored", "patches ignored")]
for label, name in TABLE:
    if name is None:
        print(f"{label:58s}0.200                     0.200                     0.200"); continue
    row(label, name); keep(name)

print("\nWorst draw of the named pots (median over gardens of the worst of 8 draws; lowest garden)")
for n in (1, 2, 3, 5, 10, 20):
    row(f"{n} named pots, formula, worst draw", f"{n} named pots, formula", "worst"); keep(f"{n} named pots, formula", "worst")
for n in (1, 5):
    for p in ("stain copies", "6 groups ignored", "patches ignored"):
        row(f"{n} named pots + {p}, worst draw", f"{n} named pots + {p}", "worst"); keep(f"{n} named pots + {p}", "worst")

print("\nFive examples a class (A5, B5)")
for name in ("raw readings", "card alone", "directions of the pile, chosen for pots", "groups as what to ignore", "copies (stain), formula", "copies (stain), cards",
             "copies (stain+part), formula", "5 named pots, formula", "300 named pots, formula", "300 named pots, cards"):
    row(name, name, "five", 2); keep(name, "five")

print("\nF1. 6 groups as classes, constant rate .003, from the whitened start: median by steps")
curve = {s: np.array([r["6 groups as classes, constant rate .003, steps"][s] for r in runs]) for s in ("0", "50", "150", "500", "1500")}
for s, a in curve.items():
    print(f"   {s:>5s} steps: " + "  ".join(f"{np.median(a[:, j]):.3f} ({a[:, j].min():.3f} to {a[:, j].max():.3f})" for j in range(3)))
out["curve"] = {s: {"median": np.median(a, 0).tolist(), "min": a.min(0).tolist(), "max": a.max(0).tolist(), "gardens": a.tolist()} for s, a in curve.items()}
keepdiff("F1  1,500 steps minus the start", curve["1500"], curve["0"])
keepdiff("F1  chosen-for-pots groups as classes minus the whitened start", arm("groups as classes, cards (chosen for pots)"), arm("whitened start (10 directions)"))
p = np.array([r["6 groups: same pot, same patch, same part"] for r in runs]); out["purity"] = {"median": np.median(p, 0).tolist(), "min": p.min(0).tolist(), "max": p.max(0).tolist()}
print("   two pieces of one of the 6 groups: same pot, same patch, same part: median", np.median(p, 0).round(4), "lowest", p.min(0).round(4), "highest", p.max(0).round(4))

print("\nPaired differences: mean [95% interval], gardens in which the first is ahead")
A = arm
keepdiff("F2  groups as classes (cards, for patches) minus copies (stain), cards", A("groups as classes, cards (chosen for patches)"), A("copies (stain), cards"))
keepdiff("F2b groups as what to ignore (30) minus groups as classes (cards)", A("groups as what to ignore"), A("groups as classes, cards (chosen for patches)"))
keepdiff("F2b 6 groups as what to ignore minus groups as classes (cards)", A("6 groups as what to ignore"), A("groups as classes, cards (chosen for patches)"))
keepdiff("F2b groups as what to ignore (30) minus copies (stain), formula", A("groups as what to ignore"), A("copies (stain), formula"))
keepdiff("F2b 6 groups as what to ignore minus copies (stain), formula", A("6 groups as what to ignore"), A("copies (stain), formula"))
keepdiff("F2b patch known, ignored, minus copies (stain), formula", A("patch of each piece known, ignored"), A("copies (stain), formula"))
keepdiff("F2b groups as what to ignore (30) minus directions of the pile", A("groups as what to ignore"), A("directions of the pile, chosen for pots"))
keepdiff("F2b 6 groups as what to ignore minus directions of the pile", A("6 groups as what to ignore"), A("directions of the pile, chosen for pots"))
keepdiff("F3  copies (stain), cards minus directions of the pile (for pots)", A("copies (stain), cards"), A("directions of the pile, chosen for pots"))
keepdiff("F3  copies (stain), formula minus directions of the pile (for pots)", A("copies (stain), formula"), A("directions of the pile, chosen for pots"))
keepdiff("F4  copies (stain): cards minus formula", A("copies (stain), cards"), A("copies (stain), formula"))
keepdiff("F4  copies (stain+part): cards minus formula", A("copies (stain+part), cards"), A("copies (stain+part), formula"))
keepdiff("F4  300 named pots: cards minus formula", A("300 named pots, cards"), A("300 named pots, formula"))
keepdiff("F4  copies (stain): line-up of 80 minus cards of 5", A("copies (stain), line-up of 80"), A("copies (stain), cards"))
keepdiff("F5  copies (stain+part+glaze), formula minus copies (stain), formula", A("copies (stain+part+glaze), formula"), A("copies (stain), formula"))
keepdiff("F5  copies (stain+part+glaze), cards minus copies (stain), cards", A("copies (stain+part+glaze), cards"), A("copies (stain), cards"))
keepdiff("F5  copies (stain+part), formula minus 300 named pots, cards", A("copies (stain+part), formula"), A("300 named pots, cards"))
closed = (A("copies (stain+part), formula") - A("copies (stain), formula")) / (A("300 named pots, cards") - A("copies (stain), formula"))
out["F5 share of the gap closed by the part"] = {"median": np.median(closed, 0)[:2].tolist(), "min": closed.min(0)[:2].tolist(), "max": closed.max(0)[:2].tolist()}
print("F5  share of the gap between copies (stain) and 300 names by cards that the part closes: median A, B", np.median(closed, 0)[:2].round(3), "lowest", closed.min(0)[:2].round(3))
for n in (1, 2, 3, 5, 10, 20):
    keepdiff(f"F6  {n} named pots, formula minus copies (stain), formula", A(f"{n} named pots, formula"), A("copies (stain), formula"))
for n in (1, 5):
    for p, alone in (("stain copies", "copies (stain), formula"), ("6 groups ignored", "6 groups as what to ignore"), ("patches ignored", "patch of each piece known, ignored")):
        both = A(f"{n} named pots + {p}")
        keepdiff(f"F6  {n} named pots + {p} minus {n} named pots alone", both, A(f"{n} named pots, formula"))
        keepdiff(f"F6  {n} named pots + {p} minus that knowledge alone", both, A(alone))
        better = np.maximum(A(f"{n} named pots, formula"), A(alone))
        keepdiff(f"F6  {n} named pots + {p} minus the better of the two alone", both, better)
keepdiff("F7  copies (stain), cards: 4,500 steps minus 1,500", A("copies (stain), cards, 4,500 steps"), A("copies (stain), cards"))
keepdiff("F8  stain told as .5, formula (own setting) minus directions of the pile", A("copies (stain told as .5), formula"), A("directions of the pile, chosen for pots"))
keepdiff("F8  stain told as .5, formula (setting of true strength) minus directions", A("copies (stain told as .5), formula at the setting of the true strength"), A("directions of the pile, chosen for pots"))
keepdiff("F8  stain told as .5, cards minus directions of the pile", A("copies (stain told as .5), cards"), A("directions of the pile, chosen for pots"))
keepdiff("F8  stain told as .5, cards minus the whitened start", A("copies (stain told as .5), cards"), A("whitened start (10 directions)"))
keepdiff("    five named pots, formula minus 300 named pots, cards", A("5 named pots, formula"), A("300 named pots, cards"))
keepdiff("    B minus A is in the columns; whitened start minus raw readings", A("whitened start (10 directions)"), A("raw readings"))

print("\nFall from the pile's patches to new patches (B minus A), mean [95% interval], gardens in which B is lower")
out["fall"] = {}
for name in ("whitened start (10 directions)", "directions of the pile, chosen for pots", "groups as what to ignore", "6 groups as what to ignore", "patch of each piece known, ignored",
             "copies (stain), formula", "copies (stain), cards", "copies (stain+part), formula", "5 named pots, formula", "300 named pots, formula", "300 named pots, cards",
             "5 named pots + stain copies", "5 named pots + patches ignored"):
    a = arm(name); d = a[:, 1] - a[:, 0]; m, lo, hi = interval(d)
    out["fall"][name] = {"mean": float(m), "low": float(lo), "high": float(hi), "lower": int((d < 0).sum()), "gardens": d.tolist()}
    print(f"   {name:50s} {m:+.3f} [{lo:+.3f}, {hi:+.3f}]  {int((d < 0).sum())}/12   largest fall {d.min():+.3f}")

print("\nF9. Control world without a part effect: median (lowest to highest)")
c = {k: np.array([r["no part effect"][k] for r in runs]) for k in runs[0]["no part effect"]}
for k, a in c.items():
    print(f"   {k:50s}" + "  ".join(f"{np.median(a[:, j]):.3f} ({a[:, j].min():.3f} to {a[:, j].max():.3f})" for j in range(3)))
    out["arms"]["no part effect: " + k] = {"median": np.median(a, 0).tolist(), "min": a.min(0).tolist(), "max": a.max(0).tolist(), "gardens": a.tolist()}
keepdiff("F9  no part effect: copies (stain), formula minus 300 named pots, formula", c["copies (stain), formula"], c["300 named pots, formula"])

print("\nprocessor seconds of the twelve final gardens:", round(sum(r["processor seconds"] for r in runs), 1))
with open(os.path.join(here, "results.json"), "w", encoding="utf-8", newline="\n") as f:
    json.dump(out, f, indent=1)
