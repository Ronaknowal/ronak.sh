"""Recomputes every lab state in Python with maze.py and compares. Run from the repository root."""
import json, subprocess, sys
import numpy as np
sys.path.insert(0, "public/learn-code/model-based-rl")
from maze import *
D = "docs/teaching/skill-conformance-review/model-based-rl-dreamer-muzero-world-models/"
js = json.loads(subprocess.run(["node", D + "dump-model.mjs"], capture_output=True, text=True, check=True).stdout)

def mulberry(seed):
    a = seed
    imul = lambda x, y: (x * y) & 0xFFFFFFFF
    while True:
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = imul(a ^ (a >> 15), a | 1)
        t = ((t + imul(t ^ (t >> 7), t | 61)) & 0xFFFFFFFF) ^ t
        yield (t ^ (t >> 14)) / 2**32

u, s, moves = mulberry(7), S, []
while s != F:
    a = int(4 * next(u)); moves.append([s, a, int(SHUT[s, a])]); s = moves[-1][2]
assert moves == js["evening"]
lines = list({4 * s + a: [s, a, n] for s, a, n in moves}.values())
def night(kind, n, seed):
    Q, u, src = np.zeros((63, 4)), mulberry(seed), lines if kind == "notebook" else moves
    for s, a, t in moves + [src[int(next(u) * len(src))] for _ in range(n)]:
        Q[s, a] = 1 if t == F else GAMMA * Q[t].max()
    p = walk(Q); V = Q.max(1); ok = V[S] > 0 and p[-1] == F
    return [int((V[PLACES] > 0).sum()), bool(ok), len(p) - 1 if ok else -1, V[S]]
n = 0
for d, k, m, *rest in js["night"]:
    w = night(k, m, d); assert w[:3] == rest[:3] and abs(w[3] - rest[3]) < 1e-12, (d, k, m, w, rest); n += 1
for p, e, *got in js["drift"]:
    assert np.allclose(got, [e * sum(p**i for i in range(k)) for k in (5, 10, 30)], atol=1e-9); n += 1
names = dict(none=None, gap=(BEFORE, RIGHT, HEDGE), shut=(S, RIGHT, S), corner=(cell(4, 0), 2, cell(6, 0)), idle=(cell(2, 4), 0, cell(1, 4)))
for k, mend, *got in js["line"]:
    book = SHUT.copy()
    if names[k]: book[names[k][:2]] = names[k][2]
    if k == "gap": book[HEDGE] = WITH_GAP[HEDGE]
    V, Q = plan(book); at, m, pushes = S, 0, 0
    while at != F and m < 60:
        a = Q[at].argmax(); t = SHUT[at, a]; m += 1
        if t != book[at, a]:
            pushes += 1
            if mend: book[at, a] = t; Q = plan(book)[1]
        at = t
    w = [V[S], GAMMA ** (m - 1) if at == F else 0, m, pushes, at == F]
    assert np.allclose(np.array(w, float), np.array(got, float), atol=1e-9), (k, mend, w, got); n += 1
V = plan(SHUT)[0]
for goal, share, *got in js["places"]:
    u, book, wrong = mulberry(3), SHUT.copy(), 0
    for i in PLACES:
        for a in range(4):
            t = SHUT[i, a]; twins = [] if t == F else [j for j in PLACES if j != t and abs(V[j] - V[t]) < 1e-12]
            x, y = next(u), next(u)
            if twins and x < share: book[i, a] = twins[int(y * len(twins))]; wrong += 1
    P, Q = plan(book, goal); at, m = S, 0
    while at != goal and m < 60: at = SHUT[at, Q[at].argmax()]; m += 1
    w = [wrong, P[S], plan(SHUT, goal)[0][S], GAMMA ** (m - 1) if at == goal else 0, m if at == goal else -1]
    assert np.allclose(w, got, atol=1e-9), (goal, share, w, got); n += 1
print("lab states that agree with Python:", n)
