"""REINFORCE in the look-alike corridors, written out step by step.

    python reinforce.py           one traced episode
    python reinforce.py runs      step sizes, then 400 and 200 fresh runs for each way
"""
import math
import sys

import numpy as np

from corridors import CORRIDOR, WEST_SHARE, Corridors, settles


def play_episode(env, theta, rng):
    """Follow the policy to the end. Returns the lists of rewards and of scores."""
    p = 1 / (1 + math.exp(-max(-700.0, min(700.0, theta))))    # chance of going east
    obs, _ = env.reset()
    rewards, scores, over = [], [], False
    while not over:
        if obs == CORRIDOR:
            action = int(rng.random() < p)
            scores.append(action - p)          # slope of log pi(action) for theta
        else:
            action = 0                         # only one move is possible: no score
            scores.append(0.0)
        obs, reward, terminated, truncated, _ = env.step(action)
        rewards.append(reward)
        over = terminated or truncated
    return rewards, scores


def rewards_to_go(rewards, gamma):
    """G_t for every step, filled in from the back. After the limit nothing is added."""
    G, togo = 0.0, []
    for reward in reversed(rewards):
        G = reward + gamma * G
        togo.append(G)
    return togo[::-1]


def gradient_estimate(rewards, scores, gamma=1.0, weight="reward to go", outer=True):
    """One episode's estimate. outer=True keeps the gamma^t of the theorem."""
    G = rewards_to_go(rewards, gamma)
    if weight == "whole return":               # G[0] already counts gamma from the start
        return sum(score * G[0] for score in scores)
    return sum((gamma**t if outer else 1.0) * G[t] * score for t, score in enumerate(scores))


def train(alpha, seed, episodes=3000, theta=0.0, **how):
    env, rng = Corridors(), np.random.default_rng([seed, 1])
    env.reset(seed=[seed, 0])
    for _ in range(episodes):
        theta += alpha * gradient_estimate(*play_episode(env, theta, rng), **how)
    return 1 / (1 + math.exp(-max(-700.0, min(700.0, theta))))


def plain_J(p):
    """The expected return with no discount, as in section 1 of the lesson."""
    return -2 * (WEST_SHARE / p + (1 - WEST_SHARE) / (1 - p)) if 0 < p < 1 else -math.inf


def summary(ps):
    J = np.array([plain_J(p) for p in ps])
    return np.median(ps), np.median(J), np.quantile(J, [0.25, 0.75]), (J < -10).mean()


def middle(x, y, seed=0):
    """95% bootstrap interval, over runs, of median(x) - median(y)."""
    rng = np.random.default_rng(seed)
    pick = lambda z: np.median(rng.choice(z, (10_000, len(z))), axis=1)
    return np.quantile(pick(np.array(x)) - pick(np.array(y)), [0.025, 0.975])


if __name__ == "__main__":
    if sys.argv[1:] != ["runs"]:
        rewards, scores = [-1.0] * 4, [-0.5, 0.0, 0.5, 0.0]
        print("west corridor, p = 0.5: west (wrong), back, east, dock")
        print("  returns", rewards_to_go(rewards, 1.0), "  scores", scores)
        for weight in ("whole return", "reward to go"):
            print(f"  {weight}: estimate {gradient_estimate(rewards, scores, weight=weight):+.1f}")
        sys.exit()

    ways = ("whole return", "reward to go")
    print("tuning runs: 100 each (seeds 1000 to 1099), 3,000 episodes, gamma 1")
    print("way              step   median p   median J   failed (J below -10)")
    chosen = {}
    for way in ways:
        rows = []
        for alpha in (0.0003, 0.001, 0.003, 0.01, 0.03):
            p, J, _, failed = summary([train(alpha, s, weight=way) for s in range(1000, 1100)])
            rows.append((failed, -J, alpha))
            print(f"{way:13s}  {alpha:6.4f}   {p:7.3f}   {J:8.3f}   {failed:6.0%}", flush=True)
        chosen[way] = min(rows)[2]             # fewest failures, then the best median
    for name, seeds in (("main runs, 400 each, new seeds 9000 to 9399", range(9000, 9400)),
                        ("first set, 200 each, seeds 2000 to 2199, seen before at step 0.003",
                         range(2000, 2200))):
        print("\n" + name)
        final = {}
        for way in ways:
            ps = [train(chosen[way], s, weight=way) for s in seeds]
            final[way] = [plain_J(p) for p in ps]
            p, J, (low, high), failed = summary(ps)
            print(f"{way:13s}  step {chosen[way]}   median p {p:.3f}   median J {J:.3f}"
                  f"   middle half {low:.3f} to {high:.3f}   failed {failed:.1%}")
        low, high = middle(final["reward to go"], final["whole return"])
        print(f"difference of the medians, 95% interval: {low:+.4f} to {high:+.4f}", flush=True)

    print("\ngamma 0.9, reward to go, step 0.01, 6,000 episodes, 200 runs")
    for name, outer, key in (("with gamma^t", True, "gradient"), ("without", False, "without")):
        ps = [train(0.01, s, episodes=6000, gamma=0.9, outer=outer) for s in range(3000, 3200)]
        low, high = np.quantile(ps, [0.25, 0.75])
        print(f"{name:13s} median p {np.median(ps):.3f} (middle half {low:.3f} to {high:.3f}),"
              f" exact rest point {settles(key, 0.9):.3f}")
