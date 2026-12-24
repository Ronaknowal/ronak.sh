"""The same reader through the transformers library.

transformers 5 no longer ships a question-answering pipeline, so the span is still
decoded by hand. Usage: python library_bridge.py --work FOLDER
"""
import argparse

import torch
import transformers
from transformers import AutoModelForQuestionAnswering
from transformers.data.metrics import squad_metrics

from archive import ANSWERABLE, find, text
from score_answers import exact, token_f1
from train_reader import BASE, encode, load, span_loss, tokenizer


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="qa-work")
    work = ap.parse_args().work
    print("transformers", transformers.__version__)
    tok, ours = tokenizer(), load(work)
    theirs = AutoModelForQuestionAnswering.from_pretrained(BASE, num_labels=2).eval()  # this checkpoint is set up for one score
    theirs.qa_outputs.load_state_dict(ours.head.state_dict())
    getattr(theirs, theirs.base_model_prefix).load_state_dict(ours.encoder.state_dict())

    rows = [(q, text(p), a[0]) for p, q, a in ANSWERABLE]
    x, off = encode(tok, [r[0] for r in rows], [r[1] for r in rows], 128)
    S, E = torch.zeros_like(x["allowed"]), torch.zeros_like(x["allowed"])
    first, last = [], []
    for r, (_, passage, answer) in enumerate(rows):
        a, b = find(answer, passage)
        inside = [k for k in range(1, S.shape[1]) if x["allowed"][r, k] and off[r, k, 0] >= a and off[r, k, 1] <= b]
        first.append(inside[0]); last.append(inside[-1])
        S[r, inside[0]] = E[r, inside[-1]] = True
    with torch.no_grad():
        start, end = ours(**x)
        lib = theirs(input_ids=x["ids"], token_type_ids=x["types"], attention_mask=x["mask"],
                     start_positions=torch.tensor(first), end_positions=torch.tensor(last))
        everywhere = torch.ones_like(x["allowed"])
        raw = ours(x["ids"], x["types"], x["mask"], everywhere)
    ok = x["allowed"]
    print("largest score difference on allowed positions", f"{max((start - lib.start_logits)[ok].abs().max(), (end - lib.end_logits)[ok].abs().max()).item():.1e}")
    print(f"library loss {lib.loss.item():.4f}   half of ours over every position {span_loss(*raw, S, E).item() / 2:.4f}   "
          f"half of ours over [CLS] and passage {span_loss(start, end, S, E).item() / 2:.4f}")

    pairs = [("the Pellow Company", "Pellow Company"), ("31 metres", "it is 31 metres tall"), ("nineteen years", "19 years"), ("", "Lydford"), ("", "")]
    agree = all(squad_metrics.compute_exact(a, g) == exact(g, [a]) and abs(squad_metrics.compute_f1(a, g) - token_f1(g, [a])) < 1e-12 for a, g in pairs)
    print("library exact match and F1 agree with ours on", len(pairs), "pairs:", agree)

    long = " ".join(text(p) for p in ("lighthouse", "morcom", "library"))
    b = tok("Who was the first librarian?", long, truncation="only_second", max_length=96, stride=32,
            return_overflowing_tokens=True, return_offsets_mapping=True)
    starts = [next(o[0] for o, s in zip(b["offset_mapping"][i], b.sequence_ids(i)) if s == 1) for i in range(len(b["input_ids"]))]
    room = sum(s == 1 for s in b.sequence_ids(0))
    print(f"stride=32 on a long text: {len(starts)} windows of up to {room} passage tokens, starting at characters {starts}")
    print(f"so stride is the overlap; the step is {room} - 32 = {room - 32} tokens")


if __name__ == "__main__":
    main()
