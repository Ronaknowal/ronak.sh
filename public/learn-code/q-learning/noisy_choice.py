"""A two-state world in which one table's largest guess misleads a learner.

From A, "right" ends the episode with reward 0. "Left" pays 0 and leads to B, where every one
of ten options ends the episode with a noisy reward: mean -0.1, spread 1. So left is worth -0.1.
The shape of the world is an example of Sutton and Barto. 10,000 runs for every line;
`--save` writes noisy-choice.json for the drawing.
"""
import json
import sys
import numpy as np

RUNS, EPISODES, ALPHA, EPSILON = 10_000, 1000, 0.1, 0.1
METHODS = ("Q-learning", "SARSA", "expected SARSA", "double Q-learning")
LEFT = 0


def best(values, rng):
    ties = values == values.max(axis=1, keepdims=True)
    return (ties * (rng.random(values.shape) + 1e-12)).argmax(axis=1)


def act(values, epsilon, rng):
    explore = rng.random(len(values)) < epsilon
    return np.where(explore, rng.integers(values.shape[1], size=len(values)), best(values, rng))


def learn(method, rng, mean=-0.1, options=10, epsilon=EPSILON):
    """Share of runs that go left, and the average learned value of left, after every episode.
    epsilon = 1 tries everything evenly; expected SARSA then still averages with EPSILON."""
    row, tables = np.arange(RUNS), 2 if method == "double Q-learning" else 1
    QA, QB = np.zeros((tables, RUNS, 2)), np.zeros((tables, RUNS, options))
    went_left, value_left = np.zeros(EPISODES), np.zeros(EPISODES)
    for episode in range(EPISODES):
        a = act(QA.sum(axis=0), epsilon, rng)
        b = act(QB.sum(axis=0), epsilon, rng)
        left = a == LEFT
        i = rng.integers(tables, size=RUNS)                    # which table changes at A
        if method == "Q-learning":
            value = QB[0].max(axis=1)
        elif method == "SARSA":
            value = QB[0, row, b]
        elif method == "expected SARSA":
            value = (1 - EPSILON) * QB[0].max(axis=1) + EPSILON * QB[0].mean(axis=1)
        else:                                                  # table i names, the other values
            value = QB[1 - i, row, best(QB[i, row], rng)]
        QA[i, row, a] += ALPHA * (np.where(left, value, 0.0) - QA[i, row, a])
        j = rng.integers(tables, size=RUNS)                    # which table changes at B
        reward = rng.normal(mean, 1.0, RUNS)
        QB[j, row, b] += left * ALPHA * (reward - QB[j, row, b])
        went_left[episode], value_left[episode] = left.mean(), QA[:, :, LEFT].mean()
    return went_left, value_left


def main():
    seeds, saved = iter(np.random.SeedSequence(7509).spawn(13)), {}
    for mean in (-0.1, 0.1):
        print(f"left is worth {mean:+.1f}, right 0; epsilon {EPSILON}, step size {ALPHA}")
        print("                     goes left, episodes 46-50 / 996-1000     value of left after 50 / 1000")
        for method in METHODS:
            left, value = learn(method, np.random.default_rng(next(seeds)), mean)
            print(f"  {method:18s}{left[45:50].mean():14.0%}{left[-5:].mean():10.0%}{value[49]:+22.3f}{value[-1]:+9.3f}")
            saved[f"{method} {mean}"] = {"left": np.round(left, 4).tolist(), "value": np.round(value, 4).tolist()}

    print("\nevery choice made evenly at random, left is worth -0.1")
    print("                     value of left after 1000")
    for method in ("Q-learning", "expected SARSA", "double Q-learning"):
        _, value = learn(method, np.random.default_rng(next(seeds)), epsilon=1.0)
        print(f"  {method:18s}{value[-200:].mean():+14.3f}   (average over episodes 801 to 1000)")
        saved[f"{method} even"] = {"value": np.round(value, 4).tolist()}

    print("\nonly one option at B, so there is no largest guess; left is worth -0.1; Q-learning")
    for label, epsilon in (("epsilon 0.1", 0.1), ("evenly at random", 1.0)):
        _, value = learn("Q-learning", np.random.default_rng(next(seeds)), options=1, epsilon=epsilon)
        print(f"  {label:18s}{value[-200:].mean():+14.3f}   (average over episodes 801 to 1000)")
    if "--save" in sys.argv:
        with open("noisy-choice.json", "w") as file:
            json.dump(saved, file)


if __name__ == "__main__":
    main()
