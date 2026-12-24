"""Five judges on each of 24 prompts, and two equally good systems. How often does a test claim a winner?"""
import random
from math import sqrt

from score_sheet import wilson

PROMPTS, JUDGES, REPEATS = 24, 5, 20_000
T = 2.0687  # 97.5% point of the t distribution with 23 degrees of freedom


def one_test(rng, spread):
    """spread is the a of a Beta(a, a): small means that prompts differ a lot."""
    wins, shares = 0, []
    for _ in range(PROMPTS):
        lean = rng.betavariate(spread, spread)
        votes = sum(rng.random() < lean for _ in range(JUDGES))
        wins += votes
        shares.append(votes / JUDGES)
    low, high = wilson(wins, PROMPTS * JUDGES)
    mean = sum(shares) / PROMPTS
    sd = sqrt(sum((x - mean) ** 2 for x in shares) / (PROMPTS - 1))
    return low > 0.5 or high < 0.5, abs(mean - 0.5) > T * sd / sqrt(PROMPTS)


print("false winners                     as 120 separate votes   averaged by prompt")
for name, spread in (("prompts pull in many directions", 1), ("prompts all alike", 1000)):
    rng = random.Random(7)
    results = [one_test(rng, spread) for _ in range(REPEATS)]
    alone, by_prompt = (sum(column) / REPEATS for column in zip(*results))
    print(f"{name:<32s}  {alone:>10.1%}   {by_prompt:>24.1%}")
