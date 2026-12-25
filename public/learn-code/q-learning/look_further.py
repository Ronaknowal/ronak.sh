"""n-step SARSA targets for one short drive that ends in a fall (gamma = 1, all values start at 0)."""
from cliff import ACTIONS, COLUMNS, Cliff


def targets(rewards, n):
    """The first steps of a drive whose later values are still 0: add up n rewards, then stop."""
    return [sum(rewards[t:t + n]) for t in range(len(rewards) - n + 1)]


def main():
    env, drive, rewards, pairs = Cliff(), "up right right down up up up".split(), [], []
    s, _ = env.reset()
    for name in drive:
        after, r, *_ = env.step(ACTIONS.index(name))
        pairs.append(f"{divmod(s, COLUMNS)} {name}")
        rewards.append(r)
        s = after
    print("pair              n = 1   n = 3")
    one, three = targets(rewards, 1), targets(rewards, 3)
    for pair, a, b in zip(pairs[:5], one, three):
        print(f"{pair:16s}{a:7.0f}{b:8.0f}")


if __name__ == "__main__":
    main()
