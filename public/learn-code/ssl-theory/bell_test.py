"""The bell test: is a cloud of outputs round and bell-shaped when seen from many sides?

python -B bell_test.py          values for simple clouds, and how often a batch is caught (NumPy, one thread, 10 to 30 minutes)
"""
import math
import os

os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np

T = np.linspace(-5, 5, 17)
BELL = np.exp(-T ** 2 / 2)


def bell_test(z, sides):
    """z: batch x outputs. sides: outputs x number of sides, columns of length 1."""
    seen = z @ sides                                            # the cloud from every side
    gap = np.zeros(sides.shape[1])
    for i in range(17):
        curve = np.exp(1j * T[i] * seen).mean(0)                # the average of a wave, one value for each side
        weight = BELL[i] * (T[1] - T[0]) * (.5 if i in (0, 16) else 1)
        gap += weight * abs(curve - BELL[i]) ** 2
    return gap.mean()


def bell_test_fast(z, sides):
    """The same number. T is evenly spaced and symmetric, so each wave follows from the one before."""
    seen = (z @ sides).astype(np.float32) * np.float32(T[1] - T[0])
    c1, s1 = np.cos(seen), np.sin(seen)
    c, s, gap = c1, s1, 0.0
    for i in range(1, 9):                                       # T[8] is 0, T[8 + i] is i steps
        weight = 2 * BELL[8 + i] * (T[1] - T[0]) * (.5 if i == 8 else 1)
        gap = gap + weight * ((c.mean(0) - BELL[8 + i]) ** 2 + s.mean(0) ** 2)
        c, s = c * c1 - s * s1, s * c1 + c * s1
    return float(gap.mean())


def random_sides(rng, outputs, count=256):
    sides = rng.standard_normal((outputs, count))
    return sides / np.linalg.norm(sides, axis=0)


def value(curve):
    """The test for one side and unlimited photographs; `curve` gives the average wave at t."""
    t = np.linspace(-5, 5, 20001)
    f = abs(curve(t) - np.exp(-t ** 2 / 2)) ** 2 * np.exp(-t ** 2 / 2)
    return float((f[1:] + f[:-1]).sum() / 2 * (t[1] - t[0]))


def flat(rng, batch, outputs, used, keep_total):
    """Bell-shaped in `used` directions, nothing in the others."""
    basis = np.linalg.qr(rng.standard_normal((outputs, used)))[0]
    return rng.standard_normal((batch, used)) @ basis.T * (math.sqrt(outputs / used) if keep_total else 1)


def islands(rng, batch, outputs):
    """Three tight clumps in the first two outputs, spread 1 and uncorrelated; bell-shaped noise in the others."""
    z = rng.standard_normal((batch, outputs))
    angle = 2 * np.pi * rng.integers(3, size=batch) / 3
    z[:, 0], z[:, 1] = math.sqrt(2) * np.cos(angle), math.sqrt(2) * np.sin(angle)
    return z


CASES = {
    "a pure bell cloud (false alarms)": lambda rng, b, d: rng.standard_normal((b, d)),
    "half the directions empty, total spread kept": lambda rng, b, d: flat(rng, b, d, d // 2, True),
    "a quarter empty, total spread kept": lambda rng, b, d: flat(rng, b, d, d - max(1, d // 4), True),
    "a quarter empty, the others keep spread 1": lambda rng, b, d: flat(rng, b, d, d - max(1, d // 4), False),
    "three islands in two of the outputs": islands,
}

if __name__ == "__main__":
    print("one side, unlimited photographs")
    for name, curve in (("everything at 0", lambda t: 1 + 0 * t), ("two clumps at -1 and +1", np.cos), ("a bell half as wide", lambda t: np.exp(-t ** 2 / 8)),
                        ("three islands, seen from a corner", lambda t: (np.exp(1j * t * math.sqrt(2)) + 2 * np.exp(-1j * t / math.sqrt(2))) / 3), ("the bell", lambda t: np.exp(-t ** 2 / 2))):
        print(f"   {name:36}{value(curve):.3f}")

    print("\nshare of batches above the limit; the limit is passed by 5% of as many other pure bell batches; 256 random sides for each batch")
    for outputs, batch, repeats in ((16, 128, 10_000), (64, 128, 10_000), (64, 1024, 1000)):
        rng = np.random.default_rng([outputs, batch])
        pure = [bell_test_fast(rng.standard_normal((batch, outputs)), random_sides(rng, outputs)) for _ in range(repeats)]
        limit = np.quantile(pure, .95)
        print(f"{outputs} outputs, batch {batch}, {repeats:,} batches: pure bell batches show {np.mean(pure):.4f} on average, limit {limit:.4f}", flush=True)
        for name, draw in CASES.items():
            got = np.array([bell_test_fast(draw(rng, batch, outputs), random_sides(rng, outputs)) for _ in range(repeats)])
            print(f"   {name:46}{(got > limit).mean():.3f}   average {got.mean():.4f}", flush=True)
