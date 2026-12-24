"""Does a word's vector follow its meaning? 128 sentences written for this lesson.

python sense_test.py            prints the counts and writes sense-results.json
"""
import json
import re
from collections import defaultdict
from pathlib import Path

import numpy as np

from read_vectors import DEVICE, load, word_span, word_vectors

HERE = Path(__file__).parent
ROWS = [line.split("|") for line in (HERE / "senses.txt").read_text(encoding="utf8").splitlines()]
WORD, SENSE, KIND, TEXT = (np.array(column) for column in zip(*ROWS))
PLAIN, CROSSED = KIND == "p", KIND == "c"
PARTS = (("plain", PLAIN, PLAIN.sum()), ("crossed", CROSSED, CROSSED.sum()))


def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


def nearest_sense(vectors, examples=None):
    """Compare each sentence with the mean example of both senses, leaving itself out.

    Returns right or wrong, and cosine(right sense) - cosine(other sense).
    """
    examples = unit(vectors if examples is None else examples)
    vectors, right, gap = unit(vectors), [], []
    for i in range(len(vectors)):
        score = {}
        for sense in set(SENSE[WORD == WORD[i]]):
            use = (WORD == WORD[i]) & (SENSE == sense) & PLAIN
            use[i] = False
            score[sense] = float(vectors[i] @ unit(examples[use].mean(0)))
        mine = score.pop(SENSE[i])
        gap.append(mine - max(score.values()))
        right.append(gap[-1] > 0)
    return np.array(right), np.array(gap)


def neighbour_rule(tokenizer, table, reach):
    """No model: average the input-table rows of the words up to `reach` places away."""
    rows = []
    for word, text in zip(WORD, TEXT):
        ids = tokenizer(text, add_special_tokens=False)["input_ids"]
        at = ids.index(tokenizer.convert_tokens_to_ids(word))
        near = [ids[j] for j in range(max(0, at - reach), min(len(ids), at + reach + 1)) if j != at]
        rows.append(table[near].mean(0) - table.mean(0))
    return np.array(rows)


def paired_interval(a, b, use, draws=10000, seed=0):
    """Resample sentences inside each word and sense; difference in right answers."""
    rng, difference = np.random.default_rng(seed), a.astype(int) - b.astype(int)
    total = np.zeros(draws)
    for word in np.unique(WORD):
        for sense in np.unique(SENSE[WORD == word]):
            d = difference[use & (WORD == word) & (SENSE == sense)]
            total += d[rng.integers(0, len(d), (draws, len(d)))].sum(1)
    return np.percentile(total, [2.5, 97.5])


def curve(tokenizer, model, texts=TEXT):
    vectors = word_vectors(tokenizer, model, list(texts),
                           [word_span(t, w) for t, w in zip(texts, WORD)]).numpy()
    return vectors, [nearest_sense(v) for v in vectors]


def choose(scores):
    """Plain sentences only: most right, then widest mean gap, then lowest entry."""
    return max(range(len(scores)), key=lambda k: (scores[k][0][PLAIN].sum(), scores[k][1][PLAIN].mean(), -k))


def show(name, scores):
    print(f"\n{name}: sentences placed with the right sense")
    print("entry     " + " ".join(f"{k:>3}" for k in range(len(scores))))
    print(f"plain /{PLAIN.sum()} " + " ".join(f"{s[0][PLAIN].sum():>3}" for s in scores))
    print(f"crossed/{CROSSED.sum()}" + " ".join(f"{s[0][CROSSED].sum():>3}" for s in scores))


def main():
    print("device:", DEVICE)
    lengths = [np.mean([len(re.findall(r"[a-z]+", t.lower())) for t in TEXT[k]]) for k in (PLAIN, CROSSED)]
    print(f"words per sentence: plain {lengths[0]:.1f}, crossed {lengths[1]:.1f}")
    tokenizer, model = load("bert-base-uncased")
    table = model.get_input_embeddings().weight.detach().float().cpu().numpy()
    rule, _ = nearest_sense(neighbour_rule(tokenizer, table, 3))
    vectors, scores = curve(tokenizer, model)
    show("BERT", scores)
    k = choose(scores)
    bert, gap = scores[k]
    print(f"\nentry chosen on the plain sentences: {k}")
    for name, use, n in PARTS:
        low, high = paired_interval(bert, rule, use)
        print(f"{name:<8} BERT {bert[use].sum()}/{n}   nearby-word rule {rule[use].sum()}/{n}   "
              f"difference {bert[use].sum() - rule[use].sum():+d}, 95% interval {low:+.0f} to {high:+.0f}")
    print("\ncrossed, out of 6 per word")
    for word in np.unique(WORD):
        use = CROSSED & (WORD == word)
        print(f"  {word:<7} BERT {bert[use].sum()}   rule {rule[use].sum()}")
    print("\ncrossed sentences BERT placed wrongly")
    for i in np.where(CROSSED & ~bert)[0]:
        print(f"  [{SENSE[i]}] {TEXT[i]}")

    print("\nthe nearby-word rule with other reaches; difference = BERT - rule, 95% interval")
    answers = {"BERT": bert}
    for reach in (2, 3, 4, 99):
        other, _ = nearest_sense(neighbour_rule(tokenizer, table, reach))
        name = "whole sentence" if reach == 99 else f"{reach} places"
        answers[f"rule, {name}"] = other
        low, high = paired_interval(bert, other, CROSSED)
        print(f"  {name:<15} plain {other[PLAIN].sum()}   crossed {other[CROSSED].sum()}   "
              f"crossed difference {bert[CROSSED].sum() - other[CROSSED].sum():+d}, {low:+.0f} to {high:+.0f}")

    for label, end in (("text cut off after the word", ""), ("the same with a full stop put back", ".")):
        cut = [t[:word_span(t, w)[1]] + end for t, w in zip(TEXT, WORD)]
        cut_right = curve(tokenizer, model, cut)[1][k][0]
        answers[label] = cut_right
        print(f"\nBERT, entry {k}, {label} (examples cut too)")
        for name, use, n in PARTS:
            low, high = paired_interval(bert, cut_right, use)
            print(f"{name:<8} whole {bert[use].sum()}/{n}   cut {cut_right[use].sum()}/{n}   "
                  f"difference {bert[use].sum() - cut_right[use].sum():+d}, 95% interval {low:+.0f} to {high:+.0f}")

    pairs = [line.split("|") for line in (HERE / "same_start.txt").read_text(encoding="utf8").splitlines()]
    # One digit per line of senses.txt: 1 = right, 0 = wrong.
    result = {"answers": {name: "".join(str(int(x)) for x in v) for name, v in answers.items()}, "bert_entry": k, "bert": [[int(s[0][u].sum()) for s in scores] for u in (PLAIN, CROSSED)]}
    gpt_tokenizer, gpt = load("gpt2")
    gpt_vectors, gpt_scores = curve(gpt_tokenizer, gpt)
    show("GPT-2, a different model", gpt_scores)
    g = choose(gpt_scores)
    print(f"entry chosen on the plain sentences: {g}")
    result.update(gpt_entry=g, gpt=[[int(s[0][u].sum()) for s in gpt_scores] for u in (PLAIN, CROSSED)])

    print("\n12 pairs of texts with the same beginning")
    for name, tok, net, entry, known in (("BERT", tokenizer, model, k, vectors), ("GPT-2", gpt_tokenizer, gpt, g, gpt_vectors)):
        right, change, close = 0, [], []
        for word, sense_a, sense_b, start, end_a, end_b in pairs:
            both = word_vectors(tok, net, [start + end_a, start + end_b],
                                [word_span(start, word)] * 2).numpy()
            change.append(float(np.abs(both[:, 0] - both[:, 1]).max()))
            close.append(float(unit(both[entry, 0]) @ unit(both[entry, 1])))
            means = {s: unit(unit(known[entry])[(WORD == word) & (SENSE == s) & PLAIN].mean(0)) for s in (sense_a, sense_b)}
            for v, sense in zip(both[entry], (sense_a, sense_b)):
                right += max(means, key=lambda s: float(unit(v) @ means[s])) == sense
        print(f"  {name:<6} entry {entry:<2} largest change in any number, all entries {max(change):.5f}   "
              f"lowest cosine {min(close):.3f}   right sense {right}/24")
    (HERE / "sense-results.json").write_text(json.dumps(result), encoding="utf8")


if __name__ == "__main__":
    main()
