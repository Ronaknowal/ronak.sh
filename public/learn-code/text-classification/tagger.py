"""A published name tagger, read three ways."""
import torch
from transformers import AutoModelForTokenClassification, AutoTokenizer

from spans import broken, legal_path, to_spans

NAME = "dslim/bert-base-NER"
device = "cuda" if torch.cuda.is_available() else "cpu"
torch.set_num_threads(4)
if device == "cuda":
    torch.cuda.set_per_process_memory_fraction(0.6)
print("device:", torch.cuda.get_device_name(0) if device == "cuda" else "processor")
tokenizer = AutoTokenizer.from_pretrained(NAME)
model = AutoModelForTokenClassification.from_pretrained(NAME).eval().to(device)
labels = [model.config.id2label[k] for k in range(model.config.num_labels)]


@torch.no_grad()
def tag(batch, longest=256):
    """For each list of words, the score of every tag at the first piece of every word."""
    x = tokenizer(batch, is_split_into_words=True, return_tensors="pt", padding=True, truncation=True, max_length=longest)
    scores = model(**x.to(device)).logits.log_softmax(-1).float().cpu()
    out = []
    for i, words in enumerate(batch):
        owner = x.word_ids(i)                                   # which word each piece belongs to
        first = [owner.index(t) for t in range(len(words)) if t in owner]
        out.append(scores[i, first].tolist())
    return out


def readings(scores):
    """The best tag at each word, and the spans under the three reading rules."""
    top = [labels[row.index(max(row))] for row in scores]
    return top, {"begin repair": to_spans(top, "begin"), "discard repair": to_spans(top, "discard"),
                 "legal reading": to_spans(legal_path(scores, labels))}


__all__ = ["broken", "device", "labels", "readings", "tag", "tokenizer"]
