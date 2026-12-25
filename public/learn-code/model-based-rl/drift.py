"""Small errors over many steps, plans chosen by a model that errs, and how far values can be off. Seconds."""
import numpy as np

from maze import F, GAMMA, PLACES, S, SHUT, plan
from pendulum import advance

print("1. s' = pull * s + err, with err = 0.1: how far off after some steps")
steps = [1, 5, 10, 20, 30]
print("   steps    ", *[f"{k:8d}" for k in steps])
for pull in (0.8, 1.0, 1.1):
    print(f"   pull {pull:3}  ", *[f"{0.1 * sum(pull**i for i in range(k)):8.3f}" for k in steps])

print("2. the true pendulum, no torque, two starts 0.01 rad apart: distance in (angle, speed)")
steps = [5, 10, 15, 20, 40, 100]
print("   steps            ", *[f"{k:6d}" for k in steps])
for name, angle in (("0.05 rad from top   ", 0.05), ("0.05 rad from bottom", np.pi - 0.05)):
    pair, apart = np.array([[angle, 0.0], [angle + 0.01, 0.0]]), []
    for _ in range(100):
        pair, _ = advance(pair, np.zeros(2))
        apart.append(np.hypot(*(pair[1] - pair[0])))
    print(f"   {name}", *[f"{apart[k - 1]:6.3f}" for k in steps], f"  largest in 100 steps {max(apart):.3f}, smallest {min(apart):.3f}")

print("3. four plans: true worth 10, 9, 8, 7; the model's errors -1, 0, +1, +4")
worth, wrong = np.array([10, 9, 8, 7]), np.array([-1, 0, 1, 4])
pick = (worth + wrong).argmax()
print(f"   shown {worth + wrong}, mean error {wrong.mean():.0f}; chosen plan {pick + 1}: "
      f"promised {(worth + wrong)[pick]}, received {worth[pick]}, error there {wrong[pick]}")

print("4. more plans to compare; worth and error drawn from the same bell curve (mean 0, spread 1)")
rng = np.random.default_rng(0)
print("   plans       promised  received  best there was")
for n in (1, 4, 10, 100, 1000):
    draws = 4000 if n == 1000 else 20000
    worth, wrong = rng.standard_normal((2, draws, n))
    pick, row = (worth + wrong).argmax(1), np.arange(draws)
    print(f"   {n:5d}       {(worth + wrong)[row, pick].mean():8.2f}  {worth[row, pick].mean():8.2f}  {worth.max(1).mean():8.2f}")

print("5. the bound: eps_model * V_range / (1 - gamma). True world: a move fails (stays) with chance eps_model")
model_V = plan(SHUT)[0]
stay = np.repeat(np.arange(SHUT.shape[0])[:, None], 4, 1)
V_range = 1.0                                           # reward + gamma V(next): at most 1 (into F), at least 0
for eps in (0.01, 0.05, 0.1):
    V = np.zeros(SHUT.shape[0])
    for _ in range(3000):
        V = ((1 - eps) * np.where(SHUT == F, 1.0, GAMMA * V[SHUT]) + eps * GAMMA * V[stay]).max(1)
        V[F] = 0
    print(f"   eps_model {eps:4}: true gap at S {model_V[S] - V[S]:.3f}, largest anywhere {np.abs(model_V - V)[PLACES].max():.3f}, "
          f"bound {eps * V_range / (1 - GAMMA):.2f}")

print("6. chance that 20 steps in a row are all right, if each line is wrong with chance at most 0.01: at least", round(0.99**20, 3))
