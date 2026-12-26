"""Reads the final runs (runs/a_*.json, runs/b_*.json), prints every table of the page and judges the
success lines that were fixed before the final seeds were opened.

python judge.py                 prints the tables and the lines
python judge.py --json FILE     also writes every printed number to FILE (the page reads that file)
"""
import glob, json, math, sys
import numpy as np
from scipy.stats import norm, t as student_t
from world import exact, TESTED, METHODS_B

A_SEEDS = list(range(1400, 1410))
B_SEEDS = list(range(1410, 1414))
BUDGETS = (160, 640)
D = "d'"  # the arm's name, kept in one place for use inside f-strings


def wilson(k, n, z=1.959964):
    p = k / n
    centre = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return centre - half, centre + half


def load_a():
    runs = {}
    for s in A_SEEDS:
        try:
            with open(f'runs/a_{s}.json', encoding='utf-8') as fh:
                runs[s] = json.load(fh)
        except FileNotFoundError:
            pass
    return runs


def summarise_a(runs):
    cells = {}
    for s, run in runs.items():
        for c in run['cells']:
            key = (c['sig'], c['p_lapse'], c['spoons'], c['condition'])
            cell = cells.setdefault(key, {'n': 0, 'k': {a: 0 for a in TESTED}, 'per_seed': {a: [] for a in TESTED}, 'slopes': []})
            cell['n'] += run['pairs']
            cell['slopes'].append(c['median_fitted_slope_week1'])
            for a in TESTED:
                cell['k'][a] += c['claims'][a]
                cell['per_seed'][a].append(c['claims'][a] / run['pairs'])
    out = []
    for (sig, lapse, spoons, cond), cell in sorted(cells.items()):
        row = {'sig': sig, 'p_lapse': lapse, 'spoons': spoons, 'condition': cond, 'pairs': cell['n'],
               'fitted_slope': float(np.median(cell['slopes'])), 'arms': {}}
        for a in TESTED:
            k, n = cell['k'][a], cell['n']
            lo, hi = wilson(k, n)
            row['arms'][a] = {'share': k / n, 'low': lo, 'high': hi,
                              'seed_min': min(cell['per_seed'][a]), 'seed_max': max(cell['per_seed'][a])}
        out.append(row)
    extreme = {}
    for run in runs.values():
        for e in run['extreme']:
            key = (e['dprime'], e['c'])
            extreme.setdefault(key, []).append(e)
    ext = [{'dprime': d, 'c': c, **{f: float(np.mean([e[f] for e in es])) for f in
            ('extreme_share', 'loglinear_mean', 'half_n_mean', 'dropped_mean', 'kept_share')}}
           for (d, c), es in sorted(extreme.items())]
    return out, ext


def cell(rows, sig, lapse, spoons, cond):
    return next(r for r in rows if r['sig'] == sig and r['p_lapse'] == lapse and r['spoons'] == spoons and r['condition'].startswith(cond))


def load_b():
    blocks, missing = {}, []
    for s in B_SEEDS:
        for b in BUDGETS:
            try:
                with open(f'runs/b_{s}_{b}.json', encoding='utf-8') as fh:
                    blocks[(s, b)] = json.load(fh)
            except FileNotFoundError:
                missing.append(f'seed {s}, {b} spoons')
    return blocks, missing


def summarise_b(blocks):
    out = []
    for b in BUDGETS:
        for m in METHODS_B:
            per_seed = []
            pooled = {'base': [], 'readier': [], 'lapses': []}
            tgt = None
            for (s, bb), blk in sorted(blocks.items()):
                if bb != b:
                    continue
                e = {k: np.array(v, float) for k, v in blk['methods'][m]['estimates'].items()}
                tgt = blk['methods'][m]['target_base']
                base = np.nanmean(e['base'])
                per_seed.append({'seed': s, 'base': base, 'leak': 100 * (np.nanmean(e['readier']) / base - 1),
                                 'lapse': 100 * (np.nanmean(e['lapses']) / base - 1)})
                for k in pooled:
                    pooled[k].extend(e[k][~np.isnan(e[k])].tolist())
            if not per_seed:
                continue
            base = np.array(pooled['base'])
            mean = float(base.mean())
            out.append({'spoons': b, 'method': m, 'repeats_per_seed': len(blk['methods'][m]['estimates']['base']),
                        'seeds': len(per_seed), 'mean': mean,
                        'halfwidth_pct': float(100 * (np.percentile(base, 84) - np.percentile(base, 16)) / 2 / mean),
                        'target': tgt, 'bias_pct': None if tgt is None else float(100 * (mean / tgt - 1)),
                        'leak_pct': float(100 * (np.mean(pooled['readier']) / mean - 1)),
                        'lapse_pct': float(100 * (np.mean(pooled['lapses']) / mean - 1)),
                        'per_seed': per_seed})
    return out


def brow(rows, spoons, method):
    return next(r for r in rows if r['spoons'] == spoons and r['method'] == method)


def t_interval(values):
    v = np.array(values, float)
    half = student_t.ppf(0.975, len(v) - 1) * v.std(ddof=1) / math.sqrt(len(v))
    return float(v.mean()), float(v.mean() - half), float(v.mean() + half)


def judge(a_rows, b_rows, missing):
    lines = []
    def line(id_, ok, text, numbers):
        lines.append({'id': id_, 'pass': bool(ok), 'text': text, 'numbers': numbers})
    sh = lambda c, arm: c['arms'][arm]['share']
    c1, c3 = cell(a_rows, 1.0, 0.0, 400, 'C1'), cell(a_rows, 1.0, 0.0, 400, 'C3')
    c2, c4u = cell(a_rows, 1.0, 0.0, 400, 'C2'), cell(a_rows, 1.25, 0.0, 400, 'C4')
    line('A1', sh(c1, 'yes share') > 0.90 and sh(c1, "d'") <= 0.07 and sh(c1, 'two spoons, same spoons') <= 0.07 and sh(c1, 'counted rating area') <= 0.08,
         'willingness only: yes share above .90; d\' and two spoons at most .07; counted rating area at most .08',
         f"yes share {sh(c1, 'yes share'):.4f}, d' {sh(c1, D):.4f}, two spoons {sh(c1, 'two spoons, same spoons'):.4f}, counted area {sh(c1, 'counted rating area'):.4f}")
    line('A2', sh(c3, 'yes share') < 0.05 and min(sh(c3, "d'"), sh(c3, 'counted rating area'), sh(c3, 'two spoons, same spoons')) >= 0.70,
         'sense up and more cautious: yes share below .05; d\', counted rating area and two spoons at least .70',
         f"yes share {sh(c3, 'yes share'):.4f}, d' {sh(c3, D):.4f}, counted area {sh(c3, 'counted rating area'):.4f}, two spoons {sh(c3, 'two spoons, same spoons'):.4f}")
    line('A3', min(sh(c1, 'percent correct'), sh(c1, 'hits minus false alarms')) > 0.10 and max(sh(c3, 'percent correct'), sh(c3, 'hits minus false alarms')) < 0.40,
         'percent correct and hits minus false alarms: above .10 when only willingness moves, below .40 when sense rose and she grew cautious',
         f"willingness only {sh(c1, 'percent correct'):.4f} and {sh(c1, 'hits minus false alarms'):.4f}; sense up, cautious {sh(c3, 'percent correct'):.4f} and {sh(c3, 'hits minus false alarms'):.4f}")
    line('A4', sh(c4u, "d'") >= 0.09 and sh(c4u, 'two spoons, same spoons') <= 0.07,
         'unequal spreads, more cautious only: d\' at least .09 while two spoons at most .07',
         f"d' {sh(c4u, D):.4f}, two spoons {sh(c4u, 'two spoons, same spoons'):.4f}")
    ra, rd, rt = c2['arms']['counted rating area'], c2['arms']["d'"], c2['arms']['two spoons, same spoons']
    line('A5', ra['low'] > rd['high'] and ra['low'] > rt['high'],
         'sense only, equal spoons: counted rating area above d\' and above two spoons, intervals apart',
         f"counted area {ra['share']:.4f} [{ra['low']:.4f}, {ra['high']:.4f}], d' {rd['share']:.4f} [{rd['low']:.4f}, {rd['high']:.4f}], two spoons {rt['share']:.4f} [{rt['low']:.4f}, {rt['high']:.4f}]")
    c0s = [r for r in a_rows if r['condition'].startswith('C0')]
    worst = [(r['arms'][a]['share'], a, r['sig'], r['p_lapse'], r['spoons']) for r in c0s for a in TESTED]
    bad = [w for w in worst if not 0.03 <= w[0] <= 0.07]
    line('A6', not bad, 'control: every arm in C0 between .03 and .07 in every world',
         f"range {min(w[0] for w in worst):.4f} to {max(w[0] for w in worst):.4f}" + (f"; outside: {', '.join(f'{a} {v:.4f} (spread {s}, lapse {l}, {sp} spoons)' for v, a, s, l, sp in bad)}" if bad else ''))
    line('A7', sh(c1, 'fitted rating area') <= 0.07, 'added before the final runs, after the design was checked: fitted rating area at most .07 when only willingness moves',
         f"fitted area {sh(c1, 'fitted rating area'):.4f}")
    line('A8', 0.10 < sh(c1, 'guess-corrected yes share') < sh(c1, 'yes share'),
         'added after the pilot: guess-corrected yes share above .10 and below the yes share when only willingness moves',
         f"guess-corrected {sh(c1, 'guess-corrected yes share'):.4f}, yes share {sh(c1, 'yes share'):.4f}")
    if b_rows:
        y = brow(b_rows, 640, '1-up-1-down (yes/no)'), brow(b_rows, 160, '1-up-1-down (yes/no)')
        two = [r for r in b_rows if 'two spoons' in r['method']]
        line('B1', all(-40 <= r['leak_pct'] <= -33 for r in y) and all(abs(r['leak_pct']) <= 3 for r in two),
             'yes/no 1-up-1-down leak between −33 % and −40 %; every two-spoon method within ±3 %',
             f"yes/no {y[1]['leak_pct']:.2f} % (160), {y[0]['leak_pct']:.2f} % (640); two spoons from {min(r['leak_pct'] for r in two):.2f} to {max(r['leak_pct'] for r in two):.2f} %")
        g = [brow(b_rows, b, 'levels, guess-corrected fit (yes/no)') for b in BUDGETS]
        line('B2', all(-25 <= r['leak_pct'] <= -10 for r in g), 'guess-corrected yes/no fit: leak between −10 % and −25 %',
             f"{g[0]['leak_pct']:.2f} % (160), {g[1]['leak_pct']:.2f} % (640)")
        lim = [brow(b_rows, b, 'limits, rising (yes/no)') for b in BUDGETS]
        ratio = [lim[i]['mean'] / brow(b_rows, b, '1-up-1-down (yes/no)')['mean'] for i, b in enumerate(BUDGETS)]
        line('B3', all(r <= 0.70 for r in ratio), 'method of limits ends at least 30 % below the yes/no 50 % level',
             f"limits ÷ 1-up-1-down = {ratio[0]:.3f} (160), {ratio[1]:.3f} (640)")
        nl = brow(b_rows, 640, 'levels, fit without lapse (two spoons)')['per_seed']
        fl = brow(b_rows, 640, 'levels, fit with free lapse (two spoons)')['per_seed']
        diffs = [a['lapse'] - b['lapse'] for a, b in zip(nl, fl)]
        m, lo, hi = t_interval(diffs)
        line('B4', lo > 0, 'lapse shift of the fit without lapse larger than of the fit with a free lapse at 640 spoons, 95 % t interval over four seeds above 0',
             f"difference {m:.2f} points, interval [{lo:.2f}, {hi:.2f}]")
        h160 = brow(b_rows, 160, 'levels, fit with free lapse (two spoons)')['halfwidth_pct']
        h640 = brow(b_rows, 640, 'levels, fit with free lapse (two spoons)')['halfwidth_pct']
        line('B5', h640 <= 0.6 * h160, 'fit with a free lapse: half-width at 640 spoons at most 0.6 × at 160',
             f"{h160:.2f} % (160), {h640:.2f} % (640), ratio {h640 / h160:.3f}")
        b4 = {'mean': m, 'low': lo, 'high': hi, 'diffs': diffs}
    else:
        b4 = None
    return lines, b4


def exact_table():
    rows = []
    for sig in (1.0, 1.25):
        for name, mean, line in [('baseline', 1.0, 1.0), ('willingness only', 1.0, 0.5), ('sense only', 1.5, 1.0),
                                 ('sense up, more cautious', 1.5, 1.6), ('more cautious only', 1.0, 1.5)]:
            e = {k: float(v) for k, v in exact(mean, line, sig).items()}
            rows.append({'sig': sig, 'condition': name, 'mean': mean, 'line': line, **e})
    return rows


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    a_runs = load_a()
    a_rows, ext = summarise_a(a_runs)
    blocks, missing = load_b()
    b_rows = summarise_b(blocks)
    print(f'Experiment A: {len(a_runs)} of {len(A_SEEDS)} seeds; Experiment B: {len(blocks)} of {len(B_SEEDS) * len(BUDGETS)} blocks'
          + (f'; missing: {", ".join(missing)}' if missing else ''))
    print('\nExact values (no sampling)')
    ex = exact_table()
    for r in ex:
        print(f"  spread {r['sig']:.2f}  {r['condition']:24s} p_hit {r['p_hit']:.3f}  p_fa {r['p_fa']:.3f}  percent correct {r['percent correct']:.3f}  "
              f"hits-fa {r['hits minus false alarms']:.3f}  guess-corrected {r['guess-corrected yes share']:.3f}  d' {r[D]:.3f}  c {round(r['c'], 6) + 0.0:+.3f}  area {r['area']:.3f}")
    short = {'yes share': 'yes', 'percent correct': 'pc', 'hits minus false alarms': 'h-f', 'guess-corrected yes share': 'g-corr',
             "d'": "d'", 'counted rating area': 'area', 'fitted rating area': 'fitted', 'two spoons, same spoons': '2sp=spoons',
             'two spoons, same answers': '2sp=answers'}
    for sig in (1.0, 1.25):
        for lapse in (0.0, 0.04):
            for spoons in (100, 400):
                print(f'\nShare of pairs that claim "sense improved": spread {sig}, lapse {lapse}, {spoons} spoons a session')
                print('  ' + 'condition'.ljust(28) + ''.join(short[a].rjust(12) for a in TESTED) + '   slope')
                for r in a_rows:
                    if r['sig'] == sig and r['p_lapse'] == lapse and r['spoons'] == spoons:
                        print('  ' + r['condition'].ljust(28) + ''.join(f"{r['arms'][a]['share']:12.4f}" for a in TESTED) + f"   {r['fitted_slope']:.2f}")
    print('\nExtreme counts, 50 salted + 50 blank spoons (mean estimate of d\')')
    for e in ext:
        print(f"  d' {e['dprime']:.0f}, c {e['c']:+.1f}: a share of 0 or 1 in {100 * e['extreme_share']:.1f} % of sessions; "
              f"log-linear {e['loglinear_mean']:.3f}, 1/(2n) {e['half_n_mean']:.3f}, dropping those sessions {e['dropped_mean']:.3f} (keeps {100 * e['kept_share']:.1f} %)")
    print('\nThresholds (g/L): mean, half-width of the central 68 %, bias against its own target, leak (line 1.0 -> 0.5), lapse shift (0 -> 0.05)')
    for r in b_rows:
        tg = f"{r['target']:.3f}" if r['target'] else ' none'
        bias = f"{r['bias_pct']:+6.1f} %" if r['bias_pct'] is not None else '     —'
        print(f"  {r['spoons']:3d} spoons  {r['method']:42s} {r['mean']:.3f}  {r['halfwidth_pct']:5.1f} %  target {tg}  bias {bias}  leak {r['leak_pct']:+6.1f} %  lapse {r['lapse_pct']:+5.1f} %")
    lines, b4 = judge(a_rows, b_rows, missing)
    print('\nSuccess lines')
    for l in lines:
        print(f"{l['id']:4s}{'YES' if l['pass'] else 'FAILED'}  {l['text']}\n      {l['numbers']}")
    print(f"\n{sum(l['pass'] for l in lines)} of {len(lines)} lines hold")
    if '--json' in sys.argv:
        with open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8') as fh:
            json.dump({'a': a_rows, 'exact': ex, 'extreme': ext, 'b': b_rows, 'lines': lines, 'b4': b4, 'missing': missing,
                       'a_seeds': len(a_runs), 'b_blocks': len(blocks),
                       'a_seconds': sum(r['process_seconds'] for r in a_runs.values()),
                       'b_seconds': sum(b['process_seconds'] for b in blocks.values())}, fh, indent=1)
