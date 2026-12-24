"""How good can a mask be when the true parts are known? Mixtures at 0 dB, 20 per kind, new seeds."""
import csv
import sys

import numpy as np

from score import si_sdr
from sounds import back, mix, noise, table, voice

WINDOWS = (80, 160, 320, 512, 1024, 2048)                    # 5 to 128 ms; the hop is a quarter


def two_voices(rng, semitones):
    pitch = rng.uniform(100, 160)
    return voice(rng, pitch=pitch), voice(rng, pitch=pitch * 2**(semitones / 12))


KINDS = {"white noise": lambda rng: (voice(rng), noise(rng, "white", 32000)),
         "low-heavy noise": lambda rng: (voice(rng), noise(rng, "low", 32000)),
         "voice, 7 semitones up": lambda rng: two_voices(rng, 7),
         "voice, same pitch": lambda rng: two_voices(rng, 0)}


def outputs(Z1, Z2):
    """Every output is a table; all but the last three are a mask times the mixture's table."""
    Z, a, b = Z1 + Z2, np.abs(Z1), np.abs(Z2)
    best = (Z1 * Z.conj()).real / np.maximum(np.abs(Z)**2, 1e-20)
    ratio = a / (a + b + 1e-12)
    return {"yes/no": (a > b) * Z, "magnitude ratio": ratio * Z, "power ratio": a**2 / (a**2 + b**2 + 1e-20) * Z,
            "best 0 to 1": best.clip(0, 1) * Z, "best real": best * Z,
            "ratio, true angle": ratio * np.abs(Z) * np.exp(1j * np.angle(Z1)),
            "true size, mixture's angle": a * np.exp(1j * np.angle(Z)),
            "complex": Z1 / np.where(Z == 0, 1, Z) * Z}


def main():
    rows = []
    for kind, make in KINDS.items():
        clips = [make(np.random.default_rng(seed)) for seed in range(6000, 6020)]
        print(f"\n{kind}: mean SI-SDR in dB")
        for N in WINDOWS:
            scores = []
            for seed, (s, other) in enumerate(clips, 6000):
                x, other = mix(s, other, 0)
                Z1, Z2 = table(s, N), table(other, N)
                p, q = np.abs(Z1)**2, np.abs(Z2)**2
                one = {"mixture": si_sdr(s, x), "shared %": 200 * np.minimum(p, q).sum() / (p + q).sum()}
                one |= {name: min(si_sdr(s, back(Y, len(s), N)), 200.0) for name, Y in outputs(Z1, Z2).items()}
                scores.append(one)
                rows += [[kind, N, seed, name, value] for name, value in one.items()]
            if N == WINDOWS[0]:
                print("  window  " + " | ".join(one))
            mean = [np.mean([one[name] for one in scores]) + 0 for name in one]
            print(f"  {N / 16:4.0f} ms  " + " | ".join("exact" if v > 150 else f"{v:.1f}" for v in mean), flush=True)
    with open("mask_limit.csv", "w", newline="") as f:
        csv.writer(f).writerows([["mixture", "window", "seed", "output", "value"], *rows])


if __name__ == "__main__":
    sys.exit(main())
