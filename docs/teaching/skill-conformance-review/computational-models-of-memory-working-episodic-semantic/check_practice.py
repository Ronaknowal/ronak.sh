"""Carry out the practice solutions of the lesson (prints the answers; kept out of the public folder).
Run from this folder: python check_practice.py   (imports the shipped programs from public/learn-code/memory-models/)."""
import os, sys, copy, math
import numpy as np
sys.stdout.reconfigure(encoding='utf-8')
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(here, '..', '..', '..', '..', 'public', 'learn-code', 'memory-models')))
import wm, episodic, semantic

# Practice 1: three items into each mechanism, cues 0.2-0.45, 0.6-0.85, 1.0-1.25 s (strength 25), ping at 2.0 s
def three_items(arm, n=200, seed=3391):
    c = dict(wm.BASE); rng = np.random.default_rng(seed); dt = c['dt']
    order = np.array([rng.permutation(4)[:3] for _ in range(n)])
    mu = np.zeros((n, 4)); p = np.full((n, 4), c['p_0']); x = np.ones((n, 4)); rows = np.arange(n); acc = np.zeros((n, 4))
    for s in range(2100):
        t = s * dt; R = wm.rate(mu, c); I = np.zeros((n, 4))
        for k, t0 in enumerate((0.2, 0.6, 1.0)):
            if t0 <= t < t0 + 0.25: I[rows, order[:, k]] += 25.0
        if 2.0 <= t < 2.05: I += c['ping_amp']
        drive = wm.W_II[arm] * c['p_0'] * R if arm == 'persistent' else wm.W_II[arm] * p * x * R
        mu = mu + dt / c['tau'] * (-mu + drive - c['w_iI'] * c['w_Ii'] * R.sum(1, keepdims=True) + I) + c['sigma'] * np.sqrt(dt / c['tau']) * rng.standard_normal(mu.shape)
        if arm == 'silent':
            p = p + dt * ((c['p_0'] - p) / c['tau_F'] + c['p_0'] * (1 - p) * R); x = x + dt * ((1 - x) / c['tau_D'] - p * x * R)
        if 2000 <= s < 2100: acc += R / 100
    unc = np.array([[j for j in range(4) if j not in o][0] for o in order])
    m = [acc[rows, order[:, k]].mean() for k in range(3)] + [acc[rows, unc].mean()]
    above = np.mean([(acc[rows, order[:, k]] > acc[rows, unc]).mean() for k in range(3)])
    rank = [np.mean(np.argmax(acc, 1) == order[:, k]) for k in range(3)]
    return m, rank, [(acc[rows, order[:, k]] > acc[rows, unc]).mean() for k in range(3)]
print('Practice 1: mean ping-window rate (Hz) of the first, second, third cued item and the uncued one; share of trials each is the largest; share each is above the uncued one')
for arm in ('persistent', 'silent'):
    m, rank, ab = three_items(arm)
    print(f'  {arm:10s} rates ' + ' '.join(f'{v:6.2f}' for v in m) + '  largest ' + ' '.join(f'{v:.2f}' for v in rank) + '  above uncued ' + ' '.join(f'{v:.2f}' for v in ab))

# Practice 2: by hand
t1 = 0.8 * math.log((0.7 - 0.15) / 0.1); t2 = 0.8 * math.log((0.45 - 0.15) / 0.1)
print(f'Practice 2: lifetime {t1:.3f} s; with the weaker cue {t2:.3f} s')

# Practice 4: separation at coding level 0.05, input overlap 0.7
rng = np.random.default_rng(3394); Rm = rng.standard_normal((1000, 400)); k = 50; ov = []
for _ in range(200):
    x = np.zeros(400); x[rng.choice(400, 40, replace=False)] = 1
    y = episodic.damage(rng, x, 0.3)
    cx = episodic.kwta((x - 0.1) @ Rm.T, k); cy = episodic.kwta((y - 0.1) @ Rm.T, k)
    ov.append(cx @ cy / k)
print(f'Practice 4: code overlap at coding level 0.05, input overlap 0.7: {np.mean(ov):.3f}')

# Practice 5: scaling ratio only
r = (0.05 * math.log(1 / 0.05)) / (0.01 * math.log(1 / 0.01))
print(f'Practice 5: by the scaling, a_code 0.01 stores {r:.2f} times as many patterns as 0.05')

# Practice 6: a fish soup, focused and interleaved, seed 3391
semantic.ITEMS.append('fish soup')
semantic.FACTS['fish soup'] = {'is a': ['dish', 'soup'], 'contains': ['fish', 'stock'],
                               'is served': ['hot', 'in a bowl', 'with a spoon', 'with bread', 'first']}
rng = np.random.default_rng(3391); net = semantic.Net(rng)
old = [semantic.fact(it, r) for it in semantic.OLD for r in semantic.REL]
for e in range(3000):
    semantic.epoch(net, old, 0.1, rng)
new = [semantic.fact('fish soup', r) for r in semantic.REL]
f = copy.deepcopy(net); E = 0; first = None
while E < 1000:
    semantic.epoch(f, new, 0.1, rng); E += 1
    if first is None and semantic.wrong(f, new) == 0: first = E
    if first is not None and E >= first + 50: break
il = copy.deepcopy(net)
for _ in range(E): semantic.epoch(il, old + new, 0.1, rng)
print(f'Practice 6: old wrong before {semantic.wrong(net, old):.3f}; focused ({E} epochs) old {semantic.wrong(f, old):.3f} new {semantic.wrong(f, new):.3f}; '
      f'interleaved old {semantic.wrong(il, old):.3f} new {semantic.wrong(il, new):.3f}')
print('  broken by focused:', semantic.broken(f, old))
