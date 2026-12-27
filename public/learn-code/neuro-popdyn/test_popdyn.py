"""Checks for the population-dynamics programs. Run: python -B test_popdyn.py
1. lds.py here is byte for byte the State Estimation lesson's lds.py (sha256 and bytes).
2. The free and walked chairs have the same noiseless average path (derivation 6.2).
3. Residuals carry the step matrix and nothing of the input (6.3), checked on true states.
4. The instrument recovers a known 1 x 1 step under white reading noise; plain regression is flattened by
   Var(x)/(Var(x)+Var(e)) (6.4).
5. 2-D jPCA on a pure turn by a per bin: share 1 - (1 - cos a)/2 (the change of a turn is not exactly skew).
6. Eigenvalue to half-life and period (6.1): 10.4 s and 3.0 s for the free chair.
"""
import hashlib, os
import numpy as np
import lds
import popdyn as pd

here = os.path.dirname(os.path.abspath(__file__))
SHA = '3bd4e4a15e55bb56133bd9f86257027c8d0469e5ab6b6d8df8034e305e9163cc'
mine = open(os.path.join(here, 'lds.py'), 'rb').read()
assert hashlib.sha256(mine).hexdigest() == SHA, 'lds.py checksum'
published = os.path.join(here, '..', 'state-estimation', 'lds.py')
if os.path.exists(published):
    assert open(published, 'rb').read() == mine, 'lds.py differs from the published copy'
print('1 lds.py equal to the published file, sha256', SHA[:12])

T = 120
mp = pd.mean_path(T)
hand = np.zeros_like(mp); hand[:, 1:] = mp[:, 1:] - mp[:, :-1] @ pd.WALK_A.T
walked = np.zeros_like(mp)
for c in range(4):
    z = np.zeros(2)
    for t in range(T):
        if t > 0:
            z = pd.WALK_A @ z + hand[c, t]
        walked[c, t] = z
gap = np.abs(walked - mp).max()
assert gap < 1e-12
print('2 largest gap between the two average paths', f'{gap:.1e}')

rng = np.random.default_rng(0)
C, b = pd.make_boards(rng)
sim = pd.simulate_trials(rng, C, b, 4000, T, 0.03, world='walked', jitter=0.0)
zr = sim['z'] - pd.trial_average(sim['z'], sim['cond'])[sim['cond']]
A_hat = np.linalg.lstsq(zr[:, 11:-1].reshape(-1, 2), zr[:, 12:].reshape(-1, 2), rcond=None)[0].T
assert np.abs(A_hat - pd.WALK_A).max() < 0.02
print('3 step read from true residuals of the walked chair', np.round(A_hat, 3).tolist())

a, n, Tn = 0.9, 3000, 60
x = np.zeros((n, Tn, 1)); x[:, 0, 0] = rng.standard_normal(n)
for t in range(1, Tn):
    x[:, t, 0] = a * x[:, t - 1, 0] + 0.3 * rng.standard_normal(n)
var_x = x[:, 20:].var()
y = x + 0.5 * rng.standard_normal(x.shape)
a_iv = (y[:, 3:, 0] * y[:, 1:-2, 0]).sum() / (y[:, 2:-1, 0] * y[:, 1:-2, 0]).sum()
a_ls = (y[:, 1:, 0] * y[:, :-1, 0]).sum() / (y[:, :-1, 0] ** 2).sum()
flat = a * var_x / (var_x + 0.25)
assert abs(a_iv - a) < 0.02 and abs(a_ls - flat) < 0.03
print('4 instrument', round(a_iv, 3), 'plain', round(a_ls, 3), 'flattening formula', round(flat, 3), 'true', a)

ang = np.linspace(0, 6, 80)
Zr = np.stack([np.cos(ang), np.sin(ang)], 1)[None]
step = ang[1] - ang[0]
assert abs(pd.rotation_score(Zr)[0] - (1 - (1 - np.cos(step)) / 2)) < 1e-9
print('5 rotation score of a pure turn by', round(step, 4), 'rad per bin:', round(pd.rotation_score(Zr)[0], 5))

(m1, t1), = set(map(tuple, lds.eig_summary(pd.free_A())))
half, period = pd.DT * np.log(2) / -np.log(m1), 2 * np.pi * pd.DT / t1
assert abs(half - 10.397) < 0.01 and abs(period - 3.0) < 1e-9
print('6 free chair: shrink', round(m1, 5), 'per bin, turn', round(t1, 4), 'rad per bin; half-life', round(half, 1), 's, period', round(period, 2), 's')
print('all checks passed')
