"""Two hours from a charged battery: what does the courier know, and when?"""
CHARGED_AFTER = {"easy": 0.8, "rush": 0.3}          # start charged
REWARD = {("charged", "easy"): 3, ("charged", "rush"): 5,
          ("low", "easy"): 0, ("low", "rush"): 0.4 * 5 + 0.6 * -5}
ACTIONS = ("easy", "rush")


def last_hour(b):
    """Expected reward of each action when the battery is charged with chance b."""
    return {a: b * REWARD["charged", a] + (1 - b) * REWARD["low", a] for a in ACTIONS}


print("the light is dark, one hour left")
for first in ACTIONS:
    b = CHARGED_AFTER[first]
    scores = last_hour(b)
    print(f"  after {first}: charged with chance {b:.1f}, "
          f"easy {scores['easy']:.1f}, rush {scores['rush']:.1f}"
          f" -> {max(scores, key=scores.get)}")

dark = {a: REWARD["charged", a] + max(last_hour(CHARGED_AFTER[a]).values()) for a in ACTIONS}
seen = {a: REWARD["charged", a] + CHARGED_AFTER[a] * max(last_hour(1).values())
        + (1 - CHARGED_AFTER[a]) * max(last_hour(0).values()) for a in ACTIONS}
# A forecast tells the courier, before hour 1, whether rushing would drain the battery.
stays, drains = 5 + 5, 5 + 0                        # rush total in each case
forecast = 0.3 * max(seen["easy"], stays) + 0.7 * max(seen["easy"], drains)

print("\nbest expected total for two hours")
print(f"  light dark                          {max(dark.values()):.1f}  (start {max(dark, key=dark.get)})")
print(f"  light seen after hour 1             {max(seen.values()):.1f}  (start {max(seen, key=seen.get)})")
print(f"  forecast before hour 1, then light  {forecast:.1f}")
