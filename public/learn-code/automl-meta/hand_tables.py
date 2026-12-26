"""The small tables of the lesson: three averages, a greedy list, and what one try says about the others."""
import itertools
import numpy as np

print("Which setting is the default? Errors in percent, one row per dataset")
errors = np.array([[4, 5, 1, 2], [10, 15, 14, 11], [38, 28, 48, 40]], float)
extra = np.c_[errors, [60, 12, 45]]  # a fifth setting that nobody would pick
for table in (errors, extra):
    names = "PQRTU"[:table.shape[1]]
    rank = table.argsort(1).argsort(1) + 1  # no ties in this table
    regret = (table - table.min(1, keepdims=True)) / np.ptp(table, 1)[:, None]
    for name, value in (("mean error", table.mean(0)), ("mean rank", rank.mean(0)), ("mean normalised regret", regret.mean(0))):
        print(f"  {name:24s}", "  ".join(f"{n} {v:.3f}" for n, v in zip(names, value)), "  lowest:", names[value.argmin()])

print("A list that covers: mean over the datasets of the lowest error in the list")
cover = np.array([[8, 18, 17, 10], [30, 6, 13, 26], [22, 17, 23, 22], [7, 27, 7, 24]], float)
value = lambda chosen: cover[:, list(chosen)].min(1).mean()
greedy = []
for _ in range(3):
    greedy.append(min((j for j in range(4) if j not in greedy), key=lambda j: value(greedy + [j])))
    print("  greedy", "".join("PQRT"[j] for j in greedy), value(greedy))
pair = min(itertools.combinations(range(4), 2), key=value)
print("  best pair", "".join("PQRT"[j] for j in pair), value(pair))
print(f"  gain over a fixed worst score of 30: greedy pair {30 - value(greedy[:2])}, best pair {30 - value(pair)}, share {(30 - value(greedy[:2])) / (30 - value(pair)):.2f}")

print("One try changes the others: means 20, 22, 21; variance 25; P with Q +20, P with R -10; P scores 28")
for name, mean, shared in (("Q", 22, 20), ("R", 21, -10)):
    print(f"  {name}: expected {mean + shared / 25 * (28 - 20):.1f}, spread {np.sqrt(25 - shared ** 2 / 25):.1f}")
