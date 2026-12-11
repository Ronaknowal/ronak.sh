"""Build a small retrieval corpus from the Python standard library's own docstrings.

Run: python build_corpus.py   (standard library only; reads source files, imports nothing)
Writes stdlib_docs.json. The docstrings come from the Python you run it with; the saved
file and output were made with Python 3.12.8, and other versions give slightly different counts.

Two collections:
  docs   every function, class and module docstring of 40+ characters (the search corpus)
  pairs  (summary line, rest of the docstring) from docstrings with two or more paragraphs,
         split into train / validation / test by top-level module, so no module, query or
         passage appears in two splits
"""
import ast
import hashlib
import json
import os
import re
import sys
import sysconfig

LIB = sysconfig.get_paths()["stdlib"]
SKIP_DIRS = {"site-packages", "test", "tests", "idle_test", "__pycache__", "lib2to3"}
SIGNATURE = re.compile(r"^[\w.]+\(.*\)|->")      # summaries like "spawnlp(mode, file) -> int"


def clean(text):
    return " ".join(text.split())


def walk_docstrings():
    """Yield (module path, object name, docstring) without importing anything."""
    for root, dirs, files in os.walk(LIB):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for name in sorted(files):
            if not name.endswith(".py"):
                continue
            path = os.path.join(root, name)
            try:
                tree = ast.parse(open(path, encoding="utf-8").read())
            except (SyntaxError, UnicodeDecodeError):
                continue
            module = os.path.relpath(path, LIB).replace(os.sep, "/")
            for node in ast.walk(tree):
                if isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)):
                    doc = ast.get_docstring(node)
                    if doc:
                        yield module, getattr(node, "name", "<module>"), doc


def split_of(module):
    """Deterministic split by top-level module: about 10% test, 10% validation, 80% train."""
    top = module.split("/")[0].removesuffix(".py")
    bucket = int(hashlib.sha256(top.encode()).hexdigest(), 16) % 10
    return "test" if bucket == 0 else "val" if bucket == 1 else "train"


docs, seen = [], set()
candidates = {"train": [], "val": [], "test": []}
for module, name, doc in walk_docstrings():
    text = clean(doc)[:600]
    if len(text) >= 40 and text not in seen:
        seen.add(text)
        docs.append({"id": len(docs), "module": module, "name": name, "text": text})
    parts = re.split(r"\n\s*\n", doc.strip(), maxsplit=1)
    if len(parts) == 2:
        summary, rest = clean(parts[0]), clean(parts[1])[:400]
        if 25 <= len(summary) <= 200 and len(rest) >= 80 and not SIGNATURE.search(summary):
            candidates[split_of(module)].append({"module": module, "name": name,
                                                 "query": summary, "passage": rest})

# Keep a query or passage only if its text is unique across all splits.
count = {}
for rows in candidates.values():
    for r in rows:
        for key in ("query", "passage"):
            count[r[key]] = count.get(r[key], 0) + 1
pairs = {s: [r for r in rows if count[r["query"]] == 1 and count[r["passage"]] == 1]
         for s, rows in candidates.items()}

modules = {s: {r["module"].split("/")[0] for r in rows} for s, rows in pairs.items()}
assert not (modules["test"] & modules["train"]) and not (modules["val"] & modules["train"])

out = {"python": sys.version.split()[0], "docs": docs, "pairs": pairs}
with open("stdlib_docs.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))

print(f"Python {out['python']} standard library at {os.path.basename(LIB)}/")
print(f"search corpus: {len(docs):,} distinct docstrings of 40+ characters")
for s in ("train", "val", "test"):
    print(f"{s:>5} pairs: {len(pairs[s]):,} from {len(modules[s])} top-level modules")
example = pairs["test"][0]
print()
print("first test pair:")
print(f"  query:   {example['query']}")
print(f"  passage: {example['passage'][:110]}...")
