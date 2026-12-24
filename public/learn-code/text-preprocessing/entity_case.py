"""What does a tagger trained on cased text still find when the text loses its case?

The model is dslim/bert-base-NER. There are no gold labels here: the spans it finds in the
untouched text are the reference, so this measures agreement with itself, not accuracy.
Spans are saved batch by batch (positions and types only), so a stopped run can go on.
"""
import json

import numpy as np

from agnews import WORK, group_ids, load_rows, split_rows
from sentence_ends import one_space

ROWS, BATCH = 300, 20


def joined(found):
    """The tagger can cut inside a word. Join pieces of one type that touch each other."""
    out = []
    for start, end, kind in found:
        if out and out[-1][1] == start and out[-1][2] == kind:
            out[-1] = (out[-1][0], end, kind)
        else:
            out.append((start, end, kind))
    return out


FORMS = (("as typed", str), ("lower case", str.lower), ("UPPER CASE", str.upper))
LINE = "Maria Lund of Harbour Bank flew from Oslo to New York to meet Acme Corp."

text, _ = load_rows()
rows = np.random.default_rng(0).choice(split_rows(group_ids())["compare"], ROWS, replace=False)
source = [LINE] + [one_space(text[r]) for r in rows]
tagger = None

file = WORK / "entity_spans.json"
spans = json.loads(file.read_text()) if file.exists() else {}
for name, change in FORMS:
    changed = [change(t) for t in source]
    assert all(len(a) == len(b) for a, b in zip(source, changed))      # positions still line up
    done = spans.setdefault(name, [])
    while len(done) < len(source):
        if tagger is None:                       # loaded only if something is still missing
            import torch
            from transformers import pipeline
            torch.set_num_threads(4)
            tagger = pipeline("token-classification", model="dslim/bert-base-NER",
                              aggregation_strategy="simple", device=-1)
        found = tagger(changed[len(done):len(done) + BATCH], batch_size=BATCH)
        done += [[[int(e["start"]), int(e["end"]), e["entity_group"]] for e in one] for one in found]
        file.write_text(json.dumps(spans))

as_sets = {name: [set(joined(one)) for one in spans[name][1:]] for name, _ in FORMS}
before = as_sets["as typed"]
size = np.array([len(a) for a in before])
print(f"{ROWS} rows, {size.sum()} spans found in the untouched text")
print("change       spans found   same place and type   share kept, 95% interval")
for name in ("lower case", "UPPER CASE"):
    kept = np.array([len(a & b) for a, b in zip(before, as_sets[name])])
    pick = np.random.default_rng(0).integers(ROWS, size=(2000, ROWS))
    low, high = np.percentile(kept[pick].sum(1) / size[pick].sum(1), (2.5, 97.5))
    total = sum(map(len, as_sets[name]))
    print(f"{name:12s} {total:11d} {kept.sum():21d}   {kept.sum() / size.sum():.1%}  [{low:.1%}, {high:.1%}]")

print("\na written line:", LINE)
for name, change in FORMS:
    found = [f"{change(LINE)[a:b]} ({kind})" for a, b, kind in joined(spans[name][0])]
    print(f"{name:12s}", "; ".join(found) or "nothing found")
