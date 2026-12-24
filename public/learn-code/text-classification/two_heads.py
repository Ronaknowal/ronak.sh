"""One encoder, two heads: which vector feeds which answer, and which piece carries the label."""
import torch
from transformers import AutoModel, AutoTokenizer

NAME = "dslim/bert-base-NER"             # only its tokenizer and encoder are used here
torch.manual_seed(0)
tokenizer, encoder = AutoTokenizer.from_pretrained(NAME), AutoModel.from_pretrained(NAME).eval()
words = ["Ngozi", "left", "Northwind"]
tags, names = ["B-PER", "O", "B-ORG"], ["O", "B-PER", "I-PER", "B-ORG", "I-ORG"]

x = tokenizer([words], is_split_into_words=True, return_tensors="pt")
owner = x.word_ids(0)                                    # the word of each piece; None for [CLS] and [SEP]
first = [p for p, w in enumerate(owner) if w is not None and owner[p - 1] != w]
labels = torch.full_like(x["input_ids"], -100)           # -100: this place does not count in the loss
labels[0, first] = torch.tensor([names.index(t) for t in tags])

with torch.no_grad():
    h = encoder(**x).last_hidden_state                   # one vector per piece
document_head = torch.nn.Linear(h.shape[-1], 4)          # four topics
token_head = torch.nn.Linear(h.shape[-1], len(names))    # five tags
document_scores, token_scores = document_head(h[:, 0]), token_head(h)
loss = torch.nn.functional.cross_entropy(token_scores[0], labels[0])       # skips -100
by_hand = -token_scores[0, first].log_softmax(-1)[range(3), labels[0, first]].mean()

print("pieces ", tokenizer.convert_ids_to_tokens(x["input_ids"][0]))
print("word   ", owner)
print("label  ", labels[0].tolist())
print("vectors", tuple(h.shape), " document scores", tuple(document_scores.shape), " tag scores", tuple(token_scores.shape))
print("loss over the three first pieces only:", torch.isclose(loss, by_hand).item())
print("numbers in the encoder", f"{sum(p.numel() for p in encoder.parameters()):,}", " in the token head", f"{sum(p.numel() for p in token_head.parameters()):,}")
