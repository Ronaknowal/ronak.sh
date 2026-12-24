"""Choose an entry for a name, or for a group of names, or say that none fits."""
import json
import math
import re
from collections import Counter
from dataclasses import dataclass, replace

from archive import HERE, Name, ShortLists, match_key, read_documents, read_entries

K = 3                                       # length of the list
WINDOWS = ("sentence", "document")
WEIGHTS = (0, 0.25, 0.5, 1, 2)              # weight of the earlier links beside the text
ARMS = {"links": "commonest entry", "overlap": "shared words", "encoder": "MiniLM encoder", "cross": "cross-encoder"}
COMMON = set("a an the and or of to in on at by for from with without that this these it its he she they him her his their them "
             "is are was were be been has had have not no who which as up out off over into than then there will would could s".split())


def window_text(doc, name, window):
    if window == "document":
        return doc.text
    a, b = doc.sentences[doc.sentence(name)]
    return doc.text[a:b].strip()


def question(doc, name, window):
    """The name comes first: two names of one sentence would otherwise ask the same question."""
    return f"{name.text}. {window_text(doc, name, window)}"


def words(text):
    return [w for w in re.findall(r"[a-z0-9]+", text.casefold()) if w not in COMMON]


class Texts:
    """Raw text scores. Shared words are counted here; the two models were run by score_pairs.py."""

    def __init__(self, entries, saved=HERE / "text_scores.json"):
        self.vectors, texts = {}, {i: f"{e.title}. {e.description}" for i, e in entries.items()}
        seen = Counter(w for t in texts.values() for w in set(words(t)))
        self.rare = {w: math.log(len(texts) / n) for w, n in seen.items()}
        self.vectors = {i: self.vector(t) for i, t in texts.items()}
        self.saved = json.loads(saved.read_text(encoding="utf-8")) if saved.exists() else {}

    def vector(self, text):
        counts = {w: n * self.rare[w] for w, n in Counter(words(text)).items() if w in self.rare}
        size = math.sqrt(sum(v * v for v in counts.values())) or 1.0
        return {w: v / size for w, v in counts.items()}

    def shared(self, text, entry):
        return sum(v * self.vectors[entry].get(w, 0.0) for w, v in self.vector(text).items())

    def __call__(self, arm, doc, name, window, entry):
        if arm == "overlap":
            return self.shared(question(doc, name, window), entry)
        place = "document" if window == "document" else str(doc.sentence(name))
        return self.saved[doc.id][place][name.text][entry][("encoder", "cross").index(arm)]


@dataclass(frozen=True)
class Chooser:
    texts: Texts
    entries: dict
    arm: str
    window: str = "sentence"
    weight: float = 0
    cut: float = float("-inf")
    text_scale: tuple = (0.0, 1.0)          # mean and spread on the dev documents
    link_scale: tuple = (0.0, 1.0)

    def raw(self, doc, group, entry):
        """The text score, averaged over the names of a group."""
        return sum(self.texts(self.arm, doc, n, self.window, entry) for n in group) / len(group)

    def score(self, doc, group, entry):
        (m, s), (ml, sl) = self.text_scale, self.link_scale
        links = (math.log(self.entries[entry].links + 1) - ml) / sl
        return links if self.arm == "links" else (self.raw(doc, group, entry) - m) / s + self.weight * links

    def best(self, doc, group, ids):
        """The place on the list never counts: equal scores go to the entry whose id comes first."""
        return max(((self.score(doc, group, i), i) for i in sorted(ids)), key=lambda p: p[0], default=(float("-inf"), None))

    def __call__(self, doc, group, ids):
        score, entry = self.best(doc, group, ids)
        return entry if entry is not None and score > self.cut else None


def scale(values):
    mean = sum(values) / len(values)
    return mean, math.sqrt(sum((v - mean) ** 2 for v in values) / len(values)) or 1.0


def tune(texts, entries, arm, cases):
    """cases: (document, group, list). Returns the best chooser on them and the table of all settings.

    Equal results go to the sentence, then to the smaller weight, then to the lower cut-off.
    """
    pairs = [(doc, group, i) for doc, group, ids in cases for i in ids]
    link_scale = scale([math.log(entries[i].links + 1) for _, _, i in pairs])
    best, table = (-1, None), []
    for window in WINDOWS if arm != "links" else WINDOWS[:1]:
        base = Chooser(texts, entries, arm, window, link_scale=link_scale)
        if arm != "links":
            base = replace(base, text_scale=scale([base.raw(*p) for p in pairs]))
        for weight in WEIGHTS if arm != "links" else (0,):
            chooser = replace(base, weight=weight)
            top = [(*chooser.best(doc, group, ids), group) for doc, group, ids in cases]
            values = sorted({s for s, i, _ in top if i is not None})
            cuts = [float("-inf"), *((a + b) / 2 for a, b in zip(values, values[1:])), float("inf")]
            right = lambda cut: sum((i if i is not None and s > cut else None) == n.entry for s, i, group in top for n in group)
            count, cut = max(((right(c), -at) for at, c in enumerate(cuts)))
            cut = cuts[-cut]
            table.append((window, weight, cut, count))
            if count > best[0]:
                best = count, replace(chooser, cut=cut)
    return best[1], table


# ---------------------------------------------------------------- groups of names in one document

def fits(later, earlier):
    return later.type == earlier.type and set(match_key(later.text).split()) <= set(match_key(earlier.text).split())


def group_names(names):
    """A name joins the nearest earlier name that holds all its words and has the same type."""
    groups, home = [], {}
    for at, name in enumerate(names):
        before = next((b for b in reversed(range(at)) if fits(name, names[b])), None)
        if before is None:
            home[at] = len(groups)
            groups.append([name])
        else:
            home[at] = home[before]
            groups[home[at]].append(name)
    return groups


def longest(group):
    return max(group, key=lambda n: (len(match_key(n.text).split()), len(n.text), -n.start))


if __name__ == "__main__":
    entries = read_entries()
    documents, lists, texts = read_documents(entries), ShortLists(entries), Texts(entries, HERE / "none")
    for doc in documents:                   # two different names must never ask the same question
        for window in WINDOWS:
            asked = {n.text: question(doc, n, window) for n in doc.names}
            assert len(set(asked.values())) == len(asked), doc.id
    print("every name asks its own question")
    for part in ("dev", "test"):
        docs = [d for d in documents if d.part == part]
        many = [(d, n) for d in docs for n in d.names if len(lists(n.text, K)) > 1]
        commonest = sum(max(lists(n.text, K), key=lambda i: entries[i].links) == n.entry for _, n in many)
        swapped = 0
        for d, n in many:                   # the same name, asked with every other document of its part
            others = [o for o in docs if o.family != d.family]
            pick = lambda o: max(sorted(lists(n.text, K)), key=lambda i: texts.shared(f"{n.text}. {o.text}", i))
            swapped += sum(pick(o) == n.entry for o in others) / len(others)
        single = hits = 0
        for d, n in many:
            if n.kind in "WPNXC":
                sent = set(words(window_text(d, n, "sentence"))) - set(words(n.text))
                share = [i for i in lists.by_table(n.text) if sent & set(words(entries[i].description))]
                single += len(share) == 1
                hits += share == [n.entry]
        print(f"{part}: {len(many)} names with two or more on the list; commonest right {commonest}, "
              f"shared words with another family's document {swapped:.1f}")
        print(f"      short names whose sentence shares a word with exactly one entry of the name: {single}, the right one {hits}")
