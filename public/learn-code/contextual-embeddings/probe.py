"""A probe with a control: can a small classifier read part of speech from each entry?

python probe.py                 prints the table and writes probe-results.json
Data: a small extract of UD English EWT r2.16, CC BY-SA 4.0 (see data-provenance.md).
"""
import json
from pathlib import Path

import numpy as np
import torch
from transformers import AutoConfig, AutoModel

from read_vectors import DEVICE, load

HERE = Path(__file__).parent
DATA = HERE.parent.parent / "learn-assets" / "crf" / "ewt-sequences.json"
STRENGTHS = (1e-4, 1e-3, 1e-2, 1e-1)           # weight-decay choices, fixed before the run
STEPS, FOLDS, CONTROLS = 300, 5, 3


@torch.no_grad()
def features(tokenizer, model, sentences):
    """[entries + 1, tokens, width]: the input table first, then entries 0 to 12."""
    rows = []
    for words in sentences:
        batch = tokenizer(words, is_split_into_words=True, return_tensors="pt")
        owner = batch.word_ids()
        batch = batch.to(DEVICE)
        states = model(**batch, output_hidden_states=True).hidden_states
        states = torch.stack((model.get_input_embeddings()(batch["input_ids"]), *states))[:, 0]
        for w in range(len(words)):
            rows.append(states[:, [p for p, o in enumerate(owner) if o == w]].mean(1))
    return torch.stack(rows, 1).float()


def fit(x, labels, weights, strengths, classes, hidden=0):
    """Train several probes at once. labels, weights: [probes, tokens]. Returns a predictor."""
    torch.manual_seed(0)
    probes, sizes = len(labels), [x.shape[1], hidden, classes] if hidden else [x.shape[1], classes]
    w = [(torch.randn(probes, a, b, device=x.device) * a ** -0.5 * (0.01 if i == len(sizes) - 2 else 1)).requires_grad_()
         for i, (a, b) in enumerate(zip(sizes, sizes[1:]))]
    c = [torch.zeros(probes, 1, b, device=x.device, requires_grad=True) for b in sizes[1:]]

    def score(inputs):
        h = inputs.expand(probes, -1, -1)
        for i, (a, b) in enumerate(zip(w, c)):
            h = h @ a + b
            if i < len(w) - 1:
                h = torch.relu(h)
        return h

    optimiser = torch.optim.Adam(w + c, lr=0.01)
    strengths = torch.tensor(strengths, device=x.device)
    for _ in range(STEPS):
        optimiser.zero_grad()
        nll = torch.nn.functional.cross_entropy(score(x).flatten(0, 1), labels.flatten(), reduction="none").view(probes, -1)
        penalty = sum((a ** 2).sum((1, 2)) for a in w)
        ((nll * weights).sum(1) / weights.sum(1) + strengths * penalty).sum().backward()
        optimiser.step()
    return lambda inputs: score(inputs).argmax(-1).detach()


def main():
    print("device:", DEVICE)
    data = json.loads(DATA.read_text(encoding="utf8"))
    part = np.array([s["split"] for s in data for _ in s["tokens"]])
    sentence = np.array([i for i, s in enumerate(data) for _ in s["tokens"]])
    word = np.array([t.lower() for s in data for t in s["tokens"]])
    tag = np.array([t for s in data for t in s["upos"]])
    train, dev, test = (part == p for p in ("train", "dev", "test"))
    names = sorted(set(tag[train]))
    y = np.array([names.index(t) if t in names else -1 for t in tag])
    seen = np.isin(word, word[train])
    print(f"tokens: train {train.sum()}, development {dev.sum()} ({(dev & seen).sum()} seen words), test {test.sum()} ({(test & seen).sum()} seen words)")

    commonest = np.bincount(y[train]).argmax()
    usual = np.array([np.bincount(y[train & (word == w)]).argmax() if s else commonest for w, s in zip(word, seen)])
    controls = []
    for seed in range(CONTROLS):               # one random tag per word, drawn like real tags
        rng = np.random.default_rng(seed)
        drawn = {w: rng.choice(y[train]) for w in np.unique(word)}
        controls.append(np.array([drawn[w] for w in word]))

    fold = np.random.default_rng(0).permutation(120)[np.searchsorted(np.unique(sentence[train]), sentence[train])] % FOLDS
    grid = [(f, s) for f in range(FOLDS) for s in STRENGTHS]
    to = lambda a, kind=torch.long: torch.as_tensor(a, device=DEVICE, dtype=kind)

    def run(x, hidden):
        mean, spread = x[to(train, torch.bool)].mean(0), x[to(train, torch.bool)].std(0) + 1e-6
        x = (x - mean) / spread
        xt, yt = x[to(train, torch.bool)], y[train]
        weights = np.array([fold != f for f, _ in grid])
        guess = fit(xt, to(np.tile(yt, (len(grid), 1))), to(weights, torch.float32), [s for _, s in grid], len(names), hidden)(xt).cpu().numpy()
        cv = [np.mean([(guess[g] == yt)[fold == f].sum() for g, (f, s) in enumerate(grid) if s == strength]) * FOLDS / len(yt) for strength in STRENGTHS]
        best = STRENGTHS[int(np.argmax(cv))]
        labels = np.stack([y, *controls])
        guess = fit(xt, to(labels[:, train]), torch.ones(len(labels), len(yt), device=DEVICE), [best] * len(labels), len(names), hidden)(x).cpu().numpy()
        return {"cv": float(max(cv)), "strength": best, "task": guess[0] == y, "control": (guess[1:] == labels[1:]).mean(0)}

    tokenizer, model = load("bert-base-uncased")
    torch.manual_seed(0)
    untrained = AutoModel.from_config(AutoConfig.from_pretrained("bert-base-uncased")).to(DEVICE).eval()
    texts = [s["tokens"] for s in data]
    real, random = features(tokenizer, model, texts), features(tokenizer, untrained, texts)
    a, b = dev & seen, dev & ~seen
    percent = lambda right, use: 100 * float(np.mean(right[use]))
    print(f"\nmost frequent tag per word: seen words {percent(usual == y, a):.1f}, unseen {percent(usual == y, b):.1f}")
    print("\ndevelopment tokens, % right. Selectivity = task - control, seen words only")
    print("          linear probe                              one hidden layer (100)      untrained network")
    print("entry     cv    seen  unseen  control  select.      seen  control  select.      seen  unseen")
    results, kept = [], []
    for k in range(len(real)):
        linear, wide, blank = run(real[k], 0), run(real[k], 100), run(random[k], 0)
        kept.append(linear)
        row = {"entry": "table" if k == 0 else k - 1, "cv": 100 * linear["cv"], "seen": percent(linear["task"], a), "unseen": percent(linear["task"], b),
               "control": percent(linear["control"], a), "wide_seen": percent(wide["task"], a), "wide_unseen": percent(wide["task"], b),
               "wide_control": percent(wide["control"], a), "blank_seen": percent(blank["task"], a), "blank_unseen": percent(blank["task"], b), "strength": linear["strength"]}
        results.append(row)
        print(f"{row['entry']!s:<7} {row['cv']:>5.1f}  {row['seen']:>5.1f}  {row['unseen']:>5.1f}   {row['control']:>5.1f}    {row['seen'] - row['control']:>5.1f}"
              f"       {row['wide_seen']:>5.1f}   {row['wide_control']:>5.1f}    {row['wide_seen'] - row['wide_control']:>5.1f}       {row['blank_seen']:>5.1f}   {row['blank_unseen']:>5.1f}")

    k = int(np.argmax([r["cv"] for r in results]))
    print(f"\nentry chosen by cross-validation inside training: {results[k]['entry']}")
    rng, extra = np.random.default_rng(0), {}
    for name, use in (("development", dev), ("test", test)):
        ids = np.unique(sentence[use])
        for kind, u in (("seen", use & seen), ("unseen", use & ~seen)):
            for against, other in (("input table", kept[0]["task"]), ("most frequent tag", usual == y)):
                d = kept[k]["task"].astype(int) - other.astype(int)
                hit, size = (np.array([v[u & (sentence == i)].sum() for i in ids]) for v in (d, np.ones_like(d)))
                draw = rng.integers(0, len(ids), (10000, len(ids)))
                low, high = np.percentile(100 * hit[draw].sum(1) / np.maximum(size[draw].sum(1), 1), [2.5, 97.5])
                extra[f"{name}|{kind}|{against}"] = [percent(kept[k]["task"], u), percent(other, u), low, high]
                print(f"{name:<18} {kind:<7} probe {percent(kept[k]['task'], u):.1f}  {against} {percent(other, u):.1f}  difference {100 * hit.sum() / size.sum():+.1f}, 95% interval {low:+.1f} to {high:+.1f}")
    held_out, digits = dev | test, lambda right: "".join(str(int(x)) for x in right[dev | test])
    answers = {                                # one item per development or test word, in reading order
        "split": "".join("d" if d else "t" for d in dev[held_out]), "seen": digits(seen),
        "sentence": sentence[held_out].tolist(), "usual": digits(usual == y),
        "linear": {str(r["entry"]): digits(one["task"]) for r, one in zip(results, kept)}}
    (HERE / "probe-results.json").write_text(json.dumps(
        {"rows": results, "chosen": results[k]["entry"], "compare": extra, "answers": answers}), encoding="utf8")


if __name__ == "__main__":
    main()
