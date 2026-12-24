"""Words that are said alike: which spelling do the neighbouring words choose? Real news text, no sound.

python equal_words.py --count      how many places there are per spelling; scores nothing
python equal_words.py              the run of the lesson (GPT-2 on the processor, about 5 minutes)

Reads AG News and GPT-2 from the local Hugging Face cache. It saves row numbers and answers, never the texts.
"""
import os
os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1", CUDA_VISIBLE_DEVICES="-1")
os.environ.setdefault("OMP_NUM_THREADS", "2")
import argparse
import csv
import re
from collections import Counter
from pathlib import Path

import numpy as np
import pandas as pd

SETS = [("to", "too"), ("there", "their"), ("its", "it's"), ("know", "no"), ("new", "knew"), ("hear", "here"),
        ("right", "write"), ("week", "weak"), ("peace", "piece"), ("won", "one"), ("past", "passed"), ("role", "roll")]
BOTH = {w: s for s in SETS for w in s}
BEFORE, AFTER, MOST, LEAST = 12, (0, 1, 3, 12), 40, 15
ADD = (.003, .01, .03, .1, .3, 1, 3)


def clean(text):
    """The file lost the ampersand of some signs: '#39;' is an apostrophe, 'quot;' a quotation mark."""
    for a, b in ((r"&?#0?39;", "'"), (r"&?quot;", '"'), (r"&?amp;", "&"), (r"&lt;.*?&gt;", " "), (r"&?nbsp;", " "), (r"\\", " "), (r"\s+", " ")):
        text = re.sub(a, b, text)
    return re.sub(r"\b(\w+) '(s|t|re|ve|ll|d|m)\b", r"\1'\2", text).strip()


def bare(word):
    return word.strip(".,;:!?\"'()[]-").lower()


def read():
    folder = Path.home() / ".cache/huggingface/hub/datasets--fancyzhx--ag_news/snapshots"
    files = {k: next(folder.rglob(f"{k}-*.parquet")) for k in ("train", "test")}
    return {k: [clean(t).split(" ") for t in pd.read_parquet(f).text] for k, f in files.items()}


def places(texts, rows, source):
    """Every place where a spelling stands alone in small letters."""
    return [(source, r, i, w) for r in rows for i, t in enumerate(texts[r]) if (w := t.strip(".,;:!?\"()")) in BOTH]


def window(texts, place, after=12):
    _, r, i, _ = place
    return texts[r][max(0, i - BEFORE):i + 1 + after]


def shared(windows, texts, rows, n=8):
    """Which windows have n words in a row in common with the counting rows?"""
    grams = [{tuple(w.lower() for w in x[k:k + n]) for k in range(len(x) - n + 1)} for x in windows]
    wanted, seen = set().union(*grams), set()
    for r in rows:
        x = [w.lower() for w in texts[r]]
        seen.update(g for k in range(len(x) - n + 1) if (g := tuple(x[k:k + n])) in wanted)
    return [bool(g & seen) for g in grams]


def choose(data, pool, count_rows, seed):
    """At most one place per text and spelling, at most 40 per spelling, none that overlaps the counting rows."""
    text = lambda p: data[p[0]]
    late = shared([window(text(p), p) for p in pool], data["train"], count_rows)
    left_out = Counter(p[3] for p, x in zip(pool, late) if x)
    pool = [p for p, x in zip(pool, late) if not x]
    np.random.default_rng(seed).shuffle(pool)
    taken, used = {w: [] for w in BOTH}, set()
    for p in pool:
        source, r, i, w = p[0], int(p[1]), int(p[2]), p[3]
        if len(taken[w]) < MOST and (source, r, w) not in used:
            used.add((source, r, w))
            taken[w].append((source, r, i, w))
    return taken, left_out


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--count", action="store_true")
    a = p.parse_args()
    data = read()
    counting = range(100_000)
    one, two = Counter(), Counter()
    for r in counting:
        x = ["<edge>", *map(bare, data["train"][r]), "<edge>"]
        one.update(x)
        two.update(zip(x, x[1:]))
    dev, _ = choose(data, places(data["train"], range(100_000, 110_000), "train"), counting, 50)
    test, out = choose(data, places(data["test"], range(len(data["test"])), "test") + places(data["train"], range(110_000, 120_000), "train"), counting, 51)
    print("places scored (left out because eight words in a row also stand in the counting rows)")
    print("  " + "\n  ".join("   ".join(f"{w} {len(test[w])} ({out[w]})" for w in s) for s in SETS))
    print(f"left out in all: {sum(out.values())}")
    if a.count:
        return

    size = len(one)

    def counter(place, w, k, right):
        x = data[place[0]][place[1]]
        i = place[2]
        left = bare(x[i - 1]) if i else "<edge>"
        s = np.log((two[left, w] + k) / (one[left] + k * size))
        if right:
            next_word = bare(x[i + 1]) if i + 1 < len(x) else "<edge>"
            s += np.log((two[w, next_word] + k) / (one[w] + k * size))
        return s

    def pick(place, score):
        return max(BOTH[place[3]], key=score)

    def share(taken, answer):
        return np.mean([np.mean([answer(p) == w for p in ps]) for w, ps in taken.items() if len(ps) >= LEAST])

    best = {right: max(ADD, key=lambda k: share(dev, lambda p: pick(p, lambda w: counter(p, w, k, right)))) for right in (False, True)}
    print(f"added to every pair count, from the development rows: {best[False]:g} with the word before, {best[True]:g} with both neighbours")

    import torch
    from transformers import GPT2LMHeadModel, GPT2TokenizerFast
    torch.set_num_threads(2)
    tok = GPT2TokenizerFast.from_pretrained("gpt2")
    net = GPT2LMHeadModel.from_pretrained("gpt2").eval()

    def gpt2(jobs):
        """log chance of each text, read up to 0, 1, 3 and 12 words after the word"""
        result = []
        for i in range(0, len(jobs), 32):
            ids, cuts = [], []
            for place, w in jobs[i:i + 32]:
                x = data[place[0]][place[1]]
                word = x[place[2]]
                words = x[max(0, place[2] - BEFORE):place[2]] + [word.replace(place[3], w, 1)]
                before = len(words)
                words += x[place[2] + 1:place[2] + 1 + max(AFTER)]
                pieces = [tok.encode(" " + t) for t in words]
                ids.append([tok.eos_token_id] + sum(pieces, []))
                cuts.append([sum(map(len, pieces[:before + n])) for n in AFTER])
                # with no following word, a sign that follows the word is not heard either
                cuts[-1][0] = sum(map(len, pieces[:before - 1])) + len(tok.encode(" " + word.replace(place[3], w, 1).rstrip(".,;:!?\"()")))
            longest = max(map(len, ids))
            table = torch.tensor([x + [tok.eos_token_id] * (longest - len(x)) for x in ids])
            mask = torch.tensor([[1] * len(x) + [0] * (longest - len(x)) for x in ids])
            with torch.no_grad():
                logp = net(table, attention_mask=mask).logits[:, :-1].log_softmax(2).gather(2, table[:, 1:, None])[..., 0].cumsum(1)
            result += [[float(row[c - 1]) for c in cut] for row, cut in zip(logp, cuts)]
        return result

    scored = [q for ps in test.values() for q in ps]
    jobs = [(q, w) for q in scored for w in BOTH[q[3]]]
    found = dict(zip([(q, w) for q, w in jobs], gpt2(jobs)))
    ways = {"always the commoner spelling": lambda q: pick(q, lambda w: one[w]),
            "pair counts, word before": lambda q: pick(q, lambda w: counter(q, w, best[False], False)),
            "pair counts, both neighbours": lambda q: pick(q, lambda w: counter(q, w, best[True], True))}
    for i, n in enumerate(AFTER):
        ways[f"GPT-2, {n} words after"] = lambda q, i=i: pick(q, lambda w: found[q, w][i])
    answers = {way: {w: np.array([f(q) == w for q in ps]) for w, ps in test.items()} for way, f in ways.items()}
    enough = [w for w in BOTH if len(test[w]) >= LEAST]
    common = [max(s, key=lambda w: one[w]) for s in SETS]
    print(f"\nshare right in %, mean over the {len(enough)} spellings with at least {LEAST} places; 95% when the places are drawn again")
    print(f"{'':32s} all spellings        the commoner one   the rarer one")
    for way, right in answers.items():
        rng = np.random.default_rng(0)
        draws = np.mean([right[w][rng.integers(len(right[w]), size=(10_000, len(right[w])))].mean(1) for w in enough], 0)
        part = lambda keep: 100 * np.mean([right[w].mean() for w in enough if (w in common) == keep])
        print(f"{way:32s} {100 * np.mean([right[w].mean() for w in enough]):5.1f} ({100 * np.percentile(draws, 2.5):.1f}-{100 * np.percentile(draws, 97.5):.1f})"
              f"      {part(True):5.1f}              {part(False):5.1f}")
    print(f"\nright of the places scored, per spelling (* commoner in the counting rows)\n{'':10s}" + "".join(f"{x:>12s}" for x in ("places", "commoner", "pairs 1", "pairs 2", "GPT-2 0", "GPT-2 1", "GPT-2 3", "GPT-2 12")))
    for s in SETS:
        for w in s:
            print(f"{w + ('*' if w in common else ''):10s}" + f"{len(test[w]):12d}" + "".join(f"{r[w].sum():12d}" for r in answers.values()))
    with open("equal_words.csv", "w", newline="") as f:
        out = csv.writer(f)
        out.writerow(["file", "row", "word_number", "written", *answers])
        for w, ps in test.items():
            for i, q in enumerate(ps):
                out.writerow([*q, *[int(r[w][i]) for r in answers.values()]])


if __name__ == "__main__":
    main()
