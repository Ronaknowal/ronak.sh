"""A pump that is run until it fails. The estimate settles, but the usual error bars do not apply."""
import os

os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np

SURVIVE = 0.8                 # chance that the pump survives a day of running
TRUTH = 1 / (1 - SURVIVE)     # pi always runs; the return is the number of days run
LOGS = 400


def one_log(p_run, N, rng):
    """N episodes of a crew that runs with chance p_run each day and otherwise stops the pump."""
    fails_on = rng.geometric(1 - SURVIVE, N)      # day on which the pump would fail
    stops_on = rng.geometric(1 - p_run, N)        # day on which the crew would stop it
    ran_until_failure = fails_on < stops_on
    W = np.where(ran_until_failure, p_run ** -fails_on.astype(float), 0.0)  # pi never stops: ratio 0
    return W, fails_on


def second_moment(p_run):
    r = SURVIVE / p_run
    return (1 - SURVIVE) / SURVIVE * r * (1 + r) / (1 - r) ** 3 if r < 1 else np.inf


if __name__ == "__main__":
    print(f"true value {TRUTH:.0f}; each line summarises {LOGS} separate logs")
    for p_run in (0.9, 0.75, 0.5):
        print(f"\np_run = {p_run}: average of (W G)^2 = {second_moment(p_run):.0f}")
        print("      N   ordinary: median  5% to 95%      too low   weighted: median  5% to 95%")
        for N in (100, 1_000, 10_000, 100_000):
            O, E = np.empty(LOGS), np.empty(LOGS)
            for i in range(LOGS):
                W, G = one_log(p_run, N, np.random.default_rng([7505, round(100 * p_run), N, i]))
                O[i], E[i] = (W * G).mean(), (W * G).sum() / max(W.sum(), 1e-300)
            o, e = np.percentile(O, [5, 50, 95]), np.percentile(E, [5, 50, 95])
            print(f"{N:7d}{o[1]:15.2f}{o[0]:9.2f} to {o[2]:5.2f}{(O < TRUTH).mean():10.0%}{e[1]:15.2f}{e[0]:10.2f} to {e[2]:5.2f}")
