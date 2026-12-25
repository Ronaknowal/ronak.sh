"""Single runs, seen from close up. They feed three drawings of the lesson.

python close_up.py            seconds (needs scikit-learn for the digit); writes results/close_up.json
"""
import json
import numpy as np
from bandits import Q_TRUE, ROUTES, UCB1, averages, epsilon_greedy, decaying_epsilon, play, reward_tables, ucb, ucb_totals
from digits_bandit import digit, halves, features, K

out = {}
rng, luck = np.random.default_rng(9410), np.random.default_rng(9411)
on_time, pulls, realised, regret, ledger, skill = np.zeros(3), np.zeros(3), 0.0, 0.0, [0], [0]
for t in range(300):                                            # one courier, epsilon 0.1
    a = int(epsilon_greedy(on_time, pulls, t, rng, 0.1))
    reward = int(luck.random() < Q_TRUE[a])
    on_time[a], pulls[a] = on_time[a] + reward, pulls[a] + 1
    regret += Q_TRUE.max() - Q_TRUE[a]
    realised += Q_TRUE.max() - reward
    ledger.append(round(realised, 2)); skill.append(round(regret, 2))
out["two ways"] = {"realised": ledger, "regret": skill}
print(f"one run, 300 mornings: pulls {pulls.astype(int)}, Reg_t {regret:.1f}, realised {realised:.1f}, lowest realised {min(ledger):.1f}")

rng, luck = np.random.default_rng(9420), np.random.default_rng(9421)
on_time, pulls = np.array([2.0, 6, 3]), np.array([4.0, 10, 6])
for t in range(20, 1000):                                       # UCB1 goes on from the table in the lesson
    a = int(ucb(on_time, pulls, t, rng))
    on_time[a] += luck.random() < Q_TRUE[a]
    pulls[a] += 1
q, total = averages(on_time, pulls), ucb_totals(on_time, pulls, 1000)
out["later"] = {"pulls": pulls.tolist(), "average": q.tolist(), "bonus": (total - q).tolist()}
print("UCB1 after 1,000 mornings:", "; ".join(f"{n} {int(p)} pulls, {v:.3f} + {b - v:.3f}" for n, p, v, b in zip(ROUTES, pulls, q, total)))

rows = np.random.default_rng(100).permutation(halves[1])        # the first scoring order of digits_bandit.py
inverse, xr = np.tile(np.eye(17), (K, 1, 1)), np.zeros((K, 17))
STEP = 150
for t, i in enumerate(rows[:STEP + 1]):
    x = features[i]
    guess, width = np.einsum("aij,aj,i->a", inverse, xr, x), np.sqrt(np.einsum("i,aij,j->a", x, inverse, x))
    a = int(np.argmax(guess + width))
    if t < STEP:
        u = inverse[a] @ x
        inverse[a] -= np.outer(u, u) / (1 + x @ u)
        xr[a] += float(a == digit[i]) * x
from sklearn.datasets import load_digits
out["picture"] = {"ink": load_digits().data[i].astype(int).tolist(), "digit": int(digit[i]), "guess": guess.round(3).tolist(),
                  "width": width.round(3).tolist(), "named": a, "t": STEP}
print(f"picture {STEP + 1}: a {digit[i]}; best guess {guess.argmax()}, LinUCB names {a}")

RUNS = 1000                                                      # growth of the regret with constant and decaying epsilon
qs = np.tile(Q_TRUE, (RUNS, 1))
tables, marks = reward_tables(qs, 5000, np.random.default_rng(9430)), [10, 30, 60] + list(range(100, 5001, 100))
for name, rule, setting in (("greedy", epsilon_greedy, 0.0), ("constant 0.1", epsilon_greedy, 0.1), ("decaying, c = 10", decaying_epsilon, 10)):
    s = play(rule, setting, qs, tables, np.random.default_rng(9431), marks)
    out[name] = [[m, round(v.mean(), 2)] for m, v in s["marks"].items()]
    print(f"{name:17} mean Reg_t at 1,000 / 2,000 / 5,000:", " ".join(f"{s['marks'][m].mean():.1f}" for m in (1000, 2000, 5000)))
json.dump(out, open("results/close_up.json", "w"))
