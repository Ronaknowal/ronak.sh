"""Pilot E2: bursts against a Gaussian rhythm with the identical expected spectrum.

Both rhythms are a 20 Hz kernel (Gaussian envelope, FWHM D ms) convolved with a driving
sequence: sparse +-1 impulses at rate r per second (bursts) or white Gaussian noise of the
same variance per sample (the Gaussian rhythm). Their expected power spectra are identical
(r * |B(f)|^2). Background: 1/f^chi Gaussian noise. fs = 1000 Hz, trials of 1 s cut from the
middle of 3 s so that wavelet edges do not reach the kept second.
Seeds 1-3 only (pilot). Nothing here is printed on the page.
"""
import sys, time
import numpy as np
from scipy.signal import fftconvolve

sys.stdout.reconfigure(encoding="utf-8")
FS = 1000
F0 = 20.0
GEN_S, KEEP = 3.0, (1000, 2000)
FREQS = np.arange(15, 30)  # 15-29 Hz, 1 Hz steps
NCYC = 7.0


def kernel(dur_ms):
    sig = dur_ms / 1000 / (2 * np.sqrt(2 * np.log(2)))
    t = np.arange(-4 * sig, 4 * sig + 1 / FS, 1 / FS)
    return np.exp(-t ** 2 / (2 * sig ** 2)) * np.cos(2 * np.pi * F0 * t)


def background(rng, n, chi):
    f = np.fft.rfftfreq(n, 1 / FS)
    amp = np.zeros_like(f)
    amp[1:] = f[1:] ** (-chi / 2)
    z = (rng.standard_normal(f.size) + 1j * rng.standard_normal(f.size)) * amp
    x = np.fft.irfft(z, n)
    return x


def morlet_power(x):
    out = []
    for f in FREQS:
        sig = NCYC / (2 * np.pi * f)
        t = np.arange(-5 * sig, 5 * sig + 1 / FS, 1 / FS)
        w = np.exp(-t ** 2 / (2 * sig ** 2)) * np.exp(2j * np.pi * f * t)
        w /= np.sqrt(np.sum(np.abs(w) ** 2))
        out.append(np.abs(fftconvolve(x, w, mode="same")) ** 2)
    return np.array(out)  # freqs x time


def band_power_ref(n_sig_trials, rng, kern, chi):
    """Scale factors so that rhythm and background have unit power in 15-29 Hz."""
    n = int(GEN_S * FS)
    f = np.fft.rfftfreq(n, 1 / FS)
    sel = (f >= 15) & (f <= 29)
    b = np.mean([np.sum(np.abs(np.fft.rfft(background(rng, n, chi)))[sel] ** 2) for _ in range(n_sig_trials)])
    g = np.mean([np.sum(np.abs(np.fft.rfft(fftconvolve(rng.standard_normal(n), kern, mode="same")))[sel] ** 2)
                 for _ in range(n_sig_trials)])
    return b, g


def session(rng, kind, n_tr, rate, dur_ms, snr, chi, scales):
    kern = kernel(dur_ms)
    b_ref, g_ref = scales
    n = int(GEN_S * FS)
    trials = []
    for _ in range(n_tr):
        if kind == "gauss":
            drive = rng.standard_normal(n) * np.sqrt(rate / FS)
        else:
            drive = np.zeros(n)
            hits = rng.random(n) < rate / FS
            drive[hits] = rng.choice([-1.0, 1.0], hits.sum())
        rhythm = fftconvolve(drive, kern, mode="same") / np.sqrt(g_ref * rate / FS)
        bg = background(rng, n, chi) / np.sqrt(b_ref)
        x = np.sqrt(snr) * rhythm + bg
        trials.append(x)
    return np.array(trials)


def measures(trials):
    P = np.array([morlet_power(x)[:, KEEP[0]:KEEP[1]] for x in trials])  # tr x f x t
    med = np.median(P, axis=(0, 2))  # per frequency, whole session
    thr = 6 * med
    band = P.mean()
    i20 = list(FREQS).index(20)
    share = np.mean(P[:, i20, :] > thr[i20])
    ratio = np.mean(P[:, i20, :]) / np.median(P[:, i20, :])
    # events: local maxima in (f, t) above 6x median, Shin-style
    ev = 0
    for tr in P:
        Z = tr / med[:, None]
        core = Z[1:-1, 1:-1]
        m = (core > 6)
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                if di == 0 and dj == 0:
                    continue
                m &= core >= Z[1 + di:Z.shape[0] - 1 + di, 1 + dj:Z.shape[1] - 1 + dj]
        ev += m.sum()
    # long-window spectrum, averaged: peak width (FWHM in Hz) of band-limited excess
    spec = np.mean(np.abs(np.fft.rfft(trials[:, KEEP[0]:KEEP[1]] * np.hanning(1000), axis=1)) ** 2, axis=0)
    return dict(band=band, share=share, ratio=ratio, events_per_trial=ev / len(trials), spec=spec)


def main():
    t0 = time.process_time()
    chi = 2.0
    rows = []
    for seed in (1, 2, 3):
        for dur in (150,):
            rng = np.random.default_rng(seed)
            scales = band_power_ref(40, rng, kernel(dur), chi)
            for rate in (1.5, 6.0, 25.0):
                for snr in (4.0, 1.0, 0.25):
                    res = {}
                    for kind in ("bursts", "gauss"):
                        res[kind] = measures(session(rng, kind, 40, rate, dur, snr, chi, scales))
                    sb, sg = res["bursts"]["spec"], res["gauss"]["spec"]
                    f = np.fft.rfftfreq(1000, 1 / FS)
                    sel = (f >= 15) & (f <= 29)
                    rows.append((seed, dur, rate, snr,
                                 res["bursts"]["band"] / res["gauss"]["band"],
                                 sb[sel].sum() / sg[sel].sum(),
                                 res["bursts"]["share"], res["gauss"]["share"],
                                 res["bursts"]["ratio"], res["gauss"]["ratio"],
                                 res["bursts"]["events_per_trial"], res["gauss"]["events_per_trial"]))
                    print("seed %d D %d r %.1f snr %.2f | band b/g %.3f spec b/g %.3f | share>6med b %.4f g %.4f (1/64=%.4f)"
                          " | mean/med b %.3f g %.3f (1/ln2=%.3f) | events/trial b %.2f g %.2f" %
                          (rows[-1][:4] + rows[-1][4:] [:4] + (1 / 64,) + rows[-1][8:10] + (1 / np.log(2),) + rows[-1][10:]),
                          flush=True)
    print("processor s %.1f" % (time.process_time() - t0))


if __name__ == "__main__":
    main()
