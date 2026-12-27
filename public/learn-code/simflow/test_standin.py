"""Tests our stand-in (nef.py) against the lines of Nengo's LIF.step and LIFRate.gain_bias,
transcribed from Nengo's source (nengo/neurons.py, main branch, read 27 Dec 2026). Nengo is not
installed here: the transcription below is our copy of the quoted lines, run with NumPy."""
import sys
import numpy as np
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from nef import TAU_RC, TAU_REF, rates, ensemble
import nef


def quoted_lif_step(dt, J, output, voltage, refractory_time, tau_rc=0.02, tau_ref=0.002, min_voltage=0, amplitude=1):
    """The operations of Nengo's LIF.step, in its order (comment lines left out)."""
    refractory_time -= dt
    delta_t = np.clip((dt - refractory_time), 0, dt)
    voltage -= (J - voltage) * np.expm1(-delta_t / tau_rc)
    spiked_mask = voltage > 1
    output[:] = spiked_mask * (amplitude / dt)
    t_spike = dt + tau_rc * np.log1p(-(voltage[spiked_mask] - 1) / (J[spiked_mask] - 1))
    voltage[voltage < min_voltage] = min_voltage
    voltage[spiked_mask] = 0
    refractory_time[spiked_mask] = tau_ref + t_spike


def standin_spikes(J, dt, steps):
    """nef.spike_counts' 'inside' branch, unrolled so that every step's spikes can be compared."""
    v = np.zeros_like(J); ref = np.zeros_like(J); rows = []
    for _ in range(steps):
        ref -= dt
        delta = np.clip(dt - ref, 0, dt)
        v -= (J - v) * np.expm1(-delta / TAU_RC)
        spk = v > 1
        ts = dt + TAU_RC * np.log1p(-(v[spk] - 1) / (J[spk] - 1))
        v[v < 0] = 0
        v[spk] = 0
        ref[spk] = TAU_REF + ts
        rows.append((spk.copy(), v.copy(), ref.copy()))
    return rows


rng = np.random.default_rng(5)
J = np.concatenate([rng.uniform(-1, 8, 190), [1.0, 0.0, -2.0, 1.0001, 50.0, 3, 3, 3, 3, 3]])   # 200 cells
dt, steps = 1e-3, 3000
with np.errstate(divide="ignore", invalid="ignore"):
    ours = standin_spikes(J.copy(), dt, steps)
    v = np.zeros_like(J); ref = np.zeros_like(J); out = np.zeros_like(J)
    same = True
    for k in range(steps):
        quoted_lif_step(dt, J, out, v, ref)
        spk, v2, r2 = ours[k]
        same &= np.array_equal(out > 0, spk) and np.array_equal(v, v2) and np.array_equal(ref, r2)
print(f"stand-in step against the quoted LIF.step lines, 200 cells x {steps} steps: identical = {bool(same)}")

# the stand-in's spike counter gives the same counts as the quoted lines
with np.errstate(divide="ignore", invalid="ignore"):
    counts = nef.spike_counts(J.copy(), dt, 2.2, "inside")
    v = np.zeros_like(J); ref = np.zeros_like(J); out = np.zeros_like(J); c = np.zeros_like(J)
    for k in range(2200):
        quoted_lif_step(dt, J, out, v, ref)
        if k >= 200: c += out > 0
print(f"spike counts over 2 s, stand-in against the quoted lines: identical = {bool(np.array_equal(counts, c / 2.0))}")

# gain_bias: the rate formula is 0 at the intercept and equals the maximum rate at x = 1
ok = True
for mr, ic in [(200.0, -0.5), (300.0, 0.0), (400.0, 0.8)]:
    x = 1.0 / (1 - np.exp((TAU_REF - (1.0 / mr)) / TAU_RC))
    gain = (1 - x) / (ic - 1.0)
    bias = 1 - gain * ic
    at_intercept = gain * ic + bias
    r1 = rates(np.array([gain + bias]))[0]
    ok &= abs(at_intercept - 1.0) < 1e-12 and abs(r1 - mr) < 1e-9 * mr
    print(f"max rate {mr:.0f} Hz, intercept {ic:+.1f}: J at the intercept {at_intercept:.12f} (threshold 1), "
          f"rate at x = 1 {r1:.9f} Hz")
print(f"gain and bias reproduce both settings at all three points: {bool(ok)}")
# the stand-in's ensemble uses the same two lines
g, b, e = ensemble(50, 3)
print(f"ensemble(50, seed 3): every cell's rate at its own preferred end below 1/tau_ref = 500 Hz: {bool(np.all(rates(g + b) < 500))}")
