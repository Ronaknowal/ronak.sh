"""A made-up language small enough to list, so that every probability can be computed exactly.

A sentence has seven words: number, adjective, noun, verb, number, adjective, noun, for example
'two small cats see one red bird'. Three rules tie the words together: the noun agrees with
its number, the verb agrees with the first number, and the two nouns are different animals.
Adjectives lean towards some animals. There are 432 sentences.
"""
import itertools

import numpy as np

ANIMALS = ["cat", "dog", "bird"]
ADJECTIVES = ["small", "old", "red"]
WORDS = ["one", "two"] + ADJECTIVES + ["cat", "dog", "bird", "cats", "dogs", "birds"] + ["sees", "hears", "see", "hear"]
K, L = len(WORDS), 7
MASK = K                                             # one extra symbol, never predicted
SLOTS = ["number", "adjective", "noun", "verb", "number", "adjective", "noun"]

P_ANIMAL = [0.5, 0.3, 0.2]
P_ADJ = [[0.6, 0.3, 0.1], [0.3, 0.6, 0.1], [0.3, 0.1, 0.6]]   # rows: cat, dog, bird
P_VERB = [0.6, 0.4]                                           # see, hear
_id = {w: i for i, w in enumerate(WORDS)}


def build():
    """Every sentence as token ids, with its probability."""
    rows, probs = [], []
    for n1, a1, s1, v, n2, a2, s2 in itertools.product(range(2), range(3), range(3), range(2), range(2), range(3), range(3)):
        if s1 == s2:
            continue
        p = 0.5 * P_ANIMAL[s1] * P_ADJ[s1][a1] * P_VERB[v] * 0.5
        p *= P_ANIMAL[s2] / (1 - P_ANIMAL[s1]) * P_ADJ[s2][a2]
        s = "s" if n1 else ""
        verb = [["sees", "hears"], ["see", "hear"]][n1][v]
        words = [["one", "two"][n1], ADJECTIVES[a1], ANIMALS[s1] + s, verb,
                 ["one", "two"][n2], ADJECTIVES[a2], ANIMALS[s2] + ("s" if n2 else "")]
        rows.append([_id[w] for w in words])
        probs.append(p)
    return np.array(rows), np.array(probs)


SENTENCES, P = build()
ENTROPY = float(-(P * np.log2(P)).sum())             # bits per sentence
INDEX = {tuple(s): i for i, s in enumerate(SENTENCES.tolist())}


def text(ids):
    return " ".join("____" if i == MASK else WORDS[i] for i in ids)


def rules_broken(ids):
    """Which of the three rules a seven-word string breaks (or 'word in the wrong slot')."""
    w = [WORDS[i] for i in ids]
    slots = [WORDS[:2], ADJECTIVES, WORDS[5:11], WORDS[11:], WORDS[:2], ADJECTIVES, WORDS[5:11]]
    if any(word not in allowed for word, allowed in zip(w, slots)):
        return ["wrong slot"]
    broken = []
    if (w[0] == "two") != w[2].endswith("s") or (w[4] == "two") != w[6].endswith("s"):
        broken.append("noun and number")
    if (w[0] == "two") != (w[3] in ("see", "hear")):
        broken.append("verb and number")
    if w[2].rstrip("s") == w[6].rstrip("s"):
        broken.append("same animal twice")
    return broken


SUBSETS = [tuple(bool(b >> i & 1) for i in range(L)) for b in range(2 ** L)]   # True = hidden


def ideal_table():
    """The best possible denoiser. For every set of hidden slots b and sentence s, an array
    [b, s, slot] with log2 of the true probability of the right word in each hidden slot, given
    the visible words (0 where the slot is visible)."""
    table = np.zeros((2 ** L, len(P), L))
    for b, hidden in enumerate(SUBSETS):
        visible = [i for i in range(L) if not hidden[i]]
        groups = {}
        for i, s in enumerate(SENTENCES):
            groups.setdefault(tuple(s[visible]), []).append(i)
        for members in groups.values():
            weight = P[members] / P[members].sum()
            for slot in range(L):
                if hidden[slot]:
                    words = SENTENCES[members, slot]
                    share = np.bincount(words, weights=weight, minlength=K)
                    table[b, members, slot] = np.log2(share[words])
    return table
