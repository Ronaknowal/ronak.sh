"""python -B make_ledger_row.py : writes ledger-row-proposal.json from the files on disk.

Content is what the topic renders: the page, its reading-flow components, the two
data modules it imports, and everything the page serves from its program folder.
The scripts in this folder (make_results.py, make_ledger_row.py, check_claims.py,
check_page.mjs) are evidence, not content, and are not listed.
"""
import datetime, glob, hashlib, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
LABS = "src/learn/components/lesson-labs/meta-scale-reading-flow/"
ID = "meta-learning-at-scale-scaling-laws"
paths = ["src/learn/data/topics/meta-scale.jsx"]
paths += [LABS + n for n in ("MscaleShared.jsx", "MscaleFigures.jsx", "MscaleLabs.jsx",
                             "mscale-reader.css")]
paths += ["src/learn/data/meta-scale-model.js", "src/learn/data/meta-scale-results.js"]
paths += sorted(p.replace("\\", "/") for p in
                glob.glob("public/learn-code/meta-scale/**/*", recursive=True)
                if os.path.isfile(p))
missing = [p for p in paths if not os.path.isfile(p)]
if missing:
    raise SystemExit("missing: " + ", ".join(missing))
row = {"topicId": ID, "row": {
    "revision": 1, "deliveryMode": "full",
    "record": f"docs/teaching/skill-conformance-review/{ID}/review.md",
    "content": {"status": "complete",
                "completedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "manuscript": paths[0],
                "visualSpecifications": LABS + "MscaleFigures.jsx",
                "files": {p: hashlib.sha256(open(p, "rb").read()).hexdigest() for p in paths}},
    "implementation": {"status": "in-progress"},
    "nextAction": "Independent review of the lesson, then close implementation."}}
json.dump(row, open(os.path.join(HERE, "ledger-row-proposal.json"), "w",
                    encoding="utf8", newline="\n"), indent=2)
print(len(paths), "files")
