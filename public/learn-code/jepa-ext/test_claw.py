"""Small checks of the machine and of the description search. Runs in about a second.
usage: python test_claw.py
"""
import sys
import claw, describe
import numpy as np

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
ok = True


def check(name, cond):
    global ok
    ok &= bool(cond); print(f"{'pass' if cond else 'FAIL'}  {name}")


# the hand trace of section 1
s = np.array([9.0, 0, 0, 0]); seen = []
for _ in range(3):
    s = s @ claw.A.T + claw.B; seen.append((round(float(s[0]), 4), round(float(s[0] + s[2]), 4)))
check(f"hand trace from rest at 9 with three pushes of +1: {seen}", seen == [(9.25, 9.0), (9.675, 9.1), (10.2225, 9.3925)])
check("a push does not move the claw in the same step", abs(claw.CLAW @ claw.B) < 1e-12)
check(f"one step later it moves the claw by {claw.CLAW @ claw.A @ claw.B:.2f} a unit", abs(claw.CLAW @ claw.A @ claw.B - 0.1) < 1e-12)

# the floor: gusts after the last push that can reach the claw cannot be undone
f = claw.floor(0.08)
check(f"floor at gust spread 0.08: {f:.4f} (1.887 x 0.08)", abs(f - 0.08 * np.sqrt(1 + 1.6 ** 2)) < 1e-12)
fac = [float(claw.CLAW @ np.linalg.matrix_power(claw.A, j) @ claw.GUST) for j in range(4)]
dead = float(np.sqrt(sum(v * v for v in fac)))
print(f"      practice 2, joystick dead for the last three steps: gust factors {', '.join(f'{v:.4f}' for v in fac)}; floor {dead:.4f} x the gust's spread")

# brute force of the floor on a short play: the best linear rule cannot beat it
rng = np.random.default_rng(1); n = 200000; s = np.zeros((n, 4)); s[:, 2] = 0.3 * rng.standard_normal(n)
q = None
for t in range(6):
    if t == 4:                                 # one unbounded push two steps before the drop cancels what is known
        drift = s @ np.linalg.matrix_power(claw.A, 2).T
        u = -(drift @ claw.CLAW) / (claw.CLAW @ claw.A @ claw.B)
        s = s @ claw.A.T + u[:, None] * claw.B
    else:
        s = s @ claw.A.T
    s = s + (0.08 * rng.standard_normal(n))[:, None] * claw.GUST if t >= 4 else s
miss = s @ claw.CLAW
check(f"simulated miss with one unbounded push two steps before the drop: {np.sqrt((miss ** 2).mean()):.4f} (floor {f:.4f})", abs(np.sqrt((miss ** 2).mean()) - f) < 0.002)

# the cells read back to positions
x, qq = np.array([8.0, 12.5, 16.0]), np.array([7.5, 12.0, 16.5])
h = claw.hand(claw.cells(x, qq, np.array([0.5, 0.5, 0.5])))
check("the hand-made pair reads trolley and claw back from the cells exactly", np.allclose(h, np.stack([x, qq], 1)))
check("the mean of a band's four cells is 0.5 wherever the trolley stands",
      np.allclose(claw.cells(np.linspace(7, 17, 5), np.linspace(7, 17, 5), np.full(5, 0.5))[:, 4:8].mean(1), 0.5))

# the loss from second moments equals the loss of a fitted forecaster, and D8's prediction
rng = np.random.default_rng(2)
F, U, S, L = claw.play(200, 30, 0.08, rng, claw.DRIFT["between"])
wh = describe.Whitener(F); Y = wh(F); mo = describe.Moments(Y, U)
check(f"three directions remain after whitening: {Y.shape[-1]}", Y.shape[-1] == 3)
Q, loss, n, _ = mo.exhaustive(2, step=3.0, keep=6)
Z = Y @ Q; md = describe.fit_forecaster(Z, U)
fl = lambda a: a.reshape(-1, a.shape[-1])
A1, A2, b, c = md; pred = fl(Z[:, 1:-1]) @ A1.T + fl(Z[:, :-2]) @ A2.T + U[:, 1:].reshape(-1, 1) * b + c
own = float((((fl(Z[:, 2:]) - pred) ** 2).mean(0) / fl(Z[:, 2:]).var(0)).mean())
check(f"loss from moments {loss:.6f} equals the fitted forecaster's {own:.6f}", abs(loss - own) < 1e-6 * max(1, own) + 1e-9)
ev, _ = mo.shares()
check(f"loss within 2% of the mean of the two lowest shares ({np.sort(ev)[:2].mean():.6f})", abs(loss / np.sort(ev)[:2].mean() - 1) < 0.02)
print("all passed" if ok else "SOME FAILED")
sys.exit(0 if ok else 1)
