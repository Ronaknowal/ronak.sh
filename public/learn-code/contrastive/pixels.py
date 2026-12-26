import sys, os, json, numpy as np

name, folder = sys.argv[1:3]
os.makedirs(folder, exist_ok=True)
for s in map(int, sys.argv[3:]):
    d = np.load(f"data/{name}{s}.npz")
    L = d["lab"].astype(np.float32)
    m = json.dumps(dict(seed=s, kind="pixels", at=0, steps=0))
    np.savez(
        f"{folder}/px{s}.npz",
        lab=L,
        val=d["val"],
        test=d["test"],
        zlab=L[:, :, :2],
        zval=d["val"][:, :2],
        ztest=d["test"][:, :2],
        ztest2=d["test"][:, :2],
        loss=[],
        meta=m,
    )
