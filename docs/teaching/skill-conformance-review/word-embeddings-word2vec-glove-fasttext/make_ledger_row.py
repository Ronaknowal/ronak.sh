"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime
import glob
import hashlib
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/word-embeddings-reading-flow/"
paths = ["src/learn/data/topics/word-embeddings.jsx"] + [LABS + n for n in ("WeShared.jsx", "WeFigures.jsx", "WeLabs.jsx", "word-embeddings-reader.css")]
paths += ["src/learn/data/word-embeddings-model.js", "src/learn/data/word-embeddings-results.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/word-embeddings/*") if os.path.isfile(p))
row = {"topicId": "word-embeddings-word2vec-glove-fasttext", "row": {
    "revision": 1, "deliveryMode": "full",
    "record": "docs/teaching/skill-conformance-review/word-embeddings-word2vec-glove-fasttext/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "WeFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
