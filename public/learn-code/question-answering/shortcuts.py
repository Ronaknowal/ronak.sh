"""What does a reader's score prove? Compare it with rules and readers that cannot read.

Uses the readers saved by train_reader.py. No model is trained or chosen here.
Usage: python shortcuts.py --work FOLDER
"""
import argparse
import json
import os
import random
import re

import numpy as np
import torch

from archive import ANSWERABLE, text
from score_answers import exact, normalise
from train_reader import load, pick_device, predict, show, tokenizer

SMALL = set("the a an of in at to was is did who what which where when how for by and its it on".split())


def phrases(passage):
    return [m.group() for m in re.finditer(r"[A-Z][\w.'&-]*(?: [A-Z][\w.'&-]*)*", passage)]


def new_phrase(question, passage):
    """First capitalised phrase that the question does not already contain."""
    q = normalise(question)
    return next((p for p in phrases(passage) if normalise(p) not in q and normalise(p) not in SMALL), "")


def rule_first(question, passage):
    return new_phrase(question, passage)


def rule_sentence(question, passage):
    """The same rule, inside the sentence that shares most words with the question."""
    q = set(normalise(question).split()) - SMALL
    sentences = re.split(r"(?<=[.!?])\s+", passage)
    return new_phrase(question, max(sentences, key=lambda s: len(q & set(normalise(s).split()))))


def interval(values, groups, draws=10000):
    """95% interval of a mean, drawing whole groups again and again."""
    names = sorted(set(groups))
    total = np.array([sum(v for v, g in zip(values, groups) if g == n) for n in names], float)
    count = np.array([sum(g == n for g in groups) for n in names], float)
    pick = np.random.default_rng(0).integers(0, len(names), (draws, len(names)))
    return np.percentile(total[pick].sum(1) / count[pick].sum(1), [2.5, 97.5])


def swap_questions(passages):
    """A random order in which no question meets its own passage."""
    rng, order = random.Random(0), list(range(len(passages)))
    rng.shuffle(order)
    while clash := [i for i, j in enumerate(order) if passages[i] == passages[j]]:
        for i in clash:
            j = rng.randrange(len(order))
            order[i], order[j] = order[j], order[i]
    return order


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="qa-work")
    ap.add_argument("--device", default="auto")
    args = ap.parse_args()
    device, tok = pick_device(args.device), tokenizer()
    torch.manual_seed(0)
    news = [x for x in json.load(open(f"{args.work}/questions.json"))["test"] if x["answer"]]
    sets = {
        "headline test": dict(q=[x["question"] for x in news], c=[x["passage"] for x in news], a=[[x["answer"]] for x in news]),
        "archive": dict(q=[q for _, q, _ in ANSWERABLE], c=[text(p) for p, _, _ in ANSWERABLE], a=[a for _, _, a in ANSWERABLE]),
    }
    short = {}
    train = [x["answer"] for x in json.load(open(f"{args.work}/questions.json"))["train"] if x["answer"]]
    print(f"answers of one word: {sum(' ' not in a for a in train)} of {len(train)} training answers, "
          f"{sum(all(' ' not in normalise(t) for t in a) for a in sets['archive']['a'])} of {len(ANSWERABLE)} archive questions")
    print("device", device, "\nexact matches")
    for name, d in sets.items():
        n = len(d["q"])
        group = d["c"] if name == "headline test" else list(range(n))  # questions on one passage stay together
        mixed = swap_questions(d["c"])
        right = {
            "rule: first new name": [exact(rule_first(q, c), a) for q, c, a in zip(d["q"], d["c"], d["a"])],
            "rule: name in closest sentence": [exact(rule_sentence(q, c), a) for q, c, a in zip(d["q"], d["c"], d["a"])],
        }
        for mode in ("passage", "full"):
            for seed in range(3):
                if not os.path.exists(f"{args.work}/reader_{mode}_{seed}.pt"):
                    continue
                net = load(args.work, mode, seed, device)
                got = predict(net, tok, show(mode, [dict(question=q) for q in d["q"]]), d["c"])
                right[f"reader, {'passage only' if mode == 'passage' else 'question and passage'}, seed {seed}"] = [exact(g["answer"], a) for g, a in zip(got, d["a"])]
                if mode == "full" and seed == 0:
                    inside = [bool(normalise(g["answer"])) and any(f" {normalise(g['answer'])} " in f" {normalise(t)} " and not exact(g["answer"], [t]) for t in a)
                              and not exact(g["answer"], a) for g, a in zip(got, d["a"])]
                    short[name] = sum(inside)
                if mode == "full":
                    got = predict(net, tok, [d["q"][j] for j in mixed], d["c"])
                    right[f"same reader, someone else's question, seed {seed}"] = [exact(g["answer"], a) for g, a in zip(got, d["a"])]
        print(f"\n{name}: {n} questions")
        for k, v in right.items():
            print(f"  {k:<46}{sum(v):>5}  {sum(v) / n:.3f}")
        if name in short:
            print(f"  reader (seed 0) gave only part of a right answer: {short[name]}")
        full = right.get("reader, question and passage, seed 0")
        if full:
            print("  reader (seed 0) minus each other row: difference in share, 95% interval")
            for k, v in right.items():
                if k.endswith("seed 0") and k.startswith("reader, question"):
                    continue
                if k.startswith("rule") or k.endswith("seed 0"):
                    diff = [a - b for a, b in zip(full, v)]
                    lo, hi = interval(diff, group)
                    print(f"  {k:<46}{np.mean(diff):+.3f}  [{lo:+.3f}, {hi:+.3f}]")


if __name__ == "__main__":
    main()
