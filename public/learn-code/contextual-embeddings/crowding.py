"""Why a high cosine can mean little: crowding, dominant coordinates, standardising.

python crowding.py --toy        four small vectors, NumPy only
python crowding.py              adds BERT and GPT-2 on a public-domain text
"""
import json
import re
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
ALICE = HERE.parent / "masked-language-modeling" / "alice_excerpt.txt"


def unit(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)


def toy():
    A, B, C, D = names = np.array([[10, 3, 0], [3, 3, 0], [10, 0, 3], [3, 0, 3]], float)
    mean, spread = names.mean(0), names.std(0)
    print("mean", mean, " spread", spread)
    for label, change in (("raw", lambda x: x), ("centred", lambda x: x - mean),
                          ("standardised", lambda x: (x - mean) / spread)):
        print(f"{label:<13} cos(A, B) {unit(change(A)) @ unit(change(B)):+.3f}   cos(A, C) {unit(change(A)) @ unit(change(C)):+.3f}")


def background(name, texts):
    """Every ordinary place in the texts; special tokens and the first place kept apart."""
    import torch
    from read_vectors import DEVICE, load
    tokenizer, model = load(name)
    ordinary, special = [], []
    with torch.no_grad():
        for text in texts:
            batch = tokenizer(text, return_tensors="pt").to(DEVICE)
            states = torch.stack(model(**batch, output_hidden_states=True).hidden_states)[:, 0].float().cpu().numpy()
            if name.startswith("bert"):
                ordinary.append(states[:, 1:-1])
                special.append(states[:, [0, -1]])
            else:
                ordinary.append(states[:, 1:])
                special.append(states[:, [0]])
    return tokenizer, model, np.concatenate(ordinary, 1), np.concatenate(special, 1)


def pairs(n, count=20000, seed=0):
    i, j = np.random.default_rng(seed).integers(0, n, (2, count))
    return i[i != j], j[i != j]


def main():
    toy()
    if "--toy" in sys.argv:
        return
    from read_vectors import DEVICE, word_span, word_vectors
    from sense_test import CROSSED, PLAIN, SENSE, TEXT, WORD, nearest_sense
    text = re.sub(r"\s+", " ", ALICE.read_text(encoding="utf8"))
    texts = [s for s in re.split(r"(?<=[.!?])\s", text) if 40 < len(s) < 220]
    print("\ndevice:", DEVICE, "  background sentences:", len(texts))
    same_word = np.triu(WORD[:, None] == WORD[None], 1)
    same_sense = same_word & (SENSE[:, None] == SENSE[None])
    kinds = {"same sense": same_sense, "other sense": same_word & ~same_sense,
             "other word": np.triu(np.ones_like(same_word), 1) & ~same_word}
    saved = {}
    for name in ("bert-base-uncased", "gpt2"):
        tokenizer, model, ordinary, special = background(name, texts)
        vectors = word_vectors(tokenizer, model, list(TEXT), [word_span(t, w) for t, w in zip(TEXT, WORD)]).numpy()
        i, j = pairs(ordinary.shape[1])
        print(f"\n{name}: {ordinary.shape[1]} places in the background text")
        print("       background cosine              share of raw        128 sentences, raw       standardised             right, raw/standardised")
        print("entry  raw    centred standard.  top 1  top 3  (coordinate)  same / other / word      same / other / word      plain /80  crossed /48")
        rows = []
        for k, b in enumerate(ordinary):
            mean, spread = b.mean(0), b.std(0)
            product = (unit(b)[i] * unit(b)[j]).mean(0)
            top = np.argsort(-product)[:3]
            level = [product.sum()]
            for x in (b - mean, (b - mean) / spread):
                level.append((unit(x)[i] * unit(x)[j]).sum(1).mean())
            z = (vectors[k] - mean) / spread
            groups = [[float((unit(x) @ unit(x).T)[m].mean()) for m in kinds.values()] for x in (vectors[k], z)]
            right = [[int(nearest_sense(x)[0][u].sum()) for x in (vectors[k], z)] for u in (PLAIN, CROSSED)]
            print(f"{k:>5}  {level[0]:.3f}  {level[1]:+.3f}  {level[2]:+.3f}     {product[top[0]] / level[0]:.2f}   {product[top].sum() / level[0]:.2f}   ({top[0]:>3})"
                  f"         " + " / ".join(f"{g:.2f}" for g in groups[0]) + "       " + " / ".join(f"{g:.2f}" for g in groups[1])
                  + f"       {right[0][0]}/{right[0][1]}      {right[1][0]}/{right[1][1]}")
            rows.append({"raw": float(level[0]), "centred": float(level[1]), "standardised": float(level[2]),
                         "top1": float(product[top[0]] / level[0]), "top3": float(product[top].sum() / level[0]),
                         "coordinate": int(top[0]), "groups": groups, "right": right})
        last = special[-1]
        print("special places, last entry: norm", np.linalg.norm(last, axis=1).mean().round(1),
              " ordinary places", np.linalg.norm(ordinary[-1], axis=1).mean().round(1),
              "| middle entry 6: norm", np.linalg.norm(special[6], axis=1).mean().round(1),
              " ordinary", np.linalg.norm(ordinary[6], axis=1).mean().round(1))
        saved[name] = rows
    (HERE / "crowding-results.json").write_text(json.dumps(saved), encoding="utf8")


if __name__ == "__main__":
    main()
