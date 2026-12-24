"""From start and end scores to one answer: a hand-sized case, two decoders, and long text.

Parts 1 and 2 need only NumPy. Part 3 uses the reader saved by train_reader.py.
Usage: python span_decoding.py [--work FOLDER]
"""
import argparse
import collections
import json
import os
import random

import numpy as np


def by_grid(s, e, longest):
    """Try every span of at most `longest` tokens: n times longest additions."""
    best = max((s[i] + e[j], -i, -j) for i in range(len(s)) for j in range(i, min(i + longest, len(s))))
    return best[0], -best[1], -best[2]


def by_sweep(s, e, longest):
    """One pass: for each end, keep the best start still within reach."""
    queue, best = collections.deque(), (-np.inf, 0, 0)
    for j in range(len(s)):
        while queue and s[queue[-1]] < s[j]:
            queue.pop()
        queue.append(j)
        if queue[0] <= j - longest:
            queue.popleft()
        if s[queue[0]] + e[j] > best[0]:
            best = (s[queue[0]] + e[j], queue[0], j)
    return best


def softmax(x):
    x = np.exp(x - x.max())
    return x / x.sum()


def windows(tok, passage, size, step):
    """Character spans of windows holding `size` tokens, moved on by `step` tokens."""
    off = tok(passage, add_special_tokens=False, return_offsets_mapping=True)["offset_mapping"]
    at, out = 0, []
    while True:
        out.append((off[at][0], off[min(at + size, len(off)) - 1][1]))
        if at + size >= len(off):
            return out
        at += step


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="qa-work")
    ap.add_argument("--device", default="auto")
    args = ap.parse_args()

    print("1. Five tokens, scored by hand")
    words = "designed by Ada Morcom and".split()
    s, e = np.array([0.5, 1.0, 4.0, 2.0, -1.0]), np.array([0.0, 4.5, 1.0, 3.5, 0.5])
    i, j = int(s.argmax()), int(e.argmax())
    print(f"   best start {words[i]!r}, best end {words[j]!r}: the end comes {'before' if j < i else 'after'} the start")
    total, a, b = by_grid(s, e, 3)
    print(f"   best valid span {' '.join(words[a:b + 1])!r}, score {total}")
    p = np.outer(softmax(s), softmax(e))
    print(f"   its probability {p[a, b]:.3f}; all impossible pairs together {np.tril(p, -1).sum():.3f}")

    print("\n2. Both decoders on 2,000 random score lists of 1 to 200 tokens")
    rng, same, bad = np.random.default_rng(0), 0, 0
    for _ in range(2000):
        n, longest = rng.integers(1, 201), rng.integers(1, 31)
        s, e = rng.normal(size=n), rng.normal(size=n)
        g, w = by_grid(s, e, longest), by_sweep(s, e, longest)
        same += g[1:] == w[1:] and abs(g[0] - w[0]) < 1e-12
        bad += not 0 <= e.argmax() - s.argmax() < longest
    print(f"   same span {same} times; separate best start and best end form no valid span {bad} times")

    if not os.path.exists(f"{args.work}/reader_full_0.pt"):
        print("\n3. skipped: no trained reader in", args.work)
        return
    from score_answers import exact
    from train_reader import load, pick_device, predict, tokenizer
    device, tok = pick_device(args.device), tokenizer()
    net = load(args.work, "full", 0, device)
    test = [x for x in json.load(open(f"{args.work}/questions.json"))["test"] if x["answer"]]
    pool, pick = sorted({x["passage"] for x in test}), random.Random(0)
    rows = pick.sample(test, 300)
    texts = []
    for x in rows:  # hide the source passage among seven others that do not hold the answer
        others = [p for p in pick.sample(pool, 60) if x["answer"].lower() not in p.lower()][:7]
        others.insert(pick.randrange(8), x["passage"])
        texts.append(" ".join(others))
    alone = predict(net, tok, [x["question"] for x in rows], [x["passage"] for x in rows])
    print("\n3. 300 headline questions, each on a long text of eight passages; reader seed 0")
    print(f"   reading only the source passage: {sum(exact(g['answer'], [x['answer']]) for g, x in zip(alone, rows))} exact")
    print("   size  step  windows per text   best window by: raw score   margin   softmax inside the window")
    for size, step in ((64, 64), (64, 32), (96, 48)):
        right, count = collections.Counter(), 0
        for x, whole in zip(rows, texts):
            spans = windows(tok, whole, size, step)
            count += len(spans)
            got = predict(net, tok, [x["question"]] * len(spans), [whole[a:b] for a, b in spans], maxlen=160, keep=True)
            for g in got:
                ok = np.array(g["allowed"])
                s, e = np.array(g["start"])[ok], np.array(g["end"])[ok]
                g["inside"] = g["score"] - np.logaddexp.reduce(s) - np.logaddexp.reduce(e)  # log p(start) p(end), no null
            for how in ("score", "margin", "inside"):
                right[how] += exact(max(got, key=lambda g: g[how])["answer"], [x["answer"]])
        print(f"   {size:>4}{step:>6}{count / len(rows):>18.1f}{right['score']:>28}{right['margin']:>9}{right['inside']:>28}")


if __name__ == "__main__":
    main()
