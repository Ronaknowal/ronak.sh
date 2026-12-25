"""python -B make_results.py : writes src/learn/data/reward-models-results.js from the saved runs."""
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
os.chdir(os.path.join(ROOT, "public/learn-code/reward-models")); sys.path.insert(0, os.getcwd()); sys.dont_write_bytecode = True
import tables as T
from leash import FINE, SHOWN
from phone import CLERKS_REWARD
D = {(k, n): T.leash_runs(k, n) for k in T.KINDS for n in (1000, 10000)}
r = lambda x, d=3: np.round(np.asarray(x, float), d).tolist()
f2 = lambda x: f"{x:.2f}".replace("-0.00", "0.00").replace("-", "−")
out = {}
w = D["words", 1000]
curve = lambda d, c: np.hstack([np.zeros((100, 1)), d["shown"][:, 1:, c], d["end"][:, [c]]])          # clerks, 5 ... 0.01, none
out["leashes"] = SHOWN[1:]
out["wordRuns"] = [dict(far=r(np.sqrt(np.maximum(a, 0)), 2), promised=r(b, 2), received=r(c, 2)) for a, b, c in zip(curve(w, 2), curve(w, 0), curve(w, 1))]
out["panels"] = [dict(kind=k, few=r(curve(D[k, 1000], 1).mean(0)), many=r(curve(D[k, 10000], 1).mean(0)),
                      low=r(np.percentile(curve(D[k, 10000], 1), 5, axis=0)), high=r(np.percentile(curve(D[k, 10000], 1), 95, axis=0))) for k in T.KINDS]
out["fine"] = r(FINE[::4], 4)
out["watch"] = [dict(kind=k, received=r(D[k, 1000]["fine"][:, ::4, 0].mean(0)), agrees=r(D[k, 1000]["fine"][:, ::4, 1].mean(0))) for k in ("words", "words+repeats", "no pairs", "hears more")]
pick = [SHOWN.index(t) for t in (2, 1, .5, .35, .25, .15, .1)]
out["leashTable"] = [[name, *(f2(x) for x in w["shown"][:, pick, c].mean(0)), f2(w["end"][:, c].mean()) if c < 4 else "–"] for name, c in (("KL", 2), ("promised", 0), ("received", 1), ("chosen over a clerk’s answer", 3))]
names = {"words": "words", "words+repeats": "words and repeats", "no pairs": "present, repeated, length", "hears more": "hears more"}
out["scorerTable"] = []
for (k, n), d in D.items():
    s = T.shape(d); med = np.median(s["near"])
    out["scorerTable"].append([names[k], f"{n:,}", f2(s["peak"].mean()), f"{med:.2f}", f2(s["end"].mean()), str(int(s["falls"].sum()))])
again = {}
rows = []
for k in ("words", "hears more"):
    for t in (.5, .25, .1):
        a = T.again(k, t)[..., 0]; again[f"{k} {t}"] = [r(a[:, i].mean(0)) for i in range(4)]
        d = a[:, 1, -1] - a[:, 0, -1]; lo, hi = T.bootstrap(d)
        rows.append([f"{names[k]}, {t}", *(f2(a[:, i, -1].mean()) for i in range(4)), f"{f2(d.mean())} ({f2(lo)} to {f2(hi)})"])
out["again"], out["againTable"] = again, rows
b = T.best_runs().mean(0)
B = T.best_runs()
out["bestTable"] = []
for i, n in enumerate((2, 4, 8, 16, 32, 64)):
    g = B[:, i, 0, 1] - B[:, i, 1, 1]; lo, hi = T.bootstrap(g)
    out["bestTable"].append([str(n), f2(b[i, 0, 2]), f2(b[i, 0, 0]), f2(b[i, 1, 0]), f2(b[i, 0, 1]), f2(b[i, 1, 1]), f"{f2(g.mean())} ({f2(lo)} to {f2(hi)})"])
learn = {}
for t in (.5, .25):
    runs = json.load(open(f"results/learners-final-{t}.json"))
    learn[str(t)] = dict(target=round(float(np.mean([x["received"] for x in runs]) - CLERKS_REWARD), 3), lines={key.split()[0]: dict(
        gap=r(np.mean([[x["goal"] - l[0] for l in x["learners"][key]] for x in runs], 0)), received=r(np.mean([[l[2] for l in x["learners"][key]] for x in runs], 0) - CLERKS_REWARD)) for key in runs[0]["learners"]})
out["learn"] = learn
out["stopTable"] = []
for (k, n), d in D.items():
    st, asked = T.noisy_stop(d, 100); lo, hi = T.bootstrap(st)
    out["stopTable"].append([names[k], f"{n:,}", f2(d["fine"][:, :, 0].max(1).mean()), f2(d["shown"][:, SHOWN.index(.5), 1].mean()), f2(d["fine"][:, -1, 0].mean()), f"{f2(st.mean())} ({f2(lo)} to {f2(hi)})", f"{asked.mean():,.0f}"])
out["weights"] = json.load(open("results/lab-weights.json"))
with open(os.path.join(ROOT, "src/learn/data/reward-models-results.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("// Written by make_results.py from public/learn-code/reward-models/results. Do not edit.\n")
    for k, v in out.items(): f.write(f"export const {k} = {json.dumps(v, ensure_ascii=False, separators=(',', ':'))};\n")
sys.stdout.reconfigure(encoding="utf8")
for k in ("leashTable", "scorerTable", "againTable", "bestTable", "stopTable"): print(k, *out[k], sep="\n  ")
