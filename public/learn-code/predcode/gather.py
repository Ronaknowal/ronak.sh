"""Gather the final runs into two files beside the programs: results.json (every saved number, by part) and
runs.stdout.txt (every printed line, by part). The parts are read from the folder in PREDCODE_OUT (default: here).
Run after residual.py, onecause.py, chain.py, freeenergy.py, learning.py, backprop_link.py, action.py,
sequences.py and backprop_link.py check: python -B gather.py"""
import json
import os

PARTS = ['residual', 'onecause', 'chain', 'freeenergy', 'learning', 'backprop_link', 'action', 'sequences', 'backprop_check']
src = os.environ.get('PREDCODE_OUT', '.')
results, printed = {}, []
for p in PARTS:
    with open(os.path.join(src, p + '.json'), encoding='utf-8') as f:
        results[p] = json.load(f)
    with open(os.path.join(src, p + '.stdout.txt'), encoding='utf-8') as f:
        printed.append(f'===== {p}\n' + f.read().rstrip('\n') + '\n')
with open('results.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, separators=(',', ':'))
with open('runs.stdout.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(printed))
print('results.json and runs.stdout.txt written from', len(PARTS), 'parts')
