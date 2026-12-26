"""Checks of the programs. python test_all.py (about ten seconds)"""
import json
from pathlib import Path
import numpy as np
import birds
import jetty
import lake as L
import plans
import reeds
from common import check_slope, interval, softmax, wilson

done = []


def test(name, good):
    done.append(bool(good))
    print('ok  ' if good else 'FAIL', name)


rng = np.random.default_rng(0)
for arm in ({}, dict(shared=False), dict(see=False)):
    test(f'birds: slope {arm}', check_slope(lambda x: birds.evaluate(x, **arm)[0], lambda x: birds.evaluate(x, **arm)[1], birds.start([3], 1.7, -.4)) < 1e-8)
cases, mean = reeds.world()
test('reeds: slope', check_slope(lambda x: reeds.evaluate(x, cases, mean)[0], lambda x: reeds.evaluate(x, cases, mean)[1], reeds.start([5], 1.4, scale=1.)) < 1e-8)
p = dict(theta=rng.normal(size=(1, 6)), la=np.array([.4]), b=np.array([.3]))
test('jetty: slope', check_slope(lambda x: jetty.evaluate(x, 2)[0], lambda x: jetty.evaluate(x, 2)[1], p) < 1e-8)
test('lake: slope without and with credit', max(L.slope_gap(False), L.slope_gap(True)) < 1e-8)

# the lake by drawing whole mornings, one by one, against the exact counted morning
q = L.start([4], scale=1.)
where = np.zeros((1, 40000), int)
fish = L.mornings(rng, L.per_lake(q, 40000), where, 3)[5]
exact = L.counted(L.per_lake(q, 1), np.zeros((1, 1), int))[0][0, 0]
test('lake: drawn mornings agree with the exact mean', abs(fish.mean() - exact) < 4 * fish.std() / np.sqrt(fish.size))

# the reed bed by drawing
r = reeds.start([5], 1.4, scale=1.)
total, _, pi, _ = reeds.evaluate(r, cases, mean)
W = [c[3] * .5 * pi[0, c[1]] for c in cases]
test('reed bed: chances of all first mornings add up to 1', abs(sum(W) - 1) < 1e-12)
sent = reeds.evaluate(r, cases, mean, sent=True)[3][0]
test('reed bed: the choice after a morning at the reeds is the one of an agent that is sent there', np.allclose(sent, [reeds.after_reeds(r, pay)[0] for pay in (1., 0.)], atol=1e-12))

test('plans: climb is best from two mornings on', all(plans.best_plan(plans.SHARES, e)[1] == 'climb' for e in range(2, 9)))
test('plans: the best plan is never below another', all(plans.best_plan(s, e)[0] >= max(plans.in_turn(s, e), plans.climb_first(e), plans.favourite(s, e)) for s in ((2, 1, 1, 1, 1), (5, 1, 1, 1, 1)) for e in range(1, 9)))

# identity of the deeper part: base 0, a huge step
th = np.log(np.array([.3, .2, .2, .15, .1, .05]))[None]
z = dict(theta=th, la=np.array([np.log(1e6)]), b=np.array([0.]))
for n in (1, 2):
    want = sum(s * 2 * (1 - (1 - c) ** (n + 1)) for s, c in zip(jetty.SHARE, softmax(th)[0]))
    a, b = (jetty.evaluate(z, n, credit)[1]['theta'][0] for credit in (True, False))
    test(f'jetty: base 0, {n} tries: fish as in the formula, slope {n + 1} times as long with credit', abs(jetty.evaluate(z, n)[0][0] - want) < 1e-9 and np.allclose(a, (n + 1) * b, atol=1e-9))

test('intervals', abs(interval(np.arange(20.))[1] - 2.093 * np.std(np.arange(20.), ddof=1) / 20 ** .5) < 1e-12 and wilson(0, 40)[0] == 0)
R = json.loads(Path(__file__).with_name('results.json').read_text())
hand = R['birds']['hand']
test('birds: the run done by hand sends every lake to its bay', all(np.argmax(l['after']) == i for i, l in enumerate(hand['lakes'])))
print(f'{sum(done)} of {len(done)} passed')
