"""Added after the finals: how many past flocks does it take to set a dial, if only their checked hens may judge?

Every group of past flocks pools the held-out misses of its checked hens (four folds, or a direct test
for copies) and picks one setting. The setting is then scored on the final flocks.
"""
import json, sys, time
import weights as w, copies as c
from henhouse import *

COUNTS = (1.0, 3.0, 6.0, 12.0); TIMES = (1, 5, 10, 40, 150)


def held(make, cx, cy):
    out = 0
    for j in range(4):
        h = np.arange(12) % 4 == j; out = out + np.array([says(t, cx[:, h], cy[:, h]) for t in make(cx[:, ~h], cy[:, ~h])])
    return out


def pooled(judge, score):
    """Average final score when groups of n past flocks choose; judge is [setting, past flock]."""
    res = {}
    for n in TIMES:
        k = judge[:, :judge.shape[1] // n * n].reshape(len(judge), -1, n).mean(-1).argmin(0); res[n] = [float(score[k].mean()), float(score[k].max())]
    return res


out = {}
past, new = (slips(np.random.default_rng(s), n, 60, 0.4, 12) for s, n in ((711, 900), (601, 1000)))
def one(x, y): return lambda a, b: [together(x, y, np.ones(y.shape), a, b, v) for v in w.WIDE]
def many(x, y):
    def make(a, b): L = w.learned(x, y, lambda s: (a, b), w.STOPS); return [together(x, y, L[s], a, b, v) for s in w.STOPS for v in COUNTS]
    return make
for name, f in (("one weight, wide list", one), ("sixty learned weights", many)):
    j = held(f(*past[:2]), *past[3:]); s = np.array([miss(t).mean() for t in f(*new[:2])(*new[3:])]); out[name] = pooled(j, s)
past, new = (slips(np.random.default_rng(s), n, 20, 0, k) for s, n, k in ((712, 900, 12), (605, 1000, 200)))
for name, ks in c.SETS[:1] + c.SETS[2:]:
    ap, an = c.averages(*past[:2]), c.averages(*new[:2])
    j = np.array([says(c.two_dials(ap, ks, *z), *past[3:]) for z in c.GRID]); s = np.array([miss(c.two_dials(an, ks, *z)).mean() for z in c.GRID]); out["copies: two dials, " + name] = pooled(j, s)
for k, v in out.items(): print("%-36s" % k, "  ".join("%d flocks: %.0f" % (n, z[0]) for n, z in v.items()))
r = json.load(open("scores-weights.json"))["two causes 0.4"]; g = {}
for a, b in (("judge: drop, checked count 6", "judge: one weight, sensible list"), ("judge: drop, checked count 6", "judge: learned, checked count 6"), ("judge: learned", "before: learned"), ("judge: one weight, sensible list", "before: one weight")): g[f"{a} minus {b}"] = gap(r[a], r[b]); print("%s minus %s: %+.1f ± %.1f" % (a, b, *g[f"{a} minus {b}"]))
json.dump({"past": out, "gaps": g}, open("results-past.json", "w"), indent=1)
print("processor seconds %.0f" % time.process_time(), file=sys.stderr)
