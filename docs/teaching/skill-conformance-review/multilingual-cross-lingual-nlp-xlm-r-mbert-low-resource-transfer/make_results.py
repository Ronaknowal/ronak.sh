"""Write src/learn/data/multilingual-nlp-results.js from answers.npz (made by known_words.py --score)."""
import json, sys
import numpy as np
f = np.load(sys.argv[1]); y = f["topic"]
def acc(k): return 100 * (f[k] / f["draws|" + k])  # divide first: the counts are 8-bit
# Six decimals: the page rounds once, to one decimal, when it shows a value.
def m(k): return round(float(acc(k).mean()), 6)
P = [0, 20, 50, 100, 300, 600]
kinds = dict(full="real|30000", mid="real|5000", low="real|1000", random="random|30000")
curves = {k: dict(rotation=[m(f"rotation|{c}|{n}") for n in P], listed=[None] + [m(f"listed|{c}|{n}") for n in P[1:]],
                  splits=[[round(float(v), 6) for v in (acc(f"rotation|{c}|{n}").mean(1).min(), acc(f"rotation|{c}|{n}").mean(1).max())] for n in P]) for k, c in kinds.items()}
wrong = [dict(share=s, rotation=m(f"wrong|rotation|{s}"), listed=m(f"wrong|listed|{s}")) for s in (0, 25, 50, 75, 100)]
labels = [dict(n=0, both=m("rotation|real|30000|100"), alone=None)] + [dict(n=n, both=m(f"both|{n}"), alone=m(f"labels|{n}")) for n in (20, 100, 500, 2000)]
out = ["/* Accuracy in the constructed language B, in %, saved by known_words.py: mean of five splits and five draws. */"]
for name, v in [("pairCounts", P), ("floor", m("most common topic")), ("curves", curves), ("wrongRows", wrong), ("labelRows", labels)]:
    out.append(f"export const {name} = {json.dumps(v)};")
open(sys.argv[2], "w", encoding="utf-8", newline="\n").write("\n".join(out) + "\n")
