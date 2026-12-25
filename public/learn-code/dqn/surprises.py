"""Prioritised replay: the gain on a long chain, and the harm when rewards are noisy."""
import numpy as np


def resting_point(eta, zeta):
    """Ten stored rewards, nine 0 and one 10; where the learned value stops (exact)."""
    return 10 / (1 + 9 ** (1 / (1 + eta * (1 - zeta))))


def learn(eta, zeta, batch, scale, updates=60_000, seed=0, alpha=0.01):
    """The same ten rewards, learned by drawing. scale: 'buffer' or 'batch' (whose largest weight)."""
    rng = np.random.default_rng(seed)
    rewards = np.array([0.0] * 9 + [10.0])
    v, tail = 0.0, []
    pri = np.ones(10)
    for t in range(updates):
        chance = pri ** eta / (pri ** eta).sum()
        item = np.searchsorted(chance.cumsum()[:-1], rng.random(batch), side="right")
        weight = (10 * chance) ** -zeta
        weight = weight[item] / (weight.max() if scale == "buffer" else weight[item].max())
        delta = rewards[item] - v
        v += alpha * (weight * delta).mean()
        pri = np.abs(rewards - v) + 1e-3           # every priority kept fresh
        if t >= updates // 3:
            tail.append(v)
    return np.mean(tail)


def chain_memory(n):
    """Every list of n choices, played on a chain where one wrong choice ends the game."""
    memory = []
    for code in range(2 ** n):
        for s in range(n):
            right = (code >> s) & 1
            end = not right or s == n - 1
            memory.append((s, right, float(right and s == n - 1), -1 if end else s + 1))
            if end:
                break
    return memory


def updates_needed(n, eta, seed, alpha=0.25, limit=2_000_000):
    """Updates until the mean squared error of the table is below 0.001."""
    rng = np.random.default_rng(seed)
    memory, gamma = chain_memory(n), 1 - 1 / n
    Q = rng.normal(0, 0.1, (n, 2))
    truth = np.zeros((n, 2))
    truth[:, 1] = gamma ** (n - 1 - np.arange(n))
    leaves = 1
    while leaves < len(memory):
        leaves *= 2
    sums = np.zeros(2 * leaves).tolist()
    sums[leaves:leaves + len(memory)] = [1.0] * len(memory)
    for node in range(leaves - 1, 0, -1):
        sums[node] = sums[2 * node] + sums[2 * node + 1]
    for t in range(limit):
        left, node = rng.random() * sums[1], 1
        while node < leaves:
            node *= 2
            if left >= sums[node] and sums[node + 1] > 0:
                left -= sums[node]
                node += 1
        s, a, reward, after = memory[node - leaves]
        delta = reward + (gamma * Q[after].max() if after >= 0 else 0.0) - Q[s, a]
        Q[s, a] += alpha * delta
        change = (abs(delta) + 1e-4) ** eta - sums[node]
        while node:
            sums[node] += change
            node //= 2
        if t % 10 == 0 and ((Q - truth) ** 2).mean() < 1e-3:
            return t
    return limit


if __name__ == "__main__":
    print("where the value of nine 0s and one 10 comes to rest (true mean 1)")
    print("  eta  zeta  exact   drawn, weights divided by the buffer's largest, batch 32")
    for eta, zeta in ((0, 0), (0.6, 0), (0.6, 0.4), (0.6, 1), (1, 0)):
        print(f"  {eta:3.1f}  {zeta:3.1f}  {resting_point(eta, zeta):5.2f}   {learn(eta, zeta, 32, 'buffer'):5.2f}")
    print("full correction (eta 0.6, zeta 1), by batch size and by whose largest weight divides")
    for batch in (1, 4, 32):
        print(f"  batch {batch:2d}: largest in the batch {learn(0.6, 1, batch, 'batch'):.2f}, "
              f"in the buffer {learn(0.6, 1, batch, 'buffer'):.2f}")
    print("\nupdates until a chain of n correct choices is learned: median [lowest, highest] of 20 runs")
    print("   n  stored   uniform                      prioritised, eta 0.6")
    for n in (4, 6, 8, 10):
        a, b = ([updates_needed(n, eta, seed) for seed in range(20)] for eta in (0, 0.6))
        show = lambda x: f"{np.median(x):7,.0f} [{min(x):,}, {max(x):,}]"
        print(f"  {n:2d}  {len(chain_memory(n)):5,}   {show(a):27s}  {show(b)}", flush=True)
