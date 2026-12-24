"""Reads short news items from AG News as (opening text, headline) word lists. Prints no text."""
import html
import re
from functools import lru_cache

import pandas as pd
from huggingface_hub import hf_hub_download

REVISION = "eb185aade064a813bc0b7f42de02595523103ca4"
FILES = {"train": "data/train-00000-of-00001.parquet", "test": "data/test-00000-of-00001.parquet"}
# An item is used only if an agency name marks where the headline ends and the text begins.
SPLITS = [
    re.compile(r"^(.*?) \((?:Reuters|AP|AFP)\) (?:Reuters|AP|AFP) - (.*)$", re.S),
    re.compile(r"^(.*?[a-z0-9?!.'\"]) +(?:[A-Z][A-Z.,/ ]{2,}(?:, [A-Z][a-z]+\.?(?: \d+)?)?) \((?:Reuters|AP)\) - (.*)$", re.S),
    re.compile(r"^(.*?) (?:AP|AFP|Reuters) - (.*)$", re.S),
]
WORD = re.compile(r"\$?\d+(?:[.,]\d+)*%?|[a-z]+(?:\.[a-z])+\.?|[a-z0-9]+(?:['’-][a-z0-9]+)*")


def split_words(text):
    text = re.sub(r" ?#36;", " $", text.replace("\\", " "))
    text = re.sub(r" ?#(\d+);", lambda m: chr(int(m.group(1))), text)
    text = re.sub(r"&lt;.*?&gt;|<.*?>", " ", text)
    text = re.sub(r"\([A-Z.]+\.[A-Z]+\)", "", text)
    return WORD.findall(html.unescape(text).lower())


def read(split):
    path = hf_hub_download("fancyzhx/ag_news", FILES[split], repo_type="dataset", revision=REVISION)
    for item in pd.read_parquet(path).text:
        match = next(filter(None, (p.match(item) for p in SPLITS)), None)
        if match:
            headline, body = split_words(match.group(1)), split_words(match.group(2))
            if 3 <= len(headline) <= 14 and len(body) >= 10:
                yield body, headline


@lru_cache(None)
def pairs():
    """Training and test pairs. A headline, or a text with the same first 12 words, is used once."""
    seen, result = set(), {}
    for split in ("test", "train"):
        kept = []
        for body, headline in read(split):
            keys = {("headline", *headline), ("text", *body[:12])}
            if not keys & seen:
                kept.append((body, headline))
                seen |= keys
        result[split] = kept
    return result["train"], result["test"]


def near_copies(test, train, limit=0.5):
    """Positions of test texts that share at least half of their word triples with a training text."""
    def triples(ws):
        return {tuple(ws[i:i + 3]) for i in range(len(ws) - 2)}
    index, sizes = {}, []
    for n, (body, _) in enumerate(train):
        t = triples(body)
        sizes.append(len(t))
        for x in t:
            index.setdefault(x, []).append(n)
    copies = set()
    for i, (body, _) in enumerate(test):
        t, shared = triples(body), {}
        for x in t:
            for n in index.get(x, ()):
                shared[n] = shared.get(n, 0) + 1
        if any(s / (len(t) + sizes[n] - s) >= limit for n, s in shared.items()):
            copies.add(i)
    return copies
