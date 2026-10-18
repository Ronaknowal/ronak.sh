"""Compose finite stochastic maps; compare copying one draw with two independent draws."""
from fractions import Fraction as Q
import sys

sys.stdout.reconfigure(encoding="utf-8")  # print symbols such as ∘ and ⊆ on any console


def then(first, second):
    """Row-stochastic matrices: first: X -> Y, then second: Y -> Z (stored product first·second)."""
    assert len(first[0]) == len(second)
    return [[sum(first[x][y] * second[y][z] for y in range(len(second)))
             for z in range(len(second[0]))] for x in range(len(first))]


def show(matrix):
    return [[str(v) for v in row] for row in matrix]


# kappa keeps a bit with probability 3/4 and flips it with probability 1/4.
kappa = [[Q(3, 4), Q(1, 4)], [Q(1, 4), Q(3, 4)]]
two_stage = then(kappa, kappa)
print("kappa then kappa:", show(two_stage), " rows sum to", [sum(r) for r in two_stage])

# A coin with chance p of 1: copy one draw, or draw twice independently.
p = Q(2, 5)
marginal = [1 - p, p]
copied = [[1 - p, Q(0)], [Q(0), p]]
independent = [[a * b for b in marginal] for a in marginal]
print("copied joint:", show(copied))
print("independent joint:", show(independent))
for joint in (copied, independent):
    assert [sum(row) for row in joint] == marginal                       # first marginal
    assert [sum(row[j] for row in joint) for j in range(2)] == marginal  # second marginal
print("disagreement: copied", copied[0][1] + copied[1][0], " independent", independent[0][1] + independent[1][0])

# Bayes reversal depends on the prior and is not an inverse channel.
evidence = then([marginal], kappa)[0]
reverse = [[marginal[x] * kappa[x][y] / evidence[y] for x in range(2)] for y in range(2)]
print("output distribution:", [str(v) for v in evidence])
print("Bayes reverse kappa†:", show(reverse))
print("kappa then kappa†:", show(then(kappa, reverse)), "(not the identity)")
