"""Score saved features with the shared ruler, then delete them. score.py folder part parts out.jsonl [socks|digits]"""

import sys, os, glob, json, zlib, numpy as np, ssl_eval as E

folder, part, parts, out, name = (
    sys.argv[1],
    int(sys.argv[2]),
    int(sys.argv[3]),
    sys.argv[4],
    (sys.argv[5:] or ["socks"])[0],
)
files = [p for p in sorted(glob.glob(folder + "/*.npz")) if zlib.crc32(os.path.basename(p).encode()) % parts == part]
cache = {}  # the share of one of several processes


def truth(s):
    if s not in cache:
        d = np.load(f"data/{name}{s}.npz")
        n = 5 if name == "socks" else 1
        cache[s] = {k: d[k] for k in ("ylab", "yval", "ytest", "lval", "ltest")}
        for c in ((5,) if name == "socks" else (1, 5)):
            cache[s][c] = E.few_label_draws(d["ylab"][:, 0], np.arange(len(d["ylab"])), c, 5, s)
    return cache[s]


def r2(A, t, B, u):
    A, B = E.standardise(A, B)
    w = np.linalg.solve(A.T @ A + 0.01 * len(A) * np.eye(A.shape[1]), A.T @ (t - t.mean()))
    return float(1 - ((B @ w + t.mean() - u) ** 2).mean() / u.var())


fast = "fast" in sys.argv
for p in files:
    d = np.load(p)
    o = dict(json.loads(str(d["meta"])), file=os.path.basename(p))
    T = truth(o["seed"])
    n = len(T["ylab"])
    wide = d["lab"].shape[2] > 100
    for layer, z in (("h", ""), ("z", "z")):
        if layer == "z" and (fast or o["kind"] == "sup" or (o["at"] != o["steps"])):
            continue
        A, Va, Te = d[z + "lab"].astype(float), d[z + "val"], d[z + "test"]
        V = A.shape[1]

        def score(rows, col):
            return float(
                np.mean(
                    E.linear_probe(
                        A[rows].reshape(-1, A.shape[2]), np.repeat(T["ylab"][rows, col], V), Te, Va, T["yval"][:, col]
                    )
                    == T["ytest"][:, col]
                )
            )

        for c in (5,) if name == "socks" else (1, 5):
            o[f"{layer}{c}"] = float(np.mean([score(r, 0) for r in T[c]]))
        full = np.arange(n)
        o[layer + "all"] = score(full, 0)
        if name == "socks":
            if layer == "h":
                o["colour"], o["pattern"] = score(full, 1), score(full, 2)
            o[layer + "light"] = r2(Va, T["lval"], Te, T["ltest"])
            if layer == "z":
                o["rawlight"] = r2(
                    d["rawval"], T["lval"], d["rawtest"], T["ltest"]
                )  # z before it is scaled to length 1
        o[layer + "blank"] = int(E.blank_columns(A.reshape(-1, A.shape[2])).sum())
        o[layer + "spread"], o[layer + "rank"] = E.spread_and_rank(Te)
    if o["kind"] not in ("sup", "pixels"):
        a, b = d["ztest"], d["ztest2"]
        G = 2 - 2 * a @ a.T
        o["agree"] = float(((a - b) ** 2).sum(1).mean())
        o["even"] = float(np.log(np.exp(-2 * G[~np.eye(len(a), dtype=bool)]).mean()))
    if "own" in d:
        o["own"], o["ownval"] = float(np.mean(d["own"] == T["ytest"][:, 0])), float(
            np.mean(d["ownval"] == T["yval"][:, 0])
        )
    L = d["loss"]
    o["loss"] = float(np.mean(L[-100:])) if len(L) else None
    o["curve"] = [round(float(np.mean(q)), 4) for q in np.array_split(L, 60)] if len(L) >= 60 else []
    o["ages"] = json.loads(str(d["ages"])) if "ages" in d else []
    with open(out, "a") as fh:
        fh.write(json.dumps(o) + "\n")
    d.close()
    os.remove(p)
