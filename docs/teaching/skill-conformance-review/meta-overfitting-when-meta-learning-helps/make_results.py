"""python -B make_results.py [other folder] : writes src/learn/data/meta-overfit-results.js from the saved runs.
Nothing is trained and nothing is drawn at random here."""
import json, os, sys
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/meta-overfit"); OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "src/learn/data"))
sys.path.insert(0, CODE); sys.dont_write_bytecode = True
os.chdir(CODE)
import report as R
from tune import CELLS, name

r = lambda v, d=4: round(float(v), d)
rs = lambda v, d=4: [r(x, d) for x in v]
gap = lambda d: rs(R.interval(np.asarray(d)))
data, frozen = R.load(), json.load(open("runs/settings.json"))
form = json.load(open("runs/form.json"))
V = R.values
RULES = ["average", "examples alone", "pull", "look alone", "look + trust"]

final = {}
for cell, runs in data.items():
    picked = min(R.NETS, key=lambda a: frozen[cell][a]["score"])
    rules = {}
    for rule in RULES:
        for kind in ("straight", "squares"):
            if kind == "squares" and "look" not in rule:
                continue
            a = f"{rule}, {kind}"
            rules[rule if kind == "straight" else rule + ", squares"] = dict(
                new=r(V(runs, a).mean()), inside=r(V(runs, a, "inside").mean()), trust=rs(V(runs, a, "inside_trust").mean(0)),
                tuned=rs(V(runs, a, "trust").mean(0)))
    nets = {arm: dict(new=r(V(runs, arm).mean()), past=r(V(runs, arm, "past").mean()), away=r(V(runs, arm, "away").mean()),
                      training=r(V(runs, arm, "training").mean()), reaction=rs(V(runs, arm, "reaction").mean(0)))
            for arm in R.NETS + R.WILD}
    f = form[cell]
    straight, sq = (np.array([f[s][k]["new"] for s in runs]) for k in ("straight", "squares"))
    took = np.array([f[s]["chosen"] == "squares" for s in runs]); chosen = np.where(took, sq, straight)
    better = straight if straight.mean() <= sq.mean() else sq
    final[cell] = dict(
        rules=rules, list=r(V(runs, "list").mean()), best=r(V(runs, "exact best").mean()),
        exactTrust=rs(list(runs.values())[0]["exact best"]["trust"]), nets=nets, picked=picked,
        gap={kind: gap(V(runs, f"look + trust, {kind}") - V(runs, picked)) for kind in ("straight", "squares")},
        pullGap=gap(V(runs, "pull, straight") - V(runs, picked)),
        worlds=dict(rule=rs(V(runs, "look + trust, straight"), 2), squares=rs(V(runs, "look + trust, squares"), 2), net=rs(V(runs, picked), 2)),
        form=dict(straight=r(straight.mean()), squares=r(sq.mean()), chosen=r(chosen.mean()), took=int(took.sum()),
                  behind=gap(chosen - better), worst=r((chosen - np.minimum(straight, sq)).max()), net=gap(chosen - V(runs, picked))),
        settings={arm: dict(frozen[cell][arm]["setting"], stop=frozen[cell][arm]["stop"]) for arm in R.NETS})

d, e, f = data["0|10"], data["0|200"], data["1|200"]
asked = V(d, "look + trust, straight", "inside_trust").mean(0)
lines = {
    "heart": dict(gap=gap(V(d, "reader, untouched") - V(d, "reader, untouched", "past")), asked=rs(asked),
                  ratio=rs(V(d, "reader, untouched", "reaction").mean(0) / asked)),
    "few": dict(gap=gap(V(d, "no look, untouched") - V(e, "no look, untouched")),
                ratio=rs(V(d, "no look, untouched", "reaction").mean(0) / asked)),
    "plain": dict(gap=gap(V(f, "reader") - V(f, "reader", "past")), behind=gap(V(f, "reader") - V(f, "plain network"))),
    "held": dict(gap=gap(V(d, "start and step, held-out scales") - V(d, "start and step"))),
    "price": dict(gap=gap(V(f, "reader, imagined scales as at ten") - V(f, "reader"))),
}
stops = [0, 10, 30, 100, 300, 1000]
along = {arm: {k: rs(np.mean([w[arm]["along"] for w in d.values()], 0)[:, i]) for i, k in enumerate(("training", "past", "new"))}
         for arm in ("reader, untouched", "start and step, untouched")}

rules = json.load(open("runs/rules.json"))
e1 = {}
for key, worlds in rules.items():
    if key == "seconds":
        continue
    m = lambda n: r(np.mean([w[n] for w in worlds]))
    t = np.array([w["look + trust: trust"][0] for w in worlds])
    diff = np.array([w["look + trust"] - w["pull"] for w in worlds])
    e1[key] = dict(average=m("average"), alone=m("examples alone"), pull=m("pull"), lookAlone=m("look alone"), lookTrust=m("look + trust"),
                   seenTrust=m("trust on seen scales"), fresh=m("both on fresh photos"), same=m("both on the same photos"),
                   list=m("list"), best=m("exact best"), trust=rs(np.quantile(t, [0.1, 0.5, 0.9])), below=r((t < 0.2).mean()),
                   minusPull=r(diff.mean()), worse=r((diff > 1).mean()),
                   behind=r(m("look + trust") - min(m(n) for n in RULES)))
worst = max((v["behind"], k) for k, v in e1.items() if k.startswith("30|") and int(k.split("|")[2]) >= 20)

judge = json.load(open("runs/judge.json"))
out = dict(final=final, lines=lines, stops=stops, along=along, e1=e1, worst=[worst[0], worst[1][3:]],
           judge={k: {n: (rs(v, 3) if isinstance(v, list) else r(v)) for n, v in c.items()} for k, c in judge.items() if k != "seconds"},
           seconds=dict(rules=rules["seconds"], form=form["seconds"], judge=judge["seconds"],
                        finals=r(sum(json.load(open(f"runs/final-{c}.json"))["seconds"] for c in range(len(CELLS))), 1)))
text = "/* Written by make_results.py from the saved runs of public/learn-code/meta-overfit. */\nexport default " + json.dumps(out, separators=(",", ":")) + ";\n"
open(os.path.join(OUT, "meta-overfit-results.js"), "w", encoding="utf-8", newline="\n").write(text)
print(len(text), "characters")
