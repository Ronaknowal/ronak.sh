"""Where in a sound does CTC write its name? Written after the scores of lengths.py had been seen; it changes none of them."""
import numpy as np

from lengths import misses, path, starts
from score_namers import networks
from scoring import load
from train_namers import score

dev = load("development")
whole = networks()["order-whole"]
print("\ndevelopment part, CTC network that hears the whole clip, mean of three starts")
for rule, label in (("first", "border before the first column of the name"), ("halfway", "border halfway between two names")):
    m = [misses(dev, starts(dev, score(n, dev, a, b), .02, rule)) for _, n, a, b in whole]
    plain, quiet = (np.mean([x[(x[:, 3] > 0) == q, 4].mean() for x in m]) for q in (False, True))
    print(f"  {label:44s} {plain:5.1f} ms without, {quiet:5.1f} ms with quiet before the sound")
late, used, name_of = [], [], []
for _, n, a, b in whole:
    for (_, _, times), s in zip(dev, score(n, dev, a, b)):
        for (start, end, k), (x, y) in zip(times, path(s, [t[2] for t in times])):
            late.append(1000 * (x * .02 + .005 - start))
            used.append(y - x + 1)
            name_of.append(k)
late, used, stop = np.array(late), np.array(used), np.isin(name_of, (7, 8))
for keep, label in ((~stop, "the other seven"), (stop, "t and k")):
    print(f"  {label:16s} first column with the name: {np.median(late[keep]):4.0f} ms after the true start (middle half {np.percentile(late[keep], 25):.0f} to {np.percentile(late[keep], 75):.0f});"
          f" one column only in {100 * (used[keep] == 1).mean():.0f} %")
