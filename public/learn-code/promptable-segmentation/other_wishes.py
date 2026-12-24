"""What changes when 70% of the people want the whole object: the best perfect outline, and which mask the networks hand over.

    python other_wishes.py          reads scores-test.json and draws the test tables again
"""
import json

import numpy as np

import cups
from score import against_valid, wishes

saved = json.load(open("scores-test.json"))
clicks = cups.one_click_per_part([cups.table(41, i) for i in range(400)], 41)
place = np.array([c["place"] for c in clicks])
assert [c["place"] for c in saved["clicks"]] == list(place)

best = np.array([[(against_valid(c["valid"], c["valid"]) @ wishes(len(c["valid"]), whole)).max() for whole in (False, True)] for c in clicks])
rows = {k: np.array(v, float) for k, v in saved["rows"].items()}
mean3 = lambda arm: np.mean([rows[f"{arm}-{r}"] for r in (1, 2, 3)], 0)
table = {"best perfect outline": best, "blind disc": rows["blind disc"][:, 1:3],
         "grown region": rows["grown region (tuned for wanted)"][:, 1:3], "one, mean of 3": mean3("one")[:, 1:3],
         "three, mean of 3": mean3("three")[:, 1:3]}
print("wanted, 1 mask         coffee: equal  70% whole    foam: equal  70% whole")
for name, v in table.items():
    print(f"{name:22}" + "".join(f"{v[place == p, k].mean():14.3f}" for p in ("coffee", "foam") for k in (0, 1)))
print("\nshare of clicks after which `three` hands over a mask closest to the whole cup")
for r in (1, 2, 3):
    extra = saved["extra"][f"three-{r}"]
    whole = np.array([int(np.argmax(ious[int(np.argmax(own))])) == len(ious[0]) - 1 for ious, own in zip(extra["real"], extra["own"])])
    print(f"run {r}: coffee {whole[place == 'coffee'].mean():.3f}, foam {whole[place == 'foam'].mean():.3f}")
