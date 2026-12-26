"""The loose leaf and the album, by hand: nine shares, three sums, the dial, and a third leaf."""
import numpy as np
from vote import average_rule, shares, squared_distance, vote

names = ["ivy", "lilac", "maple"]
album = np.array([[8, 10], [7, 9], [1, 6], [1, 8], [2, 9], [3, 8], [9, 10], [8, 11], [9, 12]], float)
labels = np.repeat([0, 1, 2], 3)
leaf = np.array([[2, 6.]])

d = squared_distance(leaf, album)
print("squared distances", *d[0].astype(int))
print("shares at tau = 4 ", *(f"{a:.3f}" for a in shares(-d, 4)[0]))
print("to the averages   ", *(f"{x:.2f}" for x in -average_rule(leaf, album, labels, 3)[0]))
for tau in (1, 2, 4, 10, 100):
    p = vote(-d, labels, 3, tau)[0]
    print(f"tau {tau:3d}: " + "  ".join(f"{n} {x:.3f}" for n, x in zip(names, p)) + f"  -> {names[p.argmax()]}")

low, high = 1.0, 10.0                                   # the dial setting at which the answer changes
for _ in range(50):
    middle = (low + high) / 2
    ahead = vote(-d, labels, 3, middle)[0]
    low, high = (middle, high) if ahead[0] > ahead[1] else (low, middle)
print(f"ivy and lilac are level at tau = {low:.4f}")

print("\nOne leaf of each kind, loose leaf (4, 8). Each measurement counts by how much it varies on the page.")
for third in ([8, 6], [3, 14]):
    page, asked = np.array([[2, 7], [5, 5], third], float), np.array([4, 8.])
    varies, gaps = page.var(0, ddof=1), (asked - page) ** 2
    print(f"C at {tuple(third)}: plain {gaps.sum(1).astype(int)}, variances {varies.round(2)}, weighted {(gaps @ varies).round(1)}")
