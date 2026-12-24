"""Four small networks with about the same number of weights. They differ in where drawing and note meet.

python four_designs.py train one_stream 0.001 0     one training; saves every answer
python four_designs.py check                        what can reach what, number of weights
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import json, math, sys, time
import numpy as np
import torch
import torch.nn.functional as F
from torch import nn
from draw_notes import ANSWERS, KINDS, OFFSET, WORDS, make

THREADS = 1
SIZES = {"one_stream": (32, 64), "late_all_rows": (24, 56), "late_one_vector": (24, 56), "added": (22, 49)}   # row width, inner width
ALLOWED = torch.zeros(4, 18, dtype=torch.bool)
for kind, names in enumerate(ANSWERS):
    ALLOWED[kind, OFFSET[kind]:OFFSET[kind] + len(names)] = True


class Layer(nn.Module):
    """Pre-norm transformer layer with two heads. Rows read in both directions: there is no mask."""
    def __init__(self, width, inner):
        super().__init__()
        self.norm_1, self.norm_2 = nn.RMSNorm(width), nn.RMSNorm(width)
        self.maps, self.out = nn.Linear(width, 3 * width, bias=False), nn.Linear(width, width, bias=False)
        self.up, self.down = nn.Linear(width, inner), nn.Linear(inner, width)

    def forward(self, rows):
        n, count, width = rows.shape
        q, k, v = self.maps(self.norm_1(rows)).view(n, count, 3, 2, width // 2).permute(2, 0, 3, 1, 4)
        mixed = F.scaled_dot_product_attention(q, k, v)
        rows = rows + self.out(mixed.transpose(1, 2).reshape(n, count, width))
        return rows + self.down(F.gelu(self.up(self.norm_2(rows))))


class DrawingRows(nn.Module):
    """Cut the drawing into 16 patches of 4 x 4 cells; one linear map turns each into a row."""
    def __init__(self, width):
        super().__init__()
        self.map, self.place = nn.Linear(16, width), nn.Parameter(torch.randn(16, width) * .02)

    def forward(self, drawing):
        patches = drawing.view(-1, 4, 4, 4, 4).transpose(2, 3).reshape(-1, 16, 16)
        return self.map(patches) + self.place


class NoteRows(nn.Module):
    def __init__(self, width):
        super().__init__()
        self.word, self.place = nn.Embedding(len(WORDS), width), nn.Parameter(torch.randn(3, width) * .02)

    def forward(self, note):
        return self.word(note) + self.place


class Tower(nn.Module):
    """Rows of the given inputs, one row for the kind of question, one row that is read out at the end."""
    def __init__(self, inputs, layers, width, inner):
        super().__init__()
        self.inputs = inputs
        self.rows = nn.ModuleDict({name: {"drawing": DrawingRows, "note": NoteRows}[name](width) for name in inputs})
        self.kind, self.read = nn.Embedding(4, width), nn.Parameter(torch.randn(width) * .02)
        self.layers = nn.ModuleList(Layer(width, inner) for _ in range(layers))

    def forward(self, batch):
        n = len(batch["kind"])
        parts = [self.read.expand(n, 1, -1), self.kind(batch["kind"])[:, None]]
        rows = torch.cat(parts + [self.rows[name](batch[name]) for name in self.inputs], 1)
        for layer in self.layers:
            rows = layer(rows)
        return rows                                        # row 0 is the one that is read out


class Network(nn.Module):
    def __init__(self, design):
        super().__init__()
        width, inner = SIZES[design]
        self.design = design
        if design == "one_stream":                         # three shared layers
            self.stream = Tower(["drawing", "note"], 3, width, inner)
        elif design == "added":                            # three layers for each input, nothing shared
            self.see, self.read = Tower(["drawing"], 3, width, inner), Tower(["note"], 3, width, inner)
            self.see_scores = nn.Sequential(nn.RMSNorm(width), nn.Linear(width, 18))
        else:                                              # two layers for each input, then one shared layer
            self.see, self.read = Tower(["drawing"], 2, width, inner), Tower(["note"], 2, width, inner)
            self.start, self.joint = nn.Parameter(torch.randn(width) * .02), Layer(width, inner)
        self.scores = nn.Sequential(nn.RMSNorm(width), nn.Linear(width, 18))

    def forward(self, batch):
        if self.design == "one_stream":
            return self.scores(self.stream(batch)[:, 0])
        seen, read = self.see(batch), self.read(batch)
        if self.design == "added":
            return self.see_scores(seen[:, 0]) + self.scores(read[:, 0])
        if self.design == "late_one_vector":               # hand over the read-out row of each tower only
            seen, read = seen[:, :1], read[:, :1]
        start = self.start.expand(len(seen), 1, -1)
        return self.scores(self.joint(torch.cat([start, seen, read], 1))[:, 0])


def tensors(data):
    batch = {k: torch.tensor(data[k]) for k in ("kind", "note", "drawing")}
    target = torch.tensor(data["answer"] + np.array(OFFSET)[data["kind"]])
    return batch, target


def masked(scores, kind):
    return scores.masked_fill(~ALLOWED[kind], -1e9)        # only the answers of this kind of question compete


@torch.no_grad()
def answer(net, batch):
    net.eval()
    parts = [net({k: v[i:i + 1008] for k, v in batch.items()}) for i in range(0, len(batch["kind"]), 1008)]
    return torch.cat(parts)


def train(design, rate, seed, steps, data, report=500):
    torch.manual_seed(1000 + seed)
    net = Network(design)
    batch, target = tensors(data)
    pools = [torch.nonzero(batch["kind"] == kind)[:, 0] for kind in range(4)]
    order = np.random.default_rng(2000 + seed)             # the same examples in the same order for every design
    optimizer = torch.optim.AdamW(net.parameters(), lr=rate, weight_decay=.01)
    plan = torch.optim.lr_scheduler.LambdaLR(
        optimizer, lambda s: min(1, (s + 1) / 100) * .5 * (1 + math.cos(math.pi * max(0, s - 100) / max(1, steps - 100))))
    log, started = [], time.perf_counter()
    for step in range(steps):
        rows = torch.cat([pool[torch.as_tensor(order.integers(0, len(pool), 64))] for pool in pools])
        kinds = batch["kind"][rows]
        loss = F.cross_entropy(masked(net({k: v[rows] for k, v in batch.items()}), kinds), target[rows], reduction="none")
        optimizer.zero_grad()
        loss.mean().backward()
        nn.utils.clip_grad_norm_(net.parameters(), 1.0)
        optimizer.step()
        plan.step()
        if (step + 1) % report == 0:
            log.append([step + 1] + [round(float(loss[kinds == k].mean()), 4) for k in range(4)])
    return net, log, time.perf_counter() - started


def by_kind(scores, batch, target):
    chosen = masked(scores, batch["kind"])
    right = (chosen.argmax(1) == target).float()
    loss = F.cross_entropy(chosen, target, reduction="none")
    return [[round(float(v[batch["kind"] == k].mean()), 4) for k in range(4)] for v in (right, loss)]


def check():
    data = make("validation", 4, 91)
    batch, _ = tensors(data)
    other = {**batch, "note": batch["note"].flip(0)}
    for design in SIZES:
        torch.manual_seed(91)
        net = Network(design)
        total = sum(p.numel() for p in net.parameters())
        line = f"{design:16s}{total:7d} weights"
        if design == "one_stream":
            print(line)
            continue
        same = torch.equal(net.see(batch), net.see(other))
        print(line, "| drawing tower blind to the note:", same)


if __name__ == "__main__":
    torch.set_num_threads(THREADS)
    if sys.argv[1] == "check":
        check()
    elif sys.argv[1] == "time":                            # 100 steps with seed 91, for time only
        data = make("train", 8, 91)
        for design in sys.argv[2:]:
            print(design, round(train(design, 1e-3, 91, 100, data)[2], 1), "s for 100 steps", flush=True)
    else:
        design, rate, seed = sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
        steps = int(sys.argv[5]) if len(sys.argv) > 5 else 3000
        net, log, seconds = train(design, rate, seed, steps, make("train", 72, 11))
        result = {"design": design, "rate": rate, "seed": seed, "steps": steps, "threads": THREADS, "seconds": round(seconds),
                  "weights": sum(p.numel() for p in net.parameters()), "training_loss_by_kind": log}
        saved = {}
        for part, data in (("train", {k: v[:8064] for k, v in make("train", 72, 11).items()}),
                           ("validation", make("validation", 56, 12)), ("test", make("test", 56, 13))):
            batch, target = tensors(data)
            scores = answer(net, batch)
            result[part + "_accuracy"], result[part + "_loss"] = by_kind(scores, batch, target)
            saved[part] = masked(scores, batch["kind"]).numpy().astype(np.float32)
        name = f"runs/{design}-{sys.argv[3]}-seed{seed}"
        os.makedirs("runs", exist_ok=True)
        np.savez_compressed(name + ".tmp.npz", test=saved["test"], validation=saved["validation"])
        os.replace(name + ".tmp.npz", name + ".npz")
        json.dump(result, open(name + ".tmp", "w"), indent=1)
        os.replace(name + ".tmp", name + ".json")
        print(design, sys.argv[3], "seed", seed, "saved after", result["seconds"], "s")
