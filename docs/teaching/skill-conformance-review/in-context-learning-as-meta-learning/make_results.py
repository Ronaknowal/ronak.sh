"""python -B make_results.py [folder with final2.pt]   runs/*.json -> results.json and the page's data file.
With the folder, the attention picture is computed again from the weights (which are not kept in the repository)."""
import json, os, sys
import numpy as np
from scipy.stats import t as student
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.join(HERE, "../../../.."); CODE = os.path.join(REPO, "public/learn-code/icl-meta")
load = lambda n: json.load(open(f"{CODE}/runs/{n}.json"))
READ = ("new", "usual", "returning", "empty", "tonight", "habit")
def ci(x): x = np.asarray(x, float); h = student.ppf(.975, len(x) - 1) * x.std(ddof=1) / len(x) ** .5; return [x.mean(), x.mean() - h, x.mean() + h]
arms, page = {}, {}; f = [load("final1"), load("final2")]
for d in f:
    H = d["hist"]
    for k in dict.fromkeys(a["arm"] for a in d["arms"]):
        ix = [i for i, a in enumerate(d["arms"]) if a["arm"] == k]; a = d["arms"][ix[0]]; S = {r: np.array([[h["score"][r][i] for h in H] for i in ix]) for r in READ}
        step = [h["step"] for h in H]; at = np.array([[h["choose"]["new"][i] for h in H] for i in ix]).argmax(1); n = np.arange(len(ix)); best, end = S["new"][n, at], S["new"][:, -1]
        L = np.array([d["loss"]["all"][i] for i in ix]); at100 = L.reshape(len(ix), -1, 2).mean(2)
        arms[k] = dict(p=a["p"], C=a["C"], c=a["c"], a=a["a"], lr=a["lr"], seeds=[d["arms"][i]["seed"] for i in ix], best=best.tolist(), best_step=[step[j] for j in at], memory_at_best=S["usual"][n, at].tolist(), empty_at_best=S["empty"][n, at].tolist(),
                       end={r: S[r][:, -1].tolist() for r in READ}, end_mean={r: ci(S[r][:, -1]) for r in READ}, best_mean=ci(best), drop=ci(best - end), fades=int((best - end >= .1).sum()), looks_up=int((best > .5).sum()), loss_end=[d["last300"][i] for i in ix])
        page[k] = dict(steps=step, **{r: np.round(S[r] * 100).astype(int).tolist() for r in READ}, loss=np.round(at100.mean(0), 3).tolist())
B, Fd = arms["B"], arms["F"]; step = page["B"]["steps"]; d = f[0]; pos = {(a["arm"], a["seed"]): i for i, a in enumerate(d["arms"])}; equal = []
for s in range(31, 41):
    row = [s]
    for k in "BF":
        i = pos[k, s]; hit = next((h for h in d["hist"] if h["score"]["usual"][i] >= .5 and h["score"]["empty"][i] >= .5), None); row += [hit["step"], hit["score"]["new"][i], hit["score"]["tonight"][i]] if hit else [None] * 3
    equal.append(row)
ok = [r for r in equal if None not in r]
main = dict(end=ci(np.subtract(Fd["end"]["new"], B["end"]["new"])), per_town=np.subtract(Fd["end"]["new"], B["end"]["new"]).tolist(), equal=ci([r[5] - r[2] for r in ok]), equal_rows=equal, gain_returning={k: ci(np.subtract(arms[k]["end"]["returning"], arms[k]["end"]["empty"])) for k in arms})
search = {}
for n in ("search", "search03"):
    s = load(n)
    for i, a in enumerate(s["arms"]): b = max(s["hist"], key=lambda h: h["choose"]["new"][i]); search.setdefault(a["arm"], []).append(dict(lr=a["lr"], loss=s["last300"][i], best=b["score"]["new"][i], best_step=b["step"], new=s["hist"][-1]["score"]["new"][i], usual=s["hist"][-1]["score"]["usual"][i]))
h = load("heads"); groups = {}
for name, arm, when in (("B best", "B", "best"), ("B end", "B", "end"), ("F end", "F", "end"), ("C end", "C", "end")):
    ix = [i for i, p in enumerate(h["nets"]) if (p["arm"], p["when"]) == (arm, when)]; back = np.array(h["back"])[ix, 0]; one = np.array(h["one"])[ix]; match = np.array(h["match"])[ix, 1]
    groups[name] = dict(networks=len(ix), steps=sorted({h["nets"][i]["step"] for i in ix}), look_back_heads=[int(one.sum(1).min()), int(one.sum(1).max())], match=[float(match.mean()), float(match.min()), float(match.max())],
                        off={o: {r: [float(np.mean(v[r])) if False else float(np.mean([v[r][i] for i in ix])), min(v[r][i] for i in ix), max(v[r][i] for i in ix)] for r in ("new", "usual", "returning", "empty")} for o, v in h["score"].items()})
g = load("gpt2"); name = lambda r: r["name"]; val = lambda r: [r["repeat"]["right"], *(r["prompts"][k] for k in ("new", "usual", "tonight", "habit"))]
gpt = dict(copy=g["copy"], heads=g["order"][:4], score=[g["score"][a][b] for a, b in g["order"][:4]], none=val(g["rows"][0]), rows={k: dict(matching=val(next(r for r in g["rows"] if name(r) == f"{k} matching heads off")), large=val(next(r for r in g["rows"] if name(r) == f"{k} large others off")),
           others=[val(r) for r in g["rows"] if name(r).startswith(f"{k} others")]) for k in (4, 8)}, list_share=g["rows"][0]["prompts"]["new from list"], example=g["example"]["changed"], prompts=400)
out = dict(rivals=load("rivals"), arms=arms, main=main, search=search, heads=groups, gpt2=gpt); r = out["rivals"]; out["rules"] = {n: {k: float(np.mean([t[n][k] for t in r["towns"].values()])) for k in READ} for n in ("copy", "book", "both")}
old = f"{CODE}/runs/attention.json"
if len(sys.argv) > 1:
    sys.path.insert(0, CODE); import torch; from net import cut, forward, N, D; from town import Towns; torch.set_num_threads(1)
    w = torch.load(os.path.join(sys.argv[1], "final2.pt")); i = next(i for i, a in enumerate(w["arms"]) if (a["arm"], a["seed"]) == ("C", 31)); tw = Towns([w["arms"][i]], "cpu", 90); m = torch.randn(1, 64, N, D, generator=tw.g); y = torch.randint(8, (1, 64, N + 1), generator=tw.g); y[..., -1] = y[..., 2]; keep = []
    forward(cut(w["rows"][3000][i:i + 1]), tw.look(torch.cat([m, m[:, :, 2:3]], 2)), y, keep)
    one = keep[0][0, :, :, range(1, 17, 2), range(0, 16, 2)].mean((0, 2)); head = int(one.argmax()); json.dump(dict(network="town of 16,384, seed 31, last step", evenings=64, came_back="guest 3", first_layer_head=head, first=keep[0][0, :, head, 5].mean(0).tolist(), second=keep[1][0, :, :, -1].mean((0, 1)).tolist()), open(old, "w"))
out["attention"] = json.load(open(old)); json.dump(out, open(f"{CODE}/results.json", "w"), indent=1)
att = out["attention"]; data = dict(arms=page, attention=dict(first=np.round(att["first"], 3).tolist(), second=np.round(att["second"], 3).tolist()))
with open(os.path.join(REPO, "src/learn/data/icl-meta-results.js"), "w", encoding="utf8", newline="\n") as q: q.write("/* Made by make_results.py from the saved runs; see public/learn-code/icl-meta/data-provenance.md. Scores in percent. */\nexport default " + json.dumps(data, separators=(",", ":")) + ";\n")
if __name__ == "__main__":
    three = lambda v: "%.3f [%.3f, %.3f]" % tuple(v)
    for k, a in arms.items(): print(k, a["C"], "p", a["p"], "c", a["c"], "a", a["a"], "lr", a["lr"], "| best new", three(a["best_mean"]), "range %.2f-%.2f" % (min(a["best"]), max(a["best"])), "| end", {r: "%.2f" % a["end_mean"][r][0] for r in READ}, "looks up", a["looks_up"], "fades", a["fades"], "loss %.3f" % np.mean(a["loss_end"]))
    print("main", three(main["end"]), "range", min(main["per_town"]), max(main["per_town"]), "equal memory", len(ok), three(main["equal"])); print("B drop", three(B["drop"]), "F", three(Fd["drop"]), {k: three(v) for k, v in main["gain_returning"].items()})
    print("equal new", ci([r[2] for r in ok])[0], ci([r[5] for r in ok])[0], "steps", min(r[1] for r in ok), max(r[1] for r in ok), min(r[4] for r in ok), max(r[4] for r in ok))
    for k, s in search.items(): print(k, [(q["lr"], round(q["loss"], 3), round(q["new"], 2)) for q in s])
    for k, q in groups.items(): print(k, q["networks"], q["steps"], q["look_back_heads"], np.round(q["match"], 2), {o: {r: "%.2f (%.2f-%.2f)" % tuple(v) for r, v in s.items()} for o, s in q["off"].items()})
    o = np.array(gpt["rows"][4]["others"]); print("gpt2", np.round(gpt["none"], 3), "off", np.round(gpt["rows"][4]["matching"], 3), "others mean", o.mean(0).round(3), o.min(0), o.max(0), "large", gpt["rows"][4]["large"], "8", gpt["rows"][8]["matching"], np.min(gpt["rows"][8]["others"], 0), np.max(gpt["rows"][8]["others"], 0), gpt["list_share"], gpt["example"]["text"])
    print(out["rules"]); print(np.round(att["first"], 2), np.round(att["second"], 3), att["first_layer_head"])
