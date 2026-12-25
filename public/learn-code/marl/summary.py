"""Reads results.json (every final run) and prints the numbers of the lesson.

  python summary.py            uses the shipped results.json
"""
import json
import numpy as np

ARMS = ["00", "01", "10", "11"]
NAMES = {"00": "separate, own view", "01": "separate, all-seeing", "10": "shared, own view", "11": "shared, all-seeing"}
DRAWS = 10_000


def middle_half(x, axis=-1):
    """Interquartile mean: drop the lowest and the highest quarter, average the rest."""
    x = np.sort(x, axis)
    quarter = x.shape[axis] // 4
    return np.take(x, np.arange(quarter, x.shape[axis] - quarter), axis).mean(axis)


def interval(draws):
    return np.percentile(draws, [2.5, 97.5])


def main_effects(arm):
    """arm: name -> number (or one number per bootstrap draw). Each cause is averaged over the other."""
    return {"all-seeing minus own view": (arm["01"] + arm["11"] - arm["00"] - arm["10"]) / 2,
            "shared minus separate": (arm["10"] + arm["11"] - arm["00"] - arm["01"]) / 2}


def home_minus_away(matrix, pick):
    """Own play minus cross-play after drawing runs `pick`; a run never counts as its own stranger."""
    sub = matrix[np.ix_(pick, pick)]
    return np.diag(matrix)[pick].mean() - sub[pick[:, None] != pick[None]].mean()


def by_arm(records, value):
    """arm -> one number (or one list) per run"""
    return {a: np.array([value(r) for r in records if f"{r['shared']}{r['all_seeing']}" == a]) for a in ARMS}


def draw_runs(last, rng):
    """arm -> DRAWS averages, each after drawing the arm's runs again"""
    return {a: middle_half(x[rng.integers(len(x), size=(DRAWS, len(x)))]) for a, x in last.items()}


def helps_more(arm):
    return (arm["11"] - arm["10"]) - (arm["01"] - arm["00"])


if __name__ == "__main__":
    data = json.load(open("results.json"))
    rng = np.random.default_rng(0)
    batches = {"first batch, seeds 1000 to 1019": [r for r in data["final"] if r["seed"] < 2000],
               "second batch, seeds 2000 to 2019": [r for r in data["final"] if r["seed"] >= 2000],
               "both batches": data["final"]}
    for title, records in batches.items():
        last, cleared = by_arm(records, lambda r: r["evaluation_return"][-1]), by_arm(records, lambda r: r["nights_cleared"][-1])
        checks, step = by_arm(records, lambda r: r["evaluation_return"]), by_arm(records, lambda r: r["step_size"])
        draw, centre = draw_runs(last, rng), {a: middle_half(last[a]) for a in ARMS}
        print(f"{title.upper()}: evaluation return after 150 updates, middle-half mean [95% interval]")
        for a in ARMS:
            low, high = interval(draw[a])
            print(f"  {NAMES[a]:<21} step {step[a][0]:<5}  {centre[a]:.2f} [{low:.2f}, {high:.2f}]  lowest {last[a].min():.2f}  highest {last[a].max():.2f}"
                  f"  both gone in 9 of 10 nights: {(cleared[a] >= 1800).sum()} of {len(cleared[a])} runs")
        print("  runs at or above the hand rule (3.507):", sum(int((x >= 3.507).sum()) for x in last.values()), "of", len(records))
        print(f"  two main effects, {len(records) // 2} runs against {len(records) // 2}   [95% interval]   [97.5% interval, for two questions]")
        for name, value in main_effects(centre).items():
            effect = main_effects(draw)[name]
            (low, high), (lower, higher) = interval(effect), np.percentile(effect, [1.25, 98.75])
            print(f"    {name:<26} {value:+.3f} [{low:+.3f}, {high:+.3f}] [{lower:+.3f}, {higher:+.3f}]")
        low, high = interval(helps_more(draw))
        print(f"    more help for shared nets  {helps_more(centre):+.3f} [{low:+.3f}, {high:+.3f}]")
        if title == "both batches":
            for a in ARMS:
                print(f"  {NAMES[a]:<21} every 25 updates: " + " ".join(f"{v:5.2f}" for v in middle_half(checks[a], 0)))
        print()

    print("STEP SIZES: mean of the tuning runs (4 per number), after 25 updates / after 150 updates")
    sizes = sorted({r["step_size"] for r in data["tuning"]})
    print(" " * 22 + "".join(f"{s:>15g}" for s in sizes))
    for a in ARMS:
        row = []
        for s in sizes:
            runs = np.array([r["evaluation_return"] for r in data["tuning"] if f"{r['shared']}{r['all_seeing']}" == a and r["step_size"] == s])
            row.append(f"{runs[:, 1].mean():.2f} / {runs[:, -1].mean():.2f}" if len(runs) else "-")
        print(f"{NAMES[a]:<22}" + "".join(f"{x:>15}" for x in row))

    print("\nCROSS-PLAY, first batch: own partner against partners from other runs of the same program")
    matrices = {a: np.array(data["cross"][a]) for a in ARMS}
    for a in ARMS:
        m = matrices[a]
        off = m[~np.eye(len(m), dtype=bool)]
        better = sum(int((np.delete(m[r], r) > m[r, r]).any()) for r in range(len(m)))
        print(f"{NAMES[a]:<22} own {np.diag(m).mean():.2f}   others {off.mean():.2f}   (lowest pair {off.min():.2f})   Miras with a better stranger: {better} of {len(m)}")
    value = np.mean([home_minus_away(matrices[a], np.arange(len(matrices[a]))) for a in ARMS])
    draws = [np.mean([home_minus_away(matrices[a], rng.integers(len(matrices[a]), size=len(matrices[a]))) for a in ARMS]) for _ in range(2000)]
    low, high = interval(draws)
    print(f"all arms together: own minus others {value:.2f} [{low:.2f}, {high:.2f}]")
