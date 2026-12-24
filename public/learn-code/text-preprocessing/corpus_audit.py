"""Look before cleaning: count the damage in AG News, and what lower case would merge."""
from collections import Counter

import numpy as np
import regex

from agnews import CLASSES, group_ids, load_rows, split_rows
from text_rules import words

PATTERNS = {
    "#39; (an apostrophe)": r"(?<!&)#39;",
    "a backslash": r"\\",
    "&lt; (a less-than sign)": r"&lt;",
    "quot; (a quotation mark)": r"quot;",
}

if __name__ == "__main__":
    text, label = load_rows()
    pool = split_rows(group_ids())["pool"]
    share = np.array([np.mean(label[pool] == k) for k in range(4)])
    print(f"{len(pool):,} pool rows; share of each class:", " ".join(f"{s:.3f}" for s in share))
    print("pool rows with a non-ASCII character:", sum(not text[r].isascii() for r in pool))
    print(f"\n{'rows containing':26s}{'all':>8s}" + "".join(f"{c:>10s}" for c in CLASSES))
    for name, pattern in PATTERNS.items():
        has = np.array([regex.search(pattern, text[r]) is not None for r in pool])
        print(f"{name:26s}{has.mean():8.1%}" + "".join(f"{has[label[pool] == k].mean():10.1%}" for k in range(4)))

    count = Counter(w for r in pool for w in words(text[r]))
    print("\nwords that lower case would merge")
    for pair in (("US", "us"), ("May", "may"), ("Turkey", "turkey"), ("Oil", "oil")):
        print("  " + "   ".join(f"{w} {count[w]:,}" for w in pair))
    print(f"distinct words: {len(count):,} with case, {len({w.lower() for w in count}):,} in lower case")
