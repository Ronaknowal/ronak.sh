"""The comparisons of the lesson.

    python compare.py run tune ddpg 0.001 100 6     # group, arm, step size, first seed, runs
    python compare.py report tune                   # print the table of one group
    python compare.py questions blur1               # the six questions; one-change arms at blur 1

Groups: tune and tune1 (choosing the step size at blur 2 and 1), blur0, blur1, blur2
(four rooms), pendulum. Each call trains its runs
side by side and saves one file in runs/.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import json
import pathlib
import sys
import time
from dataclasses import replace

import numpy as np

RUNS = pathlib.Path(__file__).resolve().parent / "runs"
ARMS = {
    "ddpg": {},
    "smaller-of-two": dict(two_critics=True),
    "actor-and-copies-every-2": dict(actor_every=2, copies_every=2),
    "actor-every-2": dict(actor_every=2),
    "half-actor-step": {},                                   # set in run()
    "smoothing": dict(sigma_smooth=0.2),
    "td3": dict(two_critics=True, actor_every=2, copies_every=2, sigma_smooth=0.2),
}
ROOMS = dict(world="rooms", steps=6000, random_steps=500)
GROUPS = {"tune": dict(ROOMS, blur=2.0), "tune1": dict(ROOMS, blur=1.0),
          "blur0": dict(ROOMS, blur=0.0), "blur1": dict(ROOMS, blur=1.0), "blur2": dict(ROOMS, blur=2.0),
          "pendulum": dict(world="pendulum", steps=8000, random_steps=1000)}


def run(group, arm, step_size, first, runs):
    from many_td3 import train_many
    from td3 import DDPG
    path = RUNS / f"{group}-{arm}-{step_size}-{first}-{runs}.json"
    if path.exists():
        return
    step, seeds = float(step_size), list(range(int(first), int(first) + int(runs)))
    s = replace(DDPG, critic_step=step, actor_step=step / 2 if arm == "half-actor-step" else step,
                gamma=0.99 if group == "pendulum" else 0.9, **ARMS[arm])
    began = time.perf_counter()
    table = train_many(s=s, seeds=seeds, **GROUPS[group])
    out = dict(group=group, arm=arm, step_size=step, seeds=seeds, seconds=round(time.perf_counter() - began, 1),
               **{k: [[float(f"{x:.5g}") for x in row] for row in v.T.tolist()] for k, v in table.items()})
    RUNS.mkdir(exist_ok=True)
    part = path.with_suffix(".part")
    part.write_text(json.dumps(out), encoding="utf8")
    part.replace(path)
    print(path.name, out["seconds"], "s", flush=True)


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
    """{(arm, step size): {measure: array (runs, checks)}}"""
    found = {}
    for path in sorted(RUNS.glob(f"{group}-*.json")):
        r = json.loads(path.read_text(encoding="utf8"))
        found.setdefault((r["arm"], r["step_size"]), []).append(r)
    keys = ("evaluation", "level", "error_even", "added", "saturated", "silent_units")
    return {k: {m: np.concatenate([np.array(r[m]) for r in sorted(rs, key=lambda r: r["seeds"][0])]) for m in keys}
            for k, rs in found.items()}


def final(x):
    return x[:, -2:].mean(1)                                 # mean of the last two checks


def report(group):
    for (arm, step), r in load(group).items():
        print(f"\n{arm}, step size {step}, {len(r['level'])} runs")
        for m in ("evaluation", "level", "added"):
            x = final(r[m])
            lo, hi = interval(x)
            print(f"  {m:11s} IQM {iqm(x):8.2f}  [{lo:.2f}, {hi:.2f}]   runs " + " ".join(f"{v:.2f}" for v in x))
        print("  evaluation at each check, IQM:", " ".join(f"{iqm(c):.2f}" for c in r["evaluation"].T))
        print(f"  actions at the limit {final(r['saturated']).mean():.2f}, silent units {final(r['silent_units']).mean():.2f}")


NOTHING, BEST_RULE, MARGIN = -6.43, -1.61, 1.0               # both on the 50 evaluation starts


def named(group):
    """{arm: measures}. TD3 at blur 1 was run at two step sizes: "td3" is the chosen one, 0.0001."""
    return {f"{arm} at step 0.003" if (group, arm, step) == ("blur1", "td3", 0.003) else arm: r
            for (arm, step), r in load(group).items()}


def questions(changes):
    """The questions fixed before the fresh runs, and one that was not. `changes`: the group of the one-change arms."""
    groups = {g: named(g) for g in ("blur0", "blur1", "blur2", "pendulum")}

    def line(name, group, arm, other, measure, other_group=None):
        x, y = final(groups[group][arm][measure]), final(groups[other_group or group][other][measure])
        lo, hi = interval(x, y)
        print(f"  {name}: {iqm(x):.2f} against {iqm(y):.2f}, difference {iqm(x) - iqm(y):.2f} [{lo:.2f}, {hi:.2f}]")

    print(f"runs that beat doing nothing ({NOTHING + MARGIN:.2f} or better)")
    for g in ("blur0", "blur1", "blur2"):
        print(f"  {g}: " + ", ".join(f"{arm} {(final(r['evaluation']) >= NOTHING + MARGIN).sum()} of {len(r['level'])}"
                                     for arm, r in groups[g].items()))
    print("1 return, TD3 against DDPG")
    for g in ("blur0", "blur1", "blur2"):
        line(g + (", td3 at step 0.0001" if g == "blur1" else ""), g, "td3", "ddpg", "evaluation")
        if g == "blur1":
            line("blur1, td3 at step 0.003", g, "td3 at step 0.003", "ddpg", "evaluation")
    print(f"2 smaller of two against DDPG, {changes}")
    line("level", changes, "smaller-of-two", "ddpg", "level")
    line("added error", changes, "smaller-of-two", "ddpg", "added")
    print(f"3 return, actor every 2nd against half the actor's step, {changes}")
    line("return", changes, "actor-every-2", "half-actor-step", "evaluation")
    print(f"4 return, actor and copies every 2nd against actor every 2nd, {changes}")
    line("return", changes, "actor-and-copies-every-2", "actor-every-2", "evaluation")
    print("5 DDPG runs with an added error above 0")
    print("  " + ", ".join(f"{g} {(final(r['ddpg']['added']) > 0).sum()} of {len(r['ddpg']['added'])}"
                           for g, r in groups.items()))
    print("6 DDPG's added error, blur 2 against blur 0")
    line("added error", "blur2", "ddpg", "ddpg", "added", "blur0")
    print("not planned: TD3's critic against DDPG's, blur1")
    for arm, step in (("td3", "0.0001"), ("td3 at step 0.003", "0.003")):
        line(f"level, td3 at step {step}", "blur1", arm, "ddpg", "level")
        line(f"added error, td3 at step {step}", "blur1", arm, "ddpg", "added")


if __name__ == "__main__":
    {"run": run, "report": report, "questions": questions}[sys.argv[1]](*sys.argv[2:])
