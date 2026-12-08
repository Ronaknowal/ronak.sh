"""Practice leak check: can any combination of lab controls reproduce a practice setup?

Enumerates every reachable state of the labs that share a mechanism with a practice
and reports whether the practice's defining numbers appear together. Run: python -B practice-leak-check.py
"""
import itertools
import math

def grid(lo, hi, step):
    n = round((hi - lo) / step)
    return [round(lo + i * step, 10) for i in range(n + 1)]

close = lambda a, b, tol=1e-9: abs(a - b) < tol
hits = {}

# A: lengths 3 and 9, target shares .4/.6 -> p = 2/3, 1/3. ShareLab: lengths 1..8, p 0..1 step .1.
hits['A'] = [(a, b, p) for a in range(1, 9) for b in range(1, 9) for p in grid(0, 1, .1)
             if b == 3 * a and p > 0 and close(p * a / (p * a + (1 - p) * b), .4)]

# B: masses 9 and 1, alpha .5, budget 16. ExposureLab masses are fixed at 80, 15, 5 or 0.
hits['B'] = []

# D: eta .25. OrderLab: eta 0..1 step .1.
hits['D'] = [e for e in grid(0, 1, .1) if close(e, .25)]

# E: gaps 1.15 and -.42 (clipped mean .575, mean-then-clip .365). ExcessLab: reference 1, proxies 0..3 step .1.
E = []
for a, b in itertools.product(grid(0, 3, .1), repeat=2):
    g = [a - 1, b - 1]
    clipped = (max(g[0], 0) + max(g[1], 0)) / 2
    if close(clipped, .575, 1e-6) or close(max(sum(g) / 2, 0), .365, 1e-6) or any(close(x, 1.15, 1e-6) or close(x, -.42, 1e-6) for x in g):
        E.append((a, b))
hits['E'] = E

# F: start (.75,.25), signals (0, ln 3), c .2. WeightLab: q(A) 0..1 step .1, A signal 0..2 step .01, c 0..1 step .1.
F = []
for q, s, c in itertools.product(grid(0, 1, .1), grid(0, 2, .01), grid(0, 1, .1)):
    if (close(q, .75) or close(q, .25)) and (close(s, math.log(3), 1e-3)):
        F.append((q, s, c))
hits['F'] = F

# H: gv = (2, -1). AlignmentLab: angle -180..180 step 15, magnitude 0..2 step .1 (default sqrt 2).
H = []
for ang in range(-180, 181, 15):
    for m in grid(0, 2, .1) + [math.sqrt(2)]:
        v = (m * math.cos(math.radians(ang)), m * math.sin(math.radians(ang)))
        sA, sB = v[0], -v[0] + v[1]
        if (close(v[0], 2, 1e-6) and close(v[1], -1, 1e-6)) or (close(sA, 2, 1e-6) and close(sB, -3, 1e-6)):
            H.append((ang, m))
hits['H'] = H

# I: four sources, k 3, t (.2,-.1,.4,.5), prediction 5.1314. GaugeFigure: three sources, k 2, t (-.4,.3,.1), r (.2,.3,.5), shift -2..2 step .25.
I = []
for d in grid(-2, 2, .25):
    k = 2 * math.exp(-d)
    t = [x + d for x in (-.4, .3, .1)]
    pred = 1 + k * math.exp(sum(a * b for a, b in zip(t, (.2, .3, .5))))
    if close(k, 3, 1e-3) or close(k, 3 * math.exp(.5), 1e-3) or close(pred, 5.1314, 1e-3):
        I.append(d)
hits['I'] = I

# C and G have no lab: C's numbers (seed 11, 2,048 positions, cursors 1,204/1,187/1,199, 913 buffered)
# and G's (p = .6/.4, q = .8/.2) are checked against the page text by the browser text scan.
for key in sorted(hits):
    print(key, 'LEAK' if hits[key] else 'clean', hits[key][:5])
