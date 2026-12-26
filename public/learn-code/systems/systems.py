"""Shared pieces for the lesson Signals and Systems for Neuroengineering.

Everything here is a simulation. NumPy and SciPy only, one thread.
Markers: [source] read in a text, with its conditions; [choice] picked by the lesson;
[ours] arithmetic or simulation of ours.
"""
import numpy as np
from scipy import signal

# ---------------------------------------------------------------- the spike band (E1)
FS_FINE = 200000.0          # points per second of our time grid [choice]: fine enough that the grid
#                             does not change a printed digit (checked at 400 000 in e1_band.py)
BAND_HI = 6000.0            # upper corner, Hz, as in the signalling lesson's band
LOWER_CORNERS = (150.0, 300.0, 500.0)   # [choice]
ORDERS = (1, 2, 4)                      # Butterworth order of EACH edge [choice]
WIDTHS = (0.35, 0.6, 0.9)               # width parameter of the signalling lesson's waveform


def template(width, fs=FS_FINE, window='full'):
    """The signalling lesson's spike waveform (public/learn-code/signalling/stairwell.py): a fast
    downward stroke and a slower, smaller rebound, trough depth 1.
    window='cut' is the copy as that lesson uses it, from -0.8 to +1.4 ms: for broad waveforms it ends
    while the rebound is still high (0.26 of the depth at width 0.9), a sudden step back to zero.
    window='full' is the same formula from -3 to +6 ms, where every width has ended. E1 leads with 'full'."""
    a, b = (-0.8e-3, 1.4e-3) if window == 'cut' else (-3e-3, 6e-3)
    t = np.arange(a, b - 1e-12, 1.0 / fs)
    w = width * 1e-3
    y = -np.exp(-((t / (0.45 * w)) ** 2)) + 0.45 * np.exp(-(((t - 0.75 * w) / (0.9 * w)) ** 2))
    return t, y / np.abs(y).max()


def band_sections(lo, order, fs=FS_FINE, hi=BAND_HI):
    """Butterworth high-pass at lo times low-pass at hi, each of the given order."""
    return np.vstack([signal.butter(order, lo, 'highpass', fs=fs, output='sos'),
                      signal.butter(order, hi, 'lowpass', fs=fs, output='sos')])


def three_ways(x, lo, order, fs=FS_FINE):
    """The same band run three ways.
    causal: forward once, as anything that runs while recording must;
    same magnitude, no phase: the causal filter's |H| applied frequency by frequency;
    forward-backward: forward, then backward over the reversed result (|H| squared, no phase)."""
    sos = band_sections(lo, order, fs)
    causal = signal.sosfilt(sos, x)
    f = np.fft.rfftfreq(x.size, 1.0 / fs)
    _, H = signal.sosfreqz(sos, worN=f, fs=fs)
    same = np.fft.irfft(np.fft.rfft(x) * np.abs(H), n=x.size)
    fb = signal.sosfiltfilt(sos, x)
    return {'causal': causal, 'same magnitude, no phase': same, 'forward-backward': fb}


# ---------------------------------------------------------------- the membrane (E2)
DT = 0.1e-3                 # s, step of the exact exponential update [choice; checked at 0.05 ms]
TAU_M = 10e-3               # s [source: Neuronal Dynamics 1.3.1, "in the range of 10ms"]
TAU_E = 5e-3                # s [source: Neuronal Dynamics 3.1, "e.g., tau=5 ms"]
E_L = -65.0                 # mV [source: Neuronal Dynamics 1.2, "about -65 mV"]
E_E = 0.0                   # mV [source: Neuronal Dynamics 3.1, "E_syn ~ 0" for excitatory synapses]
DELTA_E = E_E - E_L         # 65 mV
PSP_PEAK = 0.5              # mV, one input's answer at rest [choice]


def simulate(spikes, g_unit, dt=DT, v0=E_L):
    """One passive compartment driven by an excitatory conductance, in units of the leak g_L:
    tau_m dV/dt = -(V - E_L) - g_e (V - E_e), current outward positive.
    g_e jumps by g_unit at each input and decays with tau_e. Exact exponential steps.
    No threshold: the membrane never fires."""
    dec = np.exp(-dt / TAU_E)
    V = np.empty(spikes.size); v = v0; g = 0.0
    for i in range(spikes.size):
        g = g * dec + g_unit * spikes[i]
        tot = 1.0 + g
        vinf = (E_L + g * E_E) / tot
        v = vinf + (v - vinf) * np.exp(-dt * tot / TAU_M)
        V[i] = v
    return V


def rest_response(g_unit, dt=DT, length=0.2):
    """The answer to one input arriving at rest, in mV above rest."""
    s = np.zeros(int(round(length / dt))); s[0] = 1.0
    return simulate(s, g_unit, dt) - E_L


def unit_conductance(dt=DT):
    """The g_unit (units of g_L) whose answer at rest peaks at PSP_PEAK, by bisection."""
    lo, hi = 1e-4, 1.0
    for _ in range(60):
        mid = 0.5 * (lo + hi)
        lo, hi = (mid, hi) if rest_response(mid, dt).max() < PSP_PEAK else (lo, mid)
    return 0.5 * (lo + hi)


def driving_force_rule(lin):
    """The steady state of one conductance applied moment by moment to the rest response's
    prediction (lin, mV above rest): dV = lin / (1 + lin / DELTA_E)."""
    return lin / (1.0 + lin / DELTA_E)


def poisson(rate, seconds, seed, dt=DT):
    rng = np.random.default_rng(seed)
    return rng.poisson(rate * dt, int(round(seconds / dt))).astype(float)


# ---------------------------------------------------------------- the tiring synapse (E3)
TAU_P = 0.5                 # s [source: Neuronal Dynamics 3.1, Figure 3.3, depressing example]
PHIS = (0.2, 0.5, 0.8)      # share of P_rel lost per input [choice: the text gives no value]


def release_shares(times, phi, tau_p=TAU_P):
    """Neuronal Dynamics eq. 3.8 with P_0 = 1: P_rel recovers towards 1 with tau_P and loses the
    share phi at each input. Returns P_rel just before each input (the size of its answer)."""
    out = np.empty(len(times)); P = 1.0; last = None
    for k, t in enumerate(times):
        if last is not None:
            P = 1.0 + (P - 1.0) * np.exp(-(t - last) / tau_p)
        out[k] = P
        P *= (1.0 - phi)
        last = t
    return out
