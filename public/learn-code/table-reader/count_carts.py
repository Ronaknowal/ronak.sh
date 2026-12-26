"""Ringing and dull melons, three kinds of field. First by formula, then by counting made-up carts."""
import numpy as np

share = np.array([.50, .25, .25])       # ringing ones sweet, dull ones sweet, sound says nothing
ringing_sweet = np.array([.9, .1, .5])


def forecast(sweet, not_sweet=0):
    """Chance that the next ringing melon is sweet, after some ringing ones were cut."""
    weight = share * ringing_sweet ** sweet * (1 - ringing_sweet) ** not_sweet
    return weight @ ringing_sweet / weight.sum()


print("by formula, after 0, 1, 2, 6 sweet ones:", [round(float(forecast(n)), 4) for n in (0, 1, 2, 6)])

dice = np.random.default_rng(1)
field = dice.choice(3, 1_000_000, p=share)
first, second = dice.random((2, 1_000_000)) < ringing_sweet[field]
print("carts made up: 1,000,000. First ringing melon sweet:", first.sum())
print("of these, the second is sweet too:", round(second[first].mean(), 4))

p = forecast(1)
print("average log score after one sweet melon, if you always say")
for q in (.6, p, .9):
    print(f"  {q:.4f}: {p * np.log(q) + (1 - p) * np.log(1 - q):.4f}")
