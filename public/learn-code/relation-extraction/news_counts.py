"""How often does a news sentence that names a country and its capital state the listed fact? Counts from saved marks, no text."""
import json

import numpy as np

import worlds as W

data = json.loads((W.HERE / "news_rows.json").read_text(encoding="utf-8"))
rows = np.array(data["rows"])
names = [line.split(":")[0] for line in (W.HERE / "countries.txt").read_text(encoding="utf-8").splitlines() if line and line[0] != "#"]
country, form = rows[:, 2], rows[:, 3] == 1
size = np.array([data["kept"][names[c]] for c in country]) / np.array([(country == c).sum() for c in country])     # each country at its real share
rng = np.random.default_rng(7)
groups = [np.flatnonzero(country == c) for c in np.unique(country)]
draws = [np.concatenate([groups[g] for g in rng.integers(len(groups), size=len(groups))]) for _ in range(10000)]


def show(name, wrong, use):
    share = lambda at, w: 100 * (wrong * use * w)[at].sum() / max((use * w)[at].sum(), 1e-9)
    everything, one = np.arange(len(rows)), np.ones(len(rows))
    lo, hi = np.percentile([share(d, one) for d in draws], (2.5, 97.5))
    print(f"{name:46}{(wrong & use).sum():4} of {use.sum():3}  {share(everything, one):3.0f}% [{lo:.0f}, {hi:.0f}]   weighted {share(everything, size):3.0f}%")


print(f"{len(rows)} sentences, {len(groups)} countries; {form.sum()} open with CITY, Country")
print("The listed fact is true. The sentence does not state it:")
show("capital_of", rows[:, 8] == 0, np.ones(len(rows), bool))
show("located_in", rows[:, 9] == 0, np.ones(len(rows), bool))
show("located_in, without the CITY, Country openings", rows[:, 9] == 0, ~form)
print(f"marks that differ between the two passes: capital_of {(rows[:, 4] != rows[:, 6]).sum()}, located_in {(rows[:, 5] != rows[:, 7]).sum()}")
