"""Open the cross-encoder: build the paired input by hand, run the network,
and compare with CrossEncoder.predict. Then measure how much the document's
token states change when only the query changes.

Run: python cross_encoder_inside.py
"""
import torch
from sentence_transformers import CrossEncoder
from transformers import AutoModelForSequenceClassification, AutoTokenizer

RERANKER = "cross-encoder/ms-marco-MiniLM-L-6-v2"
DOC = "Small hydraulic leaks at fittings usually come from loose JIC connections."
QUERIES = ["oil dripping from a pipe joint", "how often to grease bearings"]


def main():
    tokenizer = AutoTokenizer.from_pretrained(RERANKER)
    network = AutoModelForSequenceClassification.from_pretrained(RERANKER).eval()

    pair = tokenizer(QUERIES[0], DOC, return_tensors="pt")
    tokens = tokenizer.convert_ids_to_tokens(pair["input_ids"][0])
    print("one input sequence :", " ".join(tokens))
    print("segment ids        :", pair["token_type_ids"][0].tolist())

    with torch.no_grad():
        out = network(**pair, output_hidden_states=True)
    print(f"logit by hand      : {out.logits[0, 0].item():.4f}")
    library = CrossEncoder(RERANKER, device="cpu")
    print(f"CrossEncoder score : {float(library.predict([(QUERIES[0], DOC)])[0]):.4f}")
    print("scores for both queries:", [round(float(s), 4) for s in library.predict([(q, DOC) for q in QUERIES])])

    # Final-layer states of the document's tokens under each query.
    states = []
    for query in QUERIES:
        enc = tokenizer(query, DOC, return_tensors="pt")
        with torch.no_grad():
            hidden = network(**enc, output_hidden_states=True).hidden_states[-1][0]
        doc_part = enc["token_type_ids"][0] == 1
        states.append(hidden[doc_part][:-1])          # drop the closing [SEP]
    shift = torch.nn.functional.cosine_similarity(states[0], states[1], dim=-1)
    print(f"cross-encoder: mean cosine between the document's token states under the two queries = {shift.mean():.4f}")


if __name__ == "__main__":
    main()
