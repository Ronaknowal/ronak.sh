"""Draw 150 news sentences that name a country and its capital. Prints counts and row numbers only.

The licence of AG News is listed as unknown, so no article text is printed or saved.
`--read` sends the sentences to the terminal for whoever marks them; do not redirect that into a shared file.
"""
import collections
import json
import os
import random
import re
import sys

os.environ.setdefault("HF_DATASETS_OFFLINE", "1")

import worlds as W

FACTS = [line.split(":") for line in (W.HERE / "countries.txt").read_text(encoding="utf-8").splitlines() if line and line[0] != "#"]
PLACE = r"[A-Z][A-Z.'\- ]{2,30}(?:, [A-Z][A-Za-z.\- ]{2,30})?"
STARTS = [re.compile(r"\b(?:AP|AFP|Reuters|Canadian Press|USATODAY\.com|SPACE\.com|TechWeb) - "),                    # the report begins after the mark
          re.compile(rf"(?<![A-Za-z])(?={PLACE}(?: ?\([A-Za-z .]+\))? ?--? )")]                                     # or at an upper-case place before a dash


def report(text):
    """The part after the headline, or None when no opening mark is found."""
    text = re.sub(r"\s+", " ", text.replace("\\", " ").replace("&#151;", "--").replace("#151;", "--"))
    found = [m for m in (p.search(text) for p in STARTS) if m]
    return text[min(found, key=lambda m: m.end()).end():] if found else None


def sentences(text):
    return re.split(r"(?<=[a-z)0-9][.?!])\s+(?=[A-Z\"'])", text)


def matches(rows):
    out, cut = [], collections.Counter()
    for i, text in enumerate(rows):
        r = report(text)
        cut["no opening mark" if r is None else "cut"] += 1
        for k, s in enumerate(sentences(r) if r else ()):
            for j, (country, capital) in enumerate(FACTS):
                if country in s and re.search(rf"\b{country}\b", s) and re.search(rf"\b{re.escape(capital)}\b", s, re.I):
                    out.append((i, k, j, s))
    return out, cut


def runs(s):
    w = re.findall(r"\w+", s.lower())
    return {tuple(w[i:i + 3]) for i in range(len(w) - 2)}


def one_per_story(found):
    """Drop a sentence that shares half of all its three-word runs with an earlier kept one of the same country."""
    kept = collections.defaultdict(list)
    for m in found:
        a = runs(m[3])
        if all(len(a & b) < 0.5 * len(a | b) for b, _ in kept[m[2]]):
            kept[m[2]].append((a, m))
    return {j: [m for _, m in v] for j, v in kept.items()}


def draw(kept, size=150, most=8, seed=7):
    rng = random.Random(seed)
    pool = [m for j in sorted(kept) for m in rng.sample(kept[j], min(most, len(kept[j])))]
    return rng.sample(pool, size), len(pool)


if __name__ == "__main__":
    from datasets import load_dataset
    rows = load_dataset("fancyzhx/ag_news", split="train")["text"]
    found, cut = matches(rows)
    kept = one_per_story(found)
    sample, pool = draw(kept)
    print(f"{len(rows):,} rows: {cut['cut']:,} with an opening mark, {cut['no opening mark']:,} without (left out)")
    print(f"{len(found):,} sentences name a country and its capital; {sum(map(len, kept.values())):,} after near-copies, in {len(kept)} countries")
    print(f"most often: {', '.join(f'{FACTS[j][0]} {len(v):,}' for j, v in sorted(kept.items(), key=lambda x: -len(x[1]))[:3])}")
    print(f"at most 8 for each country leaves {pool}; {len(sample)} drawn from {len({m[2] for m in sample})} countries")
    if "--read" in sys.argv:
        for m in sample:
            print(m[0], m[1], FACTS[m[2]][1], "|", FACTS[m[2]][0], "|", m[3])
    if "--check" in sys.argv:                       # 50 other rows, to read whether the headline was cut off
        taken = {m[0] for m in sample}
        for i in random.Random(8).sample([m[0] for m in found if m[0] not in taken], 50):
            print(i, "||", rows[i][:170], "||", (report(rows[i]) or "")[:60])
    if "--save" in sys.argv:
        with open(W.HERE / "news_sample.json", "w", encoding="utf-8", newline="\n") as f:
            json.dump(dict(kept={FACTS[j][0]: len(v) for j, v in sorted(kept.items())}, rows=[[m[0], m[1], m[2]] for m in sample]), f)
