"""Learn the start theta and the trust alpha from past people only.

python two_loops.py : 20 runs with 1,000 past people each, scored on query walks and on support walks.
"""
import numpy as np

from walkers import MU, adapt, avoidable_error, draw_people


def learn(support, query, steps=4000, theta=8.0, alpha=0.5, eta_theta=0.5, eta_alpha=0.01,
          score_on="query", learn_alpha=True, trail=None):
    """The outer loop. Every step uses all past people."""
    m = support.mean(axis=1)
    target = (query if score_on == "query" else support).mean(axis=1)
    for step in range(steps):
        if trail is not None:
            trail.append((theta, alpha))
        phi = theta - alpha * (theta - m)          # inner loop, one step for each person
        e = phi - target                           # score on the chosen walks
        g_theta, g_alpha = (e * (1 - alpha)).mean(), (e * (m - theta)).mean()
        theta -= eta_theta * g_theta               # outer loop
        if learn_alpha:
            alpha -= eta_alpha * g_alpha
    return theta, alpha


def interval(values, rng, draws=10_000):
    """95% bootstrap interval of the mean, over runs."""
    picks = rng.integers(0, len(values), (draws, len(values)))
    return np.quantile(values[picks].mean(axis=1), [0.025, 0.975])


if __name__ == "__main__":
    print("best possible: theta 12, alpha 0.333, avoidable error 1.5; person alone 4.5; everyone 2.25")
    print("seed   query: theta alpha  error | support: theta alpha  error | alpha held at 1/3: support, query")
    rows = []
    for seed in range(9000, 9020):
        rng = np.random.default_rng(seed)
        _, support, query = draw_people(rng, 1000)
        by_query = learn(support, query)
        by_support = learn(support, query, score_on="support")
        held = [learn(support, query, alpha=1 / 3, score_on=s, learn_alpha=False)[0] for s in ("support", "query")]
        rows.append([avoidable_error(*by_query), avoidable_error(*by_support),
                     *(avoidable_error(t, 1 / 3) for t in held), *by_query, *by_support, *held])
        r = rows[-1]
        print(f"{seed}  {r[4]:12.3f} {r[5]:5.3f} {r[0]:6.3f} | {r[6]:14.3f} {r[7]:5.3f} {r[1]:6.3f} | {r[8]:.3f}, {r[9]:.3f}")
    rows = np.array(rows)
    print(f"\nscored on query walks: error {rows[:, 0].min():.3f} to {rows[:, 0].max():.3f}, median {np.median(rows[:, 0]):.3f}; "
          f"within 0.05 of 1.5 in {(rows[:, 0] < 1.55).sum()} of 20 runs")
    print(f"scored on support walks: smallest alpha {rows[:, 7].min():.4f}, error {rows[:, 1].min():.3f} to {rows[:, 1].max():.3f}")
    d = rows[:, 2] - rows[:, 3]
    low, high = interval(d, np.random.default_rng(1))
    print(f"alpha held at 1/3, error with theta from support minus error with theta from query: "
          f"mean {d.mean():.4f} [{low:.4f}, {high:.4f}]; largest error of either {rows[:, 2:4].max():.3f}")
