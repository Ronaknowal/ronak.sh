"""python -B check_numbers.py : programme outputs and numbers printed on the page against the programs and the saved runs."""
import os, re, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
FOLDER = os.path.join(ROOT, "public/learn-code/imitation"); sys.path.insert(0, FOLDER)
from compare import interval, load
from cues import after_notes
from gail import counted_shares, exact_shares, note_walks
from maxent import shares
from mountain_path import MountainPath, best
page = open(os.path.join(ROOT, "src/learn/data/topics/imitation.jsx"), encoding="utf8").read()
bad = done = 0
world = MountainPath(); porter = best(world)[2]


def has(*texts):
    global bad, done
    for t in texts:
        done += 1
        if t not in page:
            bad += 1; print("NOT ON THE PAGE:", t)


for name, block in re.findall(r'<Output file="([\w.]+): output">\{`(.*?)`\}</Output>', page, re.S):
    saved = open(os.path.join(FOLDER, name.replace(".py", ".stdout.txt")), encoding="utf8").read().replace("\r", "").strip()
    done += 1; same = block.strip() == saved; bad += not same; print("output of", name, "ok" if same else "DIFFERS")
pick = lambda rows, **w: [r for r in rows if all(r[k] == v for k, v in w.items())]
col = lambda rows, k: np.array([r[k] for r in rows], float)
rows = load("answers")
arm = lambda rule, m, n=100: col(pick(rows, rule=rule, method=m, labels=n), "hut")
pts = lambda x: "{:.1f} points".format(100 * x[0]), lambda x: "({:.1f} to {:.1f})".format(100 * x[1], 100 * x[2])
d = interval(arm("commonest", "dagger") - arm("commonest", "clone"))
has(f"{100 * d[0]:.1f} points more here (95% interval {100 * d[1]:.1f} to {100 * d[2]:.1f})")
assert d[0] >= .05 and d[1] > 0
d = interval(arm("nearest", "dagger") - arm("nearest", "clone"))
has(f"The difference was {100 * d[0]:.1f} points ({100 * d[1]:.1f} to {100 * d[2]:.1f}), {100 * d[0] / (1 - arm('nearest', 'clone').mean()):.0f}% of the failed walks")
show = lambda x: f"{100 * x[0]:.1f} points ({100 * x[1]:.1f} to {100 * x[2]:.1f})"
has(show(interval(arm("nearest", "clone") - arm("commonest", "clone"))), show(interval(arm("nearest", "clone") - arm("commonest", "dagger"))), f"arrives in {arm('nearest', 'clone').mean():.3f}")
dag = pick(rows, rule="commonest", method="dagger", labels=100)
has(f"It cost {col(dag, 'own_falls').mean():.2f} falls", f"fell in {col(pick(rows, rule='commonest', method='clone', labels=100), 'porter_falls').mean():.2f} of the sets")
calm = load("calm")
for rule in ("commonest", "nearest"):
    base = col(pick(calm, rule=rule, method="calm notes only"), "hut"); y = col(pick(calm, rule=rule, method="calm notes, then questions", labels=100), "hut")
    has(f"{100 * (y - base).mean():.1f}")
p = shares(-.5, np.arange(3.0)); has(f"the average is {p @ np.arange(3):.3f}")
has(f"was only {after_notes()[1][0]:.2f}", f"0.536 · 0.95/0.05 = {0.536 * .95 / .05:.1f} more at both ends")
has("0.693", f"{-np.log(.5) * (1 - .95 ** 11) / .05:.2f}", f"{-np.log(.5) / .05:.2f}")
g = load("gail")
for n, words in ((25, ("points above the better copy (95% interval", "its difference to the better copy is")), (100, ("points above the better copy (", "points <em>below</em> it ("))):
    k = pick(g, labels=n); base = np.array([r["copies"]["nearest"] for r in k]); get = lambda w, key="hut": np.array([r[w][key] for r in k], float)
    late, early = interval(get("last") - base), interval(get("at5000") - base)
    print(n, "late", np.round(100 * np.array(late), 1), "early", np.round(100 * np.array(early), 1), "removed", round(100 * late[0] / (1 - base.mean())), "steps", round(get("last", "own_steps").mean()), "falls", round(get("last", "own_falls").mean()))
    has(f"{100 * late[0]:.1f} {words[0]} {100 * late[1]:.1f} to {100 * late[2]:.1f})".replace("copy ( ", "copy ("))
    if n == 25:
        has(f"{words[1]} {100 * early[0]:.1f} points (−{-100 * early[1]:.1f} to {100 * early[2]:.1f})", f"reached {get('last').mean():.3f} after 200 rounds", f"{get('last', 'own_steps').mean():,.0f} steps of practice on the path, and {get('last', 'own_falls').mean():.0f} falls")
    else:
        has(f"{-100 * early[0]:.1f} {words[1]}{-100 * early[2]:.1f} to {-100 * early[1]:.1f})", f"{100 * late[0] / (1 - base.mean()):.0f}% of the failed walks, for {get('last', 'own_falls').mean():.0f} falls")
few, many = (np.array([r["last"]["hut"] for r in pick(g, labels=n)]) for n in (25, 100)); has(show(interval(few - many)))
rng, other = np.random.default_rng(0), arm("nearest", "dagger")          # different sets of notes: resampled apart
apart = many[rng.integers(0, 50, (10000, 50))].mean(1) - other[rng.integers(0, 200, (10000, 200))].mean(1)
has(show([many.mean() - other.mean(), *np.percentile(apart, [2.5, 97.5])]), f"with {col(pick(rows, rule='nearest', method='dagger', labels=100), 'own_falls').mean():.2f} falls in place of")
again = load("nofall"); ends = load("ends"); note = {(n, r["seed"]): note_walks(world, porter, n, np.random.default_rng(r["seed"])) for n in (25, 100) for r in pick(g, labels=100)}
fell = {k: sum(e == 1 for _, e, _ in w) for k, w in note.items()}; bad7 = sorted(s for (n, s), k in fell.items() if n == 100 and k)
assert all(fell[100, s] == 1 for s in bad7) and not any(k for (n, _), k in fell.items() if n == 25) and bad7 == [r["seed"] for r in again]
late = lambda n, some: [r["last"] for r in pick(g, labels=n) if (r["seed"] in bad7) == some]
low, rest = (np.array([x["hut"] for x in late(100, some)]) for some in (True, False)); assert low.max() < rest.min()
for pay in ("difference", "log", "minus log"):                                 # the seven lowest dots of the drawing
    assert sorted(r["seed"] for r in sorted(pick(ends, pay=pay, end_is_place=True), key=lambda r: r["last"]["hut"])[:len(bad7)]) == bad7
part = [counted_shares(world, note[100, s])[1][1] for s in bad7]; new = [r["last"]["hut"] for r in again]; falls = [r["last"]["own_falls"] for r in again]; old = [x["own_falls"] for x in late(100, True)]; words = {7: "seven"}[len(bad7)]
has(f"In {len(bad7)} of the {len(low) + len(rest)} sets with 100 answers the porter falls once", f"These {words} are the {words} lowest runs, {low.min():.3f} to {low.max():.3f}. The other {len(rest)} have a mean of {rest.mean():.3f}, and so have the 50 runs with 25 answers", f"holds {100 * min(part):.0f}% to {100 * max(part):.0f}% of the porter’s time; the true share is {100 * exact_shares(world, porter)[1][1]:.1f}%")
assert f"{rest.mean():.3f}" == f"{few.mean():.3f}"
has(f"leaves {min(r['labels'] for r in again)} to {max(r['labels'] for r in again)} answers", f"It reached {min(new):.3f} to {max(new):.3f}, and the learner fell {min(falls)} to {max(falls)} times in place of {min(old)} to {max(old)}")
has(f"reach {np.mean([r['copies']['nearest'] for r in pick(g, labels=100) if r['seed'] in bad7]):.3f} on average"); print("walks in 100 answers", np.mean([len(w) for (n, _), w in note.items() if n == 100]))
e = load("ends"); mean = lambda pay, end, key="hut": np.mean([r["last"][key] for r in pick(e, pay=pay, end_is_place=end)])
kept = [mean(p, True) for p in ("difference", "log", "minus log")]
has(f"in {min(kept):.3f} to {max(kept):.3f} of the walks", f"drops from {mean('difference', True):.3f} to {mean('difference', False):.3f}", f"{100 * mean('minus log', False, 'walking'):.0f}% of the walks are still going", f"only {100 * mean('minus log', False):.1f}% arrive")
assert max(r["last"]["hut"] for r in pick(e, pay="log", end_is_place=False)) < .001 and mean("difference", True) - mean("difference", False) < .5
w = load("walks"); r = {n: [x["last"]["hut"] for x in pick(w, per_round=n)] for n in (10, 100, 600)}; steps = {n: np.mean([x["last"]["own_steps"] for x in pick(w, per_round=n)]) for n in r}
has(*(f"between {min(v):.2f} and {max(v):.2f}" for v in r.values()), f"{round(steps[10], -2):,.0f} own steps in all against {round(steps[100], -3):,.0f} and {round(steps[600], -3):,.0f}")
has(f"have a median of {np.median([x['at5000']['hut'] for x in pick(g, labels=100) if x['seed'] < 1010]):.2f} after at most 5,000 own steps")
print(done, "checked,", bad, "bad")
