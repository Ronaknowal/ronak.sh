"""Learning laws from single steps, in a table.

python sampled_updates.py          one quantile at a time, and the pairing mistake   (about 20 s)
python sampled_updates.py matched  C51 and Q-learning fed the same steps             (about 5 minutes)
python sampled_updates.py means    TD and quantile learning as estimators of a mean  (about 5 minutes)
python sampled_updates.py climb    error of the learned mean with one long tail, with sign and size  (about 1 minute)
"""
import json
import sys

import numpy as np
from backup_and_project import backup, middle_levels, project_c51, project_quantiles
from kiln import BOLD, CRACK, GAMMA, PLAIN, PRICE, RAW, Kiln, law, mean

TRUE_MEAN = (-1 + GAMMA * (1 - CRACK) * 5) / (1 - GAMMA * CRACK)       # at raw, a sale of mean 5


def quantile_step(x, levels, targets, alpha):
    """All pairs: every atom x_i compares itself with every target atom."""
    below = (targets[None, :] < x[:, None]).mean(axis=1)
    return x + alpha * (levels - below)


def rank_step(x, targets, alpha):
    """The mistake: atom i moves towards target atom i only."""
    return x + alpha * (targets - x)


def one_table(step, m=4, steps=200_000, seed=0):
    """Atoms for raw and fired, always bold. The step size falls like t^-0.7."""
    env, levels, x = Kiln(), middle_levels(m), np.zeros((2, m))
    s, _ = env.reset(seed=seed)
    for t in range(1, steps + 1):
        s_next, reward, terminated, _, _ = env.step(BOLD)
        targets = reward + GAMMA * (0 if terminated else 1) * x[s_next]
        x[s] = step(x[s], levels, targets, 20 / t ** 0.7)
        s = env.reset()[0] if terminated else s_next
    return x


def matched(places, seed, steps=5_000, alpha=0.1, epsilon=0.2):
    """One stream of experience, two tables: C51 (chances p) and Q-learning (Q)."""
    env, rng = Kiln(), np.random.default_rng(10_000 + seed)
    p = np.zeros((2, 2, len(places)))
    p[..., np.argmin(np.abs(places))] = 1.0                 # both start at 0
    Q, gap, differ, choices = p @ places, 0.0, 0, 0

    def greedy(values):
        return int(values[BOLD] > values[PLAIN] + 1e-9)

    s, _ = env.reset(seed=seed)
    for _ in range(steps):
        a = 0 if s == RAW else greedy(p[s] @ places)
        if s != RAW:
            choices, differ = choices + 1, differ + (a != greedy(Q[s]))
            if rng.random() < epsilon:
                a = int(rng.integers(2))
        s_next, reward, terminated, _, _ = env.step(a)
        if terminated:
            target, number = (np.array([reward]), np.array([1.0])), reward
        else:
            best = 0 if s_next == RAW else greedy(p[s_next] @ places)
            best_q = 0 if s_next == RAW else greedy(Q[s_next])
            target = reward + GAMMA * places, p[s_next, best]
            number = reward + GAMMA * Q[s_next, best_q]
        p[s, a] += alpha * (project_c51(target, places)[1] - p[s, a])
        Q[s, a] += alpha * (number - Q[s, a])
        gap = max(gap, float(np.abs(p @ places - Q).max()))
        s = env.reset()[0] if terminated else s_next
    return gap, differ, choices


def draw_sales(kind, shape, rng):
    """Five sales with mean 5. Standard deviation: sure 0, very heavy tails infinite, the others 5."""
    if kind == "sure":
        return np.full(shape, 5.0)
    if kind == "coin (0 or 10)":
        return 10.0 * (rng.random(shape) < 0.5)
    if "heavy tails" in kind:                               # Student t; fewer degrees, heavier tails
        return 5 + 5 / np.sqrt(3) * rng.standard_t(2 if "very" in kind else 3, shape)
    scale = 10 / np.sqrt(3)                                 # Pareto tail of shape 3, to one side only
    return 5 + scale * (rng.pareto(3, shape) - 0.5)


STEPS = {"TD": (.002, .005, .01, .02, .05, .1, .2, .5, 1), "quantiles": (.02, .05, .1, .2, .5, 1, 2, 4, 8)}


def estimate_means(method, alpha, kind, seed, runs, updates, m=32):
    """Signed error of the learned mean at raw. Every update uses one fresh sample at raw and one at fired."""
    rng = np.random.default_rng(seed)
    cracks, sales = rng.random((max(updates), runs)) < CRACK, draw_sales(kind, (max(updates), runs), rng)
    levels, errors = middle_levels(m), {}
    size = 1 if method == "TD" else m
    raw, fired = np.zeros((runs, size)), np.zeros((runs, size))
    for t in range(max(updates)):
        targets = -1 + GAMMA * np.where(cracks[t][:, None], raw, fired)
        if method == "TD":
            fired += alpha * (sales[t][:, None] - fired)
            raw += alpha * (targets - raw)
        else:
            below = (targets[:, None, :] < raw[:, :, None]).mean(axis=2)
            fired += alpha * (levels - (sales[t][:, None] < fired))
            raw += alpha * (levels - below)
        if t + 1 in updates:
            errors[t + 1] = raw.mean(axis=1) - TRUE_MEAN
    return errors


def compare_means():
    out, updates = {}, (200, 1000)
    print("median absolute error of the mean at raw; best step size on 200 tuning runs, then 500 new runs")
    print("  sale             updates   TD (step)       quantiles (step)   difference, 95% interval")
    for kind in ("sure", "coin (0 or 10)", "heavy tails", "very heavy tails", "one long tail"):
        tuned = {name: {a: estimate_means(name, a, kind, 1, 200, updates) for a in steps}
                 for name, steps in STEPS.items()}
        for n in updates:
            best = {name: min(STEPS[name], key=lambda a: np.median(np.abs(tuned[name][a][n]))) for name in STEPS}
            e = {name: np.abs(estimate_means(name, best[name], kind, 2, 500, (n,))[n]) for name in STEPS}
            pick = np.random.default_rng(3).integers(500, size=(2000, 500))
            gaps = np.median(e["quantiles"][pick], axis=1) - np.median(e["TD"][pick], axis=1)
            low, high = np.percentile(gaps, [2.5, 97.5])
            print(f"  {kind:16s} {n:7d}   {np.median(e['TD']):.3f} ({best['TD']:<5g})   "
                  f"{np.median(e['quantiles']):.3f} ({best['quantiles']:<4g})       {low:+.3f} to {high:+.3f}", flush=True)
            out[f"{kind}, {n}"] = {"step": best, "errors": {k: v.round(4).tolist() for k, v in e.items()},
                                   "tuning": {k: {str(a): round(float(np.median(np.abs(r[n]))), 4) for a, r in v.items()}
                                              for k, v in tuned.items()}, "interval": [low, high]}
    json.dump(out, open("means.json", "w"))


def climb(kind="one long tail", alpha=0.5, m=32):
    """How far is the learned mean still below the true one, and how large is the error?"""
    levels = middle_levels(m)
    fired = law(5 + 10 / np.sqrt(3) * ((1 - levels) ** (-1 / 3) - 1.5), np.full(m, 1 / m))    # exact quantiles
    raw = law([0.0], [1.0])
    for _ in range(100):
        raw = project_quantiles(backup(fired, raw), m)
    print(f"{kind}: exact mean {TRUE_MEAN:.3f}, mean of {m} settled exact quantiles {mean(raw):.3f}")
    errors = estimate_means("quantiles", alpha, kind, 4, 300, (200, 1000, 5000))
    print(f"quantile learning from 0, step size {alpha}, 300 runs: median error of the learned mean")
    for n, e in errors.items():
        print(f"  after {n:5,} updates: with sign {np.median(e):+.2f}, size {np.median(np.abs(e)):.2f}")


def compare_matched(seeds=100):
    print(f"{seeds} runs of 5,000 steps each, same experience for both tables")
    for low, high in ((-10, 10), (-10, 8)):
        rows = [matched(np.linspace(low, high, 51), seed) for seed in range(seeds)]
        print(f"  places {low} to {high}: largest gap between a C51 mean and Q {max(r[0] for r in rows):.1e}, "
              f"different greedy choices {sum(r[1] for r in rows):,} of {sum(r[2] for r in rows):,}")


def main():
    x = 5.0
    for sample in (0.0, 10.0):
        after = quantile_step(np.array([x]), np.array([0.25]), np.array([sample]), 1.0)[0]
        print(f"level 0.25, step size 1: atom at 5, sample {sample:.0f}: moves to {after:.2f}")
    right, wrong = one_table(quantile_step), one_table(lambda x, levels, targets, a: rank_step(x, targets, min(a / 20, 1)))
    print("four atoms after 200,000 steps, always bold")
    for name, x in (("all pairs", right), ("rank by rank", wrong)):
        print(f"  {name:13s} fired {np.round(x[1], 1) + 0}   raw {np.round(x[0], 1) + 0}")


if __name__ == "__main__":
    {"": main, "matched": compare_matched, "means": compare_means, "climb": climb}[(sys.argv + [""])[1]]()
