"""Every number of ours on the page against the programs' results. python -B check_claims.py [rendered page text] (from anywhere; writes nothing)
With the text of the built page as argument (check_page.mjs ... text writes page.txt), the numbers that the page computes itself are looked up there too."""
import json
import re
import subprocess
import sys
from pathlib import Path
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[4]
CODE = ROOT / 'public/learn-code/meta-rl'
sys.path.insert(0, str(CODE))
import plans  # noqa: E402
page = (ROOT / 'src/learn/data/topics/meta-rl.jsx').read_text(encoding='utf-8')
R = json.loads((CODE / 'results.json').read_text(encoding='utf-8'))
load = lambda n: json.loads((CODE / f'runs-{n}.json').read_text(encoding='utf-8'))
bad = 0


def say(snippet, good, value=''):
    """The snippet must stand on the page, and the results must bear it out."""
    global bad
    there = snippet in page
    if not (there and good):
        bad += 1
    print('ok  ' if there and good else 'FAIL', snippet[:90], '' if there else '(not on the page)', value)


def tie(a, d):
    """The runs files keep five digits. A value that close to a half cannot be rounded to d digits with certainty."""
    return abs(abs(a) * 10 ** d % 1 - .5) < 6e-6 * 10 ** d


def show(a, d):
    t = f'{a:.{d}f}'
    return t.lstrip('-') if float(t) == 0 else t


def near(a, b, d):
    """The printed number b is the value a, rounded once to d digits."""
    return not tie(a, d) and show(a, d) == show(b, d)


rendered = Path(sys.argv[1]).read_text(encoding='utf-8').replace('\u2212', '-') if len(sys.argv) > 1 else None


def built(text, good=True, why=''):
    """A number that the page computes from the results file: the results must bear it out, and the built page must show it."""
    global bad
    there = rendered is None or text in rendered
    if not (there and good):
        bad += 1
    print('ok  ' if there and good else 'FAIL', 'built page:', text[:90], '' if there else '(not in the built page)', '' if rendered is not None else '(built page not given)', why)


L, LONG, B, J, Q = R['lake'], R['long'], R['birds'], R['jetty'], R['reeds']
S = plans.SHARES
say('north always 2.67 fish, in turn 4.67, climb first <strong>6</strong>', near(float(plans.favourite(S, 4)), 2.67, 2) and near(float(plans.in_turn(S, 4)), 4.67, 2) and plans.climb_first(4) == 6)
say('which is 10/6 = 1.67', sum(s * i for i, s in enumerate(S)) == 10)
say('at five lakes in nine the best plan', plans.best_plan((5, 1, 1, 1, 1), 4)[1] == 'bay 1' and plans.best_plan((4, 1, 1, 1, 1), 4)[1] == 'climb')
say('Climb first gets 2 fish there, in turn 1.67', near(float(plans.list_after(3)), 1.67, 2))
f = np.array(B['with']['fish'])
say('<strong>9 of them</strong>', (f > 1.9).sum() == 9)
say('(1.93 to 1.99 fish)', near(f[f > 1.9].min(), 1.93, 2) and near(f.max(), 1.99, 2), (f[f > 1.9].min(), f.max()))
say('The other eleven got 0.86 to 1.41', near(f.min(), .86, 2) and near(f[f < 1.9].max(), 1.41, 2))
say('all 20 runs got 1.00; with the birds hidden, also 1.00', all(near(v, 1, 2) for k in ('table', 'hidden') for v in B[k]['fish']))
say('without it there were 0 of 20', max(B['without']['fish']) < 1.9 and len(B['without']['fish']) == 20)
h = B['hand']
say('with chance 0.99 or more', min(l['walk'][0] for l in h['lakes']) > .99 - .005, min(l['walk'][0] for l in h['lakes']))
say('its base is 1.94', near(h['base'], 1.94, 2))
say('With a step size of 1,167, a chance of 0.0085 is enough for a push of 20', round(h['step']) == 1167 and not tie(h['step'], 0) and near(h['lakes'][2]['walk'][2], .0085, 4) and near(h['lakes'][2]['push'][2], 20, 0))
say('less than one in a hundred', max(l['walk'][i] for i, l in enumerate(h['lakes']) if i) < .01)
d = L['differences']
say('The difference is 0.04.', near(d['with - without'][0], .04, 2))
say('goes from 0.03 to 0.05', near(d['with - without'][1], .03, 2) and near(d['with - without'][2], .05, 2), d['with - without'])
jw, jn = L['with']['jetty'], L['without']['jetty']
say('north with chance 0.35 and to each other bay with about 0.16', near(jn[0], .35, 2) and near(np.mean(jn[1:5]), .16, 2), jn)
say('it spreads wider, 0.25 and about 0.19', near(jw[0], .25, 2) and near(np.mean(jw[1:5]), .19, 2), jw)
pw, pn = sorted(L['with']['poor']), sorted(L['without']['poor'])
say('without credit end at 0.53 to 0.88', near(pn[0], .53, 2) and near(pn[-1], .88, 2))
say('19 of 20 still get 1.39 to 1.50, and one is left at 0.83', near(pw[0], .83, 2) and near(pw[1], 1.39, 2) and near(pw[-1], 1.50, 2))
say('0.815 fish after one free try, 1.037 after two', all(near(J[f'{n} zero {c}']['mean'], v, 3) for n, v in ((1, .815), (2, 1.037)) for c in ('True', 'False')))
gain = [J[f'{n} learned True']['mean'] - J[f'{n} learned False']['mean'] for n in (1, 2, 3)]
say('0.002 fish after one free try, 0.012 after two and 0.014 after three', all(near(a, b, 3) for a, b in zip(gain, (.002, .012, .014))), gain)
rules = {k: float(v) for k, v in zip(('w', 'c', 'r'), re.findall(r'(\d\.\d+|\d+\.\d+)', (CODE / 'plans.stdout.txt').read_text().splitlines()[-1]))}
say('0.75 fish on the second morning', rules['w'] == .75)
say('else change to the other bay:</strong> 1.31', near(rules['c'], 1.31, 2))
say('1.5, the best possible', rules['r'] == 1.5)
RW, RF = load('reeds-wider'), load('reeds')
count = lambda runs, arm, steps, line=1.4625: int((np.array(runs[arm][steps]['fish']) > line).sum())
say('come near the best (above 1.46)', count(RW, 'with', '1000') == Q['with']['near'] == 36 and count(RW, 'sent', '1000') == Q['sent']['near'] == 37 and count(RW, 'without', '1000') == 0)
built('With credit, 36 of 40 runs come near the best')
built('Now 37 of 40 come near the best')
say('They end at 1.33 on average', near(np.mean(RW['without']['1000']['fish']), 1.33, 2), np.mean(RW['without']['1000']['fish']))
kt = np.array(RW['without, keeps trying']['1000']['fish'])
say('on one first morning in three, and still none of 40 comes near the best', count(RW, 'without, keeps trying', '1000') == 0 and near(np.mean(RW['without, keeps trying']['1000']['first'], 0)[2], 1 / 3, 2))
say('The best of them end at 1.375', abs(kt.max() - 1.375) < 1e-5 and abs(1.5 / 3 + 2 * 1.3125 / 3 - 1.375) < 1e-12, kt.max())
import common  # noqa: E402
w = {k: [100 * x for x in common.wilson(n, 40)] for k, n in (('with', 36), ('sent', 37), ('without', 0))}
built('from 77% to 96% for the first and from 80% to 97% for the second', all(near(a, b, 0) for a, b in zip(w['with'] + w['sent'], (77, 96, 80, 97))) and np.allclose(Q['with']['wilson'], w['with']) and np.allclose(Q['sent']['wilson'], w['sent']), w)
built('its interval ends at 9%', near(w['without'][1], 9, 0))
built('could lie anywhere from 26% to 66%', all(near(100 * a, b, 0) for a, b in zip(common.wilson(9, 20), (26, 66))))
first = np.array(RW['without']['1000']['first'])[:, 2]
say('it goes to the reeds on one first morning in six', near(first[1], 1 / 6, 2), first[1])
read = np.array(Q['without']['afterReeds'])
say('1.00 in west lakes and 1.00 in east lakes', read[0, 1] > .995 and read[1, 1] > .995, read[:, 1])
say('33 read the reeds that well (above 0.99 in both kinds of lake)', int((read.min(0) > .99).sum()) == 33)
say('with chance 0.08 on average', near(first.mean(), .08, 2), first.mean())
second = (CODE / 'reeds_second.stdout.txt').read_text(encoding='utf-8')
rows = {m[1].strip(): (float(m[2]), int(m[3])) for m in re.finditer(r'^  (.+?)\s+(\d\.\d+) fish   near the best \(above 0\.975\): +(\d+) of 40', second[:second.index('settings of the wider search')], re.M)}
say('there it was 39 of 40 with credit and 0 of 40 without', rows['with credit'][1] == 39 and rows['without credit'][1] == 0 and rows['without, but sent'][1] == 40, rows)
f1, f3 = np.array(RF['with']['1000']['fish']), np.array(RF['with']['3000']['fish'])
fell = f3[(f1 > 1.4625) & (f3 <= 1.4625)]
say('The first search tried 0.03, 0.1 and 0.3, and 0.03 was best with credit and without', all(RF[k]['best'][1] == .03 and {t['setting'][1] for t in RF[k]['search']} == {.03, .1, .3} for k in ('with', 'without')))
built('With rate 0.03, 33 of 40 runs with credit came near the best after 1,000 training steps', count(RF, 'with', '1000') == 33 == R['reedsFirst']['with']['near'])
say('seven of them fell, six to “west always” (0.75) and one to 0.50, and one more run dropped to 0.75', sorted(np.round(fell, 2)) == [.5] + [.75] * 6 and sorted(np.round(f3[f3 < 1.3], 2)) == [.5] + [.75] * 7, np.sort(f3)[:9])
built('That left 26 of 40', count(RF, 'with', '3000') == 26 == R['reedsFirst']['with']['nearLonger'])
say('a mean of 1.315, just below the arm without credit (1.319)', near(f3.mean(), 1.315, 3) and near(np.mean(RF['without']['3000']['fish']), 1.319, 3))
tune = [load('tune-reeds-wider'), load('tune-reeds-lower')]
table = lambda k: tune[0][k]['search'] + tune[1][k]['search']
score = lambda f: next(t['mean'] for t in f['search'] if t['setting'] == f['best'])
best = {k: dict(setting=max((t[k] for t in tune), key=score)['best']) for k in ('without', 'with', 'without, keeps trying', 'sent')}
say('The longer list has 0.003 and 0.01 as well, for all four kinds of training (and then 0.001, which was worse for all)',
    all({t['setting'][1] for t in table(k)} == {.001, .003, .01, .03, .1, .3} and max(t['mean'] for t in tune[1][k]['search']) < max(t['mean'] for t in tune[0][k]['search']) for k in best))
say('With credit the best rate is now 0.01, with values on both sides', best['with']['setting'][:2] == [3., .01] and RW['with']['best'] == best['with']['setting'], best['with'])
ends = {k: b['setting'] for k, b in best.items()}
ok_ends = all(.001 < v[1] < .3 and .03 < v[0] < 30 and RW[k]['best'] == v for k, v in ends.items())
bad += not ok_ends
print('ok  ' if ok_ends else 'FAIL', 'reed bed: every chosen setting lies inside its list and is the one of the final runs', ends)
built('36 of 40 after 1,000 steps, 38 after 3,000, and no run fell', count(RW, 'with', '3000') == 38 and Q['with']['fell'] == [0, 2] and Q['with']['below'] == [0, 0])
f3w, p3 = np.array(RW['with']['3000']['fish']), np.array(RW['with']['3000']['first'])[:, 2]
say('The two that are left sit at “stay or change” and never go to the reeds', sorted(np.round(f3w[f3w <= 1.4625], 3)) == [1.312, 1.312] and p3[f3w <= 1.4625].max() < .005, (f3w[f3w <= 1.4625], p3[f3w <= 1.4625]))
say('no setting of the search got above 1.33 on the tuning runs', max(t['mean'] for t in table('without')) < 1.33, max(t['mean'] for t in table('without')))
say('0 of 40 with the old setting and with the new one, after 1,000 steps and after 3,000', all(count(x, 'without', n) == 0 for x in (RW, RF) for n in ('1000', '3000')))
kt3 = np.array(RW['without, keeps trying']['3000']['fish'])
say('at its rate of 0.1. After 3,000 steps, 20 of its 40 runs are below “stay or change”', RW['without, keeps trying']['best'][1] == .1 and int((kt3 < 1.3125 - 1e-4).sum()) == 20, np.sort(kt3)[18:22])
prov = (CODE / 'data-provenance.md').read_text(encoding='utf-8')
names = {'without': 'without credit', 'with': 'with credit', 'without, keeps trying': 'without, keeps trying', 'sent': 'without, sent'}
for k, title in names.items():
    line = '| ' + title + ' | ' + ' | '.join(f"{max(t['mean'] for t in table(k) if t['setting'][1] == x):.4f}" for x in (.001, .003, .01, .03, .1, .3)) + ' |'
    bad += line not in prov
    print('ok  ' if line in prov else 'FAIL', 'provenance file, search table:', line)
for text, good in (('with credit 36 and 38, none fallen, two risen', Q['with']['fell'] == [0, 2]), ('keeps trying 0 and 0, with 9 and then 20 runs below 1.3', Q['without, keeps trying']['below'] == [9, 20]), ('sent 37 and 37, three runs at 0.75, 1.25 and 1.25', sorted(np.round(RW['sent']['3000']['fish'], 2))[:4] == [.75, 1.25, 1.25, 1.5] and Q['sent']['nearLonger'] == 37),
                   ('33 of 40 near the best after 1,000 steps and 26 after 3,000', True), ('it is 40 of 40 with credit and 0 of 40 without', bool(re.search(r'wider search\n  without credit .*:  0 of 40.*\n  with credit .*: 40 of 40', second)))):
    bad += not (text in prov and good)
    print('ok  ' if text in prov and good else 'FAIL', 'provenance file:', text)
sb = np.array(load('birds-wider')['sent']['fish'])
say('also ended with 0 of 20 (0.97 to 1.25 fish)', (sb > 1.9).sum() == 0 and len(sb) == 20 and near(sb.min(), .97, 2) and near(sb.max(), 1.25, 2), (sb.min(), sb.max()))
LK = load('lake')
print()
for k, row in (('written', 'plain start, way written down'), ('with', 'MAML with credit'), ('plain', 'plain start, way learned'), ('without', 'MAML without credit'), ('even', 'way learned, even choice among the five bays'), ('one', 'one policy for all lakes, then a step'), ('nothing', 'from nothing, then a step')):
    raw = np.array(LK[L[k]['source']]['fourth'])
    same = len(raw) == 20 and abs(L[k]['mean'] - raw.mean()) < 1e-9 and L[k]['low'] == raw.min() and L[k]['high'] == raw.max() and not any(tie(v, 2) for v in (raw.mean(), raw.min(), raw.max()))
    built(f'{row}\t{raw.mean():.2f} ({raw.min():.2f} to {raw.max():.2f})', same and f"score('{k}')" in page, f'raw {raw.mean():.5f} ({raw.min():.5f} to {raw.max():.5f})')
built(f'one policy for all lakes, no step\t0.66', near(np.mean(LK['one policy']['first']), .66, 2) and abs(L['one']['first'] - np.mean(LK['one policy']['first'])) < 1e-9 and "lake.one.first.toFixed(2)" in page, np.mean(LK['one policy']['first']))
say("'2.00', 'what the birds mean'", plans.climb_first(4) - plans.climb_first(3) == 2)
say("'1.67', 'the list of past bays, and how to row'", near(float(plans.list_after(3)), 1.67, 2))
print()
say('bring it to 0.36', near(L['nothing']['mean'], .36, 2))
say('spread it out again: 0.99', near(L['one']['mean'], .99, 2))
say('four times as much', 3.8 < L['with']['mean'] / L['nothing']['mean'] < 4.2)
say('a chance of about 0.001', max(jw[5:]) < .0015, jw[5:])
say('1.43 with the learned way, 1.47 with the written one, against 1.47 for MAML', near(L['plain']['mean'], 1.43, 2) and near(L['written']['mean'], 1.47, 2) and near(L['with']['mean'], 1.47, 2))
say('ahead of the first by 0.04 (interval 0.03 to 0.05), and level with the second (−0.02 to 0.00)', all(near(a, b, 2) for a, b in zip(d['with - plain'] + d['with - written'][1:], (.04, .03, .05, -.02, 0))), (d['with - plain'], d['with - written']))
say('at most 1.48 here', near(max(plans.drawn_at_once(i / 100, 3) for i in range(101)), 1.48, 2))
em = (CODE / 'every_morning.stdout.txt').read_text()
nc, wc = (re.search(rf'^{k} .*mean (\d\.\d+)  runs (.*)$', em, re.M) for k in ('no credit', 'credit'))
say('ten runs trained without credit caught 2.996 fish each, and ten trained with credit 2.991 on average (2.974 to 2.998)', nc[1] == '2.996' and set(nc[2].split()) == {'2.996'} and len(nc[2].split()) == 10 and wc[1] == '2.991' and (min(wc[2].split()), max(wc[2].split()), len(wc[2].split())) == ('2.974', '2.998', 10), (nc[0], wc[0]))
say('started at' if 'started at' in page else '5 runs' if '5 runs' in page else 'five runs of 3,600 steps ended at 1.41 to 1.48 with credit and 1.38 to 1.46 without', near(min(L['with']['longer']), 1.41, 2) and near(max(L['with']['longer']), 1.48, 2) and near(min(L['without']['longer']), 1.38, 2) and near(max(L['without']['longer']), 1.46, 2))
say('the best were 0.1 and 0.03 with credit, 0.03 and 0.03 without', L['with']['best'] == [.1, .03] and L['without']['best'] == [.03, .03])
one = [load(f'tune-rivals{w}')['one policy'] for w in ('', '-wider')]
say('still changed, by 0.03', near(one[1]['best'][1] - one[0]['best'][1], .03, 2), one[1]['best'][1] - one[0]['best'][1])
rv = [load(f'tune-rivals{w}') for w in ('', '-wider')]
at_step = lambda k, step: max(m for (a, _), m in rv[0][k]['search'] + rv[1][k]['search'] if a == step)
moved = {k: max(at_step(k, a) for a in (1e4, 1e5)) - at_step(k, 3000.) for k in rv[0] if k != 'processor_seconds'}
say('only “one policy for all” still changed', all((abs(v) < .001) == (k != 'one policy') for k, v in moved.items()), {k: round(v, 4) for k, v in moved.items() if abs(v) >= .0005})
say('which catches 0.66', near(L['one']['first'], .66, 2))
n = LONG['near']
say('After 24 mornings the learner from nothing has caught up', near(n['maml']['mean'][8], n['nothing']['mean'][8], 2) and n['maml']['mean'][7] > n['nothing']['mean'][7])
say('as good as nothing: 0.00 fish on average, however many of the 36 mornings', max(LONG['far']['maml']['mean']) < .001, max(LONG['far']['maml']['mean']))
say('stays ahead of the learner from nothing for all 36 mornings', all(a > b for a, b in zip(n['mamlSmall']['mean'], n['nothing']['mean'])))
LG, LM = load('long'), load('long-more')
lead = np.array(LG['near: nothing'])[:, -1] - np.array(LG['near: maml'])[:, -1]
m, hw = common.interval(lead)
say('a lead of 0.041, with an interval from 0.005 to 0.077', near(m, .041, 3) and near(m - hw, .005, 3) and near(m + hw, .077, 3), (m, m - hw, m + hw))
cr = LONG['crossing']
say('In 15 of the 20 pairs of runs the learner from nothing passes within the 36 mornings, after 14.6 to 33.6 of them', cr['runs'] == 15 and near(cr['low'], 14.6, 1) and near(cr['high'], 33.6, 1))
say('size 100 with base 1. “Small” steps: size 10 with base 0.1', LONG['chosen'] == {'maml': [100., 1.], 'nothing': [10., .1]})
ev = np.array(LM['near: even']).mean(0)
built('2.00 on near lakes from the twelfth morning on', all(near(v, 2, 2) for v in ev[4:]) and not near(ev[3], 2, 2), ev[3:6])
learners = {k: v['mean'] for k, v in n.items() if k != 'list'}
say('the best learner row of the table', all(ev[i] >= max(v[i] for v in learners.values()) - 1e-9 for i in (4, 12)))
fe = np.array(LM['far: even'])[:, -1]
built('that row ends at 0.80, with runs from 0.175 to 1.880', near(fe.mean(), .80, 2) and near(fe.min(), .175, 3) and near(fe.max(), 1.880, 3), (fe.mean(), fe.min(), fe.max()))
sr = LG['search']
say('the largest step and the largest base of that list (100 and 1). The scores along the list are nearly flat, 1.48 to 1.56', LG['chosen']['maml'] == [max(g[0] for g in sr['grid']), max(g[1] for g in sr['grid'])] == [100., 1.] and len(sr['maml']) == 25 and near(min(sr['maml']), 1.48, 2) and near(max(sr['maml']), 1.56, 2), (min(sr['maml']), max(sr['maml'])))
mx = np.array(LG['far: mix, small steps']).mean(0)[-1]
built('It reached 0.23, so the test was not passed', near(mx, .23, 2) and mx < 1., mx)
say('it had to come above 1.0 fish on far lakes after 36 mornings', 'above 1.0 while' in (ROOT / 'docs/teaching/skill-conformance-review/meta-reinforcement-learning/research.md').read_text(encoding='utf-8'))
say('perfect from the fifth morning on', plans.list_after(4) == 2 and plans.list_after(3) < 2)
say('from the sixth on it is perfect', plans.list_after(5, True) == 2 and plans.list_after(4, True) == 0)
say('at the reed bed {reeds.with.near} of 40 runs with that credit, none without', Q['with']['near'] == 36)
built('at the reed bed 36 of 40 runs with that credit, none without')
built('none of 40 runs found the reeds, against 36 of 40')
say('A plain start written by hand, with three tuned numbers, did as well', len(L['written']['best']) == 2 and 'shares^' in L['written']['source'])
say('0.36; after 36 mornings 1.68 near, 1.71 far', near(n['nothing']['mean'][-1], 1.68, 2) and near(LONG['far']['nothing']['mean'][-1], 1.71, 2))
say('216,000', 60 * 3 * 1200 == 216000)

print()
for file in re.findall(r'<Output file="([^"]+)">\{`(.*?)`\}</Output>', page, re.S):
    same = (CODE / (file[0][:-3] + '.stdout.txt')).read_text(encoding='utf-8').strip('\n') == file[1].strip('\n')
    bad += not same
    print('ok  ' if same else 'FAIL', 'output on the page equals the shipped output:', file[0])
print(subprocess.run([sys.executable, '-B', str(Path(__file__).with_name('make_page_data.py')), '--check'], capture_output=True, text=True).stdout.strip())
print(f'{bad} FAILED' if bad else 'all claims hold')
sys.exit(bool(bad))
