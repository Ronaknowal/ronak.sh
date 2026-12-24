"""Stage 1, find the names: a published name tagger on every document. Writes found_names.json."""
import json
import re

import torch
from transformers import AutoModelForTokenClassification, AutoTokenizer

from archive import HERE, read_documents, read_entries
from spans import legal_path, to_spans

MODEL = "dslim/bert-base-NER"
torch.set_num_threads(4)
tokenizer = AutoTokenizer.from_pretrained(MODEL)
model = AutoModelForTokenClassification.from_pretrained(MODEL).eval()
labels = [model.config.id2label[k] for k in range(model.config.num_labels)]


@torch.no_grad()
def find(text):
    """(start, end, type) in characters. The first piece speaks for a word; only legal tag sequences count."""
    marks = [m.span() for m in re.finditer(r"\w+|[^\w\s]", text)]
    x = tokenizer([text[a:b] for a, b in marks], is_split_into_words=True, return_tensors="pt")
    scores = model(**x).logits[0].log_softmax(-1)
    owner = x.word_ids(0)
    rows = scores[[owner.index(t) for t in range(len(marks))]].tolist()
    return [(marks[s][0], marks[e - 1][1], kind) for s, e, kind in to_spans(legal_path(rows, labels))]


if __name__ == "__main__":
    found = {d.id: [s for s in find(d.text) if s[2] != "MISC"] for d in read_documents(read_entries())}
    (HERE / "found_names.json").write_text(json.dumps(found), encoding="utf-8", newline="\n")
    print(sum(map(len, found.values())), "names in", len(found), "documents")
