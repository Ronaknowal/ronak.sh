"""Every plan for the last two hours, in exact fractions, then the shortcut."""
from fractions import Fraction as F
from itertools import product

# (state, action): list of (chance, reward, next state). One step is one hour.
WORLD = {
    ("charged", "easy"): [(F(8, 10), 3, "charged"), (F(2, 10), 3, "low")],
    ("charged", "rush"): [(F(3, 10), 5, "charged"), (F(7, 10), 5, "low")],
    ("low", "easy"): [(F(4, 10), 0, "charged"), (F(6, 10), 0, "low")],
    ("low", "rush"): [(F(4, 10), 5, "low"), (F(6, 10), -5, "low")],
}
ACTIONS = ("easy", "rush")


def outcomes(state, action):
    """Chance of each next state, and the expected reward of the hour."""
    chance = {"charged": F(0), "low": F(0)}
    for p, _, after in WORLD[state, action]:
        chance[after] += p
    return chance, sum(p * r for p, r, _ in WORLD[state, action])


def plan_total(first, if_charged, if_low):
    chance, now = outcomes("charged", first)
    later = (chance["charged"] * outcomes("charged", if_charged)[1]
             + chance["low"] * outcomes("low", if_low)[1])
    return now + later


print("hour 1  then if charged  then if low  expected total")
plans = {plan: plan_total(*plan) for plan in product(ACTIONS, repeat=3)}
for plan, total in sorted(plans.items(), key=lambda item: -item[1]):
    print(f"{plan[0]:6s}  {plan[1]:15s}  {plan[2]:11s}  {float(total):.1f}")

print("\nhours  plans  best by listing  best by working backwards")
values = {"charged": F(0), "low": F(0)}                       # nothing left to earn
totals = {"charged": [F(0)], "low": [F(0)]}                   # total of every plan
for hours in range(1, 5):
    values = {s: max(outcomes(s, a)[1] + sum(p * values[n] for n, p in outcomes(s, a)[0].items())
                     for a in ACTIONS) for s in values}
    grown = {}
    for s in totals:
        grown[s] = []
        for a in ACTIONS:
            chance, now = outcomes(s, a)
            grown[s] += [now + chance["charged"] * x + chance["low"] * y
                         for x, y in product(totals["charged"], totals["low"])]
    totals = grown
    print(f"{hours:5d}  {len(totals['charged']):6,}  {float(max(totals['charged'])):15.1f}"
          f"  {float(values['charged']):25.1f}")
