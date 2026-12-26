"""Questions asked after the comparison had been read. Reads the saved logbooks; about one minute."""
from pathlib import Path
import numpy as np
from scipy.stats import t as student
from worlds import LIBRARY, SETTINGS
from starts import PastTable, expected_gain, follow, portfolio, search_from


def load(kind):
    parts = [np.load(f) for f in sorted((Path(__file__).parent / "tables").glob(f"{kind}-*.npz"))]
    return {k: np.concatenate([p[k] for p in parts]) for k in parts[0].files}

def name(j): return f"C {10 ** SETTINGS[j, 0]:.3g}, gamma {10 ** SETTINGS[j, 1]:.1g}"

def interval(d):
    half = student.ppf(0.975, len(d) - 1) * d.std(ddof=1) / len(d) ** 0.5
    return f"{d.mean():.2f} [{d.mean() - half:.2f}, {d.mean() + half:.2f}]"

def regret(order, cv, fresh): return 100 * (follow(order, cv, fresh) - fresh.min())

like, wavy, straight = load("like"), load("wavy"), load("straight")
log, fold = like["cv"], np.arange(160) % 5

print("1. The second and third try on the wavier datasets; mean regret after 1 to 8 tries")
fixed = portfolio(log, 8)
print("list from all 160:", "; ".join(name(j) for j in fixed))
table = PastTable(log); double = PastTable(log, measured=False)
orders = {"covering list": [fixed] * 50, "past table": [table.order(cv, 8) for cv in wavy["cv"]], "past average, smooth spread": [double.order(cv, 8) for cv in wavy["cv"]]}
runs = {k: np.array([regret(o, cv, f) for o, cv, f in zip(v, wavy["cv"], wavy["fresh"])]) for k, v in orders.items()}
for k, r in runs.items(): print(f"{k:28s}", " ".join(f"{v:6.2f}" for v in r.mean(0)))
for k in ("covering list", "past average, smooth spread"):
    for t in (2, 3): print(f"after {t}: past table minus {k}: {interval(runs['past table'][:, t - 1] - runs[k][:, t - 1])}")
second = [int(o[1]) for o in orders["past table"]]
for j in sorted(set(second), key=second.count, reverse=True): print(f"second try of the past table: {name(j)}, on {second.count(j)} of 50")

print("\n2. The same with a fifth of the logbook left out: mean regret after 2 tries")
for k in range(5):
    part = log[fold != k]; short = portfolio(part, 2); small = PastTable(part)
    print(f"  without fifth {k + 1}: covering list {np.mean([regret(short, c, f)[1] for c, f in zip(wavy['cv'], wavy['fresh'])]):.1f}, past table {np.mean([regret(small.order(c, 2), c, f)[1] for c, f in zip(wavy['cv'], wavy['fresh'])]):.1f}")


def go_on(past, tried, cv, tries):
    """Leave the list: continue with the past table from the settings tried so far."""
    tried = list(tried)
    while len(tried) < tries:
        mean, spread = past.update(tried, cv[tried]); gain = expected_gain(mean, spread, mean[tried].min())
        gain[tried] = -np.inf; tried.append(int(gain.argmax()))
    return tried

print("\n3. Leaving the list after bad first tries, minus staying with it (search: from scratch, knows only the tries so far)")
for first, limit in ((1, 1.96), (2, 1.0)):
    print(f"  rule: the first {first} of the list all more than {limit} spreads worse than usual")
    for kind, data in (("like the past", like), ("wavier", wavy), ("straight", straight)):
        rows = []
        for i, (cv, f) in enumerate(zip(data["cv"], data["fresh"])):
            past = log[fold != fold[i]] if data is like else log
            plan = portfolio(past, 8); mean, spread = past.mean(0), past.std(0, ddof=1)
            if not all(cv[j] > mean[j] + limit * spread[j] for j in plan[:first]): continue
            stay = regret(plan, cv, f); start = plan[:max(first, 2)]  # a search needs two results to begin
            rows.append([regret(go_on(PastTable(past), plan[:first], cv, 8), cv, f) - stay, regret([int(j) for j in search_from([start], cv, 8)[0]], cv, f) - stay])
        if len(rows) < 3: print(f"    {kind}: rule met on {len(rows)} of {len(data['cv'])}"); continue
        rows = np.array(rows)
        for way, r in (("past table", rows[:, 0]), ("search", rows[:, 1])):
            print(f"    {kind}, {len(rows)} of {len(data['cv'])}, {way}: " + "; ".join(f"after {t}: {interval(r[:, t - 1])}" for t in (3, 4, 8)))
