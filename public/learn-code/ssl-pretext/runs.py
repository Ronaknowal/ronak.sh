"""Many trainings side by side, one for each seed, on the graphics card if there is one. Used for the tables.

python runs.py <job> <folder>      features and answers are saved in <folder>
Jobs: every name in BOXES, "last digit", "colours", "tune". A folder whose name ends in "tuning" uses the tuning seeds.
"""
import json
import os
import sys
import time

import numpy as np
import torch
import torch.nn.functional as F

import prints
from turns import PRINTS, RATE, STEPS, network

device = "cuda" if torch.cuda.is_available() else "cpu"
if device == "cuda":
    torch.cuda.set_per_process_memory_fraction(0.6)
if os.environ.get("PRINTS_KEPT"):                # drawing takes longer than training: keep drawn prints in this folder
    draw_paper = prints.paper

    def kept(n, seed, thing=True, custom=None):
        name = os.path.join(os.environ["PRINTS_KEPT"], f"{n}-{seed}-{thing}-{custom}.npz")
        if not os.path.exists(name):
            x, kinds, paints = draw_paper(n, seed, thing, custom)
            part = f"{name[:-4]}-{os.getpid()}-part.npz"
            np.savez(part, x=x, kinds=kinds, paints=-1 if paints is None else paints); os.replace(part, name)
        z = np.load(name)
        return z["x"], z["kinds"], None if custom is None else z["paints"]
    prints.paper = kept
FINAL, TUNING = range(1000, 1010), range(200, 203)
LOOKS = (0, 25, 50, 100, 200, 400, 700, 1000)
# name: (what is in the box, repair)
BOXES = {"as scanned": (dict(), "none"), "date covered": (dict(), "cover"), "light levelled": (dict(), "level"),
         "both": (dict(), "both"), "one box": (dict(), "one box"),
         "plain": (dict(light=0, date=False), "none"), "plain, covered": (dict(light=0, date=False), "cover"),
         "light 0.2": (dict(light=.2), "none"), "light 0.1": (dict(light=.1), "none")}


class Nets:
    """R copies of the network of turns.py with their own weights; grouped convolutions keep them apart."""

    def __init__(self, seeds, answers):
        parts = []
        for seed in seeds:
            torch.manual_seed(seed)
            encoder, head = network(answers)
            parts.append([*encoder.parameters(), *head.parameters()])
        self.R = len(parts)
        self.w = [torch.stack([p.detach() for p in same]).to(device).requires_grad_() for same in zip(*parts)]

    def encode(self, x):                        # x: prints x R x 3 x 32 x 32
        h = x.reshape(len(x), 3 * self.R, 32, 32)
        for i in (0, 2, 4):
            h = F.relu(F.conv2d(h, self.w[i].flatten(0, 1), self.w[i + 1].flatten(), 2, 1, groups=self.R))
        return h.reshape(len(x), self.R, 576)

    def answer(self, x):
        h = F.relu(torch.einsum("nrf,rhf->nrh", self.encode(x), self.w[6]) + self.w[7])
        return torch.einsum("nrh,rah->nra", h, self.w[8]) + self.w[9]

    @torch.no_grad()
    def over(self, x, what):                    # x: R x prints x 3 x 32 x 32, as an array
        out = [what(torch.tensor(x[:, i:i + 250], device=device, dtype=torch.float32).transpose(0, 1) * 4 - 2).cpu() for i in range(0, x.shape[1], 250)]
        return torch.cat(out).transpose(0, 1).numpy()


def train(nets, x, answers, seeds, rate, steps, looks=(), look=None):
    """x: R x prints. answers None: the turning exam, every chosen print in all four turns. Otherwise 64 prints a step."""
    optimiser = torch.optim.Adam(nets.w, rate)
    draw = [torch.Generator().manual_seed(int(s)) for s in seeds]
    X, rows = torch.tensor(x, device=device, dtype=torch.float32) * 4 - 2, torch.arange(nets.R, device=device)
    Y = None if answers is None else torch.tensor(answers, device=device)
    k = torch.arange(4, device=device).repeat_interleave(PRINTS)[:, None].expand(-1, nets.R)
    if 0 in looks: look(0)
    for step in range(1, steps + 1):
        size = PRINTS if Y is None else 64
        i = torch.stack([torch.randint(0, x.shape[1], (size,), generator=g) for g in draw], 1).to(device)
        batch = X[rows, i]
        if Y is None:
            batch, target = torch.cat([torch.rot90(batch, t, (3, 4)) for t in range(4)]), k
        else:
            target = Y[rows, i]
        loss = F.cross_entropy(nets.answer(batch).flatten(0, 1), target.reshape(-1)) * nets.R
        optimiser.zero_grad(); loss.backward(); optimiser.step()
        if step in looks: look(step)


def alive(nets, x):                             # hidden units of the head that react to some print, of 64
    def hidden(z): return F.relu(torch.einsum("nrf,rhf->nrh", nets.encode(z), nets.w[6]) + nets.w[7])
    return (nets.over(x, hidden) > 0).any(1).sum(1).tolist()


def per_seed(function, seeds):
    return np.stack([function(s) for s in seeds])


def exam_answers(nets, x):                      # R x prints x 4: the answer to every turn
    return np.stack([nets.over(prints.turn(x, k), nets.answer).argmax(-1) for k in range(4)], -1).astype(np.int8)


def exam_loss(nets, x):
    return np.mean([F.cross_entropy(torch.tensor(nets.over(prints.turn(x, k), nets.answer)).transpose(1, 2), torch.full(x.shape[:2], k), reduction="none").mean(1).numpy() for k in range(4)], 0)


def suspects(n, seed, inside, repair):
    """Prints for the two tests of a cue. votes: thing, light and date are turned on their own.
    alone: only one of them is there, and the whole print is turned."""
    light, date = inside.get("light", prints.LIGHT), inside.get("date", True)
    things, blank = prints.paper(n, seed)[0], prints.paper(n, seed, thing=False)[0]
    field, dates = prints.light_field(light), prints.date_layer(n, seed)[0]
    k = np.random.default_rng([seed, 2]).integers(0, 4, (n, 3))
    f = prints.REPAIRS["level" if repair == "one box" else repair]
    votes = []
    for i in range(n):
        x = prints.put_together(prints.turn(things[i], k[i, 0]), prints.turn(field, k[i, 1]), prints.turn(dates[i], k[i, 2]) if date else None)
        x = f(x)
        votes.append(prints.turn(prints.cover_one(prints.turn(x, -k[i, 2])), k[i, 2]) if repair == "one box" else x)
    g = prints.REPAIRS[repair]
    alone = {"thing": g(prints.put_together(things, 0, None)), "light": g(prints.put_together(blank, field, None)),
             "date": g(prints.put_together(blank, 0, dates))}
    if repair == "one box":                     # here the third suspect is the grey box itself
        alone["thing"], alone["light"] = prints.level(prints.put_together(things, 0, None)), prints.level(prints.put_together(blank, field, None))
    return np.stack(votes), k, alone


def turning(name, folder, seeds, rate=RATE, looks=(0, STEPS)):
    inside, repair = BOXES[name]
    f = prints.REPAIRS[repair]
    get = lambda n, part: per_seed(lambda s: f(prints.make(n, 10 * s + part, **inside)[0]), seeds)
    x, probe, test = get(4000, 0), get(1600, 2), get(1500, 3)
    nets, out = Nets(seeds, 4), {}

    def look(step):
        out[f"h_probe_{step}"], out[f"h_test_{step}"] = nets.over(probe, nets.encode), nets.over(test, nets.encode)
        out[f"exam_{step}"] = exam_answers(nets, test)

    train(nets, x, None, seeds, rate, STEPS, looks, look)
    sets = [suspects(1000, 10 * s + 4, inside, repair) for s in seeds]
    out["votes"], out["votes_k"] = nets.over(np.stack([v for v, _, _ in sets]), nets.answer).argmax(-1).astype(np.int8), np.stack([k for _, k, _ in sets])
    for cue in ("thing", "light", "date"):
        out[f"alone_{cue}"] = exam_answers(nets, np.stack([a[cue] for _, _, a in sets]))
    for i, w in enumerate(nets.w): out[f"w{i}"] = w.detach().cpu().numpy()
    print(name, "units of the head that still react, of 64:", alive(nets, test))
    np.savez(f"{folder}/{name.replace(' ', '-')}.npz", seeds=np.array(seeds), **out)


def dates(folder, seeds, rate=RATE, steps=500):
    """Another exam on the same box: read the last digit of the date."""
    def get(n, part): return per_seed(lambda s: prints.make(n, 10 * s + part)[0], seeds)
    def last(n, part): return per_seed(lambda s: prints.date_layer(n, 10 * s + part)[1], seeds)
    nets = Nets(seeds, 10)
    train(nets, get(4000, 0), last(4000, 0), seeds, rate, steps)
    probe, test = get(1600, 2), get(1500, 3)
    np.savez(f"{folder}/last-digit.npz", seeds=np.array(seeds), h_probe=nets.over(probe, nets.encode), h_test=nets.over(test, nets.encode),
             said=nets.over(test, nets.answer).argmax(-1), true=last(1500, 3))
    print("last digit", alive(nets, test))


def grey_prints(n, seed, custom):
    """Paint the thing, finish the picture, then take the colour away."""
    x, kinds, paints = prints.paper(n, seed, custom=custom)
    return np.repeat(np.clip(x, 0, 1).mean(1, keepdims=True), 3, 1), kinds, paints


def colours(folder, seeds, custom, rate=.001, steps=600):
    def get(n, part): return [np.stack(z) for z in zip(*[grey_prints(n, 10 * s + part, custom) for s in seeds])]
    (x, _, paint), (probe, _, _), (test, _, paint_test) = get(4000, 0), get(1600, 2), get(1500, 3)
    nets = Nets(seeds, 4); start = nets.over(probe, nets.encode), nets.over(test, nets.encode)
    train(nets, x, paint, seeds, rate, steps)
    logits = nets.over(test, nets.answer)
    np.savez(f"{folder}/colour-{custom}.npz", seeds=np.array(seeds), h_probe_0=start[0], h_test_0=start[1], h_probe=nets.over(probe, nets.encode),
             h_test=nets.over(test, nets.encode), logits=logits, true=paint_test)
    print("colour", custom, alive(nets, test))


def tune(folder, rates):
    """Step sizes, on seeds and prints of their own, by the loss of the exam alone."""
    rows = []
    for rate in rates:
        for name in ("as scanned", "date covered", "light levelled", "both", "one box", "plain", "plain, covered", "light 0.2", "light 0.1"):
            inside, repair = BOXES[name]; f = prints.REPAIRS[repair]
            get = lambda n, part: per_seed(lambda s: f(prints.make(n, 10 * s + part, **inside)[0]), TUNING)
            nets = Nets(TUNING, 4); train(nets, get(4000, 0), None, TUNING, rate, STEPS)
            held = get(1000, 1); rows.append(["turning", name, rate, exam_loss(nets, held).tolist(), (exam_answers(nets, held) == np.arange(4)).mean((1, 2)).tolist()]); print(rows[-1], flush=True)
        def x(n, part): return per_seed(lambda s: prints.make(n, 10 * s + part)[0], TUNING)
        def last(n, part): return per_seed(lambda s: prints.date_layer(n, 10 * s + part)[1], TUNING)
        nets = Nets(TUNING, 10); train(nets, x(4000, 0), last(4000, 0), TUNING, rate, 500); lg = nets.over(x(1000, 1), nets.answer)
        rows.append(["last digit", "", rate, [F.cross_entropy(torch.tensor(a), torch.tensor(b)).item() for a, b in zip(lg, last(1000, 1))], (lg.argmax(-1) == last(1000, 1)).mean(1).tolist()]); print(rows[-1], flush=True)
        for custom in (0, .5, .9):
            def grey(n, part): return [np.stack(z) for z in zip(*[grey_prints(n, 10 * s + part, custom) for s in TUNING])]
            (a, _, p), (b, _, q) = grey(4000, 0), grey(1000, 1)
            nets = Nets(TUNING, 4); train(nets, a, p, TUNING, rate, 600); lg = nets.over(b, nets.answer)
            rows.append(["colour", custom, rate, [F.cross_entropy(torch.tensor(u), torch.tensor(v)).item() for u, v in zip(lg, q)], (lg.argmax(-1) == q).mean(1).tolist()]); print(rows[-1], flush=True)
    json.dump(rows, open(f"{folder}/tuning-{rates[0]}.json", "w"))


if __name__ == "__main__":
    job, folder = sys.argv[1:3]
    seeds = TUNING if folder.endswith("tuning") else FINAL
    start = time.time()
    if job == "draw":
        for s in map(int, sys.argv[3:]):
            for part, n in ((0, 4000), (1, 1000), (2, 1600), (3, 1500), (4, 1000)): prints.paper(n, 10 * s + part)
            prints.paper(1000, 10 * s + 4, False)
            for custom in (0, .5, .9):
                for part, n in ((0, 4000), (1, 1000), (2, 1600), (3, 1500)): prints.paper(n, 10 * s + part, True, custom)
    elif job == "tune": tune(folder, [float(r) for r in sys.argv[3:]] or [.0003, .001, .003, .01])
    elif job == "last digit": dates(folder, seeds)
    elif job == "colours": [colours(folder, seeds, c) for c in (0, .5, .9)]
    else: turning(job, folder, seeds, looks=LOOKS if job in ("as scanned", "both") else (0, STEPS))
    print(job, "on", device, f"{time.time() - start:.0f} s", flush=True)
