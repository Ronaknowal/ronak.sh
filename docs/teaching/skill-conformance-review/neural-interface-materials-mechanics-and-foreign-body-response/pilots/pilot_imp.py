"""Pilot B (design only): which impedance reading tells that the insulation has failed?

Simulated chronic microwire electrodes. Circuit per electrode (all values [choice]):
  Z = R_s(t) + Z_enc(t) + [ Z_tip(t) || Z_crack(t) || 1/(j w C_ins) ]
  Z_tip   = CPE(Q0 g(t), n) || R_ct / g(t)          (site; g = roughening by corrosion)
  Z_enc   = R_en(t) + (R_cell(t) || C_cell)          (encapsulation, the form of Sankar et al. 2014)
  Z_crack = R_sp + CPE(Q0 a(t), n)                   (metal exposed through damaged insulation)
Question at a check day: is a leak of at least 0.1 tip-areas present (a(d) >= 0.1)?
Electrodes with 0 < a(d) < 0.1 are left out of scoring. Half the electrodes get a leak.
Arms: one-number rules with a tuned threshold (tuned on seed+1000, scored on seed), and a
logistic rule on all log-magnitude and phase changes from day 1.
Usage: python pilot_imp.py <seed> [fmax_hz] [roughening factor, 1 = on, 0 = off]
"""
import sys
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
DAYS = np.array([1, 7, 14, 30, 60, 90, 120, 180])
N = 2000


def cpe(Q, n, w):
    return 1.0 / (Q * (1j * w) ** n)


def par(*zs):
    return 1.0 / sum(1.0 / z for z in zs)


CORR = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0  # 0 switches site roughening off


def simulate(seed, freqs):
    rng = np.random.default_rng(seed)
    w = 2 * np.pi * freqs[None, :]
    Q0 = 2e-9 * np.exp(0.3 * rng.standard_normal(N))
    nn = rng.uniform(0.8, 0.9, N)
    Rct0 = 20e6 * (2e-9 / Q0)
    Rs0 = rng.uniform(5e3, 20e3, N)
    Cins = rng.uniform(0.1e-9, 0.3e-9, N)
    Rpk = 100e3 * np.exp(0.6 * rng.standard_normal(N))
    tp = rng.uniform(7, 31, N)
    pl = rng.uniform(0.3, 0.7, N)
    leak = rng.random(N) < 0.5
    ton = np.where(leak, rng.uniform(14, 180, N), np.inf)
    amax = 0.5 * np.exp(0.7 * rng.standard_normal(N))
    tg = rng.uniform(10, 60, N)
    Rsp = rng.uniform(10e3, 50e3, N)
    rmax = CORR * rng.uniform(0.0, 0.8, N)
    tc = rng.uniform(30, 200, N)
    rsfac = rng.uniform(0, 0.14, N)
    Z = np.zeros((N, len(DAYS), len(freqs)), complex)
    A = np.zeros((N, len(DAYS)))
    for k, t in enumerate(DAYS):
        Ren = Rpk * (pl * (1 - np.exp(-t / 7)) + (1 - pl) * (t / tp) * np.exp(1 - t / tp))
        g = 1 + rmax * (1 - np.exp(-t / tc))
        a = np.where(t > ton, amax * (1 - np.exp(-(t - ton) / tg)), 0.0)
        A[:, k] = a
        c = lambda v: v[:, None]
        ztip = par(cpe(c(Q0 * g), c(nn), w), c(Rct0 / g))
        zins = 1 / (1j * w * c(Cins))
        zz = par(ztip, zins)
        has = a > 0
        zcr = c(Rsp) + cpe(c(np.maximum(Q0 * a, 1e-30)), c(nn), w)
        zz = np.where(c(has), par(zz, zcr), zz)
        zenc = c(Ren) + par(c(2 * Ren), 1 / (1j * w * 1e-9))
        Rs = Rs0 * (1 + rsfac * (1 - np.exp(-t / tc)))
        Z[:, k, :] = c(Rs) + zenc + zz
    noise = np.exp(0.03 * (rng.standard_normal(Z.shape) + 1j * rng.standard_normal(Z.shape)))
    return Z * noise, A


def readings(Z, freqs, k):
    """One-number readings at day index k (all from the electrode's own history)."""
    i1k = np.argmin(np.abs(freqs - 1000))
    m = np.abs(Z)
    ph = np.angle(Z, deg=True)
    r = {}
    r["1 kHz below day 1"] = -np.log(m[:, k, i1k] / m[:, 0, i1k])
    r["1 kHz fall from own peak"] = -np.log(m[:, k, i1k] / m[:, :k + 1, i1k].max(1))
    r["phase at 1 kHz, change"] = ph[:, k, i1k] - ph[:, 0, i1k]
    r["lowest frequency below day 1"] = -np.log(m[:, k, 0] / m[:, 0, 0])
    r["calendar"] = np.full(Z.shape[0], DAYS[k], float)
    return r


def features(Z, k):
    lm = np.log(np.abs(Z[:, k, :]) / np.abs(Z[:, 0, :]))
    dp = np.angle(Z[:, k, :]) - np.angle(Z[:, 0, :])
    X = np.hstack([lm, dp])
    return X


def tune_threshold(x, y):
    qs = np.quantile(x, np.linspace(0, 1, 201))
    best, bt, bi = -1, None, None
    for i, q in enumerate(qs):
        p = x >= q
        ba = 0.5 * (p[y].mean() + (~p[~y]).mean())
        if ba > best + 1e-12:
            best, bt, bi = ba, q, i
    return bt, best, bi


def bal(p, y):
    return 0.5 * (p[y].mean() + (~p[~y]).mean())


def logistic_fit(X, y, ridge=1e-3, iters=200):
    mu, sd = X.mean(0), X.std(0) + 1e-12
    Xs = np.hstack([(X - mu) / sd, np.ones((len(X), 1))])
    b = np.zeros(Xs.shape[1])
    for _ in range(iters):
        p = 1 / (1 + np.exp(-Xs @ b))
        W = p * (1 - p) + 1e-9
        H = Xs.T @ (Xs * W[:, None]) + ridge * np.eye(len(b))
        b -= np.linalg.solve(H, Xs.T @ (p - y) + ridge * b)
    return lambda Xn: np.hstack([(Xn - mu) / sd, np.ones((len(Xn), 1))]) @ b


if __name__ == "__main__":
    seed = int(sys.argv[1])
    fmax = float(sys.argv[2]) if len(sys.argv) > 2 else 1e4
    freqs = np.logspace(1, np.log10(fmax), 13)
    Zt, At = simulate(seed + 1000, freqs)
    Zs, As = simulate(seed, freqs)
    print(f"seed {seed}, tuning seed {seed + 1000}, f from 10 Hz to {fmax:.0f} Hz, roughening x {CORR}")
    i1k = np.argmin(np.abs(freqs - 1000))
    for k in range(1, len(DAYS)):
        yt_all, ys_all = At[:, k], As[:, k]
        keep_t = (yt_all == 0) | (yt_all >= 0.1)
        keep_s = (ys_all == 0) | (ys_all >= 0.1)
        yt, ys = yt_all[keep_t] >= 0.1, ys_all[keep_s] >= 0.1
        if yt.sum() < 20 or ys.sum() < 20:
            continue  # leaks start on day 14 at the earliest
        rt, rs = readings(Zt, freqs, k), readings(Zs, freqs, k)
        out = []
        for name in rt:
            thr, _, idx = tune_threshold(rt[name][keep_t], yt)
            out.append(f"{name} {bal(rs[name][keep_s] >= thr, ys):.3f}" + ("*" if idx in (0, 200) else ""))
        f = logistic_fit(features(Zt, k)[keep_t], yt.astype(float))
        st = f(features(Zt, k)[keep_t]); thr, _, _ = tune_threshold(st, yt)
        out.append(f"logistic all {bal(f(features(Zs, k)[keep_s]) >= thr, ys):.3f}")
        mag_change = np.median(np.abs(Zs[:, k, i1k]) / np.abs(Zs[:, 0, i1k]))
        print(f"day {DAYS[k]:3d} pos {ys.sum():4d} neg {(~ys).sum():4d} | median |Z1k| ratio {mag_change:.2f} | " + " | ".join(out))
    # day-1 scale
    print("day-1 median |Z| at 10 Hz, 1 kHz, top f (kOhm):",
          [round(float(np.median(np.abs(Zs[:, 0, i]))) / 1e3, 1) for i in (0, i1k, len(freqs) - 1)])
