"""Noise reduction without training: measure the noise while nobody speaks, subtract its power everywhere."""
import csv

import numpy as np

from score import sdr
from sounds import back, mix, noise, table, voice

QUIET = slice(6, 44)                         # frames that lie wholly in the first 0.3 s, before the voice
HIGH = slice(75, 190)                        # rows from 3,000 to 7,560 Hz
ALPHAS = (0, 1, 2, 3, 4, 5, 6, 8)


def noise_power(Z):
    return (np.abs(Z[:, QUIET])**2).mean(axis=1, keepdims=True)


def subtraction_mask(Z, alpha, floor=0.0, estimate=None):
    """Mask that lowers each cell's power by alpha times the noise estimate, never below floor times it."""
    if not (alpha >= 0 and 0 <= floor <= 1):
        raise ValueError("alpha must not be negative and floor must lie between 0 and 1")
    P, E = np.abs(Z)**2, noise_power(Z) if estimate is None else estimate
    return np.minimum(np.sqrt(np.maximum(P - alpha * E, floor * E) / np.maximum(P, 1e-20)), 1)


def kept(M, Z1):
    """Voice power above 3,000 Hz after the mask, and before it."""
    P = np.abs(Z1[HIGH])**2
    return (M[HIGH]**2 * P).sum(), P.sum()


def clip(seed, kind, db, hiss_scale):
    rng = np.random.default_rng(seed)
    s = voice(rng, hiss_scale=hiss_scale)
    x, other = mix(s, noise(rng, kind, len(s)), db)
    fresh = noise(rng, kind, len(s)) * other.std()           # the same noise at another moment, alone
    return s, x, table(x), table(s), table(other), table(fresh)


def main():
    rows = []
    print("One setting at a time: hisses at 0.2, mixtures at 5 dB, 20 clips")
    for kind in ("white", "low"):
        clips = [clip(seed, kind, 5, 0.2) for seed in range(6100, 6120)]
        print(f"{kind} noise, mixture SDR {np.mean([sdr(c[0], c[1]) for c in clips]):.1f} dB")
        for floor in (0, 0.05):
            for alpha in (0, 1, 2, 4, 8):
                out = []
                for seed, (s, x, Z, Z1, Z2, F) in enumerate(clips, 6100):
                    M = subtraction_mask(Z, alpha, floor)
                    on_noise = subtraction_mask(F, alpha, floor, noise_power(Z))[5:-5, 8:-10]
                    P = np.abs(F[5:-5, 8:-10])**2
                    left = (P > alpha * noise_power(Z)[5:-5]).mean()
                    out.append([sdr(s, back(M * Z, len(s))), left, (on_noise**2 * P).sum() / P.sum(), *kept(M, Z1)])
                    rows.append(["sweep", kind, 0.2, 5, alpha, floor, seed, sdr(s, x), *out[-1]])
                m, total = np.mean(out, 0), np.sum(out, 0)
                print(f"  alpha {alpha} floor {floor:<4}  SDR {m[0]:4.1f}   cells left {m[1]:.3f} (rule {np.exp(-alpha):.3f})"
                      f"   noise {10 * np.log10(m[2]) + 0:5.1f} dB   voice kept above 3 kHz {total[3] / total[4]:4.0%}")

    print("\nalpha chosen on 16 other clips, floor 0; SDR in dB; share of the voice kept above 3 kHz")
    print("noise  hisses  mixture  alpha   subtraction      ratio mask from the true parts   won")
    for kind in ("white", "low"):
        for hiss_scale in (0.2, 0.4):
            for db in (0, 5, 10):
                chosen = [clip(seed, kind, db, hiss_scale) for seed in range(6400, 6416)]
                means = [np.mean([sdr(c[0], back(subtraction_mask(c[2], a) * c[2], len(c[0]))) for c in chosen]) for a in ALPHAS]
                alpha, out = ALPHAS[int(np.argmax(means))], []
                for seed in range(6100, 6120):
                    s, x, Z, Z1, Z2, _ = clip(seed, kind, db, hiss_scale)
                    M, ideal = subtraction_mask(Z, alpha), np.abs(Z1) / (np.abs(Z1) + np.abs(Z2) + 1e-12)
                    out.append([sdr(s, x), sdr(s, back(M * Z, len(s))), *kept(M, Z1), sdr(s, back(ideal * Z, len(s))), *kept(ideal, Z1)])
                    rows.append(["chosen", kind, hiss_scale, db, alpha, 0, seed, out[-1][0], out[-1][1], "", "", *out[-1][2:]])
                out = np.array(out)
                m, t = out.mean(0), out.sum(0)
                print(f"{kind:6s} {hiss_scale:4}    {m[0]:4.1f}      {alpha}     {m[1]:4.1f}  {t[2] / t[3]:4.0%}       {m[4]:4.1f}  {t[5] / t[6]:4.0%}"
                      f"                       {(out[:, 1] > out[:, 0]).sum()} of 20", flush=True)
    with open("subtract_noise.csv", "w", newline="") as f:
        csv.writer(f).writerows([["part", "noise", "hiss_scale", "mixture_db", "alpha", "floor", "seed", "sdr_mixture", "sdr", "cells_left",
                                  "noise_share_left", "high_kept", "high_all", "sdr_true_mask", "true_mask_high_kept", "true_mask_high_all"], *rows])


if __name__ == "__main__":
    main()
