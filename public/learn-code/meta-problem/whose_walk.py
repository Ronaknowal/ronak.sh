"""Comparing: whose walk is it? Two people, one new walk, two measurements."""
import numpy as np

centres = {"Mara": np.array([9.0, 0.60]), "Ben": np.array([14.0, 0.80])}   # pace (min/km), stride (m)
new_walk = np.array([13.0, 0.62])
usual_spread = np.array([3.0, 0.04])    # walk-to-walk spread of each measurement, learned from other households

for name, scale in (("plain numbers", np.ones(2)), ("in usual spreads", usual_spread)):
    distance = {who: (((new_walk - c) / scale) ** 2).sum() for who, c in centres.items()}
    print(name, {who: round(float(d), 2) for who, d in distance.items()}, "->", min(distance, key=distance.get))
