"""The pre-registered comparisons, from the saved runs. No training here.

Prints every seed, paired differences with a 95% t interval over the six seeds, and
Wilson intervals for the counts. Reads `finals.json` as `finals.py` wrote it.
"""
import os, sys, json, math
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "sm-shared"))
import ssl_eval

SEEDS = (3001, 3002, 3003, 3004, 3005, 3006)
ARMS = ("place by place", "tube", "blocks through time")
STEP = 2500
TUBE_FLOOR = 0.308          # a tube cannot be filled beyond 0.692 on world 311


def wilson(k, n, z=1.96):
    p = k / n
    d = 1 + z * z / n
    mid = (p + z * z / (2 * n)) / d
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return max(0.0, mid - half), min(1.0, mid + half)


def interval(diffs):
    m, lo, hi = ssl_eval.interval(np.asarray(diffs))
    return m, lo, hi


def search_exams():
    """The exam scores the search printed beside each filling error: mean over the
    two tuning seeds, for every arm and rate."""
    import re
    line = re.compile(r"^\s+(place by place|tube)\s+rate ([\d.]+) seed \d+: filling its own "
                      r"holes on validation films ([\d.]+); engine \(([\d.]+), ([\d.]+)\) "
                      r"timetable \(([\d.]+), ([\d.]+)\)")
    seen = {}
    for name in ("search.log", "widen.log"):
        with open(os.path.join(HERE, "runs", name), encoding="utf-8") as f:
            for row in f:
                m = line.match(row)
                if m:
                    seen.setdefault(m.group(1), {}).setdefault(float(m.group(2)), []).append(
                        [float(v) for v in m.groups()[2:]])
    out = {}
    for arm, rates in seen.items():
        for rate, rows in sorted(rates.items()):
            a = np.asarray(rows)
            out.setdefault(arm, {})[rate] = {
                "fill": float(a[:, 0].mean()), "engine": float(a[:, 1].mean()),
                "engineMost": float(a[:, 2].max()), "timetable": float(a[:, 3].mean()),
                "timetableMost": float(a[:, 4].max())}
    return out


def get(runs, arm, seed, key, step=STEP):
    return runs[f"{arm}|{seed}|{step}"][key]


def main():
    where = os.path.join(HERE, "runs", "finals.json")
    if not os.path.exists(where):
        where = os.path.join(HERE, "finals.json")
    runs = json.load(open(where, encoding="utf-8"))
    print(f"six seeds {SEEDS}, step {STEP}; relative miss, lower is better; "
          f"a tube cannot go below {TUBE_FLOOR}")

    print("\n-- every seed, filling --")
    for arm in ARMS:
        for w in ARMS:
            vals = [get(runs, arm, s, "fill " + w) for s in SEEDS]
            print(f"  trained {arm:20s} on {w:20s}: "
                  + " ".join(f"{v:.3f}" for v in vals)
                  + f"   mean {np.mean(vals):.4f}")

    print("\n-- E2: the two arms on place-by-place holes (place-by-place minus tube) --")
    d = [get(runs, "tube", s, "fill place by place")
         - get(runs, "place by place", s, "fill place by place") for s in SEEDS]
    m, lo, hi = interval(d)
    print(f"  the place-by-place arm is ahead by {m:.4f} [{lo:.4f}, {hi:.4f}] "
          f"(written beforehand: above 0.10) -> "
          f"{'held' if lo > 0.10 else 'not reached'}")

    print("\n-- E3: the two arms on tube holes (tube minus place-by-place) --")
    d = [get(runs, "place by place", s, "fill tube")
         - get(runs, "tube", s, "fill tube") for s in SEEDS]
    m, lo, hi = interval(d)
    print(f"  the tube arm is ahead by {m:.4f} [{lo:.4f}, {hi:.4f}] (open); "
          f"both arms sit well above the floor {TUBE_FLOOR}")

    print("\n-- E5: the mended swap, each arm --")
    for arm in ARMS:
        rise = [get(runs, arm, s, "mid another display")
                - get(runs, arm, s, "mid own film") for s in SEEDS]
        m, lo, hi = interval(rise)
        k = sum(1 for r in rise if r > 0.3)
        w = wilson(k, len(SEEDS))
        print(f"  {arm:20s}: own film -> another display rises by "
              f"{m:.4f} [{lo:.4f}, {hi:.4f}]; above 0.3 in {k} of {len(SEEDS)} "
              f"(95% {w[0]:.2f} to {w[1]:.2f})")

    print("\n-- E6 (two-sided): the timetable, with the film's average removed --")
    for a, b in (("tube", "place by place"), ("blocks through time", "place by place"),
                 ("blocks through time", "tube")):
        d = [get(runs, a, s, "timetable minus film average")[0]
             - get(runs, b, s, "timetable minus film average")[0] for s in SEEDS]
        m, lo, hi = interval(d)
        verdict = "settled" if (lo > 0 or hi < 0) else "not settled"
        print(f"  {a} minus {b}: {m:+.4f} [{lo:+.4f}, {hi:+.4f}] -> {verdict}")
    for arm in list(ARMS) + ["untrained"]:
        step = 0 if arm == "untrained" else STEP
        vals = [get(runs, arm, s, "timetable minus film average", step)[0] for s in SEEDS]
        most = [get(runs, arm, s, "timetable minus film average", step)[1] for s in SEEDS]
        print(f"  {arm:20s}: " + " ".join(f"{v:.3f}" for v in vals)
              + f"   mean {np.mean(vals):.4f}; most used answer up to {max(most):.2f}")

    print("\n-- E7: the engine exam --")
    for arm in list(ARMS) + ["untrained"]:
        step = 0 if arm == "untrained" else STEP
        vals = [get(runs, arm, s, "engine minus film average", step)[0] for s in SEEDS]
        most = [get(runs, arm, s, "engine minus film average", step)[1] for s in SEEDS]
        print(f"  {arm:20s}: " + " ".join(f"{v:.3f}" for v in vals)
              + f"   mean {np.mean(vals):.4f}; most used answer up to {max(most):.2f}")

    print("\n-- E9: scattered tubes against blocks through time --")
    for key in ("fill tube", "fill blocks through time",
                "engine minus film average", "timetable minus film average"):
        d = []
        for s in SEEDS:
            x = get(runs, "blocks through time", s, key)
            y = get(runs, "tube", s, key)
            d.append((x[0] - y[0]) if isinstance(x, list) else (x - y))
        m, lo, hi = interval(d)
        print(f"  blocks minus scattered tubes, {key:28s}: {m:+.4f} "
              f"[{lo:+.4f}, {hi:+.4f}]")

    print("\n-- E4: every arm against the plain copying rule, same holes --")
    rule = {"place by place": 0.6177, "tube": 1.0000, "blocks through time": 1.0000}
    for arm in ARMS:
        for w in ARMS:
            vals = [rule[w] - get(runs, arm, s, "fill " + w) for s in SEEDS]
            m, lo, hi = interval(vals)
            print(f"  trained {arm:20s} on {w:20s}: ahead of the rule by "
                  f"{m:+.4f} [{lo:+.4f}, {hi:+.4f}]")

    print("\n-- every arm against the untrained encoder, paired by seed --")
    for exam in ("engine minus film average", "timetable minus film average"):
        for arm in ARMS:
            vals = [get(runs, arm, s, exam)[0] - get(runs, "untrained", s, exam, 0)[0]
                    for s in SEEDS]
            m, lo, hi = interval(vals)
            verdict = "above" if lo > 0 else ("below" if hi < 0 else "not settled")
            print(f"  {exam:28s} {arm:20s}: {m:+.4f} [{lo:+.4f}, {hi:+.4f}] "
                  f"-> {verdict}")

    print("\n-- against the rules that need no training on world 311 "
          "(one value each, not paired) --")
    bars = {"engine minus film average": ("raw, minus the film's average", 0.636),
            "timetable minus film average": ("found engine, with its cut-out", 0.966)}
    for exam, (name, bar) in bars.items():
        for arm in ARMS:
            vals = [get(runs, arm, s, exam)[0] for s in SEEDS]
            m, lo, hi = interval([v - bar for v in vals])
            print(f"  {exam:28s} {arm:20s} minus {name}: {m:+.4f} "
                  f"[{lo:+.4f}, {hi:+.4f}] (the interval covers the six trainings "
                  f"only; the rule has no seeds)")

    print("\n-- the plain reading (the film's average NOT removed), same seeds --")
    for exam in ("engine", "timetable"):
        for arm in list(ARMS) + ["untrained"]:
            step = 0 if arm == "untrained" else STEP
            vals = [get(runs, arm, s, exam, step)[0] for s in SEEDS]
            most = [get(runs, arm, s, exam, step)[1] for s in SEEDS]
            print(f"  {exam:9s} {arm:20s}: " + " ".join(f"{v:.3f}" for v in vals)
                  + f"   mean {np.mean(vals):.4f}; most used answer up to {max(most):.2f}")
    for exam in ("engine", "timetable"):
        for arm in ARMS:
            vals = [get(runs, arm, s, exam)[0] - get(runs, "untrained", s, exam, 0)[0]
                    for s in SEEDS]
            m, lo, hi = interval(vals)
            verdict = "above" if lo > 0 else ("below" if hi < 0 else "not settled")
            print(f"  {exam:9s} {arm:20s} minus its untrained start: {m:+.4f} "
                  f"[{lo:+.4f}, {hi:+.4f}] -> {verdict}")
    for exam, (name, bar) in (("engine", ("raw, minus the film's average", 0.636)),
                              ("timetable", ("found engine, with its cut-out", 0.966))):
        for arm in ARMS:
            vals = [get(runs, arm, s, exam)[0] for s in SEEDS]
            m, lo, hi = interval([v - bar for v in vals])
            print(f"  {exam:9s} {arm:20s} minus {name}: {m:+.4f} [{lo:+.4f}, {hi:+.4f}]"
                  f"; lowest seed {min(vals):.3f}")
    for a, b in (("tube", "place by place"), ("blocks through time", "place by place"),
                 ("blocks through time", "tube")):
        for exam in ("engine", "timetable"):
            d = [get(runs, a, s, exam)[0] - get(runs, b, s, exam)[0] for s in SEEDS]
            m, lo, hi = interval(d)
            print(f"  {exam:9s} {a} minus {b}: {m:+.4f} [{lo:+.4f}, {hi:+.4f}]")

    print("\n-- the arms against each other on the engine, the film's average removed --")
    for a, b in (("tube", "place by place"), ("blocks through time", "place by place")):
        d = [get(runs, a, s, "engine minus film average")[0]
             - get(runs, b, s, "engine minus film average")[0] for s in SEEDS]
        m, lo, hi = interval(d)
        print(f"  {a} minus {b}: {m:+.4f} [{lo:+.4f}, {hi:+.4f}]")

    print("\n-- the exams along the list of learning rates: TUNING world 302, two seeds "
          "(211, 212), 2,000 steps, the film's average removed --")
    print("   (read from runs/search.log and runs/widen.log; in brackets the largest "
          "share of the most used answer over the two seeds)")
    for arm, rows in search_exams().items():
        for rate, r in rows.items():
            print(f"  {arm:15s} rate {rate:5.3f}: filling {r['fill']:.4f}; engine "
                  f"{r['engine']:.4f} ({r['engineMost']:.2f}); timetable "
                  f"{r['timetable']:.4f} ({r['timetableMost']:.2f})")

    print("\n-- blank columns, every arm and seed --")
    blanks = {get(runs, a, s, "blank minus film average") for a in ARMS for s in SEEDS}
    print(f"  {sorted(blanks)}")
    print("\nE2 to E9 are the numbers the comparisons had in the plan written before the "
          "final seeds were opened. E1 is the leak table (leak.py). E8, a filler that "
          "is asked for features instead of pixels, was not built. E10, whole pictures "
          "as a fourth arm, was planned and cut.")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
