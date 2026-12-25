"""Writes src/learn/data/alphazero-results.js from the public programs' outputs. Run from the repository root:
python -B docs/teaching/skill-conformance-review/landmark-rl-systems-alphago-alphazero-muzero/make_results.py"""
import json, os, sys
import numpy as np
sys.path.insert(0, 'public/learn-code/alphazero')
from repeat import board, repeat
from slot_board import even, hunch, first_best
from compare_runs import NAMES, load

folder = 'public/learn-code/alphazero/'
loops = {}
for name, start in (('hunch', hunch(board)), ('even', even(board))):
    loops[name] = {}
    for n in (1, 2, 4, 16):
        rows = []
        for score, move in repeat(start, n, 20):
            if move is None:
                move = first_best(np.where(board.legal, start[0], -1))
            wrong = [s for s in board.decisions if not board.best[s, move[s]]]
            rows.append(dict(share=round(score[0], 6), lost=round(score[1]), wrong=np.bincount(board.discs[wrong], minlength=12).tolist() if wrong else [0] * 12))
        loops[name][n] = rows
out = ['/* Made by make_results.py from the outputs in public/learn-code/alphazero. Do not edit by hand. */', f'export const loops = {json.dumps(loops)};']
if os.path.isdir(folder + 'runs'):
    runs = load(folder + 'runs')
    finals = {a: [dict(share=round(r['checks'][-1][1], 4), lost=round(r['checks'][-1][2]), lost2=round(r['checks'][-1][3], 5)) for r in rows] for a, rows in runs.items()}
    out += [f'export const armOrder = {json.dumps(list(runs))};', f'export const armNames = {json.dumps(NAMES)};', f'export const finals = {json.dumps(finals)};',
            f"export const untrained = {json.dumps([dict(share=round(r['untrained']['0'][0], 4), lost2=round(r['untrained']['0'][2], 5)) for r in runs['A']])};"]
outputs = {}
for f in sorted(os.listdir(folder)):
    if f.endswith('.stdout.txt'):
        outputs[f] = open(folder + f, encoding='utf8').read().rstrip('\n')


def part(f, first, last=None):
    """From the line that starts with `first` up to the line before the one that starts with `last`."""
    lines = outputs[f].split('\n')
    i = next(k for k, l in enumerate(lines) if l.startswith(first))
    j = next((k for k, l in enumerate(lines) if k > i and l.startswith(last)), len(lines)) if last else len(lines)
    return '\n'.join(lines[i:j]).rstrip('\n')


excerpts = {}
for line in open(os.path.dirname(os.path.abspath(__file__)) + '/excerpts.json', encoding='utf8').read().strip().split('\n'):
    name, f, first, last = json.loads(line)
    if f in outputs:
        excerpts[name] = part(f, first, last)
out.append(f'export const outputs = {json.dumps(excerpts, ensure_ascii=False)};')
open('src/learn/data/alphazero-results.js', 'w', encoding='utf8', newline='\n').write('\n'.join(out) + '\n')
print({k: len(v.split('\n')) for k, v in excerpts.items()})
