# Skill-conformance pass: lessons outside Mathematics

Started 27 November 2026 at the user's request: bring every lesson that is out of date or unfinished in the delivery ledger up to the current lesson-authoring skill. [scope.json](scope.json) lists the 84 topics (section and ledger state at the start). The Mathematics foundations pass (October 2026, all 57 topics) is the model; its records are in `docs/teaching/math-foundations-reading-flow/skill-conformance-review/`.

Each topic goes through the same pipeline:

1. Independent review against [RUBRIC.md](RUBRIC.md), written to `<topic-id>/review.md`.
2. A fixer corrects every material finding and diagram gap (and the minor ones unless a recorded reason makes one not worth it), appends `## Corrections`, keeps lean evidence in `<topic-id>/`, and writes `<topic-id>/ledger-row-proposal.json`.
3. The original reviewer (or an independent replacement) verifies closure and appends `## Closure`.
4. The coordinator applies the ledger proposal, runs the CI sequence and a production Reader check, and records the implementation as complete with the review record bound.

User acceptance stays separate from implementation review.
