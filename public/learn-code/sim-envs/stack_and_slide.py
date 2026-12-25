"""Many contacts at once, and friction: two problems with known answers."""
import math
import numpy as np

G = 9.81


def sweep(force, count):
    """`count` sweeps over the contacts of a stack; force[i] acts below box i (weights of 1).

    Box i must not move, so force[i] has to carry its own weight and what box i + 1 presses down.
    One visit solves contact i alone, with its neighbours' forces as they are now.
    """
    n = len(force)
    for _ in range(count):
        for i in range(n):
            if i == 0:                                   # the floor below cannot move
                force[0] = max(0.0, 1.0 + (force[1] if n > 1 else 0.0))
            else:                                        # both boxes can move: split the error
                above = force[i + 1] if i + 1 < n else 0.0
                force[i] = max(0.0, (force[i - 1] + above) / 2)
    return force


def sweeps_needed(n, tolerance=0.01):
    force, exact = np.zeros(n), np.arange(n, 0, -1.0)
    count = 0
    while np.max(np.abs(force - exact) / exact) > tolerance:
        sweep(force, 1)
        count += 1
    return count


def slide(h, speed=1.0, friction=0.4):
    """A box slides on a level floor. Friction may stop it but never push it back."""
    x, v = 0.0, speed
    while v > 0:
        v = max(0.0, v - h * friction * G)
        x += h * v
    return x


def creep(smooth, slope=0.2, friction=0.4, h=1e-5, time=1.0):
    """Friction smoothed to friction * tanh(v / smooth): the box on a slope never quite stops."""
    v, down = 0.0, G * math.sin(slope)
    for _ in range(round(time / h)):
        v += h * (down - friction * G * math.cos(slope) * math.tanh(v / smooth))
    return v


if __name__ == "__main__":
    print("Stack of n equal boxes. The floor should carry n weights.")
    print(" n   after 10 sweeps from zero   sweeps until every force is within 1%")
    for n in (2, 5, 10, 20):
        print(f"{n:>2}   {sweep(np.zeros(n), 10)[0]:5.2f} of {n:<2}  ({sweep(np.zeros(n), 10)[0] / n:.0%})          {sweeps_needed(n)}")
    force = np.zeros(10)
    shares = []
    for step in range(1, 21):
        sweep(force, 10)
        shares.append(force[0] / 10)
    print("10 boxes, 10 sweeps per physics step, each step starts from the last answer:")
    print("   share after steps 1, 2, 5, 10, 20:", ", ".join(f"{shares[i - 1]:.0%}" for i in (1, 2, 5, 10, 20)))

    exact = 1 / (2 * 0.4 * G)
    print(f"\nA box at 1 m/s, friction 0.4, stops after {exact:.4f} m")
    for h in (0.02, 0.01, 0.002):
        print(f"   h = {1000 * h:>2.0f} ms: {slide(h):.4f} m")
    print("A box on a slope of 0.2 rad should stay where it is. With smoothed friction:")
    for smooth in (0.1, 0.01, 0.001):
        print(f"   smoothing speed {smooth:<5} m/s: it slides at {1000 * creep(smooth):.2f} mm/s")
