"""Train one sentence encoder from BERT, changing only where the extra wrong answer comes from.

--stage one               300 steps, one random wrong answer per query, then mine its own top lists
--stage two --arm ARM     300 more steps with wrong answers from: random, bm25 or mined
--stage none              no training: vectors of plain BERT and of all-MiniLM-L6-v2, for comparison
--check                   compare our loss with the sentence-transformers library

A run is counted in steps, never in time. It saves its state every 50 steps and goes on from
there when called again. Stage two stores vectors for validation and test; it scores only
validation.

Usage: python train_encoder.py --work FOLDER --stage one --seed 0
       python train_encoder.py --work FOLDER --stage two --arm bm25 --rate 2e-5 --seed 0
"""
import argparse
import json
import os
import random
import time

import numpy as np
import torch
import torch.nn.functional as F
import transformers

from build_pairs import load, norm
from mine_negatives import right_answers, top_lists

transformers.logging.set_verbosity_error()
transformers.utils.logging.disable_progress_bar()
BASE = "bert-base-uncased"
STEPS, BATCH, TAU, QUERY_TOKENS, PASSAGE_TOKENS = 300, 32, 0.05, 48, 160


class Encoder(torch.nn.Module):
    def __init__(self, source=BASE):
        super().__init__()
        self.bert = transformers.AutoModel.from_pretrained(source, add_pooling_layer=False)

    def forward(self, x):
        states = self.bert(**x).last_hidden_state
        mask = x["attention_mask"][..., None].to(states.dtype)
        return F.normalize(((states * mask).sum(1) / mask.sum(1)).float(), dim=-1)


def contrastive_loss(q, passages, tau=TAU):
    """q: B vectors. passages: the B right ones first, then any extra wrong ones."""
    scores = q @ passages.T / tau
    return F.cross_entropy(scores, torch.arange(len(q), device=q.device))


def tokens(tokenizer, texts, longest, device):
    x = tokenizer(texts, truncation=True, max_length=longest, padding=True, return_tensors="pt")
    return {k: v.to(device) for k, v in x.items() if k != "token_type_ids"}


@torch.no_grad()
def embed(model, tokenizer, texts, longest, device, batch=128):
    model.eval()
    order, out = np.argsort([len(t) for t in texts], kind="stable"), np.zeros((len(texts), model.bert.config.hidden_size), "f4")
    for i in range(0, len(texts), batch):
        part = order[i:i + batch]
        with torch.autocast(device.type, torch.float16, enabled=device.type == "cuda"):
            out[part] = model(tokens(tokenizer, [texts[j] for j in part], longest, device)).cpu().numpy()
    return out


def make_batches(rows, seed, stage, steps=STEPS):
    """The same rows in the same order for every arm. No batch holds one summary twice."""
    rng = np.random.default_rng([seed, stage])
    waiting, batches = [], []
    while len(batches) < steps:
        waiting += rng.permutation(len(rows)).tolist()
        while len(waiting) >= 4 * BATCH and len(batches) < steps:
            batch, seen, later = [], set(), []
            while len(batch) < BATCH:
                i = waiting.pop(0)
                key = norm(rows[i]["query"])
                (later if key in seen else batch).append(i)
                seen.add(key)
            waiting = later + waiting
            batches.append(batch)
    return batches


def make_extras(batches, n, lists, seed, stage):
    """One extra wrong answer for each query: from its list, or random when it has none."""
    rng, out, fallback = np.random.default_rng([seed, stage, 7]), [], 0
    for batch in batches:
        extra = []
        for i in batch:
            if lists is not None and lists[i]:
                extra.append(lists[i][rng.integers(len(lists[i]))])
            else:
                fallback += lists is not None
                j = int(rng.integers(n - 1))
                extra.append(j + (j >= i))
        out.append(extra)
    return out, fallback


def train(model, tokenizer, rows, batches, extras, rate, seed, device, state_file, log):
    decay = [p for p in model.parameters() if p.ndim > 1]
    plain = [p for p in model.parameters() if p.ndim <= 1]
    optimiser = torch.optim.AdamW([dict(params=decay, weight_decay=0.01), dict(params=plain, weight_decay=0.0)], lr=rate)
    steps = len(batches)
    schedule = torch.optim.lr_scheduler.LambdaLR(
        optimiser, lambda t: min((t + 1) / (0.1 * steps), (steps - t) / (0.9 * steps)))
    scaler = torch.amp.GradScaler(enabled=device.type == "cuda")
    first, losses = 0, []
    if os.path.exists(state_file):
        saved = torch.load(state_file, map_location="cpu", weights_only=False)
        for part, name in ((model, "model"), (optimiser, "optimiser"), (schedule, "schedule"), (scaler, "scaler")):
            part.load_state_dict(saved[name])
        first, losses = saved["step"], saved["losses"]
        print("continuing from step", first, flush=True)
    model.train()
    # Compute each layer again on the way back instead of storing it: slower, same gradient, fits a 6 GB card.
    model.bert.gradient_checkpointing_enable({"use_reentrant": False})
    start = time.time()
    for step in range(first, steps):
        torch.manual_seed(1000003 * seed + step)  # dropout does not depend on where a run was stopped
        batch = batches[step]
        q = tokens(tokenizer, [rows[i]["query"] for i in batch], QUERY_TOKENS, device)
        p = tokens(tokenizer, [rows[i]["passage"] for i in batch + extras[step]], PASSAGE_TOKENS, device)
        with torch.autocast(device.type, torch.float16, enabled=device.type == "cuda"):
            loss = contrastive_loss(model(q), model(p))
        optimiser.zero_grad(set_to_none=True)
        scaler.scale(loss).backward()
        scaler.unscale_(optimiser)
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        scaler.step(optimiser)
        scaler.update()
        schedule.step()
        losses.append(loss.item())
        if (step + 1) % 50 == 0:
            print(f"step {step + 1:>3}  mean loss of the last 50: {np.mean(losses[-50:]):.3f}  "
                  f"{(time.time() - start) / (step + 1 - first):.2f} s a step", flush=True)
            if step + 1 < steps:
                torch.save(dict(model=model.state_dict(), optimiser=optimiser.state_dict(), schedule=schedule.state_dict(),
                                scaler=scaler.state_dict(), step=step + 1, losses=losses), state_file + ".new")
                os.replace(state_file + ".new", state_file)
    log["losses"] = losses
    if device.type == "cuda":
        log["peak_gb"] = torch.cuda.max_memory_allocated() / 1e9


def store_vectors(model, tokenizer, data, device, file):
    vectors = {}
    for part in ("validation", "test"):
        vectors[part + "_q"] = embed(model, tokenizer, [r["query"] for r in data[part]], QUERY_TOKENS, device).astype("f2")
        vectors[part + "_p"] = embed(model, tokenizer, [r["passage"] for r in data[part]], PASSAGE_TOKENS, device).astype("f2")
    np.savez(file, **vectors)
    return vectors


def check_library():
    from sentence_transformers import SentenceTransformer, losses, models
    torch.set_num_threads(4)
    word = models.Transformer(BASE, max_seq_length=PASSAGE_TOKENS)
    library = SentenceTransformer(modules=[word, models.Pooling(768, "mean"), models.Normalize()], device="cpu").eval()
    ours, tokenizer = Encoder().eval(), transformers.AutoTokenizer.from_pretrained(BASE)
    q = ["Return the largest value", "Draw a line on a chart", "Sort the rows of a table"]
    p = ["Finds the maximum along an axis.", "Plots y against x as lines.", "Orders records by one or more columns."]
    n = ["Finds the minimum along an axis.", "Fills the area under a curve.", "Joins two tables on a key."]
    device = torch.device("cpu")
    a = contrastive_loss(ours(tokens(tokenizer, q, 48, device)), ours(tokens(tokenizer, p + n, 48, device)))
    a.backward()
    loss = losses.MultipleNegativesRankingLoss(library, scale=1 / TAU)
    b = loss([library.preprocess(t) for t in (q, p, n)], None)
    b = b["loss"] if isinstance(b, dict) else b
    b.backward()
    grads = dict(library[0].auto_model.named_parameters())
    gap = max((x.grad - grads[name].grad).abs().max().item() for name, x in ours.bert.named_parameters() if x.grad is not None)
    print(f"our loss {a.item():.6f}, library loss {b.item():.6f}, largest gradient difference {gap:.1e}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--work")
    parser.add_argument("--stage", choices=["one", "two", "none"])
    parser.add_argument("--arm", choices=["random", "bm25", "mined"])
    parser.add_argument("--rate", type=float, default=2e-5)
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument("--steps", type=int, default=STEPS, help="fewer steps only to try the program")
    parser.add_argument("--rows", type=int, default=0, help="fewer rows only to try the program")
    parser.add_argument("--device", default="cuda" if torch.cuda.is_available() else "cpu")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if args.check:
        return check_library()
    device = torch.device(args.device)
    if device.type == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.75)
    torch.set_num_threads(4)
    data = load(args.work)
    if args.rows:
        data = {part: rows[:args.rows] for part, rows in data.items()}
    rows, folder = data["train"], os.path.join(args.work, "runs")
    os.makedirs(folder, exist_ok=True)
    random.seed(args.seed)
    if args.stage == "none":
        for name, source in (("plain-bert", BASE), ("minilm", "sentence-transformers/all-MiniLM-L6-v2")):
            tokenizer = transformers.AutoTokenizer.from_pretrained(source)
            store_vectors(Encoder(source).to(device), tokenizer, data, device, os.path.join(folder, name + ".npz"))
            print("vectors stored:", name, "on", device, flush=True)
        return
    first = os.path.join(folder, f"one-{args.seed}")
    name = first if args.stage == "one" else os.path.join(folder, f"{args.arm}-{args.rate:g}-{args.seed}")
    if os.path.exists(name + ".json"):
        return print("already finished:", name)
    print(f"device {device}, {os.path.basename(name)}, {len(rows)} training rows", flush=True)
    start, log = time.time(), dict(vars(args), work="", device=str(device))
    tokenizer, model = transformers.AutoTokenizer.from_pretrained(BASE), Encoder().to(device)

    if args.stage == "one":
        batches = make_batches(rows, args.seed, 1, args.steps)
        extras, _ = make_extras(batches, len(rows), None, args.seed, 1)
    else:
        model.load_state_dict({k: v.float() for k, v in torch.load(first + ".pt", weights_only=True).items()})
        lists = None
        if args.arm != "random":
            file = "bm25_lists.json" if args.arm == "bm25" else f"mined_lists-{args.seed}.json"
            with open(os.path.join(args.work, file)) as handle:
                lists = json.load(handle)
        batches = make_batches(rows, args.seed, 2, args.steps)
        extras, log["random_instead"] = make_extras(batches, len(rows), lists, args.seed, 2)
    train(model, tokenizer, rows, batches, extras, args.rate, args.seed, device, name + ".state", log)
    torch.save({k: v.half() for k, v in model.state_dict().items()}, name + ".pt")

    if args.stage == "one":
        q = torch.tensor(embed(model, tokenizer, [r["query"] for r in rows], QUERY_TOKENS, device))
        p = torch.tensor(embed(model, tokenizer, [r["passage"] for r in rows], PASSAGE_TOKENS, device))
        lists, log["mining"] = top_lists(lambda a, b: (q[a:b] @ p.T).numpy(), len(rows), right_answers(rows))
        with open(os.path.join(args.work, f"mined_lists-{args.seed}.json"), "w") as handle:
            json.dump(lists, handle)
        print("lists mined from this encoder:", log["mining"])
    vectors = store_vectors(model, tokenizer, data, device, name + ".npz")
    from evaluate import judge, score_lists
    result = score_lists(vectors["validation_q"].astype("f4") @ vectors["validation_p"].astype("f4").T, judge(data["validation"]))
    log["validation_mrr"], log["seconds"] = float(result["shared"].mean()), round(time.time() - start)
    print(f"validation MRR@10, shared label: {log['validation_mrr']:.4f}   seconds: {log['seconds']}   "
          f"peak memory: {log.get('peak_gb', 0):.1f} GB")
    with open(name + ".json", "w") as handle:
        json.dump(log, handle)
    if os.path.exists(name + ".state"):
        os.remove(name + ".state")


if __name__ == "__main__":
    main()
