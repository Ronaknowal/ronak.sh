"""Write edit-stream.csv: a made-up log of 30 editors editing 20 wiki pages over 30 days.

Each line is one event: editor, page, time in days, and four numbers that stand for the
text of the edit. Needs NumPy only. The same seed always writes the same file.

How the log is generated:
- The 20 pages belong to 4 topics, 5 pages each.
- Every editor starts on one topic and switches to another topic once, at a random day.
- An editor's edits arrive at random times, at the editor's own rate.
- At each edit, the editor returns to one of their 3 most recent pages with probability 0.6;
  otherwise they pick a page of their current topic, favouring popular pages.
- The four edit-text numbers are the page's topic as a one-hot vector plus noise.
"""
import csv
from pathlib import Path

import numpy as np

EDITORS, PAGES, TOPICS, DAYS = 30, 20, 4, 30.0
RETURN_PROB, RECENT = 0.6, 3


def make_stream(seed=11):
    rng = np.random.default_rng(seed)
    page_topic = np.repeat(np.arange(TOPICS), PAGES // TOPICS)        # pages 0-4 topic 0, ...
    page_weight = rng.uniform(0.5, 1.5, PAGES)                          # some pages are more popular
    events = []
    for editor in range(EDITORS):
        rate = rng.lognormal(mean=np.log(2.6), sigma=0.5)               # edits per day
        first = rng.integers(TOPICS)
        second = (first + rng.integers(1, TOPICS)) % TOPICS             # a different topic
        switch_day = rng.uniform(4.0, 28.0)
        t, recent = 0.0, []
        while True:
            t += rng.exponential(1.0 / rate)
            if t >= DAYS:
                break
            topic = first if t < switch_day else second
            if recent and rng.random() < RETURN_PROB:
                page = recent[rng.integers(len(recent))]
            else:
                pool = np.flatnonzero(page_topic == topic)
                p = page_weight[pool] / page_weight[pool].sum()
                page = int(rng.choice(pool, p=p))
            recent = ([page] + [q for q in recent if q != page])[:RECENT]
            text = np.eye(TOPICS)[page_topic[page]] + rng.normal(0.0, 0.5, TOPICS)
            events.append((editor, page, t, *text))
    events.sort(key=lambda e: e[2])
    return events, page_topic


if __name__ == "__main__":
    events, page_topic = make_stream()
    path = Path(__file__).parent / "edit-stream.csv"
    with path.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["editor", "page", "day", "text0", "text1", "text2", "text3"])
        for editor, page, t, *text in events:
            w.writerow([editor, page, f"{t:.4f}", *[f"{v:.3f}" for v in text]])
    print(f"events: {len(events)}  editors: {EDITORS}  pages: {PAGES}  days: {DAYS:g}")
    print("pages per topic:", [int((page_topic == k).sum()) for k in range(TOPICS)])
    print("first three events:", [(e[0], e[1], round(e[2], 3)) for e in events[:3]])
    print("wrote", path.name)
