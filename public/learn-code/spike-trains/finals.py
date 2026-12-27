"""Choosing the width of a rate estimate: the experiment of section 6.

python finals.py world 1801     one world (writes runs/world_1801.npz); 1 and 2 are settings worlds
python finals.py aggregate      tunes the hand widths on worlds 1-2, scores worlds 1801-1810,
                                judges the lines, writes finals.json and prints finals.txt

Every number is a simulation of ours. Ratios are error / error at the oracle width (a limit:
it reads the true rate). The settings worlds are never scored.
"""
import json, os, sys, time
import numpy as np
from world import *

NS = [5, 20, 80]
SIGMAS = np.array([2, 3, 5, 7, 10, 15, 20, 30, 40, 60, 80, 120, 160, 250, 400]) / 1000
WIDTHS = np.array([w for w in range(5, 1201) if 1200 % w == 0]) / 1000
REPS = 40
FINAL_WORLDS = list(range(1801, 1811))
SETTINGS_WORLDS = [1, 2]
HAND = {'k': 0.020, 'b': 0.050}            # the fixed hand widths (s), round numbers
HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.environ.get('RUNS_DIR', 'runs')       # 12 files of raw scores, about 25 MB in all


def run_world(world):
    t0 = time.process_time()
    R = rate_shape(np.random.default_rng(1000 + world))
    K = np.zeros((len(KINDS), len(NS), REPS, len(SIGMAS), 3))
    B = np.zeros((len(KINDS), len(NS), REPS, len(WIDTHS), 3))
    for a, kind in enumerate(KINDS):
        for b, n in enumerate(NS):
            for rep in range(REPS):
                rng = np.random.default_rng([world, a, n, rep])
                C = counts_1ms([sample_trial(rng, R, kind) for _ in range(n)])
                K[a, b, rep] = kernel_scores(C, R, SIGMAS)
                B[a, b, rep] = bin_scores(C, R, WIDTHS)
    os.makedirs(RUNS, exist_ok=True)
    np.savez_compressed(os.path.join(RUNS, f'world_{world}.npz'), K=K, B=B, R=R,
                        intR2=np.sum(R[WIN] ** 2) * DT, cpu=time.process_time() - t0)
    print(f'world {world}: {time.process_time() - t0:.1f} processor seconds')


def load(world):
    return np.load(os.path.join(RUNS, f'world_{world}.npz'))


def picks(S, grid):
    """S: (..., widths, 3). Index of the width each rule picks, and the oracle's."""
    return {'P': S[..., 1].argmin(-1), 'X': S[..., 2].argmin(-1), 'O': S[..., 0].argmin(-1)}


def ratio_at(S, idx):
    err = S[..., 0]
    return np.take_along_axis(err, idx[..., None], -1)[..., 0] / err.min(-1)


def scaled_index(grid, c, e, n):
    return int(np.argmin(np.abs(np.log(grid) - np.log(c * (n / 20) ** (-e)))))


def tune(fam):
    """Tuned hand width (one width for everything) and scaled hand width c * (N/20)^-e,
    both chosen to minimise the mean ratio over the settings worlds, all kinds and trial counts."""
    grid = SIGMAS if fam == 'k' else WIDTHS
    S = np.stack([load(w)['K' if fam == 'k' else 'B'] for w in SETTINGS_WORLDS])   # worlds, kinds, ns, reps, widths, 3
    rat = S[..., 0] / S[..., 0].min(-1, keepdims=True)                              # ratio at every width
    tuned = int(np.argmin(rat.mean((0, 1, 2, 3))))
    best, best_ce = np.inf, None
    for c in grid:
        for e in np.round(np.arange(0, 0.81, 0.05), 2):
            idx = [scaled_index(grid, c, e, n) for n in NS]
            m = np.mean([rat[:, :, b, :, idx[b]].mean() for b in range(len(NS))])
            if m < best - 1e-12:
                best, best_ce = m, (float(c), float(e))
    edges = {}
    for name, idx in picks(S, grid).items():
        med = np.median(grid[idx], axis=(0, 3))                                    # kinds x ns
        edges[name] = med.tolist()
    return grid[tuned], best_ce, edges


def summarise(fam, tuned, ce):
    grid = SIGMAS if fam == 'k' else WIDTHS
    key = 'K' if fam == 'k' else 'B'
    S = np.stack([load(w)[key] for w in FINAL_WORLDS])                               # 10, kinds, ns, reps, widths, 3
    pk = picks(S, grid)
    hand_i = int(np.argmin(np.abs(grid - HAND[fam])))
    tuned_i = int(np.argmin(np.abs(grid - tuned)))
    arms = {
        'poisson_cost': ratio_at(S, pk['P']),
        'cross_trial': ratio_at(S, pk['X']),
        'hand_fixed': S[..., hand_i, 0] / S[..., 0].min(-1),
        'hand_tuned': S[..., tuned_i, 0] / S[..., 0].min(-1),
        'flat': S[..., -1, 0] / S[..., 0].min(-1) if fam == 'b' else None,
    }
    scaled = np.zeros(S.shape[:4])
    for b, n in enumerate(NS):
        i = scaled_index(grid, ce[0], ce[1], n)
        scaled[:, :, b] = S[:, :, b, :, i, 0] / S[:, :, b, :, :, 0].min(-1)
    arms['hand_scaled'] = scaled
    out = {}
    for a, kind in enumerate(KINDS):
        for b, n in enumerate(NS):
            cell = {}
            for name, r in arms.items():
                if r is None:
                    continue
                per_world = np.median(r[:, a, b], axis=1)
                cell[name] = {'median': float(np.median(r[:, a, b])), 'worlds': per_world.tolist()}
            d = np.median(arms['poisson_cost'][:, a, b] - arms['cross_trial'][:, a, b], axis=1)
            cell['diff_P_minus_X'] = tstat(d)
            for name in ['P', 'X', 'O']:
                cell['pick_' + name] = float(np.median(grid[pk[name][:, a, b]]) * 1000)
            cell['longest_pick_share'] = {name: float(np.mean(pk[name][:, a, b] == len(grid) - 1)) for name in ['P', 'X', 'O']}
            orc = S[:, a, b, :, :, 0].min(-1)
            cell['oracle_rms_hz'] = float(np.median(np.sqrt(orc / DURATION)))
            cell['flat_rms_hz'] = float(np.median(np.sqrt(S[:, a, b, :, -1, 0] / DURATION))) if fam == 'b' else None
            out[f'{kind}|{n}'] = cell
    return out


T975 = {9: 2.2621571627409915}


def tstat(d):
    d = np.asarray(d, float)
    m, s = d.mean(), d.std(ddof=1)
    h = T975[len(d) - 1] * s / np.sqrt(len(d))
    return {'mean': float(m), 'low': float(m - h), 'high': float(m + h), 'worlds': d.tolist()}


def brute_force_check():
    """The printed formula, evaluated pair by pair on continuous spike times, against the program."""
    R = rate_shape(np.random.default_rng(1000 + 1801))
    rng = np.random.default_rng([1801, 2, 5, 0])
    trials = [sample_trial(rng, R, 'regular') for _ in range(5)]
    n, sg = len(trials), 0.020
    C = counts_1ms(trials)
    est = kernel_estimate(C, sg)
    int_sq = np.sum(est[WIN] ** 2) * DT
    K = lambda u: np.exp(-0.5 * (u / sg) ** 2) / (sg * np.sqrt(2 * np.pi))
    allp = cross = 0.0
    for j, tj in enumerate(trials):
        for sp in tj[(tj >= W0) & (tj < W1)]:                 # s' inside the window
            for i, ti in enumerate(trials):
                v = K(sp - ti)
                if i == j:
                    v = v[ti != sp]                              # leave the spike itself out
                    allp += v.sum()
                else:
                    allp += v.sum(); cross += v.sum()
    printed = (int_sq - 2 * allp / n ** 2, int_sq - 2 * cross / (n * (n - 1)))
    program = kernel_scores(C, R, [sg])[0, 1:]
    return {'printed_poisson': printed[0], 'printed_cross': printed[1],
            'program_poisson': float(program[0]), 'program_cross': float(program[1])}


def unbiased_check():
    """Mean over the finals' data sets of (cost + integral of R^2) against the mean error."""
    out = {}
    for kind in ['regular', 'bursty', 'poisson']:
        a = KINDS.index(kind)
        for sg in [0.010, 0.020, 0.040]:
            i = int(np.argmin(np.abs(SIGMAS - sg)))
            rows = []
            for w in FINAL_WORLDS:
                z = load(w)
                S = z['K'][a, 0, :, i]                           # 5 trials
                rows.append(np.c_[S[:, 0], S[:, 1] + z['intR2'], S[:, 2] + z['intR2']])
            rows = np.concatenate(rows)
            m = rows.mean(0); se = rows.std(0, ddof=1) / np.sqrt(len(rows))
            out[f'{kind}|{int(sg*1000)}'] = {'error': [m[0], se[0]], 'poisson_cost': [m[1], se[1]], 'cross_trial': [m[2], se[2]]}
    return out


def lab_data():
    """One data set per kind and trial count from world 1801 (rep 0), for the lab."""
    R = rate_shape(np.random.default_rng(1000 + 1801))
    out = {'rate_5ms': [round(float(v), 3) for v in R[WIN][2::5]], 'sigmas_ms': (SIGMAS * 1000).tolist(),
           'widths_ms': (WIDTHS * 1000).round(3).tolist(), 'sets': {}}
    for kind in ['poisson', 'regular', 'bursty']:
        a = KINDS.index(kind)
        for n in NS:
            rng = np.random.default_rng([1801, a, n, 0])
            trials = [sample_trial(rng, R, kind) for _ in range(n)]
            C = counts_1ms(trials)
            ks, bs = kernel_scores(C, R, SIGMAS), bin_scores(C, R, WIDTHS)
            cv, lv = isi_stats(trials)
            out['sets'][f'{kind}|{n}'] = {
                'spikes_ms': [[round(float(t) * 1000, 1) for t in tr if -100 <= t * 1000 < 1300] for tr in trials],
                'kernel': {'ratio': (ks[:, 0] / ks[:, 0].min()).round(4).tolist(), 'P': int(ks[:, 1].argmin()), 'X': int(ks[:, 2].argmin()), 'O': int(ks[:, 0].argmin())},
                'bins': {'ratio': (bs[:, 0] / bs[:, 0].min()).round(4).tolist(), 'P': int(bs[:, 1].argmin()), 'X': int(bs[:, 2].argmin()), 'O': int(bs[:, 0].argmin())},
                'cv': round(float(cv), 3), 'lv': round(float(lv), 3)}
    return out


def lines(k, b):
    L = []
    def add(name, ok, text):
        L.append({'line': name, 'passed': bool(ok), 'text': text})
    for kind, sign in [('regular', 1), ('bursty', -1)]:
        tag = 'L1' if kind == 'regular' else 'L2'
        ok = True; parts = []
        for n in [5, 20]:
            c = k[f'{kind}|{n}']
            d = c['diff_P_minus_X']
            okn = d['low'] > 0 and sign * (c['pick_P'] - c['pick_O']) > 0
            ok &= okn
            parts.append(f"{n} trials: {d['mean']:+.3f} [{d['low']:+.3f}, {d['high']:+.3f}], picks P {c['pick_P']:.0f} / oracle {c['pick_O']:.0f} ms")
        add(tag, ok, f'kernel, {kind}: ' + '; '.join(parts))
    ok = True; parts = []
    for kind in ['poisson', 'dead']:
        for n in NS:
            d = k[f'{kind}|{n}']['diff_P_minus_X']
            ok &= abs(d['mean']) < 0.05 and d['low'] > -0.08 and d['high'] < 0.08
            parts.append(f"{kind} {n}: {d['mean']:+.3f} [{d['low']:+.3f}, {d['high']:+.3f}]")
    add('L3', ok, 'kernel, Poisson and dead time: ' + '; '.join(parts))
    ok = True; parts = []
    for kind in KINDS:
        d = k[f'{kind}|80']['diff_P_minus_X']
        ok &= abs(d['mean']) < 0.05
        parts.append(f"{kind} {d['mean']:+.3f}")
    add('L4', ok, 'kernel, 80 trials, |difference| < 0.05: ' + ', '.join(parts))
    vals = [k[f'{kind}|80']['hand_fixed']['median'] for kind in KINDS]
    add('L5', min(vals) >= 1.25, 'hand 20 ms at 80 trials >= 1.25: ' + ', '.join(f'{v:.3f}' for v in vals))
    vals = [b[f'{kind}|{n}']['flat']['median'] for kind in KINDS for n in NS]
    add('L6', min(vals) >= 1.5, f'flat line >= 1.5 x oracle everywhere (bins): smallest {min(vals):.3f}')
    d = b['bursty|20']['diff_P_minus_X']
    add('L7', d['low'] > 0, f"bins, bursty, 20 trials: {d['mean']:+.3f} [{d['low']:+.3f}, {d['high']:+.3f}]")
    return L


def aggregate():
    t0 = time.process_time()
    res = {'settings': {}}
    for fam in ['k', 'b']:
        tuned, ce, edges = tune(fam)
        res['settings'][fam] = {'tuned_ms': float(tuned * 1000), 'scaled_c_ms': ce[0] * 1000, 'scaled_e': ce[1], 'median_picks_ms': {k: (np.array(v) * 1000).tolist() for k, v in edges.items()}}
    k = summarise('k', res['settings']['k']['tuned_ms'] / 1000, (res['settings']['k']['scaled_c_ms'] / 1000, res['settings']['k']['scaled_e']))
    b = summarise('b', res['settings']['b']['tuned_ms'] / 1000, (res['settings']['b']['scaled_c_ms'] / 1000, res['settings']['b']['scaled_e']))
    res.update(kernel=k, bins=b, lines=lines(k, b), brute=brute_force_check(), unbiased=unbiased_check(), lab=lab_data())
    res['cpu_world_seconds'] = float(sum(load(w)['cpu'] for w in SETTINGS_WORLDS + FINAL_WORLDS))
    res['cpu_aggregate_seconds'] = time.process_time() - t0
    with open(os.path.join(HERE, 'finals.json'), 'w') as f:
        json.dump(res, f)
    report(res)


def report(res):
    p = print
    p('Choosing the width of a rate estimate: finals over worlds 1801-1810, 40 data sets each')
    for fam, name in [('k', 'Gaussian kernel'), ('b', 'bins')]:
        s = res['settings'][fam]
        p(f"\n{name}: tuned hand width {s['tuned_ms']:g} ms; scaled hand width {s['scaled_c_ms']:g} ms x (trials/20)^-{s['scaled_e']:g} (settings worlds 1-2)")
    for fam, name in [('kernel', 'Gaussian kernel'), ('bins', 'bins')]:
        p(f'\n== {name}: median error / oracle error (picks in ms: Poisson-based / cross-trial / oracle)')
        p('kind                       trials  Poisson  cross   hand   tuned  scaled' + ('  flat' if fam == 'bins' else '') + '   P - X [95% t interval]         picks')
        for kind in KINDS:
            for n in NS:
                c = res[fam][f'{kind}|{n}']
                d = c['diff_P_minus_X']
                flat = f"  {c['flat']['median']:5.2f}" if fam == 'bins' else ''
                p(f"{KIND_NAMES[kind]:26s} {n:5d}   {c['poisson_cost']['median']:5.3f}  {c['cross_trial']['median']:5.3f}  {c['hand_fixed']['median']:5.3f}  {c['hand_tuned']['median']:5.3f}  {c['hand_scaled']['median']:5.3f}{flat}   {d['mean']:+.3f} [{d['low']:+.3f}, {d['high']:+.3f}]   {c['pick_P']:g} / {c['pick_X']:g} / {c['pick_O']:g}")
    p('\nLines')
    for l in res['lines']:
        p(f"  {l['line']} {'passed' if l['passed'] else 'FAILED'}: {l['text']}")
    bf = res['brute']
    p(f"\nPrinted formula, pair by pair, against the program (regular, 5 trials, 20 ms): Poisson-based {bf['printed_poisson']:.4f} vs {bf['program_poisson']:.4f}; cross-trial {bf['printed_cross']:.4f} vs {bf['program_cross']:.4f} (Hz^2 s)")
    p('Unbiasedness, 5 trials, 400 data sets: mean error vs mean (cost + integral of R^2), Hz^2 s, +- standard error')
    for key, v in res['unbiased'].items():
        p(f"  {key:12s} error {v['error'][0]:8.1f} +- {v['error'][1]:.1f}   Poisson-based {v['poisson_cost'][0]:8.1f} +- {v['poisson_cost'][1]:.1f}   cross-trial {v['cross_trial'][0]:8.1f} +- {v['cross_trial'][1]:.1f}")
    p(f"\nprocessor seconds: worlds {res['cpu_world_seconds']:.0f}, aggregate {res['cpu_aggregate_seconds']:.0f}")


if __name__ == '__main__':
    if sys.argv[1] == 'world':
        run_world(int(sys.argv[2]))
    elif sys.argv[1] == 'aggregate':
        aggregate()
    elif sys.argv[1] == 'report':
        report(json.load(open(os.path.join(HERE, 'finals.json'))))
