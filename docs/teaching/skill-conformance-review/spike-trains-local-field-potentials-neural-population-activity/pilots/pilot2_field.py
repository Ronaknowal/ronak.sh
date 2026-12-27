"""Pilot 2: the field is not the rate (a demonstration by construction; all numbers [choice]).

A neighbourhood of N cells gets excitatory input from afar and inhibitory input from local
interneurons, both as Poisson spike trains through exponential synaptic currents. Each cell's
output is a Poisson train whose rate is a rectified-linear function of its net input current.
The field proxy is the sum of absolute synaptic currents (the sum-|I| proxy of Mazzoni and
colleagues 2015, in words; their published best proxy weighs and delays the two kinds).
Three scenarios: input and output together; excitation and inhibition rising together;
output rising with no change of input (a lowered firing threshold).
"""
import numpy as np
from scipy.signal import lfilter

DT = 0.001
T = 3.0
t = np.arange(0, T, DT)
N = 200                 # cells
KE, KI = 100, 40        # input synapses per cell
TAU_E, TAU_I = 0.003, 0.008   # s [choice]
QE, QI = 1.0, 2.0       # current per input spike (arbitrary unit, a.u.) [choice]


def step(lo, hi, t1=1.0, t2=2.0):
    return np.where((t >= t1) & (t < t2), hi, lo)


def run(rng, re, ri, thr):
    """re, ri: input rates (Hz) per synapse over time; thr: threshold (a.u.) over time."""
    a_e = np.exp(-DT / TAU_E); a_i = np.exp(-DT / TAU_I)
    ne = rng.poisson(KE * re * DT, size=(N, t.size))
    ni = rng.poisson(KI * ri * DT, size=(N, t.size))
    Ie = lfilter([QE], [1, -a_e], ne, axis=1)
    Ii = lfilter([QI], [1, -a_i], ni, axis=1)
    net = Ie - Ii
    rate = 40.0 * np.clip(net - thr, 0, None)            # Hz per a.u. [choice]
    spikes = rng.random((N, t.size)) < rate * DT
    field = (np.abs(Ie) + np.abs(Ii)).sum(0)             # sum-|I| proxy
    pop = spikes.sum(0) / (N * DT)                         # population rate, Hz
    return field, pop, Ie.mean(), Ii.mean()


def smooth(x, ms=20):
    k = np.ones(ms) / ms
    return np.convolve(x, k, mode='same')


rng = np.random.default_rng(7)
base_e, base_i, base_thr = 10.0, 10.0, 0.5
scen = {
    'A input up (excitation x2)': (step(base_e, 2 * base_e), step(base_i, base_i), step(base_thr, base_thr)),
    'B both up (exc x2, inh balanced)': (step(base_e, 2 * base_e), step(base_i, 2 * base_i), step(base_thr, base_thr)),
    'C threshold down, input unchanged': (step(base_e, base_e), step(base_i, base_i), step(base_thr, base_thr - 0.5)),
}
mid = (t >= 1.2) & (t < 1.8); pre = (t >= 0.2) & (t < 0.8)
for name, (re, ri, thr) in scen.items():
    f, p, _, _ = run(rng, re, ri, thr)
    fs, ps = smooth(f), smooth(p)
    df = fs[mid].mean() / fs[pre].mean() - 1
    dp = ps[mid].mean() / max(ps[pre].mean(), 1e-9) - 1
    r = np.corrcoef(fs[200:-200], ps[200:-200])[0, 1]
    print(f'{name:36s} field change {df:+.0%}  pop rate {ps[pre].mean():5.1f} -> {ps[mid].mean():5.1f} Hz ({dp:+.0%})  corr(field, rate) over the run {r:+.2f}')
