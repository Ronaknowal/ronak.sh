"""python -B make_results.py : writes src/learn/data/model-based-rl-results.js from the saved runs."""
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/model-based-rl")
sys.path.insert(0, CODE); os.chdir(CODE)
from dyna import exact, spread
from race import choose, load, middle
get = lambda n: json.load(open(f"results/{n}.json"))
med, mean, i0 = (lambda v: np.median(v, 1)), (lambda v: v.mean(1)), (lambda x: f"{x:,.0f}")
iv = lambda t, f: "{} [{}, {}]".format(*[f(x).replace("-", "−") for x in t[:3]])
of = lambda k, n: "{} of {} ({:.0f} to {:.0f}%)".format(k, n, *[100 * x for x in exact(k, n)])
waits, waitRows = [], []
for arm, name in (("none-0", "real moves only"), ("last-5", "notebook, 5 updates"), ("replay-5", "pile, 5 updates"), ("last-50", "notebook, 50 updates"), ("replay-50", "pile, 50 updates")):
    r = get("maze-" + arm); first, good = np.array(r["first"]), np.array(r["good"], float); good[good < 0] = 1e9
    a, b, c = spread(first, med), spread(good, med), spread(good - first, med)
    assert max(a[2], b[2], c[2]) < 1e6
    waitRows.append([name, iv(a, i0), iv(b, i0), iv(c, i0), of(int((good > 1e8).sum()), 100)])
    if arm != "none-0": waits.append(dict(name=name, middle=round(c[0]), low=round(c[1]), high=round(c[2]), model=arm.startswith("last")))
gateRows = []
for arm, name in (("gate-last", "last result"), ("gate-counts", "counts"), ("gate-replay", "pile of old moves")):
    if not os.path.exists(f"results/maze-{arm}.json"): continue
    r = get("maze-" + arm); gateRows.append([name, iv(spread(r["late_share"], mean), lambda x: f"{x:.3f}"), of(sum(g < 0 for g in r['good']), 100)])
d = get("doubt"); m = np.median(d, 0); f = lambda x: f"{x:.3f}"
doubtRows = [[a, b, f(m[2 * k]), f(m[2 * k + 1])] for k, (a, b) in enumerate((("see all inputs", "speeds like the data"), ("see all inputs", "speeds never seen"), ("push hidden", "speeds like the data"), ("push hidden", "speeds never seen")))]
pp = [l.split() for l in open("paper_practice.stdout.txt").read().split("correct")[0].splitlines()[1:4]]
paper = dict(rounds=[int(x) for x in pp[0][1:]], promised=[float(x) for x in pp[1][1:]], received=[float(x) for x in pp[2][1:]])
race, raceRows, timeRows, LATE = {}, [], [], 1e9
model, sac, sixteen, four = [load(f"race-{n}-*.json") for n in ("final-model", "final-sac", "sixteen-sac", "four-sac")]
assert [len(x) for x in (model, sac, sixteen, four)] == [10] * 4
fit, h_plan = choose("model"); rnd, ups = choose("sac"); assert all(r["setting"] == [rnd, ups] for r in sac)
TOP = 20000                                                 # the lower drawing shows the first 20,000 gradient steps
part = lambda runs, work: [dict(checks=[[c[0], c[1], work(c[0])] for c in r["checks"]]) for r in runs]
race["model"], race["sac"] = part(model, lambda t: t // 200 * fit), part(sac, lambda t: max(0, t - rnd) * ups)
race["maxGradient"], race["gradientTicks"], race["updates"] = TOP, [[0, "0"], [10000, "10,000"], [TOP, f"{TOP:,}", "end"]], ups
word = lambda s: ", ".join("never" if x is None else i0(x) for x in sorted(s, key=lambda x: x or LATE))
steps = lambda runs: [r["works"] for r in runs]
mid = lambda runs: np.median([r["works"] or LATE for r in runs])
for name, runs in (("learned model", model), (f"SAC, {ups} updates (chosen)", sac), ("SAC, 16 updates", sixteen), ("SAC, 4 updates", four)):
    w, ends = steps(runs), sorted({r["checks"][-1][0] for r in runs})
    last = iv(middle([r["last"] for r in runs]), lambda x: f"{x:.1f}") if runs[0]["last"] is not None else "not measured"
    raceRows.append([name, " or ".join(map(i0, ends)), word(w), of(w.count(None), 10), last])
raceRows.append(["same planner, true equations", "0", "nothing to learn", "—", ", ".join(f"{r['last']:.1f}".replace("-", "−") for r in get("race-true")) + " (three draws of the planner)"])
race["summary"] = f"The learned model works from step {word(steps(model))}; SAC with {ups} updates from step {word(steps(sac))}."
per, m = 150 * h_plan, [mid(x) for x in (model, sac, four)]; assert max(m) < LATE
end = sac[0]["checks"][-1][0]
timeRows = [["Real steps until it works, median"] + [i0(x) for x in m],
            ["Gradient steps until then", i0(m[0] // 200 * fit), i0((m[1] - rnd) * ups), i0((m[2] - 200) * 4)],
            ["Imagined moves until then", i0((m[0] - 200) * per), "0", "0"],
            ["Real steps in a whole run", "1,400", i0(end), "5,000"],
            ["Gradient steps in a whole run", i0(model[0]["gradient_steps"]), i0((end - rnd) * ups), i0(four[0]["gradient_steps"])],
            ["Imagined moves in a whole run", i0(model[0]["imagined"]), "0", "0"],
            ["Network passes for one decision after learning", f"{per:,} imagined moves", "1", "1"]]
out = dict(waits=waits, waitRows=waitRows, gateRows=gateRows, doubt=d, doubtRows=doubtRows, paperPractice=paper, race=race, raceRows=raceRows, timeRows=timeRows)
with open(os.path.join(ROOT, "src/learn/data/model-based-rl-results.js"), "w", encoding="utf8", newline="\n") as fh:
    fh.write("/* Written by make_results.py from public/learn-code/model-based-rl/results. Do not edit by hand. */\n\n")
    for k, v in out.items(): fh.write(f"export const {k} = {json.dumps(v, ensure_ascii=False)};\n")
print(json.dumps({k: out[k] for k in ("waitRows", "gateRows", "doubtRows", "raceRows", "timeRows")}, ensure_ascii=False, indent=1))
