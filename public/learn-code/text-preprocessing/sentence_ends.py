"""Decide which periods end a sentence, and score three rules on 200 labelled periods.

period_labels.csv holds a row number, an offset into the repaired text, and a label made by
this lesson's author. 100 periods choose the setting; the other 100 score it.
"""
import csv
import math
from collections import Counter

import regex

from agnews import WORK, group_ids, load_rows, split_rows
from text_rules import repair

LISTED = frozenset(
    """mr mrs ms dr prof st jr sr gen gov sen rep col lt capt inc corp co cos ltd no vs dept
    jan feb mar apr aug sept oct nov dec u.s u.n u.k a.m p.m e.g i.e d.c""".split()
)
BEFORE = regex.compile(r"[^\s(\"“‘/-]*$")          # the characters attached to this period


def ends_sentence(text, i, abbreviations):
    """text[i] is a period. True if this rule ends the sentence there."""
    after = text[i + 1:].lstrip("\"”’')")
    if after and not after[0].isspace():              # 8.30, U.S., the first dots of ...
        return False
    following = after.lstrip().lstrip("\"“‘'(")
    if following[:1].islower():
        return False
    before = BEFORE.search(text[:i]).group().casefold()
    is_initial = len(before) == 1 and before.isalpha()
    return not (before in abbreviations or is_initial)


def one_space(text):
    return " ".join(repair(text).split())


def count_words_before_periods(texts):
    """For each word: how often a period follows it, and how often it does not."""
    with_period, without = Counter(), Counter()
    for text in texts:
        for token in one_space(text).casefold().split():
            token = token.strip("\"“”‘’'(),:;!?-")
            if token.endswith(".") and not token.endswith(".."):
                with_period[token[:-1]] += 1
            elif token and not token.endswith("."):
                without[token] += 1
    return with_period, without


def learned_list(with_period, without, share, at_least=50):
    return {w for w, n in with_period.items()
            if n >= at_least and w[-1:].isalpha() and n / (n + without[w]) >= share}


def score(rule, cases):
    said = [rule(text, i) for text, i, _ in cases]
    true = [y for _, _, y in cases]
    hit = sum(s and y for s, y in zip(said, true))
    return hit, sum(said), sum(true)


def wilson(k, n, z=1.96):
    if n == 0:
        return float("nan"), float("nan")
    p, d = k / n, 1 + z * z / n
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    middle = (p + z * z / (2 * n)) / d
    return middle - half, middle + half


if __name__ == "__main__":
    text, _ = load_rows()
    side = split_rows(group_ids())
    cases = {"tune": [], "score": []}
    with open("period_labels.csv", newline="") as f:
        for row in csv.DictReader(f):
            cases[row["part"]].append(
                (one_space(text[int(row["row"])]), int(row["offset"]), row["ends_sentence"] == "1"))

    with_period, without = count_words_before_periods(text[r] for r in side["pool"])
    print("tune: smallest share of uses with a period, for the learned list")
    best = None
    for share in (0.5, 0.6, 0.7, 0.8, 0.9, 0.95):
        names = learned_list(with_period, without, share)
        hit, said, true = score(lambda t, i: ends_sentence(t, i, names), cases["tune"])
        f1 = 2 * hit / (said + true)
        print(f"  {share:.2f}   {len(names):3d} words   precision {hit}/{said}   recall {hit}/{true}")
        if best is None or f1 >= best[0]:
            best = f1, share
    chosen = learned_list(with_period, without, best[1])
    print(f"chosen share: {best[1]}\n")

    rules = {
        "every period": lambda t, i: True,
        "period, space, no small letter": lambda t, i: ends_sentence(t, i, ()),
        "+ listed abbreviations": lambda t, i: ends_sentence(t, i, LISTED),
        "+ learned abbreviations": lambda t, i: ends_sentence(t, i, chosen),
        "+ both lists": lambda t, i: ends_sentence(t, i, chosen | LISTED),
    }
    for part in ("tune", "score"):
        print(f"{part} (100 periods)              precision       95%          recall        95%")
        for name, rule in rules.items():
            hit, said, true = score(rule, cases[part])
            p, r = wilson(hit, said), wilson(hit, true)
            print(f"{name:31s} {hit:2d}/{said:<3d} = {hit / said:.2f}  {p[0]:.2f}-{p[1]:.2f}"
                  f"   {hit:2d}/{true} = {hit / true:.2f}  {r[0]:.2f}-{r[1]:.2f}")
        print()

    print("word      with a period   without   share")
    for w in ("inc", "corp", "sept", "calif", "st", "no", "said", "monday"):
        a, b = with_period[w], without[w]
        print(f"{w:8s} {a:14,d} {b:9,d}   {a / (a + b):.2f}")
    print("\nlearned but not listed:", ", ".join(sorted(chosen - LISTED)))
    print("listed but not learned:", ", ".join(sorted(LISTED - chosen)))
