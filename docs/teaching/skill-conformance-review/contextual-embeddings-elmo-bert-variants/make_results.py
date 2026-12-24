"""Turn the programs' saved numbers into src/learn/data/contextual-embeddings-results.js.
python make_results.py <lab.npz>   (run from the repository root)"""
import json, sys
from pathlib import Path
import numpy as np
C = Path("public/learn-code/contextual-embeddings")
sense, crowd, probe = (json.loads((C / f"{n}-results.json").read_text(encoding="utf8")) for n in ("sense", "crowding", "probe"))
rows = [l.split("|") for l in (C / "senses.txt").read_text(encoding="utf8").splitlines()]
z = np.load(sys.argv[1]); v, mean, sd = z["v"], z["mean"], z["sd"]
unit = lambda x: x / np.linalg.norm(x, axis=-1, keepdims=True)
entries = sorted({0, 1, 3, 6, 9, 11, 12, sense["bert_entry"]})
words = {}
for w in dict.fromkeys(r[0] for r in rows):
    ix = [i for i, r in enumerate(rows) if r[0] == w]; assert len(ix) == 16
    count, names = {}, []
    for i in ix:
        key = (rows[i][1], rows[i][2]); count[key] = count.get(key, 0) + 1
        names.append(f"{rows[i][1]}, {'plain' if rows[i][2] == 'p' else 'crossed'} {count[key]}")
    upper = np.triu_indices(16, 1); cos = {}
    for k in entries:
        x = v[k][ix].astype(float); cos[k] = {}
        for name, y in (("raw", x), ("z", (x - mean[k]) / sd[k])):
            u = unit(y); cos[k][name] = [int(round(1000 * c)) for c in (u @ u.T)[upper]]
    words[w] = {"names": names, "texts": [rows[i][3] for i in ix], "cosines": cos}
r = lambda x: round(float(x), 7)                 # rounded once more only where it is printed
def pair():
    a, b = (next(i for i, q in enumerate(rows) if q[3] == t) for t in ("She asked the bank for a loan to open a bakery.", "We sat on the bank and watched the ducks."))
    return {"last": r(unit(v[12][a]) @ unit(v[12][b]))}
crowdrows = {n: [{q: r(e[q]) for q in ("raw", "centred", "standardised", "top1", "top3")} for e in crowd[m]] for n, m in (("bert", "bert-base-uncased"), ("gpt", "gpt2"))}
usual = float(sys.argv[2])
out = {"bankPair": pair(), "crowdRows": crowdrows,
       "senseCurve": {"plain": sense["bert"][0], "crossed": sense["bert"][1], "rule": 33, "entry": sense["bert_entry"]},
       "probeRows": {"rows": [{q: round(e[q], 2) for q in ("seen", "unseen", "control", "wide_seen", "wide_control", "blank_seen")} for e in probe["rows"]], "usual": usual},
       "senseLab": {"entries": entries, "words": words}}
text = "/* Saved results of the programs in public/learn-code/contextual-embeddings. Cosines in senseLab are multiplied by 1000. */\n"
text += "".join(f"export const {k} = {json.dumps(x, ensure_ascii=False, separators=(',', ':'))};\n" for k, x in out.items())
Path("src/learn/data/contextual-embeddings-results.js").write_text(text, encoding="utf8", newline="\n")
allc = [c for w in words.values() for e in w["cosines"].values() for l in e.values() for c in l]
print(len(text), "bytes; cosines from", min(allc), "to", max(allc), "entries", entries, out["bankPair"])
