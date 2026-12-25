"""python -B check_numbers.py : numbers printed in the text against the programs and the saved runs."""
import json, os, re, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
page = open(os.path.join(ROOT, "src/learn/data/topics/self-play.jsx"), encoding="utf8").read()
P = os.path.join(ROOT, "public/learn-code/self-play"); sys.path.insert(0, P); os.chdir(P)
import league, psro, ratings, summary
from fictitious_play import play
from posts import CIRCLE, gap, plans, table
bad = done = 0
def has(*texts):
    global bad, done
    for t in texts:
        done += 1
        if t not in page: bad += 1; print("NOT ON THE PAGE:", t)
f = lambda v, n=3: f"{v:.{n}f}".replace("-", "−")
out = lambda n: open(n + ".stdout.txt", encoding="utf8").read()
plan = plans(); win = table(plan); at = lambda *p: plan.index(p); circle = table(CIRCLE)
# sections 1 and 2
assert ((win > 0).sum(0) > 0).all()
m = re.search(r"returns after (\d+) answers \(median\), (\d+) at most", out("fictitious_play")); has(f"came back after {m[1]} answers in the middle case, and within {m[2]} in all")
m = re.search(r"beats (\d+)% of its own past and loses to (\d+)%", out("fictitious_play")); assert abs(int(m[1]) - 25) <= 1 and abs(int(m[2]) - 25) <= 1
_, last, avg = play(circle, 0, 10000); assert (last == 1).all()
has(f"{avg[99]:.2f} after 100 evenings, {avg[999]:.3f} after 1,000, {avg[9999]:.4f} after 10,000", f"from {avg[8]:.3f} to {avg[9]:.1f}")
two = circle.copy(); two[0, 1], two[1, 0] = 2, -2
assert abs(play(two, 0, 3000, "present")[2][-1] - 1 / 3) < 1e-9; drawn = [play(two, 0, 3000, rng=np.random.default_rng(k))[2][-1] for k in range(100)]
has(f"it reaches {play(two, 0, 3000)[2][-1]:.3f} if ties go to the first plan in the list, {play(two[::-1, ::-1], 2, 3000)[2][-1]:.3f} if they go to the last, and {np.median(drawn):.3f} if they are drawn")
# sections 3 and 4
four = table(CIRCLE + [(5, 0, 0)])
for c, lead in ((1, 99), (20, 614)):
    r = ratings.fit((four + 1) / 2, [1, 1, 1, c]); assert round(r[1] - r[0]) == lead; has(str(lead) + " points above")
has(f"a score of {ratings.expected(r[0], r[1]):.2f} against a plan that it beats")
g = [1200.] * 3
for k in range(9): a, b = k % 3, (k + 1) % 3; g[a], g[b] = ratings.update(g[a], g[b], 1)
assert max(g) - min(g) < 6
ranks, circles = ratings.split(win); s = (ranks ** 2).sum() / (win ** 2).sum(); has(f"it is {s:.1%} and {1 - s:.1%}")
# section 5
even = np.full(21, 1 / 21); has(f"has a gap of {gap(win, even):.3f}")
tie = {(w, r): np.median([play(W, k, 100, w)[2][-1] for k in range(21)]) for w in ("present", "half", "all") for r, W in (("first", win), ("last", win[::-1, ::-1]))}
rand = {k: float(m) for k, m in re.findall(r"^  (present|half|all) +gap of the average (\S+)", out("fictitious_play"), re.M)}
low = [tie["all", "first"], tie["all", "last"], rand["all"]]; has(f"under all three rules, {min(low):.2f} to {max(low):.2f}")
assert max(low) < min(tie["present", "first"], tie["half", "first"], tie["present", "last"], tie["half", "last"], rand["present"], rand["half"])
assert rand["present"] < rand["half"] and all(tie["present", r] > tie["half", r] and tie["present", r] > 6 / 21 for r in ("first", "last"))
cells = json.loads(re.search(r'"exactRows": (\[\[.*?\]\])', open(os.path.join(ROOT, "src/learn/data/self-play-results.js"), encoding="utf8").read()).group(1))
assert [r[1].split()[0] for r in cells] == [f"{rand[w]:.3f}" for w in ("present", "half", "all")]
assert [r[2:4] for r in cells] == [[f"{tie[w, r]:.3f}" for r in ("first", "last")] for w in ("present", "half", "all")], cells
has(f"average ends at {rand['present']:.3f}", f"average ends at {tie['present', 'first']:.3f}", f"later half ({rand['half']:.3f} to {tie['half', 'first']:.3f})")
from posts import CIRCLE as C0, name
order = [(3, 2, 0)] + [p for p in plan if p != (3, 2, 0)]; u = play(table(order), 0, 60, "present")[0]
assert {name(order[k]) for k in u} == {"2-1-2", "3-2-0", "4-0-1"}
draw = np.zeros(21); draw[[at(*p) for p in CIRCLE]] = 1 / 3
assert abs(gap(win, draw) - 1 / 3) < 1e-9 and abs(win[at(4, 0, 1)] @ draw) < 1e-9 and abs(win[at(3, 0, 2)] @ draw - 1 / 3) < 1e-9
# section 6
pop, steps = psro.grow(win, 0); has(f"With {len(pop)} of the 21 plans"); print("psro gaps", [round(x[1], 3) for x in steps])
paths = [[float(z) for z in l.split("true gap")[1].split()] for l in out("psro").splitlines() if "plans, true gap" in l]
has("needs " + ", ".join(str(len(x)) for x in paths[:-1]) + f" and {len(paths[-1])} plans"); assert sum(any(x[k] <= .3334 and x[k + 1] == 1 for k in range(len(x) - 1)) for x in paths) == 3
m = re.search(r"ties: (\d+) to (\d+) plans, median (\d+).*in (\d+)", out("psro")); has(f"{m[1]} to {m[2]} plans, {m[3]} in the middle case, and the gap rose at some step in {m[4]} of them")
# section 7
c = json.load(open("league.json")); one, lea, both = c["with a main exploiter"], c["with a league exploiter"], c["with both"]
has(f"{one[-1]:.1%} of the runs with a main exploiter (95% interval 52.6 to 56.9%)", f"{both[-1]:.1%} with both (97.9 to 99.0%)", f"{one[39]:.1%} after 40 climbs, {one[-1]:.1%} after 60"); assert all(z in out("league") for z in ("52.6 to 56.9%", "97.9 to 99.0%", "99.8 to 100.0%")) and "83.8 to 93.0%" in out("psro") and "600 of 600 (99.4" in out("summary"); assert lea[-1] == 1 and max(c["main player only"]) == 0
hole = np.eye(21)[at(2, 2, 1)]; has(f"{sum(win[league.climb(x, hole)[-1]] @ hole > 0 for x in range(21))} of the 21 starts")
# section 8
d = json.load(open("runs.json"))["final"]; v = {k: np.array(x["average"]) for k, x in d.items()}; mid = summary.middle
assert max(x.max() for x in v.values()) < 6 / 21 and all((v[f"carried-{w}"] <= .15).all() for w in summary.WHOM)
o = [mid(v[f"fresh-{w}"]) for w in ("all", "present", "half")]; assert o == sorted(o)
has(f"smallest gap, {mid(v['carried-present']):.3f}", f"the largest, {mid(v['carried-all']):.3f}", f"between {v['fresh-half'].min():.3f} and {v['fresh-half'].max():.3f}")
text = out("summary").replace("+", "")
for label, sign in (("all - present, carried", 1), ("fresh - carried, over three opponents", -1), ("fresh - carried, opponents: all", -1)):
    x = [abs(float(z)) for z in re.search(re.escape(label) + r"\s+(\S+) \(95% interval (\S+) to (\S+)\)", text).groups()]; print(label, x)
    if "over" in label: has(f"ahead by {x[0]:.3f} ({x[2]:.3f} to {x[1]:.3f})")
    elif sign > 0: has(f"difference is {x[0]:.3f}, with an interval from {x[1]:.3f} to {x[2]:.3f}")
    else: has(f"by {x[0]:.3f}, and behind")
lasts = {k: mid(np.array(x["last"])) for k, x in d.items()}; assert all(lasts[k] > mid(v[k]) for k in v); has(f"whose last self has a gap of {lasts['fresh-present']:.3f}")
small = [lasts[k] for k in v if d[k]["step"] <= 1]; print("last self, small steps", min(small), max(small)); has(f"it is {min(small):.2f} to {max(small):.2f}")
assert sum(min(x["beats"]) == 1 for x in d.values()) == 4
# section 9
q = {k: np.median(x) for k, x in json.load(open("pbt.json"))["A"].items()}; q = list(q.values())
has(f"{q[2]:.4f} against {q[0]:.4f}", f"ends at {q[3]:.4f}", f"reaches {q[4]:.4f}", f"ends at {q[7]:.4f}", f"you get {q[8]:.4f}", f"gives {q[9]:.4f}"); assert q[7] / q[2] > 20
assert all(np.median(x[list(x)[3]]) < np.median(x["population-based training"]) for x in json.load(open("pbt.json")).values())
x = re.search(r"copying with one step: \+(\S+), 95% interval \+(\S+) to \+(\S+)", out("pbt")).groups(); has(f"higher by {x[0]}, with a 95% interval from {x[1]} to {x[2]}")
iv = lambda label: [float(z) for z in re.search(re.escape(label) + r": (\S+), 95% interval (\S+) to (\S+)", out("pbt")).groups()]
x = iv("random search minus population-based training"); has(f"difference {x[0]:.4f}, 95% interval {x[1]:.4f} to {x[2]:.4f}")
x = iv("random search minus best of 8 runs of the found schedule"); has(f"difference {x[0]:.4f}, 95% interval {x[1]:.4f} to {x[2]:.4f}")
x = iv("falling schedules minus population-based training"); has(f"(difference {x[0]:.4f}, {x[1]:.4f} to {x[2]:.4f})", f"against {q[1]:.4f} for falling")
x = iv("copying weights and steps without change minus population-based training"); has(f"end at {q[5]:.4f} against {q[2]:.4f} for the full method", f"difference is {x[0] + 1e-9:.4f}, with a 95% interval from {x[1]:.4f} to {x[2]:.4f}")
assert all(float(a) > 0 for a in re.findall(r"without change minus population-based training: \S+ 95% interval (\S+)", out("pbt")))
x = iv("copying with own fixed steps minus population-based training"); assert round(x[1], 4) == 0; has(f"runs from 0 to {x[2]:.4f}")
# practice
T = np.array([[0, .6, -.8], [-.6, 0, .4], [.8, -.4, 0]]); u = play(T, 0, 6); print("chess", u[0], u[2].round(3)); assert (T @ [2, 4, 3]).round(9).max() == 0; assert u[0] == [0, 2, 2, 2, 2, 1]
row = T.mean(1); assert np.allclose(row, [-.0667, -.0667, .1333], atol=1e-3) and np.isclose(gap(T, np.full(3, 1 / 3)), .4 / 3)
t = ratings.fit(np.array([[.5, .75, .6], [.25, .5, .75], [.4, .25, .5]])); has(f"are {t[0]:.1f}, 0 and −{t[0]:.1f}"); has(f"{ratings.expected(t[0], t[1]):.3f} for Ana against Ben", f"{ratings.expected(t[0], t[2]):.3f} for Ana against Cleo")
R = np.array([[0, .4, -.2, .6], [-.4, 0, .8, .2], [.2, -.8, 0, .4], [-.6, -.2, -.4, 0]]); w = R @ np.array([4, 1, 2, 0]) / 7; assert abs(w[:3]).max() < 1e-9; has(f(w[3])); pop, st = psro.grow(R, 3); print("sumo", pop, [round(z[1], 2) for z in st])
L = 400 * np.log10(.58 / .42); has(f"= {L:.0f} points", f"that is {27 * L:,.0f}", f"is {400 * np.log10(7 / 3):.0f} points")
print(done, "texts,", bad, "missing")
