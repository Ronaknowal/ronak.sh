"""Does taking each band's mean away help LDA? Corrected version: every arm gets settings chosen
for it on development voices. The first version used the settings of the 80 numbers for the 40 as well."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "2")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "2")
import numpy as np
from inside_the_vector import microphone_rows, microphone_set
from vectors import LDA, clips
from verify import equal_error, trials

SETS, SHRINKAGE, DIRECTIONS = range(7101, 7106), (.01, .05, .2), (10, 20, 30, 40, 60, 80)
ARMS = [(one, only) for one in (False, True) for only in (False, True)]
NAMES = {(False, False): "new microphone for each clip, means kept", (False, True): "new microphone for each clip, means removed",
         (True, False): "one microphone for each voice, means kept", (True, True): "one microphone for each voice, means removed"}


def keep(method, directions):
    """The same LDA with only its first directions."""
    method.weights = method.all[:, :directions]
    return method


def fit(train, only, shrinkage):
    method = LDA(train, 80, shrinkage, only)
    method.all = method.weights
    return method


def show(title, rows):
    rows = np.array(rows)
    print(f"{title:46s}{rows[:, 0].mean():6.1f}%{rows[:, 1].mean():7.1f}%{rows[:, 2].mean():9.1f}%    hard, by training set: "
          + " ".join(f"{x:.1f}" for x in rows[:, 1]), flush=True)


if __name__ == "__main__":
    tables = microphone_set()
    development, _ = clips(7201, 40, 10, 6)
    first, chosen = {}, {}
    print("Generated voices with fixed settings: these rates say nothing about real people.")
    print("Settings by the lowest development equal error rate, mean of five training sets")
    for arm in ARMS:
        one, only = arm
        grid = [(d, s) for d in DIRECTIONS if d <= (40 if only else 80) for s in SHRINKAGE]
        error = {g: [] for g in grid}
        fitted = {}
        for seed in SETS:
            train = clips(seed, 160, 12, 3, one)[0]
            for s in SHRINKAGE:
                fitted[seed, s] = fit(train, only, s)
                for d in [d for d, other in grid if other == s]:
                    score, claimed, true = trials(keep(fitted[seed, s], d)(development))
                    error[d, s].append(equal_error(score, claimed == true)[0])
        d, s = min(grid, key=lambda g: np.mean(error[g]))
        print(f"{NAMES[arm]:46s}{d:3d} directions, shrinkage {s}: {100 * np.mean(error[d, s]):.1f}%   (40 directions, 0.01: {100 * np.mean(error[40, .01]):.1f}%)", flush=True)
        chosen[arm] = [(fitted[seed, s], d) for seed in SETS]
        first[arm] = [(fitted[seed, .01], 40) for seed in SETS]
    for title, arms in (("Settings chosen for each arm", chosen), ("First version: 40 directions, shrinkage 0.01 in every arm", first)):
        print(f"\n{title}\n{'equal error rate, mean of five':46s}across   hard  careless")
        for arm in ARMS:
            show(NAMES[arm], [microphone_rows(keep(m, d), tables) for m, d in arms[arm]])
