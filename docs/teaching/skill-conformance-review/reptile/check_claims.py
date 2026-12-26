"""python -B check_claims.py : compares the numbers on the page with the saved results. Each line names what the number means."""
import hashlib, json, os, re
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
P = "public/learn-code/reptile/"
read = lambda p: open(p, encoding="utf-8").read()
page = read("src/learn/data/topics/reptile.jsx"); r = json.load(open(P + "results.json")); s = json.load(open(P + "settings.json"))
flat = re.sub(r"\s+", " ", page).replace("−", "-"); n = 0


def has(text, what, times=None):
    global n
    n += 1; c = flat.count(text)
    assert c and (times is None or c == times), (what, text, c)


T, D = r["table"], r["difference"]
f3 = lambda v: f"{v:.3f}"
mean = lambda k: float(np.mean(T[k]["mean"]))
cap = lambda k: sum(T[k]["capped"])
iv = lambda v: f"{v[0]:.3f} to {v[1]:.3f}"
norm = lambda t: re.sub(r"\s+", " ", t.replace("\\", "\\\\")).strip()

# the frozen program, and the printed outputs
for f, h in (("sine_tasks.py", "85df90875d1d28720cf31999053509d2a28676d5143027bba47fc9d6d54aafc2"), ("test_sine_tasks.py", "6283d186702eb063ac389fe71324e6e282449e9a63b946094b4d916759af212a")):
    assert hashlib.sha256(open(P + f, "rb").read()).hexdigest() == h, f
for f in ("seat.stdout.txt", "reptile.stdout.txt", "series.stdout.txt"):
    has(norm(read(P + f)), f, 1)

# the bicycle, computed again
a, c, alpha = np.array([1, .2]), np.array([64, 76.]), .5
share = lambda J: 1 - (1 - alpha * a) ** J
left = lambda p, J: float((.5 * a * ((1 - alpha * a) ** J * (p - c)) ** 2).mean())
rest = lambda w: float((w * c).sum() / w.sum())
rules = {"joint": lambda J: rest(a), "Reptile": lambda J: rest(share(J)), "middle": lambda J: 70., "first": lambda J: rest(a * (1 - alpha * a) ** J), "MAML": lambda J: rest(a * (1 - alpha * a) ** (2 * J))}
for J in (1, 2, 5, 20):
    has(f"['{J}', " + ", ".join(f"'{left(q(J), J):.2f}'" for q in rules.values()) + "]", f"discomfort, {J} tries", 1)
has(f"/0.94 = {rest(share(2)):.2f}", "resting place, two tries", 1)
x, walk = 70., []
for _ in range(400):
    for i in (0, 1):
        x += .5 * share(2)[i] * (c[i] - x); walk.append(x)
has(f"between {min(walk[-2:]):.2f} and {max(walk[-2:]):.2f}. A smaller", "swing, half of the way", 1)
x, walk = 70., []
for _ in range(2000):
    for i in (0, 1):
        x += .1 * share(2)[i] * (c[i] - x); walk.append(x)
has(f"between {min(walk[-2:]):.2f} and {max(walk[-2:]):.2f}.</Prose>", "swing, a tenth of the way", 1)
wrong = lambda J: J * .5 - .5 ** 2 * J * (J - 1) / 2        # first two terms of the series for Ana's share
assert abs(wrong(5)) < 1e-12 and round(float(share(5)[0]), 2) == .97 and wrong(10) == -6.25; has("the weight 0 instead of 0.97, and with ten tries -6.25", "series on the bicycle", 1)

# work
cost = [line.split() for line in read(P + "count_cost.stdout.txt").splitlines()[1:]]
has(f"costs {cost[0][2]} calls and not 3, and with five steps {float(cost[1][2]):.1f} and not 11", "price of MAML", 1)

# the tables of results
seen = lambda price: f"{600_000 // (25 * price) * 25:,}"
row = lambda a: ", ".join("'" + f3(mean(f"{a},{K},{t}")) + "'" for K in (5, 10) for t in (1, 10, 100))
flatrow = lambda a: ", ".join("'" + f3(mean(f"{a},{K}")) + "'" for K in (5, 10) for _ in range(3))
for arm, name in (("joint", "at the start (joint training)"), ("other", "after a step on another task"), ("reptile2", "after a step on the same task (Reptile)")):
    has(f"['{name}', {row(arm)}]", "table 1 " + arm, 1)
for arm, name, price in (("reptile2", "Reptile, 2 steps", 2), ("reptile5", "Reptile, 5 steps", 5), ("reptile10", "Reptile, 10 steps", 10), ("first", "first-order MAML", 2), ("maml", "MAML", 3), ("joint", "joint training", 2)):
    has(f"['{name}', '{seen(price)}', {row(arm)}]", "table 2 " + arm, 1)
has(f"['untrained weights', 'none', {row('untrained')}]", "table 2 untrained", 1)
for k, name, tasks in (("curves1000", "learned curves, no steps", "1,000"), ("smooth", "centred smooth curve, no steps", "none; told the average"), ("average", "average curve, no steps", "none; told the average")):
    has(f"['{name}', '{tasks}', {flatrow(k)}]", "table 2 " + k, 1)
assert max(cap(f"{a},{K},{t}") for a in s["arms"] for K in (5, 10) for t in (0, 1, 10, 100)) <= 60, "more than 1% capped: the medians lead"

# the short formula: medians of ten networks
net = read(P + "series_networks.stdout.txt"); found = {}
for line in net.splitlines():
    if (m := re.match(r"tanh networks trained with (\w+), a walk of (\d) steps", line)): where = m.groups()
    if (m := re.match(r"\s+step size (\S+)\s+joint slope only (\S+) .*agreement term (\S+) .*closer in (\d+) of 10", line)): found[where + (m[1],)] = m.groups()[1:]
for arm, name in (("joint", "joint training"), ("reptile2", "Reptile")):
    for J in ("2", "3"):
        for q in ("0.01", "0.00125"):
            if (arm, J, q) in found:
                u, v, k = found[arm, J, q]; has(f"['{name}', '{J}', '{q}', '{u}', '{v}', '{k} of 10']", f"formula {arm} {J} {q}", 1)
assert net.count("10 of 10; with the real walk 0 of 10") == 2
wilson = lambda k, m, z=1.96: [((k + z * z / 2) + d * z * np.sqrt(k * (m - k) / m + z * z / 4)) / (m + z * z) for d in (-1, 1)]
percent = lambda k: "{:.0f}% to {:.0f}%".format(*(100 * v for v in wilson(k, 10)))
has(f"are {percent(5)} and {percent(4)}", "intervals of the counts", 1); has(f"95% interval {percent(10)}", "interval, lost runs", 1)

# question 1, fixed beforehand
m, o = D["reptile2-joint,5,10"], D["reptile2-other,5,10"]
turn = lambda v: f"{-v[1]:.3f} to {-v[0]:.3f}"
has(f"the error is {f3(mean('reptile2,5,10'))} instead of {f3(mean('joint,5,10'))}. The difference between them, {f3(m['mean'])}, has a 95% interval of {iv(m['over_runs'])} over training runs and {iv(m['over_tasks'])} over tasks", "question 1, joint training", 1)
has(f"helps only a little, {f3(mean('other,5,10'))}, and Reptile is ahead of that by {-o['mean']:.3f} ({turn(o['over_runs'])} over runs, {turn(o['over_tasks'])} over tasks)", "question 1, another task", 1)
for K in (5, 10):
    assert mean(f"reptile2,{K},10") < mean(f"joint,{K},10") / 2 and mean(f"reptile2,{K},10") < mean(f"other,{K},10") < mean(f"joint,{K},10")
    assert all(D[f"reptile2-{q},{K},10"][w][1] < 0 for q in ("joint", "other") for w in ("over_runs", "over_tasks"))
# question 2, fixed beforehand
m, f = D["reptile5-maml,5,10"], D["reptile5-first,5,10"]
has(f"its error is {-m['mean']:.3f} lower than MAML’s (95% interval over runs {turn(m['over_runs'])}) and {-f['mean']:.3f} lower than that of the first-order version ({turn(f['over_runs'])})", "question 2", 1)
assert all(D[f"reptile5-{q},{K},10"][w][1] < 0 for K in (5, 10) for q in ("maml", "first") for w in ("over_runs", "over_tasks"))
m = D["reptile5-maml,5,1"]; has(f"MAML leads Reptile by {f3(m['mean'])} ({iv(m['over_runs'])})", "one step", 1); assert D["reptile5-maml,10,1"]["over_runs"][0] > 0
m = D["reptile2-first,5,10"]; has(f"{f3(m['mean'])}, with an interval of {iv(m['over_runs'])}", "two steps against first-order", 1); assert m["over_runs"][0] < 0 < m["over_runs"][1]
assert D["reptile10-reptile5,5,10"]["over_runs"][0] > 0 and max(map(abs, D["reptile10-reptile5,10,10"]["over_runs"])) < .05, "ten steps against five"
# rivals
has(f"They reach {f3(mean('curves1000,5'))} with 5 points and {f3(mean('curves1000,10'))} with 10", "learned curves", 1)
has(f"behind them by {f3(D['reptile5-curves1000,5,10']['mean'])} and {f3(D['reptile5-curves1000,10,10']['mean'])}", "gap to the learned curves", 1)
has(f"{f3(mean('reptile5,5,10'))} against {f3(mean('smooth,5'))}", "smooth curve, 5 points", 1); has(f"{f3(mean('smooth,10'))} against {f3(mean('reptile5,10,10'))}", "smooth curve, 10 points", 1)
assert all(D[f"reptile5-{q},{K},10"][w][0] > 0 for q, K in (("curves1000", 5), ("curves1000", 10), ("smooth", 10)) for w in ("over_runs", "over_tasks"))
assert all(D["reptile5-smooth,5,10"][w][1] < 0 for w in ("over_runs", "over_tasks"))
assert mean("curves1000,5") < min(mean(f"{q},5,{t}") for q in s["arms"] for t in (1, 10, 100)) and mean("curves1000,10") < min(mean(f"{q},10,{t}") for q in s["arms"] for t in (1, 10, 100))
assert set(s["curves"].values()) == {2} and {a["alpha"] for k, a in s["arms"].items() if k != "untrained"} == {.01}
# one step, another batch
B = {q: {k: float(np.mean(v)) for k, v in w.items()} for q, w in r["another_batch"].items()}
has(f"it falls from {B['joint']['before']:.2f} to {B['joint']['after']:.2f}. From Reptile’s start it falls from {B['reptile2']['before']:.2f} to {B['reptile2']['after']:.2f}", "another batch", 1)
has(f"{B['reptile2']['length']:.1f} long instead of {B['joint']['length']:.1f}", "length of slopes", 1); has(f"is {B['reptile2']['cosine']:.2f} instead of {B['joint']['cosine']:.2f}", "angle", 1)
assert all(not 2 < v < 5 for v in r["example"]["x"]), "no point between 2 and 5"
# the size of the outer step: validation errors of the search at common sizes
tot = {q: s["arms"][q]["total"] for q in ("joint", "other", "reptile2")}
v = lambda q, e: f"{tot[q][e + ',0.01']:.3f}"
has(f"With 0.003: joint training {v('joint', '0.003')}, a step on another task {v('other', '0.003')}, Reptile {v('reptile2', '0.003')}. With 0.01: {v('joint', '0.01')}, {v('other', '0.01')} and {v('reptile2', '0.01')}.", "common outer steps", 1)
assert [s["arms"][q]["outer"] for q in ("joint", "other", "reptile2")] == [.003, .003, .01] and s["arms"]["first"]["outer"] == .01
has("0.003 for joint training and for the step on another task, 0.01 for Reptile", "outer steps of the final runs", 1)
gap = np.subtract(T["reptile2,5,10"]["mean"], T["maml,5,10"]["mean"]); h = 2.262 * gap.std(ddof=1) / np.sqrt(10)
has(f"{gap.mean():.3f}, {gap.mean() - h:.3f} to {gap.mean() + h:.3f}. (We looked", "Reptile, 2 steps, against MAML", 1)
assert max(cap(f"{q},{K},{t}") for q in s["arms"] if q != "untrained" for K in (5, 10) for t in (1, 10, 100)) == 2, "capped cases of trained starts"
# closing table and answer
for name, seen_, k, e in (("Reptile, 5 steps", "120,000", "reptile5", ",10"), ("MAML", "200,000", "maml", ",10"), ("learned curves", "1,000", "curves1000", ""), ("centred smooth curve", "none; told the average", "smooth", "")):
    has(f"['{name}', '{seen_}', '{f3(mean(k + ',5' + e))}', '{f3(mean(k + ',10' + e))}']", "closing table " + k, 1)
c5, c10, r5, r10 = (f3(mean(k)) for k in ("curves1000,5", "curves1000,10", "reptile5,5,10", "reptile5,10,10"))
has(f"({c5} against {r5}, {c10} against {r10}), and with 10 points so was the smooth curve ({f3(mean('smooth,10'))})", "the caretaker's answer", 1)
has(f"that gave {c5} and {c10} from 1,000 past tasks, against {r5} and {r10}", "when not to walk", 1)
assert mean("smooth,10") < min(mean(f"{q},10,{t}") for q in s["arms"] for t in (1, 10, 100)), "smooth curve ahead of every network with 10 points"
# the two rides: what the agreement term adds to the walk points away from (4, -2)
g1, g2 = np.array([-4., 0]), np.array([-2., -2]); H1, H2 = np.diag([1., 0]), np.ones((2, 2)); add = .1 / 2 * (H2 @ g1 + H1 @ g2)      # in units of the step size
assert np.allclose(add, [-.3, -.2]) and np.dot(add, [4, -2]) < 0
has("the agreement term moves the walk by (-0.3, -0.2)", "sign of the agreement term", 1)
# the smaller inner step
small = {}
for line in read(P + "smaller_step.stdout.txt").splitlines()[1:]:
    m = re.match(r"(\w+)\s+outer \S+\s+(\d+) points\s+1 steps: (\S+) -> (\S+)\s+10 steps: (\S+) -> (\S+)", line); small[m[1], int(m[2])] = m.groups()[2:]
q, m = small["reptile5", 5], small["maml", 5]; u, w = small["reptile5", 10], small["maml", 10]
has(f"from {q[2]} to {q[3]} for Reptile with five steps and from {m[2]} to {m[3]} for MAML; with 10 points from {u[2]} to {u[3]} and from {w[2]} to {w[3]}", "smaller inner step", 1)
has(f"after a single step: {m[1]} for MAML against {q[1]}", "smaller inner step, one step", 1)
assert float(q[3]) < float(m[3]) and float(u[3]) < float(w[3]) and float(m[1]) < float(q[1])
print(n, "statements agree with the saved results")
