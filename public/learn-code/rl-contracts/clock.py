"""When the shift belongs to the task: the same plank needs different actions
at different times, so the learner must see how many steps are left."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np

from dock import LETTER, PLANKS, Dock, Shift, move, plan_with_clock

LENGTH, EPISODES = 6, 20_000


def value_without_clock(board_chance, length=LENGTH):
    """Mean return over the five starts for: walk right; on plank 4 board with
    a fixed chance at every step, otherwise load. This plan never sees the clock."""
    V = np.zeros(PLANKS)
    for _ in range(length):
        new = np.zeros(PLANKS)
        new[:-1] = V[1:]
        new[4] = board_chance * 30 + (1 - board_chance) * (3 + V[4])
        V = new
    return V.mean()


def learn(seed, episodes=EPISODES):
    """Q-learning on (plank, steps left). Every start and action stays possible."""
    env_seed, agent_seed = np.random.SeedSequence(seed).spawn(2)
    rng, env = np.random.default_rng(agent_seed), Shift(Dock(), LENGTH)
    Q = np.zeros((PLANKS + 1, LENGTH + 1, 3))
    for k in range(episodes):
        obs, _ = env.reset(env_seed if k == 0 else None)
        over = False
        while not over:
            action = int(rng.integers(3))
            next_obs, reward, terminated, truncated, _ = env.step(action)
            target = reward + (1 - terminated) * Q[next_obs].max()
            Q[obs][action] += 0.5 * (target - Q[obs][action])
            obs, over = next_obs, terminated or truncated
    return Q


def score(Q):
    """Mean return over the five starts, choosing the best learned action."""
    total = 0.0
    for start in range(PLANKS):
        plank, left, terminated = start, LENGTH, False
        while left and not terminated:
            plank, reward, terminated = move(plank, int(Q[plank, left].argmax()))
            total, left = total + reward, left - 1
    return total / PLANKS


if __name__ == "__main__":
    V, act = plan_with_clock(LENGTH)
    print("best action on plank 4 with 6, 5, 4, 3, 2, 1 steps left:",
          " ".join(LETTER[act[h, 4]] for h in range(6, 0, -1)))
    chances = np.linspace(0, 1, 101)
    values = [value_without_clock(p) for p in chances]
    print(f"with the clock      {V[LENGTH].mean():.2f}")
    print(f"always board        {value_without_clock(1):.2f}")
    print(f"never board         {value_without_clock(0):.2f}")
    print(f"board with chance {chances[np.argmax(values)]:.2f}: {max(values):.2f}")
    print("learned with steps left shown, 5 runs:", [round(score(learn((61, k))), 2) for k in range(5)])
