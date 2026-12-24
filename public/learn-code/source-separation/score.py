"""SDR and SI-SDR by hand, and three ways in which one number misleads."""
import csv

import numpy as np


def _pair(target, output):
    try:
        s, y = (np.asarray(v, float).ravel() for v in (target, output))
    except TypeError:
        raise ValueError("need two lists of real numbers") from None
    if len(s) == 0 or len(s) != len(y):
        raise ValueError(f"need two equally long, non-empty sounds, got {len(s)} and {len(y)} samples")
    if not (np.isfinite(s).all() and np.isfinite(y).all()):
        raise ValueError("a sample is not a finite number")
    if not s.any():
        raise ValueError("the target is silent, so SDR says nothing: report the level of the output instead")
    return s, y


def sdr(target, output):
    """10 log10( power of the target / power of the difference )"""
    s, y = _pair(target, output)
    error = ((s - y)**2).sum()
    return np.inf if error == 0 else 10 * np.log10((s**2).sum() / error)


def si_sdr(target, output):
    """The same after the target got its best level. No mean is removed here."""
    s, y = _pair(target, output)
    if not y.any():
        raise ValueError("the output is silent, so SI-SDR is undefined")
    a = (y @ s) / (s @ s)
    error, wanted = ((y - a * s)**2).sum(), a**2 * (s @ s)
    if error <= 1e-24 * (y @ y):
        return np.inf
    return -np.inf if wanted == 0 else 10 * np.log10(wanted / error)


def level(output):
    """Mean power in dB. 0 dB is a constant at full scale."""
    power = (np.asarray(output, float)**2).mean()
    return -np.inf if power == 0 else 10 * np.log10(power)


def show(score, target, output):
    try:
        return f"{score(target, output) + 0:.2f}"
    except ValueError as problem:
        return str(problem).split(",")[0]


if __name__ == "__main__":
    from sounds import FS, voice

    s, other = np.array([2, 2, -2, -2.0]), np.array([1, -1, 1, -1.0])
    x = s + other
    print("target", s, " mixture", x)
    for name, y in [("mixture", x), ("half of the other sound removed", s + other / 2),
                    ("the same at half level", (s + other / 2) / 2), ("silence", 0 * x)]:
        print(f"  {name:32s} SDR {show(sdr, s, y):>6}   SI-SDR {show(si_sdr, s, y)}")

    print("\nequally strong parts: mixture, then the mixture at half level")
    equal = s + 2 * other
    print("  SDR   ", show(sdr, s, equal), show(sdr, s, equal / 2))
    print("  SI-SDR", show(si_sdr, s, equal), show(si_sdr, s, equal / 2))

    print("\nnobody speaks")
    print("  SDR:", show(sdr, 0 * s, other / 10), f" level of the output: {level(other / 10):.1f} dB")

    print("\neverything above 3,000 Hz deleted, 20 generated voices")
    rows = []
    for seed in range(6100, 6120):
        v, hisses = voice(np.random.default_rng(seed), with_hisses=True)
        Z = np.fft.rfft(v)
        Z[np.fft.rfftfreq(len(v), 1 / FS) > 3000] = 0
        y = np.fft.irfft(Z, len(v))
        inside = np.concatenate([np.arange(a, b) for a, b in hisses]) if hisses else []
        rows.append([seed, sdr(v, y), sdr(v[inside], y[inside]) if len(inside) else ""])
    clip = np.array([r[1] for r in rows])
    hiss = np.array([r[2] for r in rows if r[2] != ""])
    print(f"  SDR of the whole clip: median {np.median(clip):.1f}, from {clip.min():.1f} to {clip.max():.1f}")
    print(f"  SDR of its hisses alone ({len(hiss)} clips have some): median {abs(np.median(hiss)):.1f},"
          f" never further than {np.abs(hiss).max():.4f} from 0")
    with open("score_clips.csv", "w", newline="") as f:
        csv.writer(f).writerows([["seed", "sdr_clip", "sdr_hisses"], *rows])
