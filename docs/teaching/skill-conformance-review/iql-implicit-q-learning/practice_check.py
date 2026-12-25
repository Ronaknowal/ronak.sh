"""Answers of the practice tasks, computed. Run from the repository root. Not shipped to learners."""
import sys
sys.path.insert(0, "public/learn-code/iql")
sys.dont_write_bytecode = True
import numpy as np
import arms, barrel
from barrel import *
from expectile import expectile as ex, quantile as qu

one = np.ones(3)
print("1:", ex([2, 4, 10], one, .75), ex([-8, 4, 10], one, .75), qu([2, 4, 10], one, .7), qu([-8, 4, 10], one, .7))
s = [60, 30, 10]
print("2: at 42/65", .9 * ex([1, 4, 9], s, 42 / 65), " .6:", .9 * ex([1, 4, 9], s, .6), " .7:", .9 * ex([1, 4, 9], s, .7), "mean", .9 * ex([1, 4, 9], s, .5))
for name, a, b in (("A", [3, 3, 3], [1, 1]), ("B", [6, 0, 0, 0], [2, 2]), ("C", [5], [2, 2, 2])):
    print("3", name, "means", np.mean(a), np.mean(b), "one fit .8:", round(ex(a, np.ones(len(a)), .8), 3), ex(b, np.ones(len(b)), .8))
b, q = np.array([.6, .3, .1]), np.array([1, 4, 9.]); V = ex(q, b, .9)
for c in (.5, 1, 2):
    for cap in (np.inf, 100):
        u = b * np.minimum(np.exp(c * (q - V)), cap); print("5: V", V, "c", c, "cap", cap, (u / u.sum()).round(4))

# 7: barrels bought before month 3 have a weak lid: stored in month 3 or later, they always spoil.
class Weak(Barrel):
    def reset(self, seed=None, month=None):
        out = super().reset(seed, month); self.weak = self.month < 3; return out
    def step(self, action):
        if action == STORE and self.weak and self.month >= 3:
            return self.month, 0.0, True, False, {}
        return super().step(action)
barrel.Barrel = Weak
def gets(choice, start):
    v = 0.0                                    # backwards, lid known from the start month
    for m in range(MONTHS - 1, start - 1, -1):
        a = choice[m]; stays = .9 if m < 7 and not (start < 3 and m >= 3) else 0
        v = PRICE[m] if a == SELL else .9 * stays * v if a == STORE else .5
    return v
runs = {k: [] for k in ("clone", "one_step", "iql", "allowed_actions")}
claims = []
for seed in range(3000, 3100):
    book = barrel.make_notebook(1000, seed); n = arms.counts(book)
    for k, kw in (("clone", {}), ("one_step", dict(sharpness=1)), ("iql", dict(tau_V=.999, sharpness=1)), ("allowed_actions", dict(min_share=.2))):
        c = getattr(arms, k)(book, *n, **kw); runs[k].append([gets(c, m) for m in range(8)])
    from table_iql import two_fits
    claims.append(two_fits(n[0] / n[0].sum(1, keepdims=True), n[1], n[2], .999)[1][0])
for k, v in runs.items(): print("7", k, np.mean(v, 0).round(3))
print("IQL's V(0)", np.mean(claims).round(3), "share of store in month 3 that lasts", 
      np.mean([arms.counts(barrel.make_notebook(1000, s))[2][3, 1, 4] for s in range(3000, 3010)]).round(3))
print("best possible by start month", [round(max(1.0 if m < 7 else 10, .81 ** (7 - m) * 10 if m >= 3 else 0), 3) for m in range(8)])

# 6: the hill road. Valley: walk 80 lines pay 2, chairlift 20 lines pay 0 and lead to the station.
# Station: ride down 40 lines pay 1, trail 8 lines average 5, short cut 2 lines paid 24 and 0.
n, q, true = np.array([40., 8, 2]), np.array([1., 5, 12]), np.array([1., 5, .5])
V = ex(q, n, .9); lift = .9 * V; Vv = ex([2, lift], [80, 20], .9)
print("6: one step", .9 * (n @ q) / n.sum(), "V(station)", V, "Q(chairlift)", lift, "V(valley)", Vv)
def out(n, q, V, c):
    w = n * np.minimum(np.exp(c * (q - V)), 100); return w / w.sum()
for c in (1, .3):
    w = out(n, q, V, c); print("   sharpness", c, "shares", w.round(3), "earns", w @ true, "discounted", .9 * (w @ true))
V5 = ex(q[:2], n[:2], .9); w = out(n[:2], q[:2], V5, 1)
print("   without the two lines: V", V5, "Q(chairlift)", .9 * V5, "shares", w.round(3), "earns", w @ true[:2], .9 * (w @ true[:2]))
print("   expectile weights: above/below", 1.8 * (12 - V) + 7.2 * (5 - V), 4 * (V - 1))
# 5: from which sharpness on the cap acts
print("5: cap acts from", np.log(100) / 3.5)
b5 = np.array([.6, .3, .1]); 
for c in (2, 5): u = b5 * np.minimum(np.exp(c * np.array([-4.5, -1.5, 3.5])), 100); print("   third share, sharpness", c, (u / u.sum())[2])
