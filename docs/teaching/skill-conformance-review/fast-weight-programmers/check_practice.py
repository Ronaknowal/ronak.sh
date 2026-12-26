"""python -B check_practice.py : works out every answer and every hint of the practice section."""
import os, sys
from math import log2
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
CODE = os.path.join(HERE, "../../../../public/learn-code/fast-weights")
sys.path.insert(0, CODE)
from club import add, bleed_matrix, correct, least_squares, missing, read, rule_evenings

a = np.array
print("1", np.outer([2, 1], [1, 0, 0]) + np.outer([4, -2], [0, 0, 1]), (np.outer([2, 1], [1, 0, 0]) + np.outer([4, -2], [0, 0, 1])) @ [.5, 0, .5])
k = a([[1, 0, 0], [.3, np.sqrt(1 - .09), 0], [0, 0, 1]]); v = a([[5, 0], [0, 10], [4, 4]])
print("2", (v.T @ k @ k.T).T.round(3))
print("3 numbers", [n for n in range(1, 50) if n * 40 < 256][-1], "one loudspeaker", [n for n in range(1, 50) if n * 33 < 32],
      "bits", [n for n in range(1, 400) if 40 * n < 256 * log2(n + 1)][-1])
print("4 A 1 (share of a single line), B 0, C", .5, round(.5 * .99 ** 100, 3), round(.99 ** 100, 3))

D = 8
def evening(seed, pairs, bleed, noise=0.0, count=4000):
    x, v, _ = rule_evenings(np.random.default_rng(seed), count, pairs + 4, D, bleed=bleed, noise=noise)
    return x[:, :pairs], v[:, :pairs], x[:, pairs:], v[:, pairs:]
B = np.linalg.inv(bleed_matrix(.6, D))
for bleed in (.6, .5, .3, .1):
    x, v, q, t = evening(71, 16, bleed)
    print("5 bleed", bleed, "writer made for .6", round(missing(read(correct(x @ B.T, v), q @ B.T), t), 3), "raw", round(missing(read(correct(x, v), q), t), 3))

one, two = a([1, 0.]), a([.8, .6])
def lap(W, order):
    for key, wish in order: W = W + (wish - W @ key) * key
    return W
for name, order in (("1 then 2", [(one, 2), (two, 1)]), ("2 then 1", [(two, 1), (one, 2)])):
    W = lap(np.zeros(2), order); far = W
    for _ in range(60): far = lap(far, order)
    print("7", name, W.round(3), "after many laps", far.round(3))
third = a([-.6, .8])
for name, order in (("1 2 3", [(one, 2), (two, 1), (third, 1)]), ("3 2 1", [(third, 1), (two, 1), (one, 2)])):
    W = np.zeros(2)
    for _ in range(200): W = lap(W, order)
    print("7 three voices", name, W.round(3))

def run(schedule, pairs=64, seed=72):
    x, v, q, t = evening(seed, pairs, 0, 1.0)
    desk = np.zeros((len(x), 4, D))
    out = {}
    for i in range(pairs):
        desk = correct(x[:, i:i + 1], v[:, i:i + 1], schedule(i), desk)
        if i + 1 in (4, 16, 64): out[i + 1] = round(missing(read(desk, q), t) - 1, 3)
    return out
def best():
    e, bs = 1.0, []
    for _ in range(64):
        b = (e / D) / (e / D + 1 / (D - 2)); bs.append(b)
        e = e * (1 - (2 * b - b * b) / D) + b * b / (D - 2)
    return bs
bs = best()
for name, s in (("1", lambda i: 1.0), (".2", lambda i: .2), (".3", lambda i: .3), ("1/t", lambda i: 1 / (i + 1)), ("8/(8+t)", lambda i: 8 / (9 + i)),
                ("8/(16+t)", lambda i: 8 / (16 + i)), ("best", lambda i: bs[i])):
    print("8", name, run(s))
print("8 best strengths at pairs 1, 16, 64:", [round(bs[i], 3) for i in (0, 15, 63)])
x, v, q, t = evening(72, 64, 0, 1.0)
print("8 ridge", round(missing(read(least_squares(x, v, penalty=8), q), t) - 1, 3))
