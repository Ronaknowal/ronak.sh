"""TD(0) on the repair desk: six step-size schedules, then jobs that are cut off."""
import json

import numpy as np

from predict import monte_carlo, next_value
from worlds import collect, repair_desk

SCHEDULES = {
    "1 / k": lambda k: 1 / k,
    "1 / k^0.7": lambda k: k ** -0.7,
    "10 / (9 + k)": lambda k: 10 / (9 + k),
    "always 0.1": lambda k: 0.1,
    "always 0.02": lambda k: 0.02,
    "1 / k^2": lambda k: 1 / k ** 2,
}
CHECKPOINTS = (10, 100, 1000, 3000)
RUNS = 200


def learn(sheets, size, schedule, checkpoints=(), cut_is_end=False):
    """One pass of TD(0); k counts the updates of each state."""
    V, N, kept = np.zeros(size), np.zeros(size), []
    for number, sheet in enumerate(sheets, start=1):
        last = len(sheet) - 1
        for t, (state, reward, after, terminated) in enumerate(sheet):
            N[state] += 1
            # The fault to compare with: a cut at the time limit is read as an end.
            ended = terminated or (cut_is_end and t == last)
            target = reward + next_value(V, after, ended)
            V[state] += schedule(N[state]) * (target - V[state])
        if number in checkpoints:
            kept.append(V.copy())
    return V, kept


if __name__ == "__main__":
    desk = repair_desk()
    truth = desk.exact_values(1.0)
    errors = {name: [] for name in SCHEDULES}
    for run in range(RUNS):
        desk.rng = np.random.default_rng(4000 + run)
        sheets = [collect(desk) for _ in range(max(CHECKPOINTS))]     # the same for every schedule
        for name, schedule in SCHEDULES.items():
            kept = learn(sheets, 4, schedule, CHECKPOINTS)[1]
            errors[name].append([float(np.sqrt(((V - truth) ** 2).mean())) for V in kept])
    print("median over 200 runs of the error (root mean square over the four states)")
    print("step at update k   " + "".join(f"{c:>8,}" for c in CHECKPOINTS) + "  jobs")
    for name, rows in errors.items():
        print(f"{name:19s}" + "".join(f"{m:8.2f}" for m in np.median(rows, axis=0)))
    print("middle half of the runs after 3,000 jobs")
    for name, rows in errors.items():
        low, high = np.percentile(np.array(rows)[:, -1], (25, 75))
        print(f"{name:19s}{low:8.2f} to {high:.2f}")
    with open("step_sizes.json", "w") as file:
        json.dump({n: np.round(r, 4).tolist() for n, r in errors.items()}, file, separators=(",", ":"))

    print("\nrecords cut after 4 steps, jobs from Post or Counter: mean of 100 runs")
    limited, schedule = repair_desk(limit=4), SCHEDULES["10 / (9 + k)"]
    rows = {"TD, cut read as an end": [], "TD, next value kept": [],
            "Monte Carlo, cut jobs left out": [], "Monte Carlo, cut read as an end": []}
    for run in range(100):
        limited.rng = np.random.default_rng(4500 + run)
        sheets = [collect(limited) for _ in range(3000)]
        finished = [sheet for sheet in sheets if sheet[-1][3]]
        rows["TD, cut read as an end"].append(learn(sheets, 4, schedule, cut_is_end=True)[0])
        rows["TD, next value kept"].append(learn(sheets, 4, schedule)[0])
        rows["Monte Carlo, cut jobs left out"].append(monte_carlo(finished, 4))
        rows["Monte Carlo, cut read as an end"].append(monte_carlo(sheets, 4))
    print(f"{'':33s}  Post Counter  Test   Fix")
    print(f"{'exact':33s}" + "".join(f"{v:6.2f}" for v in truth))
    for name, values in rows.items():
        print(f"{name:33s}" + "".join(f"{v:6.2f}" for v in np.mean(values, axis=0)))
