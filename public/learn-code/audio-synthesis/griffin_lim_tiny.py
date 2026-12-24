"""Griffin-Lim on four samples that lie in a circle: every number can be checked by hand."""
import numpy as np

w = np.array([0, 0.5, 1, 0.5])                     # window of 4, hop 2, two frames


def table(x):
    return np.stack([np.fft.fft(w * np.roll(x, -2 * m)) for m in (0, 1)])


def back(Z):
    total, weight = np.zeros(4), np.zeros(4)
    for m in (0, 1):
        total += np.roll(w * np.fft.ifft(Z[m]).real, 2 * m)
        weight += np.roll(w * w, 2 * m)
    return total / weight


def one_round(x, target):
    Z = table(x)
    size = np.abs(Z)
    angle = np.where(size > 1e-12, Z / np.maximum(size, 1e-12), 1)   # a zero has no angle: use 0
    return back(target * angle)


def gap(x, target):
    return ((np.abs(table(x)) - target) ** 2).sum()


if __name__ == "__main__":
    np.set_printoptions(precision=3, suppress=True)
    target = np.abs(table(np.array([0, 2, 1, 2.0])))
    print("targets, frame 0:", target[0], "  frame 1:", target[1])
    for start in ([0, 1, 0, 0], [1, 0, 1, 0]):
        x = np.array(start, float)
        print("\nstart", start)
        for r in range(9):
            print(f"  round {r}: {np.array2string(x + 0.0):28} gap {gap(x, target):.3f}")
            x = one_round(x, target)

    rng, reached, rises = np.random.default_rng(1), 0, 0
    for _ in range(300):
        x, before = rng.normal(size=4), np.inf
        for _ in range(100):
            now = gap(x, target)
            rises += now > before + 1e-9
            before, x = now, one_round(x, target)
        reached += gap(x, target) < 1e-6
    print(f"\n300 random starts: {reached} reach gap 0, {rises} rises in all rounds")

    rng, same = np.random.default_rng(0), 0
    for _ in range(200):
        x = np.array([1, 0, 1, 0]) + rng.normal(size=4) * 0.1
        for _ in range(40):
            x = one_round(x, target)
        same += np.allclose(x, [1, 0.5, 1.5, 0.5], atol=1e-3)
    print(f"200 starts near [1, 0, 1, 0]: {same} end at [1, 0.5, 1.5, 0.5]")
