"""Every number that the lesson works out by hand."""
from math import log

import numpy as np

print("1. best score when a share q of the things looks the same after every quarter turn")
for q in (0, .1, .2, .5, 1):
    print(f"   q = {q:.1f}: best score {1 - 3 * q / 4:.3f}, lowest loss {q * log(4):.3f}")

print("2. one print in four turns: scores, shares, loss")
z = np.array([2.0, 0.5, 1.0, 0.0]); p = np.exp(z) / np.exp(z).sum()
print("   scores", z, " shares", p.round(2), f" loss when 'not turned' is right {-log(p[0]):.2f}")
print("   push on the scores, p - y:", (p - np.eye(4)[0]).round(2))
p = np.array([.97, .01, .01, .01]); print("   nearly solved: loss", round(-log(.97), 3), " p - y:", (p - np.eye(4)[0]).round(2))

print("3. where on the lens is the patch? green is the smaller copy, by 1 part in 64")
for name, fringe in (("A", (-2, 0)), ("B", (1, 1))):
    print(f"   patch {name}: the other colours lie {fringe} pixels from green, so it sits at {tuple(64 * d for d in fringe)} from the centre")

print("4. the repair: take away the part along (-1, 2, -1)")
a = np.array([-1, 2, -1.0]); B = np.eye(3) - np.outer(a, a) / (a @ a)
for name, v in (("green", (0, 1, 0)), ("magenta", (1, 0, 1)), ("white", (1, 1, 1)), ("blue", (0, 0, 1))):
    print(f"   {name:8}{v} -> {(B @ v).round(2) + 0.0}")

print("5. one grey picture, two paints: amber in 3 of 4 cases, blue in 1 of 4")
amber, blue = np.array([.75, .53, .22]), np.array([.25, .47, .78])
mean = .75 * amber + .25 * blue
print("   the average:", mean.round(3), " error of the average", round(.75 * ((amber - mean)**2).sum() + .25 * ((blue - mean)**2).sum(), 3),
      " error of always amber", round(.25 * ((amber - blue)**2).sum(), 3))
print("   as a choice: shares 0.75 and 0.25, loss", round(-(.75 * log(.75) + .25 * log(.25)), 3))

print("6. best score of the paint exam when a share s of the things has its usual paint")
for s in (0, .5, .9):
    top = s + (1 - s) / 4; rest = (1 - s) / 4
    print(f"   s = {s:.1f}: best score {top:.3f}, lowest loss {-(top * log(top) + 3 * rest * log(rest)):.3f}")
