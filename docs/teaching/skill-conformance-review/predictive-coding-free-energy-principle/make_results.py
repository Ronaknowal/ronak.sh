"""Write src/learn/data/predcode-results.js from public/learn-code/predcode/results.json (the gathered final runs).
Run from the repository root: python -B docs/teaching/skill-conformance-review/predictive-coding-free-energy-principle/make_results.py"""
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
src = os.path.join(ROOT, 'public', 'learn-code', 'predcode', 'results.json')
dst = os.path.join(ROOT, 'src', 'learn', 'data', 'predcode-results.js')
with open(src, encoding='utf-8') as f:
    r = json.load(f)
names = {'residual': 'residual', 'onecause': 'onecause', 'chain': 'chain', 'freeenergy': 'freeenergy', 'learning': 'learning',
         'backprop_link': 'backprop', 'action': 'action', 'sequences': 'sequences', 'backprop_check': 'backpropCheck'}
lines = ['/* Written by docs/teaching/skill-conformance-review/predictive-coding-free-energy-principle/make_results.py from',
         '   public/learn-code/predcode/results.json (the final runs). Do not edit by hand. */']
for k, v in names.items():
    lines.append(f'export const {v} = {json.dumps(r[k], separators=(",", ":"))};')
with open(dst, 'w', encoding='utf-8', newline='\n') as f:
    f.write('\n'.join(lines) + '\n')
print('wrote', dst)
