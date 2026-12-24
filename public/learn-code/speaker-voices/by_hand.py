"""The small worked cases of the lesson: squeeze, weigh, accept or refuse, group, order."""
import numpy as np

frames = np.array([[1, 4], [3, 4], [5, 1]], float)
print("Three frames, two bands -> mean", frames.mean(0), "spread", frames.std(0).round(2))
a, b = np.array([.6, .8]), np.array([.8, .6])
print("cosine of [0.6, 0.8] and [0.8, 0.6]:", round(float(a @ b), 2))

print("\nTwo measurements of three voices, two clips each")
names = ["A1", "A2", "B1", "B2", "C1", "C2"]
clips = np.array([[1, 2], [2, 8], [4, 3], [5, 9], [7, 1], [8, 7]], float)
means = clips.reshape(3, 2, 2).mean(1)
within = np.sqrt(((clips - means.repeat(2, 0)) ** 2).mean(0))
print("voice means", means.tolist(), " spread within voices", within, " between voices", means.std(0).round(2))
for title, x in (("raw", clips), ("divided by the spread within voices", clips / within)):
    d = np.linalg.norm(x[:, None] - x[None], axis=2)
    np.fill_diagonal(d, np.inf)
    near = d.argmin(1)
    print(f"{title}: A1 to A2 {d[0, 1]:.2f}, A1 to B1 {d[0, 2]:.2f}; nearest:",
          " ".join(f"{n}>{names[k]}" for n, k in zip(names, near)))

same = np.array([.86, .78, .71, .64, .40])
different = np.array([.66, .58, .44, .37, .33, .28, .22, .15, .09, .02])
print("\nThreshold   false rejects   false accepts   of 990 members refused   of 10 impostors let in")
for t in (.42, .50, .60, .70):
    r, f = (same < t).sum(), (different >= t).sum()
    print(f"{t:9.2f} {r:10d} of 5 {f:12d} of 10 {990 * r / 5:24.0f} {10 * f / 10:24.0f}")
print("Searching a list with 0.1% false matches per comparison:",
      ", ".join(f"{n} people {100 * (1 - .999 ** n):.1f}%" for n in (1, 100, 1000)))

table = np.array([[1, .80, .30, .20, .60], [.80, 1, .20, .10, .70], [.30, .20, 1, .75, .35],
                  [.20, .10, .75, 1, .25], [.60, .70, .35, .25, 1]])
print("\nAverage linkage on five pieces")
groups = [[k] for k in range(5)]
while len(groups) > 1:
    pairs = [(np.mean([1 - table[i, j] for i in g for j in h]), g, h) for k, g in enumerate(groups) for h in groups[k + 1:]]
    height, g, h = min(pairs, key=lambda p: p[0])
    groups = [x for x in groups if x is not g and x is not h] + [g + h]
    print(f"join {[i + 1 for i in g]} and {[i + 1 for i in h]} at {height:.3f}; groups left: {len(groups)}")

truth = np.array([[1, 1, 0, 0], [0, 1, 1, 0]])
guess = np.array([[.1, .8, .9, .1], [.9, .7, .2, .1]])
def loss(y, p):
    return -(y * np.log(p) + (1 - y) * np.log(1 - p)).mean()
print(f"\nTwo rows of yes and no: loss as listed {loss(truth, guess):.3f}, with the rows exchanged {loss(truth, guess[::-1]):.3f}")
