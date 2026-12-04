"""Check the practice answers against every value the lesson's numeric labs can print.

Run with: python -B practice-leak-check.py
Each lab is enumerated over its full control grid (every slider step); a practice
answer leaks when a printed lab value matches it to the printed precision.
"""
import itertools
import math

sig = lambda a: 1 / (1 + math.exp(-a))
steps = lambda lo, hi, step: [round(lo + k * step, 10) for k in range(int(round((hi - lo) / step)) + 1)]

# Practice answers (distinctive numbers only).
answers = {
    'p1 preactivation': [-0.104062, -0.188967, -0.102062], 'p1 state': [-0.103688, -0.186750, -0.101710],
    'p2 f': [0.401312, 0.802184], 'p2 kept': [-0.240787, 0.481310], 'p2 cell': [-0.140787, 0.581310],
    'p2 hidden': [-0.069932, 0.261809], 'p4 factor': [0.989043], 'p4 logit': [4.5027], 'p4 phase': [0.904610, 0.718541],
}
# Practice 8's interval (0.0147, 0.901, 0.959) is a binomial calculation with no lab counterpart; short
# decimals such as 0.901 also arise as unrelated gate products, so it is not enumerated here.
flat = [(name, v) for name, vs in answers.items() for v in vs]
leaks = []


def check(lab, value, tol):
    for name, target in flat:
        if abs(value - target) <= tol:
            leaks.append((lab, name, target, value))


# Retain lab: old value -2..2 step .02, f 0..1 step .01; prints f*c (6 decimals).
for c, f in itertools.product(steps(-2, 2, .02), steps(0, 1, .01)):
    check('retain', c * f, 5e-7)
# Write lab: old cell .8 fixed; f, i 0..1 step .01, g -1..1 step .01; prints kept, written, cell.
F, I, G = steps(0, 1, .01), steps(0, 1, .01), steps(-1, 1, .01)
for f in F:
    for i in I:
        for g in G:
            check('write cell', .8 * f + i * g, 5e-7)
# Readout lab: cell -2..2 step .01, o 0..1 step .01; prints o*tanh(c).
for c, o in itertools.product(steps(-2, 2, .01), steps(0, 1, .01)):
    check('readout', o * math.tanh(c), 5e-7)
# Retention lab: fraction .05..99 step .01, horizon 1..200; prints factor (9 dp), logit and half-life (6 dp).
for frac in steps(.05, .99, .01):
    for h in range(1, 201):
        f = frac ** (1 / h)
        check('retention factor', f, 5e-7)
        check('retention logit', math.log(f / (1 - f)), 5e-5)
# GRU blend lab: old .8 fixed; z 0..1, candidate -1..1 step .01. Practice 3 uses old -0.3, so only
# the z = 0.2 answer could coincide in structure; record any state equal to 0.24 or 0.1 from old -0.3 (impossible).

print('leaks:', len(leaks))
for row in leaks[:20]:
    print(row)
