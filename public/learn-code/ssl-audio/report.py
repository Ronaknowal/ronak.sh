"""All tables of the lesson from the raw scores in runs/. NumPy only, no card, one second.   python report.py"""
import json, os, sys
import numpy as np
from ssl_eval import interval

RUNS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'runs')
MINUTES = {25: 1, 100: 4, 400: 16}
lines = lambda name: [json.loads(q) for q in open(os.path.join(RUNS, name), encoding='utf8')] if os.path.exists(os.path.join(RUNS, name)) else []
CONTROL = (121, 122, 123)


def scores(kind, arm, n, exam='t', worlds=None, **where):
    """One error per world, in the order of the worlds."""
    got = {q['world']: q['error'] for q in lines('scores.jsonl') if q['kind'] == kind and q['arm'] == arm and q['n'] == n and q['exam'] == exam and all(q[k] == v for k, v in where.items())}
    return np.array([got[w] for w in sorted(got) if (w in worlds if worlds else w not in CONTROL)])


def gap(a, b): m, lo, hi = interval(a - b); return f'{m:+.3f} ({lo:+.3f} to {hi:+.3f})'
def row(v): return f'{v.mean():.3f}   ' + ' '.join(f'{q:.3f}' for q in v)


def lost():
    q = {k['world']: k['right'] for k in lines('lost.jsonl') if k['exam'] == 't'}
    return {arm: np.array([q[w][arm] for w in sorted(q)]) for arm in next(iter(q.values()))}


def settings():
    """Mean error of the two settings worlds (tray V) for every setting that was tried."""
    out = {}
    for q in lines('scores.jsonl'):
        if q['exam'] == 'v':
            key = (q['kind'], q['arm'], q['n'], *((q['rate'], q['steps'], tuple(q['listened'] or ())) if q['kind'] == 'tuned' else (q['decay'], q['steps'])))
            out.setdefault(key, {})[q['world']] = q['error']
    return out


def page():
    """What the drawings and labs of the lesson show."""
    r = lambda v: [round(float(q), 4) for q in v]; l = lost()
    return dict(finals={a: {MINUTES[n]: r(scores('tuned', a, n)) for n in MINUTES} for a in ('L', 'H', 'P1', 'HP')},
                lengths=dict(lost={a: r(l[a]) for a in ('P1', 'P8')}, written={a: r(scores('tuned', a, 100)) for a in ('P1', 'P8')}))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if 'settings' in sys.argv:
        for k, v in sorted(settings().items(), key=str): print(*k, '|', ' '.join(f'{v[w]:.3f}' for w in sorted(v)), f'| mean {np.mean(list(v.values())):.3f}', f'worlds {sorted(v)}')
        sys.exit()
    name = {'L': 'written minutes only', 'H': 'hand rule', 'P1': 'listener', 'HP': 'hand rule + listener', 'P8': 'listener, stretches of 8'}
    print('Edits per sound, exam speakers. Mean, then every world.')
    for n, m in MINUTES.items():
        print(f'\n{m} written minute{"s" * (m > 1)}')
        for a in name:
            v = scores('tuned', a, n)
            if len(v): print(f'  {name[a]:26}{row(v)}')
        for a in ('spectra', 'hand rule', 'names', 'names hand', 'untrained', 'P1', 'HP'):
            v = scores('reader', a, n)
            if len(v): print(f'  straight reader: {a:12}{row(v)}')
    print('\nDifferences between two ways in the same worlds, mean and 95% t interval (below 0: the first makes fewer edits)')
    t = lambda a, n: scores('tuned', a, n)
    for a, b in (('P1', 'L'), ('H', 'L'), ('P1', 'H'), ('HP', 'P1'), ('HP', 'H')):
        for n, m in MINUTES.items(): print(f'  {name[a]} - {name[b]}, {m} min: {gap(t(a, n), t(b, n))}')
    print(f'  listener at 4 min - written minutes only at 16: {gap(t("P1", 100), t("L", 400))}')
    print(f'  listener at 4 min - hand rule at 16: {gap(t("P1", 100), t("H", 400))}')
    print(f'  hand rule + listener at 4 min - hand rule at 16: {gap(t("HP", 100), t("H", 400))}')
    print(f'  stretches of 8 - single frames, 4 min: {gap(t("P8", 100), t("P1", 100))}')
    l = lost(); print('\nA lost sound named rightly')
    for a, v in l.items(): print(f'  {a:18}{row(v)}')
    print(f'  stretches of 8 - single frames: {gap(l["P8"], l["P1"])}')
    print('\nControl worlds: speakers without own deviations, 4 written minutes')
    for a in ('L', 'H', 'P1', 'HP'):
        v = scores('tuned', a, 100, worlds=CONTROL)
        if len(v): print(f'  {name[a]:26}{row(v)}')
