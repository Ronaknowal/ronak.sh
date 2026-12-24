"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk."""
import datetime
import glob
import hashlib
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/text-to-image-systems-reading-flow/"
paths = ["src/learn/data/topics/text-to-image-systems.jsx"] + [LABS + n for n in ("T2iShared.jsx", "T2iFigures.jsx", "T2iLabs.jsx", "text-to-image-systems-reader.css")]
paths += ["src/learn/data/text-to-image-systems-models.js"]
paths += sorted(p.replace("\\", "/") for p in glob.glob("public/learn-code/text-to-image-systems/*") if os.path.isfile(p))
row = {"topicId": "text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney", "row": {
    "revision": 1, "deliveryMode": "full",
    "record": "docs/teaching/skill-conformance-review/text-to-image-systems-compared-dall-e-stable-diffusion-flux-midjourney/review.md",
    "content": {"status": "complete", "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0], "visualSpecifications": LABS + "T2iFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w", encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
