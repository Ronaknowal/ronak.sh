"""python -B check_practice.py : recompute every practice answer and run the code printed on the page."""
import re
from pathlib import Path

import numpy as np
import torch

ROOT = Path(__file__).resolve().parents[4]
page = (ROOT / "src/learn/data/topics/policy-gradients.jsx").read_text(encoding="utf-8")
code = {n: c.replace("\\\\", "\\") for n, c in re.findall(r'<CodeBlock language="python" filename="([^"]+)">\{`(.*?)`\}', page, re.S)}

# 1
pi, r = np.array([.2, .2, .6]), np.array([5, 0, 3.]); print("1", pi @ r, pi * (r - pi @ r))
# 2: returns, scores, with and without gamma^t
R, s, x = [2, 0, 4], [1 - .6, -.25, 1 - .6], [0, 1, 0]
G = [2 + .5 * 0 + .25 * 4, 0 + .5 * 4, 4]; a, b = np.zeros(2), np.zeros(2)
for t in range(3): a[x[t]] += .5**t * G[t] * s[t]; b[x[t]] += G[t] * s[t]
print("2", G, a, b)
# 3: grid search and a simulation
q = np.linspace(.001, .999, 99801); cost = .9 / q + .1 / (1 - q); print("3", q[cost.argmin()], cost.min(), .9 / .9 + .1 / .1, .9 / .5 + .1 / .5)
rng = np.random.default_rng(0); key = rng.random(400_000) < .9; print("  simulated", rng.geometric(np.where(key, .75, .25)).mean())
# 4: faults and repair
faulty, fixed = {}, {}
exec(code["faulty_update.py"], faulty); exec(code["repaired_update.py"], fixed)
torch.manual_seed(0); torch.set_num_threads(1)
logits = torch.zeros(2, 2, requires_grad=True)
policy = lambda obs: torch.distributions.Categorical(logits=logits[obs])
critic = lambda obs: torch.zeros(len(obs), 1)
obs, action, target = torch.tensor([0, 1]), torch.tensor([1, 1]), torch.tensor([1., -1.])
loss, _ = fixed["losses"](policy, critic, obs, action, target); loss.backward()
print("4 repaired, change of the played action's logit:", (-logits.grad[:, 1]).tolist())
assert logits.grad[0, 1] < 0 < logits.grad[1, 1]
assert (target - critic(obs)).shape == (2, 2)
runs = {float(faulty["losses"](policy, critic, torch.randint(2, (40,)) * 0, torch.zeros(40, dtype=int), torch.randn(40) * 0 + 1)[0]) for _ in range(5)}
logits.data[:, 0] = 1.0
two = {float(faulty["losses"](policy, critic, torch.zeros(40, dtype=int), torch.zeros(40, dtype=int), torch.ones(40))[0]) for _ in range(5)}
print("  faulty, same data, different results:", len(two) > 1)
# 5
def slope(f, x, h=1e-6): return (f(x + h) - f(x - h)) / (2 * h)
lp = lambda z, m, ls: -ls - .5 * ((z - m) / np.exp(ls))**2
print("5 right", slope(lambda m: lp(.5, m, 0), 0), slope(lambda l: lp(.5, 0, l), 0),
      "as programmed", slope(lambda m: lp(6, m, 0), 0), slope(lambda l: lp(6, 0, l), 0),
      "density of m", slope(lambda m: lp(6, 5 + 2 * m, np.log(2)), 0), slope(lambda l: lp(6, 5, l + np.log(2)), 0))
# 6
exec(code["tool_and_force.py"], {})
# 7: (b) doubled rewards double the slope; (c) one more move pays +9
print("7", pi * (2 * r - pi @ (2 * r)), [9 * n for n in (2, 20)])
