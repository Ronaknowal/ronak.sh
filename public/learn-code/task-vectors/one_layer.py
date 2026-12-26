"""python -B one_layer.py : one layer of attention WITHOUT softmax, trained on taxi towns, against one gradient step.

Ten layers are trained side by side: network seeds 41 to 45 on plain towns and on traffic towns, 8 receipts,
3,000 steps of Adam (rate 0.01, 256 fresh prompts a step). A layer that is still far from the step goes on to 9,000.
Tokens are (ride, fare); the asked ride has fare slot 0 and looks at receipts only; the fare is minus its fare slot.
PyTorch on one processor thread, about a minute. Needs runs/rivals.json. Writes runs/one_layer.json.
"""
import json, os, sys
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
import torch
import taxi

torch.set_num_threads(1)
sys.stdout.reconfigure(encoding="utf-8")
D, K, SEEDS, BATCH = taxi.D, 8, [41, 42, 43, 44, 45], 256
arms = [(rho, seed) for rho in (0.0, taxi.RHO) for seed in SEEDS]
S = len(arms)

# start: small random numbers, the same for both kinds of town with one seed
KQ = torch.stack([0.1 * torch.randn(D + 1, D + 1, generator=torch.Generator().manual_seed(seed)) for _, seed in arms]).requires_grad_()
V = torch.stack([0.1 * torch.randn(D + 1, D + 1, generator=torch.Generator().manual_seed(seed + 1000)) for _, seed in arms]).requires_grad_()
roots = torch.stack([torch.tensor(np.linalg.cholesky(taxi.spread(rho)), dtype=torch.float32) for rho, _ in arms])


def fares(X, y, xq):
    """X (S, n, K, D), y (S, n, K), xq (S, n, D) -> minus the asked ride's fare slot after the layer."""
    E = torch.cat([X, y[..., None]], -1)
    q = torch.cat([xq, torch.zeros_like(xq[..., :1])], -1)
    score = torch.einsum("snkd,sde,sne->snk", E, KQ, q)
    return -torch.einsum("snk,snk->sn", score, torch.einsum("snkd,sd->snk", E, V[:, D])) / X.shape[2]


def batch(gen):
    r = lambda *shape: torch.randn(*shape, generator=gen)
    w = r(S, BATCH, D); X = torch.einsum("snkd,sed->snke", r(S, BATCH, K, D), roots); xq = torch.einsum("snd,sed->sne", r(S, BATCH, D), roots)
    y = torch.einsum("snkd,snd->snk", X, w) + taxi.SIGMA * r(S, BATCH, K)
    return X, y, xq, (xq * w).sum(-1) + taxi.SIGMA * r(S, BATCH)


def exam():
    """Share missing of each layer on the 20,000 exam prompts of its kind of town, and its fares."""
    out = []
    for i, (rho, _) in enumerate(arms):
        X, y, xq, fare, _ = taxi.draw((30500 if rho else 30000) + K, 20000, K, rho)
        t = lambda a: torch.tensor(a, dtype=torch.float32)[None]
        with torch.no_grad():
            E = torch.cat([t(X), t(y)[..., None]], -1); q = torch.cat([t(xq), torch.zeros(1, len(xq), 1)], -1)
            g = (-torch.einsum("snk,snk->sn", torch.einsum("snkd,de,sne->snk", E, KQ[i], q), torch.einsum("snkd,d->snk", E, V[i, D])) / K)[0].numpy()
        out.append((g, fare, X, y, xq))
    return out


opt = torch.optim.Adam([KQ, V], 0.01); gen = torch.Generator().manual_seed(4145)
rival = json.load(open("runs/rivals.json"))
size_plain, size_traffic, G = rival["settings"]["per_K"]["8"]["size1"], rival["traffic"]["size"], np.array(rival["traffic"]["matrix"])
done = {}
for stage, last in ((1, 3000), (2, 9000)):
    first = 0 if stage == 1 else 3000
    for t in range(first, last):
        X, y, xq, yq = batch(gen)
        loss = ((fares(X, y, xq) - yq) ** 2).mean(1).sum(); opt.zero_grad(); loss.backward()
        if stage == 2:                                   # layers that were close after 3,000 steps stay as they are
            for p in (KQ, V): p.grad[[i for i in range(S) if i in done]] = 0
        opt.step()
    rows = exam(); far = []
    for i, (rho, seed) in enumerate(arms):
        if i in done: continue
        g, fare, X, y, xq = rows[i]
        Sm, v = taxi.moments(X, y)
        step = taxi.steps(X, y, xq, size_traffic if rho else size_plain, 1)
        target = np.einsum("nd,de,ne->n", xq, G, v) if rho else step
        var = float((fare ** 2).mean())
        row = dict(towns="traffic" if rho else "plain", seed=seed, steps=last, layer=taxi.missing(g, fare), one_step=taxi.missing(step, fare),
                   matrix_step=taxi.missing(target, fare) if rho else None, ridge=taxi.missing(taxi.ridge(X, y, xq), fare),
                   distance_to_step=float(((g - step) ** 2).mean() / var), distance_to_matrix_step=float(((g - target) ** 2).mean() / var) if rho else None,
                   # the matrix G in  fare = asked ride . G . (X'y / K)  that the layer has learned: minus V[fare, fare] times the ride-ride part of KQ, turned
                   learned_matrix=(-(V[i, D, D] * KQ[i, :D, :D].T)).detach().numpy().round(4).tolist(),
                   other_weights_largest=float(max(KQ[i, D, :].abs().max(), KQ[i, :D, D].abs().max(), V[i, D, :D].abs().max())))
        gap = row["layer"] - (row["matrix_step"] if rho else row["one_step"])
        if stage == 1 and gap > 0.05: far.append(i); row["on_plateau_at_3000"] = True; done_row = row
        if stage == 2 or gap <= 0.05: done[i] = row
        if stage == 1 and gap > 0.05: done.setdefault("plateau", []).append(row)
    if not far: break
plateau = done.pop("plateau", [])
rows = [done[i] for i in range(S)]
print("One layer without softmax after training, 8 receipts, 20,000 exam prompts: share of the fare difference still missing")
print(f"{'towns':8s} {'seed':>4} {'steps':>6} {'layer':>7} {'one step':>9} {'matrix step':>12} {'ridge':>6} {'distance to step':>17} {'to matrix step':>15}")
for r in rows:
    m = lambda v: "      -" if v is None else f"{v:7.3f}"
    print(f"{r['towns']:8s} {r['seed']:>4} {r['steps']:>6} {r['layer']:7.3f} {r['one_step']:9.3f} {m(r['matrix_step']):>12} {r['ridge']:6.3f} {r['distance_to_step']:17.4f} {m(r['distance_to_matrix_step']):>15}")
print("layers that were more than 0.05 above their step after 3,000 steps and went on to 9,000:", [(r["towns"], r["seed"], round(r["layer"], 3)) for r in plateau] or "none")
print("\nLearned matrix in front of the step (searched size of one step on plain towns: %.2f)" % size_plain)
for r in rows:
    if r["seed"] == 41: print(r["towns"], "seed 41"); print(np.array(r["learned_matrix"]).round(3))
print("best matrix for traffic towns by least squares"); print(G.round(3))
json.dump(dict(rows=rows, plateau_at_3000=plateau), open("runs/one_layer.json", "w", encoding="utf8"), indent=1)
