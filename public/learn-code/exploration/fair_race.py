"""A fair race: each rule's setting is chosen on 400 problems and scored on 1,000 others.

python fair_race.py            about 6 minutes; writes results/fair_race.npz and fair_race.json
"""
import json
import numpy as np
from bandits import (UCB1, decaying_epsilon, epsilon_greedy, interval, optimistic, play, random_choice, reward_tables,
                     thompson, ucb, ucb1_tuned)

ARMS, PULLS, LONG, CHOOSE_ON, SCORE_ON = 5, 2000, 20000, 400, 1000
FAMILIES = {"wide": (0.0, 1.0), "close": (0.4, 0.6), "rare": (0.0, 0.1)}      # range of the true chances
TUNED = {
    "constant epsilon": (epsilon_greedy, [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.4]),
    "decaying epsilon": (decaying_epsilon, [0.5, 1, 2, 5, 10, 30, 100]),
    "bonus": (ucb, [0.05, 0.1, 0.2, 0.35, 0.5, 1, UCB1]),
    "optimistic start": (optimistic, [1, 2, 4, 8, 16, 32, 64])}
FIXED = {"UCB1": (ucb, UCB1), "UCB1-Tuned": (ucb1_tuned, None), "Thompson": (thompson, (1, 1)), "greedy": (epsilon_greedy, 0.0), "random": (random_choice, None)}


def problems(family, seed, count, pulls):
    rng = np.random.default_rng(seed)
    low, high = FAMILIES[family]
    q = low + (high - low) * rng.random((count, ARMS))
    return q, reward_tables(q, pulls, rng)


saved, summary = {}, {}
for f, family in enumerate(FAMILIES):
    choose_q, choose_tables = problems(family, 9000 + f, CHOOSE_ON, PULLS)
    score_q, score_tables = problems(family, 9100 + f, SCORE_ON, PULLS)
    long_q, long_tables = problems(family, 9150 + f, CHOOSE_ON, LONG)
    result = summary[family] = {"tuned": {}, "fixed": {}, "long": {}}
    for name, (rule, grid) in TUNED.items():
        first = [play(rule, s, choose_q, choose_tables, np.random.default_rng(9201))["regret"].mean() for s in grid]
        best = int(np.argmin(first))
        scored = [play(rule, s, score_q, score_tables, np.random.default_rng(9202))["regret"] for s in grid]
        saved[f"{family}/{name}"] = np.array(scored, np.float32)
        result["tuned"][name] = {"grid": grid, "choose": first, "best": best, "score": [s.mean() for s in scored]}
        result["long"][name] = play(rule, grid[best], long_q, long_tables, np.random.default_rng(9203), [2000, 5000, 10000, 20000])
    for name, (rule, setting) in FIXED.items():
        saved[f"{family}/{name}"] = play(rule, setting, score_q, score_tables, np.random.default_rng(9202))["regret"].astype(np.float32)
        if name in ("Thompson", "UCB1", "UCB1-Tuned"):
            result["long"][name] = play(rule, setting, long_q, long_tables, np.random.default_rng(9203), [2000, 5000, 10000, 20000])
    for name, s in result["long"].items():
        saved[f"{family}/long/{name}"] = np.array([s["marks"][m] for m in (2000, 5000, 10000, 20000)], np.float32)
        result["long"][name] = {m: v.mean() for m, v in s["marks"].items()}

    chance = saved[f"{family}/Thompson"].astype(float)
    print(f"\n{family}: chances between {FAMILIES[family][0]} and {FAMILIES[family][1]}; regret after {PULLS:,} pulls, {SCORE_ON:,} problems")
    print("rule               setting    mean  median   worst tenth from | minus Thompson (95% interval)")
    rows = [(n, t["grid"][t["best"]], saved[f"{family}/{n}"][t["best"]], t["best"] in (0, len(t["grid"]) - 1)) for n, t in result["tuned"].items()]
    rows += [(n, None, saved[f"{family}/{n}"], False) for n in FIXED]
    for name, setting, x, edge in rows:
        x = x.astype(float)
        low, high = interval(x - chance)
        result["fixed" if setting is None else "tuned"].setdefault(name, {}).update(
            mean=x.mean(), median=float(np.median(x)), tenth=float(np.quantile(x, 0.9)), minus=(x - chance).mean(), interval=[low, high])
        shown = "" if setting is None else f"{setting:.4g}" + (" (edge)" if edge else "")
        print(f"{name:18} {shown:9} {x.mean():6.1f}  {np.median(x):6.1f}   {np.quantile(x, 0.9):6.1f}            | "
              + ("" if name == "Thompson" else f"{(x - chance).mean():6.1f} ({low:.1f} to {high:.1f})"))
    print("after 2,000 and 20,000 pulls, 400 further problems:",
          "; ".join(f"{n} {v[2000]:.1f} and {v[20000]:.1f}" for n, v in result["long"].items()))

print("\nThe setting chosen in one family, scored in another (rows: chosen in; columns: scored in wide, close, rare)")
for name in TUNED:
    print(name)
    for chosen in FAMILIES:
        best = summary[chosen]["tuned"][name]["best"]
        print(f"   {chosen:6}", "  ".join(f"{summary[scored]['tuned'][name]['score'][best]:6.1f}" for scored in FAMILIES))
np.savez_compressed("results/fair_race.npz", **saved)
json.dump(summary, open("results/fair_race.json", "w"), indent=1, default=float)
