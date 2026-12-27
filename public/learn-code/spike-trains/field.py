"""The field is not the rate: a demonstration built to show the idea (section 7).

It is not evidence about tissue: the model is written so that the field adds up synaptic
currents and the output depends on their difference, and the scenarios then show what that
implies. Every number is a choice of this page.

A neighbourhood of N cells receives excitatory input from afar and inhibitory input from local
cells, as Poisson spike trains through exponentially decaying synaptic currents. Each cell's
output is a Poisson train whose rate is a rectified-linear function of its net input current.
Two field read-outs, as described in words by Mazzoni and colleagues (2015):
  sum |I|   the sum of the magnitudes of all synaptic currents
  weighted  excitatory currents delayed 6 ms plus 1.65 times the inhibitory currents
Output: field.json and the printed table (field.stdout.txt).
"""
import json, os
import numpy as np
from scipy.signal import lfilter

DT, T = 0.001, 3.0
t = np.arange(0, T, DT)
N, KE, KI = 200, 100, 40            # cells; excitatory and inhibitory input synapses per cell
TAU_E, TAU_I = 0.003, 0.008         # s
QE, QI = 1.0, 2.0                   # current per input spike (arbitrary units, a.u.)
GAIN, BASE_E, BASE_I, BASE_THR = 40.0, 10.0, 10.0, 0.5
PRE = (t >= 0.2) & (t < 0.8)
MID = (t >= 1.2) & (t < 1.8)


def step(lo, hi):
    return np.where((t >= 1.0) & (t < 2.0), hi, lo)


def run(rng, re, ri, thr):
    ne = rng.poisson(KE * re * DT, size=(N, t.size))
    ni = rng.poisson(KI * ri * DT, size=(N, t.size))
    Ie = lfilter([QE], [1, -np.exp(-DT / TAU_E)], ne, axis=1)
    Ii = lfilter([QI], [1, -np.exp(-DT / TAU_I)], ni, axis=1)
    rate = GAIN * np.clip(Ie - Ii - thr, 0, None)
    spikes = rng.random((N, t.size)) < rate * DT
    se, si = Ie.sum(0), Ii.sum(0)
    field = se + si
    weighted = np.r_[np.full(6, se[0]), se[:-6]] + 1.65 * si
    pop = spikes.sum(0) / (N * DT)
    return field, weighted, pop


def smooth(x, ms=20):
    return np.convolve(x, np.ones(ms) / ms, mode='same')


def scenario(name, f_inh=2.0):
    re = step(BASE_E, 2 * BASE_E) if name in 'AB' else step(BASE_E, BASE_E)
    ri = step(BASE_I, f_inh * BASE_I) if name == 'B' else step(BASE_I, BASE_I)
    thr = step(BASE_THR, BASE_THR - 0.5) if name == 'C' else step(BASE_THR, BASE_THR)
    return re, ri, thr


def measure(seed, name, f_inh):
    f, w, p = run(np.random.default_rng(seed), *scenario(name, f_inh))
    fs, ws, ps = smooth(f), smooth(w), smooth(p)
    return {'field': fs[MID].mean() / fs[PRE].mean() - 1, 'weighted': ws[MID].mean() / ws[PRE].mean() - 1,
            'rate_pre': ps[PRE].mean(), 'rate_mid': ps[MID].mean(), 'rate': ps[MID].mean() / ps[PRE].mean() - 1,
            'corr': np.corrcoef(fs[200:-200], ps[200:-200])[0, 1]}, (fs, ws, ps)


# 1. the inhibition factor of scenario B, chosen on seed 2 so that the output rate stays put
factors = np.round(np.arange(1.0, 3.01, 0.05), 2)
changes = [abs(measure(2, 'B', fi)[0]['rate']) for fi in factors]
F_INH = float(factors[int(np.argmin(changes))])

# 2. the scenarios on seeds 1801-1810
res = {'f_inh': F_INH, 'scenarios': {}}
for name in 'ABC':
    rows = [measure(seed, name, F_INH)[0] for seed in range(1801, 1811)]
    res['scenarios'][name] = {k: float(np.median([r[k] for r in rows])) for k in rows[0]}
    res['scenarios'][name]['rate_range'] = [float(min(r['rate'] for r in rows)), float(max(r['rate'] for r in rows))]
    res['scenarios'][name]['field_range'] = [float(min(r['field'] for r in rows)), float(max(r['field'] for r in rows))]

# 3. traces for the lab (seed 1801, every 10 ms, the field read-outs as a share of their mean before the change)
res['traces'] = {}
for name in 'ABC':
    _, (fs, ws, ps) = measure(1801, name, F_INH)
    res['traces'][name] = {'field': (fs / fs[PRE].mean())[5::10].round(4).tolist(),
                           'weighted': (ws / ws[PRE].mean())[5::10].round(4).tolist(),
                           'rate': ps[5::10].round(3).tolist()}

lines = {'L8': bool(res['scenarios']['B']['field'] >= 0.5 and abs(res['scenarios']['B']['rate']) <= 0.10
                    and res['scenarios']['C']['rate'] >= 0.30 and abs(res['scenarios']['C']['field']) <= 0.05)}
res['lines'] = lines
here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, 'field.json'), 'w') as fh:
    json.dump(res, fh)

names = {'A': 'A: excitation doubled', 'B': f'B: excitation doubled, inhibition x{F_INH:g}', 'C': 'C: threshold lowered, input unchanged'}
print(f'inhibition factor for B, chosen on seed 2 to hold the output rate: x{F_INH:g}')
print('medians over seeds 1801-1810 (change from 0.2-0.8 s to 1.2-1.8 s)')
print('scenario                                 sum|I|   weighted   output rate (Hz)        corr(sum|I|, rate)')
for name in 'ABC':
    s = res['scenarios'][name]
    print(f"{names[name]:40s} {s['field']:+7.1%}  {s['weighted']:+7.1%}    {s['rate_pre']:5.1f} -> {s['rate_mid']:5.1f} ({s['rate']:+.1%})   {s['corr']:+.2f}")
print(f"L8 {'passed' if lines['L8'] else 'FAILED'}: B field >= +50 % with rate within 10 %; C rate >= +30 % with field within 5 %")
