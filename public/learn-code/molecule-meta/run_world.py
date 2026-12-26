"""Score every arm on one world. One call, one thread, full digits saved.

    python run_world.py 4601 --mode main --K 16 --shares 0,0.5 --forest --net parts,fp --out results

For every arm and every support: the setting is chosen on the 30 choosing waters
(mean score over all 24 exam flies), then the 30 exam waters are scored once with it.
Score = average precision of the working flies minus the share of working flies.
"""
import argparse, json, os, sys, time
import numpy as np
from flies import World, split, average_precision, shuffled_expectation
from arms import Book

ap = argparse.ArgumentParser()
ap.add_argument("seed", type=int)
ap.add_argument("--mode", default="main")
ap.add_argument("--K", type=int, default=16)
ap.add_argument("--shares", default="0,0.5")
ap.add_argument("--npast", type=int, default=100)
ap.add_argument("--arms", default="all")
ap.add_argument("--forest", default="")           # "", "1" (the fixed setting) or "grid" (tuning worlds only)
ap.add_argument("--net", default="")              # "", "parts", "parts,fp"
ap.add_argument("--steps", type=int, default=1000)
ap.add_argument("--decay", type=float, default=1e-4)
ap.add_argument("--start", type=int, default=0)
ap.add_argument("--out", default="results")
ap.add_argument("--tag", default="")
args = ap.parse_args()
sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()

world = World(args.seed, args.mode)
net = dict(inputs=args.net.split(","), steps=args.steps, decay=args.decay, start=args.start) if args.net else None
book = Book(world, args.npast, net=net, forest=("grid" if args.forest == "grid" else bool(args.forest)))
ARMS = book.arms(args.arms)
shares = [float(x) for x in args.shares.split(",")]
t_book = time.process_time() - t0


def score_rows(pred, t, q):
    works = t["works"][q]; row = []
    for part in (slice(0, 24), slice(0, 12), slice(12, 24)):        # all 24, known bodies, fresh bodies
        a = works[part]
        row.append(np.nan if (a.all() or not a.any()) else average_precision(pred[part], a) - a.mean())
    err = np.abs(pred - t["p"][q]); cl = t["cliff"][q]
    return row + [err[cl].sum(), cl.sum(), err[~cl].sum(), (~cl).sum()]


res, cpu_arm, floors = {}, {}, []
for role_id, (role, waters) in enumerate((("choose", world.choose), ("exam", world.exam))):
    for wi, t in enumerate(waters):
        for share in shares:
            s, q = split(t, args.K, share, args.seed, role_id, wi)
            gs, gq = t["idx"][s], t["idx"][q]
            ys, ya = t["p"][s], t["works"][s]
            for name, (fn, _) in list(ARMS.items()) + [("limit", (lambda *a: [t["truth"][q]], [None]))]:
                c0 = time.process_time()
                preds = fn(gs, gq, ys, ya)
                cpu_arm[name] = cpu_arm.get(name, 0.0) + time.process_time() - c0
                for si, pr in enumerate(preds):
                    res.setdefault((role, name, share), {}).setdefault(si, []).append(score_rows(pr, t, q))
        if role == "exam":
            w = t["works"][q]
            floors.append([shuffled_expectation(24, int(w.sum())), shuffled_expectation(12, int(w[:12].sum())),
                           shuffled_expectation(12, int(w[12:].sum())), int(w.sum()), int(w[:12].sum()), int(w[12:].sum())])

out = dict(seed=args.seed, mode=args.mode, K=args.K, npast=len(book.past), shares=shares, net=net, forest=args.forest,
           floors=floors, share_cliff=float(np.mean([t["cliff"].mean() for t in world.exam])), arms={})
for name in list(ARMS) + ["limit"]:
    settings = ARMS[name][1] if name in ARMS else [None]
    d = {}
    for share in shares:
        along = {si: float(np.nanmean(np.array(v)[:, 0])) for si, v in res[("choose", name, share)].items()}
        best = max(along, key=along.get)
        v = np.array(res[("exam", name, share)][best])
        d[str(share)] = dict(best=int(best), setting=str(settings[best] if best < len(settings) else None), n_settings=len(along),
                             along=[along[i] for i in sorted(along)],
                             s24=[None if np.isnan(x) else float(x) for x in v[:, 0]],
                             known=[None if np.isnan(x) else float(x) for x in v[:, 1]],
                             fresh=[None if np.isnan(x) else float(x) for x in v[:, 2]],
                             cliff_miss=float(v[:, 3].sum() / max(v[:, 4].sum(), 1)), other_miss=float(v[:, 5].sum() / v[:, 6].sum()),
                             n_cliff=int(v[:, 4].sum()))
    out["arms"][name] = d
    print(f"{name:40s} " + "  ".join(
        f"share {sh}: {np.nanmean(np.array(d[str(sh)]['s24'], dtype=float)):+.3f} (known {np.nanmean(np.array(d[str(sh)]['known'], dtype=float)):+.3f} fresh {np.nanmean(np.array(d[str(sh)]['fresh'], dtype=float)):+.3f}) "
        f"cliff/other {d[str(sh)]['cliff_miss']:.2f}/{d[str(sh)]['other_miss']:.2f} set {d[str(sh)]['best']}/{d[str(sh)]['n_settings']}" for sh in shares))
fl = np.array(floors)
print(f"expected score of a shuffled list: 24 flies {np.nanmean(fl[:, 0]):+.3f}, known half {np.nanmean(fl[:, 1]):+.3f}, fresh half {np.nanmean(fl[:, 2]):+.3f}")
cpu = time.process_time() - t0
out["cpu_seconds"] = cpu; out["cpu_by_arm"] = cpu_arm; out["cpu_book"] = t_book
os.makedirs(args.out, exist_ok=True)
tag = args.tag or f"{args.mode}_{args.seed}_K{args.K}_n{len(book.past)}"
json.dump(out, open(os.path.join(args.out, tag + ".json"), "w"))
print(f"world {args.seed} {args.mode} K={args.K} past waters {len(book.past)}: processor seconds {cpu:.1f} (book {t_book:.1f}; "
      + ", ".join(f"{k} {v:.1f}" for k, v in sorted(cpu_arm.items(), key=lambda kv: -kv[1])[:5]) + ")")
