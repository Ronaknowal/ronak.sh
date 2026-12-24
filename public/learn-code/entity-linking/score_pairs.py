"""Compare every name with the entries it could mean, with two published models. Writes text_scores.json.

encoder: all-MiniLM-L6-v2 turns the question and the entry into one vector each; the score is their cosine.
cross:   ms-marco-MiniLM-L-6-v2 reads the two texts together; the score is its raw output, not squashed.
"""
import json

import torch
from transformers import AutoModel, AutoModelForSequenceClassification, AutoTokenizer

from archive import HERE, Name, ShortLists, read_documents, read_entries
from linking import question

torch.set_num_threads(4)
ENCODER, CROSS = "sentence-transformers/all-MiniLM-L6-v2", "cross-encoder/ms-marco-MiniLM-L-6-v2"


def batches(items, size=64):
    return (items[i:i + size] for i in range(0, len(items), size))


@torch.no_grad()
def vectors(texts):
    tokenizer, model, out = AutoTokenizer.from_pretrained(ENCODER), AutoModel.from_pretrained(ENCODER).eval(), []
    for part in batches(texts):
        x = tokenizer(part, padding=True, truncation=True, max_length=256, return_tensors="pt")
        mask = x["attention_mask"].unsqueeze(-1)
        mean = (model(**x).last_hidden_state * mask).sum(1) / mask.sum(1)
        out.append(torch.nn.functional.normalize(mean, dim=1))
    return dict(zip(texts, torch.cat(out)))


@torch.no_grad()
def read_together(pairs):
    tokenizer, model, out = AutoTokenizer.from_pretrained(CROSS), AutoModelForSequenceClassification.from_pretrained(CROSS).eval(), []
    for part in batches(pairs):
        x = tokenizer([a for a, _ in part], [b for _, b in part], padding=True, truncation=True, max_length=256, return_tensors="pt")
        out += model(**x).logits[:, 0].tolist()
    return out


if __name__ == "__main__":
    entries = read_entries()
    lists, found = ShortLists(entries), json.loads((HERE / "found_names.json").read_text(encoding="utf-8"))
    entry_text = {i: f"{e.title}. {e.description}" for i, e in entries.items()}
    rows = []
    for d in read_documents(entries):
        names = [*d.names, *(Name(d.id, s, e, d.text[s:e], kind) for s, e, kind in found[d.id])]
        ids = {i for n in names for i in lists(n.text, 8)} | {n.entry for n in d.names if n.entry}
        for place, name, asked in sorted({(str(d.sentence(n)), n.text, question(d, n, "sentence")) for n in names}
                                         | {("document", n.text, question(d, n, "document")) for n in names}):
            rows += [(d.id, place, name, i, asked) for i in sorted(ids)]
    vector = vectors(sorted({r[4] for r in rows} | set(entry_text.values())))
    cross = read_together([(r[4], entry_text[r[3]]) for r in rows])
    saved = {}
    for (doc, place, name, i, asked), c in zip(rows, cross):
        cosine = float(vector[asked] @ vector[entry_text[i]])
        saved.setdefault(doc, {}).setdefault(place, {}).setdefault(name, {})[i] = [round(cosine, 4), round(c, 3)]
    (HERE / "text_scores.json").write_text(json.dumps(saved, separators=(",", ":")), encoding="utf-8", newline="\n")
    print(len(rows), "pairs scored by both models")
