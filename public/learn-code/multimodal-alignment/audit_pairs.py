"""How many pairs are wrong? Count a random sample by hand and give an interval."""
from math import sqrt

import numpy as np
from scipy.stats import binomtest

from kitchen import HERE


def interval(wrong, checked, z=1.96):
    """Wilson interval for a share, as worked by hand in the lesson."""
    if type(wrong) is not int or type(checked) is not int or not 0 <= wrong <= checked or checked == 0:
        raise ValueError("need whole numbers with 0 <= wrong <= checked and checked > 0")
    share = wrong / checked
    below = 1 + z * z / checked
    centre = (share + z * z / (2 * checked)) / below
    half = z * sqrt(share * (1 - share) / checked + z * z / (4 * checked ** 2)) / below
    return max(0.0, centre - half), min(1.0, centre + half)


if __name__ == "__main__":
    for wrong, checked in [(6, 50), (0, 50), (204, 400)]:
        low, high = interval(wrong, checked)
        library = binomtest(wrong, checked).proportion_ci(method="wilson")
        print(f"{wrong:3d} wrong of {checked:3d}: {100 * low:.1f}% to {100 * high:.1f}%"
              f"   (SciPy {100 * library.low:.1f}% to {100 * library.high:.1f}%)")

    rng = np.random.default_rng([7000, 1])
    size, audits = 2000, 2000

    # Wrong pairs scattered over the collection: 12% of 2,000.
    wrong = np.zeros(size, bool)
    wrong[rng.choice(size, 240, replace=False)] = True
    counts = np.array([wrong[rng.choice(size, 50, replace=False)].sum() for _ in range(audits)])

    # The same share, but whole recordings are wrong: 120 of 1,000 recordings.
    bad = np.zeros(1000, bool)
    bad[rng.choice(1000, 120, replace=False)] = True
    clustered = np.array([10 * bad[rng.choice(1000, 5, replace=False)].sum() for _ in range(audits)])
    spread = np.array([bad[rng.choice(1000, 50, replace=False)].sum() for _ in range(audits)])

    def holds(found):
        return np.mean([interval(int(k), 50)[0] <= 0.12 <= interval(int(k), 50)[1] for k in found])

    print("\nTrue share of wrong pairs: 12%. How often does the interval contain it? (2,000 audits)")
    print(f"scattered errors, 50 random pairs                     {100 * holds(counts):.0f}%")
    print(f"whole recordings wrong, 10 clips from each of 5       {100 * holds(clustered):.0f}%")
    print(f"whole recordings wrong, 1 clip from each of 50        {100 * holds(spread):.0f}%")

    # Looking only at the pairs that some score finds suspicious.
    suspicion = wrong + rng.normal(0, 0.8, size)
    top = np.argsort(-suspicion)[:50]
    print(f"\nAmong the 50 most suspicious pairs {wrong[top].sum()} are wrong. True share in the collection: 12%.")
    np.savez_compressed(HERE / "audit_answers.npz", scattered=counts, clustered=clustered, spread=spread)
