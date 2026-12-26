"""Prints the tables of the lesson from runs/*.json. No training. Intervals: 95% t intervals of the mean paired
difference over six runs, 5 degrees of freedom."""
import json, os
import numpy as np
from verify import load

HERE = os.path.dirname(os.path.abspath(__file__))
read = lambda name: json.load(open(os.path.join(HERE, "runs", name)))
runs, rule = [read(f"{k}.json") for k in range(6)], read("rule.json")
T5 = 2.570582                                        # t(0.975, 5)


def column(name, what="eer"):
    return 100 * np.array([r[name][what] for r in runs])


def difference(a, b, what="eer"):
    d = column(a, what) - column(b, what); half = T5 * d.std(ddof=1) / 6 ** 0.5
    return "%s minus %s: %.1f points (%.1f to %.1f); each run: %s" % (a, b, d.mean(), d.mean() - half, d.mean() + half, " ".join("%.1f" % v for v in d))


def rows(names, what="eer"):
    for n in names:
        v = column(n, what); print("  %-28s mean %4.1f%%  | %s" % (n, v.mean(), " ".join("%4.1f" % q for q in v)))


print("EQUAL ERROR RATE on 200 test newts, all pairs of photos, six runs")
rows(["untrained", "100 newts, own photos", "100 newts, own newts", "100 newts", "400 newts, own photos", "400 newts, own newts", "400 newts", "nearest, own photos", "nearest, own newts", "nearest"])
print(difference("100 newts", "nearest")); print(difference("400 newts", "nearest")); print(difference("400 newts", "400 x 8")); print(difference("100 newts", "100 newts, own newts")); print(difference("nearest", "nearest, own newts"))
print("\n3,200 photos"); rows(["400 x 8", "400 x 8, couples", "1600 x 2"])
print(difference("400 x 8, couples", "400 x 8")); print(difference("1600 x 2", "400 x 8")); print(difference("1600 x 2", "400 x 8, couples"))
print("\nThe small albums at step size .003, before they had a search of their own"); rows([n for n in runs[0] if n.startswith("step") and "own" not in n])
print("\nSEARCH OF THE SMALL ALBUMS (development newts, one run)")
for n, tried in read("search-small.json").items(): print("  %-20s" % n, "  ".join("step %s: %.1f%%" % (s, 100 * e) for s, e in tried.items()))
print("\nStrangers"); rows(["separate", "all", "pushing", "nearest"])
print(difference("all", "nearest")); print(difference("all", "pushing")); print(difference("pushing", "nearest"))
print("\nOther ways"); rows(["triplet", "names", "two networks"])
print(difference("triplet", "nearest")); print("  two networks: mean distance of a photo to itself", np.round([r["two networks"]["itself"] for r in runs], 2))
print("\nTHE SAME 400 QUESTIONS (one card, two new photos of each test newt)")
for bend in ("0.0", "1.6", "3.2"):
    print(" S-bend up to", bend, "| hand rule %.1f%%, pixels %.1f%%, dark spots %.1f%%" % tuple(100 * rule[k]["asked"] for k in (bend, f"pixels {bend}", f"spots {bend}")))
    rows(["nearest"] if bend == "0.0" else [f"nearest, bend {bend}", f"nearest, never shown bend {bend}"], "asked")
line = read("linear.json")                           # linear_rival.py: no network, a linear map from the same album
for bend in ("0.0", "1.6", "3.2"):
    v = 100 * np.array([r[bend]["asked"] for r in line]); print("  linear map, S-bend up to %s    mean %4.1f%%  | %s" % (bend, v.mean(), " ".join("%4.1f" % q for q in v)))
v, w = (100 * np.array([r["0.0"][m] for r in line]) for m in ("eer", "cards20")); print("  linear map, all pairs: mean %.1f%%; right card of 20: %.1f%%" % (v.mean(), w.mean()))
gap = v - column("nearest"); print("  linear map minus nearest, all pairs: %.1f points (%.1f to %.1f)" % (gap.mean(), *(gap.mean() + T5 * gap.std(ddof=1) / 6 ** 0.5 * np.array([-1, 1]))))
print(" hand rule that knows the S-bend, up to 3.2: %.1f%%" % (100 * rule["taught 3.2"]["asked"])); rows(["untrained", "separate"], "asked")

print("\nRUN 0 WITH 4,500 STEPS (beside 1,500)")
for n, v in read("longer.json").items(): print("  %-20s %4.1f%%  (%4.1f%%)" % (n, 100 * v["eer"], 100 * runs[0][n]["eer"]))

# The rule against the networks: redraw the 200 test newts (as cards and as questions) 400 times
who = np.repeat(np.arange(200), 2)
from twin import error_rates
from verify import questions
tables, z = np.load(os.path.join(HERE, "runs", "rule.npz")), [load(k) for k in range(6)]
for bend, key in (("0.0", "test"), ("1.6", "test 1.6"), ("3.2", "test 3.2")):
    nets, r = [questions(v[key])[0] for v in z], tables[bend].astype(np.float64)
    rng, gaps = np.random.default_rng(0), []

    def rate(d, pick):                               # a newt drawn twice is never its own stranger
        q = np.ravel(np.stack([2 * pick, 2 * pick + 1], 1)); sub = d[np.ix_(q, pick)]; same = np.repeat(pick, 2)[:, None] == pick[None]
        first = np.zeros_like(same); first[np.arange(400), np.repeat(np.arange(200), 2)] = True
        return 100 * error_rates(sub[first], sub[~same])[1]

    for b in range(400):
        pick = rng.integers(200, size=200); gaps.append(rate(nets[b % 6], pick) - rate(r, pick))
    print("network minus hand rule, S-bend up to %s: %.1f points; redrawing the test newts and the run: 95%% of redraws %.1f to %.1f" % (
        bend, np.mean([rate(n, np.arange(200)) for n in nets]) - rate(r, np.arange(200)), *np.quantile(gaps, (.025, .975))))
