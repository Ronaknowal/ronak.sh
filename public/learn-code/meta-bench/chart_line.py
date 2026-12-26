"""On which line of a chart do two readers show their difference? Exact sums, standard library only.

Run: python -B chart_line.py
A reader of skill s names the right one of `ways` signs on a line of hardness b with the chance
    p = 1/ways + (1 - 1/ways) / (1 + exp(b - s)).
"""
from math import exp, lgamma, log, sqrt

GAP = 0.4           # difference in skill; change it
ANSWERS = 750       # answers of each reader; change it


def chance(skill, hardness, ways=5):
    return 1 / ways + (1 - 1 / ways) / (1 + exp(hardness - skill))


def binomial(n, p):
    """Chance of 0, 1, ..., n right answers."""
    return [exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) + k * log(p) + (n - k) * log(1 - p)) for k in range(n + 1)]


def compare(weak, strong, n):
    """Chances that the stronger reader is ahead, that it is behind, and that its lead is settled:
    more than 1.96 standard errors, with the errors worked out from the two scores."""
    ahead = behind = settled = 0
    left, right = binomial(n, weak), binomial(n, strong)
    for a, chance_a in enumerate(left):
        for b, chance_b in enumerate(right):
            both = chance_a * chance_b
            if b < a:
                behind += both
            elif b > a:
                ahead += both
                if (b - a) / n > 1.96 * sqrt((a * (n - a) + b * (n - b)) / n ** 3):
                    settled += both
    return ahead, behind, settled


def best_score(ways):
    """The score at which each answer tells most about a small difference in skill."""
    return (1 + sqrt(1 + 8 / ways)) / 4


def answers_needed(score, ways):
    """How many answers this line needs for what one answer tells on the best line."""
    told = lambda p: (p - 1 / ways) ** 2 * (1 - p) / p
    return told(best_score(ways)) / told(score)


if __name__ == "__main__":
    print("middle hardness   weaker  stronger   ahead  behind  settled")
    for hardness in (1.386, 0, -1.386, -2.944, -4.595):
        weak, strong = chance(-GAP / 2, hardness), chance(GAP / 2, hardness)
        print(f"{hardness:15.2f}   {weak:.3f}    {strong:.3f}    " + "   ".join(f"{x:.3f}" for x in compare(weak, strong, ANSWERS)))
    for ways in (5, 20):
        row = "  ".join(f"{score:.0%}: {answers_needed(score, ways):.1f}" for score in (0.3, 0.5, 0.8, 0.9, 0.95, 0.98, 0.99))
        print(f"{ways} ways, best score {best_score(ways):.3f}; answers needed, best line = 1:  {row}")
