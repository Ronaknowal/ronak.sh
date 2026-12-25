"""A bandit chooses among eight policies while their pay changes. 300 runs side by side."""
import numpy as np

ARMS, EPISODES, RUNS, NOISE = 8, 1200, 300, 2.0

j = np.arange(ARMS)                                   # 0 plays for the score, 7 is the most curious
early, late = 2 + 4 * j / 7, 10 - 7 * j / 7           # made up: curiosity pays first, the plain policy later
change = 1 / (1 + np.exp(-(np.arange(EPISODES) - 500) / 40))[:, None]
CHANGING = (1 - change) * early + change * late
STILL = np.repeat(CHANGING[:1], EPISODES, 0)


def play(pay, window=None, random_arm=0.01, scale=1.0, rule="bandit", seed=7):
    """Mean pay of the chosen arm, per run and episode. window=None never forgets."""
    rng, run = np.random.default_rng(seed), np.arange(RUNS)
    total, count = np.zeros((RUNS, ARMS)), np.zeros((RUNS, ARMS))
    arms, returns = np.zeros((RUNS, EPISODES), int), np.zeros((RUNS, EPISODES))
    for t in range(EPISODES):
        if rule == "plain":
            arm = np.zeros(RUNS, int)
        elif rule == "random":
            arm = rng.integers(ARMS, size=RUNS)
        else:
            with np.errstate(divide="ignore", invalid="ignore"):
                score = total / count + np.sqrt(1 / count)
            score = np.where(count > 0, score, 1e18 + rng.random((RUNS, ARMS)))    # a count of 0 goes first
            arm = score.argmax(1)
            arm = np.where(rng.random(RUNS) < random_arm, rng.integers(ARMS, size=RUNS), arm)
        g = scale * (pay[t, arm] + NOISE * rng.standard_normal(RUNS))
        arms[:, t], returns[:, t] = arm, g
        total[run, arm] += g
        count[run, arm] += 1
        if window and t >= window:                    # the oldest episode leaves the window
            total[run, arms[:, t - window]] -= returns[:, t - window]
            count[run, arms[:, t - window]] -= 1
    return pay[np.arange(EPISODES), arms]


def line(name, x):
    m = x.mean(1)
    parts = (x[:, :400].mean(), x[:, 500:700].mean(), x[:, 700:].mean())
    print(f"{name:30s} {m.mean():5.2f} (+- {1.96 * m.std() / RUNS ** 0.5:.2f}) " + " ".join(f"{p:8.2f}" for p in parts))


if __name__ == "__main__":
    print("mean pay per episode              all episodes      1-400  501-700  701-1200")
    line("best arm at every moment", np.repeat(CHANGING.max(1)[None], RUNS, 0))
    line("always the plain arm", play(CHANGING, rule="plain"))
    line("a random arm", play(CHANGING, rule="random"))
    line("no window", play(CHANGING))
    for window in (20, 80, 160, 640):
        line(f"window {window}", play(CHANGING, window))
    line("window 160, half random", play(CHANGING, 160, random_arm=0.5))
    print("\nnothing changes")
    line("best arm", np.repeat(STILL.max(1)[None], RUNS, 0))
    line("no window", play(STILL))
    for window in (80, 160):
        line(f"window {window}", play(STILL, window))
    print("\nwindow 160, all returns multiplied (pay shown before multiplying)")
    for scale in (0.01, 1000):
        line(f"returns times {scale}", play(CHANGING, 160, scale=scale))
