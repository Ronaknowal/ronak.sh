"""Looking inside an option never changes the best value when the moves are learned too: 200 random worlds."""
import numpy as np


def world(seed, states=8, moves=3, options=4, steps=1500, gamma=0.9):
    """One stream of random moves in a random world. Returns the largest gap between the two tables of moves,
    and by how much an option's value ever passed the value of the move it makes."""
    rng = np.random.default_rng(seed)
    p = rng.dirichlet(np.full(states, 0.3), (states, moves))          # chances of the next state
    reward = rng.normal(size=(states, moves, states))
    ends = rng.random((states, moves)) < 0.05                         # a step that ends the walk
    policy = rng.integers(moves, size=(options, states))              # certain inner policies
    beta = rng.random((options, states))                              # chances to end on arriving
    alone, q, w = np.zeros((states, moves)), np.zeros((states, moves)), np.zeros((states, options))
    s, passed = 0, 0.0
    for t in range(steps):
        a = rng.integers(moves)
        z = rng.choice(states, p=p[s, a])
        r, live, alpha = reward[s, a, z], gamma * (not ends[s, a]), 1 / (1 + t // 50)
        alone[s, a] += alpha * (r + live * alone[z].max() - alone[s, a])
        best = max(q[z].max(), w[z].max())
        arrive = [(1 - beta[o, z]) * w[z, o] + beta[o, z] * best for o in range(options)]
        q[s, a] += alpha * (r + live * best - q[s, a])
        for o in range(options):
            if policy[o, s] == a:                                     # the option would have done the same
                w[s, o] += alpha * (r + live * arrive[o] - w[s, o])
                passed = max(passed, w[s, o] - q[s, a])
        s = 0 if ends[s, a] else z
    return np.abs(alone - q).max(), passed


if __name__ == "__main__":
    results = np.array([world(seed) for seed in range(200)])
    print("random worlds:", len(results))
    print("largest gap between the moves learned with and without options:", results[:, 0].max())
    print(f"largest amount by which an option passed its move: {results[:, 1].max():.1g}")
