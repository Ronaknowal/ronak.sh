"""How much of the distance may a rule remove per step when its pushes are felt n steps late?"""
import numpy as np

from slide import DELTA_T, FULL_SPEED


def matrix(step_share, n, lag, strength=1.0):
    """One step of (distance, speed, pushes under way), as a matrix. No push limit."""
    fade = np.exp(-DELTA_T / lag) if lag > 0 else 0.0
    pull = FULL_SPEED * strength
    M = np.zeros((n + 2, n + 2))
    M[0, 0], M[0, 1], M[1, 1] = 1, -lag * (1 - fade), fade
    felt = (0, step_share / 4) if n == 0 else (n + 1, 1.0)      # where the felt push stands
    M[0, felt[0]] += -(DELTA_T - lag * (1 - fade)) * pull * felt[1]
    M[1, felt[0]] += (1 - fade) * pull * felt[1]
    if n:
        M[2, 0] = step_share / 4                                 # the newest push
        for i in range(3, n + 2):
            M[i, i - 1] = 1
    return M


def left_per_step(step_share, n, lag, strength=1.0):
    """What a swing is multiplied by per step in the long run. Below 1 it dies out."""
    return np.abs(np.linalg.eigvals(matrix(step_share, n, lag, strength))).max()


def largest_stable(n, lag, strength=1.0):
    low, high = 0.0, 4.0
    for _ in range(50):
        mid = (low + high) / 2
        low, high = (mid, high) if left_per_step(mid, n, lag, strength) < 1 else (low, mid)
    return low


if __name__ == "__main__":
    print("largest stable step share on a machine of strength 1")
    print("delay in steps         0      1      2      3      4")
    for lag in (0, 0.02, 0.05, 0.2):
        print(f"lag time {lag:4.2f} s    " + " ".join(f"{largest_stable(n, lag):6.3f}" for n in range(5)))
    formula = [2 * np.sin(np.pi / (2 * (2 * n + 1))) for n in range(5)]
    print("formula, no lag    " + " ".join(f"{k:6.3f}" for k in formula))
    print("\nfastest step share without lag time, and the share of a swing left per step")
    for n in range(4):
        ks = np.linspace(0.02, 1.2, 1181)
        r = [left_per_step(k, n, 0) for k in ks]
        print(f"  {n} steps late: {ks[int(np.argmin(r))]:.3f}, {min(r):.2f}")
    print("\nstep share 0.8, one step late: a swing keeps "
          f"{left_per_step(0.8, 1, 0.05):.3f} per step with lag time 0.05 s, {left_per_step(0.8, 1, 0):.3f} without")
    print(f"strength 2.5, three steps late: largest step share {largest_stable(3, 0, 2.5):.3f} without lag, "
          f"{largest_stable(3, 0.2, 2.5):.3f} with lag time 0.2 s")

    print("\nBy hand: no lag time, step share 0.8, full push 4 cm")
    for n in (0, 1):
        d, under_way, row, push_row = 20.0, [0.0] * n, [20.0], []
        for _ in range(12):
            push = max(-1.0, min(1.0, 0.8 * d / 4))
            under_way.append(push); push_row.append(push)
            d -= 4 * under_way.pop(0); row.append(d)
        print(f"  {n} late, distance: " + " ".join(f"{x:.2f}" for x in row))
        print("          pushes:   " + " ".join(f"{x:.2f}" for x in push_row))
