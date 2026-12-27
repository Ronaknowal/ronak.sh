"""The circuit arithmetic of the lesson, from scratch with NumPy.

An electrode is modelled as three parts in a row:

    R_s  --  [ almost-capacitor  ||  leak R_ct ]

The almost-capacitor is a constant-phase element: Z_cpe(f) = Z_c * (j f / f0) ** (-n),
with f0 = 1 kHz, Z_c its magnitude at 1 kHz and n its exponent (n = 1 is an ideal capacitor).
Every function says its units.  Voltages are in volts and impedances in ohms inside this
file; the programs that print convert to microvolts and megohms once, where they print.
"""
import numpy as np

K_B = 1.380649e-23        # J/K, exact (2022 CODATA)
T_BODY = 310.15           # K, 37 degrees C
T_ROOM = 298.15           # K, 25 degrees C: the datasheet's condition
F0 = 1000.0               # Hz, the frequency at which electrodes are usually quoted
C_IN = 12e-12             # F, input capacitance of the headstage [source: datasheet]
AMP = 2.4e-6              # V rms, the headstage's typical input-referred noise [source: datasheet]


# ---------------------------------------------------------------- the electrode

def constant_phase(f, z_c, n):
    """Impedance (ohm, complex) of the almost-capacitor at frequencies f (Hz)."""
    return z_c * (1j * np.asarray(f, float) / F0) ** (-n)


def electrode(f, r_s, z_c, n, r_ct=None):
    """Impedance (ohm, complex) of the whole electrode.  r_ct=None means no leak."""
    element = constant_phase(f, z_c, n)
    if r_ct is not None:
        element = 1.0 / (1.0 / element + 1.0 / r_ct)      # two things side by side
    return r_s + element                                   # two things in a row


def element_for(z_1k, r_s, n, r_ct=None):
    """The Z_c (ohm) that makes the whole electrode read z_1k ohm at 1 kHz.

    Returns None when no electrode of this kind can read that much: the series part alone
    already exceeds it, or series part plus leak stays below it.
    """
    if r_s >= z_1k or (r_ct is not None and r_s + r_ct <= z_1k * 1.0005):
        return None
    low, high = 1.0, 1e13
    for _ in range(200):                                   # bisection on a logarithmic scale
        middle = np.sqrt(low * high)
        if abs(electrode(F0, r_s, middle, n, r_ct)) < z_1k:
            low = middle
        else:
            high = middle
    z_c = np.sqrt(low * high)
    reached = abs(electrode(F0, r_s, z_c, n, r_ct))
    return z_c if abs(reached / z_1k - 1) < 1e-6 else None


def amplifier_input(f, c_in=C_IN):
    """Impedance (ohm, complex) of a purely capacitive amplifier input."""
    return 1.0 / (1j * 2 * np.pi * np.asarray(f, float) * c_in)


def share(z_e, z_in):
    """Fraction of a tissue voltage that reaches the input: the second of two in a row."""
    return np.abs(z_in / (z_e + z_in))


def shortcut_share(z_1k, c_in=C_IN):
    """The share from magnitudes at 1 kHz only: 1 / (1 + |Z_e| / |Z_in|)."""
    return 1.0 / (1.0 + z_1k * 2 * np.pi * F0 * c_in)


# ---------------------------------------------------------------- sums over a band

def band(f1, f2, points=3001):
    """Frequencies (Hz) from f1 to f2, evenly spaced on a logarithmic axis."""
    return np.geomspace(f1, f2, points)


def area(values, f):
    """Integral of values over frequency, on a logarithmic grid: sum of values * f * d(ln f)."""
    return np.trapezoid(values * f, np.log(f))


def thermal_rms(real_part, f, t_k=T_BODY):
    """Thermal noise (V rms) of an impedance whose real part (ohm) is given along f."""
    return np.sqrt(4 * K_B * t_k * area(real_part, f))


def rule_rms(z_1k, f1, f2, t_k=T_BODY):
    """The 1 kHz rule: the magnitude at 1 kHz treated as a resistance over the band."""
    return np.sqrt(4 * K_B * t_k * z_1k * (f2 - f1))


def closed_form_rms(z_1k, n, f1, f2, t_k=T_BODY):
    """Thermal noise (V rms) of a bare constant-phase element, n < 1, by the formula."""
    grown = (f2 ** (1 - n) - f1 ** (1 - n)) / (1 - n)
    return np.sqrt(4 * K_B * t_k * np.cos(n * np.pi / 2) * z_1k * F0 ** n * grown)


def capacitor_cap(z_1k, t_k=T_BODY):
    """sqrt(k_B T_K / C_e): all the noise of an ideal capacitor that reads z_1k at 1 kHz."""
    c_e = 1.0 / (2 * np.pi * F0 * z_1k)
    return np.sqrt(K_B * t_k / c_e)


# ---------------------------------------------------------------- the budget

def budget(peak, z_1k, r_s, n, r_ct, f1, f2, hash_rms, amp=AMP, c_in=C_IN, t_k=T_BODY):
    """Everything at the amplifier's input, in the units of `peak` and `hash_rms` (microvolts).

    Spike, hash and the electrode's thermal noise pass the divider; the amplifier's own
    noise does not.  Returns None when no such electrode exists.
    """
    z_c = element_for(z_1k, r_s, n, r_ct)
    if z_c is None:
        return None
    f = band(f1, f2)
    z_e = electrode(f, r_s, z_c, n, r_ct)
    beta = share(z_e, amplifier_input(f, c_in))
    beta_flat = np.sqrt(area(beta ** 2, f) / (f2 - f1))    # rms share for a flat spectrum
    thermal_tissue = thermal_rms(z_e.real, f, t_k) * 1e6
    thermal_input = thermal_rms(beta ** 2 * z_e.real, f, t_k) * 1e6
    amp_uv = amp * 1e6
    total = np.sqrt(thermal_input ** 2 + amp_uv ** 2 + (beta_flat * hash_rms) ** 2)
    return {
        "share": float(beta_flat),
        "thermalTissue": float(thermal_tissue),
        "thermalInput": float(thermal_input),
        "hashInput": float(beta_flat * hash_rms),
        "instrument": float(np.hypot(thermal_input, amp_uv)),
        "total": float(total),
        "ratio": float(peak * beta_flat / total),
    }


def perfect_electrode(peak, hash_rms, amp=AMP):
    """The budget with no electrode at all: share 1, no thermal noise."""
    total = float(np.hypot(amp * 1e6, hash_rms))
    return {"share": 1.0, "thermalTissue": 0.0, "thermalInput": 0.0, "hashInput": float(hash_rms),
            "instrument": amp * 1e6, "total": total, "ratio": peak / total}
