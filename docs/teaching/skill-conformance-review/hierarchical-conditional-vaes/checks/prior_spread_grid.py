"""Author check for a sentence of section 8: prior spreads of p(z2 | z1) for the seed-0 top-down model,
over top codes on a 121 x 121 grid within radius 2.  Run from public/learn-code/hierarchical-vae/."""
import json
import numpy as np

m = json.load(open("hvae-models.json"))["models"]["top-down"]
W = [np.array(w) for w in m["prior2"]]
g = np.linspace(-3, 3, 121)
Z = np.array([[a, b] for a in g for b in g])
s = np.exp(0.5 * (np.tanh(Z @ W[0] + W[1]) @ W[2] + W[3])[:, 2:])
inside = (Z ** 2).sum(1) <= 4
print("spread of bottom number 1: %.3f to %.3f" % (s[inside, 0].min(), s[inside, 0].max()))
print("spread of bottom number 2: %.3f to %.3f" % (s[inside, 1].min(), s[inside, 1].max()))
