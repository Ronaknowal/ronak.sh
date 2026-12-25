"""How far may a stored return be trusted? A backward pass with a trace that is cut."""


def target(q_taken, rewards, next_best, greedy, terminated, gamma, lam):
    """Target of the first step. greedy[t]: was the stored action the one the target policy takes?

    Read backwards: each step adds its own error, plus the rest if the NEXT action was greedy.
    """
    rest = 0.0
    for t in reversed(range(len(rewards))):
        error = rewards[t] + gamma * (0.0 if terminated[t] else next_best[t]) - q_taken[t]
        keep = lam if t + 1 < len(rewards) and greedy[t + 1] and not terminated[t] else 0.0
        rest = error + gamma * keep * rest
    return q_taken[0] + rest


if __name__ == "__main__":
    q_taken, rewards, next_best = [2.0, 3.0, 2.0], [0.0, 1.0, 4.0], [4.0, 3.0, 5.0]
    never = [False] * 3
    show = lambda greedy, lam: target(q_taken, rewards, next_best, greedy, never, 0.5, lam)
    print("three stored steps, gamma 0.5, lambda 0.9")
    print(f"one step only                    {show([True] * 3, 0.0):.4f}")
    print(f"all three actions greedy         {show([True] * 3, 0.9):.4f}")
    print(f"second action was a random one   {show([True, False, True], 0.9):.4f}")
    print(f"third action was a random one    {show([True, True, False], 0.9):.4f}")
    print(f"uncut three-step return          {0.0 + 0.5 * 1 + 0.25 * 4 + 0.125 * 5:.4f}")
    print("\ngreedy actions in a row, on average, with 18 actions")
    for eps in (0.4, 0.1, 0.01):
        p = 1 - eps + eps / 18
        print(f"exploration chance {eps:<5} {p / (1 - p):6.1f}")
