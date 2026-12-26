"""Reads the saved scores in results/ and prints every table of the lesson. Trains nothing."""
import json
from pathlib import Path

import numpy as np
from radiators import ROOMS, curvature_from_nudges, street

FOLDER = Path(__file__).parent / 'results'
streets = json.loads((FOLDER / 'streets.json').read_text())
pacing = json.loads((FOLDER / 'pacing.json').read_text())
worlds = {w: json.loads((FOLDER / f'curves-{w}.json').read_text()) for w in range(421, 426)}
for s in streets:                                   # one plan: the careful search replaces the first one, which stays in the file
    streets[s]['one plan']['one step for each evening, first search'] = streets[s]['one plan']['one step for each evening']
    streets[s]['one plan']['one step for each evening'] = pacing[s]
T = {3: 4.303, 5: 2.776, 10: 2.262}                 # 95% t factors for 3, 5 and 10 values


def compare(a, b):
    d = np.log10(np.array(a) / np.array(b))
    half = T[len(d)] * d.std(ddof=1) / len(d) ** .5
    return 'ratio %.2f (%.2f to %.2f)' % tuple(10 ** v for v in (d.mean(), d.mean() - half, d.mean() + half))


if __name__ == '__main__':
    print('SIX RADIATORS, ten streets, 400 new houses each: mean discomfort (lowest to highest street)')
    for c in ('one plan', 'plans vary', 'no noise', 'all rooms alike'):
        print('\n' + c)
        rows = {a: [streets[s][c][a]['mean'] for s in streets] for a in streets['401'][c] if a not in ('box', 'pump')}
        for a, v in rows.items():
            print(f'  {a:42s} {np.mean(v):.3f}  ({min(v):.3f} to {max(v):.3f})')
        for a, b in (('learned box', 'one step for each evening'), ('learned box', 'one step, shrinking'), ('learned box', 'curvature from nudges'),
                     ('curvature from exact plans', 'curvature from nudges'), ('box learned on from nudges', 'curvature from nudges')):
            print(f'    {a} / {b}: {compare(rows[a], rows[b])}')
    fragile = [pacing[s]['last step 2% larger'] for s in pacing]
    print(f'\none plan, one step for each evening: last step 2% too large gives {np.mean(fragile):.0f}')

    print('\nWEAK PUMP, plans vary: the same rules in 400 houses with a weak pump')
    pump = [streets[s]['plans vary']['pump'] for s in streets]
    for a in ('nothing', 'one step, shrinking', 'momentum, shrinking', 'learned step for each valve', 'one step for each evening', 'curvature from nudges', 'learned box'):
        print(f'  {a:42s} mean after four evenings {np.mean([p[a]["mean"] for p in pump]):.3g}')
    for a in ('one step, shrinking', 'learned box'):
        for name, tail in (('ordinary houses', 'ordinary houses, '), ('weak pump', '')):
            middle = np.median([p[a][tail + 'median each evening'] for p in pump], 0)
            worse = 100 * np.mean([p[a][tail + 'worse each evening'] for p in pump], 0)
            print(f'  {a}, {name}: median each evening', ' '.join(f'{v:.3g}' for v in middle), '| worse than at first, %:', ' '.join(f'{v:.1f}' for v in worse))
    for name in ('street', 'pump'):
        print(f'  test in advance, {name}: houses with a direction that grows', f'{100 * np.mean([p["test " + name]["share above 1"] for p in pump]):.0f}%')
    g = [p['guard'] for p in pump]
    print('  guard: limits chosen', [q['limit'] for q in g], *(f'{n}: mean {np.mean([q[n]["mean"] for q in g]):.3f}, sent home {100 * np.mean([q[n]["sent home"] for q in g]):.1f}%;' for n in ('street', 'pump')))
    print('  cost of a limit on past houses:', ', '.join(f'{c}: x {np.mean([q["past cost"][c] / q["past free"] for q in g]):.2f}' for c in g[0]['past cost']))

    print('\nWHAT THE BOX LOOKS LIKE (plans vary): share of the box explained by a multiple of ...')
    fits = []
    for s in streets:
        H = curvature_from_nudges(*street(np.random.default_rng(int(s)), 200, .2), np.random.default_rng(int(s) + 50_000))
        box, values, axes = np.array(streets[s]['plans vary']['box']), *np.linalg.eigh(H)
        share = lambda M: (box * M).sum() ** 2 / (box ** 2).sum() / (M ** 2).sum()
        damped = {d: share(axes @ np.diag(1 / (values + d * values[-1])) @ axes.T) for d in np.geomspace(1e-4, 1, 41)}
        fits.append((share(np.eye(ROOMS)), share(np.linalg.inv(H)), max(damped.values()), max(damped, key=damped.get)))
    print('  one step for all %.2f, inverse curvature %.2f, damped inverse %.3f (damping %.3f of the steepest curvature)' % tuple(np.mean(fits, 0)))

    print('\nCURVES, five worlds, 400 new houses each: mean squared error after ten steps')
    arms = [a for a in worlds[421] if isinstance(worlds[421][a], dict)]
    score = {a: [worlds[w][a]['mean'][-1] for w in worlds if a in worlds[w]] for a in arms}
    for a in arms:
        have = [w for w in worlds if a in worlds[w]]
        print(f'  {a:40s} {np.mean(score[a]):.4f}  each world', ' '.join(f'{v:.4f}' for v in score[a]), f' median house {np.mean([worlds[w][a]["median"][-1] for w in have]):.4f}, capped {sum(worlds[w][a]["capped"] for w in have)}')
    print(f'  average curve {np.mean([worlds[w]["average curve"] for w in worlds]):.3f}')
    walk, start = 'fixed layers, through the walk', 'learned start'
    for a, b in ((walk, 'ordinary start, plain steps'), (walk, 'ordinary start, momentum'), (walk, 'steps for each block'), (walk, 'ordinary start, average curvature'), (start, walk),
                 ('learned start and steps for each block', start), ('learned start and fixed layers', start), ('learned start and fixed layers', 'learned start and steps for each block'),
                 ('no network', 'learned start and fixed layers'), ('fixed layers, local without', walk), ('fixed layers, local full', 'fixed layers, local without')):
        n = min(len(score[a]), len(score[b]))
        print(f'    {a} / {b}: {compare(score[a][:n], score[b][:n])}')
    middle = lambda a: [worlds[w][a]['median'][-1] for w in worlds]
    print(f'    median house, {walk} / average curvature: {compare(middle(walk), middle("ordinary start, average curvature"))}')
    print('  learned steps, first layer / mean of the other weight matrices and bias vectors:')
    for a in ('steps for each block', walk):
        print(f'    {a}:', ' '.join(f'{q[0] / np.mean(q[1:]):.1f}' for q in (worlds[w][a]['steps'] for w in worlds)))
