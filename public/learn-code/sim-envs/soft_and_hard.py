"""How far does a soft contact move the ball from the exact world, and why?

One fixed policy keeps 100 balls in the air for 10 s. After the first 2 s we record how far z_top
is from 1 m whenever a ball is off the paddle. Every run has 100 physics steps per contact, so the
step is not the cause of what remains.
"""
import math
import numpy as np
from paddle_ball import CONTROL, G, KEEP, exact_motion, paddle_speed, rise_height, soft_contact, spring_step, speed_kept

POLICY = (0.45, 1.15, 0.4)
STARTS = np.random.default_rng(2026).uniform(0.6, 1.2, 100)


def choose(z, u, y, policy=POLICY):
    """Strike when the ball will arrive within policy[2] seconds, harder if it flies too low."""
    lands_in = (u + np.sqrt(np.maximum(u * u + 2 * G * np.maximum(z - y, 0), 0))) / G
    return np.where(lands_in < policy[2], policy[0] + policy[1] * (1 - rise_height(z, u)), -1.0)


def height_error(advance, hold_during_contact=False):
    z, u, y, paddle = STARTS.copy(), np.zeros(100), np.zeros(100), np.zeros(100)
    total, count = np.zeros(100), np.zeros(100)
    for step in range(200):
        wanted = choose(z, u, y)
        if hold_during_contact:                    # keep the old command until the ball has left
            wanted = np.where(z < y, paddle, wanted)
        paddle = paddle_speed(y, wanted)
        z, u, y = advance(z, u, y, paddle)
        if step >= 40:
            total += np.where(z > y, abs(rise_height(z, u) - 1), 0)
            count += z > y
    return 100 * np.mean(total / count)


def soft(contact_time, damping, gravity_in_contact=True):
    k, _ = soft_contact(contact_time)
    steps = math.ceil(100 * CONTROL / contact_time)
    h = CONTROL / steps

    def advance(z, u, y, paddle):
        for _ in range(steps):
            if not gravity_in_contact:
                u = np.where(z < y, u + h * G, u)
            z, u, y = spring_step(z, u, y, paddle, h, k, damping)
        return z, u, y
    return advance


def textbook_damping(contact_time):
    """Right for a spring that may also pull and for a world without gravity."""
    loss = -math.log(KEEP)
    return 2 * loss / contact_time


if __name__ == "__main__":
    print(f"exact contact: {height_error(lambda *s: exact_motion(*s, CONTROL)):.1f} cm\n")
    print("contact   damping     energy kept   error   ... with the old command      ... and without gravity")
    print("time      from        (1 m drop)            held until the ball leaves    during contact")
    for contact_time in (0.02, 0.005, 0.002):
        k, tuned = soft_contact(contact_time)
        for name, damping in (("textbook", textbook_damping(contact_time)), ("tuned", tuned)):
            kept = speed_kept(k, damping, contact_time) ** 2
            errors = [height_error(soft(contact_time, damping)),
                      height_error(soft(contact_time, damping), hold_during_contact=True),
                      height_error(soft(contact_time, damping, False), hold_during_contact=True)]
            print(f"{1000 * contact_time:>3.0f} ms    {name:<9}   {kept:.3f}       {errors[0]:4.1f} cm"
                  f"        {errors[1]:4.1f} cm                    {errors[2]:4.1f} cm", flush=True)
