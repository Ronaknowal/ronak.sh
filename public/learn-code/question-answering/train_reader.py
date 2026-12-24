"""Train a span reader: a small encoder with one new layer that scores starts and ends.

--mode full      the reader sees question and passage
--mode passage   the question is hidden, in training and in testing

Every reader takes the same number of steps on the same batches. --minutes only pauses
the run: the saved state holds the weights, the optimiser and the random state, and the
next call goes on from there. Only the development set is scored here.

Usage: python train_reader.py --mode full --seed 0 --work FOLDER [--device cpu] [--minutes 8]
"""
import argparse
import json
import os
import random
import time

import torch
import torch.nn as nn
import transformers

transformers.logging.set_verbosity_error()
transformers.utils.logging.disable_progress_bar()

BASE = "cross-encoder/ms-marco-MiniLM-L-6-v2"
STEPS, BATCH, MAXLEN, LONGEST = 600, 16, 96, 12
RATES = (5e-5, 1e-3)  # encoder, new layer


class Reader(nn.Module):
    def __init__(self):
        super().__init__()
        from transformers import AutoModel
        self.encoder = AutoModel.from_pretrained(BASE, add_pooling_layer=False)
        self.head = nn.Linear(self.encoder.config.hidden_size, 2)

    def forward(self, ids, types, mask, allowed):
        h = self.encoder(input_ids=ids, token_type_ids=types, attention_mask=mask).last_hidden_state
        scores = self.head(h).masked_fill(~allowed[..., None], -1e4)  # keep [CLS] and the passage
        return scores[..., 0], scores[..., 1]


def tokenizer():
    from transformers import AutoTokenizer
    return AutoTokenizer.from_pretrained(BASE)


def encode(tok, questions, passages, maxlen=MAXLEN):
    b = tok(questions, passages, truncation="only_second", max_length=maxlen, padding=True,
            return_offsets_mapping=True, return_tensors="pt")
    allowed = torch.tensor([[s == 1 for s in b.sequence_ids(i)] for i in range(len(questions))])
    allowed[:, 0] = True
    return dict(ids=b["input_ids"], types=b["token_type_ids"], mask=b["attention_mask"], allowed=allowed), b["offset_mapping"]


def targets(rows, x, offsets):
    """Mark every place the answer occurs. With no answer, both labels point at [CLS]."""
    from build_questions import whole
    S, E = torch.zeros_like(x["allowed"]), torch.zeros_like(x["allowed"])
    for r, row in enumerate(rows):
        for at in whole(row["answer"], row["passage"]) if row["answer"] else ():
            inside = [k for k in range(1, S.shape[1]) if x["allowed"][r, k]
                      and offsets[r, k, 0] >= at and offsets[r, k, 1] <= at + len(row["answer"])]
            if inside:
                S[r, inside[0]] = E[r, inside[-1]] = True
        if not S[r].any():
            S[r, 0] = E[r, 0] = True
    return S, E


def span_loss(start, end, S, E):
    def one(scores, right):
        return -torch.logsumexp(scores.log_softmax(-1).masked_fill(~right, -1e9), -1)
    return (one(start, S) + one(end, E)).mean()


@torch.no_grad()
def predict(net, tok, questions, passages, maxlen=MAXLEN, longest=LONGEST, keep=False):
    """Best valid span, its score, the no-answer score and the margin between them."""
    net.eval()
    device = next(net.parameters()).device
    out = []
    for i in range(0, len(questions), 32):
        x, off = encode(tok, questions[i:i + 32], passages[i:i + 32], maxlen)
        start, end = (t.float().cpu() for t in net(**{k: v.to(device) for k, v in x.items()}))
        n = start.shape[1]
        ok = x["allowed"].clone()
        ok[:, 0] = False
        square = torch.ones(n, n, dtype=torch.bool)
        grid = (start[:, :, None] + end[:, None, :]).masked_fill(
            ~(square.triu() & ~square.triu(longest) & ok[:, :, None] & ok[:, None, :]), -1e9)
        best, where = grid.flatten(1).max(1)
        for r in range(len(start)):
            a, b = divmod(where[r].item(), n)
            s = start[r].masked_fill(~ok[r], -1e9).argmax().item()
            e = end[r].masked_fill(~ok[r], -1e9).argmax().item()
            null = (start[r, 0] + end[r, 0]).item()
            row = dict(answer=passages[i + r][off[r, a, 0]:off[r, b, 1]], at=[off[r, a, 0].item(), off[r, b, 1].item()],
                       score=best[r].item(), null=null, margin=best[r].item() - null, clash=e < s or e - s >= longest)
            if keep:
                row.update(start=start[r].tolist(), end=end[r].tolist(), offsets=off[r].tolist(), allowed=ok[r].tolist())
            out.append(row)
    return out


def pick_device(name="auto"):
    if name == "auto":
        name = "cuda" if torch.cuda.is_available() else "cpu"
    if name == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    else:
        torch.set_num_threads(4)
    return name


def load(work, mode="full", seed=0, device="cpu"):
    net = Reader()
    net.load_state_dict(torch.load(f"{work}/reader_{mode}_{seed}.pt", weights_only=True, map_location="cpu"))
    return net.eval().to(device)


def show(mode, rows):
    return ["" if mode == "passage" else x["question"] for x in rows]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["full", "passage"], default="full")
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--work", default="qa-work")
    ap.add_argument("--device", default="auto")
    ap.add_argument("--minutes", type=float, default=1e9)
    args = ap.parse_args()
    began = time.time()
    device, name = pick_device(args.device), f"{args.mode}_{args.seed}"
    torch.manual_seed(args.seed)
    sets = json.load(open(f"{args.work}/questions.json"))
    rows, tok, net = sets["train"], tokenizer(), Reader().to(device)
    net.encoder.embeddings.requires_grad_(False)  # the word table stays as published
    learn = [p for p in net.parameters() if p.requires_grad]
    opt = torch.optim.AdamW([dict(params=[p for p in net.encoder.parameters() if p.requires_grad], lr=RATES[0]),
                             dict(params=net.head.parameters(), lr=RATES[1])], weight_decay=0.01)
    order, rng = [], random.Random(args.seed)
    while len(order) < STEPS * BATCH:
        order += rng.sample(range(len(rows)), len(rows))

    state, step, losses, spent = f"{args.work}/state_{name}.pt", 0, [], 0.0
    if os.path.exists(state):
        s = torch.load(state, weights_only=True, map_location="cpu")
        net.load_state_dict(s["net"]); opt.load_state_dict(s["opt"]); torch.set_rng_state(s["rng"])
        if device == "cuda" and s["gpu"] is not None:
            torch.cuda.set_rng_state(s["gpu"])
        step, losses, spent = s["step"], s["losses"], s["spent"]

    def save():
        torch.save(dict(net=net.state_dict(), opt=opt.state_dict(), rng=torch.get_rng_state(), step=step, losses=losses,
                        gpu=torch.cuda.get_rng_state() if device == "cuda" else None, spent=spent + time.time() - began), state)

    net.train()
    while step < STEPS and time.time() - began < args.minutes * 60:
        part = [rows[i] for i in order[step * BATCH:(step + 1) * BATCH]]
        x, off = encode(tok, show(args.mode, part), [r["passage"] for r in part])
        S, E = targets(part, x, off)
        for group, base in zip(opt.param_groups, RATES):  # warm up for 30 steps, then fall to zero
            group["lr"] = base * min((step + 1) / 30, 1 - step / STEPS)
        loss = span_loss(*net(**{k: v.to(device) for k, v in x.items()}), S.to(device), E.to(device))
        opt.zero_grad()
        loss.backward()
        nn.utils.clip_grad_norm_(learn, 1.0)
        opt.step()
        losses.append(loss.item())
        step += 1
        if step % 200 == 0:
            save()
    if step < STEPS:
        save()
        print(f"paused at step {step} of {STEPS}; run the same command again")
        return

    torch.save(net.state_dict(), f"{args.work}/reader_{name}.pt")
    from archive import auc
    from score_answers import exact, token_f1
    print(f"reader {args.mode}, seed {args.seed}, on {device}: {STEPS} steps of {BATCH} from {len(rows)} training rows, "
          f"{(spent + time.time() - began) / 60:.1f} min")
    print("  numbers trained:", sum(p.numel() for p in learn), "of", sum(p.numel() for p in net.parameters()))
    print("  mean loss by hundred steps:", [round(sum(losses[i:i + 100]) / 100, 2) for i in range(0, STEPS, 100)])
    dev = sets["dev"]
    got = predict(net, tok, show(args.mode, dev), [r["passage"] for r in dev])
    yes = [(r, g) for r, g in zip(dev, got) if r["answer"]]
    no = [g["margin"] for r, g in zip(dev, got) if not r["answer"]]
    print(f"  development: exact match {sum(exact(g['answer'], [r['answer']]) for r, g in yes)} of {len(yes)}, "
          f"token F1 {sum(token_f1(g['answer'], [r['answer']]) for r, g in yes) / len(yes):.3f}, "
          f"AUC of the margin {auc([g['margin'] for _, g in yes], no):.3f}")


if __name__ == "__main__":
    main()
