"""One label per word: does a pretrained encoder help with 120 labelled sentences?

Data: 200 short sentences of the UD English Web Treebank (CC BY-SA 4.0), prepared by the CRF lesson, with
its split and its three word classes. These are parts of speech, not entities. Run beside crf_example.py.

Run:  python token_head.py            all methods, then the report     (add --short for a quick try)
"""
import contextlib
import io
import json
import os
import runpy
import sys
import time
from pathlib import Path

import numpy as np
import torch
from sklearn.linear_model import LogisticRegression
from transformers import AutoModel, AutoModelForTokenClassification, AutoTokenizer

DATA = Path(__file__).resolve().parents[2] / "learn-assets" / "crf"
NAME, SHORT = "bert-base-uncased", "--short" in sys.argv
device = "cuda" if torch.cuda.is_available() and not SHORT else "cpu"
torch.set_num_threads(4)
if device == "cuda":
    torch.cuda.set_per_process_memory_fraction(0.6)
print("device:", torch.cuda.get_device_name(0) if device == "cuda" else "processor")
tokenizer = AutoTokenizer.from_pretrained(NAME)

here = os.getcwd()
os.chdir(DATA)
with contextlib.redirect_stdout(io.StringIO()):
    crf = runpy.run_path("crf_example.py")                       # trains the independent and the chain model
os.chdir(here)
data = {s: [r for r in crf["rows"] if r["split"] == s] for s in ("train", "dev", "test")}
gold = {s: [np.array([crf["tag_index"](t) for t in r["upos"]]) for r in rows] for s, rows in data.items()}


def encode(rows, labels=None):
    """Pieces of whole sentences. The first piece of a word carries its label, every other place -100."""
    x = tokenizer([r["tokens"] for r in rows], is_split_into_words=True, padding=True, return_tensors="pt")
    first = torch.zeros_like(x["input_ids"], dtype=torch.bool)
    for i in range(len(rows)):
        owner = x.word_ids(i)
        for p, word in enumerate(owner):
            first[i, p] = word is not None and (p == 0 or owner[p - 1] != word)
    if labels is not None:
        x["labels"] = torch.full_like(x["input_ids"], -100)
        x["labels"][first] = torch.tensor(np.concatenate(labels))
    return x.to(device), first


def cut(flat, split):
    return np.split(flat, np.cumsum([len(g) for g in gold[split]])[:-1])


def right(guess, split):
    return [g == p for g, p in zip(gold[split], guess)]


share = lambda marks: float(np.concatenate(marks).mean())
results, times = {}, {}
for name, model in crf["models"].items():
    results[name] = {s: [right([np.array(crf["infer"](x @ model[0], model[1])[3]) for x, _ in crf["groups"][s]], s)] for s in ("dev", "test")}
usual = np.bincount(np.concatenate(gold["train"])).argmax()
results["always the commonest"] = {s: [right([np.full(len(g), usual) for g in gold[s]], s)] for s in ("dev", "test")}

# A linear head on the frozen encoder: the vector at each word's first piece goes into logistic regression.
began = time.time()
encoder = AutoModel.from_pretrained(NAME).eval().to(device)
vectors = {}
for s in data:
    x, first = encode(data[s])
    with torch.no_grad():
        vectors[s] = encoder(**x).last_hidden_state[first].cpu().numpy()
heads = [LogisticRegression(C=c, max_iter=3000).fit(vectors["train"], np.concatenate(gold["train"])) for c in (0.001, 0.01, 0.1, 1, 10)]
head = max(heads, key=lambda h: share(right(cut(h.predict(vectors["dev"]), "dev"), "dev")))
results["frozen encoder, linear head"] = {s: [right(cut(head.predict(vectors[s]), s), s)] for s in ("dev", "test")}
times["frozen encoder, linear head"] = time.time() - began


def fine_tune(passes, seed, rate=5e-5, size=16):
    torch.manual_seed(seed)
    model = AutoModelForTokenClassification.from_pretrained(NAME, num_labels=3).to(device).train()
    steps, order = passes * -(-len(data["train"]) // size), np.random.default_rng(seed)
    optimizer = torch.optim.AdamW(model.parameters(), lr=rate, weight_decay=0.01)
    schedule = torch.optim.lr_scheduler.LambdaLR(optimizer, lambda s: 1 - s / steps)
    for _ in range(passes):
        for rows in np.array_split(order.permutation(len(data["train"])), steps // passes):
            x, _ = encode([data["train"][r] for r in rows], [gold["train"][r] for r in rows])
            model(**x).loss.backward()
            optimizer.step()
            schedule.step()
            optimizer.zero_grad()
    out = {}
    for s in ("dev", "test"):
        x, first = encode(data[s])
        with torch.no_grad():
            out[s] = right(cut(model.eval()(**x).logits.argmax(-1)[first].cpu().numpy(), s), s)
    return out


began = time.time()
tried = {passes: [fine_tune(passes, seed) for seed in range(1 if SHORT else 5)] for passes in ((1,) if SHORT else (3, 6, 10))}
best = max(tried, key=lambda p: np.mean([share(r["dev"]) for r in tried[p]]))
results["fine-tuned encoder"] = {s: [r[s] for r in tried[best]] for s in ("dev", "test")}
times["fine-tuned encoder"] = (time.time() - began) / sum(len(v) for v in tried.values())
print(f"fine-tuning: {best} passes, chosen on the development sentences; {len(tried[best])} seeds")

rng = np.random.default_rng(0)
picks = rng.integers(40, size=(4000, 40))
runs = [rng.integers(len(tried[best]), size=len(tried[best])) for _ in picks]
sizes = np.array([len(g) for g in gold["test"]])
per = {k: np.array([[m.sum() for m in run] for run in v["test"]]) for k, v in results.items()}
print(f"\n{'':30s}development   test          test, against the chain, in points")
for name in ("always the commonest", "independent", "chain", "frozen encoder, linear head", "fine-tuned encoder"):
    v = results[name]
    line = f"{name:30s}{100 * np.mean([share(r) for r in v['dev']]):5.1f}%       {100 * np.mean([share(r) for r in v['test']]):5.1f}%"
    if name not in ("chain", "always the commonest"):
        wins = per[name] - per["chain"]
        boot = [wins[d % len(wins)][:, p].sum() / len(d) / sizes[p].sum() for d, p in zip(runs, picks)]
        low, high = 100 * np.percentile(boot, (2.5, 97.5))
        line += f"        {100 * wins.sum() / len(wins) / sizes.sum():+.1f} [{low:+.1f}, {high:+.1f}]" + ("" if low > 0 or high < 0 else "  no difference found")
    print(line)
print("seconds:", {k: round(v, 1) for k, v in times.items()}, " fine-tuned seeds on test:", [round(100 * share(r["test"]), 1) for r in tried[best]])
if len(sys.argv) > 1 and not SHORT:
    json.dump({k: {s: [share(r) for r in v[s]] for s in v} for k, v in results.items()}, open(sys.argv[1], "w"))
