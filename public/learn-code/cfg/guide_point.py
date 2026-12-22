"""Guidance at one noisy point, by hand, on the three-class data of mixture_2d.py.

The point x = (0.5, 0) at step 300 is asked for the top class. The programme prints
the class posterior there, the three noise predictions (unconditional, conditional,
guided) and the clean-data guess x0_hat each one implies, and checks two identities:
the guided guess is the unconditional guess plus s times the gap to the conditional
guess, and classifier-free guidance with exact predictions equals classifier
guidance with the exact noisy classifier.
"""
import numpy as np

import mixture_2d as data
from ddpm_core import Schedule, linear_betas

sched = Schedule(linear_betas(1000))
t, c = 300, 0
ab = float(sched.alpha_bar[t])
x = np.array([0.5, 0.0])
vec = lambda v: "(" + ", ".join(f"{u:7.3f}" for u in v) + ")"
guess = lambda eps: (x - np.sqrt(1 - ab) * eps) / np.sqrt(ab)

print(f"step {t}: alpha_bar = {ab:.4f}, sqrt(alpha_bar) = {np.sqrt(ab):.4f}, sqrt(1 - alpha_bar) = {np.sqrt(1 - ab):.4f}")
print(f"point x = {vec(x)}, asked for class {c} ({data.NAMES[c]})")
post = data.posterior(x, ab)
print("posterior q_t(c | x): " + ", ".join(f"{name} {p:.3f}" for name, p in zip(data.NAMES, post)))

e_null, e_c = data.best_eps(x, ab), data.best_eps(x, ab, c)
print(f"\n{'':<24}{'noise prediction':>22}{'clean guess x0_hat':>24}")
print(f"{'unconditional (null)':<24}{vec(e_null):>22}{vec(guess(e_null)):>24}")
print(f"{'conditional (top)':<24}{vec(e_c):>22}{vec(guess(e_c)):>24}")
for s in (2, 3):
    e = e_null + s * (e_c - e_null)
    print(f"{'guided, s = ' + str(s):<24}{vec(e):>22}{vec(guess(e)):>24}")

g = guess(e_null) + 3 * (guess(e_c) - guess(e_null))
print(f"\nunconditional guess + 3 x (conditional guess - unconditional guess) = {vec(g)}")

grad = data.classifier_grad(x, ab, c)
print(f"gradient of log q_t(top | x): {vec(grad)}")
for s in (1, 3):
    classifier = e_null - s * np.sqrt(1 - ab) * grad
    free = data.guided_eps(x, ab, c, s)
    print(f"s = {s}: classifier guidance {vec(classifier)}, classifier-free {vec(free)}, "
          f"largest difference {np.abs(classifier - free).max():.1e}")
