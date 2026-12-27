import json, sys
import numpy as np
from collections import defaultdict
runs = [json.loads(l) for fn in sys.argv[1:] for l in open(fn)]
groups = defaultdict(list)
for r in runs:
    key = (r['sigma_q'], r['gap'], r['modular'], r['mod_test'], r.get('fn', 0), r.get('fp', 0), r.get('se', 0))
    groups[key].append(r)
names = ['AUC act', 'AUC inh', 'corr', 'AUC act unexpected']
for key, rs in groups.items():
    print('sigma_q=%s gap=%s modular=%s mod_test=%s fn=%s fp=%s se=%s  (%d seeds) cpu %.0f s' % (key + (len(rs), sum(r['cpu'] for r in rs))))
    print('   settings:', [(r['walks'], r['k'], r['op'], r['sh']) for r in rs])
    for arm in rs[0]['res']:
        v = np.array([r['res'][arm] for r in rs], float)
        print('   %-38s' % arm, ' '.join('%s %.3f [%.2f-%.2f]' % (n.split()[-1], np.nanmean(v[:, j]), np.nanmin(v[:, j]), np.nanmax(v[:, j])) for j, n in enumerate(names)))
