"""Part B: the whole network learns during the season, at home and abroad. Beside it: sums on a fixed way of seeing.

    python part_b.py tune 4190 home      every setting of every list -> runs/b_tune_4190_home.json
    python part_b.py tune 4190 abroad 10 the same with 10 seasons instead of 20
    python part_b.py final 4101          the settings in settings.json, both regions -> runs/b_final_4101.json

Every network arm starts from the ordinary network of its world (trained to name the 100 past honeys).
"""
import json
from whole import *
import part_a

HERE = os.path.dirname(os.path.abspath(__file__))
B = 20                                                   # seasons in each region and world
ARMS = {   # name: (arguments of stream, numbers of rounds, step sizes)
    "plain": (dict(arm="plain"), [1, 3, 15], [.0003, .001, .003, .01, .03, .1]),
    "random10": (dict(arm="random", mem=10), [15, 40], [.01, .03, .1, .3]),
    "even10": (dict(arm="even", mem=10), [15, 40], [.01, .03, .1, .3]),
    "even22": (dict(arm="even", mem=22), [15, 40], [.01, .03, .1, .3]),
    "head10": (dict(arm="even", mem=10, lo=4), [15, 40], [.01, .03, .1, .3, 1]),
    "pull": (dict(arm="single", mem=10, pull=.3), [5, 15], [.003, .01, .03, .1, .3]),
    "single": (dict(arm="single", mem=10), [5, 15], [.001, .003, .01, .03, .1]),
}
ALL = [.03, .1, .3]                                      # step sizes of "all at once"
SUMS = {"raw": ["averages", "spread", "two", "jar"], "pre": ["averages", "spread", "two", "jar"]}
PLACE = {"home": ("val", "test"), "abroad": ("valfar", "testfar")}


def tile(a, A): return np.tile(a, (A,) + (1,) * (a.ndim - 1))


def sums_data(w, f, x, mask, xq, yq):
    fm = part_a.forms(f, w.past); d = {k: (g(x).astype(np.float32), g(xq).astype(np.float32)) for k, g in fm.items()}
    d.update(mask=mask, yq=yq, past={k: past_table(g(w.past)) for k, g in fm.items()}); return d


if __name__ == "__main__":
    mode, seed = sys.argv[1], int(sys.argv[2]); w = World(seed); t0 = time.process_time()
    nets = dict(np.load(os.path.join(HERE, "runs", f"nets_{seed}_1200.npz"))); p = [nets[f"pre_{i}"] for i in range(4)]
    see_as = {"raw": lambda x: x, "pre": seeing(p)}
    regions = [sys.argv[3]] if mode == "tune" else ["home", "abroad"]
    if len(sys.argv) > 4: B = int(sys.argv[4])               # fewer seasons for a tuning run (cost)
    chosen = None if mode == "tune" else json.load(open(os.path.join(HERE, "settings.json")))["b"]
    out = {}
    for region in regions:
        honeys = getattr(w, PLACE[region][mode == "final"]); o = out.setdefault(region, {})
        x, mask, xq, yq = seasons(honeys, B, "equal", np.random.default_rng(100 * seed + 50 + (region == "abroad")))
        for name, (kw, rounds, sizes) in ARMS.items():
            if mode == "tune":
                A = len(sizes); al = np.repeat(sizes, B); o[name] = []
                for n in rounds:
                    t1 = time.process_time(); q, m = start(p, w.past, A * B)
                    with np.errstate(all="ignore"): T = stream(q=q, m=m, x=tile(x, A), xq=tile(xq, A), yq=tile(yq, A), alpha=al, r=np.random.default_rng(seed), rounds=n, **kw)
                    for a, v in zip(sizes, np.stack(december(T), 1).reshape(A, B, 3).mean(1)): o[name].append([n, a] + np.round(np.nan_to_num(v), 5).tolist())
                    print(region, name, n, round(time.process_time() - t1, 1), "s", flush=True)
            else:
                for label, (n, a) in chosen[region][name].items():       # "best": best of the list; "r15": best with 15 rounds
                    q, m = start(p, w.past, B); T = stream(q=q, m=m, x=x, xq=xq, yq=yq, alpha=a, r=np.random.default_rng(seed), rounds=n, **kw)
                    o[f"{name} {label}"] = {"setting": [n, a], "table": np.round(T.mean(0), 5).tolist(), "december, right after, change": [np.round(v, 4).tolist() for v in december(T)]}
        sizes = ALL if mode == "tune" else [chosen[region]["all"]]; A = len(sizes); q, m = start(p, w.past, A * B)
        with np.errstate(all="ignore"): v = all_at_once(q, m, tile(x, A), tile(xq, A), tile(yq, A), np.repeat(sizes, B), np.random.default_rng(seed)).reshape(A, B)
        o["all"] = [[a, round(float(u), 5)] for a, u in zip(sizes, v.mean(1))] if mode == "tune" else {"setting": sizes[0], "seasons": np.round(v[0], 4).tolist()}
        for name, learners in SUMS.items():
            d = sums_data(w, see_as[name], x, mask, xq, yq)
            for learner in learners:
                settings = part_a.LISTS[learner]
                if mode == "tune": o[f"{name} {learner}"] = [[s, round(float(u), 5)] for s, u in zip(settings, part_a.evaluate(learner, settings, d, seed).mean(1))]
                else:
                    s = chosen[region][f"{name} {learner}"]; o[f"{name} {learner}"] = {"setting": s, "seasons": np.round(part_a.evaluate(learner, [s], d, seed)[0], 4).tolist()}
                    if learner in ("averages", "spread"):
                        F, Fq = d[s[0]]; kw2 = dict(ridge=s[1], past=d["past"][s[0]], n0=s[2]) if learner == "spread" else {}
                        T = sum_table(learner, F, mask, Fq, yq, **kw2)
                        o[f"{name} {learner}"].update({"table": np.round(T.mean(0), 5).tolist(), "december, right after, change": [np.round(u, 4).tolist() for u in december(T)]})
    out["seconds"] = round(time.process_time() - t0, 1)
    json.dump(out, open(os.path.join(HERE, "runs", f"b_{mode}_{seed}" + (f"_{regions[0]}" if mode == "tune" else "") + ".json"), "w"), separators=(",", ":"))
    print(mode, seed, regions, out["seconds"], "s")
