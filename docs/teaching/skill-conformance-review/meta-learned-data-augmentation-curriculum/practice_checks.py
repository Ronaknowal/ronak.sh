"""python -B practice_checks.py : the runs behind practice tasks 5, 6 and 7 (own seeds 701 to 706)."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/learned-data"))
sys.dont_write_bytecode = True; sys.path.insert(0, CODE); os.chdir(CODE)
import time, numpy as np, henhouse as h, copies as c, order as o, weights as w

# 5. One feeler near the left post is dead (always 0). Is turning round still honest?
dead = np.ones(9); dead[1] = 0
X, m = h.hens(np.random.default_rng(701), (400000,)); X = X * dead; xx, xm, mm = X.T @ X / len(X), X.T @ m / len(X), (m ** 2).mean()
score = lambda t: float((1000 * np.sqrt(mm - 2 * t @ xm + ((t @ xx) * t).sum(-1))).mean())
for n in (20, 60):
    x, y, *_ = h.slips(np.random.default_rng(702), 1000, n, 0, 12); av = c.averages(x * dead, y)
    print(f"task 5, {n} slips: no copies {score(c.solve(*av[:2])):.0f}; turn round", {k: round(score(c.two_dials(av, [0], 0, k))) for k in (.25, .5, 1, 2)})
    av = c.averages(x, y); print("        healthy perch: no copies %.0f; turn round" % h.miss(c.solve(*av[:2])).mean(), {k: round(h.miss(c.two_dials(av, [0], 0, k)).mean()) for k in (.25, .5, 1, 2)})

# 6. Marks in three classes only
def classes(s, a, b): r = s.argsort(1).argsort(1); return np.where(r < 20, 1.0, np.where(r < 40, a, b))
x, y, s, *_ = o.flock(703, 1000); A, B = (1, .8, .6, .4, .3, .2, .1), (1, .5, .3, .2, .1, .05, .02, 0)
g = {(a, b): h.miss(h.fit(x, y, classes(s, a, b))).mean() for a in A for b in B if b <= a}; a, b = min(g, key=g.get); print("task 6, practice flocks: best", (a, b), round(g[a, b], 1), "drop the restless third", round(g[1, 0], 1))
x, y, s, *_ = o.flock(704, 1000); r = {"equal": np.ones(s.shape), "three classes": classes(s, a, b), "drop the restless third": classes(s, 1, 0), "exact marks": o.by_mark(s, .15)}
r = {k: h.miss(h.fit(x, y, v)) for k, v in r.items()}; print("   new flocks", {k: round(v.mean(), 1) for k, v in r.items()}, "classes minus exact", np.round(h.gap(r["three classes"], r["exact marks"]), 1))

# 7. A judge with a fault: all checked hens weighed 150 g too heavy
x, y, bad, cx, cy = h.slips(np.random.default_rng(705), 1000, 60, .4, 12); cy2 = cy + .15; one = np.ones(y.shape); mean_x = h.XX[8]
lean = lambda t: round(1000 * float((t @ mean_x - h.XM[8]).mean()))
for name, z in (("sound judge", cy), ("judge 150 g too heavy", cy2)):
    L = w.learned(x, y, lambda s: (cx, z), (4,)); rows = {"equal, judge not used": h.fit(x, y), "one weight 7.9": h.together(x, y, one, cx, z, 7.9), "learned, 4 steps, count 3": h.together(x, y, L[4], cx, z, 3), "checked only": h.fit(cx, z, ridge=.03)}
    print("task 7,", name, {k: (round(h.miss(t).mean()), "leans %+d g" % lean(t)) for k, t in rows.items()})
    # a second judge of 12 sound hens: average of (weight - prediction)
    dx, dm = h.hens(np.random.default_rng(706), (1000, 12)); dy = dm + np.random.default_rng(707).normal(0, h.NOISE, dm.shape); t = rows["learned, 4 steps, count 3"]; e = (dy - (dx @ t[..., None])[..., 0]); print("     second judge: mean gap %.0f g, spread of that mean over flocks %.0f g" % (1000 * e.mean(), 1000 * e.mean(1).std()))
print("processor seconds %.0f" % time.process_time(), file=sys.stderr)
