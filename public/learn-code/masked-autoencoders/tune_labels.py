"""Read it or tune it: the same few labels, once with a frozen encoder and once changing every weight.

Starts: an untrained network and saved encoders. Labels: the FIRST of the few-label draws of score.py, for reading
and for tuning alike. Every start gets the same three learning rates and two lengths; 1,000 validation mats choose
among the six for each start and seed, then the test mats are scored.

    python tune_labels.py --starts scratch=none raw=runs/<name>_t1000 --seeds 1000 1001 --rate 0.001 --out runs
"""
import argparse, json, time
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

from mae import D
from score import DRAWS, FEW
from ssl_eval import few_label_draws, few_label_probe
from study import WIDE, AdamW, Lanes, answers_about, encode, linear, pictures

READ_AT = (600, 1200)


def tune(starts, seeds, rate, per=FEW, steps=1200, batch=32, read_at=READ_AT, out="runs", folder=None, device="cuda"):
    out = Path(out); out.mkdir(exist_ok=True, parents=True)
    goal = out / f"tuned_{'-'.join(starts)}_lr{rate}_n{per}_t{steps}_b{batch}_s{'-'.join(map(str, seeds))}.json"
    if goal.exists():
        return print("already there:", goal.name)
    V, S = len(starts) * len(seeds), len(seeds)
    lanes = Lanes(seeds, WIDE, device); size, blank = lanes.encoder_size, lanes.flat.detach()
    begin = []
    for path in starts.values():
        if path == "none":
            begin.append(blank[:, :size]); continue
        kept = torch.load(path + ".pt", weights_only=True)
        begin.append(torch.stack([kept["flat"][kept["settings"]["seeds"].index(s), :size] for s in seeds]).to(device))
    head = [(("head.weight"), (8, D)), (("head.bias"), (8,))]
    lanes.shapes = [q for q in lanes.shapes if q[0][0] == "e"] + head
    lanes.flat = torch.cat([torch.cat(begin), torch.zeros(V, 8 * D + 8, device=device)], 1).requires_grad_()
    opt = AdamW(lanes.flat, [rate] * V)

    many = max(per, FEW)
    x, y, rows = {}, {}, {}
    for s in seeds:
        kind = answers_about(s, "labelled")[0]
        rows[s] = few_label_draws(kind, np.arange(len(kind)), many, DRAWS, s)[0].reshape(-1)
    for part in ("labelled", "validation", "test"):
        xs = [torch.tensor(pictures(s, part, folder=folder)) for s in seeds]
        ys = [torch.tensor(answers_about(s, part)[0]) for s in seeds]
        if part == "labelled":
            xs, ys = [q[rows[s]] for q, s in zip(xs, seeds)], [q[rows[s]] for q, s in zip(ys, seeds)]
        x[part], y[part] = torch.stack(xs).to(device), torch.stack(ys).to(device)
    lane_seed = torch.arange(S, device=device).repeat(len(starts))
    luck = [torch.Generator(device).manual_seed(500 + s) for s in seeds]

    def name_it(w, pictures_):
        return linear(w, "head", encode(w, lanes.place[0], pictures_).mean(2, keepdim=True))[:, :, 0]

    def right(part):
        with torch.no_grad():
            w = lanes.weights(lanes.flat)
            got = [(name_it(w, x[part][lane_seed, i:i + 125]).argmax(-1) == y[part][lane_seed, i:i + 125]).float()
                   for i in range(0, x[part].shape[1], 125)]
        return torch.cat(got, 1).mean(1).view(len(starts), S).tolist()

    clock, scores, losses = time.time(), {}, torch.zeros(V, device=device)
    for t in range(steps):
        i = torch.stack([torch.randint(x["labelled"].shape[1], (batch,), generator=g, device=device) for g in luck])[lane_seed]
        w = lanes.weights(lanes.flat)
        answer = name_it(w, x["labelled"][lane_seed[:, None], i])
        loss = F.cross_entropy(answer.flatten(0, 1), y["labelled"][lane_seed[:, None], i].flatten(), reduction="none").view(V, -1).mean(1)
        grad, = torch.autograd.grad(loss.sum(), lanes.flat)
        opt.step(grad); losses = loss.detach()
        if t + 1 in read_at:
            scores[t + 1] = dict(validation=right("validation"), test=right("test"), loss=losses.view(len(starts), S).tolist())
    goal.write_text(json.dumps(dict(starts=starts, seeds=list(seeds), rate=rate, per=per, steps=steps, batch=batch, scores=scores)))
    print(goal.name, f"{V} networks, {time.time() - clock:.0f} s", flush=True)
    for t, q in scores.items():
        print("  ", t, {n: [round(v, 2) for v in q["test"][j]] for j, n in enumerate(starts)}, flush=True)


def read_same_draw(f, seed):
    """The frozen encoder, read with exactly the labels that tuning gets."""
    kind = answers_about(seed, "labelled")[0]
    rows = few_label_draws(kind, np.arange(len(kind)), FEW, DRAWS, seed)[:1]
    return float((few_label_probe(f["labelled"], kind, f["test"], rows) == answers_about(seed, "test")[0]).mean())


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--starts", nargs="+"); a.add_argument("--seeds", type=int, nargs="+"); a.add_argument("--rate", type=float, default=1e-3)
    a.add_argument("--per", type=int, default=FEW); a.add_argument("--steps", type=int, default=1200)
    a.add_argument("--read_at", type=int, nargs="+", default=READ_AT); a.add_argument("--out", default="runs"); a.add_argument("--folder")
    a.add_argument("--device", default="cuda")
    b = vars(a.parse_args()); b["starts"] = dict(q.split("=", 1) for q in b["starts"])
    tune(**b)
