"""Distributional backups on the kiln, and the two ways to squeeze the result into m numbers."""
import numpy as np
from kiln import BOLD, CRACK, GAMMA, SALES, exact_law, law, mean, quantile, sd, w1, w_inf


def backup(z_fired, z_raw):
    """The law at raw from the laws at the two next states: shrink, shift, mix."""
    return law(np.concatenate([-1 + GAMMA * z_fired[0], -1 + GAMMA * z_raw[0]]),
               np.concatenate([(1 - CRACK) * z_fired[1], CRACK * z_raw[1]]))


def project_c51(z, places):
    """Split every atom between the two fixed places around it. Atoms outside move to the edge."""
    gap = places[1] - places[0]
    inside = np.clip(z[0], places[0], places[-1])
    share = np.clip(1 - np.abs(inside[:, None] - places) / gap, 0, 1)      # one row per atom
    return places, z[1] @ share


def middle_levels(m):
    return (2 * np.arange(1, m + 1) - 1) / (2 * m)


def project_quantiles(z, m):
    """m atoms of equal weight at the quantiles of the middle levels."""
    return quantile(z, middle_levels(m)), np.full(m, 1 / m)


def project_huber(z, m, width):
    """The same with the quantile Huber loss: the place where its average slope is 0."""
    levels = middle_levels(m)
    low, high = np.full(m, z[0].min()), np.full(m, z[0].max())
    for _ in range(40):                                 # halve the interval
        x = (low + high) / 2
        u = z[0] - x[:, None]
        pull = (np.abs(levels[:, None] - (u < 0)) * np.clip(u / width, -1, 1)) @ z[1]
        low, high = np.where(pull > 0, x, low), np.where(pull > 0, high, x)
    return (low + high) / 2, np.full(m, 1 / m)


def settle(project, rounds=300):
    """Back up and project until the stored law at raw no longer moves. Glaze: always bold."""
    z_fired = project(law(*SALES[BOLD]))
    z_raw = project(law([0.0], [1.0]))
    for _ in range(rounds):
        z_raw = project(backup(z_fired, z_raw))
    return z_fired, z_raw


def main():
    truth = exact_law(lambda cracks: BOLD)
    print(f"exact law at raw, always bold: mean {mean(truth):.3f}, sd {sd(truth):.3f}")

    print("\nbackups from 'always 0' (distance to the exact law at raw)")
    z = law([0.0], [1.0])
    for k in range(7):
        print(f"  after {k}: {len(z[0]):2d} atoms, mean {mean(z):6.3f}, W1 {w1(z, truth):.3f}, "
              f"Winf {w_inf(z, truth):.1f}")
        z = backup(law(*SALES[BOLD]) if k else law([0.0], [1.0]), z)

    places = np.array([-5.0, 0.0, 5.0, 10.0])
    target = law([-1, 8], [0.5, 0.5])
    _, p = project_c51(target, places)
    print("\nC51 by hand: -1 and 8 on places -5, 0, 5, 10")
    print("  chances", np.round(p, 3), f"mean {p @ places:.2f}, variance {p @ places**2 - (p @ places)**2:.2f}"
          f" (before: {mean(target):.2f}, {sd(target)**2:.2f})")

    print("\nC51, settled   range        m   mean at raw   W1     mean of bold")
    for low, high, m in ((-10, 10, 5), (-10, 10, 11), (-10, 10, 21), (-10, 10, 51), (-10, 10, 201),
                         (-10, 8, 51), (-10, 5, 51), (0, 10, 51)):
        fired, raw = settle(lambda z: project_c51(z, np.linspace(low, high, m)))
        print(f"  {low:15d} to {high:2d} {m:6d} {mean(raw):10.3f} {w1(raw, truth):9.3f} {mean(fired):9.3f}")

    print("\nquantiles, settled   m   mean at raw   W1     atoms")
    for m in (2, 4, 8, 50, 200):
        _, raw = settle(lambda z: project_quantiles(z, m))
        print(f"  {m:20d} {mean(raw):10.3f} {w1(raw, truth):9.3f}    {np.round(raw[0], 2) if m < 9 else '...'}")

    levels = middle_levels(4)                           # one backup from exact next laws, two ways
    by_fired = -1 + GAMMA * quantile(law(*SALES[BOLD]), levels)
    by_raw = -1 + GAMMA * quantile(truth, levels)
    own = (1 - CRACK) * by_fired + CRACK * by_raw       # level by level: an average of places
    print("  one backup from exact next laws, m = 4")
    mixed = project_quantiles(backup(law(*SALES[BOLD]), truth), 4)
    print(f"    mixed, then quantiles:   {np.round(mixed[0], 2)}, W1 {w1(mixed, truth):.3f}")
    wrong = law(own, np.full(4, 0.25))
    print(f"    averaged level by level: {np.round(own, 2)}, W1 {w1(wrong, truth):.3f}")

    print("\nHuber width, 51 levels, settled   mean at raw   W1     bold")
    for width in (0, 0.05, 0.2, 1.0):
        fired, raw = settle(lambda z: project_huber(z, 51, width) if width else project_quantiles(z, 51), 25)
        print(f"  {width or 'no smoothing':>30} {mean(raw):10.3f} {w1(raw, truth):9.3f}    "
              f"levels 0.25, 0.75: {np.interp([0.25, 0.75], middle_levels(51), fired[0]).round(2)}")


if __name__ == "__main__":
    main()
