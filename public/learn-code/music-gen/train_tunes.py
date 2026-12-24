"""Train one small network to continue tunes. Usage: python train_tunes.py long|plan 0|1 seed folder"""
import json
import math
import os
import sys
import time

os.environ["OMP_NUM_THREADS"] = "1"
import torch
import torch.nn as nn
import torch.nn.functional as F

from tunes import make_sets

torch.set_num_threads(1)
SETTINGS = [(32, 3e-3), (64, 1e-3)]        # width, learning rate
START, PLANNED = 8, (0, 4)                 # extra token; places of each phrase that the plan holds


class Network(nn.Module):
    """Two transformer blocks. Each token carries its value and its position; output: scores for the next note."""

    def __init__(self, width):
        super().__init__()
        self.value, self.position = nn.Embedding(9, width), nn.Embedding(48, width)
        block = nn.TransformerEncoderLayer(width, 4, 4 * width, dropout=0.0, activation="gelu", batch_first=True, norm_first=True)
        self.blocks = nn.TransformerEncoder(block, 2, enable_nested_tensor=False)
        self.out = nn.Sequential(nn.LayerNorm(width), nn.Linear(width, 8))

    def forward(self, tokens, positions):
        n = tokens.shape[1]
        mask = torch.triu(torch.ones(n, n, dtype=torch.bool), 1)        # nobody sees what comes later
        return self.out(self.blocks(self.value(tokens) + self.position(positions), mask=mask))


def plan_of(tunes):
    return tunes[:, [8 * phrase + i for phrase in range(4) for i in PLANNED]]


def long_view(net, tunes):
    """Every note sees all earlier notes. Scores for places 9 to 32."""
    return net(tunes[:, :31], torch.arange(31).expand(len(tunes), 31))[:, 7:]


def plan_view(net, tunes, plan, places):
    """Each row sees its plan and exactly the last 8 notes before its place."""
    near = torch.stack([tunes[:, p - 8:p] for p in places], 1).flatten(0, 1)
    at = torch.stack([torch.arange(p - 8, p) for p in places]).repeat(len(tunes), 1)
    plans = plan.repeat_interleave(len(places), 0)
    positions = torch.cat([torch.arange(40, 48).expand(len(at), 8), at], 1)
    return net(torch.cat([plans, near], 1), positions)[:, -1].view(len(tunes), len(places), 8)


def write_plan_view(net, plan):
    """Scores for plan notes 3 to 8, each from the plan notes before it."""
    start = torch.full((len(plan), 1), START)
    return net(torch.cat([start, plan[:, :7]], 1), torch.tensor([32, *range(40, 47)]).expand(len(plan), 8))[:, 2:]


def losses(net, kind, tunes):
    """Sum of -log(chance of the true note) for each tune."""
    nll = lambda scores, true: F.cross_entropy(scores.flatten(0, 1), true.flatten(), reduction="none").view(len(true), -1).sum(1)
    if kind == "long":
        return nll(long_view(net, tunes), tunes[:, 8:])
    plan = plan_of(tunes)
    return nll(write_plan_view(net, plan), plan[:, 2:]) + nll(plan_view(net, tunes, plan, range(8, 32)), tunes[:, 8:])


@torch.no_grad()
def write(net, kind, given, until, generator=None):
    """Continue tunes note by note. Without a generator, always the likeliest note."""
    def draw(scores):
        return torch.multinomial(scores.softmax(-1), 1, generator=generator) if generator else scores.argmax(-1, keepdim=True)
    notes, plan = given.clone(), None
    if kind == "plan":
        first = given[:, [8 * p + i for p in range(given.shape[1] // 8) for i in PLANNED]]
        plan = first
        while plan.shape[1] < 8:
            padded = torch.cat([plan, torch.zeros(len(plan), 8 - plan.shape[1], dtype=torch.long)], 1)
            plan = torch.cat([plan, draw(write_plan_view(net, padded)[:, plan.shape[1] - 2])], 1)
    while notes.shape[1] < until:
        n = notes.shape[1]
        scores = net(notes, torch.arange(n).expand(len(notes), n))[:, -1] if kind == "long" else plan_view(net, notes, plan, [n])[:, 0]
        notes = torch.cat([notes, draw(scores)], 1)
    return notes, plan


def answers(net, kind, sets):
    """Everything that is scored later: 200 continued test openings, and phrase 3 of the three groups."""
    generator = torch.Generator().manual_seed(1)
    notes, plan = write(net, kind, torch.tensor(sets["test"]), 32, generator)
    result = {"test": notes.tolist(), "plan": plan.tolist() if plan is not None else None}
    for group in ("repeated", "once", "never"):
        tunes = torch.tensor(sets[group])
        result[group] = write(net, kind, tunes[:, :16], 24)[0][:, 16:].tolist()
    return result


def save(data, path, writer):
    writer(data, path + ".tmp")            # a stopped run never leaves half a file
    os.replace(path + ".tmp", path)


def main(kind, setting, seed, folder, total=4000, minutes=8):
    """The run always has `total` steps. After `minutes` it saves its state and stops; the same command continues it."""
    sets, (width, rate) = make_sets(), SETTINGS[setting]
    train, development = torch.tensor(sets["train"]), torch.tensor(sets["development"])
    path = os.path.join(folder, f"{kind}-{setting}-{seed}")
    torch.manual_seed(1000 + seed)
    net, order = Network(width), torch.Generator().manual_seed(seed)
    optimiser = torch.optim.AdamW(net.parameters(), lr=rate, weight_decay=0.01)
    done, best, curve, began = 0, {"development": math.inf}, [], time.time()
    if os.path.exists(path + ".pt"):
        state = torch.load(path + ".pt")
        net.load_state_dict(state["net"])
        optimiser.load_state_dict(state["optimiser"])
        order.set_state(state["order"])
        done, best, curve = state["done"], state["best"], state["curve"]
    for step in range(done + 1, total + 1):
        loss = losses(net, kind, train[torch.randint(len(train), (24,), generator=order)]).mean() / 24
        optimiser.zero_grad()
        loss.backward()
        optimiser.step()
        if step % 250:
            continue
        with torch.no_grad():
            score = losses(net, kind, development).mean().item()
        now = answers(net, kind, sets)
        curve.append({"step": step, "development": score, **{g: now[g] for g in ("repeated", "once", "never")}})
        if score < best["development"]:
            best = {"development": score, "step": step, "answers": now}
        print(kind, setting, seed, step, f"development loss per tune {score:.3f}, {time.time() - began:.0f} s", flush=True)
        save({"net": net.state_dict(), "optimiser": optimiser.state_dict(), "order": order.get_state(), "done": step, "best": best, "curve": curve}, path + ".pt", torch.save)
        if step < total and time.time() - began > 60 * minutes:
            return print("stopped after step", step)
    if done < total:
        result = {"kind": kind, "width": width, "rate": rate, "seed": seed, "weights": sum(p.numel() for p in net.parameters()),
                  "best": best, "last": {"step": total, "answers": now}, "curve": curve}
        save(result, path + ".json", lambda data, name: json.dump(data, open(name, "w")))


if __name__ == "__main__":
    main(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
