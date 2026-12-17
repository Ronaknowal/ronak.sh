"""Build next-token training batches from two tokenized documents.

Pure Python and NumPy: padding, attention masks, position IDs, labels,
the shifted prediction slots, and two packing policies. No model is needed:
every array here is decided before the forward pass.

Run:  python batch_builder.py
"""
import numpy as np

IGNORE = -100          # label value that the loss skips (PyTorch's default ignore_index)
EOS = 50256            # GPT-2's <|endoftext|>; GPT-2 has no separate padding token
PAD = EOS              # common choice: reuse EOS as the padding ID

# Token IDs from the GPT-2 tokenizer (see gpt2_batch_check.py), EOS appended.
DOCS = {
    "A": ([5812, 13674, 0, EOS], ["Oh", " dear", "!", "EOS"]),
    "B": ([35, 259, 993, 616, 13674, 0, EOS], ["D", "in", "ah", " my", " dear", "!", "EOS"]),
}


def pad_batch(docs, side="right"):
    """Return input_ids, attention_mask, position_ids and same-length labels."""
    width = max(len(ids) for ids in docs)
    rows = {"input_ids": [], "attention_mask": [], "position_ids": [], "labels": []}
    for ids in docs:
        gap = width - len(ids)
        real = [1] * len(ids)
        if side == "right":
            ids_row, mask_row = ids + [PAD] * gap, real + [0] * gap
        else:
            ids_row, mask_row = [PAD] * gap + ids, [0] * gap + real
        mask = np.array(mask_row)
        # Count real tokens so the first real token is position 0 on either side.
        positions = np.maximum(np.cumsum(mask) - 1, 0)
        # Padding is decided by POSITION (the mask), never by comparing IDs with PAD:
        # here PAD == EOS, and every real EOS must stay a target.
        labels = np.where(mask == 1, ids_row, IGNORE)
        # A document's first token has no context, so it is never a target. With left
        # padding it would otherwise be "predicted" from the padding slot before it.
        labels[gap if side == "left" else 0] = IGNORE
        rows["input_ids"].append(ids_row)
        rows["attention_mask"].append(mask_row)
        rows["position_ids"].append(positions)
        rows["labels"].append(labels)
    return {key: np.array(value) for key, value in rows.items()}


def prediction_slots(labels):
    """The model's internal shift: logits at slot i are scored against labels[i + 1]."""
    targets = labels[:, 1:]
    return targets, targets != IGNORE


def allowed_keys(attention_mask, doc_ids=None):
    """allowed[b, i, j]: may query position i read key position j?"""
    batch, length = attention_mask.shape
    i = np.arange(length)
    causal = i[None, :] <= i[:, None]                           # key not later than query
    key_real = attention_mask[:, None, :] == 1                  # key is not padding
    allowed = causal[None] & key_real
    if doc_ids is not None:                                     # same document only
        allowed &= doc_ids[:, :, None] == doc_ids[:, None, :]
    return allowed


def pack(docs, policy):
    """One row with no padding. policy: 'stream' or 'separate' documents."""
    input_ids = [token for ids in docs for token in ids]
    doc_ids = [d for d, ids in enumerate(docs) for _ in ids]
    if policy == "stream":
        positions = list(range(len(input_ids)))
        labels = list(input_ids)                                # every transition is scored
    else:
        positions = [p for ids in docs for p in range(len(ids))]   # restart per document
        labels = [IGNORE if p == 0 else t for t, p in zip(input_ids, positions)]
    starts = np.cumsum([0] + [len(ids) for ids in docs])        # cu_seqlens for varlen kernels
    return (np.array([input_ids]), np.array([doc_ids]), np.array([positions]),
            np.array([labels]), starts)


def show(name, array):
    print(f"{name:15}", " ".join(f"{v:>6}" for v in np.ravel(array)))


def grid(allowed):
    return "\n".join("   " + " ".join("1" if a else "." for a in row) for row in allowed)


if __name__ == "__main__":
    docs = [ids for ids, _ in DOCS.values()]
    for name, (ids, pieces) in DOCS.items():
        print(f"document {name}: {pieces} -> {ids}")

    print("\n== right padding ==")
    batch = pad_batch(docs, "right")
    for b in range(2):
        print(f"row {b}")
        for key in ("input_ids", "attention_mask", "position_ids", "labels"):
            show(key, batch[key][b])
    targets, eligible = prediction_slots(batch["labels"])
    print("eligible targets per row:", eligible.sum(axis=1).tolist(), "total:", int(eligible.sum()))
    print("prediction slots per row:", targets.shape[1], "(T - 1)")
    allowed = allowed_keys(batch["attention_mask"])
    print("row 0 allowed keys (query down, key across):")
    print(grid(allowed[0]))

    print("\n== left padding ==")
    left = pad_batch(docs, "left")
    show("input_ids", left["input_ids"][0])
    show("attention_mask", left["attention_mask"][0])
    show("position_ids", left["position_ids"][0])
    allowed_left = allowed_keys(left["attention_mask"])
    print("row 0 allowed keys:")
    print(grid(allowed_left[0]))
    empty = [i for i in range(allowed_left.shape[1]) if not allowed_left[0, i].any()]
    print("query rows with no allowed key:", empty)
    print("eligible targets per row:", prediction_slots(left["labels"])[1].sum(axis=1).tolist())

    print("\n== packing ==")
    for policy in ("stream", "separate"):
        ids, doc_ids, positions, labels, starts = pack(docs, policy)
        print(f"policy: {policy}")
        show("input_ids", ids)
        show("doc_ids", doc_ids)
        show("position_ids", positions)
        show("labels", labels)
        rule = None if policy == "stream" else doc_ids
        allowed = allowed_keys(np.ones_like(ids), rule)
        _, eligible = prediction_slots(labels)
        print("allowed cells:", int(allowed.sum()), " eligible targets:", int(eligible.sum()),
              " cu_seqlens:", starts.tolist())
        print(grid(allowed[0]))
