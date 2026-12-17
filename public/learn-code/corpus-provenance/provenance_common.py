"""Small helpers shared by the corpus programmes: hashing, loading and n-grams."""
import hashlib
import json
import re
from pathlib import Path

HERE = Path(__file__).parent


def sha256(data):
    return hashlib.sha256(data if isinstance(data, bytes) else data.encode("utf-8")).hexdigest()


def read_jsonl(path):
    return [json.loads(line) for line in Path(path).read_text(encoding="utf-8").splitlines() if line.strip()]


def write_jsonl(path, rows):
    Path(path).write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8")


def write_json(path, value):
    Path(path).write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def grams(text):
    """Lower-case words with punctuation removed (the GPT-3 overlap convention)."""
    return re.sub(r"[^\w\s]|_", " ", text.lower()).split()


def ngrams(text, n):
    words = grams(text)
    return {" ".join(words[i:i + n]) for i in range(len(words) - n + 1)}
