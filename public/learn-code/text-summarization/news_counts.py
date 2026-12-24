"""Counts on real news items and forum posts: where title words fall, what a word list lacks, what ROUGE misses."""
import random
import re
from collections import Counter

from sklearn.datasets import fetch_20newsgroups
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

from news_pairs import near_copies, pairs, split_words
from rouge_from_scratch import rouge_l, rouge_n


def title_words(title):
    return {w for w in title if w not in ENGLISH_STOP_WORDS and len(w) > 2 and w[0].isalnum()}


def by_tenth(texts):
    """Percent of the words in each tenth of the body that are content words of the title."""
    titles = [t for _, t in texts]
    other = titles[:]
    random.Random(0).shuffle(other)
    rows = []
    for used in (titles, other):
        hit, total = [0] * 10, [0] * 10
        for (body, _), title in zip(texts, used):
            wanted = title_words(title)
            for i, w in enumerate(body):
                total[i * 10 // len(body)] += 1
                hit[i * 10 // len(body)] += w in wanted
        rows.append([100 * h / t for h, t in zip(hit, total)])
    return rows


def forum_posts():
    data = fetch_20newsgroups(subset="all", remove=("footers", "quotes"), download_if_missing=False)
    for text in data.data:
        head, _, body = text.partition("\n\n")
        subject = re.search(r"^Subject: (.*)$", head, re.M)
        if subject and not re.match(r"\s*re\b", subject.group(1), re.I):
            body, title = split_words(body), split_words(subject.group(1))
            if 60 <= len(body) <= 600 and title_words(title):
                yield body, title


def mean_f1(outputs, test):
    rows = [(rouge_n(o, h, 1)[2], rouge_n(o, h, 2)[2], rouge_l(o, h)[2]) for o, (_, h) in zip(outputs, test)]
    return " / ".join(f"{100 * sum(c) / len(rows):5.2f}" for c in zip(*rows))


if __name__ == "__main__":
    train, test = pairs()
    copies = near_copies(test, train)
    clean = [p for i, p in enumerate(test) if i not in copies]
    print(f"pairs: {len(train)} training, {len(test)} test; {len(copies)} test texts have a near copy in training")

    print("\npercent of words that are title words, by tenth of the text")
    news = [p for p in train + test if len(p[0]) >= 20]
    for name, texts in (("news openings", news), ("forum posts", list(forum_posts()))):
        real, shuffled = by_tenth(texts)
        average = sum(len(b) for b, _ in texts) / len(texts)
        print(f"{name}: {len(texts)} texts, {average:.0f} words on average")
        print("  own title  ", " ".join(f"{v:5.2f}" for v in real))
        print("  other title", " ".join(f"{v:5.2f}" for v in shuffled))

    frequency = Counter(w for body, headline in train for w in body + headline)
    for name, texts in ((f"all {len(test)} test headlines", test), (f"the {len(clean)} without a near copy", clean)):
        print(f"\n{name}")
        inside = sum(w in body for body, h in texts for w in h) / sum(len(h) for _, h in texts)
        print(f"  headline words that also stand in the text: {100 * inside:.1f}%")
        for size in (4000, 8000, 20000):
            known = {w for w, _ in frequency.most_common(size)}
            lacking = [[w for w in h if w not in known] for _, h in texts]
            some = sum(bool(x) for x in lacking)
            copy = sum(any(w in b for w in x) for x, (b, _) in zip(lacking, texts))
            print(f"  word list of {size:6d}: {100 * some / len(texts):4.1f}% of headlines need a word it lacks, "
                  f"{100 * copy / len(texts):4.1f}% could copy one from the text")

    print("\nmean F1 x 100, ROUGE-1 / ROUGE-2 / ROUGE-L, against the headline (all test items)")
    rng = random.Random(0)
    lead = [b[:12] for b, _ in test]
    window = []
    for b, _ in test:
        start = rng.randrange(max(1, len(b) - 11))
        window.append(b[start:start + 12])
    others = [h for _, h in test]
    rng.shuffle(others)
    print("  first 12 words          ", mean_f1(lead, test))
    print("  the same 12, shuffled   ", mean_f1([rng.sample(x, len(x)) for x in lead], test))
    print("  12 words from anywhere  ", mean_f1(window, test))
    print("  headline of another item", mean_f1(others, test))
