"""Read every file in results/ and print the comparison. python report.py"""
import glob
import json

import numpy as np

from trials import exact_interval

DRAWS = 10_000
SETS = ["inside", "strong", "late", "sticking", "load x2", "load x4"]
# C2, G2 and E2: the runs the page reports. C, G and E: the first runs, with a step size that was too small.
# B2 and C16: checks of the search; no main result
NAMES = {"A": "one setting", "B": "narrow range", "C2": "wide range, + past looks", "G2": "wide range, + own pushes",
         "E2": "wide range, last look", "C300": "+ past looks, 300 upd.", "C": "first runs, + past looks", "G": "first runs, + own pushes",
         "E": "first runs, last look", "B2": "check: narrow, 0.008", "C16": "check: past looks, 0.016"}
rng = np.random.default_rng(1)


def load(arm):
    parts = [json.load(open(f)) for f in sorted(glob.glob(f"results/{arm}-*.json"), key=lambda f: int(f.split("-")[-1][:-5]))]
    return parts, {k: np.concatenate([p["good"][k] for p in parts]) for k in parts[0]["good"]}, \
        {k: np.concatenate([p["distance"][k] for p in parts]) for k in parts[0]["good"]}


def middle(x):
    """Interquartile mean over the last axis."""
    x = np.sort(x, -1)
    cut = x.shape[-1] // 4
    return x[..., cut:x.shape[-1] - cut].mean(-1)


def redraw(tables, which="both"):
    """Interquartile means after drawing runs (each arm on its own) and machines (shared) again."""
    machines = tables[0].shape[1]
    weights = rng.multinomial(machines, np.ones(machines) / machines, DRAWS) / machines if which != "runs" else np.full((DRAWS, machines), 1 / machines)
    out = []
    for table in tables:
        per_run = weights @ table.T                                 # draws x runs
        runs = table.shape[0]
        pick = rng.integers(0, runs, (DRAWS, runs)) if which != "machines" else np.tile(np.arange(runs), (DRAWS, 1))
        out.append(middle(np.take_along_axis(per_run, pick, 1)))
    return out


def interval(x):
    return np.percentile(x, [2.5, 97.5])


def show(low_high, unit="%"):
    k = 100 if unit == "%" else 1
    return f"{k * low_high[0]:.1f} to {k * low_high[1]:.1f}"


arms = {a: load(a) for a in NAMES}
works = {a: {k: (g >= 18).astype(float) for k, g in arms[a][1].items()} for a in arms}
hand = json.load(open("results/hand.json"))
hand_works = {r: {k: (np.array(v) >= 18).astype(float) for k, v in hand["good"][r].items()} for r in hand["good"]}

print("1. Share of the 200 inside machines on which a policy works (18 of 20 trays good), in %")
print(f"{'':28s} every run, sorted{'':44s} middle mean   95% interval   runs at 90% or more")
summary = {}
for a, name in NAMES.items():
    share, span = works[a]["inside"].mean(1), interval(redraw([works[a]["inside"]])[0])
    summary[a] = dict(runs=np.sort(share).tolist(), middle=middle(share), low=span[0], high=span[1])
    print(f"{a:5s}{name:26s} " + " ".join(f"{100 * s:4.1f}" for s in np.sort(share)) +
          f"   {100 * middle(share):5.1f}       {show(span)}    {(share >= 0.9).sum()} of {len(share)}")
for r in hand_works:
    w = hand_works[r]["inside"]
    draws = rng.binomial(200, w.mean(), DRAWS) / 200
    span = exact_interval(int(w.sum()), 200) if w.min() == 1 else interval(draws)
    summary[r] = dict(runs=[w.mean()], middle=w.mean(), low=span[0], high=span[1])
    print(f"     {r:26s} {'':49s}   {100 * w.mean():5.1f}       {show(span)}")
json.dump(summary, open("results/summary.json", "w"), indent=1)      # the drawing on the page reads this
u = (np.array(arms["C"][0][0]["untrained"][0]) >= 18).mean(1)
print("     untrained network          " + " ".join(f"{100 * s:.1f}" for s in u))

print("\nSearch for the learning rate: mean share of tuning machines on which three runs work (mean distance in cm)")
for name, tag in (("past looks", "C"), ("own pushes", "G"), ("last look", "E"), ("narrow", "B"), ("one machine", "one")):
    rows = sum((json.load(open(f))["rows"] for f in glob.glob(f"results/tune-{tag}.json") + glob.glob(f"results/tune-{tag}-0*.json")), [])
    print(f"  {name:12s}" + "  ".join(f"{r['step_size']:g}: {np.mean(r['works']):.3f} ({np.mean(r['distance']):.2f})" for r in sorted(rows, key=lambda r: r["step_size"])))

print("\n2. Differences on the inside machines, in points; three ways to draw again")
print("                        difference   runs and machines   runs only          machines only")
for a, b in (("G2", "E2"), ("C2", "G2"), ("C2", "B"), ("C2", "A"), ("C300", "C2"),
             ("G", "E"), ("C", "G"), ("C", "B"), ("C", "A"), ("C300", "C"), ("C2", "C"), ("G2", "G"), ("E2", "E"),
             ("B2", "B"), ("C16", "C2")):
    x, y = works[a]["inside"], works[b]["inside"]
    line = f"{a + ' minus ' + b:22s}  {100 * (middle(x.mean(1)) - middle(y.mean(1))):6.1f}      "
    for which in ("both", "runs", "machines"):
        p, q = redraw([x, y], which)
        line += f" {show(interval(p - q)):18s}"
    print(line)
for r in ("constant", "sorting"):
    for a in ("E2", "G2", "C2", "C300", "E", "G", "C"):
        w = hand_works[r]["inside"][None]
        p, q = redraw([works[a]["inside"], np.repeat(w, 4, 0)])
        print(f"{a + ' minus ' + r:22s}  {100 * (middle(works[a]['inside'].mean(1)) - w.mean()):6.1f}       {show(interval(p - q))}")

print("\n3. Works on, by delay in steps (middle mean of the runs, inside machines)")
from experiment import test_sets
sets = test_sets()
for a in NAMES:
    print(f"{a:5s}" + "  ".join(f"{n}: {100 * middle(works[a]['inside'][:, sets['inside']['delay'] == n].mean(1)):5.1f}" for n in range(4)))

print("\n4. Other machines: works on, % (middle mean, 95% interval over runs and machines)")
print(f"{'':28s}" + "".join(f"{s:>22s}" for s in SETS[1:]))
for a, name in NAMES.items():
    print(f"{a:5s}{name:23s}" + "".join(f"{100 * middle(works[a][s].mean(1)):7.1f} ({show(interval(redraw([works[a][s]])[0]))})".rjust(22) for s in SETS[1:]))
for r in hand_works:
    print(f"     {r:23s}" + "".join(f"{100 * hand_works[r][s].mean():7.1f}{'':14s}" for s in SETS[1:]))
print("alarm of the sorting rule, share of trays: " + ", ".join(f"{k} {v:.0%}" for k, v in hand["alarm"].items()))
for s in ("sticking 2%", "sticking 10%"):
    print(f"{s}: sorting rule works on {hand_works['sorting'][s].mean():.0%}, one share on {hand_works['constant'][s].mean():.0%}")

print("\n5. On the drawing's machine: mean distance in cm (middle mean), and good trays when it is one step late")
for a, name in NAMES.items():
    d = arms[a][2]["drawing"].mean(1)
    late = arms[a][1]["drawing, one step late"].mean(1) / 20
    print(f"{a:5s}{name:26s} {middle(d):.2f}    late, every run: " + " ".join(f"{100 * x:.0f}" for x in np.sort(late)))
for r in hand_works:
    print(f"     {r:26s} {np.mean(hand['distance'][r]['drawing']):.2f}")
for b in ("A", "B"):
    x, y = arms["C2"][2]["drawing"].mean(1), arms[b][2]["drawing"].mean(1)
    pick = lambda z: middle(z[rng.integers(0, len(z), (DRAWS, len(z)))])
    print(f"C2 minus {b}: {middle(x) - middle(y):.2f} cm, interval over runs {show(interval(pick(x) - pick(y)), 'cm')}")

print("\n6. One run per machine: does the policy work on its own machine?")
single = {a: load(a) for a in "DSF"}
own = lambda a, s: np.array([(single[a][1][s][i, m] >= 18) for i, m in enumerate(sum((p["notes"]["machines"] for p in single[a][0]), []))]).astype(float)
c_on = {s: works["C2"][s][:, :20] for s in SETS}
def paired(x, table):
    """D's 20 machines against the ten runs of C2 on the same machines."""
    m = rng.integers(0, 20, (DRAWS, 20))
    r = rng.integers(0, 10, (DRAWS, 10))
    c = np.array([middle(table[r[i]][:, m[i]].mean(1)) for i in range(DRAWS)])
    return x.mean() - middle(table.mean(1)), interval(x[m].mean(1) - c)
for a, s in (("D", "inside"), ("D", "load x2"), ("D", "load x4"), ("D", "sticking"), ("S", "sticking")):
    x = own(a, s)
    diff, span = paired(x, c_on[s])
    low, high = exact_interval(int(x.sum()), len(x))
    print(f"{a} on {s:9s} {int(x.sum()):2d} of {len(x)} ({100 * low:.0f} to {100 * high:.0f}%)   C2 on the same machines {100 * middle(c_on[s].mean(1)):5.1f}%   difference {100 * diff:6.1f} ({show(span)})")
for s in ("inside", "load x2", "load x4", "sticking"):
    x = own("F", s); print(f"F on {s:9s} {int(x.sum())} of {len(x)};  D on the same six: {int(own('D', s)[:6].sum())}")
x, y = own("S", "sticking"), own("D", "inside")
m = rng.integers(0, 20, (DRAWS, 20))
print(f"S on its sticking machine minus D on its machine: {100 * (x.mean() - y.mean()):.0f} points ({show(interval((x - y)[m].mean(1)))})")
for a in "DS":
    notes = [p["notes"] for p in single[a][0]]
    miss = np.array(sum((n["miss"] for n in notes), []))
    ratio = np.array([f["strength"] / t["strength"] for n in notes for f, t in zip(n["trained_on"], n["true"])])
    right = sum(f["delay"] == t["delay"] for n in notes for f, t in zip(n["trained_on"], n["true"]))
    print(f"{a}: the fit misses its recording by {miss.min():.2f} to {miss.max():.2f} cm (sensor 0.1), strength found / true {ratio.min():.2f} to {ratio.max():.2f}, delay right in {right} of 20")
total = sum(json.load(open(f)).get("seconds", 0) for f in glob.glob("results/*-*.json") if "step-sizes" not in f)
print(f"\nprocessor time of all trainings, tuning included: {total / 60:.1f} minutes")
