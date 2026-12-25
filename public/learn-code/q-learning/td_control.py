"""Four learners in one loop. They differ only in how they read the next state.

Run this file for one update by hand and one short training run of each learner on the cliff.
"""
import numpy as np
from cliff import ACTIONS, Cliff, K, STATES, follow, number


def choose(values, epsilon, rng):
    """Epsilon-greedy: any of the K actions with chance epsilon, else a best one, ties at random."""
    if rng.random() < epsilon:
        return int(rng.integers(len(values)))
    return int(rng.choice(np.flatnonzero(values == values.max())))


def sarsa(q_next, a_next, epsilon):
    return q_next[a_next]                                   # the action that was drawn


def expected_sarsa(q_next, a_next, epsilon):
    return (1 - epsilon) * q_next.max() + epsilon * q_next.mean()   # the policy's average


def q_learning(q_next, a_next, epsilon):
    return q_next.max()                                     # the largest value


def train(read_next, env, episodes, alpha, epsilon, rng, gamma=1.0, Q=None):
    """Returns the table and the return of every training episode (exploration on)."""
    Q, returns = np.zeros((STATES, K)) if Q is None else Q, []
    for _ in range(episodes):
        s, _ = env.reset()
        a, total, terminated, truncated = choose(Q[s], epsilon, rng), 0.0, False, False
        while not (terminated or truncated):
            s_next, r, terminated, truncated, _ = env.step(a)
            a_next = choose(Q[s_next], epsilon, rng)
            value = 0.0 if terminated else read_next(Q[s_next], a_next, epsilon)
            Q[s, a] += alpha * (r + gamma * value - Q[s, a])
            if read_next is not sarsa:                      # SARSA must use the action it drew
                a_next = choose(Q[s_next], epsilon, rng)    # the others look again, after the update
            s, a, total = s_next, a_next, total + r
        returns.append(total)
    return Q, returns


def train_double(env, episodes, alpha, epsilon, rng, gamma=1.0, Q=None):
    """Double Q-learning: a coin picks the table that changes; the other one gives the value."""
    Q, returns = np.zeros((2, STATES, K)) if Q is None else Q, []
    for _ in range(episodes):
        s, _ = env.reset()
        total, terminated, truncated = 0.0, False, False
        while not (terminated or truncated):
            a = choose(Q[0, s] + Q[1, s], epsilon, rng)     # act on both tables together
            s_next, r, terminated, truncated, _ = env.step(a)
            i = int(rng.integers(2))
            named = choose(Q[i, s_next], 0.0, rng)          # table i names the best action
            value = 0.0 if terminated else Q[1 - i, s_next, named]      # the other table values it
            Q[i, s, a] += alpha * (r + gamma * value - Q[i, s, a])
            s, total = s_next, total + r
        returns.append(total)
    return Q, returns


def main():
    print("one step: from (2, 3), right, reward -1, to (2, 4); epsilon 0.1, step size 0.5")
    q_next = np.array([-9.0, -101.0, -11.0, -8.0])
    print("next values:", ", ".join(f"{name} {q:.0f}" for name, q in zip(ACTIONS, q_next)))
    old, a_next = -10.0, ACTIONS.index("right")
    for name, rule in (("SARSA, drew right", sarsa), ("expected SARSA", expected_sarsa), ("Q-learning", q_learning)):
        target = -1 + rule(q_next, a_next, 0.1)
        print(f"  {name:18s} target {target:8.3f}   Q(s, a) from {old:.0f} to {old + 0.5 * (target - old):.4f}")
    print(f"  {'SARSA, drew down':18s} target {-1 + sarsa(q_next, 1, 0.1):8.3f}")

    print("\none run each: 500 episodes, step size 0.5, epsilon 0.1")
    for name, rule in (("SARSA", sarsa), ("expected SARSA", expected_sarsa), ("Q-learning", q_learning)):
        Q, returns = train(rule, Cliff(), 500, 0.5, 0.1, np.random.default_rng(1))
        cells, score = follow(Q)
        print(f"  {name:18s} training return, last 100: {np.mean(returns[-100:]):6.1f}"
              f"   evaluation return: {'never arrives' if score is None else f'{score:.0f}'}")
    Q, returns = train_double(Cliff(), 500, 0.5, 0.1, np.random.default_rng(1))
    cells, score = follow(Q.sum(axis=0))
    print(f"  {'double Q-learning':18s} training return, last 100: {np.mean(returns[-100:]):6.1f}"
          f"   evaluation return: {'never arrives' if score is None else f'{score:.0f}'}")


if __name__ == "__main__":
    main()
