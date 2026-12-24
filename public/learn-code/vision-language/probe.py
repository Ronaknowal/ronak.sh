"""Linear probes on the same CLIP numbers as the bridges: one classifier per wording, L2 penalty chosen on validation."""

import json, os, numpy as np, torch, scenes as S

dev = "cuda" if torch.cuda.is_available() else "cpu"
sp = S.splits()
Qv, Qt = S.questions(sp["val"], 22), S.questions(sp["test"], 23)


def feats(which):
    if which == "pooled":
        A = [np.load(f"f_{n}_pooled.npy").astype("float32") for n in ("train", "val", "test")]
        m, s = A[0].mean(0), A[0].std(0)
        A = [torch.tensor((a - m) / s) for a in A]
    else:
        P = [np.load(f"f_{n}_patch.npy", mmap_mode="r") for n in ("train", "val", "test")]
        m = np.mean([P[0][i : i + 500].astype("float64").mean((0, 1)) for i in range(0, 8000, 500)], 0)
        q = np.mean([(P[0][i : i + 500].astype("float64") ** 2).mean((0, 1)) for i in range(0, 8000, 500)], 0)
        s = np.sqrt(q - m**2)
        z = lambda a: ((a.astype("float32") - m.astype("float32")) / s.astype("float32"))
        if which == "averaged":
            A = [torch.tensor(np.concatenate([z(p[i : i + 500]).mean(1) for i in range(0, len(p), 500)])) for p in P]
        else:  # rotate the 37,632 numbers onto the training scenes' own directions; an L2 probe loses nothing
            K = [torch.zeros(len(p), 8000, dtype=torch.float64) for p in P]
            for j in range(49):
                t = torch.tensor(z(P[0][:, j])).to(dev)
                for k, p in enumerate(P):
                    K[k] += (torch.tensor(z(p[:, j])).to(dev) @ t.T).double().cpu()
            w, U = torch.linalg.eigh(K[0].to(dev))
            keep = w > w.max() * 1e-6
            B = U[:, keep] / w[keep].sqrt()
            A = [(k.to(dev) @ B).float().cpu() for k in K]
            print("directions kept", int(keep.sum()))
    d = {"pooled": 512, "averaged": 768, "patches": 37632}[which]
    return [a / d**0.5 for a in A]


def fit(X, y, k, C):
    W = torch.zeros(X.shape[1] + 1, k, device=dev, requires_grad=True)
    opt = torch.optim.LBFGS(
        [W], max_iter=300, history_size=20, line_search_fn="strong_wolfe", tolerance_change=1e-7, tolerance_grad=1e-5
    )

    def f():
        opt.zero_grad()
        l = torch.nn.functional.cross_entropy(X @ W[:-1] + W[-1], y, reduction="sum") + (W[:-1] ** 2).sum() / (2 * C)
        l = l / len(y)
        l.backward()
        return l

    opt.step(f)
    return W.detach()


GRID = [1.0, 10.0, 100.0, 1000.0, 10000.0]
res = {}
save = {}
for which in ("pooled", "averaged", "patches"):
    X = [a.to(dev) for a in feats(which)]
    for kind in ("color", "place", "presence"):
        al = S.ALLOWED[kind]
        models = {}
        score = {C: 0 for C in GRID}
        count = []
        for x in range(4 if kind == "place" else 6):
            a = [S.answer(s, kind, x) for s in sp["train"]]
            i = [j for j, v in enumerate(a) if v]
            y = torch.tensor([al.index(a[j]) for j in i]).to(dev)
            count.append(len(i))
            iv = [j for j in range(1000) if Qv[kind][j] == x]
            yv = torch.tensor([al.index(S.answer(sp["val"][j], kind, x)) for j in iv]).to(dev)
            for C in GRID:
                models[x, C] = fit(X[0][i], y, len(al), C)
                W = models[x, C]
                score[C] += int(((X[1][iv] @ W[:-1] + W[-1]).argmax(1) == yv).sum())
        C = max(GRID, key=lambda c: score[c])
        p = np.zeros(2000, "int32")
        every = np.zeros((2000, 6), "int8")
        for x in range(4 if kind == "place" else 6):
            it = [j for j in range(2000) if Qt[kind][j] == x]
            W = models[x, C]
            every[:, x] = (X[2] @ W[:-1] + W[-1]).argmax(1).cpu().numpy()
            p[it] = every[it, x]
        y = np.array([al.index(S.answer(s, kind, x)) for s, x in zip(sp["test"], Qt[kind])])
        save[f"{which}|{kind}"] = p
        save[f"every|{which}|{kind}"] = every
        res[f"{which}|{kind}"] = {
            "C": C,
            "val": {str(c): score[c] / 1000 for c in GRID},
            "test": float((p == y).mean()),
            "answers per wording": count,
        }
        print(which, kind, res[f"{which}|{kind}"], flush=True)
os.makedirs("answers", exist_ok=True)
np.savez_compressed("answers/probe.npz", **save)
json.dump(res, open("probe.json", "w"), indent=1)
