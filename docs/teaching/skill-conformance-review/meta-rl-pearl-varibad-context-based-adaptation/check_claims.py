"""Every number of ours on the page against the programs' results. python -B check_claims.py (from anywhere; writes nothing)"""
import json
import sys
from fractions import Fraction as F
from pathlib import Path

sys.dont_write_bytecode = True
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[4]
CODE = ROOT / 'public/learn-code/belief-rl'
sys.path.insert(0, str(CODE))
import target  # noqa: E402
import wrong_belief as wb  # noqa: E402
from plans import EVEN, PAST, cross_out, week  # noqa: E402

page = (ROOT / 'src/learn/data/topics/belief-rl.jsx').read_text(encoding='utf-8')
figures = (ROOT / 'src/learn/components/lesson-labs/belief-rl-reading-flow/BrlFigures.jsx').read_text(encoding='utf-8')
shown = json.loads((ROOT / 'src/learn/data/belief-rl-results.js').read_text(encoding='utf-8').split('export default ')[1].rstrip().rstrip(';'))
read = lambda n: (CODE / n).read_text(encoding='utf-8')
R = json.loads(read('results.json'))
bad = checked = 0


def say(snippet, good, value='', text=page):
    """The snippet must stand on the page, and the results must bear it out."""
    global bad, checked
    checked += 1
    there = snippet in text
    if not (there and good):
        bad += 1
    print('ok  ' if there and good else 'FAIL', snippet[:100], '' if there else '(not on the page)', value)


near = lambda a, b, d: abs(float(a) - b) <= .5 * 10 ** -d + 1e-9
w = {r: week(r) for r in ('known', 'best', 'list', 'dropped', 'always', 'likeliest', 'held', 'round', 'map')}
say('gives you 22.24 minutes with tea, on average, going through the doors in a good order gives 28, and reading the map first gives 29', near(w['held'], 22.24, 2) and w['list'] == 28 and w['best'] == w['map'] == 29)
say('(0.4^2+0.3^2+0.2^2+0.1^2)\\\\cdot 6 = 1.8', week('held', 1) == F(9, 5))
say("the same round of doors in every break', '20.00'", w['round'] == 20)
say('nearly six more than the held guess', 5.5 < w['list'] - w['held'] < 6)
say('Even a visitor who forgets everything overnight and reads the map again every break does better', w['always'] > w['held'])
say('and 22.24 becomes 27.41', near(w['dropped'], 27.41, 2))
say('Most of them are lost by holding on.', (w['dropped'] - w['held']) / (w['best'] - w['held']) > .5)
lost = lambda r, m: week('known', 5, m) - week(r, 5, m)
say('lose nearly the same at every length from 8 minutes on', all(abs(lost(r, 8) - lost(r, m)) < .01 for r in ('dropped', 'list', 'best') for m in (10, 12)), [float(lost(r, m)) for r in ('dropped', 'list', 'best') for m in (8, 10, 12)])
say('and no plan does better', len({week(r, 5, 3, EVEN) for r in ('held', 'dropped', 'list')}) == 1 and week('list', 5, 3, EVEN) == F(7, 2))
say('three minutes', week('held', 5, 3) < week('list', 5, 3) == 4)
say('chances 0.4, 0.3, 0.2 and 0.1, on average 4', week('list', 1) == 4 and week('map', 1) == 5)
say("0.4 · 6 + 0.6 · 2.67', '4'", near(F(3, 6) * 4 + F(2, 6) * 2, 2.67, 2), text=figures)
say('With two, both ways get 28', week('map', extra=2) == week('list') == 28 and week('map', extra=3) < 28)
say('the search costs only two minutes on average', sum(p * 2 * i for i, p in enumerate(PAST)) == 2)
say('0 against 0.25', week('map', 1, 3, EVEN) == 0 and week('list', 1, 3, EVEN) == F(1, 4))
say('1 against 0.75', week('map', 2, 3, EVEN) == 1 and week('list', 2, 3, EVEN) == F(3, 4))
say('fifteen sets of empty doors', 2 ** 4 - 1 == 15)
b = cross_out(PAST, 0)
say("['divided by 0.6'", [round(float(v), 2) for v in b] == [0, .5, .33, .17], text=figures)

out = read('foretell.stdout.txt').splitlines()
for line in out[:3]:
    say(line, True)
B = R['beliefs']
say('In every one of them the largest error over all fifteen possible records was below 0.05', len(B['all moments']['worst']) == 20 and max(B['all moments']['worst']) < .05, max(B['all moments']['worst']))
t = target.lowest(target.np.array([1, .6, .3, .1]), target.SHARE / target.np.array([1, .6, .3, .1]))
say('this score is lowest at 0.28, 0.29, 0.27, 0.16', [round(float(v), 2) for v in t] == [.28, .29, .27, .16], t)
s = [v[0] for v in B['late moments only']['start']]
say('In all 20 runs door 1 gets too little, between 0.30 and 0.36', len(s) == 20 and near(min(s), .30, 2) and near(max(s), .36, 2), (min(s), max(s)))
m = [sum(v[d] for v in B['late moments only']['start']) for d in range(4)]
say('the mean order of the doors is still right', m == sorted(m, reverse=True))
say('In 20 trainings on weeks played by the list', all(len(B[k]['start']) == 20 for k in B))
T = R['table']
say('one run of the 60 ended just below it', sum(T[f'{a} 0.3']['best'] for a in ('recurrent', 'foretell', 'exact')) == 59 and T['recurrent 0.3']['min'] == 16.8)
say('The learner without memory ends at 15', T['forgets 0.3']['min'] == T['forgets 0.3']['max'] == 15 == week('always', 3))
say('the best plan gets 17 of 18 minutes and the list 16', week('best', 3) == 17 and week('list', 3) == 16 and week('known', 3) == 18)
say('7 of the 20 runs that were <em>given</em> the exact belief still did not find', T['exact 0.03']['best'] == 13)
say('Six of them stopped at the list', T['exact 0.03']['list'] == 6)
say('6,400', 64 * 100 == 6400)
say('the learner without memory got 16.9 minutes on average in five runs with a strong push', 'none 0.03 0.3 mean 16.90' in read('pilots.txt').split('second version')[0])
for a in ('4 3 2 1 of 10', '7 1 1 1 of 10'):
    for stuck, text in ((F(1, 5), '1 break of 5'), (F(2, 5), '2 breaks of 5')):
        x, y = (wb.mean(wb.SHARES[a], stuck, k) for k in (stuck, F(0)))
        say(f"['{', '.join(a.split()[:4])} of 10', '{text}', '{float(x):.3f}', '{float(y):.3f}']", True)
say('The honest belief afterwards is 0.12, 0.44, 0.29, 0.15', [round(float(v), 2) for v in wb.after_shut(PAST, 0, F(1, 5))] == [.12, .44, .29, .15])
say('below 1 in 11', F(1, 10) * (1 - F(1, 11)) == F(1, 11))
k = F(1, 20)
share = tuple(p * (1 - k) for p in PAST) + (k,)
say('on the fifth day', wb.breaks_with_tea(share, 4, F(0), F(0)) == 1 and wb.breaks_with_tea(share, 4, F(0), F(0), 4) == 0)
say('never gets any tea, in five breaks or in fifty', wb.breaks_with_tea(PAST + (F(0),), 4, F(0), F(0), 50) == 0)
say("past plans in turn, one an episode', '24'", w['likeliest'] == 24)
say("'25 (map in every break), 20 (same round)'", w['always'] == 25)
checked += 1
same = shown['table'] == T and all(abs(shown['start'][k][d] - sum(v[d] for v in B[k]['start']) / 20) < 1e-12 for k in B for d in range(4))
bad += not same
print('ok  ' if same else 'FAIL', 'the results file of the page equals results.json')
for n in ('recurrent', 'foretell', 'exact', 'forgets'):
    for push in ('0.3', '0.03'):
        run = json.loads(read(f'runs-{n}-{push}-seed100.json'))
        checked += 1
        good = run == R['learners'][f'{n} {push}'] and sum(v > 16.999 for v in run['minutes']) == T[f'{n} {push}']['best']
        bad += not good
        print('ok  ' if good else 'FAIL', f'{n} {push}: raw runs and table agree')
print(f'{checked} checked,', f'{bad} FAILED' if bad else 'all right')
sys.exit(bool(bad))
