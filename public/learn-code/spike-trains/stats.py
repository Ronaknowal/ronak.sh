"""Is this train Poisson? Interval and count statistics of the five kinds (sections 4 and 5).

Exact values from the formulas of the page beside simulated ones. Writes stats.json (also the
data of the drawings and of the lab "Is this train Poisson?") and prints stats.stdout.txt.
All trains are simulations of ours.
"""
import json, os
import numpy as np

DT = 0.0005                     # 0.5 ms grid for the rate function
RATE = 20.0                     # Hz
T_DEAD, GAIN_CV = 0.002, 0.3
SHAPE = {'poisson': 1.0, 'regular': 4.0, 'bursty': 0.5}
KINDS = ['poisson', 'dead', 'regular', 'bursty', 'gain']
WINDOWS_MS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000]


def train(rng, length, kind, depth=0.0, period=2.0):
    """One recording of `length` s. Rate 20 Hz x (1 + depth sin(2 pi t / period)); for 'gain'
    the rate is also multiplied by a gain drawn for every 1 s block."""
    t = np.arange(0, length, DT)
    R = RATE * (1 + depth * np.sin(2 * np.pi * t / period))
    if kind == 'gain':
        k = 1 / GAIN_CV ** 2
        R = R * np.repeat(rng.gamma(k, 1 / k, int(np.ceil(length))), int(round(1 / DT)))[:t.size]
    if kind == 'dead':
        lam = np.cumsum(R / np.clip(1 - R * T_DEAD, 0.05, None)) * DT
        times = np.sort(np.interp(rng.uniform(0, lam[-1], rng.poisson(lam[-1])), lam, t))
        keep, last = [], -1e9
        for s in times:
            if s - last >= T_DEAD:
                keep.append(s); last = s
        return np.array(keep)
    shape = SHAPE.get(kind, 1.0)
    lam = np.cumsum(R) * DT
    n = int(lam[-1] * 1.3 + 60)
    s = np.cumsum(rng.gamma(shape, 1 / shape, n)) - 30.0
    while s[-1] < lam[-1]:
        s = np.r_[s, s[-1] + np.cumsum(rng.gamma(shape, 1 / shape, n))]
    s = s[(s >= 0) & (s < lam[-1])]
    return np.interp(s, lam, t)


def cv_lv(times):
    d = np.diff(times)
    return d.std() / d.mean(), 3 * np.mean(((d[:-1] - d[1:]) / (d[:-1] + d[1:])) ** 2)


def fano(times, length, window):
    k = np.histogram(times, bins=np.arange(0, length + 1e-9, window))[0]
    return k.var() / k.mean()


exact = {
    'poisson': {'cv': 1.0, 'lv': 1.0, 'ff_long': 1.0},
    'dead': {'cv': 1 - T_DEAD * RATE, 'lv': None, 'ff_long': (1 - T_DEAD * RATE) ** 2},
    'regular': {'cv': 1 / np.sqrt(4), 'lv': 3 / (2 * 4 + 1), 'ff_long': 1 / 4},
    'bursty': {'cv': 1 / np.sqrt(0.5), 'lv': 3 / (2 * 0.5 + 1), 'ff_long': 1 / 0.5},
    'gain': {'cv': None, 'lv': 1.0, 'ff_1s': 1 + RATE * 1.0 * GAIN_CV ** 2},
}

rng = np.random.default_rng(1801)
out = {'exact': exact, 'long': {}, 'lab': {}, 'windows_ms': WINDOWS_MS}
LONG = 4000.0
for kind in KINDS:
    tr = train(rng, LONG, kind)
    cv, lv = cv_lv(tr)
    out['long'][kind] = {'rate': len(tr) / LONG, 'cv': cv, 'lv': lv,
                         'ff': [fano(tr, LONG, w / 1000) for w in WINDOWS_MS]}

# the lab: kind x depth of a slow rate change x recording length; ISI histogram 0-250 ms in 5 ms bins
for kind in KINDS:
    for depth in [0.0, 0.5, 0.9]:
        for length in [20, 200]:
            tr = train(np.random.default_rng([1801, KINDS.index(kind), int(depth * 10), length]), float(length), kind, depth)
            cv, lv = cv_lv(tr)
            h = np.histogram(np.diff(tr) * 1000, bins=np.arange(0, 255, 5))[0]
            out['lab'][f'{kind}|{depth:g}|{length}'] = {
                'n': int(len(tr)), 'cv': round(float(cv), 3), 'lv': round(float(lv), 3),
                'hist': h.tolist(), 'over': int(np.sum(np.diff(tr) * 1000 >= 250)),
                'ff': [round(float(fano(tr, length, w / 1000)), 3) for w in WINDOWS_MS]}

here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, 'stats.json'), 'w') as fh:
    json.dump(out, fh)

print(f'Flat rate {RATE:g} Hz, one recording of {LONG:g} s per kind (seed 1801)')
print('kind       rate (Hz)   CV exact / sim     LV exact / sim     Fano factor in windows of ' + ', '.join(f'{w}' for w in WINDOWS_MS) + ' ms')
for kind in KINDS:
    L, E = out['long'][kind], exact[kind]
    f = lambda v: '   -  ' if v is None else f'{v:6.3f}'
    print(f"{kind:9s} {L['rate']:8.2f}    {f(E['cv'])} / {L['cv']:.3f}    {f(E['lv'])} / {L['lv']:.3f}    " + ' '.join(f'{v:.2f}' for v in L['ff']))
print(f"long-window limit CV^2: dead {exact['dead']['ff_long']:.4f}, regular {exact['regular']['ff_long']:.3f}, bursty {exact['bursty']['ff_long']:.3f}; gain per 1 s block: 1 + {RATE:g} x {GAIN_CV}^2 = {exact['gain']['ff_1s']:.2f}")
