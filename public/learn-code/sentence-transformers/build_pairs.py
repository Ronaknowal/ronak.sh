"""Make question-and-passage pairs from the docstrings of installed Python packages.

The first paragraph of a docstring is the query; the next 90 words are its passage.
Whole packages go to training, validation or test, so the test asks about libraries
the encoder never trained on. No package text is written into the published folder.

Usage: python build_pairs.py --work FOLDER
"""
import argparse
import ast
import collections
import importlib.metadata
import json
import os
import re
import sysconfig

import numpy as np
import scipy.sparse as sp

PACKAGES = {
    "train": ["sympy", "torch", "scipy", "pandas", "matplotlib"],
    "validation": ["statsmodels", "skimage"],
    "test": ["sklearn", "networkx", "numpy"],
}
METADATA = {"skimage": "scikit-image", "sklearn": "scikit-learn"}
SKIP = {"tests", "test", "testing", "__pycache__", "externals", "extern", "_vendor", "_vendored", "vendored",
        "array_api_compat", "array_api_extra"}  # tests, and code copied from other projects
NEAR = 0.5


def norm(text):
    return re.sub(r"\W+", " ", text.lower()).strip()


def docstrings(package, root):
    """Yield one row for every docstring that passes the length and content rules."""
    for folder, subfolders, files in os.walk(os.path.join(root, package)):
        subfolders[:] = sorted(s for s in subfolders if s not in SKIP)
        for name in sorted(files):
            if not name.endswith(".py") or name.startswith("test_"):
                continue
            path = os.path.join(folder, name)
            try:
                with open(path, encoding="utf8") as handle:
                    tree = ast.parse(handle.read())
            except (SyntaxError, UnicodeDecodeError):
                continue
            for node in ast.walk(tree):
                if not isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                    continue
                parts = re.split(r"\n\s*\n", (ast.get_docstring(node) or "").strip(), maxsplit=1)
                if len(parts) < 2:
                    continue
                query = " ".join(parts[0].split())
                body = " ".join(re.sub(r"[-=~]{3,}", " ", parts[1]).split()).split()
                passage = " ".join(body[:90])
                if not 4 <= len(query.split()) <= 30 or len(body) < 20:
                    continue
                if re.search(r"\w\(.*\)\s*(->|$)", query) or norm(query) in norm(passage):
                    continue  # a call signature, or a passage that repeats the query
                yield dict(query=query, passage=passage, package=package, name=node.name,
                           file=os.path.relpath(path, root).replace("\\", "/"))


def shingles(text):
    words = norm(text).split()
    return {tuple(words[i:i + 3]) for i in range(len(words) - 2)}


def near_pairs(left, right, threshold=NEAR):
    """Pairs (i, j) whose sets of three-word runs have Jaccard similarity >= threshold."""
    ids, sizes, matrices = {}, [], []
    for texts in (left, right):
        rows, cols, size = [], [], []
        for r, text in enumerate(texts):
            s = shingles(text)
            size.append(len(s))
            rows += [r] * len(s)
            cols += [ids.setdefault(x, len(ids)) for x in s]
        sizes.append(np.array(size))
        matrices.append((rows, cols))
    a, b = (sp.csr_matrix((np.ones(len(r), "f4"), (r, c)), (len(n), len(ids))) for (r, c), n in zip(matrices, sizes))
    shared = (a @ b.T).tocoo()
    jaccard = shared.data / (sizes[0][shared.row] + sizes[1][shared.col] - shared.data)
    keep = jaccard >= threshold
    return shared.row[keep], shared.col[keep]


def load(work):
    with open(os.path.join(work, "pairs.json"), encoding="utf8") as handle:
        return json.load(handle)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--work", required=True)
    args = parser.parse_args()
    root, data = sysconfig.get_paths()["purelib"], {}
    for part, packages in PACKAGES.items():
        seen, rows = set(), []
        for package in packages:
            for row in docstrings(package, root):
                key = norm(row["query"]), norm(row["passage"])
                if key not in seen:
                    seen.add(key)
                    rows.append(row)
        data[part] = rows

    text = {part: [r["passage"] for r in rows] for part, rows in data.items()}
    queries = {part: {norm(r["query"]) for r in rows} for part, rows in data.items()}
    print("rows before removals:", {part: len(rows) for part, rows in data.items()})
    drop = set()
    for part in ("validation", "test"):
        near = set(near_pairs(text["train"], text[part])[0].tolist())
        same = {i for i, r in enumerate(data["train"]) if norm(r["query"]) in queries[part]}
        print(f"training rows removed for {part}: near-copy passage {len(near)}, same summary {len(same)}")
        drop |= near | same
    data["train"] = [r for i, r in enumerate(data["train"]) if i not in drop]
    near = set(near_pairs(text["validation"], text["test"])[0].tolist())
    print("validation rows near a test passage (removed too):", len(near))
    data["validation"] = [r for i, r in enumerate(data["validation"]) if i not in near]

    for part, rows in data.items():
        a, b = near_pairs([r["passage"] for r in rows], [r["passage"] for r in rows])
        twins = collections.Counter(norm(r["query"]) for r in rows)
        print(f"\n{part}: {len(rows)} rows, {len({r['file'] for r in rows})} files, {len(twins)} distinct summaries, "
              f"{sum(n for n in twins.values() if n > 1)} rows sharing a summary, "
              f"{len(set(a[a != b].tolist()))} rows with a near-copy")
        for package, n in collections.Counter(r["package"] for r in rows).items():
            print(f"  {package:<12}{importlib.metadata.version(METADATA.get(package, package)):<14}{n}")
    os.makedirs(args.work, exist_ok=True)
    with open(os.path.join(args.work, "pairs.json"), "w", encoding="utf8") as handle:
        json.dump(data, handle)


if __name__ == "__main__":
    main()
