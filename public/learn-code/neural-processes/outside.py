"""Networks and kernels that learned from steady nights, asked about nights that change twice as fast."""
import json
import numpy as np
import torch
from van import exact, nights, pick_readings
from networks import as_one_bell, everywhere, past_of
from rivals import fit_kernel
from score import belief_marks, marks

W = torch.load('saved/attentive-steady-runs5-steps8000-width64.pt')
kernels = [fit_kernel(past_of('steady', r)[:900]) for r in range(5)]
out = {}
for world in ('steady', 'quick'):
    for k in (3, 10):
        rng = np.random.default_rng([92, k])
        Y = nights(rng, 400, world)
        idx = pick_readings(rng, 400, k)
        y = np.take_along_axis(Y, idx, 1)
        m, s = as_one_bell(*everywhere('attentive', W, idx, y))
        rows = {'exact': [belief_marks(lambda i, v: exact(i, v, world), Y, idx, y)],
                'attentive': [marks(Y, idx, m[r], s[r]) for r in range(5)],
                'one kernel': [belief_marks(f, Y, idx, y) for f in kernels]}
        out[f'{world} {k}'] = {n: [[round(float(r['one_bell']), 4), round(float(r['coverage']), 4)] for r in v] for n, v in rows.items()}
        print(f'{world:6} {k:2d} readings:', '; '.join(f"{n} log score {np.mean([r['one_bell'] for r in v]):.2f}, inside the 95% range {np.mean([r['coverage'] for r in v]):.1%}" for n, v in rows.items()))
json.dump(out, open('runs/outside.json', 'w'))
