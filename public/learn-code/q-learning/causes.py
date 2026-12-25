"""Causes named in the lesson, tested by changing one thing at a time. 200 runs a line.

1. Why does double Q-learning miss the best road on the cliff? Normally a coin sends every step to
   one of the two tables. Here chosen kinds of step correct both tables instead.
2. Why does expected SARSA follow slowly when exploration fades? Here the epsilon inside the target
   fades as before, while the cart itself goes on exploring with 0.1.
3. What do the SARSA tables that never arrive do instead?
"""
import os
for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(name, "1")
import numpy as np
from cliff import K, STATES, build, follow
from many_runs import ENDS, HOME, choose, road_counts, train
from two_scores import middle_mean

RUNS = 200


def double(rng, marks, both=lambda fall: np.zeros(len(fall), bool), own_largest=False):
    """Double Q-learning, epsilon 0.1, step size 0.5. `both` says which steps correct both tables.
    With own_largest each table uses its own largest value. Returns, for every mark (a number of
    episodes), the sum of the tables and the mean training return of the last 100 episodes."""
    after, reward, ends = build()
    Q, last = np.zeros((2, RUNS, STATES, K)), marks[-1]
    returns, total = np.zeros((RUNS, last)), np.zeros(RUNS)
    saved = {mark: np.zeros((RUNS, STATES, K)) for mark in marks}
    which, episode, s = np.arange(RUNS), np.zeros(RUNS, int), np.full(RUNS, HOME)
    while len(which):
        a, row = choose(Q[0, which, s] + Q[1, which, s], 0.1, rng), np.arange(len(which))
        s_next, r, end = after[s, a], reward[s, a], ends[s, a]
        shared, coin, targets = both(r == -100), rng.integers(2, size=len(which)), []
        for i in (0, 1):
            q_next = Q[i, which, s_next]
            named = choose(q_next, 0.0, rng)
            value = q_next.max(axis=1) if own_largest else Q[1 - i, which, s_next][row, named]
            targets.append(r + np.where(end, 0.0, value))
        for i in (0, 1):                                 # both targets were read before any change
            change = shared | (coin == i)
            Q[i, which, s, a] += 0.5 * change * (targets[i] - Q[i, which, s, a])
        total[which] += r
        returns[which[end], episode[end]] = total[which[end]]
        total[which[end]] = 0.0
        episode = episode + end
        for mark in marks:
            done = which[end & (episode == mark)]
            saved[mark][done] = Q[:, done].sum(axis=0)
        s = np.where(end, HOME, s_next)
        go_on = episode < last
        which, episode, s = which[go_on], episode[go_on], s[go_on]
    return {mark: (saved[mark], returns[:, mark - 100:mark].mean(axis=1)) for mark in marks}


def expected_sarsa(rng, act, aim, episodes=5000, step=0.2):
    """Expected SARSA with one epsilon for acting and one inside the target."""
    after, reward, ends = build()
    Q = np.zeros((RUNS, STATES, K))
    which, episode, s = np.arange(RUNS), np.zeros(RUNS, int), np.full(RUNS, HOME)
    while len(which):
        a, eps = choose(Q[which, s], act(episode + 1), rng), aim(episode + 1)
        s_next, r, end = after[s, a], reward[s, a], ends[s, a]
        q_next = Q[which, s_next]
        value = (1 - eps) * q_next.max(axis=1) + eps * q_next.mean(axis=1)
        Q[which, s, a] += step * (r + np.where(end, 0.0, value) - Q[which, s, a])
        episode, s = episode + end, np.where(end, HOME, s_next)
        go_on = episode < episodes
        which, episode, s = which[go_on], episode[go_on], s[go_on]
    return Q


def loop_length(table):
    """Number of different cells visited for ever by a cart that always takes the best action."""
    after, s, path = build()[0], HOME, []
    for _ in range(4 * STATES):
        s = after[s, table[s].argmax()]
        path.append(int(s))
    return len(set(path[-STATES:]))


def report(label, Q, training=None):
    counts = road_counts(Q)
    note = "" if training is None else f"  training return {middle_mean(training):.1f}"
    print(f"  {label:34s}" + "  ".join(f"{name} {counts[name]:3d}" for name in ENDS) + note, flush=True)


def main():
    seeds = [np.random.default_rng(seed) for seed in np.random.SeedSequence(7512).spawn(7)]
    print("double Q-learning, epsilon 0.1, step size 0.5; roads with exploration off;"
          "\ntraining return: middle mean over runs, last 100 episodes")
    for mark, (Q, training) in double(seeds[0], (500, 5000, 40000)).items():
        report(f"unchanged, {mark:,d} episodes", Q, training)
    print("  5,000 episodes, one change at a time")
    for seed, label, options in (
            (seeds[1], "falls correct both tables", dict(both=lambda fall: fall)),
            (seeds[2], "all but falls correct both", dict(both=lambda fall: ~fall)),
            (seeds[3], "each table uses its own largest", dict(own_largest=True))):
        report(label, *double(seed, (5000,), **options)[5000])

    print("\nexpected SARSA, step size 0.2, 5,000 episodes; epsilon in the target fades as 10 / episode")
    fade, stay = lambda e: np.minimum(0.1, 10 / e), lambda e: np.full(e.shape, 0.1)
    report("the cart's epsilon fades too", expected_sarsa(seeds[4], fade, fade))
    report("the cart keeps 0.1", expected_sarsa(seeds[5], stay, fade))

    Q, _ = train("SARSA", 1000, 500, seeds[6], 0.5, 0.1)
    print("\nSARSA, epsilon 0.1, step size 0.5, 500 episodes, 1,000 runs; the tables that never arrive")
    lengths = [loop_length(table) for table in Q if follow(table)[1] is None]
    print(f"  {len(lengths)} in all: {lengths.count(1)} push against a wall, {lengths.count(2)} go to and fro"
          f" between two cells, {sum(n > 2 for n in lengths)} drive a longer circle")


if __name__ == "__main__":
    main()
