"""The main practice task: the same programs with six scouts."""
import numpy as np
from fictitious_play import play
from posts import balance, gap, name, plans, table
from psro import grow
from ratings import fit

P = plans(6); win = table(P); n = len(P); rng = np.random.default_rng(0)
average = win.mean(1); top = int(average.argmax())
print(f"{n} plans. Gap of the even draw: {gap(win, np.full(n, 1 / n)):.3f}")
print(f"Best average: {name(P[top])}, {average[top]:.3f}. Beaten by", ", ".join(name(P[i]) for i in np.flatnonzero(win[:, top] > 0)))
thirds = np.zeros(n)
for p in ((4, 0, 2), (2, 4, 0), (0, 2, 4)): thirds[P.index(p)] = 1 / 3
print(f"One third each on 4-0-2, 2-4-0, 0-2-4: gap {gap(win, thirds):.3f}")
ends = [play(win, int(rng.integers(n)), 1000, rng=rng)[2][-1] for _ in range(50)]
print(f"Answering everyone, 1,000 rounds, 50 runs: gap {np.median(ends):.3f} (lowest {min(ends):.3f}, highest {max(ends):.3f})")
runs = [grow(win, int(rng.integers(n)), rng) for _ in range(50)]
print("Growing a population, 50 runs:", min(len(p) for p, _ in runs), "to", max(len(p) for p, _ in runs), "plans;",
      "the gap rose at some step in", sum(any(np.diff([s[1] for s in steps]) > 1e-9) for _, steps in runs))
rating = fit((win + 1) / 2); foes = np.flatnonzero(win[:, top] > 0)
print(f"Rated above every plan that beats it: {name(P[top])}, by {(rating[top] - rating[foes].max()):.0f} points or more")
