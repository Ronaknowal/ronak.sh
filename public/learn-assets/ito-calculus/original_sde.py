import math
import random

rng = random.Random(5)
x, mu, sigma, dt = 1.0, 0.4, 0.3, 0.25
path = [x]

for _ in range(4):
    z = rng.gauss(0, 1)
    x += mu * x * dt + sigma * x * math.sqrt(dt) * z
    path.append(round(x, 3))

print(path)
print(round(math.exp(mu), 3))  # E[X_1] for X_0 = 1 in this GBM model