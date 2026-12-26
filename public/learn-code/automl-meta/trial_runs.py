"""The numbers from the trial runs that the lesson quotes. Other made-up datasets than in the final run; about 20 seconds."""
from pathlib import Path
import numpy as np
from scipy.stats import t as student
from starts import M, PastTable, follow, portfolio

def load(name): return np.load(Path(__file__).parent / "tables" / name)
def interval(d):
    half = student.ppf(0.975, len(d) - 1) * d.std(ddof=1) / len(d) ** 0.5
    return f"{d.mean():.2f} [{d.mean() - half:.2f}, {d.mean() + half:.2f}]"

like, wavy = load("trial-like-000-200.npz"), load("trial-wavy-000-050.npz")
log = like["cv"][:160]; fixed = portfolio(log, 4); measured = PastTable(log); double = PastTable(log, measured=False)
after = lambda order, cv, fresh: 100 * follow(order, cv, fresh)[-1]
r = np.array([[after(fixed, c, f), after(measured.order(c, 4), c, f), after(double.order(c, 4), c, f)] for c, f in zip(wavy["cv"], wavy["fresh"])])
print("50 wavier datasets, logbook of 160, after 4 tries")
print("  past table minus covering list:", interval(r[:, 1] - r[:, 0])); print("  past table minus its double with a smooth covariance:", interval(r[:, 1] - r[:, 2]))

rng = np.random.default_rng(3500); cv, fresh = like["cv"], like["fresh"]; fold = np.arange(200) % 5; gap = []
for k in range(5):
    past = cv[fold != k]; plan = portfolio(past, 4); good = past.mean(0).argsort()[:12]
    for i in np.where(fold == k)[0]:
        gap.append(after(plan, cv[i], fresh[i]) - np.mean([after(rng.permutation(good)[:4], cv[i], fresh[i]) for _ in range(200)]))
print("200 datasets like the past, five folds, after 4 tries\n  covering list minus random among the 12 best on average:", interval(np.array(gap)))
