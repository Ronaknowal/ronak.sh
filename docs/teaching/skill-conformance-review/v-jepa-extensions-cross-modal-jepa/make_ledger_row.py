"""Write ledger-row-proposal.json with the SHA-256 of every file the topic renders."""
import hashlib, json, os, sys, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
TOPIC = "v-jepa-extensions-cross-modal-jepa"
PARTS = [
    "src/learn/data/topics/jepa-ext.jsx",
    "src/learn/data/jepa-ext-results.js",
    "src/learn/components/lesson-labs/jepa-ext/JextShared.jsx",
    "src/learn/components/lesson-labs/jepa-ext/JextFigures.jsx",
    "src/learn/components/lesson-labs/jepa-ext/JextLabs.jsx",
    "src/learn/components/lesson-labs/jepa-ext/jext-reader.css",
]
CODE = "public/learn-code/jepa-ext"


def sha(path):
    with open(os.path.join(ROOT, path), "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def main():
    files = {}
    for part in PARTS:
        files[part] = sha(part)
    for folder, _, names in os.walk(os.path.join(ROOT, CODE)):
        for name in sorted(names):
            rel = os.path.relpath(os.path.join(folder, name), ROOT).replace("\\", "/")
            files[rel] = sha(rel)
    row = {
        "topicId": TOPIC,
        "title": "V-JEPA Extensions & Cross-Modal JEPA",
        "revision": 1,
        "previousRevisions": [],
        "content": {
            "status": "complete",
            "completedAt": datetime.date.today().isoformat(),
            "manuscript": PARTS[0],
            "visualSpecifications":
                "src/learn/components/lesson-labs/jepa-ext/JextFigures.jsx",
            "design": f"docs/teaching/skill-conformance-review/{TOPIC}/research.md",
            "authorRecord": f"docs/teaching/skill-conformance-review/{TOPIC}/review.md",
        },
        "implementation": {"status": "in-progress"},
        "files": files,
        "nextAction": "Independent closure review of the built page. Line L3 failed and is "
                      "printed as failed (review.md). Lab grid and lab 3 not built.",
    }
    out = os.path.join(HERE, "ledger-row-proposal.json")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        json.dump(row, f, indent=1)
        f.write("\n")
    print(f"wrote ledger-row-proposal.json with {len(files)} hashed files")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
