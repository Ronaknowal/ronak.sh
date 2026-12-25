"""Tune one policy inside each of eight simulators, then score it in the exact world.

The policy has three numbers. For each tuning seed, 300 random settings play 16 episodes each and the
best mean reward wins. All simulators get the same settings and starting heights. The 400 test starts
are used only for the final score.
"""
import csv
import sys
import numpy as np
from paddle_ball import CONTROL, Physics, paddle_speed, reward_for
from soft_and_hard import choose

SEEDS = range(100, 120)
SETTINGS, EPISODES, SECONDS = 300, 16, 10.0
TEST_STARTS = np.random.default_rng(2026).uniform(0.6, 1.2, 400)
SIMULATORS = {
    "exact": Physics("exact"),
    "corrected, 2 ms": Physics("corrected", 0.002),
    "corrected, 10 ms": Physics("corrected", 0.010),
    "spring, speed first, 1 ms": Physics("spring", 0.001),
    "spring, speed first, 5 ms": Physics("spring", 0.005),
    "spring, speed first, 10 ms": Physics("spring", 0.010),
    "spring, move first, 1 ms": Physics("spring", 0.001, rule="move first"),
    "spring, move first, 5 ms": Physics("spring", 0.005, rule="move first"),
}


def play(physics, act, starts, control=CONTROL):
    """Mean reward per control step of every episode, and how far the paddle travelled (m)."""
    z, u, y = starts.copy(), np.zeros_like(starts), np.zeros_like(starts)
    total, travel, steps = np.zeros_like(starts), np.zeros_like(starts), round(SECONDS / control)
    for _ in range(steps):
        paddle = paddle_speed(y, act(z, u, y), control)
        z, u, y = physics.advance(z, u, y, paddle, control)
        total += reward_for(z, u)
        travel += np.abs(paddle) * control
    return total / steps, travel


def settings_for(seed):
    random = np.random.default_rng(seed)
    settings = np.stack([random.uniform(-1, 1, SETTINGS), random.uniform(0, 4, SETTINGS),
                         random.uniform(0.02, 0.4, SETTINGS)])
    return settings, random.uniform(0.6, 1.2, EPISODES)


def tune(physics, settings, starts, control=CONTROL):
    """Return the setting with the best mean reward inside `physics`."""
    numbers = np.repeat(settings, len(starts), axis=1)
    score, _ = play(physics, lambda z, u, y: choose(z, u, y, numbers), np.tile(starts, settings.shape[1]), control)
    return settings[:, score.reshape(-1, len(starts)).mean(axis=1).argmax()]


def middle_mean(values):
    """Interquartile mean: drop the lowest and highest quarter of the runs, average the rest."""
    values = np.sort(values, axis=-1)
    quarter = values.shape[-1] // 4
    return values[..., quarter:-quarter].mean(axis=-1)


def change_with_interval(scores, reference):
    """Difference of the two middle means; the 95% interval resamples whole seeds, both arms together."""
    picks = np.random.default_rng(0).integers(len(scores), size=(10_000, len(scores)))
    draws = middle_mean(scores[picks]) - middle_mean(reference[picks])
    return middle_mean(scores) - middle_mean(reference), *np.percentile(draws, [2.5, 97.5])


def run():
    exact, rows = SIMULATORS["exact"], []
    for seed in SEEDS:
        settings, starts = settings_for(seed)
        for name, physics in SIMULATORS.items():
            best = tune(physics, settings, starts)
            act = lambda z, u, y: choose(z, u, y, best)
            there, travel_there = play(physics, act, TEST_STARTS)
            here, travel_here = play(exact, act, TEST_STARTS)
            rows.append([name, seed, *best, there.mean(), here.mean(), travel_there.mean(), travel_here.mean()])
    with open("tuned_in_simulation.csv", "w", newline="") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow("simulator seed speed gain window score_there score_exact travel_there travel_exact".split())
        writer.writerows([[*row[:2], *(f"{v:.4f}" for v in row[2:])] for row in rows])


def floors():
    exact, noise = SIMULATORS["exact"], np.random.default_rng(1)
    down = play(exact, lambda z, u, y: -np.ones_like(z), TEST_STARTS)[0].mean()
    chance = play(exact, lambda z, u, y: noise.uniform(-1, 1, len(z)), TEST_STARTS)[0].mean()
    settings, starts = settings_for(SEEDS[0])
    settings[1] = 0.0                                          # one striking speed, whatever the height
    fixed = tune(exact, settings, starts)
    return down, chance, play(exact, lambda z, u, y: choose(z, u, y, fixed), TEST_STARTS)[0].mean()


def report():
    with open("tuned_in_simulation.csv") as file:
        rows = list(csv.DictReader(file))
    column = lambda name, key: np.array([float(row[key]) for row in rows if row["simulator"] == name])
    down, chance, fixed = floors()
    print("20 tuning seeds, 400 test starts. Score: mean reward per control step. Middle mean: interquartile mean.")
    print("Failed: in the exact world no better than random actions.\n")
    print(f"{'tuned in':<27} own     score in the exact world       change from 'exact'        failed   most paddle travel")
    print(f"{'':<27} score   middle mean (lowest, highest)  with 95% interval                   where it was tuned")
    for name in SIMULATORS:
        here = column(name, "score_exact")
        change, low, high = change_with_interval(here, column("exact", "score_exact"))
        interval = f"{change:+.3f} [{low:+.3f}, {high:+.3f}]" if name != "exact" else "reference"
        print(f"{name:<27} {middle_mean(column(name, 'score_there')):.3f}   {middle_mean(here):.3f}       ({here.min():.3f}, {here.max():.3f})"
              f"  {interval:<25}  {np.sum(here <= chance):>2} of 20   {column(name, 'travel_there').max():.3f} m")
    print(f"\nIn the exact world: paddle held down {down:.3f}, random actions {chance:.3f},"
          f" best single striking speed {fixed:.3f}")


if __name__ == "__main__":
    if "--report" not in sys.argv:                             # --report reads the saved scores
        run()
    report()
