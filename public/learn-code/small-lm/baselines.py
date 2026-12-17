"""Count-based baselines on exactly the same targets as the neural model.

An order-n model predicts each ID from the n-1 IDs before it, using counts from the
training stream plus k added to every one of the 257 possible next IDs (add-k
smoothing). Order 1 ignores context. The uniform distribution over all 257 IDs is
printed first as the score of a model that has learned nothing.
The order and k are chosen on the tune split; the test split is scored once.

Run: python baselines.py --out my-results
"""
import argparse
import json
import math
from collections import Counter
from pathlib import Path

from lm_common import EOS, VOCAB, bits_per_byte, read_split, stream, text_bytes

ORDERS = [1, 2, 3, 4, 5]
KS = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1.0]


class AddK:
    def __init__(self, train_ids, order, k):
        self.order, self.k = order, k
        ids = [EOS] * (order - 1) + train_ids          # pad the context of the first targets with EOS
        self.pairs = Counter(tuple(ids[i - order + 1:i + 1]) for i in range(order, len(ids)))
        self.contexts = Counter(tuple(ids[i - order + 1:i]) for i in range(order, len(ids)))

    def target_nll(self, ids):
        """NLL in nats of every target ids[1:], with the same EOS context padding."""
        padded = [EOS] * (self.order - 1) + ids
        out = []
        for i in range(self.order, len(padded)):
            context = tuple(padded[i - self.order + 1:i])
            p = (self.pairs[context + (padded[i],)] + self.k) / (self.contexts[context] + self.k * VOCAB)
            out.append(-math.log(p))
        return out


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True)
    out = Path(parser.parse_args().out)
    train = stream(read_split("train")).tolist()
    splits = {name: (stream(read_split(name)).tolist(), text_bytes(read_split(name))) for name in ("tune", "test")}
    tune_ids, tune_bytes = splits["tune"]
    print(f"uniform over {VOCAB} IDs: {bits_per_byte(len(tune_ids[1:]) * math.log(VOCAB), tune_bytes):.4f} bits per byte on tune")
    table, best = {}, None
    for order in ORDERS:
        scores = {k: bits_per_byte(sum(AddK(train, order, k).target_nll(tune_ids)), tune_bytes) for k in KS}
        k = min(scores, key=scores.get)
        table[order] = {"k": k, "tune_bpb": scores[k]}
        print(f"order {order}: best k = {k:<6} tune {scores[k]:.4f} bits per byte")
        if best is None or scores[k] < table[best]["tune_bpb"]:
            best = order
    test_ids, test_bytes = splits["test"]
    chosen = AddK(train, best, table[best]["k"])
    test_bpb = bits_per_byte(sum(chosen.target_nll(test_ids)), test_bytes)
    print(f"chosen on tune: order {best}, k = {table[best]['k']}; test {test_bpb:.4f} bits per byte (scored once)")
    out.mkdir(parents=True, exist_ok=True)
    (out / "baselines.json").write_text(json.dumps({"orders": table, "chosen": {"order": best, "k": table[best]["k"],
                                                     "test_bpb": test_bpb}}, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
