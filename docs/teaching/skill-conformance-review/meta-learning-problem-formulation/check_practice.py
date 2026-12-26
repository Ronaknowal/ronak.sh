"""python -B check_practice.py : recomputes every practice answer."""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/learn-code/meta-problem"))
from two_loops import learn
print("1  weight", 64 / (64 + 16), "worth", 16 / 64, "error alone 16, mix", 0.2**2 * 64 + 0.8**2 * 16, "| dial +10:", 0.8 * 10)
g = np.linspace(0, 1, 100001); f = (1 - g)**2 * 2.25 + g**2 * 9 * (1 + 1 / 4) / 2
print("3  alpha", g[f.argmin()], 2 / 7, "error", f.min(), "sharing K0", (9 / 5 + 9 / 8) / 2)
print("4 ", (2.25 + 9 / 2) / 60, (2.25 + 9 / 10) / 12)
print("5 ", 1 - (2 / 3)**(1 / 3))
theta, phi = 12, 12.0
for _ in range(3): phi -= 0.1264 * (phi - 9)
print("   Mara after three steps", phi)
print("6  line", 1 / 1.25 * 0.4, "best", np.tanh(0.4 / 0.25))
rng = np.random.default_rng(1); h = rng.choice([-1, 1], 4_000_000); y = h + rng.normal(0, .5, h.size); near = abs(y - .4) < .02
print("   simulated", h[near].mean(), "slope", np.polyfit(y, h, 1)[0])
def app(st, sn, k, seed=9500):
    r = np.random.default_rng(seed); p = r.normal(12, st, 5000)[:, None]
    s, q = p + r.normal(0, sn, (5000, k)), p + r.normal(0, sn, (5000, 5))
    th, al = learn(s, q, theta=12, alpha=0.1, steps=20000, eta_theta=0.5, eta_alpha=0.01)
    err = lambda a: (1 - a)**2 * st**2 + a**2 * sn**2 / k
    w = st**2 / (st**2 + sn**2 / k)
    print(f"7  spreads {st}, {sn}, K {k}: learned theta {th:.3f}, alpha {al:.3f}; exact {w:.3f}; everyone {st**2:.3f}, best {err(w):.3f}, K0 {sn**2 / st**2:.1f}")
app(0.2, 3, 2); app(1.5, 8, 2); app(0.2, 3, 12); app(1.5, 8, 12)
