"""P3: synchrony measures that move when only the rate or only the rhythm's power changes.
(a) spike-field: spikes locked to a gamma rhythm with FIXED locking; change the rate, or the rhythm's power.
(b) field-field: receiver field = g * sender field (delayed) + own noise; change the sender's power, g fixed.
Pilot seeds 1-3, not for the page."""
import sys
import numpy as np
from scipy import signal

sys.stdout.reconfigure(encoding="utf-8")
fs = 1000.0
f0 = 40.0


def gamma_field(n, rng, amp, q=0.97):
    """Narrow-band AR(2) rhythm at f0 (pole radius q) scaled to rms amp, plus unit-rms broadband noise."""
    w = 2 * np.pi * f0 / fs
    a1, a2 = 2 * q * np.cos(w), -q * q
    z = rng.standard_normal(n + 500)
    s = np.zeros(n + 500)
    for i in range(2, n + 500):
        s[i] = a1 * s[i - 1] + a2 * s[i - 2] + z[i]
    s = s[500:]
    s = s / s.std()
    return s


def bandphase(x):
    b, a = signal.butter(3, [(f0 - 8) / (fs / 2), (f0 + 8) / (fs / 2)], btype="band")
    return np.angle(signal.hilbert(signal.filtfilt(b, a, x)))


def run_sf(seed, rate, amp, kappa=0.5, ntr=100, Ttr=1.0, noise=1.0):
    rng = np.random.default_rng(seed)
    nT = int(Ttr * fs)
    phis = []
    S_xy = 0
    S_xx = 0
    S_yy = 0
    win = np.hanning(nT)
    k0 = int(round(f0 * Ttr))
    for tr in range(ntr):
        g = gamma_field(nT + 400, rng, 1.0)
        true_ph = np.angle(signal.hilbert(g))
        lfp = amp * g + noise * rng.standard_normal(nT + 400)
        ph_est = bandphase(lfp)
        sl = slice(200, 200 + nT)
        # spikes: rate * exp(kappa cos(phase)) / I0(kappa): locking fixed by kappa, mean rate fixed by `rate`
        lam = rate / fs * np.exp(kappa * np.cos(true_ph[sl])) / np.i0(kappa)
        spk = rng.random(nT) < lam
        phis.append(ph_est[sl][spk])
        X = np.fft.rfft(win * (spk - spk.mean()))
        Y = np.fft.rfft(win * lfp[sl])
        S_xy = S_xy + X[k0] * np.conj(Y[k0])
        S_xx = S_xx + abs(X[k0]) ** 2
        S_yy = S_yy + abs(Y[k0]) ** 2
    phis = np.concatenate(phis)
    N = len(phis)
    z = np.exp(1j * phis)
    plv = abs(z.mean())
    ppc = (abs(z.sum()) ** 2 - N) / (N * (N - 1))
    sfc = abs(S_xy) ** 2 / (S_xx * S_yy)
    return N, plv, ppc, sfc


print("(a) spike-field; locking kappa fixed at 0.5; 100 trials of 1 s")
for label, rate, amp in [("base: 10 Hz, rhythm rms 1", 10, 1.0), ("rate +20%", 12, 1.0), ("rhythm power +69% (rms 1.3)", 10, 1.3),
                         ("few spikes: 2 Hz", 2, 1.0)]:
    res = [run_sf(s, rate, amp) for s in [1, 2, 3]]
    print(f"  {label:30s} " + " | ".join(f"N {r[0]} PLV {r[1]:.3f} PPC {r[2]:.4f} SFC {r[3]:.4f}" for r in res))
print("  true PPC of the locking (no phase error) = (I1/I0)^2 at kappa .5:", round((0.2579 / 1.0635) ** 2, 4))


def run_ff(seed, amp_s, g=0.4, delay=8, n=60000, own=1.0):
    rng = np.random.default_rng(seed)
    s = gamma_field(n + delay, rng, 1.0)
    full = amp_s * s + rng.standard_normal(n + delay)  # sender field: rhythm + broadband
    send = full[delay:]
    recv = g * full[:n] + own * rng.standard_normal(n) + 0.8 * gamma_field(n, rng, 1.0)  # receiver: delayed copy of the sender + own noise + own rhythm
    f, Cxy = signal.coherence(send, recv, fs=fs, nperseg=500)
    _, Pxy = signal.csd(send, recv, fs=fs, nperseg=500)
    _, Pxx = signal.welch(send, fs=fs, nperseg=500)
    k = np.argmin(abs(f - f0))
    gain = abs(Pxy[k]) / Pxx[k]
    return Cxy[k], gain


print("(b) field-field; link g = 0.4 fixed")
for label, a in [("sender rhythm rms 1", 1.0), ("sender rhythm rms 1.3", 1.3)]:
    res = [run_ff(s, a) for s in [1, 2, 3]]
    print(f"  {label:24s} " + " | ".join(f"coh {c:.3f} gain {gn:.3f}" for c, gn in res))
