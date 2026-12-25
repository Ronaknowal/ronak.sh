"""Q-learning in a table on the same kind of stored steps: it can remember, it cannot recognise."""
import numpy as np

from changes import EXCHANGE, MIRROR
from compare import stored_steps
from pond import BEST, DISTANCE, GAMMA, LIMIT, NEXT, STARTS, STATES, V, share_of_best_return


def solve(state, button, next_state, terminated):
    """Repeat the update until it settles. Pairs that were never stored keep the value 0."""
    q = np.zeros((len(STATES), 4))
    for _ in range(200):
        q[state, button] = np.where(terminated > 0, 1.0, GAMMA * q[next_state].max(1))
    return q


def wandering_share(q):
    """Exact score when a tie is drawn again at every step."""
    top = q > q.max(1, keepdims=True) - 1e-12
    chance = top / top.sum(1, keepdims=True)
    value = np.zeros(len(STATES))
    for _ in range(LIMIT):
        value = (chance * np.where(DISTANCE[NEXT] == 0, 1.0, GAMMA * value[NEXT])).sum(1)
    return value[STARTS].mean() / V[STARTS].mean()


if __name__ == "__main__":
    print("table, 100 sets of stored steps: share of the best return, mean")
    print("                                          ties fixed once          ties drawn at each step")
    print("steps  rewards  pictures  pairs        stored   + mirrored                stored   + mirrored")
    for steps in (500, 1000, 3000):
        seeds = range(10_000, 10_100)
        memory = stored_steps(seeds, steps)
        score, facts = [], []
        for run, seed in enumerate(seeds):
            s, a, s2, end = (x[run] for x in (memory.state, memory.button, memory.next_state, memory.terminated))
            twice = [np.concatenate(p) for p in ((s, MIRROR[s]), (a, EXCHANGE[a]), (s2, MIRROR[s2]), (end, end))]
            tables = solve(s, a, s2, end), solve(*twice)
            row = []
            tie = np.random.default_rng(seed).random((len(STATES), 4)) * 1e-9
            row += [share_of_best_return((q + tie).argmax(1))[0] for q in tables]
            row += [wandering_share(q) for q in tables]
            score.append(row)
            facts.append((end.sum(), len(np.intersect1d(np.union1d(s, s2), STARTS)), len(set(zip(s, a)))))
        r, p, k = np.mean(facts, 0)
        m = np.mean(score, 0)
        print(f"{steps:5d}{r:9.0f}{p:10.0f}{k:7.0f}{m[0]:14.3f}{m[1]:13.3f}{m[2]:26.3f}{m[3]:13.3f}")
