"""Checks the hand-written slopes: every kind of outer slope against moving one number a hair."""
import numpy as np
from curves_net import DAYS, STEPS, WIDTH, copies, draw, first_weights, forward, outer_slopes, slopes

rng = np.random.default_rng(0)
start, T = first_weights(rng), [np.eye(WIDTH) + .05 * rng.normal(size=(WIDTH, WIDTH)) for _ in range(2)]
x, y, _ = draw(rng, 4, 2 * DAYS)
houses, step = (x[:, :DAYS], y[:, :DAYS], x[:, DAYS:], y[:, DAYS:]), np.array([.1, .05, .1, .02, .1, .03])


def end(start, T, step, local_from=None):
    """Query loss after the walk; or, for the local target, mean over one step from each FROZEN place."""
    if local_from is None:
        a = copies(start, 4)
        for _ in range(STEPS):
            a = [w - s * q for w, s, q in zip(a, step, slopes(a, T, *houses[:2])[1])]
        return slopes(a, T, *houses[2:])[0].mean()
    return np.mean([slopes([w - s * q for w, s, q in zip(a, step, slopes(a, T, *houses[:2])[1])], T, *houses[2:])[0].mean() for a in local_from])


worst = 0
gs, gT, gl = outer_slopes(start, T, step, houses, 'walk')
places = [copies(start, 4)]
for _ in range(STEPS - 1):
    places.append([w - s * q for w, s, q in zip(places[-1], step, slopes(places[-1], T, *houses[:2])[1])])
_, gT_local, gl_local = outer_slopes(start, T, step, houses, 'local full')
for name, numbers, slope, frozen in [('start', start, gs, None), ('T, walk', T, gT, None), ('T, local full', T, gT_local, places), ('step, walk', [step], [gl], None), ('step, local', [step], [gl_local], places)]:
    for w, g in zip(numbers, slope):
        k = tuple(rng.integers(0, n) for n in w.shape)
        old = w[k]
        w[k] = old + 1e-5
        up = end(start, T, step, frozen)
        w[k] = old - 1e-5
        down = end(start, T, step, frozen)
        w[k] = old
        worst = max(worst, abs((up - down) / 2e-5 - g[k]))
    print(f'{name:14s} largest gap so far {worst:.1e}')
assert worst < 1e-7
# the two fixed layers do not move during a task: a walk leaves T untouched, bit for bit
before = [t.copy() for t in T]
outer_slopes(start, T, step, houses, 'walk')
assert all((p == q).all() for p, q in zip(before, T))
print('fixed layers unchanged by a walk: yes')
