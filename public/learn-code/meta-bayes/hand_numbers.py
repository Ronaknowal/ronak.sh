"""Small sums of the lesson: one maker, no training."""
import numpy as np
from scipy.stats import norm, t as student
from clocks import DAYS, READINGS, SPREAD, WOBBLE

E95 = norm.ppf(0.975)

print("Three readings alone, no book: Student curve with 2 degrees of freedom")
factor, real = np.sqrt(DAYS + DAYS**2 / READINGS), student(2)
mean_spread = WOBBLE * np.sqrt(np.pi) / 2                      # of three readings
rng = np.random.default_rng(4)
x = rng.normal(0, WOBBLE, (400_000, 3))
s = x.std(1, ddof=1) * factor
miss = rng.normal(0, WOBBLE * np.sqrt(DAYS), len(x)) - DAYS * x.mean(1)
print(f"  mean width {2 * real.ppf(.975) * mean_spread * factor:.0f} minutes, cover {np.mean(np.abs(miss / s) < real.ppf(.975)):.1%}, "
      f"mean log score {np.mean(real.logpdf(miss / s) - np.log(s)):.2f}")
book = np.sqrt((DAYS * SPREAD)**2 + DAYS * WOBBLE**2)
print(f"  no readings, only the book: width {2 * E95 * book:.0f} minutes, mean log score {-np.log(book) - .5 * np.log(2 * np.pi) - .5:.2f}")
for name, stated in (("belief", 1020), ("one answer", 120)):
    print(f"  {name}: width {2 * E95 * np.sqrt(stated):.0f}, mean log score {-.5 * np.log(2 * np.pi * stated) - 1020 / (2 * stated):.2f}")

print("Two shops, readings 2, 3, 4, one answer 67.5")
for size in (2, 0.2):
    sd = np.sqrt(DAYS**2 * size**2 / 4 + DAYS * size**2)
    print(f"  both spreads {size}: spread of the result {sd:.1f}, range {67.5 - E95 * sd:.0f} to {67.5 + E95 * sd:.0f}")

print("One step of 3/4 of the way: the belief before for which it is the middle (its spread, wobble 2)")
for k in (1, 3, 10):
    print(f"  {k:2d} readings: spread {WOBBLE * np.sqrt(3 / k):.2f}; right share for spread 2: {k / (k + 1):.2f}")

print("Exact belief, cover for clocks with one given habit")
for habit in (0, 2, 4, 6):
    sd = np.sqrt(DAYS**2 * 0.75**2 * WOBBLE**2 / READINGS + DAYS * WOBBLE**2)
    off, half = DAYS * 0.25 * habit, E95 * np.sqrt(1020)
    print(f"  habit {habit}: {norm.cdf((half - off) / sd) - norm.cdf((-half - off) / sd):.1%}")
print(f"  habits beyond 4: {2 * norm.sf(2):.1%} of the clocks")
print(f"Mean of three readings: spread over clocks {np.sqrt(SPREAD**2 + WOBBLE**2 / READINGS):.2f}")
