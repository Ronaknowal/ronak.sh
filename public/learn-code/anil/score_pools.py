"""Scores saved networks.
  python score_pools.py settings|settings2|longer same|own    validation pools: every first step, every stretch -> settings_<region>.json
  python score_pools.py final same|own       test pools, opened once, with the choices of settings.json -> final_<region>.json
A stretch multiplies all steps of a network by one factor at test. Errors above 25 count as 25 (and are counted)."""
import sys, os, json, time
import numpy as np, torch
import train_pools as tp
from pools import GRID, exam
HERE = tp.HERE; F = torch.float32; CAP = 25.
STRETCH = (.05, .1, .2, .5, 1, 2, 5, 10); PULLS = (.001, .003, .01, .03, .1, .3, 1, 3, 10, 30)


def load(name, dev):
    z = np.load(os.path.join(tp.RUNS, name + ".npz")); t = lambda k: [torch.tensor(z[f"{k}{i}"], device=dev) for i in range(6)]
    return json.loads(str(z["cells"])), t("p"), (t("s") if "s0" in z else None), (torch.tensor(z["pull"], device=dev) if "pull" in z else None)


def pick(blocks, i, n): return [b[i * n:(i + 1) * n] for b in blocks]


def tensors(region, split, dev):
    _, x, y, Y = exam(region, split); f = lambda z: torch.tensor(z, dtype=F, device=dev)[None, ..., None]
    return f(x - 5), f(y), f(np.tile(GRID - 5, (len(x), 1))), f(Y)


def error(out, Y): return ((out - Y) ** 2).mean((-1, -2)).nan_to_num(1e9, 1e9, 1e9)
def capped(e): return e.clamp_max(CAP)


def adapt(P, step, ex, J, m=1.): return tp.walk(P, [s * m for s in step], ex[0], ex[1], J)
def solved(P, ex, pull):
    A, B = tp.ones(tp.features(P, ex[0])[1]), tp.ones(tp.features(P, ex[2])[1]); return B @ tp.ridge(A, ex[1], pull)


def similarity(A, B):
    """linear CKA of two tables of features (places by units): 1 means the same pattern up to turning and one scale"""
    A = A - A.mean(-2, keepdim=True); B = B - B.mean(-2, keepdim=True); n = lambda Z: (Z ** 2).sum((-1, -2)).sqrt()
    return n(A.mT @ B) ** 2 / (n(A.mT @ A) * n(B.mT @ B)).clamp_min(1e-12)


freeze = lambda step: [0 * s for s in step[:4]] + step[4:]


def settings(region, dev, what="settings"):
    ex = tensors(region, "validation", dev); cells, P, S, _ = load(f"{what}_{region}_steps", dev); n = 3; out = {"steps": [], "ridge": [], "joint": {}}
    def curve(p, s, J): return [capped(error(tp.forward(adapt(p, s, ex, J, m), ex[2]), ex[3])).mean(1).tolist() for m in STRETCH]
    for i, (arm, first) in enumerate(cells):
        p, s = pick(P, i, n), pick(S, i, n)
        row = dict(arm=arm, first=first, before=capped(error(tp.forward(p, ex[2]), ex[3])).mean(1).tolist(), one=curve(p, s, 1), ten=curve(p, s, 10), solved=[capped(error(solved(p, ex, l), ex[3])).mean(1).tolist() for l in PULLS],
                   steps=[z.mean((1, 2, 3)).tolist() for z in s])
        if arm == "maml": row["frozen"] = curve(p, freeze(s), 1)
        out["steps"].append(row)
    if what != "longer": cells, P, _, pull = load(f"{what}_{region}_ridge", dev)
    for i, first in enumerate(cells if what != "longer" else []): out["ridge"].append(dict(first=first, pull=pick([pull], i, n)[0].flatten().tolist(), err=[capped(error(solved(pick(P, i, n), ex, pick([pull], i, n)[0] * m), ex[3])).mean(1).tolist() for m in STRETCH]))
    out.update(stretch=STRETCH, pulls=PULLS)
    if what != "settings": return out
    _, P, _, _ = load(f"settings_{region}_joint", dev); s = [torch.full((n, 1, 1, 1), .01, device=dev)] * 6
    out["joint"] = dict(one=curve(P, s, 1), ten=curve(P, s, 10)); return out


def final(region, dev):
    C = json.load(open(os.path.join(HERE, "settings.json")))[region]; ex = tensors(region, "test", dev); xq, Y = ex[2], ex[3]; n = 10; out = {}
    def put(d, key, e): d[key] = dict(runs=capped(e).mean(1).tolist(), pools=[round(v, 4) for v in capped(e).mean(0).tolist()], capped=int((e > CAP).sum()))
    cells, P, S, _ = load(f"final_{region}_steps", dev)
    for i, (arm, first) in enumerate(cells):
        p, s, c = pick(P, i, n), pick(S, i, n), C[arm] if first == C[arm]["first"] else C[arm]["common"]; d = out[f"{arm}@{first:g}"] = {}
        put(d, "before", error(tp.forward(p, xq), Y)); put(d, "one", error(tp.forward(adapt(p, s, ex, 1, c["one"]), xq), Y)); put(d, "ten", error(tp.forward(adapt(p, s, ex, 10, c["ten"]), xq), Y)); put(d, "solved", error(solved(p, ex, c["solved"]), Y))
        d["steps"] = [[z.mean((1, 2, 3)).tolist(), (z < 0).float().mean((1, 2, 3)).tolist()] for z in s]
        if first == C[arm]["first"]: moves(d, p, [z * c["one"] for z in s], ex, put)
        if arm == "maml" and "frozen" in c: put(d, "frozen", error(tp.forward(adapt(p, freeze(s), ex, 1, c["frozen"]), xq), Y))
    cells, P, _, pull = load(f"final_{region}_ridge", dev); d = out["ridge"] = {"pull": pull.flatten().tolist()}; put(d, "one", error(solved(P, ex, pull * C["ridge"]["one"]), Y))
    _, P, _, _ = load(f"final_{region}_joint", dev); d = out["joint"] = {}; s = [torch.full((n, 1, 1, 1), .01, device=dev)] * 6; put(d, "before", error(tp.forward(P, xq), Y))
    for k, J in (("one", 1), ("ten", 10)): put(d, k, error(tp.forward(adapt(P, s, ex, J, C["joint"][k]), xq), Y))
    p = tp.start(list(range(n)), 1, dev); moves(out.setdefault("untrained", {}), p, [torch.full((n, 1, 1, 1), .03, device=dev)] * 6, ex, put)
    out["examples"] = examples(region, dev, out); return out


def examples(region, dev, out):
    """four test pools and what the middle run of two arms draws with no move, only the body's, only the head's, and both"""
    C = json.load(open(os.path.join(HERE, "settings.json")))[region]; ex = tensors(region, "test", dev); cells, P, S, _ = load(f"final_{region}_steps", dev); pool, x, y, _ = exam(region, "test")
    order = np.argsort(out[f"maml@{C['maml']['first']:g}"]["one"]["pools"]); who = [int(order[round(q * 599)]) for q in (.25, .5, .75, .9)]
    res = dict(pools=[dict(index=w, numbers=[float(z[w]) for z in pool], x=x[w].round(3).tolist(), y=y[w].round(3).tolist()) for w in who], arms={})
    for arm in ("maml", "block"):
        run = int(np.argsort(out[f"{arm}@{C[arm]['first']:g}"]["one"]["runs"])[4]); i = [a == arm and f == C[arm]["first"] for a, f in cells].index(True); p, s = ([b[i * 10 + run:i * 10 + run + 1] for b in Z] for Z in (P, S))
        q = adapt(p, s, ex, 1, C[arm]["one"]); a = [u.expand_as(v) for u, v in zip(p, q)]; near = similarity(tp.features(a, ex[2])[1], tp.features(q, ex[2])[1])[0]
        res["arms"][arm] = dict(run=run, similarity=[round(float(near[w]), 3) for w in who], curves={k: [np.round(tp.forward(w4, ex[2])[0, w, :, 0].cpu().numpy(), 2).tolist() for w in who] for k, w4 in (("none", a), ("body", q[:4] + a[4:]), ("head", a[:4] + q[4:]), ("both", q))})
    return res


def moves(d, p, s, ex, put):
    """one step; then only the body's move or only the head's is kept, or every pool gets the body move of another pool"""
    xq, Y = ex[2], ex[3]; q = adapt(p, s, ex, 1); a = [u.expand_as(v) for u, v in zip(p, q)]; other = [v.roll(1, dims=1) for v in q]; f = lambda B, H: tp.forward(B[:4] + H[4:], xq)
    put(d, "only body", error(f(q, a), Y)); put(d, "only head", error(f(a, q), Y)); put(d, "swapped body", error(f(other, q), Y)); put(d, "full", error(f(q, q), Y)); put(d, "start", error(f(a, a), Y))
    start, own, swap = (tp.features(w, xq)[1] for w in (a, q, other))
    d["similarity"] = dict(own=similarity(start, own).mean(1).tolist(), swapped=similarity(start, swap).mean(1).tolist())
    d["output"] = dict(changed_by_body=((f(q, a) - f(a, a)) ** 2).mean((1, 2, 3)).tolist(), spread_of_start=f(a, a).var(2).mean((1, 2)).tolist())


if __name__ == "__main__":
    torch.set_grad_enabled(False); torch.set_num_threads(1); dev = "cuda" if torch.cuda.is_available() else "cpu"; what, region = sys.argv[1:3]; t0 = time.time()
    if dev == "cuda": torch.cuda.set_per_process_memory_fraction(.6)
    r = final(region, dev) if what == "final" else settings(region, dev, what); f = os.path.join(HERE, f"{what}_{region}.json"); json.dump(r, open(f + ".tmp", "w")); os.replace(f + ".tmp", f)
    open(os.path.join(tp.RUNS, "minutes.log"), "a").write(f"score {what} {region} total {time.time() - t0:.1f}\n"); print("written", os.path.basename(f), f"{time.time() - t0:.0f} s", flush=True)
