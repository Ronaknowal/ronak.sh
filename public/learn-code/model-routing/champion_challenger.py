"""Try a challenger model safely: stable assignment per conversation, then a UCB1 bandit.

Part 1 shows why the assignment key must be the conversation, not the turn.
Part 2 lets UCB1 shift traffic between a champion and a challenger, with the reward
"answer judged good, minus a cost penalty". The two models' true rates are invented
for the simulation and printed at the end.

Run:  python champion_challenger.py
"""
import math
import random


def fnv1a(text):
    """32-bit FNV-1a hash of a string (the same function in any language gives the same value)."""
    h = 0x811C9DC5
    for byte in text.encode("utf-8"):
        h = ((h ^ byte) * 0x01000193) & 0xFFFFFFFF
    return h


def arm(key, challenger_percent):
    return "challenger" if fnv1a(key) % 100 < challenger_percent else "champion"


print("Part 1: which model answers each turn, 50% of keys to the challenger")
for conv in ("conv-1", "conv-2", "conv-3"):
    per_turn = [arm(f"{conv}:turn-{t}", 50)[:5] for t in range(1, 5)]
    per_session = [arm(conv, 50)[:5] for _ in range(1, 5)]
    print(f"  {conv}  per-turn key: {' '.join(per_turn)}   per-conversation key: {' '.join(per_session)}")

# Part 2. UCB1 (Auer, Cesa-Bianchi and Fischer, 2002) on reward = good - ALPHA * cost.
ARMS = {"champion": (0.80, 1.0), "challenger": (0.84, 0.6)}   # (true good-answer rate, cost per request)
ALPHA, STEPS = 0.10, 5000
rng = random.Random(7)
n = {a: 0 for a in ARMS}
total = {a: 0.0 for a in ARMS}
print(f"\nPart 2: UCB1, reward = good answer (0 or 1) - {ALPHA} x cost")
for t in range(1, STEPS + 1):
    untried = [a for a in ARMS if n[a] == 0]
    if untried:
        choice = untried[0]
    else:
        choice = max(ARMS, key=lambda a: total[a] / n[a] + math.sqrt(2 * math.log(t) / n[a]))
    good_rate, cost = ARMS[choice]
    total[choice] += (1.0 if rng.random() < good_rate else 0.0) - ALPHA * cost
    n[choice] += 1
    if t in (100, 500, 1000, 5000):
        share = n["challenger"] / t
        print(f"  after {t:5d} requests: challenger served {share:6.1%}; mean reward "
              f"champion {total['champion'] / n['champion']:.3f} (n={n['champion']}), "
              f"challenger {total['challenger'] / n['challenger']:.3f} (n={n['challenger']})")
for a, (good_rate, cost) in ARMS.items():
    print(f"  true expected reward of the {a}: {good_rate - ALPHA * cost:.3f}")
