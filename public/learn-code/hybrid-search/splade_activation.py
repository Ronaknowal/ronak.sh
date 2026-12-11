"""The SPLADE term-weight computation, applied to plain bert-base-uncased.

For each input position BERT's masked-language-model head scores every one of
its 30,522 vocabulary entries. SPLADE turns those scores into one weight per
vocabulary entry: w_j = max over positions of log(1 + ReLU(score)). A trained
SPLADE model learns, through a ranking loss and a sparsity penalty, to make
most w_j exactly zero. This untrained BERT shows the computation and the
expansion terms, and what the training has to fix.

Run: python splade_activation.py
"""
import torch
from transformers import AutoModelForMaskedLM, AutoTokenizer

from bm25_scratch import BM25Index
from hs_data import document_text, load_corpus, tokenize

MODEL = "bert-base-uncased"
TEXTS = ["Drives that shut down on hot afternoons usually have blocked cabinet filters.",
         "Firmware rollback for the TX-4891-C controller."]


def splade_weights(tokenizer, network, text):
    enc = tokenizer(text, return_tensors="pt")
    with torch.no_grad():
        scores = network(**enc).logits[0]                 # (positions, vocabulary)
    weights = torch.log1p(torch.relu(scores))             # saturate and keep positives
    weights = weights * enc["attention_mask"][0, :, None] # ignore padding positions
    return enc, weights.max(dim=0).values                 # max-pool over positions


def main():
    tokenizer = AutoTokenizer.from_pretrained(MODEL)
    network = AutoModelForMaskedLM.from_pretrained(MODEL).eval()
    for text in TEXTS:
        enc, w = splade_weights(tokenizer, network, text)
        pieces = tokenizer.convert_ids_to_tokens(enc["input_ids"][0])
        present = set(enc["input_ids"][0].tolist())
        top = torch.topk(w, 20)
        print(f"\n{text!r}")
        print("  word pieces :", pieces)
        print(f"  nonzero weights: {int((w > 0).sum())} of {w.numel()}")
        print("  top 20 (* = not in the text):")
        print("   ", ", ".join(f"{tokenizer.convert_ids_to_tokens(int(i))}{'' if int(i) in present else '*'} {v:.2f}"
                               for v, i in zip(top.values.tolist(), top.indices)))

    # BM25's weights for the first text's document in the knowledge base, for comparison.
    corpus = load_corpus()
    index = BM25Index([tokenize(document_text(d)) for d in corpus])
    doc_number = next(i for i, d in enumerate(corpus) if d["id"] == "D22")
    terms = tokenize(document_text(corpus[doc_number]))
    weights = {}
    for term in sorted(set(terms)):
        tf = terms.count(term)
        weights[term] = index.idf(term) * index.term_weight(tf, index.doc_len[doc_number])
    print("\nBM25 weights for D22 (only its own terms can be nonzero):")
    print("   ", ", ".join(f"{t} {v:.2f}" for t, v in sorted(weights.items(), key=lambda x: -x[1])))


if __name__ == "__main__":
    main()
