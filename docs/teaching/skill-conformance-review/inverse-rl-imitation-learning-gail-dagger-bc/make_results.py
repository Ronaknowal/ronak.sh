"""python -B make_results.py : writes src/learn/data/imitation-results.js from the saved runs."""
import json, os, sys
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/imitation"))
from compare import BUDGETS, RULES, interval, load
from gail import PAYS
from mountain_path import MountainPath, best, walk

pick = lambda rows, **want: [r for r in rows if all(r[k] == v for k, v in want.items())]
col = lambda rows, key: np.array([r[key] for r in rows], float)
three = lambda x: [float(v) for v in interval(x)]            # rounded once only, when written
short = lambda x, n=4: [short(v, n) for v in x] if isinstance(x, list) else {k: short(v, n) for k, v in x.items()} if isinstance(x, dict) else round(x, n) if isinstance(x, float) else x
f3 = lambda v: f"{v:.3f}".replace("-", "−")
span = lambda t: f"{f3(t[0])} ({f3(t[1])} to {f3(t[2])})"
points = lambda t: f"{100 * t[0]:.1f} ({100 * t[1]:.1f} to {100 * t[2]:.1f})".replace("-", "−")
share = lambda a, b: f"{100 * (b - a) / (1 - a):.0f}%".replace("-", "−")

world = MountainPath(); porter = best(world)[2]
rng = np.random.default_rng(3)
notes = [s for _ in range(5) for s, _ in walk(world, porter, rng)[0]]
out = {"notesSet": {"labels": len(notes), "places": sorted({int(s) for s in notes})}}
rows, answers, table = load("answers"), [], []
for rule in RULES:
    for n in BUDGETS:
        a, b = (pick(rows, rule=rule, method=m, labels=n) for m in ("clone", "dagger"))
        assert [r["seed"] for r in a] == [r["seed"] for r in b] and len(a) == 200
        x, y = col(a, "hut"), col(b, "hut")
        r = dict(rule=rule, labels=n, clone=three(x), dagger=three(y), diff=three(y - x), below=[int((x < .9).sum()), int((y < .9).sum())],
                 ownSteps=round(col(b, "own_steps").mean(), 1), ownWalks=round(col(b, "own_walks").mean(), 1), ownFalls=float(col(b, "own_falls").mean()),
                 porterFalls=[round(col(a, "porter_falls").mean(), 2), round(col(b, "porter_falls").mean(), 2)])
        answers.append(r)
        table.append([f"{rule}, {n}", f3(r["clone"][0]), f3(r["dagger"][0]), points(r["diff"]), share(x.mean(), y.mean()), f"{r['below'][0]} and {r['below'][1]}", f"{r['ownFalls']:.2f}"])
out["answers"], out["answerRows"] = answers, table
out["runsAt100"] = {rule: {m: [round(v, 3) for v in col(pick(rows, rule=rule, method=m, labels=100), "hut")] for m in ("clone", "dagger")} for rule in RULES}
rows, table = load("calm"), []
for rule in RULES:
    base = col(pick(rows, rule=rule, method="calm notes only"), "hut")
    for n in (25, 50, 100):
        b = pick(rows, rule=rule, method="calm notes, then questions", labels=n); y = col(b, "hut")
        table.append([f"{rule}, {n}", f3(base[0]), span(three(y)), points(three(y - base)), f"{col(b, 'own_falls').mean():.2f}"])
out["calmRows"] = table
rows, table = load("gail"), []
for n in (25, 100):
    g = pick(rows, labels=n); e1 = {rule: pick(answers, rule=rule, labels=n)[0] for rule in RULES}
    for rule in RULES:
        table.append([f"{n} labels: copy, {rule}", span(three([r["copies"][rule] for r in g])), "0", "0", "0"])
    for rule in RULES:
        d = e1[rule]; table.append([f"{n} labels: DAgger, {rule} (200 other sets)", span(d["dagger"]), f"{d['ownSteps']:.0f}", f"{d['ownWalks']:.1f}", f"{d['ownFalls']:.2f}"])
    for when, name in (("at5000", "GAIL, at most 5,000 own steps"), ("last", "GAIL, after 200 rounds")):
        k = [r[when] for r in g]; table.append([f"{n} labels: {name}", span(three(col(k, "hut")))] + [f"{col(k, key).mean():,.0f}" for key in ("own_steps", "own_walks", "own_falls")])
out["methodRows"] = table
rows = load("ends")
out["ends"] = []
for end in (True, False):
    for pay in PAYS:
        k = [r["last"] for r in pick(rows, pay=pay, end_is_place=end)]
        out["ends"].append(dict(pay=pay, end=end, hut=three(col(k, "hut")), ravine=round(col(k, "ravine").mean(), 3), walking=round(col(k, "walking").mean(), 3), ownFalls=round(col(k, "own_falls").mean()), runs=[round(r["hut"], 3) for r in k]))
out["fewWalks"] = [dict(walks=n, runs=[round(r["last"]["hut"], 3) for r in pick(load("walks"), per_round=n)]) for n in (10, 100, 600)]
with open(os.path.join(ROOT, "src/learn/data/imitation-results.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("/* Written by docs/teaching/skill-conformance-review/inverse-rl-imitation-learning-gail-dagger-bc/make_results.py from public/learn-code/imitation/runs. */\n")
    for k, v in out.items():
        f.write(f"export const {k} = {json.dumps(short(v), ensure_ascii=False)};\n")
print({k: len(v) for k, v in out.items()})
