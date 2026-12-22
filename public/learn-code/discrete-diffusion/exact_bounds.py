"""The bound of masked diffusion, computed exactly for the toy language and its best denoiser.

Nothing is sampled: all 128 sets of hidden slots and all 432 sentences are enumerated.
"""
import numpy as np

import toy_language as toy

table = toy.ideal_table()                            # [hidden set, sentence, slot], log2 probabilities
size = np.array([sum(s) for s in toy.SUBSETS])
loss = -(table * toy.P[None, :, None]).sum((1, 2))   # expected bits over the hidden slots, per set

print(f"{len(toy.P)} sentences, entropy {toy.ENTROPY:.4f} bits per sentence")
print("hidden words k   mean bits per hidden word")
by_count = np.array([loss[size == k].mean() / k for k in range(1, toy.L + 1)])
for k, value in enumerate(by_count, 1):
    print(f"{k:14d}   {value:.4f}")
print(f"sum over k       {by_count.sum():.4f}")


def rate_loss(m):
    """Expected bits over the hidden slots when every slot is hidden with probability m."""
    return float((m ** size * (1 - m) ** (toy.L - size) * loss).sum())


print("\nthe same number as an integral over the mask rate, weight 1/m (midpoint rule, 2000 cells)")
u = (np.arange(2000) + 0.5) / 2000
for name, m, dm in [("m(t) = t", u, np.ones_like(u)),
                    ("m(t) = 1 - cos^2(pi t / 2)", np.sin(np.pi * u / 2) ** 2, np.pi / 2 * np.sin(np.pi * u)),
                    ("m(t) = t^3", u ** 3, 3 * u ** 2)]:
    print(f"  {name:28s} {np.mean([d / r * rate_loss(r) for r, d in zip(m, dm)]):.4f}")


def step_bound(levels):
    """The bound of a chain with finitely many mask rates 0 = m_0 < m_1 < ... < m_T = 1."""
    return sum((b - a) / b * rate_loss(b) for a, b in zip(levels[:-1], levels[1:]))


def valid_share(levels):
    """Probability that ancestral sampling along these rates ends in one of the 432 sentences.
    reach[b][s]: probability that exactly the slots outside b are filled, with the words of s."""
    reach = np.zeros((2 ** toy.L, len(toy.P)))
    reach[-1] = 1.0
    for lower, upper in zip(levels[-2::-1], levels[:0:-1]):
        reveal, after = (upper - lower) / upper, np.zeros_like(reach)
        for b in range(2 ** toy.L):
            slots = [i for i in range(toy.L) if b >> i & 1]
            for pick in range(2 ** len(slots)):
                out = [s for j, s in enumerate(slots) if pick >> j & 1]
                chance = reveal ** len(out) * (1 - reveal) ** (len(slots) - len(out))
                if chance > 0:
                    factor = np.exp2(table[b][:, out].sum(1)) if out else 1.0
                    after[b - sum(1 << s for s in out)] += chance * reach[b] * factor
        reach = after
    return reach[0].sum()


print("\nsteps T   bound (bits)   sentences that keep the rules")
for T in [1, 2, 3, 4, 8, 16, 32, 64, 256]:
    levels = np.arange(T + 1) / T
    print(f"{T:7d}   {step_bound(levels):12.4f}   {valid_share(levels):.4f}")
cosine = np.sin(np.pi / 2 * np.arange(9) / 8) ** 2
print(f"8 steps at the cosine rates instead: bound {step_bound(cosine):.4f}, rules kept {valid_share(cosine):.4f}")
