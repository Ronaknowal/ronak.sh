"""Writes src/learn/data/meta-rl-results.js from public/learn-code/meta-rl/results.json. Usage: python -B make_page_data.py [--check]"""
import json
import sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[4]
CODE = ROOT / 'public/learn-code/meta-rl'
sys.path.insert(0, str(CODE))
import reeds  # noqa: E402

d = json.loads((CODE / 'results.json').read_text(encoding='utf-8'))
p = reeds.start(range(100, 140), 1.)
starts = np.c_[p['theta'], p['B'].reshape(-1, 6), p['h']].tolist()
lake = {k: {q: d['lake'][k][q] for q in ('mean', 'half', 'low', 'high', 'first', 'fourth', 'best')} for k in ('nothing', 'one', 'even', 'plain', 'written', 'without', 'with')}
for k in ('with', 'without'):
    lake[k].update({q: d['lake'][k][q] for q in ('poor', 'longer', 'jetty')})
reed = lambda part: {k: {q: v[q] for q in ('best', 'fish', 'mean', 'near', 'wilson', 'longer', 'nearLonger', 'wilsonLonger', 'low', 'lowLonger', 'below', 'fell', 'first')} for k, v in d[part].items()}
out = dict(lake=lake, long=d['long'], reeds=reed('reeds'), reedsFirst=reed('reedsFirst'), starts=starts,
           birds={k: ({q: v[q] for q in ('fish', 'mean', 'near', 'wilson', 'best')} if k != 'hand' else v) for k, v in d['birds'].items()}, jetty={k: v['mean'] for k, v in d['jetty'].items()})
text = '/* Written by docs/teaching/skill-conformance-review/meta-reinforcement-learning/make_page_data.py from public/learn-code/meta-rl/results.json. Do not edit. */\nexport default ' + json.dumps(out, separators=(',', ':')) + ';\n'
target = ROOT / 'src/learn/data/meta-rl-results.js'
if '--check' in sys.argv:
    print('page data equal the results:', target.read_text(encoding='utf-8') == text)
else:
    target.write_text(text, encoding='utf-8', newline='\n')
    print('written,', len(text), 'characters')
