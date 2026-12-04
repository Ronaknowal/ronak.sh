// Writes ledger-row-proposal.json for the Bash lesson from the current ledger row and the current
// lesson sources. Run from the repository root after the final edit.
import fs from "node:fs";
import crypto from "node:crypto";
const id = "bash-scripting-command-line-automation";
const ledger = JSON.parse(fs.readFileSync("docs/teaching/lesson-delivery-progress.json", "utf8"));
const current = ledger.topics[id];
const files = [
  `src/learn/data/topics/${id}.jsx`,
  "src/learn/components/lesson-labs/BashDrawings.jsx",
  "src/learn/components/lesson-labs/bash-drawing.css",
  "src/learn/components/lesson-labs/BashWorkflowLabs.jsx",
  "src/learn/data/bash-workflow-models.js",
  "src/learn/data/bash-workflow-examples.js",
];
const sha = f => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const row = {
  revision: current.revision + 1,
  deliveryMode: current.deliveryMode,
  record: `docs/teaching/skill-conformance-review/${id}/review.md`,
  content: {
    status: "complete",
    completedAt: new Date().toISOString(),
    manuscript: files[0],
    visualSpecifications: "src/learn/components/lesson-labs/BashDrawings.jsx",
    files: Object.fromEntries(files.map(f => [f, sha(f)])),
  },
  implementation: { status: "in-progress" },
  previousRevisions: [...current.previousRevisions, (({ previousRevisions, ...rest }) => rest)(current)],
  nextAction: "Skill-conformance fixes applied (argv, descriptor, process-scope and staging drawings; labs inline with controls under drawings; three checkpoints replaced); independent re-review of the drawings and new checkpoints is next.",
};
fs.writeFileSync(`docs/teaching/skill-conformance-review/${id}/ledger-row-proposal.json`, JSON.stringify({ topicId: id, row }, null, 2) + "\n");
console.log("revision", row.revision, Object.keys(row.content.files).length, "files");
