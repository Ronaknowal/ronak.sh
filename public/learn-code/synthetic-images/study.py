"""Do drawn digits help to read real ones? Many small networks are trained side by side, one per setting and draw.

python study.py choose     every setting of every arm, scored on 200 development digits
python study.py result     the chosen settings, 20 new draws, scored on other people's digits
python study.py quick      a short run of one arm, to see that everything works (also without a graphics card)"""
import json
import os
import sys
import time

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

from draw import FIRST, SECOND, many
from real import load, split

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
STEPS, RATES, WIDTHS = (300, 1000, 3000), (.0005, .002, .008), (16, 48)
STRENGTHS, SHARES = (.5, 1, 2), (.1, .25, .5, .75, .95)
BATCH = 64


def drawn(name, settings, n, seed):
    """Drawn pictures are made once and kept."""
    file = f"{FOLDER}/drawn-{name}.npz"
    if not os.path.exists(file):
        x, y = many(n, seed, settings)
        save(file, x=x.astype(np.uint8), y=y)
    kept = np.load(file)
    return torch.tensor(kept["x"], device=DEVICE).float(), torch.tensor(kept["y"], device=DEVICE)


def save(file, **arrays):
    np.savez_compressed(file + ".part.npz", **arrays)
    os.replace(file + ".part.npz", file)


def change(x, u, strength):
    """Move, stretch, lean, bend and re-ink 8 x 8 counts at random. u holds 15 numbers from 0 to 1 per picture."""
    s, r = strength[:, None, None], 2 * u - 1                                        # r runs from -1 to 1
    at = torch.arange(8, device=x.device) - 3.5
    down, across = torch.meshgrid(at, at, indexing="ij")
    wave = lambda c, i: sum(.4 * u[:, i + k, None, None] * torch.sin(3 * (k + 1) * c / 8 + 6.3 * u[:, i + 2 + k, None, None]) for k in (0, 1))
    part = lambda i, most: most * r[:, i, None, None]
    from_x = across + s * (part(0, .1) * across + part(1, .15) * down + part(2, .5) + wave(down, 5))
    from_y = down + s * (part(3, .1) * down + part(4, .5) + wave(across, 9))
    moved = F.grid_sample(x.view(-1, 1, 8, 8), torch.stack([from_x, from_y], -1) / 4, align_corners=False)
    return (moved * (1 + s[:, None] * .25 * r[:, 13, None, None, None])).clamp(0, 16)[:, 0]


def network(width):
    return nn.Sequential(nn.Conv2d(1, width, 3, padding=1), nn.ReLU(), nn.Conv2d(width, 2 * width, 3, padding=1), nn.ReLU(),
                         nn.MaxPool2d(2), nn.Flatten(), nn.Dropout(.3), nn.Linear(32 * width, 10))


def forward(p, x, drop=None):
    """x: [pictures, copies, 8, 8]. Copy k sees only its own column, so all copies learn independently."""
    n, k = x.shape[:2]
    w = p[0].shape[1]
    x = F.relu(F.conv2d(x / 16, p[0].reshape(k * w, 1, 3, 3), p[1].reshape(-1), padding=1, groups=k))
    x = F.relu(F.conv2d(x, p[2].reshape(k * 2 * w, w, 3, 3), p[3].reshape(-1), padding=1, groups=k))
    x = F.max_pool2d(x, 2).reshape(n, k, -1)
    if drop is not None:
        x = x * (torch.rand(x.shape, device=x.device, generator=drop) >= .3) / .7
    return torch.einsum("nki,kci->nkc", x, p[4]) + p[5]


def train(copies, width, real, made, scored, stops):
    """copies: list of settings. Returns the answers of every copy, at every stop, for every scored picture."""
    k = len(copies)
    column = lambda key: torch.tensor([float(c[key]) for c in copies], device=DEVICE)
    rate, strength, n_made = column("rate"), column("strength"), (column("share") * BATCH).round()
    pool_size = torch.tensor([len(c["rows"]) for c in copies], device=DEVICE)
    pool = torch.zeros(k, int(pool_size.max()), dtype=torch.long, device=DEVICE)
    for i, c in enumerate(copies):
        pool[i, :len(c["rows"])] = torch.tensor(c["rows"], device=DEVICE)
    draws = sorted({c["draw"] for c in copies})
    of = torch.tensor([draws.index(c["draw"]) for c in copies], device=DEVICE)
    # each copy uses 4,000 of the 10,000 drawn digits; copies of one draw use the same 4,000
    made_pool = torch.stack([torch.tensor(np.random.default_rng(500 + d).permutation(10000)[:4000], device=DEVICE) for d in draws])[of]
    programs = list(made)
    made_x, made_y = (torch.stack([made[name][j] for name in programs]) for j in (0, 1))
    which = torch.tensor([programs.index(c["program"]) for c in copies], device=DEVICE)

    start = []
    for c in copies:
        torch.manual_seed(1000 + c["draw"])
        start.append([v.detach() for v in network(width).parameters()])
    p = [torch.stack(v).to(DEVICE).requires_grad_() for v in zip(*start)]
    m, v = [torch.zeros_like(q) for q in p], [torch.zeros_like(q) for q in p]
    luck = [torch.Generator(DEVICE).manual_seed(1000 + d) for d in draws]
    drop = torch.Generator(DEVICE).manual_seed(7)
    slot = torch.arange(BATCH, device=DEVICE)[None]
    is_made = slot < n_made[:, None]                                                 # the first places of a batch are drawn digits
    answers = []
    for step in range(1, max(stops) + 1):
        if step % 50 == 1:
            block = torch.stack([torch.rand(50, BATCH, 17, device=DEVICE, generator=g) for g in luck])
        u = block[of, (step - 1) % 50]                                               # [copies, batch, 17]
        i = pool.gather(1, (u[..., 0] * pool_size[:, None]).long())
        j = made_pool.gather(1, (u[..., 1] * 4000).long())
        x = change(real[0][i].view(-1, 64), u[..., 2:].reshape(-1, 15), strength.repeat_interleave(BATCH)).view(k, BATCH, 64)
        x = torch.where(is_made[..., None], made_x[which[:, None], j], x)
        y = torch.where(is_made, made_y[which[:, None], j], real[1][i])
        logits = forward(p, x.transpose(0, 1).reshape(BATCH, k, 8, 8), drop)
        loss = F.cross_entropy(logits.transpose(0, 1).reshape(-1, 10), y.reshape(-1), reduction="sum") / BATCH
        grads = torch.autograd.grad(loss, p)
        with torch.no_grad():                                                        # AdamW, one learning rate per copy
            for q, g, a, b in zip(p, grads, m, v):
                r = rate.view(-1, *[1] * (q.dim() - 1))
                q.mul_(1 - r * .01)
                a.mul_(.9).add_(g, alpha=.1)
                b.mul_(.999).addcmul_(g, g, value=.001)
                q.sub_(r * (a / (1 - .9**step)) / ((b / (1 - .999**step)).sqrt() + 1e-8))
            if step in stops:
                answers.append({name: torch.cat([forward(p, part.view(-1, 1, 8, 8).expand(-1, k, 8, 8)).argmax(-1)
                                                 for part in x.split(250)]).T.byte().cpu().numpy() for name, x in scored.items()})
    return {name: np.stack([a[name] for a in answers], 1) for name in scored}         # [copies, stops, pictures]


def in_groups(copies, name, most, **rest):
    """At most `most` copies at once; finished groups are kept, so a stopped job goes on where it was."""
    out = {}
    for width in WIDTHS:
        mine = [i for i, c in enumerate(copies) if c["width"] == width]
        size = most[width]
        for g in range(0, len(mine), size):
            file, part, began = f"{FOLDER}/{name}-{width}-{g}.npz", mine[g:g + size], time.time()
            if not os.path.exists(file):
                save(file, **train([copies[i] for i in part], width, **rest))
                print(f"  {name}: {len(part)} networks of width {width}, {time.time() - began:.0f} s", flush=True)
            kept = np.load(file)
            for n, i in enumerate(part):
                out[i] = {key: kept[key][n] for key in kept.files}
    return [out[i] for i in range(len(copies))]


def grid(arm, draws, rows, strengths, shares, program="second"):
    return [dict(arm=arm, draw=d, width=w, rate=r, strength=s, share=h, program=program, rows=rows[d])
            for w in WIDTHS for r in RATES for s in strengths for h in shares for d in draws]


def pick(copies, answers, truth):
    """Mean share right over the draws, per setting. Within half a point of the best: fewer steps, narrower, smaller knob."""
    table = {}
    for c, a in zip(copies, answers):
        for t, steps in enumerate(STEPS):
            table.setdefault((steps, c["width"], c["strength"], c["share"], c["rate"]), []).append(float((a["develop"][t] == truth).mean()))
    mean = {key: float(np.mean(v)) for key, v in table.items()}
    best = max(mean.values())
    near = [key for key in mean if mean[key] >= best - .005 - 1e-9]
    chosen = min(near, key=lambda key: (*key[:4], -mean[key]))
    names = ("steps", "width", "strength", "share", "rate")
    return dict(zip(names, chosen)) | {"develop": mean[chosen], "best": best, "near": len(near)}, [[*key, *v] for key, v in table.items()]


def choose(world):
    few, truth = world["few"], world["y_develop"]
    run = lambda name, copies: in_groups(copies, name, MOST, real=world["real"], made=world["made"], scored={"develop": world["develop"]}, stops=STEPS)
    draws, chosen, tables = range(5), {}, {}

    def settle(arm, copies, answers):
        chosen[arm], tables[arm] = pick(copies, answers, truth)
        print(arm, chosen[arm], flush=True)

    plain = {arm: grid(arm, draws, few, s, h) for arm, s, h in (("A", [0], [0]), ("B", STRENGTHS, [0]), ("C", [0], [1]), ("D", [0], SHARES))}
    flat = [c for arm in "ABCD" for c in plain[arm]]
    done = run("choose-abcd", flat)
    of = {arm: [a for c, a in zip(flat, done) if c["arm"] == arm] for arm in "ABCD"}
    for arm in "AC":
        settle(arm, plain[arm], of[arm])
    settle("B", plain["B"], of["B"])
    if chosen["B"]["strength"] in (min(STRENGTHS), max(STRENGTHS)):                  # best at an end: one step further, once
        more = grid("B", draws, few, [.25 if chosen["B"]["strength"] == .5 else 3], [0])
        plain["B"], of["B"] = plain["B"] + more, of["B"] + run("choose-b-more", more)
        settle("B", plain["B"], of["B"])
    settle("D", plain["A"] + plain["D"], of["A"] + of["D"])                          # share 0 is arm A
    s = chosen["B"]["strength"]
    same = [(c, a) for c, a in zip(plain["B"], of["B"]) if c["strength"] == s]       # share 0 is arm B
    copies = grid("E", draws, few, [s], SHARES)
    settle("E", [c for c, _ in same] + copies, [a for _, a in same] + run("choose-e", copies))
    json.dump({"chosen": chosen, "tables": tables}, open(f"{FOLDER}/chosen.json", "w"), indent=1)


def result(world):
    chosen = json.load(open(f"{FOLDER}/chosen.json"))["chosen"]
    few, look, develop = world["few"], world["look_rows"], world["develop_rows"]
    arms = [("A", "A", few, "second"), ("B", "B", few, "second"), ("C", "C", few, "second"), ("D", "D", few, "second"), ("E", "E", few, "second"),
            ("B+look", "B", [np.r_[f, look] for f in few], "second"), ("B+200", "B", [np.r_[f, develop] for f in few], "second"),
            ("C first", "C", few, "first")]
    copies = [dict(arm=name, draw=d, program=program, rows=rows[d], **{key: chosen[like][key] for key in ("width", "rate", "strength", "share", "steps")})
              for name, like, rows, program in arms for d in range(5, 25)]
    scored = {"test": world["test"], "drawn_test": world["drawn_test"], "first_test": world["first_test"]}
    kept = {}
    for steps in STEPS:
        mine = [i for i, c in enumerate(copies) if c["steps"] == steps]
        if mine:
            for i, a in zip(mine, in_groups([copies[i] for i in mine], f"result-{steps}", MOST, real=world["real"], made=world["made"], scored=scored, stops=(steps,))):
                kept[i] = a
    names = [a[0] for a in arms]
    save(f"{FOLDER}/answers.npz", arms=np.array(names), **{key: np.stack([kept[i][key][0] for i in range(len(copies))]).reshape(len(names), 20, -1) for key in scored})
    print("saved", names)


def prepare(with_test):
    x, y = load("tra")
    look, develop, few, _ = split(y)
    tensor = lambda a: torch.tensor(a, device=DEVICE).float()
    world = dict(real=(tensor(x), torch.tensor(y, device=DEVICE)), few=few, look_rows=look, develop_rows=develop, develop=tensor(x[develop]), y_develop=y[develop])
    world["made"] = {"second": drawn("second", SECOND, 10000, 11)}
    if with_test:
        world["made"]["first"] = drawn("first", FIRST, 10000, 12)
        world["test"] = tensor(load("tes")[0])
        world["drawn_test"], world["first_test"] = drawn("second-test", SECOND, 1000, 21)[0], drawn("first-test", FIRST, 1000, 22)[0]
    return world


FOLDER = os.environ.get("RUNS", "runs")
MOST = {16: 120, 48: 60}

if __name__ == "__main__":
    os.makedirs(FOLDER, exist_ok=True)
    if DEVICE == "cuda":
        torch.cuda.set_per_process_memory_fraction(.35)
    job, began = sys.argv[1], time.time()
    if job == "quick":
        world = prepare(False)
        copies = [dict(arm=a, draw=d, width=16, rate=.002, strength=s, share=h, program="second", rows=world["few"][d])
                  for a, s, h in (("B", 1, 0), ("E", 1, .5)) for d in range(3)]
        answers = train(copies, 16, world["real"], world["made"], {"develop": world["develop"]}, (300,))["develop"][:, 0]
        for arm in "BE":
            print(arm, [round(float((a == world["y_develop"]).mean()), 3) for c, a in zip(copies, answers) if c["arm"] == arm])
    else:
        {"choose": choose, "result": result}[job](prepare(job == "result"))
    print(f"{job}: {time.time() - began:.0f} s on {DEVICE}")
