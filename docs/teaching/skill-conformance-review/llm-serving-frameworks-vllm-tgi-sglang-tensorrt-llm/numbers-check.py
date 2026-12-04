"""Recompute every number the LLM Serving Frameworks lesson states, independently of the lab code.
Run: python -B numbers-check.py  (Python 3.12, no dependencies)."""
import math


def schedule(prompt=6, arrival=1, budget=4, continuous=True, slots=2):
    reqs = sorted([('A', 0, prompt, 3), ('B', arrival, 2, 2), ('C', 2, 1, 2)], key=lambda r: (r[1], r[0]))
    pending, active, events, done, tick = list(reqs), [], [], {}, 0
    while pending or active:
        if continuous or not active:
            while pending and pending[0][1] <= tick and len(active) < slots:
                n, a, p, o = pending.pop(0)
                active.append({'n': n, 'a': a, 'p': p, 'o': o, 'pre': 0, 'gen': 0, 'first': None})
        left, acts = budget, {}
        for s in active:
            if s['pre'] == s['p'] and left:
                s['gen'] += 1; left -= 1; acts[s['n']] = 'D1'
        for s in active:
            if s['pre'] < s['p'] and left:
                k = min(s['p'] - s['pre'], left); s['pre'] += k; left -= k; acts[s['n']] = f'P{k}'
                if s['pre'] == s['p']:
                    s['gen'], s['first'] = 1, tick + 1
        events.append(acts)
        keep = []
        for s in active:
            if s['gen'] == s['o']:
                done[s['n']] = (s['first'], tick + 1, s['first'] - s['a'])
            else:
                keep.append(s)
        active, tick = keep, tick + 1
    return events, done


def waits(**kw):
    c, f = schedule(continuous=True, **kw), schedule(continuous=False, **kw)
    return ({n: c[1][n][2] for n in 'ABC'}, {n: f[1][n][2] for n in 'ABC'},
            max(v[1] for v in c[1].values()), max(v[1] for v in f[1].values()))


def pages(lengths, block, common=0):
    counts = [math.ceil(n / block) for n in lengths]
    shared = min([common, *lengths]) // block
    physical = sum(counts) - shared * (len(lengths) - 1)
    useful = sum(lengths) - shared * block * (len(lengths) - 1)
    return dict(counts=counts, shared=shared, physical=physical, slots=physical * block, useful=useful, slack=physical * block - useful)


print('§2 KV bytes per token', 2 * 2 * 2 * 4 * 4, '; 1000 positions', 1000 * 2 * 2 * 2 * 4 * 4)
print('§2 preallocated values 7x4 + 7x4 =', 7 * 4 + 7 * 4)
print('§2 float64 eps', 2.0 ** -52, '; float32 2^-26', 2.0 ** -26)
order8 = [(5 * k + 3) % 8 for k in range(8)]
print('§3 free order, 8 pages', order8, '-> A', order8[:2], 'B', order8[2:3])
for b in (2, 4, 8):
    print(f'§3 lab A=5 B=3 page {b}:', pages([5, 3], b), 'pool pages', 32 // b)
print('§3 sharing A=10 B=9 common 6 page 4:', pages([10, 9], 4, 6), 'B tables', order8[:1] + order8[3:5])
print('§4 default trace continuous', schedule()[0])
print('§4 default trace static    ', schedule(continuous=False)[0])
print('§4 default done continuous', schedule()[1], 'static', schedule(continuous=False)[1])
print('§4 waits default', waits())
print('§4 waits prompt 10', waits(prompt=10))
print('§4 waits arrival 0', waits(arrival=0))
print('§4 waits budget 2', waits(budget=2), 'vs budget 4', waits(budget=4))
P = pages([40, 37, 35], 16, 34)
print('Practice 1:', P, 'references per shared page', 3, 'pages saved', 2 * 2)
lab_max_slots = max(pages([a, b], k)['slots'] for a in range(1, 13) for b in range(1, 13) for k in (2, 4, 8))
print('Practice 1 unreachable in the lab: lab slots at most', lab_max_slots, '< 80 and the lab has two requests')
