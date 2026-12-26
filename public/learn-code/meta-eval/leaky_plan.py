"""Practice 6. A small report on fine-tuning with 5 noted days: which number of steps is best at the hill?

The plan below chooses the steps on the same 20 hill kiosks that it reports. 20 worlds."""
import numpy as np
from kiosks import fine_tuned, learn_habit, new_kiosks, past_notes, typical_miss

STEPS = [1, 2, 3, 5, 7, 10, 15, 20, 30, 50, 70, 100, 150, 200, 300, 500, 700, 1000]


def misses(kiosks, xs, chance, past):
    """One row for each kiosk, one column for each number of steps."""
    ys = kiosks.boxes(xs) + chance
    return np.array([typical_miss(fine_tuned(xs[:, :5], ys[:, :5], 0.2, s, past), 0.2, kiosks) for s in STEPS]).T


def main():
    reported = []
    for world in range(101, 121):
        past = {0.2: learn_habit(*past_notes(world), 0.2)}
        kiosks, xs, chance = new_kiosks(world, 420, purpose=6)
        table = misses(kiosks.changed("cold", 3), xs, chance, past)
        small = table[:20].mean(0)
        best = small.argmin()                 # chosen on these 20 kiosks ...
        reported.append(small[best])          # ... and reported on the same 20
    print(f"reported typical miss {np.mean(reported):.2f}")


if __name__ == "__main__":
    main()
