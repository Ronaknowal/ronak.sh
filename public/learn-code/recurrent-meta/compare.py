"""Look closely at the trained sitters: scores, controls, choices, other cats, longer stays.

Needs sitter-fish-500.pt and sitter-plain-500.pt in the current folder (train_sitter.py writes them).
"""
import json
import sys

import numpy as np
import torch

from cats import fish, one_line, plain, plan
from sitter import Sitter
from train_sitter import SEED, SETTINGS, draw_cats, exact, seen, stay

FAMILIES = {"fish": fish, "plain": plain}
HISTORIES = ["", "F1", "F0", "F1 F0", "F1 F0 F0", "F1 F1 F0 F0"]          # F1: fish eaten, F0: fish refused


def load(file, **more):
    parts = torch.load(file)
    net = Sitter(parts[0].shape[0], 4, 2, torch.Generator().manual_seed(0), parts[0].shape[2])
    net.weights = parts
    return net


def finger(net):
    """One number that changes if any weight changes."""
    return float(sum((w.double() * torch.arange(1, w.numel() + 1).view(w.shape)).sum() for w in net.weights))


@torch.no_grad()
def after(net, history, emptied=False):
    """Chance of fish at the next meal when this history is forced on the network."""
    h, x = net.empty(1), torch.zeros(net.runs, 1, 4)
    for meal in history.split():
        _, h = net.step(x, h * 0 if emptied else h)
        bowl = torch.full((net.runs, 1), int(meal[0] == "F"))
        x = seen(bowl, torch.full((net.runs, 1), float(meal[1])))
    out, _ = net.step(x, h * 0 if emptied else h)
    return torch.softmax(out[..., :2], 2)[:, 0, 1].tolist()


def row(name, values, digits=3):
    print(f"  {name:<46}" + "  ".join(f"{v:.{digits}f}" for v in values), flush=True)


if __name__ == "__main__":
    nets = {name: load(f"sitter-{name}-500.pt") for name in FAMILIES}
    rules = {"fish rule": one_line, "plain rule": plan(plain, tie=0.5)}
    result = {}
    for name, net in nets.items():
        before = finger(net)
        full, empty = exact(net, FAMILIES, rules=rules), exact(net, FAMILIES, emptied=True)
        fresh = Sitter(5, 4, 2, torch.Generator().manual_seed(SEED))
        raw = exact(fresh, FAMILIES)
        print(f"Five networks trained on {name} cats (weights unchanged after all stays: {finger(net) == before})")
        for family in FAMILIES:
            row(f"{family} cats, meals of 20", [r["meals"] for r in full[family]])
            row(f"{family} cats, memory emptied at every meal", [r["meals"] for r in empty[family]])
            row(f"{family} cats, untrained", [r["meals"] for r in raw[family]])
            for rule in rules:
                row(f"{family} cats, same bowl as the {rule}, %", [100 * r["agree"][rule] for r in full[family]], 1)
        histories = {h: after(net, h) for h in HISTORIES}
        for h, v in histories.items():
            row(f"chance of fish after [{h}]", v, 2)
        long = {}
        for family in FAMILIES:
            g = torch.Generator().manual_seed(901)
            with torch.no_grad():
                long[family] = stay(net, draw_cats(family, 5, 4000, g), g, 100, best=True)[2].mean((1, 2)).tolist()
            row(f"{family} cats, 100 meals, share eaten", long[family], 4)
        result[name] = dict(full=full, emptied=empty, untrained=raw, histories=histories, long=long)
    with open("compare.json", "w", encoding="utf8") as f:
        json.dump(result, f)
