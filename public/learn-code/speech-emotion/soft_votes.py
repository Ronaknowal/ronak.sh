"""Five simulated listeners: learn from the majority or from the spread of the votes?"""
import numpy as np
from sklearn.linear_model import LogisticRegression

THRESHOLDS = np.array([-0.8, -0.3, 0.0, 0.4, 0.7])        # some listeners say "raised" sooner than others


def chance(z):
    return 1 / (1 + np.exp(-z))


def listen(rng, count):
    """One hidden strength per clip, and how many of five listeners say yes."""
    strength = rng.normal(0, 1.5, count)
    return strength[:, None], (rng.random((count, 5)) < chance(strength[:, None] + THRESHOLDS)).sum(axis=1)


rows, saved = [], []
for seed in range(3001, 3011):
    rng = np.random.default_rng(seed)
    x, votes = listen(rng, 400)
    X, V = listen(rng, 4000)
    majority = LogisticRegression(C=1e6).fit(x, votes >= 3)
    twice, answer = np.concatenate([x, x]), np.repeat([1, 0], 400)
    spread = LogisticRegression(C=1e6).fit(twice, answer, sample_weight=np.concatenate([votes, 5 - votes]) / 5)
    clear, close = np.maximum(V, 5 - V) == 5, np.maximum(V, 5 - V) == 3
    row = [clear.mean(), close.mean()]
    for model in (majority, spread):
        q = np.clip(model.predict_proba(X)[:, 1], 1e-9, 1 - 1e-9)
        same = (q >= 0.5) == (V >= 3)
        loss = -(V / 5 * np.log(q) + (1 - V / 5) * np.log(1 - q)).mean()
        row += [loss, same.mean(), same[clear].mean(), same[close].mean()]
        saved.append(q)
    saved.append(V)
    rows.append(row)
rows = np.array(rows)
if __name__ == "__main__":
    np.savez_compressed("soft-votes-answers.npz", answers=np.array(saved))
    print("mean of ten draws, 4,000 test clips each")
    print(f"clips with 5-0 votes {rows[:, 0].mean():.2f}, with 3-2 votes {rows[:, 1].mean():.2f}")
    print("learned from   cross-entropy   agrees with majority: all    5-0    3-2")
    for name, k in (("majority", 2), ("spread", 6)):
        print(f"{name:12s} {rows[:, k].mean():13.3f} {rows[:, k + 1].mean():28.3f} {rows[:, k + 2].mean():6.3f} {rows[:, k + 3].mean():6.3f}")
    print("spread has the lower cross-entropy in", (rows[:, 6] < rows[:, 2]).sum(), "of 10 draws")
