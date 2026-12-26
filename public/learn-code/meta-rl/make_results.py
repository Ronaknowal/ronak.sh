"""Collects the runs in runs-*.json into results.json and prints the tables of the lesson.
results.json keeps every number with the digits of the runs files; rounding happens once, where a number is printed."""
import json
import numpy as np
import birds
import reeds as reeds_program
from common import interval, softmax, wilson
from plans import list_after

load = lambda part: json.load(open(f'runs-{part}.json'))
r = lambda x: np.round(np.asarray(x, float), 12).tolist()         # only takes away the last bits of an addition


def pair(a, b):
    m, h = interval(np.subtract(a, b))
    return r([m, m - h, m + h])


def crossing(a, b):
    """First point (in mornings) at which curve b passes curve a, for every pair of runs."""
    out = []
    for x, y in zip(np.array(a), np.array(b)):
        d = x - y
        i = next((i for i in range(2, len(d)) if d[i] < 0), None)
        out.append(3 * (i - 1 + d[i - 1] / (d[i - 1] - d[i])) if i else np.nan)
    return out


lake, longer, long, more = load('lake'), load('lake-longer'), load('long'), load('long-more')
name = lambda w: next(k for k in lake if k.startswith(w) and not k.endswith('^0.0'))
rows = dict(nothing='nothing', one='one policy', even='way learned, shares^0.0', plain=name('way learned'), written=name('way written'), without='without', **{'with': 'with'})
out = dict(lake={}, long=dict(near={}, far={}), reeds={}, birds={}, jetty={})
print('Fourth morning, 20 runs: mean, 95% interval, lowest, highest; first morning')
for k, src in rows.items():
    v = lake[src]
    m, h = interval(v['fourth'])
    out['lake'][k] = dict(source=src, best=v['best'], fourth=r(v['fourth']), first=r(np.mean(v['first'])), mean=r(m), half=r(h), low=r(min(v['fourth'])), high=r(max(v['fourth'])))
    print(f'{src:<26}{m:6.3f} +- {h:.3f}  {min(v["fourth"]):.2f} to {max(v["fourth"]):.2f}   first {np.mean(v["first"]):.3f}')
for k in ('with', 'without'):
    out['lake'][k].update(poor=r(lake[k + ', start step 3']['fourth']), longer=r(longer[k]['fourth']), jetty=r(np.mean(lake[k]['jetty'], 0)), step=r([min(lake[k]['step']), max(lake[k]['step'])]), base=r([min(lake[k]['base']), max(lake[k]['base'])]), far=r(np.mean(lake[k]['far'])))
    print(k, 'from start step 3:', *(f'{v:.2f}' for v in sorted(lake[k + ', start step 3']['fourth'])))
    print(k, '3,600 steps, five runs:', *(f'{v:.3f}' for v in longer[k]['fourth']), ' the same runs at 1,200:', *(f'{v:.3f}' for v in lake[k]['fourth'][:5]))
    print(k, 'jetty, mean of the runs (six bays, hill):', *(f'{v:.3f}' for v in out['lake'][k]['jetty']))
out['lake']['differences'] = {f'with - {k}': pair(lake['with']['fourth'], lake[rows[k]]['fourth']) for k in ('without', 'plain', 'written', 'nothing')}
print('differences, run by run, 95% interval:', out['lake']['differences'])

names = {'maml': 'maml', 'mamlSmall': 'maml, small steps', 'mix': 'mix', 'mixSmall': 'mix, small steps', 'nothing': 'nothing', 'even': 'even', 'evenSmall': 'even, small steps', 'plainSmall': 'plain, small steps'}
print('\nLong stay: fish on the next morning after 0, 3, ... 36 mornings')
for kind in ('near', 'far'):
    for k, src in names.items():
        c = np.array((more if src.startswith(('even', 'plain')) else long)[f'{kind}: {src}'])
        out['long'][kind][k] = dict(mean=r(c.mean(0)), last=r([c[:, -1].min(), c[:, -1].max()]))
        print(f'{kind} {src:<20}', *(f'{v:.2f}' for v in c.mean(0)))
    out['long'][kind]['list'] = dict(mean=r([float(list_after(n, kind == 'far')) for n in range(0, 37, 3)]))
c = crossing(long['near: maml'], long['near: nothing'])
seen = [x for x in c if x == x]
m, h = interval(c) if len(seen) == 20 else (np.mean(seen), np.nan)
out['long'].update(chosen=long['chosen'], crossing=dict(mean=r(m), half=None if h != h else r(h), low=r(min(seen)), high=r(max(seen)), runs=len(seen)))
print(f'from nothing passes the MAML start (own step) in {len(seen)} of 20 pairs of runs, after {min(seen):.1f} to {max(seen):.1f} mornings')
out['long']['lead'] = pair(np.array(long['near: nothing'])[:, -1], np.array(long['near: maml'])[:, -1])
print('after 36 mornings, near lakes, from nothing minus MAML (own step), 95% interval:', ' '.join(f'{v:.3f}' for v in out['long']['lead']))
grid, found = long['search']['grid'], long['search']['maml']
out['long']['search'] = dict(low=r(min(found)), high=r(max(found)), corner=long['chosen']['maml'] == [max(g[0] for g in grid), max(g[1] for g in grid)])
print(f'later step of the MAML start: 25 settings, tuning means {min(found):.2f} to {max(found):.2f}; chosen', long['chosen']['maml'], '(the largest step and the largest base of the list)' if out['long']['search']['corner'] else '')

def reed_bed(runs):
    """One search of the reed bed: every arm after 1,000 and after 3,000 training steps."""
    part = {}
    for k, v in ((k, v) for k, v in runs.items() if k != 'processor_seconds'):
        f1, f3 = np.array(v['1000']['fish']), np.array(v['3000']['fish'])
        n1, n3 = f1 > 1.4625, f3 > 1.4625
        q = {x: np.array(y) for x, y in v['1000']['params'].items()}
        part[k] = dict(best=v['best'], fish=r(f1), fishLonger=r(f3), mean=r(f1.mean()), near=int(n1.sum()), wilson=r(np.multiply(100, wilson(int(n1.sum()), 40))),
                       longer=r(f3.mean()), nearLonger=int(n3.sum()), wilsonLonger=r(np.multiply(100, wilson(int(n3.sum()), 40))), low=r(f1.min()), lowLonger=r(f3.min()),
                       below=[int((f1 < 1.3).sum()), int((f3 < 1.3).sum())], fell=[int((n1 & ~n3).sum()), int((~n1 & n3).sum())],
                       first=r(np.mean(v['1000']['first'], 0)[2]), firstRuns=r(np.array(v['1000']['first'])[:, 2]), firstLonger=r(np.mean(v['3000']['first'], 0)[2]),
                       afterReeds=r([reeds_program.after_reeds(q, 1.)[:, 0], reeds_program.after_reeds(q, 0.)[:, 1]]))
        w = part[k]['wilson'], part[k]['wilsonLonger']
        print(f'{k:<22}{f1.mean():.3f}  {n1.sum():2d} of 40 ({w[0][0]:.0f} to {w[0][1]:.0f}%), lowest {f1.min():.3f}, below 1.3: {part[k]["below"][0]}   after 3,000 steps {f3.mean():.3f}, {n3.sum():2d} of 40 ({w[1][0]:.0f} to {w[1][1]:.0f}%), lowest {f3.min():.3f}, below 1.3: {part[k]["below"][1]}, '
              f'fell {part[k]["fell"][0]}, rose {part[k]["fell"][1]}; reeds first {part[k]["first"]:.2f}  setting {v["best"]}')
    return part


print('\nReed bed, 40 runs, second morning; near best = above 1.4625')
print('Search on the tuning runs: best mean at each training rate (0.001 to 0.3)')
tuned = [load('tune-reeds-wider'), load('tune-reeds-lower')]
out['reedSearch'] = {}
for k in (k for k in tuned[0] if k != 'processor_seconds'):
    table = tuned[1][k]['search'] + tuned[0][k]['search']
    rates = sorted({t['setting'][1] for t in table})
    out['reedSearch'][k] = dict(rates=rates, best=[max(t['mean'] for t in table if t['setting'][1] == x) for x in rates], all=max(t['mean'] for t in table))
    print(f'{k:<22}', *(f'{v:.4f}' for v in out['reedSearch'][k]['best']))
print('Final runs with the settings of the wider search (rates from 0.001)')
out['reeds'] = reed_bed(load('reeds-wider'))
print('Final runs with the settings of the first search (rates from 0.03), kept for comparison')
out['reedsFirst'] = reed_bed(load('reeds'))
f3 = np.sort(out['reedsFirst']['with']['fishLonger'])
print('first search, with credit, after 3,000 steps, the ten lowest runs:', *(f'{v:.2f}' for v in f3[:10]))
a = np.array(out['reeds']['without']['afterReeds'])
print(f'wider search, without credit: {int((a.min(0) > .99).sum())} of 40 runs row to the right bay with chance above 0.99 after a morning at the reeds; they go there first with chance {out["reeds"]["without"]["first"]:.2f} on average')
print(f'  run 2: to the reeds first with chance {out["reeds"]["without"]["firstRuns"][1]:.2f}; after the reeds to the right bay with chance {a[0, 1]:.2f} in west lakes, {a[1, 1]:.2f} in east lakes')

wide = load('birds-wider')
print('\nBirds in view, 20 runs, second morning (2 = best)')
for k, v in ((k, v) for k, v in wide.items() if k != 'processor_seconds'):
    f = np.array(v['fish'])
    n = int((f > 1.9).sum())
    out['birds'][k] = dict(best=v['best'], fish=r(f), mean=r(f.mean()), near=n, wilson=r(np.multiply(100, wilson(n, 20))))
    print(f'{k:<10}{f.mean():.3f}  above 1.9: {n} of 20 ({out["birds"][k]["wilson"][0]:.0f} to {out["birds"][k]["wilson"][1]:.0f}%)   {min(f):.2f} to {max(f):.2f}  setting {v["best"]}')
w = wide['with']
i = next(i for i, f in enumerate(w['fish']) if f > 1.9)
th, M, al, b = np.array(w['params']['theta'][i]), np.array(w['params']['M'][i]), np.exp(w['params']['la'][i]), w['params']['b'][i]
pi, by_hand = softmax(th), []
print(f'run {i + 1} (start seed {100 + i}) by hand: step {al:.0f}, base {b:.2f}, chance to climb {pi[5]:.3f}')
for j in range(5):
    walk = softmax(th[:5] + M[:, j])
    push = al * (0 - b) * (np.eye(6)[5] - pi + np.r_[np.eye(5)[0] - walk, 0])
    after = softmax(th + push)
    by_hand.append(dict(walk=r(walk), before=r(th), push=r(push), after=r(after)))
    print(f'  birds over bay {j + 1}: path to bay 1 with {walk[0]:.3f}, to bay {j + 1} with {walk[j]:.4f}; push', *(f'{x:.1f}' for x in push), '; next morning in bay', int(after.argmax()) + 1, f'{after.max():.3f}')
out['birds']['hand'] = dict(run=i, step=r(al), base=r(b), climb=r(pi[5]), pi=r(pi), lakes=by_hand)

jetty, jw = load('jetty'), load('jetty-wider')
print('\nTries drawn at once at the jetty, exact, 10 runs: mean fish on the counted morning')
for k, v in ((k, v) for k, v in jetty.items() if k != 'processor_seconds'):
    out['jetty'][k] = dict(best=v['best'], mean=r(np.mean(v['fish'])), low=r(min(v['fish'])), high=r(max(v['fish'])), start=r(np.mean(v['start'], 0)))
    print(f'{k:<18}{np.mean(v["fish"]):.4f}  ({min(v["fish"]):.4f} to {max(v["fish"]):.4f})', ' wider search, best tuning mean', max(t['mean'] for t in jw[k]['search']) if k in jw else '-', 'first search', max(t['mean'] for t in v['search']))
json.dump(out, open('results.json', 'w', newline='\n'), indent=1)
