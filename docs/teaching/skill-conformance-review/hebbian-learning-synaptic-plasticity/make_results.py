"""Gather the saved program outputs of the Hebbian lesson into src/learn/data/hebbian-results.js.
Run from the repository root: python -B docs/teaching/skill-conformance-review/hebbian-learning-synaptic-plasticity/make_results.py
It reads public/learn-code/hebbian/results.json. Nothing is simulated here except the 300 drawn bars
of the cloud drawing (choir.bars, seed 7)."""
import json, os, sys
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'hebbian')
sys.path.insert(0, CODE)
from choir import world, bars, SONGS  # noqa: E402

allres = json.load(open(os.path.join(CODE, 'results.json'), encoding='utf-8'))
e1, e2, e4 = allres['e1_brakes'], allres['e2_songs'], allres['e4_nod']
e3 = {p: allres[f'e3_{p}'] for p in ('section', 'rate', 'drift', 'echoes', 'balance')}

out = {}
out['e1'] = e1
out['e2'] = e2
out['e4'] = e4
out['e3'] = e3
mu, C = world()
X = bars(np.random.default_rng(7), 300, mu, C)
pts = X[:, [0, 9]]
sub = np.cov(pts.T)
val, vec = np.linalg.eigh(sub)
u = vec[:, -1] * np.sign(vec[0, -1])
out['cloud'] = dict(points=np.round(pts, 3).tolist(), mean=np.round(pts.mean(0), 4).tolist(), pc1=np.round(u, 5).tolist())
out['songs'] = SONGS.tolist()


def clean(o):
    if isinstance(o, float):
        if not np.isfinite(o):
            return None
        return float(f'{o:.6g}')
    if isinstance(o, dict):
        return {k: clean(v) for k, v in o.items() if k not in ('w',) or True}
    if isinstance(o, list):
        return [clean(v) for v in o]
    return o


js = '// Saved outputs of public/learn-code/hebbian/*.json, gathered by make_results.py. Do not edit by hand.\n'
for k, v in clean(out).items():
    js += f'export const {k} = {json.dumps(v, separators=(",", ":"))};\n'
dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'src', 'learn', 'data', 'hebbian-results.js')
open(dst, 'w', encoding='utf-8', newline='\n').write(js)
print('wrote', os.path.basename(dst), len(js), 'bytes')
