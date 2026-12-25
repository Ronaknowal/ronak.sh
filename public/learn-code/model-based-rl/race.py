"""The race on the pendulum: planning in a learned model against SAC, by real steps and by computing.

    python race.py tune model 200 15      fitting steps after each episode, steps ahead
    python race.py tune sac 200 4         random steps at the start, updates for each real step
    python race.py final model 3001 3002  fresh seeds, with the setting that tuning chose
    python race.py final sac 3001 3002 3003 3004 3005
    python race.py true                   the control: the same planner with the true equations
    python race.py alone model            one run by itself, checks left out, for the computing time
    python race.py report                 the tables, from the saved runs

"Works": a mean return of at least -200 at one check and at the next, 200 steps later.
"""
import json
import sys
import time
from pathlib import Path

import numpy as np

from dyna import count
from pendulum import advance, hand_rule, observe
from pendulum_model import LIMIT, TrueModel, draw_starts, episode, learn

HERE = Path(__file__).parent / "results"
EPISODES, SAC_STEPS, GOOD = 7, 5000, -200
MODEL_SETTINGS = [(200, 15), (200, 20), (800, 15), (800, 20)]
SAC_SETTINGS = [(1000, 1), (200, 1), (1000, 4), (200, 4), (200, 8), (200, 16), (200, 32)]     # the last three were added later


def works(checks):
    """First step of two good checks in a row; None if there are none."""
    return next((a[0] for a, b in zip(checks, checks[1:]) if min(a[1], b[1]) >= GOOD), None)


def save(name, data):
    path = HERE / (name + ".json")
    path.with_suffix(".part").write_text(json.dumps(data), encoding="utf8")
    path.with_suffix(".part").replace(path)


load = lambda pattern: [run for path in sorted(HERE.glob(pattern)) for run in json.loads(path.read_text())]
tidy = lambda checks: [[int(c[0])] + [round(float(x), 2) for x in c[1:]] for c in checks]


def run_model(seed, setting, starts, last=None, stop=lambda checks: False):
    began = time.process_time()
    model, checks = learn(seed, *setting, starts, EPISODES, last, stop=stop)
    return dict(seed=seed, setting=setting, checks=tidy(checks), works=works(checks), last=getattr(model, "last", None),
                gradient_steps=model.gradient_steps, imagined=model.imagined, seconds=round(time.process_time() - began, 1))


def run_sac(seeds, setting, first, last=0, stop=False, checks_every=200, give_up=lambda checks: False):
    from many_sac import train_many
    from sac import Settings
    random_steps, updates = setting
    read = lambda out: [[[200 * (c + 1), float(row[i])] for c, row in enumerate(out["evaluation"]) if c] for i in range(len(seeds))]
    began = time.process_time()
    out = train_many("pendulum", Settings(gamma=0.99, step=0.001), seeds, SAC_STEPS, random_steps, reward_times=0.1,
                     check_every=checks_every, eval_starts=20, updates=updates, score_only=True, starts_from=first, final_starts=last,
                     stop=(lambda out: len(out["evaluation"]) > 1 and (all(works(c) for c in read(out)) or give_up(read(out)))) if stop else (lambda out: False))
    seconds = round((time.process_time() - began) / len(seeds), 1)
    return [dict(seed=seed, setting=setting, checks=tidy(c), works=works(c), last=float(out["final"][0][i]) if last else None,
                 gradient_steps=(c[-1][0] - random_steps) * updates, seconds=seconds) for i, (seed, c) in enumerate(zip(seeds, read(out)))]


def choose(kind, table=False):
    """Most runs that work, then the smallest median step, then fewer gradient steps, then a shorter look ahead."""
    rows = []
    for setting in MODEL_SETTINGS if kind == "model" else SAC_SETTINGS:
        runs = load(f"race-tune-{kind}-{setting[0]}-{setting[1]}.json")
        step = [r["works"] or 10**9 for r in runs]
        cost = setting[0] if kind == "model" else (SAC_STEPS - setting[0]) * setting[1]
        rows.append(((-sum(s < 10**9 for s in step), float(np.median(step)), cost, setting[1]), setting, [r["works"] for r in runs]))
    return rows if table else min(rows)[1]


def middle(values):
    """Interquartile mean over runs, with a 95% bootstrap interval."""
    iqm = lambda v: np.sort(v, -1)[..., len(values) // 4: len(values) - len(values) // 4].mean(-1)
    v = np.asarray(values, float)
    draws = v[np.random.default_rng(0).integers(0, len(v), (10_000, len(v)))]
    return iqm(v), *np.percentile(iqm(draws), [2.5, 97.5]), iqm(draws)


LATE = 10**9                                                 # a run that never works: later than all others


def ratio(model, sac):
    """SAC's median step over the model's, with a 95% bootstrap interval over runs."""
    a, b = (np.array([r["works"] or LATE for r in runs]) for runs in (model, sac))
    rng = np.random.default_rng(1)
    draws = np.median(b[rng.integers(0, len(b), (10_000, len(b)))], -1) / np.median(a[rng.integers(0, len(a), (10_000, len(a)))], -1)
    return np.median(b) / np.median(a), *np.percentile(draws, [2.5, 97.5])


ends = lambda x: "no upper end" if x > 1000 else f"{x:.1f}"        # too many draws with a median that never works


def report():
    for kind, names in (("model", "fitting steps, steps ahead"), ("sac", "random start, updates per step")):
        print(f"tuning, {kind} ({names}): real steps until it works, three runs")
        for _, setting, steps in choose(kind, table=True):
            print(f"  {str(setting):10s} {steps}" + ("   <- chosen" if setting == choose(kind) else ""))
    model = load("race-final-model-*.json")
    rivals = {"SAC, 32 updates": load("race-final-sac-*.json"), "SAC, 16 updates": load("race-sixteen-sac-*.json"), "SAC, 4 updates": load("race-four-sac-*.json")}
    print("\nfresh runs, seeds 3001 to 3010")
    spread = {}
    for name, runs in ({"learned model": model} | rivals).items():
        steps, end = [r["works"] for r in runs], runs[0]["checks"][-1][0]
        middle_step = np.median([x or LATE for x in steps])
        print(f"{name:16s} up to {end:,} real steps, works at {steps}, median {middle_step:,.0f}, not in these steps: {count(steps.count(None), len(steps))}")
        if runs[0]["last"] is not None:
            m, lo, hi, spread[name] = middle([r["last"] for r in runs])
            print(f"{'':16s} last score on 50 starts: {m:.1f} [{lo:.1f}, {hi:.1f}], runs {[round(r['last'], 1) for r in runs]}")
        if name == "learned model":
            print(f"{'':16s} gradient steps in all {runs[0]['gradient_steps']:,}, imagined moves {runs[0]['imagined']:,}")
        else:
            random_steps, updates = runs[0]["setting"]
            print(f"{'':16s} gradient steps until the median {(middle_step - random_steps) * updates:,.0f}, in all {(end - random_steps) * updates:,}")
            print(f"{'':16s} median step over the model's: {'%.1f [%.1f, %s]' % (*ratio(model, runs)[:2], ends(ratio(model, runs)[2]))}")
    gap = spread["learned model"] - spread["SAC, 4 updates"]
    print(f"difference of the last scores, learned model minus SAC with 4 updates: [{np.percentile(gap, 2.5):.1f}, {np.percentile(gap, 97.5):.1f}]")
    print("\ntrue equations, same planner, 50 starts:", load("race-true.json"))
    starts, floors = draw_starts(np.random.default_rng(4242), 50), {}
    for name, rule in (("random pushes", lambda obs, rng: rng.uniform(-2, 2, len(obs))), ("hand rule", lambda obs, rng: hand_rule(obs))):
        state, total, rng = starts, 0, np.random.default_rng(0)
        for _ in range(LIMIT):
            state, reward = advance(state, rule(observe(state), rng))
            total = total + reward
        floors[name] = round(float(total.mean()), 1)
    print("on the same 50 starts:", floors)
    print("each run alone:", load("race-alone-*.json"))


if __name__ == "__main__":
    what, kind = sys.argv[1], (sys.argv + [""])[2]
    old, new = draw_starts(np.random.default_rng(999), 20), draw_starts(np.random.default_rng(4242), 50)
    if what == "tune":                                      # a tuning run stops as soon as it works
        setting = (int(sys.argv[3]), int(sys.argv[4]))
        # 32 updates can be chosen only if two of the three runs work before step 800, where 16 has its median
        late = lambda checks: setting[1] == 32 and checks[0][-1][0] >= 800 and sum((works(c) or 10**9) < 800 for c in checks) < 2
        runs = [run_model(s, setting, old, stop=works) for s in (100, 101, 102)] if kind == "model" else \
            run_sac([100, 101, 102], setting, 999, stop=True, give_up=late)
        save(f"race-tune-{kind}-{setting[0]}-{setting[1]}", runs)
        print(setting, [(r["works"], r["checks"][-1][1], r["seconds"]) for r in runs])
    elif what == "final":
        seeds = [int(x) for x in sys.argv[3:]]
        if kind == "model":
            for seed in seeds:
                save(f"race-final-model-{seed}", [run_model(seed, choose(kind), new[:20], new)])
        else:
            # with 32 updates a whole run is long: stop when all have worked, or at 2,000 steps, without a last score
            runs = run_sac(seeds, choose(kind), 4242, stop=True, give_up=lambda checks: checks[0][-1][0] >= 2000)
            save(f"race-final-sac-{seeds[0]}", runs)
            print([(r["seed"], r["works"], r["seconds"]) for r in runs])
    elif what == "true":
        fit_steps, h_plan = choose("model")
        began, rows = time.process_time(), []
        for seed in (3001, 3002, 3003):
            score, gap = episode(TrueModel(), new, h_plan, np.random.default_rng([seed, 4]))
            rows.append(dict(seed=seed, h_plan=h_plan, last=round(float(score.mean()), 2), gap=round(gap, 3)))
        save("race-true", rows)
        print(rows, time.process_time() - began)
    elif what == "alone":
        began, clock = time.process_time(), time.perf_counter()
        if kind == "model":
            model, _ = learn(3001, *choose(kind), None, EPISODES)
            steps, extra = EPISODES * LIMIT, model
        else:
            run_sac([3001], choose(kind), 4242, 0, checks_every=10**9)
            steps, extra = SAC_STEPS, None
        used, row = time.process_time() - began, dict(kind=kind, real_steps=steps)
        row.update(seconds=round(used, 1), clock=round(time.perf_counter() - clock, 1))
        if extra:                                           # time of one decision, after learning
            began = time.process_time()
            episode(extra, new[:1], choose(kind)[1], np.random.default_rng(0))
            row["decision_ms"] = round((time.process_time() - began) / LIMIT * 1000, 2)
        save(f"race-alone-{kind}", [row])
        print(row)
    else:
        report()
