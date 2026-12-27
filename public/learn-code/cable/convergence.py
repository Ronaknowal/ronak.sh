"""How the error of the peak at the input falls as the dendrite is cut finer, with 1000 um kept a
compartment centre (3, 9, 27, 81, 243 compartments) and with the input moved to the nearest centre
(the counts of ConvergenceFigure).  Reference as in grid.py.  Writes convergence.json."""
import json
import numpy as np
from cablesim import run_current, comp_at
from cells import cell

G = json.load(open('grid.json'))
ref = next(c for c in G['cases'] if c['cell'] == 'S27' and c['x_um'] == 1000 and c['tau_ms'] == 0.6)['reference']


def local_err(n):
    c = cell('S27', nsegs=[n])
    j = comp_at(c, 0, 1000.0)
    _, V = run_current(c, j, 1.0 / (0.6 * np.e), 0.6, 1.0, 60.0, 0.025, record=[j])
    return abs(V[:, 0].max() / ref['local_peak'] - 1)


centred = {n: local_err(n) for n in (3, 9, 27, 81, 243)}
snapped = {n: local_err(n) for n in (1, 3, 5, 9, 15, 29, 45, 87, 135, 261)}
ns = sorted(centred)
ratios = [centred[a] / centred[b] for a, b in zip(ns, ns[1:])]
json.dump({'centred': centred, 'snapped': snapped, 'tripling_ratios': ratios}, open('convergence.json', 'w'), indent=1)
print('centred counts', ns)
print('error falls by', ', '.join(f'{r:.1f}' for r in ratios), 'times per tripling')
