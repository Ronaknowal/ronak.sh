"""P3b: spike-field measures with FIXED locking, common random numbers across conditions.
Conditions differ only in rate (10 -> 12 Hz), or only in the field rhythm's power (rms 1 -> 1.3), or both.
Field = amp * rhythm + broadband noise (rms `noise`); phase read from the 32-48 Hz band of the field.
Pilot seeds 1-5, not for the page."""
import sys
import numpy as np
from scipy import signal

sys.stdout.reconfigure(encoding="utf-8")
fs = 1000.0
f0 = 40.0
b_bp, a_bp = signal.butter(3, [(f0 - 8) / (fs / 2), (f0 + 8) / (fs / 2)], btype="band")


def ar2_rhythm(rng, n, q=0.97):
    w = 2 * np.pi * f0 / fs
    z = rng.standard_normal(n + 500)
    s = signal.lfilter([1.0], [1.0, -2 * q * np.cos(w), q * q], z)[500:]
    return s / s.std()


def one_run(seed, ntr=300, Ttr=1.0, kappa=0.5, noise=4.0):
    rng_f = np.random.default_rng(seed)
    rng_s = np.random.default_rng(seed + 1000)
    nT = int(Ttr * fs)
    pad = 300
    tapers = signal.windows.dpss(nT, 3, Kmax=5)  # multitaper, half-bandwidth 3 Hz
    conds = {"base": (10.0, 1.0), "rate +20%": (12.0, 1.0), "power +69%": (10.0, 1.3), "both": (12.0, 1.3)}
    acc = {c: dict(ph=[], sxy=0, sxx=0, syy=0) for c in conds}
    freqs = np.fft.rfftfreq(nT, 1 / fs)
    kb = (freqs >= f0 - 2) & (freqs <= f0 + 2)
    for tr in range(ntr):
        g = ar2_rhythm(rng_f, nT + 2 * pad)
        true_ph = np.angle(signal.hilbert(g))[pad:pad + nT]
        nz = rng_f.standard_normal(nT + 2 * pad)
        u = rng_s.random(nT)
        for c, (rate, amp) in conds.items():
            lfp = amp * g + noise * nz
            ph = np.angle(signal.hilbert(signal.filtfilt(b_bp, a_bp, lfp)))[pad:pad + nT]
            lam = rate / fs * np.exp(kappa * np.cos(true_ph)) / np.i0(kappa)
            spk = (u < lam).astype(float)
            A = acc[c]
            A["ph"].append(ph[spk > 0])
            X = np.fft.rfft(tapers * (spk - spk.mean()), axis=1)
            Y = np.fft.rfft(tapers * lfp[pad:pad + nT], axis=1)
            A["sxy"] = A["sxy"] + (X * np.conj(Y)).sum(0)
            A["sxx"] = A["sxx"] + (abs(X) ** 2).sum(0)
            A["syy"] = A["syy"] + (abs(Y) ** 2).sum(0)
    out = {}
    for c, A in acc.items():
        ph = np.concatenate(A["ph"])
        N = len(ph)
        z = np.exp(1j * ph)
        coh = abs(A["sxy"]) ** 2 / (A["sxx"] * A["syy"])
        out[c] = dict(N=N, plv=abs(z.mean()), ppc=(abs(z.sum()) ** 2 - N) / (N * (N - 1)), sfc=coh[kb].mean())
    return out


runs = [one_run(s) for s in [1, 2, 3, 4, 5]]
for c in runs[0]:
    print(f"{c:12s} " + " | ".join(f"N {r[c]['N']} PLV {r[c]['plv']:.3f} PPC {r[c]['ppc']:.4f} SFC {r[c]['sfc']:.4f}" for r in runs))
for c in ["rate +20%", "power +69%", "both"]:
    for m in ["ppc", "sfc", "plv"]:
        rat = [r[c][m] / r["base"][m] for r in runs]
        print(f"ratio {c:12s} {m}: " + " ".join(f"{x:.3f}" for x in rat))
print("true PPC of the locking with exact phase:", round((np.i0(0.5) and (0.5 / 2 * (1 + 0.5 ** 2 / 8)) / np.i0(0.5)) ** 2, 4))
