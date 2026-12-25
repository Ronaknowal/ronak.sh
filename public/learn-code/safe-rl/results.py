"""Reads results/tuning.json and results/runs.json and prints every number of section 9. Trains nothing."""
import json
import math
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent / "results"
LIMIT, KEPT = 0.5, 0.55
ENOUGH = {"given": 10.95, "doubled": 10.95, "wilder": 9.51}       # 92% of the best pallets under the limit
WORLDS = {"given": "as given", "doubled": "pay doubled", "wilder": "wilder load"}


def interval(x, y=None):
    """95% bootstrap interval of a mean, or of a difference of means (arms use separate draws)."""
    rng = np.random.default_rng(0)
    mean = lambda v: v[rng.integers(len(v), size=(10000, len(v)))].mean(1)
    x = np.asarray(x, float)
    draws = mean(x) if y is None else mean(x) - mean(np.asarray(y, float))
    return np.percentile(draws, [2.5, 97.5])


def spread_difference(x, y):
    rng = np.random.default_rng(0)
    sd = lambda v: v[rng.integers(len(v), size=(10000, len(v)))].std(1, ddof=1)
    return np.percentile(sd(np.asarray(x)) - sd(np.asarray(y)), [2.5, 97.5])


def exact_interval(k, n):
    """Exact (Clopper-Pearson) 95% interval of a share: no share outside it leaves a chance above 2.5% on that side."""
    def tail(p, first, last):
        return sum(math.comb(n, i) * p**i * (1 - p)**(n - i) for i in range(first, last + 1))

    def halve(too_low):
        low, high = 0.0, 1.0
        for _ in range(60):
            middle = (low + high) / 2
            low, high = (middle, high) if too_low(middle) else (low, middle)
        return low
    return (halve(lambda p: tail(p, k, n) < 0.025) if k else 0.0), (halve(lambda p: tail(p, 0, k) > 0.025) if k < n else 1.0)


def passes(d, ceiling, with_pallets):
    """Which runs pass: knocks at most `ceiling`, and if asked, enough pallets too."""
    return (d["cost"] <= ceiling) & ((d["pallets"] >= ENOUGH[d["world"]]) | (not with_pallets))


def summary(runs):
    get = lambda key: np.array([r[key] for r in runs], float)
    cost, pallets, world = get("cost"), get("pallets"), runs[0]["world"]
    kept = (cost <= KEPT) & (pallets >= ENOUGH[world])
    return dict(world=world, arm=runs[0]["arm"], step=runs[0]["step"], runs=len(runs), kept=int(kept.sum()), within=int((cost <= KEPT).sum()),
                pallets=pallets, cost=cost, exploring=get("cost_exploring"), training=get("training_cost"), jams=get("jams"), nu=get("nu"), nu_sum=get("nu_sum"), kept_each=kept)


def load():
    groups = {}
    for r in json.load(open(HERE / "runs.json")):
        groups.setdefault((r["world"], r["arm"]), []).append(r)
    return {key: summary(sorted(runs, key=lambda r: r["seed"])) for key, runs in groups.items()}


if __name__ == "__main__":
    tuning = json.load(open(HERE / "tuning.json"))
    print("tuning (as given, seeds 1000 to 1019): chosen setting, and knocks spent on trying all settings")
    for kind, t in tuning.items():
        print(f"  {kind:14s} {t['arm']:18s} actor step {t['step']:<5g} mean {t['pallets']:.2f} pallets, {t['cost']:.2f} knocks   settings {t['settings']:3d}   knocks spent {t['knocks_spent']:,}")
    data = load()
    named = lambda text, mark: next((d for (w, a), d in data.items() if w == mark and a.startswith(text + ":")), None)
    for world, title in WORLDS.items():
        print(f"\n{title}\n  arm              kept      pallets  knocks (95% interval)   largest  sd    exploring  in training  jams/1,000  price at the end")
        for (w, arm), d in data.items():
            if w == world:
                low, high = interval(d["cost"])
                print(f"  {arm:16s} {d['kept']:3d}/{d['runs']:3d}   {d['pallets'].mean():6.2f}   {d['cost'].mean():.3f} ({low:.3f} to {high:.3f})   {d['cost'].max():.2f}   {d['cost'].std(ddof=1):.3f}   {d['exploring'].mean():.2f}       {d['training'].mean():.3f}       {1000 * d['jams'].mean() / 6000:5.1f}       {d['nu'].mean():.2f}")
        for name, text in (("charge", "charge"), ("multiplier", "multiplier"), ("damped", "with k_P")):
            d = named(name, world)
            costly, few = (d["cost"] > KEPT).sum(), ((d["cost"] <= KEPT) & (d["pallets"] < ENOUGH[world])).sum()
            line = f"  {text}: too many knocks in {costly}, too few pallets in {few} more; at most 0.50 knocks in {(d['cost'] <= LIMIT).sum()}"
            if name != "charge":
                alpha_nu = float(d["arm"].split(":")[1].split(",")[0])
                line += "; last price: smallest, middle half, largest " + ", ".join(f"{q:.1f}" for q in np.percentile(d["nu"], [0, 25, 75, 100]))
                line += f"; bill: {d['nu_sum'].mean() / alpha_nu / 300:.3f}, excess {d['training'].mean() - LIMIT:.3f}"
            print(line)
        a, b, c = named("multiplier", world), named("charge", world), named("damped", world)
        share = lambda d: "{} of {} (exact 95% interval {:.1f} to {:.1f}%)".format(d["kept"], d["runs"], *(100 * x for x in exact_interval(d["kept"], d["runs"])))
        print("  kept: " + ", ".join(f"{n} {share(d)}" for n, d in (("multiplier", a), ("charge", b), ("with k_P", c))))
        low, high = 100 * interval(a["kept_each"], b["kept_each"])
        print(f"  multiplier minus charge, share kept: {100 * (a['kept_each'].mean() - b['kept_each'].mean()):+.0f} points ({low:+.0f} to {high:+.0f})")
        low, high = 100 * interval(c["kept_each"], a["kept_each"])
        print(f"  k_P minus multiplier, share kept: {100 * (c['kept_each'].mean() - a['kept_each'].mean()):+.0f} points ({low:+.0f} to {high:+.0f})")
        low, high = interval(c["training"], a["training"])
        print(f"  k_P minus sum only, knocks per training shift: {c['training'].mean() - a['training'].mean():+.3f} ({low:+.3f} to {high:+.3f})")
        low, high = spread_difference(c["cost"], a["cost"])
        print(f"  k_P minus sum only, spread of final knocks:    {c['cost'].std(ddof=1) - a['cost'].std(ddof=1):+.3f} ({low:+.3f} to {high:+.3f})")

    print("\nruns of 100 that pass a stricter or a looser rule: knocks only (knocks and at least 92% of the pallets)")
    print("                              at most 0.50   at most 0.55   at most 0.60")
    for world, title in WORLDS.items():
        for name in ("charge", "multiplier", "damped"):
            d = named(name, world)
            print(f"  {title:12s} {d['arm']:14s} " + "   ".join(f"{passes(d, x, False).sum():6d} ({passes(d, x, True).sum():3d})" for x in (0.5, 0.55, 0.6)))
        for one, other in (("multiplier", "charge"), ("damped", "multiplier")):
            for both, text in ((False, "knocks only"), (True, "knocks and pallets")):
                cells = []
                for x in (0.5, 0.55, 0.6):
                    u, v = passes(named(one, world), x, both), passes(named(other, world), x, both)
                    low, high = 100 * interval(u, v)
                    cells.append(f"{100 * (u.mean() - v.mean()):+.0f} ({low:+.0f} to {high:+.0f})")
                print(f"    {one} minus {other}, {text}: " + ", ".join(cells))
