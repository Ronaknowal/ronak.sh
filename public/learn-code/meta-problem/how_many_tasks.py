"""How many past people does it take before a learned rule beats the simple ones?

python how_many_tasks.py : 4,000 repeats for each number of past people. Errors of rules are exact.
"""
import numpy as np

from walkers import MU, SIGMA, SIGMA_TASK, avoidable_error, draw_people

ALONE = SIGMA**2 / 2


def fit_line(m, later):
    """Least squares across people: later mean = (1 - alpha) theta + alpha m. Works on the last axis."""
    mc = m - m.mean(axis=-1, keepdims=True)
    alpha = (mc * (later - later.mean(axis=-1, keepdims=True))).sum(axis=-1) / (mc**2).sum(axis=-1)
    return later.mean(axis=-1) - alpha * m.mean(axis=-1), alpha      # height at m = 0, slope


def line_error(height, alpha):
    """Avoidable error of the answer height + alpha m."""
    return (MU * (1 - alpha) - height) ** 2 + (1 - alpha) ** 2 * SIGMA_TASK**2 + alpha**2 * SIGMA**2 / 2


def estimate_spreads(walks, k=2):
    """Estimate centre and both spreads from all walks, then use the formula K / (K + K0)."""
    n = walks.shape[-1]
    person = walks.mean(axis=-1)
    within = walks.var(axis=-1, ddof=1).mean(axis=-1)
    between = np.maximum(person.var(axis=-1, ddof=1) - within / n, 0)
    return person.mean(axis=-1), between / (between + within / k)


if __name__ == "__main__":
    repeats = 4000
    print("best possible 1.5, person alone 4.5; median error [10% to 90% of repeats]")
    print("people  free line            two spreads          everyone             line worse than: alone everyone spreads | spreads worse than: alone everyone")
    for n_tasks in (3, 5, 10, 20, 50, 100, 300, 1000):
        out = []
        for part in range(8):                      # in parts, to keep memory small
            rng = np.random.default_rng([9100, n_tasks, part])
            _, s, q = draw_people(rng, repeats // 8 * n_tasks)
            s, q = s.reshape(-1, n_tasks, 2), q.reshape(-1, n_tasks, 5)
            walks = np.concatenate([s, q], axis=-1)
            free = line_error(*fit_line(s.mean(-1), q.mean(-1)))
            theta, alpha = estimate_spreads(walks)
            out.append([free, avoidable_error(theta, alpha), SIGMA_TASK**2 + (walks.mean((1, 2)) - MU) ** 2])
        free, spreads, everyone = np.concatenate(out, axis=1)
        cells = ["%.2f [%.2f to %.2f]" % (np.median(e), *np.quantile(e, [0.1, 0.9])) for e in (free, spreads, everyone)]
        share = lambda a, b: "%5.1f%%" % (100 * (a > b).mean())
        print(f"{n_tasks:6d}  " + "  ".join(f"{c:19s}" for c in cells),
              share(free, ALONE), share(free, everyone), share(free, spreads), "|", share(spreads, ALONE), share(spreads, everyone))
