"""Shared loading and tokenisation for the hybrid-search programmes.

The knowledge base, the questions and their relevance labels live in data/.
Every programme imports this module so that all retrievers see the same text
and the same tokens.
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = HERE / "data"

# A token is a run of letters/digits, optionally joined by - . / so that
# identifiers such as tx-4891-c, e-1047, 1910.147 and hlc-agent stay whole.
TOKEN = re.compile(r"[a-z0-9]+(?:[-./][a-z0-9]+)*")


def tokenize(text):
    """Lower-case and split into tokens. No stemming and no stop-word list."""
    return TOKEN.findall(text.lower())


def read_jsonl(path):
    with open(path, encoding="utf-8") as handle:
        return [json.loads(line) for line in handle if line.strip()]


def load_corpus():
    """Documents as dicts with id, title and text."""
    return read_jsonl(DATA / "corpus.jsonl")


def load_queries(split=None):
    """Questions with their type, split and graded relevance labels."""
    queries = read_jsonl(DATA / "queries.jsonl")
    return [q for q in queries if split is None or q["split"] == split]


def document_text(doc):
    """The text every retriever indexes: title followed by body."""
    return f"{doc['title']}. {doc['text']}"
