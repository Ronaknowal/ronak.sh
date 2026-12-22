"""Fine-tune the digit generator towards the learned reward in four ways, and measure at every
checkpoint what the reward model says, what the simulated person says, and what happened to variety.

All methods start from the same generator and the same 4,000 judged pairs. Writes digits-runs.json.
"""
import json
from multiprocessing import Pool

import numpy as np
import torch

import digits_core as d
from align_core import backprop_reward, clone, ddpo_epoch, dpo_loss, path_kl, rollout, rwr_loss

EVAL = 540                                                            # images per checkpoint, as many as held-out digits


def measure(x, xs=None, model=None):
    """Every number the lesson reports for one set of generated images."""
    image = d.to_image(x)
    features, chances = reader.features(image.numpy()), reader.probabilities(image.numpy())
    spread = d.neighbour_scores(real_features, features)
    wins = torch.sigmoid(d.judge(x)[:, None] - base_judged[None]).mean()  # against 540 images of the reference
    row = {"reward": float(reward(x).mean()), "judge": float(d.judge(x).mean()), "preferred": float(wins),
           "ink": float(d.ink(image).mean()), "strange": float(d.strangeness(image).mean()),
           "coverage": spread["coverage"], "precision": spread["precision"], "fd": d.frechet(features, real_features),
           "digits": np.bincount(chances.argmax(1), minlength=10).tolist()}
    said, felt = reward(x), d.judge(x)                                # does the reward model still rank these images as the person does?
    row["agree"] = float(((said[1:] > said[:-1]) == (felt[1:] > felt[:-1])).float().mean())
    row["kl"] = path_kl(model, base, d.steps, xs) if model is not None else 0.0
    return row


def checkpoint(model, step, history):
    xs = rollout(model, base, d.steps, EVAL, 64, torch.Generator().manual_seed(77))
    row = {"step": step, **measure(xs[-1], xs, model)}
    row["images"] = [bytes(im.tolist()).hex() for im in (d.to_image(xs[-1][:8]) * 255).round().int()]
    history.append(row)


def ddpo(price, seed, iterations=100, every=5, n=256):
    model, g, history = clone(base), torch.Generator().manual_seed(seed), []
    opt = torch.optim.Adam(model.parameters(), lr=3e-5)
    for k in range(iterations + 1):
        if k % every == 0:
            checkpoint(model, k, history)
        if k == iterations:
            return history
        xs = rollout(model, base, d.steps, n, 64, g)
        ddpo_epoch(model, clone(model), base, d.steps, xs, reward(xs[-1]), opt, price=price, generator=g)


def descend(loss, seed, updates, every, lr):
    model, g, history = clone(base), torch.Generator().manual_seed(seed), []
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    for k in range(updates + 1):
        if k % every == 0:
            checkpoint(model, k, history)
        if k == updates:
            return history
        opt.zero_grad()
        loss(model, g).backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()


def backprop(K, seed):
    """No price: the slope of the reward through the last K decisions, 64 images per update."""
    return descend(lambda m, g: backprop_reward(m, base, d.steps, 64, 64, reward, K, g), seed, 60, 3, 3e-5)


def weighted(price, seed):
    x = torch.cat([winner, loser])                                    # the 8,000 judged images, scored by the reward model
    w = torch.softmax(reward(x) / price, 0) * len(x)

    def loss(m, g):
        i = torch.randint(0, len(x), (256,), generator=g)
        return rwr_loss(m, d.sched, x[i], w[i], g)
    return descend(loss, seed, 2000, 100, 1e-4)


def preference(strength, seed):
    def loss(m, g):
        i = torch.randint(0, len(winner), (128,), generator=g)
        return dpo_loss(m, base, d.sched, winner[i], loser[i], strength, g)
    return descend(loss, seed, 2000, 100, 3e-5)


RUNS = {"DDPO": (ddpo, (0, 0.3, 1, 3)), "backprop": (backprop, (1, 24)),
        "weighted": (weighted, (0.3, 1)), "DPO": (preference, (3, 10, 30))}


def prepare():
    """Everything the runs share; repeated identically in every worker."""
    global base, reader, winner, loser, reward, real_features, base_judged
    torch.set_num_threads(1)
    base, reader = d.base_model(), d.Reader(d.pixels[d.train_rows], d.labels[d.train_rows])
    winner, loser = d.pairs(base, 4000, 1)
    reward, _ = d.fit_reward(winner, loser)
    real_features = reader.features(d.held)
    base_judged = d.judge(rollout(base, base, d.steps, EVAL, 64, torch.Generator().manual_seed(78))[-1])


def run(job):
    name, setting, seed = job
    return RUNS[name][0](setting, seed)


COLUMNS = ("reward", "judge", "preferred", "coverage", "kl", "most", "agree")
HEADER = f"{'':<22} {'reward':>6} {'person':>7} {'seeds from-to':>14} {'preferred':>9} {'coverage':>8} {'path KL':>8} {'most':>4} {'agree':>5}"


def line(label, rows):
    """One printed row: the average over seeds, and the range of the person's judgment."""
    r = {k: np.mean([max(row["digits"]) if k == "most" else row[k] for row in rows]) for k in COLUMNS}
    low, high = min(row["judge"] for row in rows), max(row["judge"] for row in rows)
    print(f"{label:<22} {r['reward']:6.2f} {r['judge']:7.2f} {f'{low:.2f} to {high:.2f}':>14} {r['preferred']:9.3f} "
          f"{r['coverage']:8.3f} {r['kl']:8.1f} {r['most']:4.0f} {r['agree']:5.2f}", flush=True)


if __name__ == "__main__":
    prepare()
    seeds = (0, 1, 2)
    jobs = [(name, setting, seed) for name, (_, settings) in RUNS.items() for setting in settings for seed in seeds]
    with Pool(4, initializer=prepare) as pool:
        results = dict(zip(jobs, pool.map(run, jobs, chunksize=1)))
    real = measure(torch.tensor(d.held * 2 - 1, dtype=torch.float32))
    print(f"540 images per model; averages over three seeds\n{HEADER}")
    line("held-out real digits", [real])
    line("reference", [results[jobs[0]][0]])
    out = {"real": real, "runs": []}
    for name, (_, settings) in RUNS.items():
        for setting in settings:
            runs = [results[name, setting, seed] for seed in seeds]
            by_update = list(zip(*runs))                              # one tuple of three rows per checkpoint
            best = max(by_update, key=lambda rows: np.mean([r["judge"] for r in rows]))
            print(f"{name}, setting {setting:g}")
            line(f"  best for person @{best[0]['step']}", best)
            line(f"  last @{by_update[-1][0]['step']}", by_update[-1])
            for seed, r in zip(seeds, runs):
                keep = [{k: (round(v, 4) if isinstance(v, float) else v) for k, v in row.items()
                         if k != "images" or seed == 0} for row in r]
                out["runs"].append({"method": name, "setting": setting, "seed": seed, "rows": keep})
    json.dump(out, open("digits-runs.json", "w"), separators=(",", ":"))
