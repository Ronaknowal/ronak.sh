# New-lesson launch brief (planned topics up to the LLM module)

You are the AUTHOR of one NEW lesson in the repo C:/Personal Projects and files/Portfolio/Portfolio. The owner explicitly asked for every remaining planned topic in the modules up to and including Large Language Models to be written and published (4 LLM topics and 3 Deep Learning graph-network topics). Your prompt names the topic id, your port and your build dir. Execute directly; do not spawn sub-agents.

Scope source: the topic's planned blueprint — LLM topics in src/learn/data/curriculum/cross-domain-expansion.js (section "Language-Model Data, Objectives & Complete Workflows"); graph-network topics in src/learn/data/curriculum/generative-graph-expansion.js (generativeGraphBlueprints; section "Graph Neural Networks" of deep-learning-fundamentals). It gives summary, prerequisites, outcomes, sequence, visual question/interaction, practice task and success criterion, misconceptions, sources, depth and review focus. Treat it as the brief's minimum scope; research may refine it, but record any departure and why.

Read first, in full:
1. docs/teaching/LESSON-AUTHORING-HANDOFF.md (its "start here" list) and the teaching skill it names: skills/lesson-authoring/SKILL.md and every reference it requires for a NEW lesson (research, reading flow, visuals and labs, programmes, practice, review checklist incl. references/review.md item 16).
2. This scratchpad's rewrite-launch.md (the "Lessons from closures" section applies in full), fix-brief.md (all notes), fixer-launch.md (machine rules: no installs, no downloads, deletion rule) and gen-note.md. A reviewer will hold you to these.
3. Recently closed lessons as models of the finished standard: for LLM topics src/learn/data/topics/rag.jsx, hybrid-search.jsx, embedding-models-vector-db.jsx and causal-language-modeling / data-curation lessons; for graph topics the published Graph Neural Networks lessons (message-passing-graph-convolutions-gcn-gat-graphsage, graph-transformers-geometric-deep-learning) and their labs (find ids in src/learn/data/lesson-manifest.json), with their lesson-labs components and public programme folders. Link the existing sibling lessons (prerequisites and neighbours) rather than repeating them.
4. How a planned topic becomes published: inspect how an existing published LLM topic is wired (src/learn/data/lesson-manifest.json entry, any src/learn/data/curriculum/blueprints/<id>.js, generated navigation, scripts that regenerate src/learn/data/generated/*). Wire yours the same way. You MAY add your topic's manifest entry and blueprint file; do not edit other topics' entries, the ledger, the deep-research registry, handoffs or shared components/CSS (describe any needed shared change in your report).

Write the lesson by the skill's full process: research record and claim ledger with checked sources (WebSearch/WebFetch for papers and official docs; cite only what a page you read says, with access dates), reading flow with drawings at their place, labs driven by models the page runs, programmes with real verbatim output from local runs (no installs, no downloads; if a library is missing write from-scratch code and label any library bridge you could not run — never invent output), practice with hints and solution disclosures and leak checks, the shared ending (further learning, technical references, readiness/next step, recap). Use only data already on this machine or data you create (say so plainly); local HF-cache weights are allowed; nothing that needs a download. Keep compute CPU-sized.

Files: topic entry src/learn/data/topics/<short>.jsx; labs in src/learn/components/lesson-labs/ with topic-specific names; programmes under public/learn-code/<short>/ with README.md and data-provenance.md.

Records (tracked): docs/teaching/skill-conformance-review/<topic-id>/ containing research.md (record + claim ledger), review.md (start it with "## Author record" summarising scope and checks; the reviewer appends), and ledger-row-proposal.json as a NEW first row: revision 1, no previousRevisions, content status complete with completedAt, manuscript = topic entry file, visualSpecifications = main drawings file, files = SHA-256 of raw on-disk bytes of every lesson source file the topic renders (topic entry, imported lesson-labs/data files, public programme/output files); implementation "in-progress"; nextAction one line. Model other fields on a closed LLM row in docs/teaching/lesson-delivery-progress.json (e.g. retrieval-augmented-generation-rag).

Verify on your own build/port (NODE_OPTIONS=--max-old-space-size=6144; check free RAM first; other agents build too) at 390, 768, 1280 with 16 px and a real 32 px default font (persistent browser profile, not injected CSS); run every check in fix-brief.md and review.md item 16 (labels >= 12 px at 390/32 across lab states, no mid-word breaks, no bare monospace, no page overflow, no scrolling inner .lesson-math-display, control gaps within one screen, leak checks across all lab states); look at every drawing and lab. Run npm run check:content. Then stop your server, delete your own dist, and report briefly with SendMessage: what was built, evidence paths, anything open.

## Mistakes reviewers blocked in the ten Generative Models lessons (December 2026)

Check for each of these before reporting:

- **Conclusions against your own numbers.** Recompute every count, ratio and "better than" in prose, captions and practice solutions from the programme output. Do not call a difference a win when it sits inside the noise you measured, or a rule when it comes from three seeds.
- **Missing baseline.** Before reading a rate as a problem (copies, holes, disagreement), measure the same rate on held-out real data.
- **Estimators that cannot measure the thing.** A simple Monte Carlo average cannot estimate a very narrow density, and a Fréchet distance is biased upwards at small sample sizes. Check stability under more samples or a finer grid.
- **Weight averages.** An average that starts at the random initial weights distorts early checkpoints. Start it at zero and divide by 1 - decay^k.
- **Seeds.** Seed before each network is built, not only before sampling, and confirm that two runs match.
- **Conditions.** State what a theorem or identity needs: exact field, starting distribution, uniform error bound, ergodicity, matching variances.
- **One symbol, one meaning,** and one direction for every index or time axis, including the library's.
- **Practice leaks.** Search the body, captions, programme output and every lab state for each answer and each step the learner is meant to find.
- **Lab ranges.** No fixed scale may cut off a curve or bar in any reachable state. Sweep mode switches made partway through a run.
- **Labels** stay beside their own mark, never cross a line and are never dropped.
- **Formulas.** Double every backslash inside JS strings, and scan the rendered KaTeX text for words such as "kappa", "cdot" or "times".
- **Large files.** Do not put a file in public/ unless a page or another programme reads it.

## A lesson can appear in more than one module

It keeps one topic id and one file, and each module or path shows it at its own position. Follow "Share, split or link overlapping topics" in the skill's topic-design.md. This overrides any sibling lesson used as a model.

- Before writing, search for overlapping topics and record each match and its decision in research.md. Do not re-teach the core of an existing lesson; link to it.
- Never write "next in this module", "the previous lesson" or similar. Name and link related lessons and say what each adds.

## More mistakes reviewers blocked in the second ten Generative Models lessons

- **Untested causes.** A sentence that says why a result happened needs a run that tests that cause. Otherwise say that the cause was not studied.
- **Bounds ranked as exact values.** An upper bound cannot show that one model is ahead of another.
- **Undisclosed design choices.** If a data set, network or setting was changed after a result was seen, say so on the page wherever the result is used.
- **Unequal comparisons.** Compare methods at the same guidance scale, step count or compute, or state the difference beside the numbers.
- **Test the judge.** A classifier used to score pictures must be tested on the kind of picture it scores, including moved or altered ones.
- **Paper versions.** Take figures from the version that is cited, and credit them to the exact model and setting.
