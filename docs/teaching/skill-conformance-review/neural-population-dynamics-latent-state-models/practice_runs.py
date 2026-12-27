"""Runs the solution of practice 4 (kept out of the public programs). python -B practice_runs.py"""
import sys, os, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'public', 'learn-code', 'neuro-popdyn'))
import numpy as np
import popdyn as pd

t0 = time.process_time()
rng = np.random.default_rng(777)
C, b = pd.make_boards(rng)
sim = pd.simulate_trials(rng, C, b, 400, 120, 0.03, world='free', jitter=0.0)
Y, cond = pd.tr(sim['K']), sim['cond']
mu, V, _ = pd.averaged_plane(Y, cond)
Z = (Y - mu) @ V
Yt = (Z - pd.trial_average(Z, cond)[cond])[:, 11:]
for k in (2, 3):
    e = pd.eig_list(pd.step_instrument(Yt, k))[0]
    s = pd.instrument_strength(Yt, cond, k, np.random.default_rng(1))
    print(f'lag {k}: shrink {e[0]:.3f}, turn {e[1]:.3f} rad per bin, strength {s:.1f}')
e = pd.eig_list(pd.step_plain(Yt))[0]
print(f'plain regression: shrink {e[0]:.3f}, turn {e[1]:.3f}')
print('cpu_s', round(time.process_time() - t0, 1))
