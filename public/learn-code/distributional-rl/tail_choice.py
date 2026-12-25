"""Choosing by the worst share c of returns: every rule by crack count, the fresh question, and a budget."""
from itertools import product

import numpy as np
from kiln import BOLD, CRACK, GAMMA, PLAIN, SALES, exact_law, law, mean, worst_share


def rule(bits):
    """bits[k] is the glaze after k cracks; the last entry also covers more cracks."""
    return lambda cracks: bits[min(cracks, len(bits) - 1)]


def best_plan(c, longest=8):
    """Try all 2^longest rules. The first best one in the list wins a tie."""
    return max(product((PLAIN, BOLD), repeat=longest), key=lambda bits: worst_share(exact_law(rule(bits)), c))


def fresh_answer(c):
    """Standing in front of a fired pot, forget the past and ask about the rest of the job only."""
    return max((PLAIN, BOLD), key=lambda glaze: worst_share(law(*SALES[glaze]), c))


def shortfall(budget, depth=40):
    """Smallest average of max(budget - return, 0) from raw. The budget travels with the pot."""
    if depth == 0:
        return max(budget, 0.0)
    left = (budget + 1) / GAMMA                         # what is still needed, in the next step's money
    sale = min(sum(p * max(left - v, 0) for v, p in zip(*SALES[glaze])) for glaze in SALES)
    return GAMMA * ((1 - CRACK) * sale + CRACK * shortfall(left, depth - 1))


def glaze_for(budget):
    """The glaze at fired with the smaller average shortfall."""
    return min(SALES, key=lambda glaze: sum(p * max(budget - v, 0) for v, p in zip(*SALES[glaze])))


def main():
    name = {PLAIN: "plain", BOLD: "bold"}
    print("worst half (c = 0.5) at fired: " +
          ", ".join(f"{name[g]} {worst_share(law(*SALES[g]), 0.5):.0f}" for g in SALES))
    print("\nwhole job from raw, c = 0.5             mean   worst half   chance of a loss")
    plan = best_plan(0.5)
    for text, bits in (("always plain", (PLAIN,)), ("always bold", (BOLD,)), ("best of all 256 rules", plan)):
        z = exact_law(rule(bits))
        print(f"  {text:32s} {mean(z):8.3f} {worst_share(z, 0.5):10.4f} {z[1][z[0] < 0].sum():12.3f}")
    print("  the best rule after 0, 1, 2 ... cracks:", ", ".join(name[g] for g in plan))
    print("  asked afresh in front of a fired pot:  ", name[fresh_answer(0.5)])

    print("\nbest rule by share c")
    for c in (0.1, 0.25, 0.5, 0.75, 1.0):
        bits = best_plan(c)
        print(f"  c = {c:4.2f}: {' '.join('PB'[g] for g in bits)}   worst share {worst_share(exact_law(rule(bits)), c):7.3f}"
              f"   asked afresh: {name[fresh_answer(c)]}")

    grid = np.round(np.arange(-5, 8.001, 0.01), 2)
    score = [budget - shortfall(budget) / 0.5 for budget in grid]
    budget = grid[int(np.argmax(score))]
    print(f"\nbudget method, c = 0.5: best budget {budget:.2f}, worst half {max(score):.4f}")
    for cracks in range(4):
        budget = (budget + 1) / GAMMA
        print(f"  after {cracks} cracks the budget is {budget:5.2f}: {name[glaze_for(budget)]}")


if __name__ == "__main__":
    main()
