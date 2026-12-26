"""Trains one arm for several seeds at once and adds one line to a file in runs/.

python train.py bleed tables --size 8 --step 0.04 --steps 1500 --seeds 0-9 --to final"""
import argparse, json, os, time
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
from shop import Exam, Shop, draw_colours, draw_papers, generator
from nets import HANDED, Adam, Net, widest


def build(arm, size, seeds, budget=3000, start="base", width=None, hidden=2, degree=0):
    """size: hidden layers for joined, products and curves; width of the writer for the others, with hidden layers in `hidden`"""
    k = dict(hidden=size, degree=degree) if arm in HANDED else dict(start=start, hidden=hidden)
    writer = 0 if arm in HANDED else size
    return Net(arm, width or widest(arm, writer, budget, **k), writer, seeds, **k)


def train(world, arm, size, step, steps, seeds, past=None, decay=0.0, look=0, papers=32, colours=16, **k):
    """past: number of past papers, drawn once (None: fresh papers at every step).
    look: every so many steps, score on 100 other papers and keep the exam score at the best such moment."""
    clock = time.process_time()
    shop, net = Shop(world, seeds), build(arm, size, seeds, **k)
    gp, gc = ([generator(s, w) for s in seeds] for w in ("papers", "colours"))
    pool = draw_papers([generator(s, "pool") for s in seeds], past) if past else None
    adam, exam = Adam(net.p, step, steps, decay), Exam(shop)
    stop = Exam(shop, "stop", 100, 32) if look else None
    best, kept, when = np.full(len(seeds), np.inf), np.zeros(len(seeds)), np.zeros(len(seeds), int)
    for t in range(1, steps + 1):
        if past:
            s = np.stack([q[g.integers(past, size=papers)] for q, g in zip(pool, gp)])
        else:
            s = draw_papers(gp, papers)
        x = draw_colours(gc, papers, colours)
        off = net.forward(s, x) - shop.ink(s, x)
        g, _ = net.backward(2 * off / (papers * colours * 3))
        adam.move(g)
        if look and t % look == 0:
            now, score = stop.score(net.forward), exam.score(net.forward)
            better = now < best
            best, kept, when = np.where(better, now, best), np.where(better, score, kept), np.where(better, t, when)
    row = dict(world=world, arm=arm, size=size, weights=net.count(), step=step, steps=steps, seeds=list(seeds),
               past=past, decay=decay, **{**k, "width": net.width}, error=[round(float(v), 6) for v in exam.score(net.forward)])
    if look:
        row.update(stopped=[round(float(v), 6) for v in kept], other=[round(float(v), 6) for v in best], when=when.tolist())
    row["seconds"] = round(time.process_time() - clock, 2)
    return row, net


def seeds_of(text):
    a, _, b = text.partition("-")
    return list(range(int(a), int(b or a) + 1))


def save(name, row):
    os.makedirs("runs", exist_ok=True)
    with open(f"runs/{name}.jsonl", "a") as f:
        f.write(json.dumps(row) + "\n")


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("world", choices=["bleed", "odd"]), a.add_argument("arm")
    a.add_argument("--size", type=int, default=8), a.add_argument("--step", type=float, default=0.015)
    a.add_argument("--steps", type=int, default=1500), a.add_argument("--seeds", default="0-2")
    a.add_argument("--past", type=int), a.add_argument("--decay", type=float, default=0.0), a.add_argument("--look", type=int, default=0)
    a.add_argument("--hidden", type=int, default=2), a.add_argument("--degree", type=int, default=0)
    a.add_argument("--to", default="")
    q = a.parse_args()
    row, _ = train(q.world, q.arm, q.size, q.step, q.steps, seeds_of(q.seeds), q.past, q.decay, q.look, **({"degree": q.degree} if q.degree else {}), **({"hidden": q.hidden} if q.hidden != 2 else {}))
    print(json.dumps(row))
    if q.to:
        save(q.to, row)
