"""Data for two of the page's figures, from world 2301 of finals.py (a few seconds). Writes lab_data.json.

lag:      one neuron over 120 scored bins (period 10, noise SD 2, true model): its reading, its noise-free
          value and the estimate after waiting 0, 1, 2, 3, 5, 8, 12 or 20 bins, or all of them; and the
          error of each over the whole scored stretch (the same numbers as experiment B's true-model row).
surprise: the normalised surprise of the fitted model, mean of 50 bins, on bins 2,000-3,999 of the
          drift world of experiment F (the window is re-frosted at bin 3,000).
"""
import json
import numpy as np
from lds import kalman_filter, rts_smoother, fixed_lag, em
from finals import make_world, SCORED, LAGS, window_stat

w = make_world(2301, 10, 2.0)
lo, (a, b) = SCORED[0] - 1000, SCORED
f = kalman_filter(w['Y'][lo:], w['A'], w['Q'], w['C'], w['d'], w['R'])
truth = w['chi'] @ w['C'].T
sig = float(((truth[a:b] - truth[a:b].mean(0)) ** 2).mean())
i = int(np.argmax(np.abs(w['C']).sum(1)))            # the neuron with the largest weights
win = slice(a - lo, a - lo + 120)
lag = dict(neuron=i + 1, bins=[a, a + 119], reading=w['Y'][a:a + 120, i].tolist(),
           noise_free=(truth[a:a + 120, i] + w['d'][i]).tolist(), estimate={}, error={})
for L in LAGS + ['all']:
    est = rts_smoother(f, w['A'])[0] if L == 'all' else fixed_lag(f, w['A'], L)
    full = est @ w['C'].T
    lag['estimate'][str(L)] = (full[win, i] + w['d'][i]).tolist()
    lag['error'][str(L)] = float(((truth[lo:][a - lo:b - lo - 20] - full[a - lo:b - lo - 20]) ** 2).mean()) / sig
print('lag lab: neuron %d; error by lag: ' % (i + 1) + ', '.join('%s %.4f' % kv for kv in lag['error'].items()))

# the surprise trace (experiment F, world 2301, the fitted model on the drift data)
Y = w['Y'][:4000].copy(); chi = w['chi'][:4000]
r = np.random.default_rng([2301, 5])
idx = np.arange(10)
Yd = Y.copy()
Yd[3000:, idx] = 0.5 * chi[3000:] @ w['C'][idx].T + w['d'][idx] + 2.0 + r.normal(size=(1000, 10)) * 2.0
th = em(Y[:2000], 2, iters=150, tol=1e-7)
fd = kalman_filter(Yd, th['A'], th['Q'], th['C'], th['d'], th['R'], m0=th['m0'], P0=th['P0'])
ws = window_stat(fd['nis'])                       # ws[k] = mean of bins k .. k+49
step = 20
ends = list(range(2049, 4000, step))
surprise = dict(start=ends[0], step=step, drift_at=3000, expected=30,
                nis_window=[float(ws[e - 49]) for e in ends],
                mean_2000_3000=float(fd['nis'][2000:3000].mean()), mean_3000_4000=float(fd['nis'][3000:4000].mean()))
print('surprise trace: mean %.2f before the re-frosting, %.2f after' % (surprise['mean_2000_3000'], surprise['mean_3000_4000']))
json.dump(dict(lag=lag, surprise=surprise), open('lab_data.json', 'w'))
