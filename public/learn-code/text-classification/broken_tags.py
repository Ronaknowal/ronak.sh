"""How often are the tagger's separate best tags broken on real news, and does the reading matter?

There are no marks by people for these rows, so this compares readings; it says nothing about which is right.
"""
from collections import Counter

import numpy as np

from news import interval, load, repair, save
from sentences import TOKEN
from tagger import broken, readings, tag

ROWS = 2000
text, _, group, side = load()
rows = np.random.default_rng(0).choice(side["compare"], ROWS, replace=False)
batches = [[TOKEN.findall(repair(text[r])) for r in rows[i:i + 16]] for i in range(0, ROWS, 16)]
total, has, differs = Counter(), [], {"begin repair": [], "discard repair": []}
for batch in batches:
    for words, scores in zip(batch, tag(batch)):
        top, spans = readings(scores)
        bad = broken(top)
        total["words"] += len(top)
        total["words cut off"] += len(words) - len(top)
        total["broken tags"] += len(bad)
        total["after O or at the start"] += sum(t == 0 or top[t - 1] == "O" for t in bad)
        for name, found in spans.items():
            total["spans, " + name] += len(found)
        has.append(bool(bad))
        for name in differs:
            differs[name].append(spans[name] != spans["legal reading"])
for name, value in total.items():
    print(f"{name:26s}{value:7,d}")
print(f"\nof {ROWS:,} rows                          share   95% interval (groups of near-copies resampled)")
out = {}
for name, values in {"with a broken tag": has, **{f"{n} differs from legal": v for n, v in differs.items()}}.items():
    share, low, high = out[name] = interval(values, group[rows], draws_axis=False)
    print(f"{name:36s}{sum(values):5d}  {share:4.1f}%  [{low:.1f}, {high:.1f}]")
save("broken_tags", total=dict(total), shares=out)
