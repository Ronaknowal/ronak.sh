"""The best policy, word by word: values run from the end of an answer back to its first word."""
from math import exp, log

import numpy as np

from phone import ANSWERS, LENGTH, COUNT, END, INDEX, K, LIMIT, REF, TABLE, WORDS, as_gain, ask, fit, text, tilt


def small_tree(tau_ref=1.0):
    """First word: yes or until, 0.5 each. The numbers after END and eight are the scorer's points."""
    chances = {"yes": {"END": (0.8, 1.0), "eight": (0.2, 0.0)}, "until": {"END": (0.5, 0.0), "eight": (0.5, 2.0)}}
    V = {w: tau_ref * log(sum(p * exp(s / tau_ref) for p, s in after.values())) for w, after in chances.items()}
    start = tau_ref * log(sum(0.5 * exp(V[w] / tau_ref) for w in V))
    first = {w: 0.5 * exp((V[w] - start) / tau_ref) for w in V}
    second = {w: {x: p * exp((s - V[w]) / tau_ref) for x, (p, s) in after.items()} for w, after in chances.items()}
    paid = [sum(p * log(p / 0.5) for p in first.values())]
    paid += [first[w] * sum(p * log(p / chances[w][x][0]) for x, p in second[w].items()) for w in V]
    return V, start, first, second, paid


def pool(score, tau_ref):
    """V of every prefix of the pool's answers; `score` holds the scorer's points for the 9,331 answers."""
    V = {}
    for a in reversed(ANSWERS):                                  # long answers first
        points = score[INDEX[a]]
        if len(a) == LIMIT:
            V[a] = points                                        # the fifth word ends the answer
        else:
            last = a[-1] if a else K
            after = [TABLE[last, w] * exp(V[a + (w,)] / tau_ref) for w in range(K)]
            V[a] = tau_ref * log(TABLE[last, END] * exp(points / tau_ref) + sum(after))
    return V


if __name__ == "__main__":
    V, start, first, second, paid = small_tree()
    print("small tree, leash 1")
    print("V after yes %.3f, after until %.3f, at the start %.3f" % (V["yes"], V["until"], start))
    print("first word: yes %.3f, until %.3f" % (first["yes"], first["until"]))
    print("after yes: END %.3f; after until: eight %.3f" % (second["yes"]["END"], second["until"]["eight"]))
    print("KL paid: first word %.3f, after yes %.3f, after until %.3f, together %.3f" % (*paid, sum(paid)))

    score = as_gain(COUNT @ fit(COUNT, *ask(np.random.default_rng(8000), REF, 1000)))
    V = pool(score, 0.5)
    best, value = tilt(score, 0.5)
    print("\nthe pool, leash 0.5")
    print("V at the start: %.6f from the last word back, %.6f from the list of 9,331 answers" % (V[()], value))
    for a in ((), (WORDS.index("yes"),), (WORDS.index("until"),)):
        last = a[-1] if a else K
        now = [TABLE[last, w] * exp((V[a + (w,)] - V[a]) / 0.5) for w in range(K)]
        print("after %-7s" % (text(INDEX[a]) if a else "nothing"), " ".join("%s %.2f>%.2f" % (WORDS[w], TABLE[last, w], now[w]) for w in range(K)))

    # Two things that "no preference" can mean, both at leash 1
    each_word = np.array([-(len(a) + (len(a) < LIMIT)) * log(K + 1) for a in ANSWERS])   # an even chance for every next word
    for name, even in (("an even chance for every next word", each_word), ("an even chance for every answer", np.zeros(len(ANSWERS)))):
        print("%s: %.1f words on average" % (name, tilt(score, 1.0, even)[0] @ LENGTH))
