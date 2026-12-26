"""All final runs of this lesson. Usage: python run.py jetty | reeds | birds | tune-lake <credit 0/1> | tune-rivals | lake | lake-longer | long | long-more
(and jetty-wider, birds-wider, tune-lake-wider, tune-rivals-wider, tune-reeds-wider, tune-reeds-lower, then reeds-wider: best settings that lay at the edge of a list)
Tuning uses start seeds 0 to 9, the final runs start seeds from 100. Every run is written to runs-<part>.json."""
import json
import sys
import time
from itertools import product
import numpy as np
import birds
import jetty
import lake as L
import reeds
from common import softmax

TUNE, T0 = list(range(10)), time.process_time()
STEPS, RATES = (.03, .1, .3, 1., 3., 30.), (.03, .1)


def save(part, data):
    data['processor_seconds'] = round(time.process_time() - T0, 1)
    with open(f'runs-{part}.json', 'w', newline='\n') as f:
        json.dump(data, f, indent=1, default=lambda x: np.round(x, 5).tolist())
    print(part, 'done,', data['processor_seconds'], 'processor seconds', flush=True)


def search(settings, run, digits=4):
    """run(seeds, *one value per row) gives one score per row; every setting gets the ten tuning seeds at once."""
    rows = [np.repeat(np.array(col, float), len(TUNE)) for col in zip(*settings)]
    v = run(TUNE * len(settings), *rows).reshape(len(settings), len(TUNE)).mean(1)
    best = int(v.argmax())                                          # on an exact tie: the first of the list
    return settings[best], [dict(setting=s, mean=round(float(x), digits)) for s, x in zip(settings, v)]


def part_jetty(out):
    for n in (1, 2, 3):
        for base in ('learned', 'zero') if n < 3 else ('learned',):
            for credit in (False, True):
                kw = dict(credit=credit, fixed=('b',) if base == 'zero' else ())
                grid = list(product(STEPS, RATES))
                if n == 3:
                    grid = sorted(out[f'2 {base} {credit}']['search'], key=lambda s: -s['mean'])[:2]
                    grid = [tuple(s['setting']) for s in grid]
                steps = 600 if n < 3 else 300
                best, table = search(grid, lambda s, a, r: jetty.evaluate(jetty.train(s, n, steps, a, r, **kw), n)[0])
                p = jetty.train(range(100, 110), n, 1000 if n < 3 else 600, *best, **kw)
                v = jetty.evaluate(p, n)[0]
                out[f'{n} {base} {credit}'] = dict(best=best, search=table, fish=v, start=softmax(p['theta']), step=np.exp(p['la']), base=p['b'])
                print(n, base, 'credit', credit, best, v.mean().round(3), v.min().round(3), v.max().round(3), round(time.process_time() - T0, 1), flush=True)


def part_jetty_wider(out):
    for n in (1, 2):
        for credit in (False, True):
            best, table = search([(a, .3) for a in STEPS], lambda s, a, r: jetty.evaluate(jetty.train(s, n, 600, a, r, credit), n)[0])
            out[f'{n} learned {credit}'] = dict(best=best, search=table)
            print(n, credit, best, max(t['mean'] for t in table), round(time.process_time() - T0, 1), flush=True)


REED_ARMS = (('without', dict(credit=False)), ('with', {}), ('without, keeps trying', dict(credit=False)), ('sent', dict(credit=False, sent=True)))


def reed_search(name, kw, rates, steps=STEPS, digits=6):
    cases, mean = reeds.world()
    grid = list(product(steps, rates, (.03, .1, .3) if 'keeps' in name else (0.,)))
    return search(grid, lambda s, a, r, e: reeds.evaluate(reeds.train(s, 1000, a, r, keep_trying=e, **kw), cases, mean, sent='sent' in kw)[0], digits)


def reed_finals(out, name, kw, best, keep_long=True):
    cases, mean = reeds.world()
    for steps in (1000, 3000):
        p = reeds.train(range(100, 140), steps, best[0], best[1], keep_trying=best[2], **kw)
        v, _, pi, later = reeds.evaluate(p, cases, mean, sent='sent' in kw)
        out[name][str(steps)] = dict(fish=v, first=pi, later=later, params=p if keep_long or steps == 1000 else None)
        print(name, best, steps, 'mean', v.mean().round(3), 'above 1.4625:', int((v > 1.4625).sum()), 'of 40; lowest', v.min().round(3), '; below 1.3:', int((v < 1.3).sum()), '; reeds first', pi[:, 2].mean().round(2), round(time.process_time() - T0, 1), flush=True)


def part_reeds(out):
    """The first search. Its best training rate, 0.03, was the lowest of the list: see tune-reeds-wider."""
    for name, kw in REED_ARMS:
        best, table = reed_search(name, kw, RATES + (.3,), digits=4)
        out[name] = dict(best=best, search=table)
        reed_finals(out, name, kw, best, keep_long=False)


WIDER_RATES = (.003, .01) + RATES + (.3,)


def part_tune_reeds_wider(out, rates=WIDER_RATES, steps=STEPS):
    """Lower training rates for all four arms; the old rates are run again, so that one table decides."""
    for name, kw in REED_ARMS:
        best, table = reed_search(name, kw, rates, steps)
        out[name] = dict(best=best, search=table)
        by_rate = {r: max(t['mean'] for t in table if t['setting'][1] == r) for r in rates}
        by_step = {a: max(t['mean'] for t in table if t['setting'][0] == a) for a in steps}
        print(f'{name:<22} best {best}   best mean at each rate:', *(f'{r}: {v:.4f}' for r, v in by_rate.items()), '  at each start step:', *(f'{a}: {v:.4f}' for a, v in by_step.items()), round(time.process_time() - T0, 1), flush=True)


def part_tune_reeds_lower(out):
    """Without credit the wider search chose rate 0.003, again the lowest of its list: 0.001 for all four arms, once."""
    part_tune_reeds_wider(out, (.001,))


def reed_setting(name):
    """The best of both wider searches by the tuning mean; each search names its own best with full digits, on a tie the earlier search."""
    found = [json.load(open(f'runs-tune-reeds-{w}.json'))[name] for w in ('wider', 'lower')]
    score = lambda f: next(t['mean'] for t in f['search'] if t['setting'] == f['best'])
    return max(found, key=score)['best']


def part_reeds_wider(out):
    for name, kw in REED_ARMS:
        out[name] = dict(best=reed_setting(name))
        reed_finals(out, name, kw, out[name]['best'])


BIRD_ARMS = (('with', {}), ('without', dict(credit=False)), ('table', dict(shared=False)), ('hidden', dict(see=False)), ('sent', dict(credit=False, sent=True)))
BIRD_BASES = (-1., -.3, 0., .3, 1.)


def part_birds(out, grid=tuple(product((.3, 3., 30.), BIRD_BASES, (.03, .1))), earlier=None):
    for name, kw in BIRD_ARMS:
        best, table = search(list(grid), lambda s, a, b, r: birds.evaluate(birds.train(s, 1000, a, b, r, **kw), **kw)[0])
        if earlier:
            best = max(table + earlier[name]['search'], key=lambda t: t['mean'])['setting']
        p = birds.train(range(100, 120), 1500, best[0], best[1], best[2], **kw)
        v = birds.evaluate(p, **kw)[0]
        out[name] = dict(best=best, search=table, fish=v, first=softmax(p['theta']), params=p)
        print(name, best, 'mean', v.mean().round(3), np.sort(v).round(2), 'climbs', softmax(p['theta'])[:, 5].round(2), round(time.process_time() - T0, 1), flush=True)


def part_birds_wider(out):
    grid = [(a, b, r) for a in (.03, .3, 3., 30.) for b in BIRD_BASES for r in (.01, .03, .1) if a == .03 or r == .01]
    part_birds(out, grid, json.load(open('runs-birds.json')))


WIDER = [(.01, .01), (.01, .03), (.03, .01), (.1, .01), (.3, .01), (1., .01)]          # the first search ended at an edge


def part_tune_lake_wider(out, credit):
    part_tune_lake(out, credit, WIDER)


def part_tune_lake(out, credit, grid=tuple(product(STEPS, RATES))):
    out['search'] = []
    for a, r in grid:
        p = L.train(TUNE, 400, a, r, credit=credit)
        v = L.fourth_morning(p, 1000, 9)[1]
        out['search'].append(dict(setting=(a, r), mean=round(float(v.mean()), 4), runs=v))
        print('credit', credit, a, r, v.mean().round(3), round(time.process_time() - T0, 1), flush=True)


def with_jetty(p, chances):
    q = dict(p)
    q['J'] = np.tile(np.log(np.maximum(chances, 1e-9)), (len(p['J']), 1)) if np.ndim(chances) == 1 else np.log(chances)
    return q


def shares_to(tau):
    w = np.r_[L.NEAR[:5] ** tau, 0, 0]
    return w / w.sum()


def written(R):
    p = L.start([0] * R, scale=0.)
    p['W'] = p['C'] = np.tile([6., -6.], (R, 6, 1))
    return p


RIVAL_STEPS, RIVAL_BASES = (.1, .3, 1., 3., 10., 30., 100., 300., 1000., 3000.), (0., .1, .3, .5, .8, 1., 1.2, 1.5, 1.9)


def rivals(seeds):
    joint, R = L.one_for_all(seeds), len(seeds)
    made = {'nothing': L.start([0] * R, scale=0.), 'one policy': joint}
    for tau in (0., .1, .25, .5, 1., 2.):
        made[f'way learned, shares^{tau}'] = with_jetty(joint, shares_to(tau))
        made[f'way written, shares^{tau}'] = with_jetty(written(R), shares_to(tau))
    return made


def part_tune_rivals_wider(out):
    part_tune_rivals(out, list(product((1e4, 1e5), RIVAL_BASES + (1.95,))) + [(a, 1.95) for a in RIVAL_STEPS])


def part_tune_rivals(out, grid=tuple(product(RIVAL_STEPS, RIVAL_BASES))):
    for name, p in rivals(TUNE).items():
        t = [((a, b), float(L.fourth_morning(p, 200, 9, a, b)[1].mean())) for a, b in grid]
        out[name] = dict(best=max(t, key=lambda x: x[1]), search=t)
        print(name, out[name]['best'], round(time.process_time() - T0, 1), flush=True)


def lake_setting(credit):
    both = [json.load(open(f'runs-tune-lake{w}-{int(credit)}.json'))['search'] for w in ('', '-wider')]
    return max(both[0] + both[1], key=lambda s: s['mean'])['setting']


def rival_settings():
    first, wider = (json.load(open(f'runs-tune-rivals{w}.json')) for w in ('', '-wider'))
    return {k: max(first[k]['best'], wider[k]['best'], key=lambda x: x[1]) for k in first if k != 'processor_seconds'}


def keep(p, lakes=2000):
    first, fourth = L.fourth_morning(p, lakes, 777)
    return dict(first=first, fourth=fourth, far=L.fourth_morning(p, lakes, 777, kind=L.FAR)[1], jetty=softmax(p['J']), step=np.exp(p['la']), base=p['b'])


def part_lake(out):
    seeds = list(range(100, 120))
    tuned = rival_settings()
    made = rivals(seeds)
    names = ['nothing', 'one policy'] + [max((k for k in made if k.startswith(w)), key=lambda k: tuned[k][1]) for w in ('way learned', 'way written')] + ['way learned, shares^0.0']
    for k in names:
        (a, b), _ = tuned[k]
        first, fourth = L.fourth_morning(made[k], 2000, 777, a, b)
        out[k] = dict(best=(a, b), first=first, fourth=fourth)
        print(k, a, b, first.mean().round(3), fourth.mean().round(3), flush=True)
    for credit in (False, True):
        best = lake_setting(credit)
        arm = 'with' if credit else 'without'
        p = L.train(seeds, 1200, *best, credit=credit)
        out[arm] = dict(best=best, **keep(p), params=p)
        print(arm, best, out[arm]['first'].mean().round(3), out[arm]['fourth'].mean().round(3), out[arm]['fourth'].min().round(3), out[arm]['fourth'].max().round(3), round(time.process_time() - T0, 1), flush=True)
        poor = L.train(seeds, 1200, 3., best[1], credit=credit)
        out[arm + ', start step 3'] = keep(poor)
        print('   start step 3', out[arm + ', start step 3']['fourth'].round(2), round(time.process_time() - T0, 1), flush=True)


def part_lake_longer(out):
    for credit in (False, True):
        best = lake_setting(credit)
        out['with' if credit else 'without'] = keep(L.train(list(range(100, 105)), 3600, *best, credit=credit))
        print(credit, out['with' if credit else 'without']['fourth'].round(3), round(time.process_time() - T0, 1), flush=True)


def part_long(out):
    best = lake_setting(True)
    trial = L.train(TUNE, 1200, *best)
    grid = list(product((1., 3., 10., 30., 100.), (0., .1, .3, .5, 1.)))
    own = lambda p: (np.exp(p['la']), p['b'])
    flat = L.start(TUNE, scale=0.)
    near = {k: [float(L.long_stay(p, 9, own(p) if k == 'maml' else s, s, lakes=100)[:, 1:].mean()) for s in grid] for k, p in (('maml', trial), ('nothing', flat))}
    chosen = {k: grid[int(np.argmax(v))] for k, v in near.items()}
    out['search'] = dict(grid=grid, **near)
    out['chosen'] = chosen
    out['maml far, best later step of all'] = max(float(L.long_stay(trial, 9, own(trial), s, kind=L.FAR, lakes=100)[:, -1].mean()) for s in grid)
    print(chosen, 'far, any later step:', out['maml far, best later step of all'], round(time.process_time() - T0, 1), flush=True)
    p = {k: np.array(v) for k, v in json.load(open('runs-lake.json'))['with']['params'].items()}
    mix = with_jetty(p, .9 * softmax(p['J']) + .1 / 7)
    small = chosen['nothing']
    arms = {'maml': (p, own(p), chosen['maml']), 'maml, small steps': (p, small, small), 'mix': (mix, own(p), chosen['maml']), 'mix, small steps': (mix, small, small), 'nothing': (L.start([0] * 20, scale=0.), small, small)}
    for kind, probs in (('near', L.NEAR), ('far', L.FAR)):
        for name, (q, first, later) in arms.items():
            c = L.long_stay(q, 777, first, later, kind=probs)
            out[f'{kind}: {name}'] = c
            print(kind, name, c.mean(0).round(2), round(time.process_time() - T0, 1), flush=True)


def part_long_more(out):
    """Added after part long had been seen: the MAML start with an even first choice, and the plain start."""
    chosen = json.load(open('runs-long.json'))['chosen']
    p = {k: np.array(v) for k, v in json.load(open('runs-lake.json'))['with']['params'].items()}
    even = with_jetty(p, np.full((20, 7), 1 / 7))
    tau = next(float(k.split('^')[1]) for k in json.load(open('runs-lake.json')) if k.startswith('way learned') and not k.endswith('^0.0'))
    plain = with_jetty(L.one_for_all(list(range(100, 120))), shares_to(tau))
    small, big = chosen['nothing'], chosen['maml']
    own = np.exp(p['la']), p['b']
    for kind, probs in (('near', L.NEAR), ('far', L.FAR)):
        for name, (q, first, later) in {'even, small steps': (even, small, small), 'even': (even, own, big), 'plain, small steps': (plain, small, small)}.items():
            c = out[f'{kind}: {name}'] = L.long_stay(q, 777, first, later, kind=probs)
            print(kind, name, c.mean(0).round(2), round(time.process_time() - T0, 1), flush=True)


if __name__ == '__main__':
    part, more, out = sys.argv[1], [bool(int(x)) for x in sys.argv[2:]], {}
    globals()['part_' + part.replace('-', '_')](out, *more)
    save('-'.join(sys.argv[1:]), out)
