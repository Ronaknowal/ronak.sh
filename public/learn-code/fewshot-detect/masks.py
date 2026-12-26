"""Masks from five examples (section 9 of the lesson): a prototype under a mask, 'where' and 'which' scored apart.
python masks.py SEED  ->  results/masks_SEED.json

Every pixel is described by the 64 hidden numbers of the detector for the 10 x 10 window centred on it.
Prototype of a kind = mean of those numbers over the pixels under the five example masks (masked average pooling);
one more prototype for background. A pixel takes the nearest prototype."""
import sys, time, json, numpy as np
import moths as M, detector as Dt
NC = M.NC
yy, xx = np.mgrid[0:M.IMG, 0:M.IMG]
PIX = np.stack([xx.ravel() + 0.5 - 5, yy.ravel() + 0.5 - 5, xx.ravel() + 0.5 + 5, yy.ravel() + 0.5 + 5], 1)
def pixel_numbers(img, net): return Dt.hidden(net, M.feats(M.crops(img, PIX)))
def truth_map(sh, only_named=False):
    """-1 = not a moth, otherwise the kind (unnamed moths on example sheets: -2)."""
    t = -np.ones((M.IMG, M.IMG), int)
    for m, c, nm in zip(sh.masks, sh.kinds, sh.named): t[m] = c if (nm or not only_named) else -2
    return t.ravel()
def d2(A, B): return (A ** 2).sum(1)[:, None] - 2 * A @ B.T + (B ** 2).sum(1)[None]

def run(seed, n_exam=40, draws=(0,), log=print, world=None, nets=None):
    """world, nets: a world and its two trained detectors, if the caller has them already."""
    w = world or M.make_world(seed, 500, n_exam); new = [int(c) for c in w["new"]]; rows = []
    w = dict(w, exam=w["exam"][:n_exam])
    rng0 = np.random.default_rng(seed + 5); untrained = Dt.init_net(rng0, 102, (128, 64), 13)
    truth = [truth_map(sh) for sh in w["exam"]]; dark = [sh.img.ravel() for sh in w["exam"]]
    for past in ("clean", "overlap", "untrained"):
        net = untrained if past == "untrained" else (nets[past] if nets else Dt.base_detector(w, past, seed + 7)[0])
        Q = [pixel_numbers(sh.img, net) for sh in w["exam"]]
        for draw in draws:
            ex = M.five_examples(w, draw); rng = np.random.default_rng(seed * 31 + draw)
            X, y, B, Bd, Md = [], [], [], [], []
            for sh in ex:
                P = pixel_numbers(sh.img, net); t = truth_map(sh, only_named=True)
                X.append(P[t >= 0]); y.append(t[t >= 0]); bg = np.nonzero(t == -1)[0]; B.append(P[rng.choice(bg, 60, replace=False)])
                Bd.append(sh.img.ravel()[t == -1]); Md.append(sh.img.ravel()[t != -1])
            X = np.vstack(X); y = np.concatenate(y); B = np.vstack(B); Bd = np.concatenate(Bd); Md = np.concatenate(Md)
            protos = np.vstack([X[y == c].mean(0) for c in range(NC)] + [B.mean(0)])                 # 16 kinds + background
            sub = np.concatenate([rng.choice(np.nonzero(y == c)[0], min(150, (y == c).sum()), replace=False) for c in range(NC)])
            Xn = np.vstack([X[sub], B[rng.choice(len(B), 1500, replace=False)]]); yn = np.r_[y[sub], -np.ones(1500, int)]
            cuts = np.linspace(0.15, 0.6, 46)                                                         # brightness cut chosen on the example sheets
            ious = [(Md > c).sum() / ((Md > c).sum() + (Md <= c).sum() + (Bd > c).sum()) for c in cuts]; cut = float(cuts[int(np.argmax(ious))])
            arms = {"prototype under the mask": lambda q, dk: np.where(d2(q, protos).argmin(1) == NC, -1, d2(q, protos[:NC]).argmin(1)),
                    "nearest example pixel": lambda q, dk: yn[d2(q, Xn).argmin(1)],
                    "brightness cut, then nearest kind prototype": lambda q, dk: np.where(dk > cut, d2(q, protos[:NC]).argmin(1), -1)}
            for name, f in arms.items():
                sh_in = jo = right = named = 0; ik = {c: [0, 0] for c in new}
                for q, dk, t in zip(Q, dark, truth):
                    p = f(q, dk); pm = p >= 0; tm = t >= 0
                    sh_in += int((pm & tm).sum()); jo += int((pm | tm).sum())
                    isn = np.isin(t, new) & pm; named += int(isn.sum()); right += int((p[isn] == t[isn]).sum())
                    for c in new: ik[c][0] += int(((p == c) & (t == c)).sum()); ik[c][1] += int(((p == c) | (t == c)).sum())
                rows.append(dict(world=seed, past=past, draw=draw, arm=name, where_iou=sh_in / jo, which=right / max(named, 1),
                                 mean_iou_new=float(np.mean([ik[c][0] / max(ik[c][1], 1) for c in new])), cut=cut, n_sheets=n_exam))
                log("%-9s draw %d %-46s where (mask IoU, moth or not) %.3f | which (right kind among found new-kind pixels) %.3f | mean IoU over new kinds %.3f" % (past, draw, name, rows[-1]["where_iou"], rows[-1]["which"], rows[-1]["mean_iou_new"]))
    return rows

if __name__ == "__main__":
    seed = int(sys.argv[1]); t0 = time.process_time(); rows = run(seed, draws=tuple(int(a) for a in sys.argv[2:]) or (0,))
    json.dump(dict(rows=rows, process_seconds=time.process_time() - t0), open("results/masks_%d.json" % seed, "w"))
    print("process time", round(time.process_time() - t0, 1))
