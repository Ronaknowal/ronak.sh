"""The comparisons of the lesson.

    python compare.py run pendulum 0.1 auto 0.001 100 6
                          # world, reward times, temperature (auto or a number), step size, first seed, runs
    python compare.py report 100          # every saved arm whose first seed is 100 (tuning) or 1000 (fresh)

Worlds: pendulum, rooms0, rooms1, rooms2 (four rooms; the number is the blur).
Each call trains its runs side by side and saves one file in runs/.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import json
import pathlib
import sys
import time

import numpy as np

RUNS = pathlib.Path(__file__).resolve().parent / "runs"
SETUPS = {"pendulum": dict(world="pendulum", steps=8000, random_steps=1000)}
SETUPS |= {f"rooms{b}": dict(world="rooms", steps=6000, random_steps=500, blur=float(b)) for b in (0, 1, 2)}
FLOORS = {"pendulum": "random torque -1204, hand rule -146 (same starts, floors.py)",
          "rooms": "doing nothing -6.43, best -k*s rule -1.61 (same starts)"}


def run(group, reward_times, temperature, step, first, runs):
    from many_sac import train_many
    from sac import Settings
    path = RUNS / f"{group}-r{reward_times}-t{temperature}-{step}-{first}-{runs}.json"
    if path.exists():
        return
    auto, seeds = temperature == "auto", list(range(int(first), int(first) + int(runs)))
    s = Settings(gamma=0.99 if group == "pendulum" else 0.9, step=float(step),
                 tau_ent=1.0 if auto else float(temperature), learn_temperature=auto)
    began = time.perf_counter()
    table = train_many(s=s, seeds=seeds, reward_times=float(reward_times), **SETUPS[group])
    out = dict(group=group, reward_times=float(reward_times), temperature_setting=temperature, step=float(step),
               seeds=seeds, seconds=round(time.perf_counter() - began, 1),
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


def interval(signs, groups, resamples=10_000, seed=0):
    """95% bootstrap interval over runs of a sum of +-IQMs. Every group is drawn on its own."""
    rng = np.random.default_rng(seed)
    total = sum(sign * iqm(rng.choice(np.asarray(g, float), (resamples, len(g)))) for sign, g in zip(signs, groups))
    return np.percentile(total, [2.5, 97.5])


def final(x):
    return np.asarray(x)[:, -2:].mean(1)                     # mean of the last two checks


def load(first):
    rows = [json.loads(p.read_text(encoding="utf8")) for p in sorted(RUNS.glob("*.json"))]
    return {(r["group"], r["reward_times"], r["temperature_setting"], r["step"]): r
            for r in rows if r["seeds"][0] == int(first)}


def line(name, signs, groups, digits=2):
    lo, hi = interval(signs, groups)
    value = sum(s * iqm(g) for s, g in zip(signs, groups))
    print(f"{name:58s} {value:9.{digits}f}  [{lo:.{digits}f}, {hi:.{digits}f}]")


def report(first):
    found = load(first)
    for (group, times, temperature, step), r in found.items():
        print(f"\n{group}, reward times {times:g}, temperature {temperature}, step size {step:g}: {len(r['seeds'])} runs"
              f"\n  floors: {FLOORS[group.rstrip('012')]}")
        for m in ("evaluation", "drawn", "entropy", "temperature", "level", "added"):
            x = final(r[m])
            lo, hi = interval([1], [x])
            d = 4 if m == "temperature" else 2
            print(f"  {m:11s} IQM {iqm(x):8.{d}f}  [{lo:.{d}f}, {hi:.{d}f}]   runs " + " ".join(f"{v:.{d}f}" for v in x))
        print("  evaluation at each check, IQM:", " ".join(f"{iqm(c):.1f}" for c in np.array(r["evaluation"]).T))
        print(f"  centres at the limit {final(r['saturated']).mean():.2f}, silent units {final(r['silent_units']).mean():.2f}")
    if int(first) == 1000:
        changes(found)
        beside(found)


def changes(found):
    """What the smaller reward costs each type, and the difference of the two costs."""
    pend = {(t, temp): final(r["evaluation"]) for (g, t, temp, _), r in found.items() if g == "pendulum"}
    held = sorted((float(temp) for t, temp in pend if t == 0.1 and temp != "auto"))
    if not held or (0.01, "auto") not in pend:
        return
    old = next(temp for t, temp in pend if t == 0.1 and temp != "auto")
    new = next(temp for t, temp in pend if t == 0.01 and temp != "auto" and float(temp) < held[0])
    a, b, c, d, e = pend[0.1, old], pend[0.01, old], pend[0.1, "auto"], pend[0.01, "auto"], pend[0.01, new]
    print("\nPendulum: final at reward times 0.01 minus final at reward times 0.1, by 8,000 steps")
    line(f"temperature held at {old}", [1, -1], [b, a])
    line("learned temperature", [1, -1], [d, c])
    line("the first change minus the second", [1, -1, -1, 1], [b, a, d, c])
    line(f"held, but also divided by ten ({new}), minus reference", [1, -1], [e, a])
    line("at reward times 0.1: learned minus held", [1, -1], [c, a])


def beside(found):
    """SAC in the four rooms with blur 1 beside the saved runs of the DDPG and TD3 lesson, if they are there."""
    ours = [r for (g, *_), r in found.items() if g == "rooms1"]
    folder = RUNS.parent.parent / "ddpg-td3" / "runs"
    if not ours or not folder.exists():
        return
    arms = {"SAC": ours[0]}
    # 0.0001 and 0.001 are the chosen step sizes; TD3 at 0.003 was the first choice, before smaller steps were tried
    for name, arm in (("TD3", "blur1-td3-0.0001"), ("TD3 at 0.003", "blur1-td3-0.003"), ("DDPG", "blur1-ddpg-0.001")):
        arms[name] = json.loads((folder / f"{arm}-1000-10.json").read_text(encoding="utf8"))
    print("\nFour rooms, blur 1: runs at -5.43 or better (at least 1 above doing nothing): "
          + ", ".join(f"{n} {(final(r['evaluation']) >= -5.43).sum()} of {len(r['seeds'])}" for n, r in arms.items()))
    for m, words in (("evaluation", "return"), ("added", "added error"), ("level", "level")):
        x = {n: final(r[m]) for n, r in arms.items()}
        for n in arms:
            line(f"{words}, {n}", [1], [x[n]])
        for n in ("TD3", "TD3 at 0.003", "DDPG"):
            line(f"{words}, SAC minus {n}", [1, -1], [x["SAC"], x[n]])
        line(f"{words}, TD3 minus DDPG", [1, -1], [x["TD3"], x["DDPG"]])


if __name__ == "__main__":
    run(*sys.argv[2:8]) if sys.argv[1:2] == ["run"] else report(*sys.argv[2:3])
