"""Recompute every number the Data Annotation lesson states, and check that no
practice answer is a reachable state of the judgment board.

Run: python -B numbers-check.py   (needs scikit-learn for the kappa cross-check)
"""
from fractions import Fraction as F
from itertools import product

from sklearn.metrics import cohen_kappa_score

checks = []


def check(name, ok):
    checks.append((name, bool(ok)))
    print(("ok   " if ok else "FAIL ") + name)


def stats(pairs):
    """pairs: list of (a, b) labels with abstentions already removed."""
    n = len(pairs)
    if not n:
        return None
    cats = sorted({c for p in pairs for c in p})
    matches = sum(a == b for a, b in pairs)
    a_counts = {c: sum(a == c for a, _ in pairs) for c in cats}
    b_counts = {c: sum(b == c for _, b in pairs) for c in cats}
    po = F(matches, n)
    pe = F(sum(a_counts[c] * b_counts[c] for c in cats), n * n)
    kappa = (po - pe) / (1 - pe) if pe < 1 else None
    return po, pe, kappa


# section 3 and the lab's starting board
A = list("UURRUR")
B = list("URRRUU")
check("agreements on messages 1, 3, 4, 5", [i + 1 for i in range(6) if A[i] == B[i]] == [1, 3, 4, 5])
matrix = [[sum(a == r and b == c for a, b in zip(A, B)) for c in "UR"] for r in "UR"]
check("matrix [[2,1],[1,2]]", matrix == [[2, 1], [1, 2]])
po, pe, k = stats(list(zip(A, B)))
check("po = 4/6 = 2/3, pe = 1/2, kappa = 1/3", (po, pe, k) == (F(2, 3), F(1, 2), F(1, 3)))
check("pe = (3*3 + 3*3)/36", F(3 * 3 + 3 * 3, 36) == pe)
check("chance blocks 1/4 + 1/4", F(1, 2) * F(1, 2) == F(1, 4))
check("sklearn agrees on 1/3", abs(cohen_kappa_score(A, B) - 1 / 3) < 1e-12)
# board initial rows (A, B, C) and majority proposals
board = [["U", "U", "U"], ["U", "R", "U"], ["R", "R", "R"], ["R", "R", "R"], ["U", "U", "R"], ["R", "U", "R"]]
check("board A, B columns equal the section 3 sequences", [r[0] for r in board] == A and [r[1] for r in board] == B)


def majority(votes):
    votes = [v for v in votes if v]
    u = votes.count("U")
    return "U" if 2 * u > len(votes) else "R" if 2 * (len(votes) - u) > len(votes) else ""


check("U,U,R proposes U; U,R,abstain has none", majority(["U", "U", "R"]) == "U" and majority(["U", "R", ""]) == "")
# lab walkthrough: set A on message 2 to R
A2 = A.copy(); A2[1] = "R"
check("A message 2 -> R gives kappa 2/3 with po 5/6", stats(list(zip(A2, B))) == (F(5, 6), F(1, 2), F(2, 3)))
# undefined case
check("all R: po = 1, pe = 1, kappa undefined", stats([("R", "R")] * 6) == (1, 1, None))
# section 2 figure: A U, B R, C U -> majority U, 2 of 3
check("figure majority U with 2 of 3", majority(["U", "R", "U"]) == "U")

# practice 1: moderation, rows P, columns Q, order Allow, Remove, Escalate
M = [[5, 0, 0], [1, 2, 0], [1, 0, 1]]
P, Q = [], []
for i, row in enumerate(M):
    for j, count in enumerate(row):
        P += ["ARE"[i]] * count
        Q += ["ARE"[j]] * count
pp = stats(list(zip(P, Q)))
check("practice 1: po 8/10, pe 43/100, kappa 37/57", pp == (F(8, 10), F(43, 100), F(37, 57)))
check("practice 1: P counts 5,3,2; Q counts 7,2,1", [P.count(c) for c in "ARE"] == [5, 3, 2] and [Q.count(c) for c in "ARE"] == [7, 2, 1])
check("practice 1: sklearn 0.649", round(cohen_kappa_score(P, Q), 3) == 0.649)

# leak check: every reachable (A, B) board, abstentions included
reach_pe, reach_k, reach_po = set(), set(), set()
for a in product("UR-", repeat=6):
    for b in product("UR-", repeat=6):
        pairs = [(x, y) for x, y in zip(a, b) if x != "-" and y != "-"]
        s = stats(pairs)
        if s:
            reach_po.add(s[0]); reach_pe.add(s[1])
            if s[2] is not None:
                reach_k.add(s[2])
check("practice 1 pe 43/100 is not reachable on the board", F(43, 100) not in reach_pe)
check("practice 1 kappa 37/57 is not reachable on the board", F(37, 57) not in reach_k)
print("note: practice 1 po 4/5 is reachable on the board (n = 5, four agreements):", F(4, 5) in reach_po,
      "- a different context; the board has two categories and at most six pairs")
print(f"{sum(ok for _, ok in checks)}/{len(checks)} checks ok")
