"""How wide is the range of settings that works, and what KL does each setting cause?

    python compare.py run 0 5 trpo:0.01 plain:1     # seeds 0 to 4 of each named setting
    python compare.py report                        # read all saved runs, print the tables
    python compare.py final                         # the two chosen settings on fresh seeds

Each run is saved in runs/. Everything was fixed before the first run: 20 updates of
2,048 steps, 10 runs a setting. A run works if its evaluation return after the last
update is at least 475. A setting works if at least 8 of its 10 runs do.
"""
import json
import pathlib
import sys

import numpy as np

from trpo import plain_update, train, trpo_update

HERE = pathlib.Path(__file__).resolve().parent
RUNS = HERE / "runs"
WORKS, ENOUGH = 475, 8


def one(arm, setting, seed):
    if arm == "trpo":
        update = lambda *batch: trpo_update(*batch, max_kl=setting)
    elif arm == "damp":                                   # limit 0.01, another damping
        update = lambda *batch: trpo_update(*batch, max_kl=0.01, damping=setting)
    else:
        update = lambda *batch: plain_update(*batch, step_size=setting)
    log, _ = train(update, seed)
    keep = lambda v: v if v is None or isinstance(v, int) else float(f"{v:.6g}")
    keys = [k for k in ("predicted", "kl", "kl_next", "gain", "cuts", "training", "evaluation")
            if any(k in line for line in log)]
    return dict(arm=arm, setting=setting, seed=seed,
                **{k: [keep(line[k]) for line in log if k in line] for k in keys})


def run(first, last, names):
    RUNS.mkdir(exist_ok=True)
    for seed in range(first, last):
        for name in names:
            arm, setting = name.split(":")
            path = RUNS / f"{arm}-{setting}-{seed:03d}.json"
            if not path.exists():
                part = path.with_suffix(".part")
                part.write_text(json.dumps(one(arm, float(setting), seed)), encoding="utf8")
                part.replace(path)


def iqm(x):
    """Mean of the middle half, along the last axis; the runs at the edges count in part."""
    x = np.sort(np.asarray(x, float), axis=-1)
    n = x.shape[-1]
    inside = np.minimum(np.arange(1, n + 1), 0.75 * n) - np.maximum(np.arange(n), 0.25 * n)
    return (x * np.clip(inside, 0, 1)).sum(-1) / (0.5 * n)


def interval(*groups, resamples=10_000, seed=0):
    """95% bootstrap interval over runs of the IQM, or of a difference of two IQMs."""
    rng = np.random.default_rng(seed)
    draws = [iqm(rng.choice(np.asarray(g, float), (resamples, len(g)))) for g in groups]
    return np.percentile(draws[0] if len(draws) == 1 else draws[0] - draws[1], [2.5, 97.5])


def load():
    table = {}
    for path in sorted(RUNS.glob("*.json")):
        r = json.loads(path.read_text(encoding="utf8"))
        table.setdefault((r["arm"], r["setting"], r["seed"] >= 100), []).append(r)
    return table


def line(name, rs):
    ends, means = [r["evaluation"][-1] for r in rs], [np.mean(r["evaluation"]) for r in rs]
    kl = np.concatenate([r["kl"] for r in rs])
    low, high = interval(means)
    return (f"{name:13s} {sum(e >= WORKS for e in ends):3d} of {len(rs)}  {iqm(ends):7.1f}"
            f"  {iqm(means):7.1f} ({low:5.1f} to {high:5.1f})  {np.median(kl):9.6f}  {kl.max():9.6f}")


HEAD = ("setting       runs that    last   mean of 4 tests, with 95%     actual KL per update\n"
        "              work         test   interval over runs            middle     largest")


def report(table):
    print(HEAD)
    for arm in ("plain", "trpo", "damp"):
        for (a, setting, fresh), rs in sorted(table.items()):
            if a == arm and not fresh:
                print(line(f"{arm} {setting:g}", rs))
    print("\nTRPO only: medians over all updates")
    print("setting       predicted/limit  actual/limit  same, on the next states  updates cut short")
    for (a, setting, fresh), rs in sorted(table.items(), reverse=True):
        if a != "plain" and not fresh:
            limit = setting if a == "trpo" else 0.01
            part = lambda k: np.median(np.concatenate([r[k] for r in rs])) / limit
            cuts = np.concatenate([r["cuts"] for r in rs])
            print(f"{a + f' {setting:g}':13s} {part('predicted'):15.2f}  {part('kl'):12.2f}"
                  f"  {part('kl_next'):24.2f}  {(cuts > 0).sum():6d} of {cuts.size}")
    save(table)


def save(table):
    """What the drawings on the page read."""
    rows = []
    for (arm, setting, fresh), rs in sorted(table.items()):
        kl = np.concatenate([r["kl"] for r in rs])
        rows.append(dict(arm=arm, setting=float(f"{setting:g}"), last=[r["evaluation"][-1] for r in rs],
                         works=sum(r["evaluation"][-1] >= WORKS for r in rs),
                         mean=[float(f"{np.mean(r['evaluation']):.4g}") for r in rs],
                         kl=[float(f"{v:.3g}") for v in np.percentile(kl, [0, 25, 50, 75, 100])],
                         fresh=fresh))
    both = dict(settings=[r for r in rows if not r["fresh"]], final=[r for r in rows if r["fresh"]])
    (HERE / "runs-summary.json").write_text(json.dumps(both), encoding="utf8")


def final(table):
    fresh = {k: v for k, v in table.items() if k[2]}
    print(HEAD)
    for (a, setting, _), rs in sorted(fresh.items()):
        print(line(f"{a} {setting:g}", rs))
    first, second = (np.array([np.mean(r["evaluation"]) for r in fresh[k]]) for k in sorted(fresh, reverse=True))
    low, high = interval(first, second)
    print(f"\ntrpo minus plain, mean of 4 tests: {iqm(first) - iqm(second):+.1f}, 95% interval {low:+.1f} to {high:+.1f}")


if __name__ == "__main__":
    if sys.argv[1:2] == ["run"]:
        run(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:])
    else:
        {"report": report, "final": final}[sys.argv[1] if sys.argv[1:] else "report"](load())
