"""Read the saved logbooks and compare all ways to start. About two minutes; writes results.json."""
import json, sys
from pathlib import Path
import numpy as np
from scipy.stats import t as student, rankdata
from worlds import SETTINGS, LIBRARY, LOG_C, LOG_GAMMA
from starts import M, PastTable, all_starts, best_of, by_distance, exact_random, follow, portfolio

HERE = Path(__file__).parent
TRIES = (1, 2, 4, 8, 16)
results = {}


def load(kind):
    parts = [np.load(f) for f in sorted((HERE / "tables").glob(f"{kind}-*.npz"))]
    return {k: np.concatenate([p[k] for p in parts]) for k in parts[0].files}

def interval(d):
    """Mean difference in points with its 95% t interval; one value per dataset or per source."""
    d = 100 * np.asarray(d); half = student.ppf(0.975, len(d) - 1) * d.std(ddof=1) / len(d) ** 0.5
    return [round(float(v), 2) for v in (d.mean(), d.mean() - half, d.mean() + half)]

def show(title, runs, pairs, key):
    """runs: name -> regret, one row per dataset (or source) and one column per try"""
    print(f"\n{title}\n{'':30s}" + "".join(f"{t:7d}" for t in TRIES))
    for name, r in runs.items(): print(f"{name:30s}" + "".join(f"{100 * r[:, t - 1].mean():7.2f}" for t in TRIES))
    results[key] = {"means": {n: [round(100 * float(r[:, t - 1].mean()), 2) for t in range(1, 17)] for n, r in runs.items()}, "differences": {}}
    for a, b, t in pairs:
        d = runs[a][:, t - 1] - runs[b][:, t - 1]; v = interval(d)
        results[key]["differences"][f"{a} minus {b} at {t}"] = v
        print(f"  after {t:2d}: {a} minus {b}: {v[0]:.2f} [{v[1]:.2f}, {v[2]:.2f}]  lower in {(d < -1e-9).sum()}, higher in {(d > 1e-9).sum()} of {len(d)}")

def gather(rows): return {name: np.array([r[name] for r in rows]) for name in rows[0]}

RIVALS = ["random", "library, then random", "random among the 12 best", "best singles in order", "search from scratch", "search from the best single", "library default", "best single"]
PAIRS = [("portfolio", b, 4) for b in RIVALS] + [("portfolio", b, t) for t in (8, 16) for b in ("random", "library, then random", "search from scratch")] + \
        [("best single", "library default", 1)] + [("past table", b, t) for t in (4, 8) for b in ("portfolio", "past average, smooth spread", "random", "search from scratch")] + \
        [("nearest datasets", "random past datasets", 1), ("list of the ten nearest", "portfolio", 4)]


def billed(runs, key):
    """The look costs about four tries or more: compare at the same bill."""
    out = {}
    for name in ("list of the ten nearest", "nearest datasets"):
        for after, rival in ((1, 5), (4, 8)):
            v = out[f"look, {after} from {name} minus portfolio of {rival}"] = interval(runs[name][:, after - 1] - runs["portfolio"][:, rival - 1])
            print(f"  look + {after}, {name}, minus portfolio of {rival}: {v[0]:.2f} [{v[1]:.2f}, {v[2]:.2f}]")
    results[key]["billed"] = out


like, wavy, straight = load("like"), load("wavy"), load("straight")
L, F = like["cv"], like["fresh"]; n = len(L); fold = np.arange(n) % 5

# 1. The generated family, five folds
rng = np.random.default_rng(4100)
runs = gather([all_starts(L[fold != fold[i]], like["look"][fold != fold[i]], L[i], F[i], like["look"][i], rng) for i in range(n)])
show(f"Like the past: {n} datasets, regret in points after so many tries", runs, PAIRS, "like"); billed(runs, "like")
print("mean error on fresh rows: library", (100 * F[:, LIBRARY].mean()).round(1), " best of 72", (100 * F.min(1).mean()).round(1))
lists = [portfolio(L[fold != k], 6) for k in range(5)]
print("lists of the five folds (log C, log gamma):", [[tuple(map(float, SETTINGS[j])) for j in o] for o in lists])
results["like"]["level"] = [round(100 * float(v), 1) for v in (F[:, LIBRARY].mean(), F.min(1).mean())]

# 2. Which average picks the default
print("\nBest single default by four averages, regret on the left-out fifth")
results["averages"] = {}
for name, value in {"mean error": lambda A: A.mean(0), "mean rank": lambda A: rankdata(A, axis=1).mean(0), "mean normalised regret": lambda A: ((A - A.min(1, keepdims=True)) / np.ptp(A, 1)[:, None]).mean(0), "median regret": lambda A: np.median(A - A.min(1, keepdims=True), 0)}.items():
    picks = [int(value(L[fold != k]).argmin()) for k in range(5)]
    regret = np.array([F[i, picks[fold[i]]] - F[i].min() for i in range(n)])
    results["averages"][name] = round(100 * float(regret.mean()), 2)
    print(f"  {name:24s}{100 * regret.mean():6.2f}   picks", [tuple(map(float, SETTINGS[j])) for j in picks])

# 3. How many past datasets; the exam stays the last 40
rng = np.random.default_rng(4101); exam = np.arange(120, 160); past = np.arange(120)
results["sizes"] = {}
print("\nPast datasets: best single after 1 try, portfolio and past table after 4 (exam: 40 datasets, 12 draws of the past)")
for size in (1, 2, 5, 10, 20, 50, 120):
    draws = []
    for _ in range(12 if size < 120 else 1):
        log = L[rng.permutation(past)[:size]]; o = portfolio(log, 4); table = PastTable(log) if size > 1 else None
        draws.append([np.mean([F[i, o[0]] - F[i].min() for i in exam]), np.mean([follow(o, L[i], F[i])[-1] - F[i].min() for i in exam]), np.mean([follow(table.order(L[i], 4), L[i], F[i])[-1] - F[i].min() for i in exam]) if table else np.nan])
    m = 100 * np.mean(draws, 0); worst = 100 * np.max(draws, 0)
    results["sizes"][size] = [None if np.isnan(v) else round(float(v), 2) for v in [*m, worst[0]]]
    print(f"  {size:4d}" + "".join(f"{v:8.2f}" for v in m) + f"   worst draw of the single: {worst[0]:.2f}")
rivals = {k: [round(100 * float(runs[k][exam, t - 1].mean()), 2) for t in (1, 4)] for k in ("library default", "random", "library, then random")}
results["sizes"]["rivals"] = rivals; print("  same 40:", rivals)

# 4. Datasets unlike the past
for name, data, seed in (("wavy", wavy, 4200), ("straight", straight, 4400)):
    rng = np.random.default_rng(seed)
    other = gather([all_starts(L, like["look"], c, f, k, rng) for c, f, k in zip(data["cv"], data["fresh"], data["look"])])
    show(f"Unlike the past, {name}: {len(data['cv'])} datasets", other, PAIRS, name); billed(other, name)
    results[name]["level"] = [round(100 * float(v), 1) for v in (data["fresh"][:, LIBRARY].mean(), data["fresh"].min(1).mean())]
    print("mean error on fresh rows: library, best of 72", results[name]["level"], " best average setting", SETTINGS[data["fresh"].mean(0).argmin()])

# 5. Warnings: the first try far from its past column, or the look far from every past look
print("\nWarnings")
results["warning"] = {}
j = int(L.mean(0).argmin())
own = np.array([(L[i, L[fold != fold[i]].mean(0).argmin()] - L[fold != fold[i]][:, L[fold != fold[i]].mean(0).argmin()].mean()) / L[fold != fold[i]][:, L[fold != fold[i]].mean(0).argmin()].std() for i in range(n)])
size = like["look"].std(0) + 1e-9
far = lambda look, others: np.sqrt((((others - look) / size) ** 2).sum(1).min())
usual = np.array([far(like["look"][i], np.delete(like["look"], i, 0)) for i in range(n)]); line = np.quantile(usual, 0.95)
for name, data in (("wavy", wavy), ("straight", straight)):
    z = (data["cv"][:, j] - L[:, j].mean()) / L[:, j].std(); d = np.array([far(k, like["look"]) for k in data["look"]])
    results["warning"][name] = [round(float(v), 2) for v in ((own > 1.96).mean(), (z > 1.96).mean(), (usual > line).mean(), (d > line).mean())]
    print(f"  {name}: first try more than 1.96 spreads worse than usual: like {(own > 1.96).mean():.2f}, {name} {(z > 1.96).mean():.2f};  look beyond the 95% line of the past: like {(usual > line).mean():.2f}, {name} {(d > line).mean():.2f}")

# 6. A relative, or the same rows, left in the logbook
rng = np.random.default_rng(4300); rel = load("relative")
print("\nOne row of the logbook replaced by a relative, or by the same rows (40 datasets, regret after 1 and 4 tries)")
results["relatives"] = {}
for size in (10, 30, 159):
    all_rows = {}
    for i in range(len(rel["cv"])):
        for _ in range(8 if size < 159 else 1):
            o = rng.permutation(np.delete(np.arange(n), i))[:size]
            for case, extra in (("honest", None), ("relative", (rel["cv"][i], rel["look"][i])), ("same rows", (L[i], like["look"][i]))):
                log, looks = L[o].copy(), like["look"][o].copy()
                if extra: log[0], looks[0] = extra
                greedy = portfolio(log, 4)
                for way, order in (("portfolio", greedy), ("nearest datasets", best_of(log, by_distance(looks, like["look"][i]), 4)), ("past table", PastTable(log).order(L[i], 4))):
                    r = follow(order, L[i], F[i]) - F[i].min(); all_rows.setdefault((way, case), {}).setdefault(i, []).append(r[[0, 3]])
    for way in ("portfolio", "nearest datasets", "past table"):
        a = {c: np.array([np.mean(v, 0) for v in all_rows[way, c].values()]) for c in ("honest", "relative", "same rows")}
        line_ = {c: [round(100 * float(v), 2) for v in a[c].mean(0)] for c in a} | {f"{c} minus honest": [interval(a[c][:, k] - a["honest"][:, k]) for k in (0, 1)] for c in ("relative", "same rows")}
        results["relatives"][f"{size} {way}"] = line_; print(f"  {size:4d} {way:18s}", line_)

# 7. Real questions: the whole source is left out; own split scores
real = {k: np.concatenate([np.load(f)[k] for f in sorted((HERE / "tables").glob("real-*.npz"))]) for k in ("name", "cv", "fresh", "look", "facts")}
source = np.array([v.split("|")[0] for v in real["name"]]); sources = np.unique(source); rng = np.random.default_rng(4500)
def real_runs(rows_of):
    done = []
    for i in range(len(source)):
        log, looks = rows_of(i)
        r = [all_starts(log, looks, real["cv"][i, s], real["fresh"][i, s], real["look"][i, s], rng) for s in (0, 1)]
        for s in (0, 1): r[s]["random"] = exact_random(real["cv"][i, s], real["fresh"][i, s]) - real["fresh"][i, s].min()  # few questions: exact instead of 200 draws
        done.append({k: (r[0][k] + r[1][k]) / 2 for k in r[0]})
    g = gather(done); return {k: np.array([v[source == q].mean(0) for q in sources]) for k, v in g.items()}
C, K = real["cv"].mean(1), real["look"].mean(1)
honest = real_runs(lambda i: (C[source != source[i]], K[source != source[i]]))
show(f"Real: {len(source)} questions, {len(sources)} sources, the source left out, mean per source", honest, PAIRS, "real"); billed(honest, "real")
results["real"]["dots"] = {str(q): [round(100 * float(honest["portfolio"][a, 3] - honest[b][a, 3]), 2) for b in ("random", "library, then random", "search from scratch", "random among the 12 best")] for a, q in enumerate(sources)}
print("  portfolio minus random / library then random / search / random of best 12, after 4, per source:"); [print(f"    {q:14s}", v) for q, v in results["real"]["dots"].items()]
d = honest["portfolio"][:, 3] - honest["random"][:, 3]; print("  minus random with any one source left away: from %.2f to %.2f" % tuple(100 * f([np.delete(d, a).mean() for a in range(len(d))]) for f in (min, max)))
leaky = real_runs(lambda i: (np.delete(C, i, 0), np.delete(K, i, 0)))
made = real_runs(lambda i: (L, like["look"]))
results["real"]["leaky"] = {k: [round(100 * float(leaky[k][:, t].mean()), 2) for t in (0, 3)] for k in ("best single", "portfolio", "past table", "nearest datasets")}
results["real"]["made"] = {k: [round(100 * float(made[k][:, t].mean()), 2) for t in (0, 3)] for k in ("best single", "portfolio", "past table", "nearest datasets")}
results["real"]["made minus random at 4"] = {k: interval(made[k][:, 3] - honest["random"][:, 3]) for k in ("portfolio", "past table", "nearest datasets")}
print("  relatives left in:", results["real"]["leaky"]); print("  generated logbook used on real questions:", results["real"]["made"], results["real"]["made minus random at 4"])

# 8. The yardstick, and lists chosen by cross-validation
rng = np.random.default_rng(4600)
noise = np.sqrt(F * (1 - F) / 1500); low = np.mean([(f.min() - (f + rng.normal(size=(200, M)) * s).min(1)).mean() for f, s in zip(F, noise)])
worse = 0
for _ in range(4000):
    o = rng.permutation(M)[:rng.integers(2, 13)]; pick = lambda s: F[np.arange(n), s[L[:, s].argmin(1)]].mean()
    worse += pick(o) > pick(o[:-1]) + 1e-12
results["yardstick"] = [round(100 * float(noise.mean()), 2), round(100 * float(low), 2), round(float(worse) / 4000, 3)]
print("\nNoise of one error on 1,500 rows, how far the lowest of 72 may lie too low (points), share of random lists that got worse when one setting was added:", results["yardstick"])

# 9. gamma written down as a plain number instead of a multiple of the library's scale
def plain(A, d):
    wide = np.arange(-3.5, 1.01, 0.5); A = A.reshape(-1, len(LOG_C), len(LOG_GAMMA))
    return np.array([[np.interp(wide + np.log10(k), LOG_GAMMA, row) for row in a] for a, k in zip(A, d)]).reshape(len(A), -1)
def alone(A, B, group): return np.array([B[i, A[group != group[i]].mean(0).argmin()] for i in range(len(A))])
results["units"] = {}
g, d = np.arange(n), like["facts"][:, 1]
results["units"]["generated"] = interval(alone(plain(L, d), plain(F, d), g) - alone(L, F, g))
d = real["facts"][:, 1]; diff = alone(plain(C, d), plain(real["fresh"].mean(1), d), source) - alone(C, real["fresh"].mean(1), source)
results["units"]["real"] = interval([diff[source == q].mean() for q in sources])
print("Plain gamma minus gamma in the library's units, best single default, points:", results["units"])

(HERE / "results.json").write_text(json.dumps(results, indent=1) + "\n", encoding="utf-8")
