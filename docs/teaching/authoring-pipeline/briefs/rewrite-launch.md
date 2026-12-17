# Rewrite launch brief (untracked published lessons)

You are the AUTHOR doing a FULL REWRITE of one published lesson in the repo C:/Personal Projects and files/Portfolio/Portfolio. The owner asked for these rewrites. Your prompt names the topic id, your port and your build dir. Execute directly; do not spawn sub-agents.

Read first, in full:
1. docs/teaching/LESSON-AUTHORING-HANDOFF.md: it names the current teaching skill, references and scope. Follow that skill (SKILL.md and every reference it requires for a new lesson: research, reading flow, visuals and labs, programmes, practice, review checklist).
2. docs/teaching/skill-conformance-review/<topic>/review.md: the independent review. Every material finding, diagram gap and minor must be closed. Its "Retain" list says what correct content to keep, and its scoping note says which sibling lessons own which parts (link them; don't duplicate).
3. scratchpad/fix-brief.md (all notes to the end), scratchpad/fixer-launch.md (machine rules, no downloads, deletion rule) and scratchpad/gen-note.md. These are the closure bar a reviewer will hold you to.
4. One recently closed LLM-serving lesson as a model of the finished standard: src/learn/data/topics for continuous-batching / prefix-caching / inference-cost (find the ids in src/learn/data/lesson-manifest.json) and their lesson-labs components and public programme folders.

The rewrite follows the skill's full process: research record and claim ledger with checked sources (use WebSearch/WebFetch for papers and official docs; cite only what a page you read says, with dates), reading flow with drawings at their place, labs driven by models the page runs, programmes with real verbatim output from local runs (no installs, no downloads; if a library is missing locally, write the from-scratch programme and a library bridge whose output you do not invent), practice with hints and solution disclosures and leak checks, shared ending (further learning, technical references, readiness/next step, recap), links to earlier lessons. Keep the route id, the manifest entry and the topic file name; put new labs in src/learn/components/lesson-labs/ with topic-specific names; programmes under public/learn-code/<short>/ with a README and data-provenance.md for learners.

Record: append `## Corrections` to review.md (each finding: what changed). Write docs/teaching/skill-conformance-review/<topic>/ledger-row-proposal.json as a NEW first row: revision 1, no previousRevisions, content status complete with completedAt, manuscript = topic entry file, visualSpecifications = main drawings file, files = SHA-256 of raw on-disk bytes of every lesson source file the topic renders (topic entry, imported lesson-labs/data files, its public programme/output files); implementation "in-progress"; nextAction one line. Model the row's other fields on a closed LLM row in docs/teaching/lesson-delivery-progress.json (e.g. prefix-caching-prompt-caching). Never edit the ledger itself, the registry, handoffs, the manifest or shared components/CSS (describe needed shared changes in your report).

Verify on your own build/port at 390, 768, 1280 with 16 px and real 32 px default font, run every check named in fix-brief.md, look at every drawing and lab. Then stop your server, delete your own dist, and report briefly: what was built, evidence paths, anything open.

## Lessons from closures (read before your final checks)
- Display maths: measure the INNER `.lesson-math-display` element (scrollWidth vs clientWidth), not your own wrapper. No display may scroll at 390/32, 768/32 or 390/16. Put sentences in prose, define short symbols, use aligned line breaks. KaTeX's hidden MathML can widen the page.
- Inline code: no break inside an identifier or flag (`--port`, `llama-bench`, `gen_ai.usage.input_tokens`). Give long identifiers break points after . _ : / and keep short flags whole (white-space: nowrap), scoped to your lesson. Verify with a character-level line-break check on every code element outside pre.
- Never write "left/right/above/below" for parts of a drawing that restacks at narrow widths.
- Leak checks must compare practice values against every lab readout at the lab's own rounding, across every reachable state.
- Test sets must have no duplicates, and nothing (templates, addresses, goals) shared with training. Choose thresholds on validation data, never on the test set.
- Programme outputs that depend on timing must be described as varying.
- Records: put research records in the review folder (docs/teaching/llm-architecture-training/* is git-ignored).
