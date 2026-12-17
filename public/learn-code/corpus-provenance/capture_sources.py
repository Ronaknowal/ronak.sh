"""Capture a small pretraining corpus with a provenance record for every text.

Sources: five paragraphs of a Project Gutenberg eBook, docstrings from four
installed Python packages, and three files created for this lesson (forum posts,
a mirror page and a quiz). Each source gets a terms record copied from its own
text or metadata; each text becomes a raw record with a locator and a SHA-256.

    python capture_sources.py --gutenberg pg11.txt --site-packages <path>

Writes source-inventory.json, raw-records.jsonl and a copy of each package's
licence file in notices/, next to this file.
"""
import argparse
import ast
import hashlib
import json
import re
from email.parser import Parser
from pathlib import Path

HERE = Path(__file__).parent
CAPTURED = "2026-12-17"
sha256 = lambda data: hashlib.sha256(data if isinstance(data, bytes) else data.encode("utf-8")).hexdigest()

# (source_id, record prefix, distribution folder, [(module file, object name or None for the module)])
PACKAGES = [
    ("requests-docs", "rq", "requests-2.32.5", [("requests/sessions.py", None), ("requests/hooks.py", None), ("requests/api.py", "get")]),
    ("attrs-docs", "at", "attrs-25.4.0", [("attr/__init__.py", None), ("attr/validators.py", None), ("attr/filters.py", None)]),
    ("idna-docs", "id", "idna-3.10", [("idna/core.py", "uts46_remap"), ("idna/core.py", "IDNABidiError")]),
    ("certifi-docs", "ce", "certifi-2025.10.5", [("certifi/core.py", None)]),
]


def docstring(path, name):
    tree = ast.parse(path.read_text(encoding="utf-8"))
    if name is None:
        text = ast.get_docstring(tree)
    else:
        node = next(n for n in ast.walk(tree) if getattr(n, "name", None) == name)
        text = ast.get_docstring(node)
    lines = text.splitlines()
    if len(lines) > 1 and set(lines[1]) == {"~"}:       # drop a "title / ~~~~" header
        lines = lines[3:]
    return " ".join(" ".join(lines).split())


def package_terms(dist_info):
    """Copy what the package itself declares; decide nothing here."""
    meta = Parser().parsestr(dist_info.joinpath("METADATA").read_text(encoding="utf-8"))
    files = [p for p in dist_info.rglob("*") if p.is_file() and p.name.upper().startswith("LICENSE")]
    licence_file = files[0]
    first_line = licence_file.read_text(encoding="utf-8").strip().splitlines()[0]
    return {
        "License-Expression": meta.get("License-Expression"),
        "License": meta.get("License"),
        "license_classifiers": [c for c in meta.get_all("Classifier") or [] if c.startswith("License ::")],
        "licence_file": licence_file.relative_to(dist_info).as_posix(),
        "licence_file_sha256": sha256(licence_file.read_bytes()),
        "licence_file_first_line": first_line,
    }


def gutenberg_paragraphs(path, count):
    raw = path.read_bytes()
    text = raw.decode("utf-8").replace("\r\n", "\n")
    start = text.index("This eBook is for the use")
    statement = " ".join(text[start: text.index("\n\n", start)].split())
    body = text[text.index("CHAPTER I.\nDown the Rabbit-Hole"):]
    paragraphs = [" ".join(p.split()) for p in re.split(r"\n\s*\n", body)[1:] if p.strip()]
    return raw, statement, paragraphs[:count]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--gutenberg", type=Path, required=True)
    ap.add_argument("--site-packages", type=Path, required=True)
    args = ap.parse_args()
    sources, records = [], []

    raw, statement, paragraphs = gutenberg_paragraphs(args.gutenberg, 5)
    sources.append({"source_id": "gutenberg-alice", "title": "Alice's Adventures in Wonderland, Project Gutenberg eBook #11",
                    "origin": "https://www.gutenberg.org/ebooks/11", "file_sha256": sha256(raw),
                    "terms": {"kind": "gutenberg-header-statement", "text": statement}})
    for k, para in enumerate(paragraphs):
        records.append({"record_id": f"al{k + 1:02d}", "source_id": "gutenberg-alice",
                        "locator": f"chapter I, paragraph {k}", "text": para})

    for source_id, prefix, dist, items in PACKAGES:
        dist_info = args.site_packages / f"{dist}.dist-info"
        terms = package_terms(dist_info)
        sources.append({"source_id": source_id, "title": f"Docstrings of {dist.replace('-', ' ')}",
                        "origin": f"installed distribution {dist}", "terms": terms})
        notice = HERE / "notices" / f"{source_id}-{Path(terms['licence_file']).name}"   # ship the notice with the text
        notice.parent.mkdir(exist_ok=True)
        notice.write_bytes(dist_info.joinpath(terms["licence_file"]).read_bytes())
        for k, (module, name) in enumerate(items):
            records.append({"record_id": f"{prefix}{k + 1:02d}", "source_id": source_id,
                            "locator": f"{module} {name or 'module'} docstring",
                            "text": docstring(args.site_packages / module, name)})

    sources.append({"source_id": "lantern-forum", "title": "Lantern reading-club forum (invented)",
                    "origin": "created for this lesson", "terms": {"kind": "created-for-lesson"}})
    for line in HERE.joinpath("created/forum-posts.jsonl").read_text(encoding="utf-8").splitlines():
        post = json.loads(line)
        records.append({"record_id": post["post_id"], "source_id": "lantern-forum", "locator": f"post by {post['user']}",
                        "posted": post["posted"], "author": post["user"], "text": post["text"]})

    mirror = json.loads(HERE.joinpath("created/mirror-page.json").read_text(encoding="utf-8"))
    sources.append({"source_id": "fan-mirror", "title": "Fan mirror page (invented)", "origin": mirror["page"],
                    "robots_txt": mirror["robots_txt"], "terms": {"kind": "none found"}})
    for k, block in enumerate(mirror["blocks"]):
        records.append({"record_id": f"m{k + 1:02d}", "source_id": "fan-mirror", "locator": f"block {k}", "text": block})

    for order, rec in enumerate(records):
        rec["captured"] = CAPTURED
        rec["order"] = order
        rec["text_sha256"] = sha256(rec["text"])
    HERE.joinpath("source-inventory.json").write_text(json.dumps(sources, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    HERE.joinpath("raw-records.jsonl").write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in records), encoding="utf-8")

    for s in sources:
        n = sum(r["source_id"] == s["source_id"] for r in records)
        t = s["terms"]
        declared = t.get("License-Expression") or t.get("License") or "; ".join(t.get("license_classifiers", [])) or t["kind"]
        print(f"{s['source_id']:<16} {n:>2} records  declared: {declared}")
    print(f"{len(records)} raw records written")


if __name__ == "__main__":
    main()
