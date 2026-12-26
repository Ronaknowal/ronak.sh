"""The claw machine: its equations, its twelve light cells, recorded play, and the exact floor.

State of the machine: (x, v, d, w) = trolley place, trolley speed, claw offset from the
trolley, speed of that offset. The claw hangs at q = x + d. One step with a push u in [-1, 1]:

    acc = -FRIC * v + PUSH * u          (+ back * d, if the hanging claw pulls the trolley)
    v'  = v + acc        x' = x + v'
    w'  = (1 - DAMP) * w - KAP * d - acc + gust
    d'  = d + w'

The world is invented. Everything is linear, so the best possible result can be worked out.
"""
import os
for _v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[_v] = "1"                      # one thread, set before NumPy is imported
import numpy as np

FRIC, PUSH, KAP, DAMP = 0.3, 0.25, 0.25, 0.15
GRAIN = 0.0005                                # noise on every cell, fresh each step
LO, HI, MID = 7.0, 17.0, 12.0                 # starts and goals lie between LO and HI
SLOPE = np.array([-0.5, -0.2, 0.2, 0.5])      # how the four cells of a band answer to position
LAMP_W = np.array([1.0, 0.8, 0.6, 0.4])       # how strongly each of four cells sees the one lamp
LAMP_AMP = 0.1
DRIFT = {"below": 0.002, "between": 0.008, "above": 0.03}   # spread of the lamp's wander per step
TIMER = 20
B = np.array([PUSH, PUSH, -PUSH, -PUSH])      # effect of the push
GUST = np.array([0.0, 0.0, 1.0, 1.0])         # where a gust enters
CLAW = np.array([1.0, 0.0, 1.0, 0.0])         # claw place = x + d


def matrix(back=0.0):
    """A with state' = A state + B u + GUST gust. back = 0 in the lesson's machine."""
    return np.array([[1, 1 - FRIC, back, 0],
                     [0, 1 - FRIC, back, 0],
                     [0, FRIC, 1 - KAP - back, 1 - DAMP],
                     [0, FRIC, -KAP - back, 1 - DAMP]], float)


A = matrix()


def cells(x, q, lamp, rng=None, grain=GRAIN):
    """Twelve readings: 4 cells on the lamp, 4 along the rail, 4 on the claw."""
    f = np.concatenate([LAMP_AMP * lamp[..., None] * LAMP_W,
                        0.5 + SLOPE * (x[..., None] - MID) / 12,
                        0.5 + SLOPE * (q[..., None] - MID) / 12], -1)
    return f if rng is None else f + grain * rng.standard_normal(f.shape)


def play(n, steps, sigma, rng, drift, back=0.0, grain=GRAIN, claw_grain=None):
    """Recorded play with random pushes, no goals. Returns readings (n, steps+1, 12), pushes (n, steps),
    states (n, steps+1, 4) and the lamp (n, steps+1)."""
    Am = matrix(back)
    s = np.zeros((n, 4)); s[:, 0] = rng.uniform(LO, HI, n)
    s[:, 2] = 0.3 * rng.standard_normal(n); s[:, 3] = 0.1 * rng.standard_normal(n)
    lamp = rng.uniform(0.2, 0.8, n); u = rng.uniform(-1, 1, n); hold = rng.integers(1, 6, n)
    S, U, L = [s], [], [lamp]
    for _ in range(steps):
        new = hold <= 0
        u = np.where(new, rng.uniform(-1, 1, n), u); hold = np.where(new, rng.integers(1, 6, n), hold) - 1
        u = np.where(s[:, 0] > HI + 0.5, -np.abs(u), u); u = np.where(s[:, 0] < LO - 0.5, np.abs(u), u)
        s = s @ Am.T + u[:, None] * B + (sigma * rng.standard_normal(n))[:, None] * GUST
        lamp = lamp + drift * rng.standard_normal(n)
        S.append(s); U.append(u); L.append(lamp)
    S, U, L = np.stack(S, 1), np.stack(U, 1), np.stack(L, 1)
    F = cells(S[..., 0], S[..., 0] + S[..., 2], L, rng, grain)
    if claw_grain is not None:                # practice: grainier cells on the claw
        F[..., 8:] += np.sqrt(max(claw_grain ** 2 - grain ** 2, 0.0)) * rng.standard_normal(F[..., 8:].shape)
    return F, U, S, L


def hand(f):
    """Two numbers chosen by a person: trolley place and claw place, read back from the cells."""
    inv = SLOPE / (SLOPE ** 2).sum() * 12
    return np.stack([MID + (f[..., 4:8] - 0.5) @ inv, MID + (f[..., 8:12] - 0.5) @ inv], -1)


def floor(sigma):
    """Least root mean square miss for any rule, even with a joystick without bound.
    A push does not move the claw in the same step (CLAW @ B = 0), so the last two gusts cannot be undone."""
    assert abs(CLAW @ B) < 1e-12
    late = CLAW @ A @ GUST                    # how far the gust before the last moves the claw at the drop
    return sigma * float(np.sqrt(1.0 + late ** 2))


def starts(n, rng):
    """n plays: where the trolley starts, the goal (at least 3 away), a small first swing."""
    x0 = rng.uniform(LO, HI, n); g = rng.uniform(LO, HI, n)
    while (bad := np.abs(g - x0) < 3).any():
        g[bad] = rng.uniform(LO, HI, bad.sum())
    before = np.zeros((n, 4)); before[:, 0] = x0
    before[:, 2] = 0.3 * rng.standard_normal(n); before[:, 3] = 0.1 * rng.standard_normal(n)
    return before, before @ A.T, g


if __name__ == "__main__":
    s = np.array([9.0, 0, 0, 0])
    print("three pushes of +1 from rest at 9: (trolley, claw) after each step")
    for t in range(3):
        s = s @ A.T + B
        print(f"  step {t + 1}: trolley {s[0]:.4f}  claw {s[0] + s[2]:.4f}")
    print(f"a push moves the claw in the same step by {CLAW @ B:.1f} and one step later by {CLAW @ A @ B:.2f} per unit")
    print(f"the gust before the last moves the claw at the drop by {CLAW @ A @ GUST:.2f}")
    print(f"floor: {floor(1.0):.4f} x the gust's spread; with spread 0.08: {floor(0.08):.4f}")
    print(f"mean of a band's four cells for a trolley at 8 and at 16: {cells(np.array(8.0), np.array(8.0), np.array(0.5))[4:8].mean():.4f} {cells(np.array(16.0), np.array(16.0), np.array(0.5))[4:8].mean():.4f}")
