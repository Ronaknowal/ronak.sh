"""Four ways to tell a transformer block the step and the class, and one network without position
codes: the same width, depth, data and seeds, only the block differs. Needs runs/ from
train_runs.py. Writes conditioning.json. Three processes share the scoring."""
import json
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import torch

from dit_core import build, cost_per_step, patchify, unpatchify
from measure import held, labels, network, sched, score, x_test, y_test

names = {"incontext": "in-context", "cross": "cross-attention", "adaln": "adaLN", "adaln_zero": "adaLN-Zero",
         "no_position": "adaLN-Zero, no positions"}
if __name__ == "__main__":
    out = {"rows": {}, "samples": {}}
    STEPS, SEEDS = (500, 1000, 2000), (1, 2, 3)
    jobs = [(name, seed, step) for name in names for step in STEPS for seed in SEEDS]
    with ProcessPoolExecutor(3) as pool:
        results = dict(zip(jobs, pool.map(score, *zip(*jobs))))

    print("block                      million/call  parameters   steps   noise error, 3 seeds        Frechet, 3 seeds (mean of 3 samplings each)   right digit")
    for name, title in names.items():
        size, cost = sum(q.numel() for q in build(name).parameters()), cost_per_step(name) / 384 / 1e6
        out["rows"][name] = {"cost": round(cost, 3), "parameters": size, "steps": {}}
        for step in STEPS:
            rows = [results[name, seed, step] for seed in SEEDS]
            errors, fds = [r["error"] for r in rows], [float(np.mean(r["frechet"])) for r in rows]
            print(f"{title:<26}{cost:13.2f}{size:12,}{step:8d}   {'  '.join(f'{e:.4f}' for e in errors)}      "
                  f"{'  '.join(f'{v:6.2f}' for v in fds)}   mean {np.mean(fds):6.2f}{'':<11}{np.mean([r['right'] for r in rows]):.3f}", flush=True)
            out["rows"][name]["steps"][step] = {"error": [round(e, 4) for e in errors], "frechet": [round(v, 2) for v in fds],
                                                "samplings": [[round(v, 2) for v in r["frechet"]] for r in rows],
                                                "right": [round(float(np.mean(r["right"])), 3) for r in rows]}
            if step == 2000 and name in ("adaln_zero", "no_position"):
                first = [int(np.where(labels[held] == d)[0][0]) for d in range(10)]
                out["samples"][f"{name}:{step}"] = np.round(rows[0]["images"][first], 2).tolist()
    widest = max(max(s) - min(s) for r in out["rows"].values() for v in r["steps"].values() for s in v["samplings"])
    print(f"\nlargest gap between two samplings of one trained network: {widest:.2f}")
    # shuffle the 16 patches of 271 noisy test images: does the noise prediction shuffle with them?
    order = torch.randperm(16, generator=torch.Generator().manual_seed(0))
    shuffle = lambda x: unpatchify(patchify(x, 2)[:, order], 2, 1)
    t = torch.full((len(x_test),), 300)
    noisy = sched.q_sample(x_test, t, torch.randn(x_test.shape, generator=torch.Generator().manual_seed(0)))
    for name in ("adaln_zero", "no_position"):
        net = network(name, 1, 2000)
        with torch.no_grad():
            gap = (net(shuffle(noisy), t, y_test) - shuffle(net(noisy, t, y_test))).abs()
        print(f"{names[name]:<26} prediction for shuffled patches against the shuffled prediction: largest difference {gap.max():.1e}")
    with open("conditioning.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print("saved conditioning.json")
