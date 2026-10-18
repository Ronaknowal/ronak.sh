"""Fixtures for the Decision Theory reading-flow design (revision 3, designs r1 and r2).

Sections A-T reproduce design-r1's values unchanged; section U adds every number that
design-r2.md introduces or changes. Exact rational arithmetic is used wherever the lesson
states an exact value. Run: python -B design-fixtures-r2.py
"""
import itertools
import math
import sys
from fractions import Fraction as F

sys.dont_write_bytecode = True


def show(label, value):
    if isinstance(value, F):
        print(f"{label}: {value} = {float(value):.6f}")
    else:
        print(f"{label}: {value}")


print("== A. Core item table (release 0/80, quarantine 10/10)")
release = (F(0), F(80))
quarantine = (F(10), F(10))


def risk(row, p):
    return (1 - p) * row[0] + p * row[1]


for p in (F(8, 100), F(20, 100)):
    show(f"release risk at p={p}", risk(release, p))
    show(f"quarantine risk at p={p}", risk(quarantine, p))
threshold = (quarantine[0] - release[0]) / ((quarantine[0] - release[0]) + (release[1] - quarantine[1]))
show("general two-action threshold (Elkan form, nonzero diagonal)", threshold)
show("misused zero-diagonal formula 10/(10+80)", F(10, 90))

print("\n== B. Threshold moving versus reweighting (Elkan 2001, Theorem 1 form)")
p0 = F(1, 2)
k = threshold * (1 - p0) / ((1 - threshold) * p0)
show("weight on sound examples relative to faulty, k", k)
show("equivalently faulty weight relative to sound", 1 / k)
p = F(1, 8)
shifted = (p / k) / (p / k + (1 - p))
show("posterior after odds scaling at p=1/8 (should be 1/2)", shifted)

print("\n== C. Noisy signal rules (prior high .3, accuracy .8, 0-1 loss)")
prior_high = F(3, 10)
acc = F(8, 10)
rules = {"always low": (0, 0), "always high": (1, 1), "follow": (0, 1), "invert": (1, 0)}
for name, rule in rules.items():
    r_low = sum((acc if x == 0 else 1 - acc) * (rule[x] != 0) for x in (0, 1))
    r_high = sum((acc if x == 1 else 1 - acc) * (rule[x] != 1) for x in (0, 1))
    bayes = (1 - prior_high) * r_low + prior_high * r_high
    print(f"  {name}: R(low)={r_low}, R(high)={r_high}, Bayes={bayes}")
show("posterior high after X=1", prior_high * acc / (prior_high * acc + (1 - prior_high) * (1 - acc)))
show("posterior high after X=1 at prior .1 (practice C)", F(1, 10) * acc / (F(1, 10) * acc + F(9, 10) * (1 - acc)))
show("posterior high after X=0 at prior .1 (practice C)", F(1, 10) * (1 - acc) / (F(1, 10) * (1 - acc) + F(9, 10) * acc))

print("\n== D. Least-favourable prior for the follow-signal rule (equalizer)")
print("  follow has constant risk (.2,.2); it is Bayes for prior .5, so it is minimax among the four pure rules")
for q in (F(1, 2),):
    best = min(((1 - q) * a + q * b, n) for n, (a, b) in
               [(n, (sum((acc if x == 0 else 1 - acc) * (r[x] != 0) for x in (0, 1)),
                     sum((acc if x == 1 else 1 - acc) * (r[x] != 1) for x in (0, 1)))) for n, r in rules.items()])
    show(f"Bayes risk and rule at prior {q}", best)

print("\n== E. Provisioning: demand 0/2/10 with .2/.5/.3, underage 4, overage 1")
demand = [(0, F(2, 10)), (2, F(5, 10)), (10, F(3, 10))]


def order_cost(q, cu=F(4), co=F(1), dist=demand):
    return sum(m * (cu * max(y - q, 0) + co * max(q - y, 0)) for y, m in dist)


for q in (2, 4, 10):
    show(f"expected cost of order {q}", order_cost(q))
show("tau = cu/(cu+co)", F(4, 5))
show("mean demand", sum(y * m for y, m in demand))

print("\n== F. Fallback (FN 8, FP 2, fallback .6) and Chow's reject rule")
show("sound vs fallback boundary 8p=.6", F(6, 10) / 8)
show("faulty vs fallback boundary 2(1-p)=.6", 1 - F(6, 10) / 2)
posterior = [F(5, 10), F(3, 10), F(2, 10)]
d = F(4, 10)
show("Chow: predict-best expected 0-1 loss", 1 - max(posterior))
show("Chow: reject cost d", d)
print("  reject because max posterior .5 < 1-d = .6")
show("Chow reject region bound for binary, d=.2 (reject when max < .8)", 1 - F(2, 10))

print("\n== G. Capacity (two slots, six items)")
probs = [F(2, 100), F(6, 100), F(10, 100), F(20, 100), F(35, 100), F(60, 100)]
savings = [80 * p - 10 for p in probs]
print("  savings:", [str(s) for s in savings])


def allocation_loss(probs, chosen):
    return sum(F(10) if i in chosen else 80 * p for i, p in enumerate(probs))


for slots in (2, 3):
    chosen = sorted(range(6), key=lambda i: (-savings[i], i))[:slots]
    chosen = [i for i in chosen if savings[i] > 0]
    show(f"best loss with {slots} slots (items {[i + 1 for i in chosen]})", allocation_loss(probs, set(chosen)))


def knapsack(sizes, benefits, cap):
    best = (F(0), ())
    for r in range(len(sizes) + 1):
        for subset in itertools.combinations(range(len(sizes)), r):
            if sum(sizes[i] for i in subset) <= cap:
                value = sum(F(benefits[i]) for i in subset)
                if value > best[0]:
                    best = (value, subset)
    return best


show("body knapsack sizes (3,2,2) benefits (5,3.5,3.5) cap 4", knapsack([3, 2, 2], [F(5), F(7, 2), F(7, 2)], 4))

print("\n== H. Calibration and forecast scores")
show("Brier truthful at p=.1", F(1, 10) * F(9, 10))
show("Brier reporting .2 at p=.1", F(1, 10) * F(9, 10) + F(1, 100))
show("coarse score .2, quarantine 20: release-all cost", 80 * F(2, 10))
show("group rule cost", (80 * F(1, 10) + 20) / 2)

print("\n== I. Held-out evaluation (supplied scores)")
val_s = [F(5, 100), F(10, 100), F(20, 100), F(20, 100), F(40, 100), F(80, 100)]
val_y = [0, 1, 0, 1, 0, 1]
test_s = [F(3, 100), F(8, 100), F(12, 100), F(30, 100), F(60, 100), F(90, 100)]
test_y = [0, 0, 1, 0, 1, 0]


def evaluate(scores, labels, t):
    return sum(10 if s >= t else 80 * y for s, y in zip(scores, labels))


cands = sorted(set([F(0), F(2)] + val_s))
results = [(evaluate(val_s, val_y, t), t) for t in cands]
frozen = min(results, key=lambda r: (r[0], -r[1]))
show("frozen threshold and validation total", frozen)
show("test total at frozen", evaluate(test_s, test_y, frozen[1]))
show("test total at .5", evaluate(test_s, test_y, F(1, 2)))

print("\n== J. Label shift with likelihood ratio 4")
for pi in (F(1, 10), F(2, 100)):
    odds = 4 * pi / (1 - pi)
    show(f"posterior at prior {pi}", odds / (1 + odds))

print("\n== K. Value of information (sens .8, FPR .1)")


def voi(prior, sens=F(8, 10), fpr=F(1, 10)):
    base = min(risk(release, prior), risk(quarantine, prior))
    total = F(0)
    for positive in (True, False):
        fault = prior * (sens if positive else 1 - sens)
        sound = (1 - prior) * (fpr if positive else 1 - fpr)
        total += min(80 * fault, 10 * (fault + sound))
    return base, total, base - total


for prior in (F(8, 100), F(2, 100), F(1, 100), F(5, 1000)):
    b, t, g = voi(prior)
    print(f"  prior {prior}: no-test {b} ({float(b):.4f}), after-signal {t} ({float(t):.4f}), EVSI {g} ({float(g):.4f})")
show("EVPI at .08", risk(release, F(8, 100)) - F(8, 100) * 10)
b, t, g = voi(F(1, 2))
print(f"  practice G' prior 1/2: no-test {b}, after-signal {t}, EVSI {g}")
show("practice G' positive posterior at prior .5", F(4, 10) / (F(4, 10) + F(5, 100)))
show("practice G' negative posterior at prior .5", F(1, 10) / (F(1, 10) + F(45, 100)))
show("negative-branch posterior exceeds 1/8 when prior exceeds", F(1125, 2875))

print("\n== L. Intervention benefit (value 50, cost 6) and practice J' (value 40, cost 5)")
show("group A", 50 * (F(80, 100) - F(75, 100)) - 6)
show("group B", 50 * (F(30, 100) - F(5, 100)) - 6)
show("J' group A (.6 -> .5)", 40 * (F(6, 10) - F(5, 10)) - 5)
show("J' group B (.2 -> .05)", 40 * (F(20, 100) - F(5, 100)) - 5)

print("\n== M. Worst loss, regret, randomization")


def criteria(actions):
    best = [min(a[s] for a in actions.values()) for s in (0, 1)]
    out = {}
    for n, a in actions.items():
        out[n] = (max(a), max(a[s] - best[s] for s in (0, 1)))
    return out


print("  body A=(0,10), B=(6,7):", criteria({"A": (0, 10), "B": (6, 7)}))
print("  practice H' A=(1,9), B=(6,7):", criteria({"A": (1, 9), "B": (6, 7)}))


def minimax_mixture(rules):
    """Exact finite minimax over mixtures of rules with two states: check vertices and pairs."""
    names = list(rules)
    best = None
    for n in names:
        v = max(rules[n])
        cand = (v, ((n, F(1)),))
        best = cand if best is None or cand[0] < best[0] else best
    for a, b in itertools.combinations(names, 2):
        (a0, a1), (b0, b1) = rules[a], rules[b]
        denom = (a0 - b0) - (a1 - b1)
        if denom != 0:
            w = F(b1 - b0, denom)
            if 0 <= w <= 1:
                v = max(w * a0 + (1 - w) * b0, w * a1 + (1 - w) * b1)
                if v < best[0]:
                    best = (v, ((a, w), (b, 1 - w)))
    return best


show("body rules A=(0,6),B=(4,0),C=(2.5,2.5) minimax", minimax_mixture({"A": (0, 6), "B": (4, 0), "C": (F(5, 2), F(5, 2))}))
show("adversary sees draw (.4 A, .6 B)", F(4, 10) * 6 + F(6, 10) * 4)
show("practice H' rules A=(0,8),B=(5,0),C=(3,3) minimax", minimax_mixture({"A": (0, 8), "B": (5, 0), "C": (3, 3)}))
show("H' A/B equalizer value (not optimal)", F(40, 13))

print("\n== N. Utility, Allais, tail measures")
eu = (math.sqrt(50) + math.sqrt(150)) / 2
print(f"  EU sqrt lottery 50/150: {eu:.6f}; certainty equivalent: {eu ** 2:.6f}")
# Allais: for any utility, EU(1A)-EU(1B) equals EU(2A)-EU(2B), so preferring 1A and 2B violates independence.
import random

random.seed(0)
for _ in range(3):
    u0, u1, u5 = sorted(random.random() for _ in range(3))
    d1 = u1 - (F(10, 100) * 0 + 0) if False else u1 - (0.10 * u5 + 0.89 * u1 + 0.01 * u0)
    d2 = (0.11 * u1 + 0.89 * u0) - (0.10 * u5 + 0.90 * u0)
    print(f"  Allais differences equal: {abs(d1 - d2) < 1e-12} ({d1:.6f}, {d2:.6f})")
loss = [(0, F(8, 10)), (10, F(15, 100)), (100, F(5, 100))]


def cvar(dist, alpha):
    tail = 1 - alpha
    acc_mass, total = F(0), F(0)
    for z, m in sorted(dist, key=lambda t: -t[0]):
        take = min(m, tail - acc_mass)
        if take <= 0:
            break
        total += take * z
        acc_mass += take
    return total / tail


def var(dist, alpha):
    c = F(0)
    for z, m in sorted(dist):
        c += m
        if c >= alpha:
            return z


show("mean loss", sum(z * m for z, m in loss))
show("VaR .9", var(loss, F(9, 10)))
show("CVaR .9", cvar(loss, F(9, 10)))
show("E[loss|loss>=10]", (10 * F(15, 100) + 100 * F(5, 100)) / F(20, 100))
loss2 = [(0, F(7, 10)), (20, F(25, 100)), (50, F(5, 100))]
for a in (F(3, 4), F(9, 10)):
    show(f"practice I' VaR {a}", var(loss2, a))
    show(f"practice I' CVaR {a}", cvar(loss2, a))
show("practice I' mean", sum(z * m for z, m in loss2))

print("\n== O. KL ambiguity ball around p=.08 (link to f-divergences lesson)")


def kl(q, p):
    terms = 0.0
    for a, b in ((q, p), (1 - q, 1 - p)):
        if a > 0:
            terms += a * math.log(a / b)
    return terms


for rho in (0.02, 0.05):
    lo, hi = 0.08, 0.999999
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if kl(mid, 0.08) <= rho else (lo, mid)
    print(f"  rho={rho} nats: worst-case p={lo:.6f}, worst release risk={80 * lo:.6f} vs quarantine 10")

print("\n== P. Capstone: two slots, one perfect test")


def capstone(price, slots, probs=probs):
    def best_alloc(ps, fixed=None):
        n = len(ps)
        best = None
        for chosen in itertools.combinations(range(n), min(slots, n)):
            for r in range(len(chosen) + 1):
                for sub in itertools.combinations(chosen, r):
                    loss_ = sum(F(10) if i in sub else 80 * ps[i] for i in range(n))
                    best = loss_ if best is None or loss_ < best else best
        return best

    no_test = best_alloc(probs)
    tested = []
    for i, pi in enumerate(probs):
        sound = list(probs)
        sound[i] = F(0)
        faulty = list(probs)
        faulty[i] = F(1)
        value = (1 - pi) * best_alloc(sound) + pi * best_alloc(faulty)
        tested.append(value + price)
    return no_test, tested


for price, slots in ((F(1), 2), (F(12), 2), (F(11), 2), (F(6), 2), (F(1), 1), (F(1), 3)):
    nt, tested = capstone(price, slots)
    best = min(tested)
    print(f"  price {price}, slots {slots}: no-test {nt} ({float(nt)}), tested {[float(t) for t in tested]}, best item(s) {[i + 1 for i, t in enumerate(tested) if t == best]}")

print("\n== R. Where the test has zero action value (sens .8, FPR .1, threshold 1/8)")
# Positive branch quarantines iff .8p/(.8p+.1(1-p)) > 1/8  <=>  p > 1/57.
# Negative branch quarantines iff .2p/(.2p+.9(1-p)) > 1/8  <=>  p > 9/23.
low = F(1, 8) * F(1, 10) / (F(8, 10) - F(1, 8) * (F(8, 10) - F(1, 10)))
high = F(1, 8) * F(9, 10) / (F(2, 10) - F(1, 8) * (F(2, 10) - F(9, 10)))
show("EVSI is zero for priors at or below", low)
show("EVSI is zero for priors at or above", high)
for prior in (low, high):
    print(f"  check EVSI at {prior}: {voi(prior)[2]}")
grid = [F(i, 1000) for i in range(0, 1001, 5)]
peak = max(grid, key=lambda q: voi(q)[2])
show("EVSI peak on a .005 grid at prior", peak)
show("EVSI at that prior", voi(peak)[2])

print("\n== S. Practice N: class weights equivalent to a .2 threshold (handling 12, damage 60)")
target = F(12, 60)
show("target threshold 12/60", target)
show("faulty weight relative to sound for a 0.5-threshold learner", (1 - target) / target)

print("\n== T. Remaining design numbers")
pf, ps = F(8, 100) * F(8, 10), F(92, 100) * F(1, 10)
show("positive branch mass", pf + ps)
show("posterior after positive", pf / (pf + ps))
nf, ns = F(8, 100) * F(2, 10), F(92, 100) * F(9, 10)
show("posterior after negative", nf / (nf + ns))
show("positive contribution (quarantine)", 10 * (pf + ps))
show("negative contribution (release)", 80 * nf)
show("worst release risk on [.08,.18]", 80 * F(18, 100))
sound = list(probs)
sound[3] = F(0)
faulty = list(probs)
faulty[3] = F(1)
show("capstone item 4 sound branch (hold 5, 6)", allocation_loss(sound, {4, 5}))
show("capstone item 4 faulty branch (hold 4, 6)", allocation_loss(faulty, {3, 5}))
lam = F(6, 10)
for name, (a, b) in {"A": (0, 8), "B": (5, 0), "C": (3, 3)}.items():
    show(f"H' certificate weighted risk {name}", lam * a + (1 - lam) * b)

print("\n== Q. Practice E' and K' replacements")
show("E' coarse score .15 release-all cost (damage 80)", 80 * F(15, 100))
show("E' group rule (.05 release, .25 quarantine 15)", (80 * F(5, 100) + 15) / 2)
show("K' sizes (4,3,3,2) benefits (8,6,6,1) cap 6", knapsack([4, 3, 3, 2], [8, 6, 6, 1], 6))
print("  greedy by benefit: item1 (size 4, 8) then item4 (size 2, 1) = 9")

print("\n== U. Design r2 additions and replacements")


def voi_test(prior, sens, fpr, rel=release, qua=quarantine):
    base = min(risk(rel, prior), risk(qua, prior))
    total = F(0)
    branches = []
    for positive in (True, False):
        fault = prior * (sens if positive else 1 - sens)
        sound = (1 - prior) * (fpr if positive else 1 - fpr)
        mass = fault + sound
        cost_rel, cost_qua = rel[1] * fault + rel[0] * sound, qua[1] * fault + qua[0] * sound
        branches.append((positive, mass, fault / mass if mass else None, "quarantine" if cost_qua < cost_rel else "release"))
        total += min(cost_rel, cost_qua)
    return base, total, base - total, branches


print("-- A'': handling 15 in either state, damage 50")
for p in (F(25, 100), F(30, 100), F(35, 100)):
    print(f"  p={p}: release {50 * p}, handle 15")
show("A'' threshold", F(15, 50))

print("-- B'': FN 6, FP 3, correct 0, fallback .6 (closure note: avoids DT08's .7)")
show("sound/fallback boundary 6p=.6", F(6, 10) / 6)
show("faulty/fallback boundary 3(1-p)=.6", 1 - F(6, 10) / 3)

print("-- C'': prior high .2, signal accuracy .75, 0-1 loss")
ph, ac = F(2, 10), F(3, 4)
show("posterior high after X=1", ph * ac / (ph * ac + (1 - ph) * (1 - ac)))
show("posterior high after X=0", ph * (1 - ac) / (ph * (1 - ac) + (1 - ph) * ac))
show("Bayes risk always-low", ph)
show("Bayes risk follow-signal", 1 - ac)

print("-- D'': demand 2/6/7 with .5/.3/.2, underage = overage = 1")
dist2 = [(2, F(5, 10)), (6, F(3, 10)), (7, F(2, 10))]
for q in (F(1), F(2), F(4), F(6), F(13, 2), F(7)):
    show(f"  expected loss at q={q}", order_cost(q, F(1), F(1), dist2))

print("-- F'': prior .05, test sensitivity .9, false-positive rate .2")
b, t, g, br = voi_test(F(5, 100), F(9, 10), F(2, 10))
print(f"  no-test {b}, after {t} ({float(t)}), EVSI {g} ({float(g)}), branches {[(x[0], str(x[1]), str(x[2]), x[3]) for x in br]}")
show("  with price 2", t + 2)
show("  with price 1", t + 1)

print("-- G'': prior .6, test sensitivity .9, false-positive rate .3")
b, t, g, br = voi_test(F(6, 10), F(9, 10), F(3, 10))
print(f"  no-test {b}, after {t}, EVSI {g}, branches {[(x[0], str(x[1]), str(x[2]), x[3]) for x in br]}")
show("  negative branch quarantines once prior exceeds", F(1, 2))

print("-- N'': handling 8 in either state, damage 40")
show("threshold", F(8, 40))
show("faulty weight for a 0.5-threshold learner", (1 - F(8, 40)) / F(8, 40))

print("-- L'' and M'': new six items (.05,.10,.15,.25,.40,.55), one perfect test")
new_items = [F(5, 100), F(10, 100), F(15, 100), F(25, 100), F(40, 100), F(55, 100)]
for price, slots in ((F(1), 2), (F(1), 1), (F(9), 2)):
    nt, tested = capstone(price, slots, new_items)
    best = min(tested)
    print(f"  price {price}, slots {slots}: no-test {nt} ({float(nt)}), tested {[float(x) for x in tested]}, best {[i + 1 for i, x in enumerate(tested) if x == best]}")
nt, tested = capstone(F(0), 2, new_items)
show("  L'' gross value of best test at two slots", nt - min(tested))

print("-- EVPI curve for the item table and its kinks")
for p in (F(1, 57), F(1, 8), F(9, 23)):
    evpi = min(risk(release, p), risk(quarantine, p)) - p * 10
    show(f"  EVPI at {p}", evpi)
print("  EVSI is piecewise linear in the prior with kinks only at 1/57, 1/8 and 9/23,")
print("  so its maximum on [0,1] is at a kink: EVSI(1/8) = 49/8 is exact.")
for p in (F(1, 57), F(1, 8), F(9, 23)):
    show(f"  EVSI at kink {p}", voi(p)[2])

print("-- Least-favourable priors for the four signal rules (0-1 loss)")
for pi in (F(1, 10), F(2, 10), F(5, 10), F(8, 10), F(9, 10)):
    rows = [(1 - pi) * a + pi * b for a, b in [(0, 1), (1, 0), (F(1, 5), F(1, 5)), (F(4, 5), F(4, 5))]]
    show(f"  minimum Bayes risk at prior {pi}", min(rows))
print("  min(pi, 1-pi, 1/5) equals 1/5 for every prior in [1/5, 4/5]")

print("-- Chow: never reject when c_r >= (K-1)/K")
show("  K=3 bound", F(2, 3))
show("  K=2 bound", F(1, 2))

print("-- KL ball directions around p0=.08 (rho in nats)")


def worst_p(rho, forward=True):
    lo, hi = 0.08, 0.999999
    for _ in range(200):
        mid = (lo + hi) / 2
        div = kl(mid, 0.08) if forward else kl(0.08, mid)
        lo, hi = (mid, hi) if div <= rho else (lo, mid)
    return lo


for rho in (0.02, 0.05):
    print(f"  rho={rho}: D(Q||P0)<=rho worst p {worst_p(rho):.6f}; D(P0||Q)<=rho worst p {worst_p(rho, False):.6f}")


def dual(rho, losses=(0.0, 80.0), probs0=(0.92, 0.08)):
    best = float("inf")
    for i in range(1, 40001):
        eta = i * 0.01
        m = max(losses)
        val = eta * rho + m + eta * math.log(sum(p * math.exp((l - m) / eta) for l, p in zip(losses, probs0)))
        best = min(best, val)
    return best


for rho in (0.02, 0.05):
    print(f"  dual inf_eta eta*rho + eta*log E[exp(L/eta)] at rho={rho}: {dual(rho):.6f}")

print("-- Propriety picture: true p = .1, reported p-hat")
for ph_ in (F(5, 100), F(10, 100), F(20, 100), F(30, 100)):
    brier = F(1, 10) * (1 - ph_) ** 2 + F(9, 10) * ph_ ** 2
    logl = -(0.1 * math.log(float(ph_)) + 0.9 * math.log(1 - float(ph_)))
    print(f"  p-hat {ph_}: expected Brier {brier} ({float(brier):.4f}), expected log loss {logl:.6f} nats")
show("  Bernoulli KL(.1||.2) nats (excess log loss at p-hat .2)", None) if False else print(f"  KL(.1||.2) = {0.1 * math.log(0.5) + 0.9 * math.log(0.9 / 0.8):.6f} nats")

print("-- M'': same new items, two slots, test price 13")
nt, tested = capstone(F(13), 2, new_items)
show("  no-test", nt)
show("  best tested total", min(tested))
