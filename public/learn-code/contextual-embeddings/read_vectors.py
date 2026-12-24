"""Read one word's vector out of a pretrained model, correctly.

python read_vectors.py          needs torch, transformers and the bert-base-uncased weights
"""
import os
import re

import torch
from transformers import AutoModel, AutoTokenizer

DEVICE = os.environ.get("DEVICE") or ("cuda" if torch.cuda.is_available() else "cpu")


def load(name):
    tokenizer = AutoTokenizer.from_pretrained(name)
    if tokenizer.pad_token is None:            # GPT-2 has none; the mask hides it
        tokenizer.pad_token = tokenizer.eos_token
    tokenizer.padding_side = "right"
    return tokenizer, AutoModel.from_pretrained(name).to(DEVICE).eval()


def word_span(text, word):
    """Characters [start, end) of the only whole-word match."""
    found = list(re.finditer(rf"\b{re.escape(word)}\b", text, re.IGNORECASE))
    if len(found) != 1:
        raise ValueError(f"{word!r} occurs {len(found)} times in {text!r}")
    return found[0].span()


@torch.no_grad()
def word_vectors(tokenizer, model, texts, spans, pieces="mean", use_mask=True):
    """Return [entries, texts, width]. Entry 0 enters block 1; entry k leaves block k."""
    batch = tokenizer(texts, return_tensors="pt", padding=True, return_offsets_mapping=True)
    offsets = batch.pop("offset_mapping").tolist()
    if not use_mask:                           # a mistake, kept here to measure it
        batch["attention_mask"] = torch.ones_like(batch["attention_mask"])
    states = torch.stack(model(**batch.to(DEVICE), output_hidden_states=True).hidden_states)
    rows = []
    for i, (start, end) in enumerate(spans):
        places = [p for p, (a, b) in enumerate(offsets[i]) if b > a and a < end and b > start]
        if not places:
            raise ValueError(f"no piece covers {texts[i][start:end]!r}")
        if pieces == "first":
            places = places[:1]
        elif pieces == "last":
            places = places[-1:]
        rows.append(states[:, i, places].mean(1))
    return torch.stack(rows, 1).float().cpu()


def cos(a, b):
    return torch.nn.functional.cosine_similarity(a, b, dim=-1)


def main():
    print("device:", DEVICE)
    tokenizer, model = load("bert-base-uncased")

    texts = ["She asked the bank for a loan.", "We sat on the bank and watched the ducks."]
    spans = [word_span(t, "bank") for t in texts]
    vectors = word_vectors(tokenizer, model, texts, spans)
    row = model.get_input_embeddings().weight[tokenizer.convert_tokens_to_ids("bank")]
    print("\n1. 'bank' in two sentences:", tuple(vectors.shape), "= entries, sentences, numbers")
    print(f"   input table      {cos(row, row).item():.3f}   (the same row twice)")
    for entry in (0, 1, 6, 11, 12):
        print(f"   entry {entry:<2}         {cos(vectors[entry, 0], vectors[entry, 1]).item():.3f}")

    print("\n2. A short text padded to the length of a long one, entry 12")
    long_text = "The bank beside the old stone bridge was covered in reeds, nettles and wild mint."
    pair, where = [texts[0], long_text], [spans[0], word_span(long_text, "bank")]
    alone = word_vectors(tokenizer, model, pair[:1], where[:1])[12, 0]
    for use_mask in (True, False):
        padded = word_vectors(tokenizer, model, pair, where, use_mask=use_mask)[12, 0]
        print(f"   mask {'passed ' if use_mask else 'ignored'}   cosine with the unpadded vector "
              f"{cos(alone, padded).item():.4f}   largest change {(alone - padded).abs().max().item():.4f}")

    print("\n3. Words cut into several pieces, entry 12")
    for text, word in [("The snowboarder waved at us.", "snowboarder"),
                       ("Her handwriting was unreadable.", "unreadable"),
                       ("The beekeeper opened the hive.", "beekeeper")]:
        span = [word_span(text, word)]
        first, last, mean = (word_vectors(tokenizer, model, [text], span, p)[12, 0]
                             for p in ("first", "last", "mean"))
        print(f"   {' '.join(tokenizer.tokenize(word)):<24} first/last {cos(first, last).item():.3f}"
              f"   first/mean {cos(first, mean).item():.3f}")

    print("\n4. One entry too early: 'bank' in sentence 1")
    print(f"   entry 11 against entry 12: {cos(vectors[11, 0], vectors[12, 0]).item():.3f}")


if __name__ == "__main__":
    main()
