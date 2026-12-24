"""How many decided prompts does a test need? Exact sums, no simulation."""
from math import comb

from score_sheet import wilson


def finds(share, n):
    """Chance that the 95% interval leaves out one half, if the true share is `share`."""
    total = 0.0
    for k in range(n + 1):
        low, high = wilson(k, n)
        if low > 0.5 or high < 0.5:
            total += comb(n, k) * share ** k * (1 - share) ** (n - k)
    return total


sizes = (22, 44, 88, 176)
print("true share   " + "".join(f"{n:>8d}" for n in sizes) + "   decided prompts")
for share in (0.60, 0.68, 0.80):
    print(f"   {share:.0%}       " + "".join(f"{finds(share, n):8.0%}" for n in sizes))
