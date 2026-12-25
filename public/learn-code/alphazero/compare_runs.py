"""Reads one JSON file per run from a folder and prints the comparison. Nothing is trained here.

    python compare_runs.py runs            the final runs
    python compare_runs.py tune --tuning   which step size each arm got
"""
import argparse
import glob
import json
import os
from math import comb
import numpy as np

NAMES = {'A': 'A, 16 simulations', 'B': 'B, 4 simulations', 'D': 'D, no search', 'E': 'E, always the empty board', 'Eall': 'E-all, every round kept'}
rng = np.random.default_rng(0)


def iqm(x):
    """Mean of the middle half along the last axis (interquartile mean, IQM)."""
    x = np.sort(x, axis=-1)
    n = x.shape[-1]
    weight = np.clip(np.minimum(np.arange(n) + 1, n - np.arange(n)) - n / 4, 0, 1)     # with ten runs: 0, 0, 0.5, 1, 1, ...
    return (x * weight).sum(axis=-1) / weight.sum()


def draws(x):
    return iqm(np.asarray(x)[rng.integers(len(x), size=(10_000, len(x)))])


def interval(d):
    return np.percentile(d, [2.5, 97.5])


def exact(k, n):
    """Exact (Clopper-Pearson) 95% interval for a chance, after k successes in n runs."""
    def at_most(k, p):
        return sum(comb(n, i) * p**i * (1 - p)**(n - i) for i in range(k + 1))
    def solve(f):                                             # f falls from above 0 to below 0
        lo, hi = 0.0, 1.0
        for _ in range(60):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if f(mid) > 0 else (lo, mid)
        return lo
    return 0.0 if k == 0 else solve(lambda p: 0.025 - (1 - at_most(k - 1, p))), 1.0 if k == n else solve(lambda p: at_most(k, p) - 0.025)


def load(folder):
    rows = {}
    for path in sorted(glob.glob(os.path.join(folder, '*.json'))):
        with open(path) as f:
            row = json.load(f)
        rows.setdefault(row['arm'], []).append(row)
    return {a: sorted(rows[a], key=lambda r: (r['seed'], r['step'])) for a in NAMES if a in rows}


def tuning(rows):
    for a, runs in rows.items():
        print(NAMES[a])
        table = []
        for step in sorted({r['step'] for r in runs}):
            last = np.array([r['checks'][-1][1:] for r in runs if r['step'] == step])
            table.append((last[:, 2].mean(), -last[:, 0].mean(), step))
            print(f'   step {step:<7} seeds {len(last)}: lost after two discs {last[:, 2].mean():.3f}, share_best {last[:, 0].mean():.3f}')
        print(f'   taken: {min(table)[2]}')


def final(rows):
    share = {a: np.array([r['checks'][-1][1] for r in runs]) for a, runs in rows.items()}
    lost = {a: np.array([r['checks'][-1][3] for r in runs]) for a, runs in rows.items()}
    empty = {a: np.array([r['checks'][-1][2] for r in runs]) for a, runs in rows.items()}
    print('Network alone after training: IQM over runs [95% interval], least to most')
    for a, runs in rows.items():
        s, l = interval(draws(share[a])), interval(draws(lost[a]))
        print(f'{NAMES[a]} (step {runs[0]["step"]}, {len(runs)} runs)')
        print(f'   share_best {iqm(share[a]):.3f} [{s[0]:.3f}, {s[1]:.3f}], {share[a].min():.3f} to {share[a].max():.3f}')
        print(f'   lost after two discs {iqm(lost[a]):.3f} [{l[0]:.3f}, {l[1]:.3f}], {lost[a].min():.3f} to {lost[a].max():.3f}')
        print(f'   nothing lost from the empty board as first player: {(empty[a] < 1e-9).sum()} of {len(runs)};'
              f' and share_best at least 0.90 as well: {((empty[a] < 1e-9) & (share[a] >= 0.9)).sum()} of {len(runs)}')
    print('\nDifferences of IQMs [95% interval]')
    for a, b in (('A', 'B'), ('A', 'D'), ('A', 'E'), ('Eall', 'E')):
        for name, x in (('share_best', share), ('lost after two discs', lost)):
            lo, hi = interval(draws(x[a]) - draws(x[b]))
            print(f'   {a} - {b}: {name} {iqm(x[a]) - iqm(x[b]):+.3f} [{lo:+.3f}, {hi:+.3f}]{"  holds 0" if lo <= 0 <= hi else ""}')
    print('\nWhat the runs met (IQM over runs)')
    for a, runs in rows.items():
        parts = {k: iqm(np.array([r[k] for r in runs])) for k in ('met', 'right_met', 'right_never_met', 'lost_again')}
        print(f'   {a}: met {parts["met"]:.1%}; right among met {parts["right_met"]:.1%}, among never met {parts["right_never_met"]:.1%}; right once and wrong at the end {parts["lost_again"]:.1%} of met')
    print('\nThe same networks with a search at play, both measures, IQM: share_best / lost after two discs (nothing lost from the empty board, runs)')
    last = {a: {n: np.array([r['checks'][-1][1:] if n == '0' else r['search'][n] for r in runs]) for n in ('0', '4', '16', '64')} for a, runs in rows.items()}
    start = {n: np.array([r['untrained'][n] for r in rows['A']]) for n in ('0', '4', '16', '64')}      # the same first networks in every arm
    for a, table in [*last.items(), ('untrained', start)]:
        print(f'   {a:9s}', '  '.join(f'{n}: {iqm(x[:, 0]):.3f} / {iqm(x[:, 2]):.3f} ({(x[:, 1] < 1e-9).sum()} of {len(x)})' for n, x in table.items()))
    print('\nTrained against its own untrained start, both with a search: runs in which training made it worse / better')
    for a, table in last.items():
        for n in ('16', '64'):
            x, y = table[n], start[n]
            print(f'   {a:5s}{n:>3s} simulations: share_best {(x[:, 0] < y[:, 0]).sum()} / {(x[:, 0] > y[:, 0]).sum()};  lost after two discs {(x[:, 2] > y[:, 2]).sum()} / {(x[:, 2] < y[:, 2]).sum()}')
    print('\nExact 95% intervals for counts of ten:', '; '.join(f'{k} of 10: {exact(k, 10)[0]:.0%} to {exact(k, 10)[1]:.0%}' for k in (0, 5, 8, 10)))
    print('\nReanalysis, arm A: visits on best moves in stored decision positions, as stored, and searched again with the last network')
    for r in (1, 5):
        x = np.array([row[f'reanalysis_{r}'] for row in rows['A']])
        print(f'   round {r}: {iqm(x[:, 0]):.3f} -> {iqm(x[:, 1]):.3f}; higher in {(x[:, 1] > x[:, 0]).sum()} of {len(x)} runs')
    print('\nWork for one run (mean)')
    for a, runs in rows.items():
        b = {k: np.mean([r['bill'][k] for r in runs]) for k in runs[0]['bill']}
        print(f'   {a}: {b["games"]:,.0f} games, {b["simulations"]:,.0f} simulations, {b["answers"]:,.0f} network answers, {b["seconds"]:.0f} processor seconds')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('folder')
    parser.add_argument('--tuning', action='store_true')
    args = parser.parse_args()
    (tuning if args.tuning else final)(load(args.folder))
