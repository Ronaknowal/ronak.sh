"""The loop of td_control.py for many independent runs at once (imported, not run).

Every run has its own table and its own place on the cliff; NumPy moves all of them together.
"""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
import numpy as np
from cliff import K, NAME, START, STATES, build, follow, number

HOME = number(START)


def choose(values, epsilon, rng):
    """One epsilon-greedy action per row; ties between best actions are broken at random."""
    best = values == values.max(axis=1, keepdims=True)
    greedy = (best * (rng.random(values.shape) + 1e-12)).argmax(axis=1)
    explore = rng.random(len(values)) < epsilon
    return np.where(explore, rng.integers(K, size=len(values)), greedy)


def train(method, runs, episodes, rng, alpha=0.5, epsilon=0.1):
    """alpha may be a number or a function of the pair's update count; epsilon a number or a
    function of the episode (1, 2, ...). Returns the tables (their sum for double Q-learning)
    and every training return."""
    after, reward, ends = build()
    alpha_of = alpha if callable(alpha) else (lambda k: alpha)
    epsilon_of = epsilon if callable(epsilon) else (lambda e: np.full(e.shape, epsilon))
    double = method == "double Q-learning"
    Q = np.zeros((2 if double else 1, runs, STATES, K))      # one table for each run, or two
    count, returns, total = np.zeros_like(Q), np.zeros((runs, episodes)), np.zeros(runs)
    which, episode, s = np.arange(runs), np.zeros(runs, int), np.full(runs, HOME)
    a = choose(Q[0, which, s], epsilon_of(episode + 1), rng)
    while len(which):                                        # runs that are finished drop out
        eps, row = epsilon_of(episode + 1), np.arange(len(which))
        s_next, r, end = after[s, a], reward[s, a], ends[s, a]
        i = rng.integers(2, size=len(which)) if double else np.zeros(len(which), int)
        q_next = Q[i, which, s_next]
        if method == "SARSA":
            a_next = choose(q_next, eps, rng)
            value = q_next[row, a_next]
        elif method == "expected SARSA":
            value = (1 - eps) * q_next.max(axis=1) + eps * q_next.mean(axis=1)
        elif double:                                         # table i names, the other one values
            value = Q[1 - i, which, s_next][row, choose(q_next, 0.0, rng)]
        else:
            value = q_next.max(axis=1)
        count[i, which, s, a] += 1
        target = r + np.where(end, 0.0, value)
        Q[i, which, s, a] += alpha_of(count[i, which, s, a]) * (target - Q[i, which, s, a])
        total[which] += r
        returns[which[end], episode[end]] = total[which[end]]
        total[which[end]] = 0.0
        episode = episode + end
        s = np.where(end, HOME, s_next)
        fresh = choose(Q[:, which, s].sum(axis=0), epsilon_of(episode + 1), rng)
        a = np.where(end, fresh, a_next) if method == "SARSA" else fresh
        go_on = episode < episodes
        if not go_on.all():
            which, episode, s, a = which[go_on], episode[go_on], s[go_on], a[go_on]
    return Q.sum(axis=0) if double else Q[0], returns


ENDS = ("edge", "middle", "top", "longer", "never arrives")


def road_counts(Q):
    """Switch exploration off and count the roads the final tables drive."""
    counts = dict.fromkeys(ENDS, 0)
    for table in Q:
        score = follow(table)[1]
        counts["never arrives" if score is None else NAME.get(score, "longer")] += 1
    return counts
