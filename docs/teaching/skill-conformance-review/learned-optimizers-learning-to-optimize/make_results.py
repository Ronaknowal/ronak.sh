"""python -B make_results.py [output file] : the numbers of the page, from the files of public/learn-code/learned-opt."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../..")); CODE = os.path.join(ROOT, "public/learn-code/learned-opt")
target = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "src/learn/data/learned-opt-results.js")
sys.dont_write_bytecode = True; sys.path.insert(0, CODE); os.chdir(CODE)
import numpy as np
from rules import F, RULES, CosineAdam, Net, make_pianos, drift, train
from tuning import dials
import pins
R = json.load(open("results.json")); Q = json.load(open("runs/pins.json"))
out = {k: R[k] for k in ("errors", "seeds", "differences", "tuning", "speeds")}
for d in out["differences"].values():
    for v in d.values(): v.pop("each seed", None)
for t in out["tuning"].values(): t.pop("axes")
out["pins"] = {k: Q[k] for k in ("fixed", "greedy", "rest", "smoothed", "estimates")}; out["pins"]["schedule"] = {k: v[0] for k, v in Q["schedule"].items()}
J = 50; best, greedy, single = np.array(Q["schedule"]["50"][1]), pins.greedy(J), np.full(J, Q["fixed"]["50"][0])
out["curves"] = {n: {"steps": a.tolist(), "score": pins.score(pins.turns(a)).tolist()} for n, a in (("schedule", best), ("greedy", greedy), ("fixed", single))}
a = np.linspace(.03, .055, 126); out["valley"] = {"steps": a.tolist(), **{str(j): [float(pins.tune_end(q, j)) for q in a] for j in (5, 20, 100)}}
# three pianos: the invented drift and the map of a network after 100 turns with the tuned plain rule
rng = np.random.default_rng(905); net, piano, n = Net(), make_pianos(rng, 3), 9; w0 = net.start(rng, 3); axis = np.linspace(-1, 1, n)
class Keep(CosineAdam):
    def change(self, w, g, t, clock): u = super().change(w, g, t, clock); self.w = w + u; return u
rule = Keep(0, 4); err = train(rule, dials(*R["tuning"]["home"]["best"]["3 dials"]), net, piano, w0, 100, rng)[0]
x = np.broadcast_to(np.array([(p, q) for q in axis for p in axis], F)[None], (3, n * n, 2)); shown = net.forward(rule.w[0], x)[0]
out["maps"] = {"true": drift(piano, x).tolist(), "learned": shown.tolist(), "error": err.tolist()}
def short(v): return {k: short(q) for k, q in v.items()} if isinstance(v, dict) else [short(q) for q in v] if isinstance(v, list) else float(f"{v:.8g}") if isinstance(v, float) else v
text = "// Written by docs/teaching/skill-conformance-review/learned-optimizers-learning-to-optimize/make_results.py\nexport default " + json.dumps(short(out)) + ";\n"
open(target, "w", encoding="utf8", newline="\n").write(text); print(len(text), "characters; map errors", err.round(3))
