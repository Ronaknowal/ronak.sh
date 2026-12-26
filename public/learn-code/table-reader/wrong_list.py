"""A field that is in nobody's list. The list knows .9, .1 and .5; the farmer's ringing melons are sweet 8 (or 7) times in 10."""
import numpy as np

share, says = np.array([.50, .25, .25]), np.array([.9, .1, .5])
dice = np.random.default_rng(3)
print("truth  melons cut   list says, on average   score of list   of a plain count   best possible")
for truth in (.9, .8, .7):
    for n in (4, 12, 40, 400):
        agree = dice.binomial(n, truth, 20_000)         # melons that behave as "ringing ones are sweet" says
        log = np.log(share) + agree[:, None] * np.log(says) + (n - agree)[:, None] * np.log(1 - says)
        weight = np.exp(log - log.max(1, keepdims=True))
        listed = weight @ says / weight.sum(1)
        count = (agree + 1) / (n + 2)
        score = lambda q: np.mean(truth * np.log(q) + (1 - truth) * np.log(1 - q))
        print(f"{truth:5.1f} {n:8d} {listed.mean():18.3f} {score(listed):21.3f} {score(count):15.3f} {score(truth):17.3f}")
