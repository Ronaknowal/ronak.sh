"""How many singers fit? Every singer has a wish of their own; nothing connects them."""
from math import comb, log2

import numpy as np
from club import add, correct, free_error, read


def wrong_sign(n, d):
    """Voices of +-1/sqrt(d), wishes of +-1. A read is the wish plus (n-1)d fair +-1 steps over d."""
    steps = (n - 1) * d
    below = sum(comb(steps, u) for u in range(steps + 1) if 2 * u - steps < -d)
    tie = comb(steps, (steps - d) // 2) if (steps - d) % 2 == 0 and steps >= d else 0
    return (2 * below + tie) / 2 ** (steps + 1)


def best_correcting(n, d):
    """Best write strength, with the best volume for it."""
    return min((free_error(n, d, b, None).mean(), b) for b in np.arange(0.005, 1.001, 0.005))


def main():
    print("Yes/no wishes, 64 microphones, adding: chance that one loudspeaker gets the wrong answer")
    for n in (9, 17, 32, 65, 129):
        print(f"  {n:4d} singers  {100 * wrong_sign(n, 64):5.1f}%")
    print("Numbers kept, 64 microphones and 64 loudspeakers: desk", 64 * 64, " notebook 128 for each singer, equal at", 64 * 64 // 128)
    n = next(n for n in range(1, 999) if 128 * n > 64 * 64 * log2(n + 1))
    print(f"In bits, yes/no: the notebook needs 128 for each singer, a knob log2(n+1). Equal at about {n - 1} singers")

    d = 16
    print("\n16 microphones: mean squared error over all stored singers (silence: 1)")
    print("singers  adding  +volume  correcting  +volume  best strength and volume  (strength)")
    for n in (4, 8, 12, 16, 32, 64):
        both, b = best_correcting(n, d)
        print(f"{n:7d} {(n - 1) / d:7.3f} {(n - 1) / (n - 1 + d):8.3f} {free_error(n, d).mean():11.3f}"
              f" {free_error(n, d, 1.0, None).mean():8.3f} {both:13.3f} {b:22.3f}")

    curve = free_error(32, d)
    print("\n32 singers, correcting at full strength, by how many came after:")
    print("  " + "  ".join(f"{m}: {curve[m]:.2f}" for m in (0, 1, 3, 7, 15, 31)))
    print("  better than adding with the best volume for the newest", int((curve < 31 / 47).sum()))

    rng = np.random.default_rng(5)
    voices = rng.normal(size=(2000, 32, d))
    voices /= np.linalg.norm(voices, axis=-1, keepdims=True)
    wishes = rng.normal(size=(2000, 32, 4))
    drawn = lambda desk, c=1: ((c * read(desk, voices) - wishes) ** 2).mean((0, 2))
    print("\nCheck on 2,000 drawn evenings with 32 singers")
    print(f"  adding {drawn(add(voices, wishes)).mean():.3f}, with volume {drawn(add(voices, wishes), 16 / 47).mean():.3f}")
    by_age = drawn(correct(voices, wishes))[::-1]
    print(f"  correcting {by_age.mean():.3f}; by age " + "  ".join(f"{m}: {by_age[m]:.2f}" for m in (0, 1, 3, 7, 15, 31)))


if __name__ == "__main__":
    main()
