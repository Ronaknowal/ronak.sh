"""One search for every arm: imagine many lists of pushes, keep the best, do the first push, plan again.

The search is the cross-entropy method with model predictive control, as taught in
Model-Based RL (Dreamer, MuZero, World Models). Every arm gets the same number of tries
(N_TRY), rounds (N_ROUND) and the same random numbers.
"""
import claw
import numpy as np

N_TRY, N_ROUND, N_KEEP, FIRST_SPREAD = 64, 3, 8, 0.6


def imagine(model, code_now, code_before, energy):
    """Returns a function: lists of pushes (plays, tries, steps) -> energy of each list (plays, tries).
    model = (A1, A2, b, c): code_{t+1} = A1 code_t + A2 code_{t-1} + b push_t + c, fed back into itself."""
    A1, A2, b, c = model

    def roll(pushes):
        z = np.broadcast_to(code_now[:, None], pushes.shape[:2] + code_now.shape[-1:]); zb = code_before[:, None]
        for h in range(pushes.shape[2]):
            z, zb = z @ A1.T + zb @ A2.T + pushes[:, :, h, None] * b + c, z
        return energy(z)                                  # the description forecast for the moment of the drop
    return roll


def search(roll, mean, noise, n_keep=N_KEEP):
    """mean: (plays, steps left), the plan carried over from the step before. noise: (rounds, plays, tries, steps).
    Returns the best list found and the energy it promises."""
    spread = np.full(mean.shape, FIRST_SPREAD)
    for r in range(noise.shape[0]):
        tries = np.clip(mean[:, None] + spread[:, None] * noise[r][:, :, :mean.shape[1]], -1, 1)
        tries[:, 0] = np.clip(mean, -1, 1)                # the plan so far is always one of the tries
        e = roll(tries); order = np.argsort(e, 1)[:, :n_keep]
        best = np.take_along_axis(tries, order[:, :, None], 1)
        mean, spread = best.mean(1), best.std(1) + 0.05
    return best[:, 0], np.take_along_axis(e, order[:, :1], 1)[:, 0]


def planner(encode, model, energy, noise, steps=claw.TIMER, n_keep=N_KEEP):
    """A policy for run(): at every step, describe the last two readings, search, give the first push."""
    plan = np.zeros((noise.shape[2], steps))

    def policy(t, reading_before, reading_now, state):
        best, promised = search(imagine(model, encode(reading_now, state), encode(reading_before, state), energy),
                                plan[:, t:], noise[t], n_keep)
        plan[:, t:] = best
        return best[:, 0], promised
    return policy
