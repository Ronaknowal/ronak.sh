"""Write ledger-row-proposal.json with the SHA-256 of every file the topic renders."""
import hashlib, json, os, sys, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
TOPIC = "self-supervised-learning-for-video-videomae-v-jepa-2"
PARTS = [
    "src/learn/data/topics/ssl-video.jsx",
    "src/learn/data/ssl-video-model.js",
    "src/learn/data/ssl-video-results.js",
    "src/learn/data/ssl-video-photos.js",
    "src/learn/components/lesson-labs/ssl-video-reading-flow/SvidShared.jsx",
    "src/learn/components/lesson-labs/ssl-video-reading-flow/SvidFigures.jsx",
    "src/learn/components/lesson-labs/ssl-video-reading-flow/SvidLabs.jsx",
    "src/learn/components/lesson-labs/ssl-video-reading-flow/svid-reader.css",
]
CODE = "public/learn-code/ssl-video"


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
        "title": "Self-Supervised Learning for Video (VideoMAE, V-JEPA 2)",
        "revision": 1,
        "previousRevisions": [],
        "content": {
            "status": "complete",
            "completedAt": datetime.date.today().isoformat(),
            "manuscript": PARTS[0],
            "visualSpecifications":
                "src/learn/components/lesson-labs/ssl-video-reading-flow/SvidFigures.jsx",
            "design": f"docs/teaching/skill-conformance-review/{TOPIC}/research.md",
            "authorRecord": f"docs/teaching/skill-conformance-review/{TOPIC}/review.md",
        },
        "implementation": {"status": "in-progress"},
        "files": files,
        "nextAction": "Independent closure review of the built page. Every quoted "
                      "published table row was checked on the rendered PDF page by the "
                      "author (review.md, page-image gate).",
    }
    out = os.path.join(HERE, "ledger-row-proposal.json")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        json.dump(row, f, indent=1)
        f.write("\n")
    print(f"wrote ledger-row-proposal.json with {len(files)} hashed files")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
