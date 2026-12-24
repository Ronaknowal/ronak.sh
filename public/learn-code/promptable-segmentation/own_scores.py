"""What the own score of the three-output networks says, by the part under the click.
Reads scores-test.json, which score.py writes.

    python own_scores.py
"""
import json

import numpy as np

PLACES = ("china", "coffee", "foam", "plate", "spoon")

if __name__ == "__main__":
    data = json.load(open("scores-test.json"))
    place = np.array([c["place"] for c in data["clicks"]])
    names = sorted(n for n in data["extra"] if n.startswith("three"))
    print(f"{'delivered mask':42}" + "".join(f"{p:>9}" for p in PLACES))
    for name in names:
        own, real = np.array(data["extra"][name]["own"]), data["extra"][name]["real"]      # real: outputs x valid masks
        pick = own.argmax(1)
        lines = {
            "own score": own.max(1),
            "IoU, average over the wishes": np.array([np.mean(r[p]) for r, p in zip(real, pick)]),
            "IoU with the closest valid mask": np.array([max(r[p]) for r, p in zip(real, pick)]),
            "pick is best for the wishes": np.array([np.mean(r[p]) >= max(np.mean(q) for q in r) - 1e-9 for r, p in zip(real, pick)]),
        }
        for title, v in lines.items():
            print(f"{name + ': ' + title:42}" + "".join(f"{v[place == p].mean():9.3f}" for p in PLACES))
    print("\nshare of wishes for which each output is the closest one")
    for name in names:
        real = data["extra"][name]["real"]
        for p in PLACES:
            best = np.concatenate([np.argmax(r, 0) for r, q in zip(real, place) if q == p])
            print(f"{name:8} {p:7}" + "".join(f"{(best == k).mean():8.3f}" for k in range(3)))
    print("\none output: mean value inside each part, from the clicked part outwards")
    for name in sorted(n for n in data["extra"] if n.startswith("one")):
        for p in ("coffee", "foam"):
            v = np.array([s for s, q in zip(data["extra"][name]["shares"], place) if q == p])
            print(f"{name:8} {p:7}" + "".join(f"{x:8.3f}" for x in v.mean(0)))
