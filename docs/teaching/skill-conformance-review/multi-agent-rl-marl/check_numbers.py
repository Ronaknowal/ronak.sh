"""python -B check_numbers.py : numbers printed on the page against the programs."""
import json, os, re, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
page = open(os.path.join(ROOT, "src/learn/data/topics/marl.jsx"), encoding="utf8").read()
P = os.path.join(ROOT, "public/learn-code/marl"); sys.path.insert(0, P); os.chdir(P)
import dark_change as dc, factorise as fa, games as g, penalty_game as pg
bad = done = 0
def has(*texts):
    global bad, done
    for t in texts:
        done += 1
        if t not in page: bad += 1; print("NOT ON THE PAGE:", t)
f = lambda v, n=2: f"{v:.{n}f}".replace("-", "−")
for p in (.9, .5, .2, .1):
    r, _, q = g.mira_mdp(p)
    has(f"'{f(r['free'][0], 0)}', '{f(q['free'][0])}', '{f(q['free'][1])}', '{'lift' if q['free'][0] > q['free'][1] else 'tidy'}'")
def flip(s):
    lo, hi = 0, 1
    for _ in range(40):
        m = (lo + hi) / 2; q = g.mira_mdp(m, 500)[2][s]; lo, hi = (lo, m) if q[0] > q[1] else (m, hi)
    return lo
has(f"above {flip('free'):.3f}", f"above {flip('tangled'):.3f}")
T = g.DARK_CHANGE; even = np.full(3, 1 / 3)
has(", ".join(f(v) for v in (even @ T)[:2]) + " and " + f((even @ T)[2]))
for h, v, x, y in g.tries(3): has(f"'{v:.3f}', '{x:.3f}', '{y:.3f}'")
path = g.two_learners(20000); dist = lambda t: np.hypot(path[t, 0] - .375, path[t, 1] - .625)
has(f"After 500 steps their distance from the balance is {dist(500):.3f}, after 5,000 it is {dist(5000):.3f}, and after 20,000 it is {dist(20000):.3f}", f"{path.mean(0)[0]:.3f} and {path.mean(0)[1]:.3f}")
out = open("dark_change.stdout.txt", encoding="utf8").read(); print(out)
ind = T[dc.learn("independent", .1)]; has(f"only {int((ind == 11).sum())} of 2,000"); assert (ind == 5).sum() > 1000
j1, j3 = T[dc.learn("joint", .1)], T[dc.learn("joint", .3)]; assert not (j1 == 5).any() and (j1 == 7).sum() > 1000 and (j3 == 11).all()
near = dc.explored(2, .1); a = T @ near; has(f"differ by only {abs(a[1] - a[2]):.2f} on average"); assert (T @ dc.explored(2, .1)).argmax() == 1
has(f"{1 / (.1 / 3) ** 2:.0f} rounds", f"{3 ** 10:,}", "0.71 for two hands, 0.45 for five and 0.14 for fifty")
w = np.outer(even, even); has(f"{(w * (fa.sum_fit(T, w) - T) ** 2).sum():.1f} on average", f"best mix by {(w * (fa.monotone_fits(T, w)[0] - T) ** 2).sum():.1f}")
for e in (.1, .25, .3):
    c = dc.explored(0, e); W = np.outer(c, c); print(e, [[T[p] for p in fa.picks(k(T, W))] for k in (fa.sum_fits, fa.monotone_fits)])
C = np.array([[4, 0], [0, 3.]]); W = np.full((2, 2), .25); assert np.allclose(fa.sum_fit(C, W), [[2.25, 1.75], [1.75, 1.25]]) and all(fa.picks(k(C, W)) == [(0, 0)] for k in (fa.sum_fits, fa.monotone_fits))
q = np.array([[0, 1], [1, 8.]]); assert np.isclose(fa.sum_fit(q, W)[1, 1], 6.5) and np.allclose(fa.monotone_fits(q, W)[0], q)
# practice
y = 3 / 14; has(f"{y:.3f}", f"{y * y:.3f}", f"in {1 / y ** 2:.0f}")
has(f"{4 / (.75 - .25 * .9):.2f} for 0.9 and {4 / (.75 - .25 * .2):.2f} for 0.2")
M = np.array([[9, 2.1, 8.9, 9.2, 2.4], [1.9, 9.3, 2.2, 2, 9], [9.1, 2.3, 9.2, 8.8, 2], [8.7, 2.2, 9, 9.1, 1.8], [2.5, 9.1, 1.9, 2.1, 8.9]])
off = ~np.eye(5, dtype=bool); grp = np.array([0, 1, 0, 0, 1]); same = grp[:, None] == grp[None]
print("cooks", np.diag(M).mean(), M[off].mean(), M[off & same].mean(), M[~same].mean()); has(f"average {M[off].mean():.2f}", f"score {M[off & same].mean():.2f} on average, across groups {M[~same].mean():.2f}")
for k in (0, -10, -30, -100):
    grid = np.linspace(0.0005, 1, 2000); corner = [e for e in grid if (0, 0) in dc.steady_pairs(e, pg.table(k))]; mid = [e for e in grid if (1, 1) in dc.steady_pairs(e, pg.table(k))]
    print(k, "corner", pg.corner_border(k), max(corner), "middle", pg.middle_border(k), max(mid))
    assert abs(pg.corner_border(k) - max(corner)) < 1e-3 and abs(pg.middle_border(k) - max(mid)) < 1e-3
# sections 10 and 11, from the shipped runs
data = json.load(open("results.json")); import summary as s
low = min(r["nights_cleared"][-1] for r in data["final"]); high = max(r["nights_cleared"][-1] for r in data["final"])
has(f"{low:,} to {high:,} of 2,000 nights")
above = [r for r in data["final"] if r["evaluation_return"][-1] >= 3.507]; print("at or above the hand rule:", [(r["seed"], r["evaluation_return"][-1]) for r in above], "of", len(data["final"]))
ends = s.by_arm(data["final"], lambda r: r["evaluation_return"][-1]); both = s.main_effects({a: s.middle_half(v) for a, v in ends.items()}); print("both batches", both)
def tuned(a, step, check): return np.mean([r["evaluation_return"][check] for r in data["tuning"] if f"{r['shared']}{r['all_seeing']}" == a and r["step_size"] == step])
sizes = {a: sorted({r["step_size"] for r in data["tuning"] if f"{r['shared']}{r['all_seeing']}" == a}) for a in s.ARMS}
for a in s.ARMS: print(a, "best step", max(sizes[a], key=lambda z: tuned(a, z, -1)), {z: round(float(tuned(a, z, -1)), 3) for z in sizes[a]})
for name, a in (("separate, own view", "00"), ("separate, all-seeing", "01"), ("shared, own view", "10"), ("shared, all-seeing", "11")):
    has("['" + name + "', " + ", ".join(f"'{f(tuned(a, z, 1))}'" for z in (.001, .003, .01)) + "]")
own = [np.array(data["cross"][a]) for a in s.ARMS]; print("Miras with a better stranger", sum(int((np.delete(m[r], r) > m[r, r]).any()) for m in own for r in range(20)))
print(done, "texts,", bad, "missing")
# the snippet of practice 4 fails its test as printed and passes after the repair
blocks = dict(re.findall(r'filename="(credit_of_a\.py|test_credit\.py)">\{`(.*?)`\}', page, re.S))
broken = "(policy_b * q[a]).sum()"; assert broken in blocks["credit_of_a.py"]
q, pa, pb = np.array([[6.0, 1.0], [2.0, 3.0]]), np.array([.5, .5]), np.array([.25, .75])
for code, wanted in ((blocks["credit_of_a.py"], False), (blocks["credit_of_a.py"].replace(broken, "(policy_a * q[:, b]).sum()"), True)):
    space = {}; exec(code, space); print("credits", [[float(space["credit"](q, pa, pb, a, b)) for b in (0, 1)] for a in (0, 1)], "averages over B", [float(sum(pb[b] * space["credit"](q, pa, pb, a, b) for b in (0, 1))) for a in (0, 1)])
    try: exec(code + "\n" + blocks["test_credit.py"], space); ok = True
    except AssertionError: ok = False
    print("practice 4", "passes" if ok else "fails", "as stated" if ok == wanted else "WRONG", "| first average", sum(pa[a] * space["credit"](q, pa, pb, a, 0) for a in (0, 1)))
