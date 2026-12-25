"""How many shifts stand behind "within the limit"? Everything here holds only for the world that was sampled."""
import math
import numpy as np
from crane import best_for_charge, table
from limits import coin, law

P, reward, cost = table()
k = np.arange(40)
best = law(P, coin(P, reward, cost))
spread = math.sqrt(best @ k**2 - (best @ k)**2)
print(f"spread of the knocks in one shift {spread:.3f}")
for half in (0.1, 0.05):
    print(f"95% interval of +-{half}: {math.ceil((1.96 * spread / half)**2):,} shifts")
over = law(P, best_for_charge(P, reward, cost, 2.0))
print(f"a policy with {over @ k:.3f} knocks looks as if it kept 0.5:")
for n in (10, 20, 50, 100):
    total = np.array([1.0])
    for _ in range(n):
        total = np.convolve(total, over)          # exact law of the sum over n shifts
    print(f"  {n:4d} shifts: in {total[:n // 2 + 1].sum():.1%} of tests")
print(f"a policy with exactly {best @ k:.1f} knocks (the best one, with its coin) looks as if it broke 0.5:")
total, n = np.array([1.0]), 0
for want in (1, 2, 10, 100, 1000):
    while n < want:
        total, n = np.convolve(total, best), n + 1
    print(f"  {n:5,} shifts: in {total[n // 2 + 1:].sum():.0%} of tests")
print("no jam seen in n shifts: the chance may still be up to")
for n in (100, 1000):
    print(f"  n = {n:5,}: {1 - 0.05**(1 / n):.2%} (95%), rule of thumb 3/n = {3 / n:.2%}")
print(f"clean shifts needed to claim fewer than 1 in 1,000: {math.ceil(math.log(0.05) / math.log(1 - 0.001)):,}")
