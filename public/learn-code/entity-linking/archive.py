"""The invented archive of Harrow Vale: entries, documents, and checks that need no language model.

A name is a stretch of characters: start is included, end is excluded.
Run this file to print what the documents hold and how far simple habits would get.
"""
import re
import unicodedata
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path

HERE = Path(__file__).parent
KINDS = {"full", "W", "P", "N", "X", "C", "U", "S", "O"}


@dataclass(frozen=True)
class Entry:
    id: str
    title: str
    type: str
    others: tuple
    links: int
    description: str


@dataclass(frozen=True)
class Name:
    doc: str
    start: int
    end: int
    text: str
    type: str = ""          # filled for listed names; the finder fills it for the names it finds
    answer: str = ""        # an entry id, or "none:label"; the label keeps unlisted people apart
    kind: str = ""

    @property
    def entry(self):
        return None if self.answer.startswith("none:") else self.answer


@dataclass(frozen=True)
class Document:
    id: str
    family: str
    part: str
    text: str
    names: tuple

    @property
    def sentences(self):
        """(start, end) of every sentence."""
        cuts = [0] + [m.end() for m in re.finditer(r"[.!?] +(?=[A-Z])", self.text)] + [len(self.text)]
        return list(zip(cuts, cuts[1:]))

    def sentence(self, name):
        return next(i for i, (a, b) in enumerate(self.sentences) if a <= name.start < b)


def read_entries(path=HERE / "knowledge_base.txt"):
    entries = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if line and not line.startswith("#"):
            id_, title, type_, others, links, description = [part.strip() for part in line.split("|")]
            if id_ in entries or type_ not in ("PER", "ORG", "LOC"):
                raise ValueError(f"bad entry: {line}")
            entries[id_] = Entry(id_, title, type_, tuple(o.strip() for o in others.split(";") if o.strip()), int(links), description)
    return entries


# People without an entry are PER. All our unlisted names are people.
def read_documents(entries, path=HERE / "documents.txt"):
    documents, part = [], None
    for line in path.read_text(encoding="utf-8").splitlines():
        if line in ("#dev", "#test"):
            part = line[1:]
        if not line or line.startswith("#"):
            continue
        id_, family, marked = [x.strip() for x in line.split("|", 2)]
        text, names, at = "", [], 0
        for m in re.finditer(r"\{([^|{}]+)\|([^|{}]+)\|([^|{}]+)\}", marked):
            text += marked[at:m.start()]
            surface, answer, kind = m.groups()
            if kind not in KINDS or (answer not in entries and not answer.startswith("none:")):
                raise ValueError(f"{id_}: {m.group()}")
            type_ = entries[answer].type if answer in entries else "PER"
            names.append(Name(id_, len(text), len(text) + len(surface), surface, type_, answer, kind))
            text, at = text + surface, m.end()
        documents.append(Document(id_, family, part, text + marked[at:], tuple(names)))
    return documents


# ---------------------------------------------------------------- short lists

def match_key(text):
    """Used only for comparing: one spelling of characters, no case, no punctuation."""
    text = unicodedata.normalize("NFKC", text).casefold().replace("&", " and ")
    return " ".join(re.findall(r"\w+", text))


def pieces(text, n=3):
    key = f" {match_key(text)} "
    return {key[i:i + n] for i in range(len(key) - n + 1)}


def jaccard(a, b):
    return len(a & b) / len(a | b) if a | b else 0.0


class ShortLists:
    """Look a name up in the table; only if the table has nothing, compare pieces of the titles."""

    def __init__(self, entries, least=0.3):
        self.entries, self.least, self.table, self.titles = entries, least, defaultdict(set), defaultdict(set)
        for e in entries.values():
            self.titles[match_key(e.title)].add(e.id)
            for form in (e.title, *e.others):
                self.table[match_key(form)].add(e.id)
        self.pieces = {e.id: pieces(e.title) for e in entries.values()}

    def by_links(self, ids):
        return sorted(ids, key=lambda i: (-self.entries[i].links, i))

    def by_title(self, name):
        return self.by_links(self.titles.get(match_key(name), ()))

    def by_table(self, name):
        return self.by_links(self.table.get(match_key(name), ()))

    def by_pieces(self, name):
        mine = pieces(name)
        near = {i: jaccard(mine, p) for i, p in self.pieces.items()}
        return sorted((i for i in near if near[i] >= self.least), key=lambda i: (-near[i], i))

    def __call__(self, name, k):
        return (self.by_table(name) or self.by_pieces(name))[:k]


# ---------------------------------------------------------------- what is in the documents

def summary(documents, entries, lists, k):
    names = [n for d in documents for n in d.names]
    listed = [n for n in names if n.entry]
    kinds = Counter(n.kind for n in names)
    print(f"{len(documents)} documents, {len({d.family for d in documents})} families, {len(names)} names, {len(listed)} listed")
    print("   kinds:", ", ".join(f"{kind} {kinds[kind]}" for kind in ("full", "W", "P", "N", "X", "C", "U", "S", "O")))
    short = [n for n in listed if n.kind in "WPNXC"]
    top = sum(lists.by_table(n.text)[0] == n.entry for n in short)
    print(f"   short listed names that mean the commonest entry: {top} of {len(short)}")
    print(f"   right entry on a list of {k}: {sum(n.entry in lists(n.text, k) for n in listed)} of {len(listed)} listed names")


def habits(documents, entries, lists, k):
    """How often a habit that never reads the sentence gives the right answer (none counts as an answer)."""
    names = [n for d in documents for n in d.names]
    commonest = lambda n: next(iter(sorted(lists(n.text, k), key=lambda i: (-entries[i].links, i))), None)
    first_id = lambda n: min(lists(n.text, k), default=None)
    title = lambda n: next(iter(lists.by_title(n.text)), None)
    person = lambda n: next((i for i in lists(n.text, k) if entries[i].type == "PER"), None)
    rules = {"always none": lambda n: None, "exact title or none": title, "commonest on the list": commonest,
             "first by id": first_id, "first person on the list": person}
    for label, rule in rules.items():
        print(f"   {label:26} {sum(rule(n) == n.entry for n in names):3} of {len(names)}")
    for label, group in (("place in the document", lambda d, i: min(i, 5) + 1), ("names in the document", lambda d, i: len(d.names)),
                         ("words in the name", lambda d, i: len(d.names[i].text.split()))):
        share = defaultdict(list)
        for d in documents:
            for i, n in enumerate(d.names):
                share[group(d, i)].append(n.entry is None)
        print(f"   none, by {label}:", ", ".join(f"{g}: {sum(v)}/{len(v)}" for g, v in sorted(share.items())))


if __name__ == "__main__":
    entries = read_entries()
    documents, lists, k = read_documents(entries), ShortLists(entries), 3
    print(len(entries), "entries")
    for part in ("dev", "test"):
        print(f"\n{part}")
        chosen = [d for d in documents if d.part == part]
        summary(chosen, entries, lists, k)
        habits(chosen, entries, lists, k)
