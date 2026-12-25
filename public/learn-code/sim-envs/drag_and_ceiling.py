"""Paddle ball in a room: quadratic air drag and a ceiling, each with a test written first."""
import math
import numpy as np
from paddle_ball import G, KEEP, LIMIT, PaddleBall, checked, paddle_speed, reward_for

DRAG = 0.3                                     # 1/m: the air takes DRAG * u * |u| from the acceleration
CEILING = 1.1                                  # m


class PaddleBallInARoom(PaddleBall):
    def __init__(self, h=0.001, contact_time=0.02, drag=DRAG, ceiling=CEILING):
        super().__init__(h, contact_time)
        self.drag, self.ceiling = drag, ceiling

    def step(self, action):
        if self.clock >= LIMIT:
            raise RuntimeError("the episode is over: call reset()")
        paddle = float(paddle_speed(self.y, checked(action, ())))
        for _ in range(self.steps_per_action):
            sunk, u = self.y - self.z, self.u
            push = max(0.0, self.k * sunk - self.c * (u - paddle)) if sunk > 0 else 0.0
            sunk = self.z - self.ceiling
            push -= max(0.0, self.k * sunk + self.c * u) if sunk > 0 else 0.0
            self.u += self.h * (push - G - self.drag * u * abs(u))
            self.z += self.h * self.u
            self.y += self.h * paddle
        self.clock += 1
        return self.observation(), float(reward_for(self.z, self.u)), False, self.clock == LIMIT, {}


def test_drag_against_the_formula():
    """From rest: fall = ln(cosh(t sqrt(G DRAG))) / DRAG."""
    exact = 5.0 - math.log(math.cosh(0.8 * math.sqrt(G * DRAG))) / DRAG
    errors = []
    for h in (0.002, 0.001):
        env = PaddleBallInARoom(h, ceiling=math.inf)
        env.reset(seed=0)
        env.z = 5.0
        for _ in range(16):
            env.step(0.0)
        errors.append(env.z - exact)
    print(f"height after 0.8 s: {env.z:.4f} m, exact {exact:.4f} m; errors {errors[0]:+.5f}, {errors[1]:+.5f}")
    assert abs(errors[0]) < 0.01 and abs(errors[0] / errors[1] - 2) < 0.05


def test_ceiling_returns_the_right_speed():
    env = PaddleBallInARoom(0.0002, drag=0.0)
    env.reset(seed=0)
    env.z, env.u, env.y = 0.9, 4.0, 0.0
    hit = math.sqrt(4.0**2 - 2 * G * 0.2)
    top = -math.inf
    for _ in range(2):
        env.step(0.0)
        top = max(top, env.z)
    below = math.sqrt(env.u**2 - 2 * G * (env.ceiling - env.z))
    print(f"speed at the ceiling: {hit:.3f} m/s up, {below:.3f} m/s down, share {below / hit:.3f}")
    assert abs(below / hit - KEEP) < 0.02


def test_without_both_it_is_the_old_world():
    old, new = PaddleBall(), PaddleBallInARoom(drag=0.0, ceiling=math.inf)
    old.reset(seed=4), new.reset(seed=4)
    for i in range(LIMIT):
        assert np.array_equal(old.step(math.sin(i))[0], new.step(math.sin(i))[0])


def test_nonsense_is_still_refused():
    env = PaddleBallInARoom()
    env.reset(seed=0)
    for bad in (float("nan"), None, [0.1, 0.2]):
        try:
            env.step(bad)
        except (TypeError, ValueError):
            continue
        raise AssertionError(f"{bad!r} was accepted")


if __name__ == "__main__":
    for test in (test_drag_against_the_formula, test_ceiling_returns_the_right_speed,
                 test_without_both_it_is_the_old_world, test_nonsense_is_still_refused):
        test()
        print("passed", test.__name__)
