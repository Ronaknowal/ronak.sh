"""The same two models on the texts of the second test. Writes one file of scores for each file of texts, once. Uses the functions of score_pairs.py."""
import json

import compare_ways                         # makes the new kinds of names known
from archive import HERE, ShortLists, read_documents, read_entries
from linking import question
from score_pairs import read_together, vectors

def score_texts(file, scores):
    rows = []
    for d in read_documents(entries, file):
        ids = sorted({i for n in d.names for i in lists(n.text, 8)} | {n.entry for n in d.names if n.entry})
        asked = {(str(d.sentence(n)), n.text, question(d, n, "sentence")) for n in d.names}
        asked |= {("document", n.text, question(d, n, "document")) for n in d.names}
        rows += [(d.id, place, name, i, text) for place, name, text in sorted(asked) for i in ids]
    vector = vectors(sorted({r[4] for r in rows} | set(entry_text.values())))
    cross, saved = read_together([(r[4], entry_text[r[3]]) for r in rows]), {}
    for (doc, place, name, i, text), c in zip(rows, cross):
        pair = [round(float(vector[text] @ vector[entry_text[i]]), 4), round(c, 3)]
        saved.setdefault(doc, {}).setdefault(place, {}).setdefault(name, {})[i] = pair
    scores.write_text(json.dumps(saved, separators=(",", ":")), encoding="utf-8", newline="\n")
    print(file.name, len(rows), "pairs scored by both models")


if __name__ == "__main__":
    entries = read_entries()
    lists = ShortLists(entries)
    entry_text = {i: f"{e.title}. {e.description}" for i, e in entries.items()}
    for name in ("practice_2", "test_2"):
        if (HERE / f"{name}.txt").exists() and not (HERE / f"{name}.scores.json").exists():
            score_texts(HERE / f"{name}.txt", HERE / f"{name}.scores.json")
