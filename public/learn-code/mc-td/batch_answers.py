"""Replay the same sheets until nothing changes: two methods, two answers."""
import json

import numpy as np

from predict import monte_carlo, next_value, returns
from worlds import COUNTER, FIX, POST, TEST


def finished_sheet(start, failures):
    sheet = [(start, 1 if start == POST else 0, TEST, False)]
    for _ in range(failures):
        sheet += [(TEST, 1, FIX, False), (FIX, 2, TEST, False)]
    return sheet + [(TEST, 1, None, True)]


def counted_model(sheets, size):
    """Shares of moves and mean rewards, straight from the sheets."""
    N, moves, rewards = np.zeros(size), np.zeros((size, size)), np.zeros(size)
    for sheet in sheets:
        for state, reward, after, terminated in sheet:
            N[state] += 1
            rewards[state] += reward
            if not terminated:
                moves[state, after] += 1
    seen = N > 0
    P, r = np.zeros((size, size)), np.zeros(size)
    P[seen], r[seen] = moves[seen] / N[seen, None], rewards[seen] / N[seen]
    return P, r, seen


def batch_td(sheets, size, gamma=1.0):
    """The exact values of the counted model."""
    P, r, seen = counted_model(sheets, size)
    V = np.linalg.solve(np.eye(size) - gamma * P, r)
    return np.where(seen, V, np.nan)


def replay_td(sheets, size, alpha, passes, gamma=1.0):
    """The same answer the slow way: add up all TD errors, then update."""
    V = np.zeros(size)
    for _ in range(passes):
        change = np.zeros(size)
        for sheet in sheets:
            for state, reward, after, terminated in sheet:
                change[state] += reward + gamma * next_value(V, after, terminated) - V[state]
        V += alpha * change
    return V


def least_squared_td_error(sheets, size, gamma=1.0):
    """Choose V to make the sum of squared TD errors as small as possible."""
    rows, rewards = [], []
    for sheet in sheets:
        for state, reward, after, terminated in sheet:
            row = np.zeros(size)
            row[state] += 1
            if not terminated:
                row[after] -= gamma
            rows.append(row)
            rewards.append(reward)
    return np.linalg.lstsq(np.array(rows), np.array(rewards, float), rcond=None)[0]


def two_sums(sheets, V):
    gaps = sum((G - V[step[0]]) ** 2 for s in sheets for step, G in zip(s, returns(s)))
    errors = sum((r + next_value(V, a, end) - V[s]) ** 2 for sheet in sheets for s, r, a, end in sheet)
    return gaps, errors


def errors_at_post(jobs, sets, post, fail_post, fail_counter, seed):
    """Estimates at Post from many fresh piles of sheets."""
    rng = np.random.default_rng(seed)
    found = []
    for _ in range(sets):
        from_post = rng.random(jobs) < post
        fail = np.where(from_post, fail_post, fail_counter)
        failures = rng.geometric(1 - fail) - 1            # failed tests before the pass
        if not from_post.any():
            continue                                      # nobody came by post
        mc = 2 + 3 * failures[from_post].mean()
        td = 1 + 1 + 3 * failures.sum() / jobs            # 1 hour + the counted value of Test
        found.append((mc, td))
    return np.array(found)


if __name__ == "__main__":
    sheets = [finished_sheet(POST, 0)] + [finished_sheet(COUNTER, k) for k in (1, 0, 2, 0, 0, 3, 0)]
    answers = {"Monte Carlo": monte_carlo(sheets, 4), "TD(0)": batch_td(sheets, 4),
               "least squared TD error": least_squared_td_error(sheets, 4)}
    print("                          Post Counter   Test    Fix   gaps to returns   TD errors")
    for name, V in answers.items():
        gaps, errors = two_sums(sheets, V)
        print(f"{name:23s}" + "".join(f"{v:7.3f}" for v in V) + f"{gaps:14.1f}{errors:15.1f}")
    print("TD(0), 5,000 replays   " + "".join(f"{v:7.3f}" for v in replay_td(sheets, 4, 0.02, 5000)))

    saved = {}
    print("\ntypical error at Post (root mean square), Monte Carlo and TD")
    for shop, settings, truth in (("state is enough, 1 job in 8 by post", (1 / 8, 0.5, 0.5), 5.0),
                                  ("arrival matters, half by post", (0.5, 0.6, 0.4), 6.5)):
        print(shop)
        for i, (jobs, sets) in enumerate(((5, 2000), (20, 2000), (80, 2000), (1000, 200))):
            found = errors_at_post(jobs, sets, *settings, seed=3000 + i)
            mc, td = np.sqrt(((found - truth) ** 2).mean(axis=0))
            mean = found.mean(axis=0)
            print(f"  {jobs:4d} sheets: {mc:5.2f} {td:5.2f}   mean estimate {mean[0]:.2f} {mean[1]:.2f}"
                  f"   piles used {len(found)} of {sets}")
            saved[f"{shop}, {jobs}"] = found.round(4).tolist()
    with open("batch_answers.json", "w") as file:
        json.dump(saved, file, separators=(",", ":"))
