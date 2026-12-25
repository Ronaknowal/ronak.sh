"""Two extra checks. (1) Why does a fixed policy fail at short control intervals when the contact is soft?
(2) What can tuning learn from the simulator "move first, 5 ms"?"""
import numpy as np
from paddle_ball import Physics, paddle_speed, reward_for
from soft_and_hard import choose
from tuned_in_simulation import SIMULATORS, play, settings_for

STARTS = np.random.default_rng(7).uniform(0.6, 1.2, 100)
INTERVALS = (0.0125, 0.025, 0.05, 0.1, 0.2, 0.4)


def scores(physics, control, hold=False):
    """Mean reward per control step for each start. hold: keep the old action until the ball has left."""
    z, u, y, paddle, total = STARTS.copy(), *np.zeros((4, len(STARTS)))
    for _ in range(round(10 / control)):
        wanted = choose(z, u, y)
        if hold:
            wanted = np.where(z < y, paddle, wanted)
        paddle = paddle_speed(y, wanted, control)
        z, u, y = physics.advance(z, u, y, paddle, control)
        total += reward_for(z, u)
    return total / round(10 / control)


def check_intervals():
    soft = Physics("spring", 0.0005)
    worlds = ((Physics("exact"), False), (Physics("spring", 0.0025), False), (soft, False), (soft, True))
    print("1. One fixed policy, 100 starts: mean reward (standard deviation over starts)")
    print("control    exact         soft contact, soft contact, 0.5 ms steps,")
    print("interval   contact       2.5 ms steps  0.5 ms steps  old action held")
    for control in INTERVALS:
        row = [scores(physics, control, hold) for physics, hold in worlds]
        print(f"{1000 * control:>5g} ms   " + "  ".join(f"{s.mean():.3f} ({s.std():.2f})" for s in row), flush=True)


def check_random_settings():
    own, exact = [], []
    for seed in range(100, 105):
        settings, starts = settings_for(seed)
        numbers, many = np.repeat(settings, len(starts), axis=1), np.tile(starts, settings.shape[1])
        for name, rows in (("spring, move first, 5 ms", own), ("exact", exact)):
            score, _ = play(SIMULATORS[name], lambda z, u, y: choose(z, u, y, numbers), many)
            rows.append(score.reshape(-1, len(starts)).mean(axis=1))
    print("\n2. The 1,500 random settings of tuning seeds 100 to 104")
    print(f"   in 'spring, move first, 5 ms': best {np.max(own):.3f}, mean {np.mean(own):.3f}")
    print(f"   in the exact world: mean {np.mean(exact):.3f}")


if __name__ == "__main__":
    check_intervals()
    check_random_settings()
