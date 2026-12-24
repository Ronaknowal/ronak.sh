"""One fine-tuning run: bert-base-uncased, typed markers, one yes-or-no for each relation.

python fine_tune.py right 2e-5 0      labels (right or distant), learning rate, run number
python fine_tune.py right 2e-5 0 --steps 8 --out /tmp/x    a short run to see that it works
"""
import argparse
import os
import time
from pathlib import Path

os.environ.setdefault("OMP_NUM_THREADS", "4")
os.environ["HF_HUB_OFFLINE"] = os.environ["TRANSFORMERS_OFFLINE"] = "1"

import numpy as np
import torch
from torch import nn
from transformers import AutoModel, AutoTokenizer

import questions as Q
import worlds as W

NAME = "bert-base-uncased"


class Reader(nn.Module):
    def __init__(self):
        super().__init__()
        self.encoder = AutoModel.from_pretrained(NAME)
        self.drop = nn.Dropout(0.1)
        self.out = nn.Linear(2 * self.encoder.config.hidden_size, len(W.RELATIONS))

    def forward(self, batch, at):
        h = self.encoder(**batch).last_hidden_state
        i = torch.arange(len(h), device=h.device)
        return self.out(self.drop(torch.cat([h[i, at[:, 0]], h[i, at[:, 1]]], 1)))   # first "@" and first "#"


def encode(tok, texts, device):
    batch = tok(texts, padding=True, truncation=True, max_length=64, return_tensors="pt")
    ids = batch["input_ids"]
    marks = [tok.convert_tokens_to_ids(m) for m in "@#"]
    at = torch.stack([(ids == m).int().argmax(1) for m in marks], 1)
    assert all((ids == m).any(1).all() for m in marks), "a marker was cut off"
    return {k: v.to(device) for k, v in batch.items()}, at.to(device)


@torch.no_grad()
def answer(model, tok, texts, device):
    model.eval()
    out = []
    for i in range(0, len(texts), 128):
        out.append(torch.sigmoid(model(*encode(tok, texts[i:i + 128], device))).float().cpu())
    return torch.cat(out).numpy()


def save(path, write):
    """Write under another name first, so that a stopped run leaves no half file."""
    tmp = path.with_name("part-" + path.name)
    write(tmp)
    os.replace(tmp, path)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("labels", choices=["right", "distant"])
    a.add_argument("rate", type=float)
    a.add_argument("run", type=int)
    a.add_argument("--steps", type=int, default=400)
    a.add_argument("--out", type=Path, default=Q.RUNS)
    a.add_argument("--keep-model", action="store_true")
    a = a.parse_args()
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    torch.set_num_threads(4)
    torch.manual_seed(a.run)
    order = np.random.default_rng(a.run)
    tok, model = AutoTokenizer.from_pretrained(NAME), Reader().to(device)
    train, dev, test = Q.world("train"), Q.world("dev"), Q.test_questions()
    key = "said" if a.labels == "right" else "listed"
    y, may = torch.tensor(Q.labels(train, key)).float().to(device), torch.tensor(Q.allowed(train)).float().to(device)
    texts = [W.marked(r) for r in train]
    opt = torch.optim.AdamW(model.parameters(), lr=a.rate, weight_decay=0.01)
    warm = max(1, a.steps // 10)
    plan = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: min((s + 1) / warm, (a.steps - s) / max(1, a.steps - warm)))
    start, queue, losses = time.time(), [], []
    for step in range(a.steps):
        model.train()
        if len(queue) < 32:
            queue += list(order.permutation(len(train)))
        at, queue = queue[:32], queue[32:]
        loss = nn.functional.binary_cross_entropy_with_logits(model(*encode(tok, [texts[i] for i in at], device)), y[at], reduction="none")
        loss = (loss * may[at]).sum() / may[at].sum()          # only relations whose types fit the pair
        opt.zero_grad()
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
        plan.step()
        losses.append(loss.item())
    took = time.time() - start
    pd = answer(model, tok, [W.marked(r) for r in dev], device) * Q.allowed(dev)
    pt = answer(model, tok, [W.marked(r) for r in test], device) * Q.allowed(test)
    a.out.mkdir(parents=True, exist_ok=True)
    stem = f"{a.labels}-{a.rate:g}-{a.run}"
    save(a.out / f"{stem}.npz", lambda p: np.savez(p, dev=pd, test=pt, loss=losses, seconds=took) if p.suffix == ".npz" else None)
    if a.keep_model:
        save(a.out / f"{stem}.pt", lambda p: torch.save({k: v.half().cpu() if v.is_floating_point() else v.cpu() for k, v in model.state_dict().items()}, p))
    yd = Q.labels(dev, "said")
    cut = Q.choose_cut(pd, yd)
    # The test answers are saved and not scored here.
    print(f"{stem}: {a.steps} steps on {device} in {took:.0f} s, loss {np.mean(losses[:20]):.3f} to {np.mean(losses[-20:]):.3f}, "
          f"dev F1 {Q.f1(Q.count(pd, yd, cut)):.4f} at cut-off {cut:.2f} (right dev labels)")
