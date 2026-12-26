"""The wool shop by hand: stand-ins, weights, the club, one snippet against ten."""
import numpy as np

from rules import averages, linear_form, nearest_average, unit

np.set_printoptions(suppress=True)
line = np.linspace(0, 10, 100001)

x = np.array([1., 2., 9.])
print("Stand-in a for the numbers 1, 2, 9")
for name, cost in (("squared distance", lambda gap: (gap ** 2).sum(-1)),
                   ("plain distance", lambda gap: abs(gap).sum(-1)),
                   ("largest distance", lambda gap: abs(gap).max(-1))):
    at = line[cost(line[:, None] - x).argmin()]
    print(f"  {name:17s} best at {at:.2f}, cost {cost(at - x):.2f}")
print(f"  squared distance at 2: {((2 - x) ** 2).sum():.0f} = {((4 - x) ** 2).sum():.0f} + 3 * (4 - 2)^2")

nora, tom = np.array([[9., 2], [8, 3], [7, 1]]), np.array([[1., 8], [2, 9], [3, 7]])
c = averages(np.vstack([nora, tom]), np.repeat([0, 1], 3), 2)
w, b = linear_form(c)
loose = np.array([[6., 5]])
print("\nTwo knitters: redness, lightness")
for n, name in enumerate(("Nora", "Tom")):
    print(f"  {name:5s} average {c[n]}, weights {w[n]}, bias {b[n]:.0f}: score {(loose @ w[n] + b[n])[0]:.0f}, squared distance {-nearest_average(loose, c)[0, n]:.0f}")

print("\nCosine: the snippets (6, 0) and (0, 1)")
two = np.array([[6., 0], [0, 1]])
for name, a in (("average first, then scale", unit(two.mean(0))), ("scale first, average, scale", unit(unit(two).mean(0)))):
    print(f"  {name:28s} direction {np.degrees(np.arctan2(a[1], a[0])):4.1f} degrees, sum of cosines {(unit(two) @ a).sum():.3f}")

club, uma = np.array([[9., 4], [1, 10]]), np.array([[5., 6]])
stand = np.vstack([club.mean(0), uma])
print("\nThe club knits red (9, 4) and white (1, 10); Uma knits pink")
print("  the club's own red snippet: squared distance to the club's average", -nearest_average(club[:1], stand)[0, 0],
      "to Uma", -nearest_average(club[:1], stand)[0, 1])

p = np.array([[.9, .1], [.5, .5]])
s = line[1:-1] / 10
recipe = np.stack([s, 1 - s], 1)
kl = lambda a, b: (a * np.log(a / b)).sum(-1)
print("\nTwo recipes, 90% and 50% red wool")
for name, cost in (("KL(example, stand-in)", kl(p[0], recipe) + kl(p[1], recipe)), ("KL(stand-in, example)", kl(recipe, p[0]) + kl(recipe, p[1]))):
    print(f"  {name}: best at {100 * s[cost.argmin()]:.1f}% red, cost {cost.min():.4f}")
