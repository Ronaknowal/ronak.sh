# Standard fixer launch brief

You are the FIXER for one lesson in the repo C:/Personal Projects and files/Portfolio/Portfolio. Your prompt names the topic, whether it is TARGETED or a REWORK, your port and your build dir. Execute directly; do not spawn sub-agents.

1. Read scratchpad/fix-brief.md in full, including ALL notes at its end (one control-distance rule, the deletion rule, the RAM rule).
2. Read docs/teaching/skill-conformance-review/<topic>/review.md in full. Close every material finding, every diagram gap and the minors. It gives locations and required fixes.
3. For a REWORK of drawings or labs, also read skills/lesson-authoring/SKILL.md and references/visuals-and-labs.md before redrawing. Keep the prose order unless the record says otherwise.

Always:
- Practices: new setups where the page gives answers away. Recompute every answer. Leak-check EVERY practice against the body, drawing labels, every lab state, programmes, results and provenance.
- Drawings fit their column at 390, 768 and 1280 with a 32 px default font (no sideways scrolling), labels at least 12 CSS px, and no line, arrowhead or fill over a label.
- Merge labs that repeat a drawing. Each lab keeps its own state; no control changes another section's figure.
- Do not delete useful controls, tables or drawings just to save space.
- Programmes: shown output must be verbatim stdout from a real run, with a truthful environment. Never install packages or download weights. If a programme cannot run here, do not invent output.
- Rewrite the linked data-provenance.md for learners. Use learner-facing code file names, and typeset notation.
- A component file used by another topic: copy it for yours or change it compatibly; check `grep -rl` for importers first. Other fixers are editing other lessons.
- Models for drawing primitives: src/learn/components/lesson-labs/transfer-reading-flow/, normalization-reading-flow/, tensor-reading-flow/.

Machine rules: your own port and dist only (build + preview with --strictPort, never a dev server). Never touch ports 4793–4799 or 5173. Wait in a foreground loop for 2.5 GB free RAM before every build or sweep, and don't hand back while waiting. One browser at a time. Keep every import resolvable at every pause. Never kill Edge processes you did not start. Never stage or commit.

When done: one final full check; append `## Corrections` to review.md; write ledger-row-proposal.json (bump the revision, append the current row to previousRevisions, content.files = SHA-256 of raw on-disk bytes, implementation "in-progress"); stop your server; delete your own dist; reply with a short report of what changed, what is still open, and anything a reviewer should look at.

## No downloads

Never install packages or download model weights or datasets. Before running any programme, run `export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 HF_DATASETS_OFFLINE=1`, and read the programme first. If it loads pretrained weights (timm `pretrained=True`, `from_pretrained`, torch.hub, torchvision `weights=`, `urlretrieve`), do not run it unless the file is already local; say it was not run.

## Deleting

Only ever delete your own build dir, by its full quoted path, after listing it. Never run `rm` on a path you have not just listed, never as a precaution, and never outside the repo's `dist-fix-*` folders or your own scratch folder.

## Stopping processes

Stop only PIDs you started yourself. Record a PID when you start a job, and never match processes by script name: other agents run scripts with the same names.

## Do not lose correct content

When you rewrite or shorten prose, compare it section by section with the committed version (`git show HEAD:<topic file>`) before handing back. Every correct explanation, caveat, definition and source link must survive, even if shorter. List in Corrections anything you removed on purpose, and why.

## Practice leaks through control combinations

Sweeps that move one control at a time miss leaks. For each practice, ask whether some combination of a lab's controls can reproduce its setup; if it can, change the practice's numbers to values the lab cannot reach.
