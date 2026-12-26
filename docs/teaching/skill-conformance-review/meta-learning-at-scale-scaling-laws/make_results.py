"""Turn runs/results.json into the data module the lesson page and labs read.

Every measured number the page prints comes from this file, so that nothing is
typed by hand.  check_claims.py builds the module again in memory, compares it
with the file on disk, and then checks every printed sentence against the raw
scores.

    python -B make_results.py          writes src/learn/data/meta-scale-results.js
"""
import os
import sys
import json

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'meta-scale')
TARGET = os.path.join(ROOT, 'src', 'learn', 'data', 'meta-scale-results.js')
sys.path.insert(0, CODE)

import numpy as np
import tables as T

ALONE = 'readings alone'
LIMIT = 'readings alone, best penalty'
FORMULA = ('the pull', 'the careful pull', 'the list rule', 'two pulls')
RULES = ('no correction', ALONE, LIMIT, 'one answer for all') + FORMULA + ('the ceiling',)
BOLT_SEED = 31
T95 = {2: 12.706, 3: 4.303, 4: 3.182, 5: 2.776, 6: 2.571, 8: 2.365, 10: 2.262,
       12: 2.201, 20: 2.093, 40: 2.023, 50: 2.010}


def full(v):
    """Kept at full precision: the page rounds once."""
    return round(float(v), 10)


def r4(v):
    """Only for the dots of a drawing."""
    return round(float(v), 4)


def ci(d):
    """Mean and 95 % t interval of paired differences."""
    d = np.asarray(d, dtype=float)
    h = T95[len(d)] * d.std(ddof=1) / np.sqrt(len(d))
    return [full(d.mean()), full(d.mean() - h), full(d.mean() + h)]


def crossing(rows, rule, against):
    """Smallest number of kinds whose whole interval lies below `against`."""
    for V in sorted(rows, key=int):
        d = np.array(rows[V][rule], dtype=float) - np.array(rows[V][against], dtype=float)
        if ci(d)[2] < 0:
            return int(V)
    return None


def build():
    with open(os.path.join(CODE, 'runs', 'results.json'), encoding='utf-8') as f:
        raw = json.load(f)
    out = {}
    out['settings'] = raw['settings']
    out['tablesMain'] = 256
    out['budget'] = raw['settings']['budget']
    tr = T.Trade()
    out['world'] = dict(muPace=tr.mu_pace, sdPace=tr.sd_pace, nap=tr.nap,
                        sdNap=tr.sd_nap, sigma=tr.sigma, notches=[1, 2, 3, 4, 5, 6],
                        sdSetOneCloud=full(np.sqrt(tr.var_set)))

    # ---- the variety sweep, both worlds
    variety = {}
    for label in ('two clouds', 'one cloud'):
        cooked = {}
        for V, cell in raw['variety ' + label].items():
            alone = np.array(cell[ALONE], dtype=float)
            limit = np.array(cell[LIMIT], dtype=float)
            one = {'oneSort': cell['all one sort'], 'n': len(alone)}
            for rule in RULES:
                v = np.array(cell[rule], dtype=float)
                one[rule] = dict(mean=full(v.mean()), median=full(np.median(v)),
                                 nWorse=int((v > alone).sum()),
                                 nWorseLimit=int((v > limit).sum()),
                                 diff=ci(v - alone), diffLimit=ci(v - limit),
                                 per=[r4(x) for x in v])
            cooked[int(V)] = one
        variety[label] = cooked
    out['variety'] = variety
    main3 = variety['two clouds'][256]
    out['aloneAt3'] = main3[ALONE]['mean']
    out['limitAt3'] = main3[LIMIT]['mean']
    out['ceilingAt3'] = main3['the ceiling']['mean']
    out['noCorrectionAt3'] = main3['no correction']['mean']
    out['penalties'] = sorted({p for label in ('two clouds', 'one cloud')
                               for cell in raw['variety ' + label].values()
                               for p in cell['penalty chosen (not a score)']})

    # ---- which notebooks lose: split by whether every bolt was laid the same way
    cause, totals = {}, {rule: dict(mixedLost=0, mixedTotal=0, oneSortLost=0,
                                    oneSortTotal=0, sizes=[]) for rule in FORMULA}
    for V, cell in sorted(raw['variety two clouds'].items(), key=lambda kv: int(kv[0])):
        flag = np.array(cell['all one sort'], dtype=bool)
        alone = np.array(cell[ALONE], dtype=float)
        limit = np.array(cell[LIMIT], dtype=float)
        row = dict(nOneSort=int(flag.sum()), nMixed=int((~flag).sum()),
                   chance=full(2.0 ** (1 - int(V))))
        for rule in FORMULA:
            v = np.array(cell[rule], dtype=float)
            row[rule] = dict(lostOneSort=int((v > alone)[flag].sum()),
                             lostMixed=int((v > alone)[~flag].sum()),
                             lostLimitOneSort=int((v > limit)[flag].sum()),
                             lostLimitMixed=int((v > limit)[~flag].sum()))
            if flag.any():          # the sizes at which a one-sort notebook was drawn
                t = totals[rule]
                t['sizes'].append(int(V))
                t['mixedLost'] += row[rule]['lostMixed']
                t['mixedTotal'] += row['nMixed']
                t['oneSortLost'] += row[rule]['lostOneSort']
                t['oneSortTotal'] += row['nOneSort']
        cause[int(V)] = row
    out['cause'] = cause
    out['causeTotals'] = totals

    # ---- crossings, against plain readings alone and against its best form
    rows = []
    for label, cell in raw['crossings against the limit'].items():
        world, k = label.split(', K = ')
        rows.append(dict(
            world=world, K=int(k), tables=cell['tables'],
            kinds=sorted(int(V) for V in cell['rows']),
            plain={rule: crossing(cell['rows'], rule, ALONE)
                   for rule in ('the careful pull', 'the list rule')},
            limit={rule: crossing(cell['rows'], rule, LIMIT)
                   for rule in ('the careful pull', 'the list rule')}))
    rows.sort(key=lambda r: (r['world'] != 'two clouds', r['K']))
    out['crossings'] = rows
    spans = {}
    for form in ('plain', 'limit'):
        found = [v for r in rows for v in r[form].values() if v is not None]
        spans[form] = dict(least=min(found), most=max(found))
    out['crossingSpan'] = spans

    # ---- where she pushes
    out['notches'] = {int(k): dict(
        drawnAlone=full(v['drawn_alone']), ceilingDrawn=full(v['ceiling_drawn']),
        ceilingBest=full(v['ceiling_best']),
        best=dict(notches=v['best']['notches'], alone=full(v['best']['alone'])),
        worst=dict(notches=v['worst']['notches'], alone=full(v['worst']['alone'])))
        for k, v in raw['notches'].items()}

    # ---- the money
    money = raw['money']
    follows = []
    for k, v in sorted(money['exam follows'].items(), key=lambda kv: int(kv[0])):
        names = {'the pull': v['the pull'], 'the list rule': v['the list rule'],
                 'two pulls': v['two pulls']}
        best = min(names, key=names.get)
        follows.append(dict(
            K=int(k), tables=v['past tables'],
            alone=full(v[ALONE]) if ALONE in v else None, limit=full(v[LIMIT]),
            pull=full(v['the pull']), list=full(v['the list rule']),
            twoPulls=full(v['two pulls']), ceiling=full(v['the ceiling']),
            best=full(names[best]), bestName=best))
    fixed_exam = [dict(K=int(k), tables=v['past tables'], pull=full(v['the pull']),
                       list=full(v['the list rule']))
                  for k, v in sorted(money['exam fixed at three'].items(),
                                     key=lambda kv: int(kv[0]))]
    bill = money['longer bill']
    grid = {k: full(v) for k, v in bill['grid'].items()}
    budget, past = raw['settings']['budget'], 6
    best_buy = {}
    for future in bill['futures']:
        afford = sorted((v, int(k.split(',')[0]), int(k.split(',')[1]))
                        for k, v in grid.items()
                        if int(k.split(',')[0]) * future
                        + past * int(k.split(',')[1]) <= budget)
        none = [o for o in afford if o[2] == 0][0]
        some = [o for o in afford if o[2] > 0][0]
        best_buy[int(future)] = dict(
            miss=afford[0][0], k=afford[0][1], tables=afford[0][2],
            noNotebook=dict(miss=none[0], k=none[1]),
            withNotebook=dict(miss=some[0], k=some[1], tables=some[2]))
    paired = {}
    for future, v in money['bill notebook by notebook'].items():
        book = np.array(v['notebook'], dtype=float)
        plain_ = np.array(v[ALONE], dtype=float)
        limit_ = np.array(v[LIMIT], dtype=float)
        paired[int(future)] = dict(
            k=v['readings, no notebook'], tables=v['past tables'], kNotebook=v['readings, notebook'],
            n=len(book), alone=full(plain_.mean()), limit=full(limit_.mean()),
            notebook=full(book.mean()),
            minusAlone=ci(book - plain_), minusLimit=ci(book - limit_),
            nWorseAlone=int((book > plain_).sum()), nWorseLimit=int((book > limit_).sum()))
    out['money'] = dict(
        examFollows=follows, examFixed=fixed_exam, budget=budget, pastReadings=past,
        bill=dict(grid=grid, readings=bill['readings'], sizes=bill['sizes'],
                  futures=bill['futures'], bestBuy=best_buy, notebooks=12, paired=paired))

    # ---- the readers
    cells = {}
    for row in raw['readers']:
        key = '%s|%s|%s|%s' % (row['arm'], row['V'], row['tables'], row['width'])
        cells.setdefault(key, dict(arm=row['arm'], V=row['V'], tables=row['tables'],
                                   K=row['K'], width=row['width'],
                                   weights=row['weights'], scores=[], seeds=[]))
        cells[key]['scores'].append(float(row['miss']))
        cells[key]['seeds'].append(row['seed'])
    for cell in cells.values():
        v = np.array(cell.pop('scores'), dtype=float)
        assert cell['seeds'] == list(range(100, 100 + len(v))), cell['seeds']
        cell['per'] = [r4(x) for x in v]
        cell['mean'] = full(v.mean())
        cell['n'] = len(v)
        h = T95[len(v)] * v.std(ddof=1) / np.sqrt(len(v))
        cell['lo'], cell['hi'] = full(v.mean() - h), full(v.mean() + h)
        cell['_raw'] = v
    # every cell a width-8 reader was trained in, with the rules on its own notebooks
    trained = []
    for key, cell in cells.items():
        if cell['width'] != 8 or cell['arm'] not in 'ABCD':
            continue
        n, reader = cell['n'], cell['_raw']
        if cell['arm'] == 'A':
            source = raw['variety two clouds'][str(cell['V'])]
        else:
            source = raw['reader arm rules']['%s|%d|%d|%d' % (
                cell['arm'], cell['V'], cell['tables'], cell['K'])]
        rules = {}
        for rule in FORMULA:
            other = np.array(source[rule][:n], dtype=float)
            rules[rule] = dict(mean=full(other.mean()), diff=ci(other - reader))
        best = min(FORMULA, key=lambda r: rules[r]['mean'])
        lo, hi = rules[best]['diff'][1:]
        trained.append(dict(
            arm=cell['arm'], kinds=cell['V'], tables=cell['tables'], K=cell['K'], n=n,
            reader=cell['mean'], rules=rules, best=best,
            verdict='the reader' if lo > 0 else 'the rule' if hi < 0 else 'not settled',
            ceiling=full(np.mean(source['the ceiling'][:n])),
            limit=full(np.mean(source[LIMIT][:n]))))
    order = {'A': 0, 'B': 1, 'C': 2, 'D': 3}
    trained.sort(key=lambda c: (order[c['arm']], c['K'], c['tables'], c['kinds']))
    out['trained'] = trained

    # the size axis, and the two notebooks trained four times as long
    size = []
    for key, cell in cells.items():
        if cell['arm'] == 'E' or (cell['arm'] == 'A' and cell['V'] == 256):
            size.append(dict(width=cell['width'], weights=cell['weights'],
                             mean=cell['mean'], lo=cell['lo'], hi=cell['hi'],
                             n=cell['n'], linear=(cell['width'] == 'linear')))
    out['size'] = sorted(size, key=lambda r: r['weights'])
    lin, w2, w64 = (cells['E|256|256|%s' % w]['_raw'] for w in ('linear', 2, 64))
    out['sizeSteps'] = dict(first=ci(lin - w2), rest=ci(w2 - w64))
    long_rows = [r for r in raw['readers'] if r['arm'] == 'L']
    short = cells['A|256|256|8']['_raw']
    out['longer'] = dict(
        factor=4, seeds=[r['seed'] for r in long_rows],
        long=[full(r['miss']) for r in long_rows],
        short=[full(short[r['seed'] - 100]) for r in long_rows])
    for cell in cells.values():
        del cell['_raw']
    out['readers'] = cells

    # ---- invented kinds
    inv = {}
    for V, cell in raw['invented kinds'].items():
        plain = raw['variety two clouds'][V]
        inv[int(V)] = {rule: dict(
            mean=full(np.mean(cell[rule])),
            diff=ci(np.array(cell[rule], dtype=float)
                    - np.array(plain[rule], dtype=float)))
            for rule in FORMULA}
    out['invented'] = inv

    # ---- the tables axis
    axis = {}
    for label, cells_ in raw['tables axis'].items():
        cooked = {}
        for n_tables, cell in cells_.items():
            cooked[int(n_tables)] = {rule: dict(mean=full(np.mean(cell[rule])))
                                     for rule in RULES}
        axis[label] = cooked
    out['tablesAxis'] = axis

    # ---- the fit, and the block fit_power_law.py printed for the list rule
    with open(os.path.join(CODE, 'runs', 'fit.json'), encoding='utf-8') as f:
        out['fit'] = json.load(f)
    with open(os.path.join(CODE, 'runs', 'fit_report.txt'), encoding='utf-8') as f:
        report = f.read()
    out['fitOutput'] = [b for b in report.split('\n\n')
                        if b.startswith('rule: the list rule')][0]

    # ---- bolts for the two drawings of the trade range: drawn by tables.py, 24 a
    # world and one more for tomorrow's table.  The first six stand for her
    # notebook.  The seed was picked so that those six hold both sorts in the
    # two-cloud world and every bolt lies inside the frame of the drawing.
    bolts = {}
    for label, single in (('two clouds', False), ('one cloud', True)):
        drawn = T.Trade(one_cloud=single).draw_bolts(25, np.random.default_rng(BOLT_SEED))
        assert np.abs(drawn[:, 1]).max() < 165 and 43 < drawn[:, 0].min() and drawn[:, 0].max() < 73
        bolts[label] = [[r4(p), r4(c)] for p, c in drawn]
    first = np.array(bolts['two clouds'][:6])[:, 1]
    assert (first > 0).any() and (first < 0).any()
    out['bolts'] = bolts

    # ---- a notebook's fitted lines, for the live lab
    rng = np.random.default_rng(424242)
    _, _, nx, ny = T.notebook(tr, 12, 12, 3, rng)
    out['labLines'] = [[r4(a), r4(c)] for a, c in T.readings_alone(T.summary(nx, ny))]
    out['labTables'] = 12
    return out


def text(out):
    return ('/* Generated by make_results.py from runs/results.json.'
            '  Do not edit by hand. */\n'
            'export default ' + json.dumps(out, indent=1, sort_keys=True) + ';\n')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    with open(TARGET, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text(build()))
    print('wrote src/learn/data/meta-scale-results.js')
