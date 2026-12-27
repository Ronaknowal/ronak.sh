"""The recording chain of the lesson "Biopotential Amplifiers, Analog Front Ends and ADC Design".

An electrode voltage (microvolts, at world.FS samples per second) passes either
  - a first-order high-pass at f_L that removes the standing offset before the gain
    ("remove the offset first"), optionally with a reset, and then world.record, which filters,
    samples at 30,000 per second, rounds to the converter's steps and clips at its span; or
  - world.record alone over a wide span ("convert the offset").
The span is always given at the electrode (input-referred), so the gain is V_conv / (2 * span).

The electrode's standing offset and its jumps are choices of this lesson: no source we read gives
jump sizes or rates.  The rules (input-referring, the bits rule, the recovery rule, settling
crosstalk) are the page's derivations, written once here.
"""
import numpy as np
from scipy import signal
import world as W

FS, N = W.FS, W.N
V_CONV = 2.4            # V, converter full scale at its own input [choice]
SPAN_AC = 6.4           # mV, input-referred half span of the chain that removes the offset first
F_H = 7500.0            # Hz, the upper corner used for the reset's hold, 2.5 / f_H [choice]
V0 = 100.0              # mV, standing offset [choice, under "up to 100 mV" and the datasheet's +-0.4 V]


# ---------------------------------------------------------------- the offset
def offsets(rng, k=4, lo=5.0, hi=50.0, fixed=None):
    """Standing offset V0 plus k jumps (1 ms smooth rise) of lo..hi mV, or all of size `fixed` mV.
    A jump's sign is random while the offset is within 25 mV of V0, otherwise it points back to V0.
    Returns the offset (mV, at FS) and the jumps [(sample, mV)]."""
    off = np.full(N, V0)
    times = np.sort(rng.uniform(0.5, W.DUR - 1.0, k))
    level, jumps = V0, []
    n_ramp = int(1e-3 * FS)
    ramp = 0.5 * (1 - np.cos(np.pi * np.arange(n_ramp) / n_ramp))
    for tj in times:
        size = rng.uniform(lo, hi)
        if fixed is not None:
            size = fixed
        sgn = rng.choice([-1, 1]) if abs(level - V0) <= 25 else -np.sign(level - V0)
        d = float(sgn * size)
        i = int(tj * FS)
        off[i:i + n_ramp] += d * ramp
        off[i + n_ramp:] += d
        level += d
        jumps.append((i, d))
    return off, jumps


# ---------------------------------------------------------------- remove the offset first
def highpass(f_l):
    """First-order high-pass at f_l (bilinear transform at FS)."""
    return signal.butter(1, f_l, "high", fs=FS)


def ac_chain(e_uv, f_l, reset=False, span_mv=SPAN_AC, delay_s=0.0):
    """High-pass at f_l on the electrode voltage (uV), started at steady state on its first value.
    With reset=True: the reset on the first clipped sample (our trigger; the datasheet leaves the
    trigger to the user).  `delay_s` > 0 triggers the reset that long after the first clipped sample.
    During the reset the output is held at 0 for 2.5 / f_H, then the filter restarts with no memory.
    Returns the analog output (uV, before the converter's clip) and the number of resets."""
    b, a = highpass(f_l)
    clip = span_mv * 1000.0
    zi = signal.lfilter_zi(b, a) * e_uv[0]
    y = np.empty_like(e_uv)
    n0, resets, hold, late = 0, 0, int(round(2.5 / F_H * FS)), int(round(delay_s * FS))
    while n0 < N:
        seg, _ = signal.lfilter(b, a, e_uv[n0:], zi=zi)
        over = np.flatnonzero(np.abs(seg) > clip) if reset else []
        if len(over) == 0:
            y[n0:] = seg
            break
        r = min(N, n0 + over[0] + late)
        y[n0:r] = seg[:r - n0]
        end = min(N, r + hold)
        y[r:end] = 0.0
        resets += 1
        n0 = end
        if n0 < N:
            zi = np.array([b[1] * e_uv[n0 - 1]])     # output 0 at n0 - 1; the input there remembered
    return y, resets


def record_ac(y_uv, span_mv=SPAN_AC, bits=16):
    return W.record(y_uv, 30000, bits=bits, span_mV=span_mv)


PAD = 8 * 3000          # 0.1 s at FS, a whole number of 30 kS/s samples


def record_dc(e_uv, span_mv, bits):
    """world.record with 0.1 s of the first value in front, dropped again afterwards, so that its
    causal low-pass starts settled on the standing offset instead of ringing on a step from zero."""
    s, _ = W.record(np.concatenate([np.full(PAD, e_uv[0]), e_uv]), 30000, bits=bits, span_mV=span_mv)
    s = s[PAD // 8:]
    step = 2 * span_mv * 1000 / 2 ** bits
    clipped = float(np.mean((s >= span_mv * 1000 - step) | (s <= -span_mv * 1000)))
    return s, clipped


# ---------------------------------------------------------------- the rules
def recovery_rule(step_mv, f_l, v_lim_mv=SPAN_AC):
    """t_blind = tau_L ln(dV_out / V_lim), tau_L = 1 / (2 pi f_L); 0 if the step stays inside."""
    tau = 1.0 / (2 * np.pi * f_l)
    return tau * np.log(step_mv / v_lim_mv) if step_mv > v_lim_mv else 0.0


def bits_needed(largest_mv, floor_uv):
    """The bits rule: 2**B >= 2 V_largest / sigma_tot."""
    return float(np.log2(2 * largest_mv * 1000.0 / floor_uv))


def input_referred(sigmas, gains):
    """sigma_in^2 = sigma_1^2 + (sigma_2 / G_1)^2 + (sigma_3 / (G_1 G_2))^2 + ...  (same units)."""
    total, g = 0.0, 1.0
    for k, s in enumerate(sigmas):
        total += (s / g) ** 2
        if k < len(gains):
            g *= gains[k]
    return float(np.sqrt(total))


def settle_for(db):
    """Settle time in time constants for a crosstalk of `db` decibels: (db / 20) ln 10."""
    return db / 20 * np.log(10)


def crosstalk_db(t_over_tau):
    return 20 * t_over_tau / np.log(10)
