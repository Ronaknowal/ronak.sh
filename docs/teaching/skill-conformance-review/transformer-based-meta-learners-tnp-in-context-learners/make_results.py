"""python -B make_results.py : from the saved runs to results.json, the page's data and the lab's network. No scratch folder is needed."""
import base64, json, os, re, sys
from pathlib import Path
import numpy as np
REPO = Path(__file__).resolve().parents[4]
CODE, DATA = REPO / "public/learn-code/table-reader", REPO / "src/learn/data"
sys.path.insert(0, str(CODE))
os.chdir(CODE)
import carts as C, rivals as R  # noqa: E402
a, b = np.load("runs/scores-readers.npz"), np.load("runs/scores-rivals.npz")
kinds, sizes = ["step", "slope", "ring"], [3, 6, 12, 24, 40]
names = [str(n) for n in a["names"]] + [str(n) for n in b["names"]]
score = np.concatenate([a["scores"], b["scores"]]).astype(float)          # method, kind, size, cart
real = np.concatenate([a["real"], b["real"]], 1).astype(float)            # cut, method
assert list(a["real_keys"]) == list(b["real_keys"])
runs = {p: [i for i, n in enumerate(names) if n.startswith(p + ":")] for p in ("both", "slopes", "all")}
group = {n: [i] for i, n in enumerate(names) if ":" not in n and not re.match(r"list \d", n)}
group |= {"net " + p: i for p, i in runs.items()}
group |= {f"list {s}": [i for i, n in enumerate(names) if n.startswith(f"list {s} ")] for s in (100, 1000)}
r = lambda v, d=6: np.round(np.asarray(v, float), d).tolist()
made = {k: {g: r(score[i, x].mean((0, 2))) for g, i in group.items()} | {"runs " + p: r(score[i, x].mean(-1)) for p, i in runs.items()}
        | {f"runs list {s}": r(score[group[f"list {s}"], x].mean(-1)) for s in (100, 1000)} for x, k in enumerate(kinds)}


def gap(one, other):
    """Mean difference over the 400 carts and half the width of its 95% t interval, for every kind and size."""
    d = score[group[one]].mean(0) - score[group[other]].mean(0)
    return {k: [r([d[x, s].mean(), 1.966 * d[x, s].std(ddof=1) / np.sqrt(d.shape[-1])]) for s in range(5)] for x, k in enumerate(kinds)}


pairs = [("net both", o) for o in ("both", "process", "five", "near", "logistic", "list 100", "list 1000", "net slopes", "net all")] + [("net slopes", o) for o in ("process", "slopes", "both")] \
    + [("net all", o) for o in ("process", "five", "near", "all", "both")] + [("both", o) for o in ("process", "near", "five", "logistic", "all")]
gaps = {f"{p} - {q}": gap(p, q) for p, q in pairs}
keys = [k.split("|") for k in a["real_keys"]]
tables = {}
for t in ("iris", "wine", "breast cancer", "diabetes"):
    tables[t] = {n: {g: [round(float(real[j, i].mean()), 6) for j, k in enumerate(keys) if k[0] == t and k[2] == str(n)] for g, i in group.items() if not g.startswith("told")} for n in (6, 12, 24, 40)}

# the cart of the opening: twelve cut melons, a thirteenth asked
x, y = C.draw(np.random.default_rng(1313), {"step": 1.}, 1, 40)
known, sweet = x[:, :12].round(2), y[:, :12]
asked = np.array([[[-.15, .3]]])
best = {n: t[0][1] for n, t in json.load(open("runs/tuning-rivals.json")).items()}
import torch  # noqa: E402
from reader import Readers, parts  # noqa: E402
saved = np.load("runs/weights-finals.npz")
groups = [str(g) for g in saved["groups"]]
five = [i for i, g in enumerate(groups) if g.startswith("both:")]
net = Readers([0] * 5)
net.set(torch.tensor(saved["flat"][five]))
f = lambda v: torch.tensor(np.asarray(v), dtype=torch.float32)[None].expand(5, *np.shape(v))
said = torch.sigmoid(net(f(known), f(sweet), f(asked), torch.ones(5)))[:, 0, 0].numpy()
opening = dict(known=[[r(p, 2), int(s)] for p, s in zip(known[0], sweet[0])], asked=r(asked[0, 0], 2), exact=r(C.exact_share(*C.rule_table(C.BOTH), known, sweet, asked)[0, 0]), net=r(said),
               process=r(R.process(known, sweet, asked, (best["process"][0],) * 2, best["process"][1])[0][0, 0]), near=r(R.near(known, sweet, asked, *best["near"])[0, 0]))

rows = [l.split() for l in Path("wrong_list.stdout.txt").read_text(encoding="utf8").splitlines()[1:]]
wrong = {t: dict(n=[int(w[1]) for w in rows if w[0] == t], says=[float(w[2]) for w in rows if w[0] == t], list=[float(w[3]) for w in rows if w[0] == t], count=[float(w[4]) for w in rows if w[0] == t], best=float([w for w in rows if w[0] == t][0][5])) for t in ("0.9", "0.8", "0.7")}
count = dict(rows=[0, 1, 2, 3, 4, 6], **{str(n): r(v, 6) for n, v in zip(a["count_names"], a["count"].T) if str(n) == "exact" or str(n).startswith("tiny")})
own = {g: r(v) for g, v in zip(groups, saved["own_program"])}
result = dict(sizes=sizes, made=made, gaps=gaps, real=tables, count=count, swap=dict(zip(groups, r(a["swap"], 9))), own_program=own, opening=opening, wrong=wrong, tuned=best)
(CODE / "results.json").write_text(json.dumps(result, indent=1), encoding="utf8", newline="\n")
keep = [g for g in made["step"]]
page = dict(sizes=sizes, opening=opening, wrong=wrong["0.8"], made={k: {g: made[k][g] for g in keep} for k in kinds},
            count=dict(rows=count["rows"], exact=count["exact"], blank=[v for g, v in count.items() if ":blank:" in g], plain=[v for g, v in count.items() if ":plain:" in g]),
            real={t: {n: {g: v[n][g] for g in ("both", "net both", "nothing", "process", "near", "logistic", "share")} for n in (6, 40)} for t, v in tables.items()})
note = "/* Made by make_results.py from the saved runs; see public/learn-code/table-reader/data-provenance.md. */\n"
(DATA / "table-reader-results.js").write_text(note + "export default " + json.dumps(page, separators=(",", ":")) + ";\n", encoding="utf8", newline="\n")

# the lab's network: seed 11, chosen before any result; one byte for each weight
flat, at, table, data = saved["flat"][five[0]], 0, [], b""
for name, shape in parts(64, 3):
    size = int(np.prod(shape))
    w = flat[at:at + size]
    step = float(np.abs(w).max()) / 127 or 1.
    table.append([name, size, float(f"{step:.6g}")])
    data += np.round(w / float(f"{step:.6g}")).clip(-127, 127).astype(np.int8).tobytes()
    at += size
(DATA / "table-reader-network.js").write_text(note + f"/* {groups[five[0]]}, rounded to one byte for each weight. */\nexport default " + json.dumps(dict(d=64, layers=3, heads=4, parts=table, weights=base64.b64encode(data).decode()), separators=(",", ":")) + ";\n", encoding="utf8", newline="\n")
print(opening)
