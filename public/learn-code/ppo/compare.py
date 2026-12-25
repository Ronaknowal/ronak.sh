"""The comparisons of the lesson, on our Pendulum.

    python compare.py run tune clip-10 0.001 200 6     # group, arm, step size, first seed, runs
    python compare.py report                           # read runs/, print every table

Each call trains its runs side by side and saves one file in runs/.
"""
import json
import pathlib
import sys
import time
from dataclasses import replace

import numpy as np

from many_ppo import train_many
from ppo import CARTPOLE, PENDULUM, train

RUNS = pathlib.Path(__file__).resolve().parent / "runs"
ARMS = {                                          # what differs from PENDULUM in ppo.py
    "clip-10": {}, "clip-1": dict(epochs=1),
    "none-10": dict(objective="none"), "none-1": dict(objective="none", epochs=1),
    "penalty-10": dict(objective="penalty"),
}
CHANGES = {"base": {}, "no-normalising": dict(normalise=False), "value-clipping": dict(clip_value=True),
           "default-start": dict(start="default"), "constant-step": dict(decay=False),
           "no-gradient-limit": dict(max_norm=None)}
for change, kw in CHANGES.items():
    ARMS["scaled-" + change] = kw
    ARMS["raw-" + change] = dict(kw, reward_scale=1.0)


def run(group, arm, step_size, first, runs):
    path = RUNS / f"{group}-{arm}-{step_size}-{first}-{runs}.json"
    if path.exists():
        return
    began = time.perf_counter()
    s = replace(PENDULUM, step_size=float(step_size), **ARMS[arm])
    seeds = list(range(int(first), int(first) + int(runs)))
    table, _ = train_many(s, seeds)
    keep = lambda x: [[float(f"{v:.5g}") for v in row] for row in x.T.tolist()]   # run, then update
    out = dict(group=group, arm=arm, step_size=float(step_size), seeds=seeds,
               seconds=round(time.perf_counter() - began, 1), **{k: keep(v) for k, v in table.items()})
    RUNS.mkdir(exist_ok=True)
    part = path.with_suffix(".part")
    part.write_text(json.dumps(out), encoding="utf8")
    part.replace(path)
    print(path.name, out["seconds"], "s", flush=True)


def cartpole(first, runs):
    """The program of the page itself, ppo.py, on CartPole, one run after the other."""
    path = RUNS / f"cartpole-{first}-{runs}.json"
    if path.exists():
        return
    seeds = list(range(int(first), int(first) + int(runs)))
    ends = [[round(float(log["evaluation"]), 1) for log in train(CARTPOLE, seed)[0] if "evaluation" in log]
            for seed in seeds]
    path.write_text(json.dumps(dict(seeds=seeds, evaluation=ends)), encoding="utf8")
    print(path.name, flush=True)


def iqm(x):
    """Mean of the middle half, along the last axis; the runs at the edges count in part."""
    x = np.sort(np.asarray(x, float), axis=-1)
    n = x.shape[-1]
    inside = np.minimum(np.arange(1, n + 1), 0.75 * n) - np.maximum(np.arange(n), 0.25 * n)
    return (x * np.clip(inside, 0, 1)).sum(-1) / (0.5 * n)


def interval(*groups, resamples=10_000, seed=0):
    """95% bootstrap interval over runs of an IQM, or of the difference of two IQMs."""
    rng = np.random.default_rng(seed)
    draws = [iqm(rng.choice(np.asarray(g, float), (resamples, len(g)))) for g in groups]
    return np.percentile(draws[0] if len(draws) == 1 else draws[0] - draws[1], [2.5, 97.5])


def load(group):
    found = {}
    for path in sorted(RUNS.glob(f"{group}-*.json")):
        r = json.loads(path.read_text(encoding="utf8"))
        found.setdefault((r["arm"], r["step_size"]), []).append(r)
    return found


def scores(records):
    """Evaluation of every run after update 10 (20,480 steps) and at the end (61,440 steps)."""
    table = np.concatenate([np.array(r["evaluation"]) for r in records])
    return {"early": table[:, 1], "final": table[:, -1]}


def line(x):
    low, high = interval(x)
    return f"{iqm(x):7.0f} [{low:6.0f}, {high:6.0f}]"


def table(found, names):
    print(f"{'':26s}{'after 20,480 steps':>25s}{'at the end':>25s}  < -300  < -700   lowest  highest")
    out = {}
    for name in names:
        s = out[name] = scores(found[name])
        low, lower = (int((s["final"] < limit).sum()) for limit in (FAILED, DID_NOT_LEARN))
        print(f"{name[0]:19s}{name[1]:7g}{line(s['early']):>25s}{line(s['final']):>25s}"
              f"{low:5d}/{len(s['final'])}{lower:5d}/{len(s['final'])}{s['final'].min():9.0f}{s['final'].max():9.0f}")
    return out


def difference(a, b):
    low, high = interval(a, b)
    word = "not settled" if low <= 0 <= high else "above" if low > 0 else "below"
    return f"{iqm(a) - iqm(b):6.0f} [{low:6.0f}, {high:6.0f}] {word}"


FAILED, DID_NOT_LEARN = -300, -700                # random torque about -1,240, our hand rule about -150


def report():
    tuning = load("tune")
    if tuning:
        print("Tuning, 6 runs a line: middle-half mean, lowest, highest final score")
        for (arm, step), records in sorted(tuning.items()):
            end = scores(records)["final"]
            print(f"{arm:11s}{step:8g}{iqm(end):9.0f}{end.min():9.0f}{end.max():9.0f}")
    summary = {}
    final = load("final")
    if final:
        print("\nIs a brake needed? 16 fresh runs a line, each arm at its own step size")
        names = sorted(final, key=lambda k: ["clip-10", "none-10", "clip-1", "none-1", "penalty-10"].index(k[0]))
        s = {name[0]: x for name, x in table(final, names).items()}
        for other in ("none-10", "clip-1", "none-1"):
            print(f"clip-10 minus {other:9s} early {difference(s['clip-10']['early'], s[other]['early'])}"
                  f"   end {difference(s['clip-10']['final'], s[other]['final'])}")
        for (arm, step), records in load("watch").items():      # the same change at another step size
            if arm == "none-10":
                x = scores(records)
                table({(arm, step): records}, [(arm, step)])
                print(f"clip-10 minus none-10 at {step:g}: early {difference(s['clip-10']['early'], x['early'])}"
                      f"   end {difference(s['clip-10']['final'], x['final'])}")
        summary["brake"] = [dict(arm=n[0], step=n[1], early=s[n[0]]["early"].round(1).tolist(),
                                 final=s[n[0]]["final"].round(1).tolist(),
                                 curves=[[round(v) for v in run] for r in final[n] for run in r["evaluation"]]) for n in names]
    detail = load("detail")
    if detail:
        summary["details"] = []
        for scale in ("scaled", "raw"):
            print(f"\nOne change at a time, {scale} rewards, 16 fresh runs a line")
            names = [n for change in CHANGES for n in detail if n[0] == f"{scale}-{change}"]
            s = {name[0]: x for name, x in table(detail, names).items()}
            base = s[f"{scale}-base"]
            for name in names[1:]:
                x = s[name[0]]
                print(f"{name[0]:24s} minus base   early {difference(x['early'], base['early'])}"
                      f"   end {difference(x['final'], base['final'])}")
            for name in names:
                x, row = s[name[0]], dict(arm=name[0])
                for when in ("early", "final"):
                    row[when] = [float(iqm(x[when])), *interval(x[when]).tolist()]
                    row[when + "Difference"] = [float(iqm(x[when]) - iqm(base[when])), *interval(x[when], base[when]).tolist()]
                row["failed"] = int((x["final"] < FAILED).sum())
                row["didNotLearn"] = int((x["final"] < DID_NOT_LEARN).sum())
                summary["details"].append(row)
    watch = load("watch")
    if watch and final:
        print("\nThe instruments. Score: mean of the middle half. The rest: median of 16 runs, of the largest update")
        summary["watch"] = []
        groups = [("healthy", [r for n, rs in final.items() if n[0] == "clip-10" for r in rs])]
        groups += [("step x 30" if n[0] == "clip-10" else "no clipping", rs) for n, rs in watch.items()]
        for name, records in groups:
            logs = {k: np.concatenate([np.array(r[k]) for r in records]) for k in
                    ("kl", "clip_fraction", "silent", "max_ratio", "explained", "explained_complete", "evaluation")}
            end = logs["evaluation"][:, -1]
            last, whole = logs["explained"][:, -1], logs["explained_complete"].reshape(len(end), -1)[:, -1]
            print(f"{name:12s} score {iqm(end):6.0f}  KL {np.median(logs['kl'].max(1)):7.4f}"
                  f"  clip fraction {np.median(logs['clip_fraction'].max(1)):5.2f}"
                  f"  ratio {np.median(logs['max_ratio'].max(1)):7.1f}"
                  f"  explained at the end {np.median(last):6.3f}, by complete returns {np.median(whole):6.3f}"
                  f"  | low score and both at least 0.9: {int(((end < -900) & (last >= 0.9) & (whole >= 0.9)).sum())} of {len(end)}")
            middle = int(np.argsort(end)[(len(end) - 1) // 2])
            row = dict(arm=name, score=float(iqm(end)), run=middle, ends=end.round(1).tolist(),
                       explainedAtEnd=last.round(3).tolist(), completeAtEnd=whole.round(3).tolist())
            for k in ("kl", "clip_fraction", "silent", "max_ratio", "explained"):
                row[k] = dict(run=logs[k][middle].tolist(), low=logs[k].min(0).tolist(), high=logs[k].max(0).tolist())
            row["evaluation"] = logs["evaluation"][middle].tolist()
            summary["watch"].append(row)
    pole = [json.loads(p.read_text(encoding="utf8")) for p in sorted(RUNS.glob("cartpole-*.json"))]
    if pole:
        ends = [run for r in pole for run in r["evaluation"]]
        print(f"\nCartPole, ppo.py, {len(ends)} seeds: mean return after updates 5, 10, ... 30")
        for run in ends:
            print("  " + " ".join(f"{v:6.1f}" for v in run))
        print(f"at least 475 at the end: {sum(run[-1] >= 475 for run in ends)} of {len(ends)}")
    if summary:
        path = RUNS.parent / "runs-summary.json"
        path.write_text(json.dumps(summary, separators=(",", ":")), encoding="utf8")


if __name__ == "__main__":
    if sys.argv[1:2] == ["run"]:
        run(*sys.argv[2:7])
    elif sys.argv[1:2] == ["cartpole"]:
        cartpole(*sys.argv[2:4])
    else:
        report()
