"""Write novels-27.json: the paragraphs of three novels in 27 characters (a to z and space).

Reads the paragraph file of the lesson on training a small language model, keeps that lesson's
split, lowercases, spells accented letters without accents, and turns every other run of
characters into one space, as the text8 benchmark does.
"""
import json
import re
import unicodedata
from pathlib import Path

here = Path(__file__).resolve().parent
source = here.parent / "small-lm" / "corpus"
out = {}
for split in ["train", "tune", "test"]:
    books = {}
    for line in (source / f"{split}.jsonl").read_text(encoding="utf-8").splitlines():
        record = json.loads(line)
        plain = unicodedata.normalize("NFKD", record["text"]).replace("’", "").encode("ascii", "ignore").decode()
        plain = re.sub(r"[^a-z]+", " ", plain.lower().replace("--", " ")).strip()
        books.setdefault(record["book"], []).append(plain)
    out[split] = {book: " ".join(parts) + " " for book, parts in books.items()}
    print(split, {book: len(t) for book, t in out[split].items()}, "characters")
(here / "novels-27.json").write_text(json.dumps(out, indent=0), encoding="utf-8")
print(out["test"]["alice"][:120])
