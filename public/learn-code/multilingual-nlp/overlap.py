"""How much do two languages share on the surface? English, Hindi and Chinese news sentences from FLORES-200.

The sample lies beside the vocabulary lesson: flores_tokenizer_sample.json (CC BY-SA 4.0, see its provenance file).
"""
import itertools
import json
import re
import sys
import unicodedata

path = sys.argv[1] if len(sys.argv) > 1 else "flores_tokenizer_sample.json"
text = {}
for row in json.load(open(path, encoding="utf-8")):
    text.setdefault(row["language"], []).append(unicodedata.normalize("NFKC", row["text"]).lower())
name = {"eng_Latn": "English", "hin_Deva": "Hindi", "zho_Hans": "Chinese"}


def sequences(lines, n):
    """All runs of n signs without a space; it needs no idea of what a word is."""
    return {line[i:i + n] for line in lines for i in range(len(line) - n + 1) if " " not in line[i:i + n]}


for n in (1, 3):
    print(f"different runs of {n} sign{'s' * (n > 1)}")
    seen = {k: sequences(v, n) for k, v in text.items()}
    for k, v in seen.items():
        print(f"  {name[k]:<8}{len(v):>6,}")
    for a, b in itertools.combinations(seen, 2):
        both = seen[a] & seen[b]
        kinds = {"digits and punctuation only": [s for s in both if not re.search(r"[^\W\d_]", s)],
                 "with Latin letters": [s for s in both if re.search("[a-z]", s)]}
        print(f"  {name[a]} and {name[b]} share {len(both)}:", ", ".join(f"{len(v)} {k}" for k, v in kinds.items()))
