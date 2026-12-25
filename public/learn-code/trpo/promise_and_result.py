"""What a step promises and what it gives, on the ski run. All numbers are exact."""
import numpy as np

from snow_ice import CARE, FAST, GAMMA, J, chance, chances, exact, kl, logit, slope


def surrogate_gain(old, new):
    """Old opinion, old visits, new choices."""
    _, A, d = exact(old)
    return d @ (chances(new, new) * A).sum(1)


def identity(old, new):
    """Old opinion, NEW visits, new choices."""
    _, A, _ = exact(old)
    return exact(new)[2] @ (chances(new, new) * A).sum(1)


def bounds(old, new):
    """The true gap between surrogate and return, then each step of the chain that caps it."""
    _, A, d_old = exact(old)
    d_new = exact(new)[2]
    Abar = (chances(new, new) * A).sum(1)             # expected old advantage of the new choices
    tv, factor, A_max = abs(new - old), GAMMA / (1 - GAMMA)**2, abs(A).max()
    return (surrogate_gain(old, new) - (J(new) - J(old)),
            abs(d_new - d_old).sum() * abs(Abar).max(),
            2 * factor * abs(Abar).max() * tv,        # the average TV is tv: same habit everywhere
            4 * factor * A_max * tv**2,
            4 * factor * A_max * kl(old, new))


def safest_move(old):
    """The new chance with the highest guaranteed return, and what is guaranteed."""
    c_pen = 4 * GAMMA / (1 - GAMMA)**2 * abs(exact(old)[1]).max()
    rate = surrogate_gain(old, old + 1e-3) / 1e-3     # the surrogate is a straight line in p
    low, high = old, old + 0.05 * (1 - old)
    for _ in range(200):                              # where the rising penalty eats the gain
        new = (low + high) / 2
        pull = rate - c_pen * (new - old) / (new * (1 - new))
        low, high = (new, high) if pull > 0 else (low, new)
    return new, rate * (new - old) - c_pen * kl(old, new), c_pen


if __name__ == "__main__":
    print("One step along the slope of the logit: new chance and change in return")
    print("start   slope" + "".join(f"{f'step {a:g}':>17s}" for a in (0.3, 1, 3, 10)))
    for p in (0.02, 0.2, 0.9):
        new = [chance(logit(p) + a * slope(p)) for a in (0.3, 1, 3, 10)]
        print(f"{p:5.2f}  {slope(p):+6.2f}" + "".join(f"   {q:.3f} {J(q) - J(p):+7.2f}" for q in new))

    print("After 200 steps:", end="")
    for p, a in ((0.02, 0.3), (0.2, 0.3), (0.9, 0.3), (0.2, 10)):
        q = p
        for _ in range(200):
            q = chance(logit(min(q, 1 - 1e-12)) + a * slope(q))
        print(f"  from {p} with {a}: {q:.3f}", end="")

    print("\n\nFrom 0.2: the identity, the true change and the surrogate")
    print("new p   identity       true  surrogate   visits to ice: counted, real")
    for new in (0.26, 0.5, 0.8, 1.0):
        print(f"{new:5.2f}  {identity(0.2, new):9.3f}  {J(new) - J(0.2):9.3f}  {surrogate_gain(0.2, new):9.3f}"
              f"            {exact(0.2)[2][1]:.2f}  {exact(new)[2][1]:.2f}")

    print("\nHow far the surrogate can be off: truth and the chain of caps")
    print("new p   true gap   step 1    step 2   with TV^2   with KL")
    for new in (0.26, 0.5):
        print(f"{new:5.2f}" + "{:11.3f}{:9.2f}{:10.2f}{:12.1f}{:10.1f}".format(*bounds(0.2, new)))

    new, promised, c_pen = safest_move(0.2)
    print(f"\nSafest move from 0.2 (c_pen = {c_pen:,.0f}): to {new:.4f}, promised {promised:.4f},"
          f" true {J(new) - J(0.2):.4f}")
    p, updates = 0.2, 0
    while p < 0.5:
        p, updates = safest_move(p)[0], updates + 1
    print(f"Updates of this kind until the chance reaches 0.5: {updates}")
