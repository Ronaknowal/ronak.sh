"""One taster, two weeks, from scratch: the measures of the page from four counts each, with the
standard library only, then the same numbers from SciPy as a check. Then one staircase, step by step.

The counts are invented: 200 salted and 200 blank spoons in each week.
"""
import math
import random
from statistics import NormalDist

Z = NormalDist()  # the standard normal: Z.cdf is Phi, Z.inv_cdf is z = Phi^-1


def measures(hits, salted, false_alarms, blank):
    p_hit, p_fa = hits / salted, false_alarms / blank
    # log-linear rule: add 0.5 to each count and 1 to each total, so a share is never 0 or 1
    h, f = (hits + 0.5) / (salted + 1), (false_alarms + 0.5) / (blank + 1)
    d_prime = Z.inv_cdf(h) - Z.inv_cdf(f)
    c = -(Z.inv_cdf(h) + Z.inv_cdf(f)) / 2
    return {
        'yes share': p_hit,
        'false-alarm share': p_fa,
        'percent correct': (hits + blank - false_alarms) / (salted + blank),
        'hits minus false alarms': p_hit - p_fa,
        "d'": d_prime,
        'c': c,
        'two-spoon score expected from d\'': Z.cdf(d_prime / 2 ** 0.5),
    }


weeks = {'week 1': (100, 200, 32, 200), 'week 2': (138, 200, 62, 200)}
print('counts: hits of 200 salted, false alarms of 200 blank')
for week, (h, s, f, b) in weeks.items():
    print(f'  {week}: {h} hits, {f} false alarms')
print()
rows = {week: measures(*counts) for week, counts in weeks.items()}
print(f'{"measure":34s}{"week 1":>9s}{"week 2":>9s}')
for name in rows['week 1']:
    w1, w2 = (round(rows[w][name], 3) + 0.0 for w in ('week 1', 'week 2'))  # + 0.0 turns -0.0 into 0.0
    print(f'{name:34s}{w1:9.3f}{w2:9.3f}')

# The library route gives the same numbers.
from scipy.stats import norm
h, s, f, b = weeks['week 2']
d_scipy = norm.ppf((h + 0.5) / (s + 1)) - norm.ppf((f + 0.5) / (b + 1))
print(f"\nd' of week 2 from scipy.stats.norm: {d_scipy:.3f} (same as above: {abs(d_scipy - rows['week 2']["d'"]) < 1e-9})")

# One 1-up-2-down staircase in the two-spoon task, the taster of the page (d' = (x / 1 g/L)^1.5).
print('\nOne 1-up-2-down staircase, two spoons, start 2.0 g/L, steps of 0.05 in log10 (seed 7)')
rng = random.Random(7)
log_x, run, last, reversals = 0.30103, 0, 0, []
for trial in range(1, 41):
    x = 10 ** log_x
    right = rng.random() < Z.cdf(x ** 1.5 / 2 ** 0.5)
    run = run + 1 if right else 0
    move = -1 if (right and run == 2) else (1 if not right else 0)
    if move:
        if last and move != last:
            reversals.append(round(x, 3))
        last, run = move, 0
        log_x += 0.05 * move
    if trial % 10 == 0:
        print(f'  after trial {trial:2d}: next pinch {10 ** log_x:.3f} g/L, reversals so far {len(reversals)}')
use = reversals[4:]
if len(use) % 2:
    use = use[1:]
mean_log = sum(math.log10(v) for v in use) / len(use)
print(f'reversals: {reversals}')
print(f'estimate from {len(use)} reversals after the first four: {10 ** mean_log:.3f} g/L '
      f'(the rule aims at 70.7 % correct, 0.841 g/L for this taster)')
