"""How far too high is the largest of K guesses, and how much does double DQN remove?

All K actions are truly worth 0. Each network's errors are standard normal. corr is the
correlation between the errors of the online and the target network for the same action.
"""
import numpy as np

rng = np.random.default_rng(0)
DRAWS = 1_000_000
print("mean of the next value used in the target (truth: 0)")
print(" K   plain   double: corr 0   0.5    0.8    1")
for K in (2, 4, 18):
    target = rng.standard_normal((DRAWS, K), dtype=np.float32)
    other = rng.standard_normal((DRAWS, K), dtype=np.float32)
    rows = np.arange(DRAWS)
    line = f"{K:2d}  {target.max(1).mean():6.2f}  "
    for corr in (0, 0.5, 0.8, 1):
        online = corr * target + np.sqrt(1 - corr ** 2) * other
        line += f"  {target[rows, online.argmax(1)].mean():5.2f}"
    print(line)
