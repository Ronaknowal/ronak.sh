# Mathematics skill-conformance review: rubric

Scope: every topic in `docs/teaching/math-foundations-reading-flow/scope.json`, reviewed against the current lesson-authoring skill (`skills/lesson-authoring/SKILL.md` and its references). One record per topic, `<stable-topic-id>.md` in this folder. Reviewers do not edit lesson source.

## What to read

1. `skills/lesson-authoring/SKILL.md`, then `references/review.md` (learning-experience checklist), `references/visuals-and-labs.md` (foundational visual coverage, reading flow, colour), `references/teaching.md` (deep-dive ladder, continuity) and the mathematics section of `references/domain-playbook.md`.
2. `docs/teaching/math-foundations-reading-flow/visual-vocabulary.md`.
3. For each topic: its topic entry `src/learn/data/topics/<id>.jsx` and every lesson file it imports; its record and latest review under the topic folder (if any); `node scripts/build-curriculum-inventory.mjs --topic <id>` for blueprint and outcomes.
4. The rendered page on the shared review server (address in your brief). Open it at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, and look at the screenshots yourself.

## What to judge

A. **Coverage and correctness.** Do the blueprint outcomes all get taught? Any false statement, missing necessary condition, or number that does not recompute (spot-check numbers with Python, `-B`)?

B. **Explanation.** For each core concept: question and need, concrete entities, a traced worked example, why it works, when it fails, alternatives, practice today. No term, symbol or control used before it is taught; bridges between sections; one meaning per symbol; no author/process language reaching learners.

C. **Diagrams and illustrations (primary focus).**
- Is the basic object of the topic drawn (its parts, one traced operation, its place in the larger system) before behaviour plots and labs?
- Is every concept that benefits from a picture given one? List each important idea that is explained only in prose or tables and would be clearer drawn, with a concrete proposal (what to draw, entities, labels, states).
- Are figures real drawings (not sentences in boxes, not only 1-D strips)? Do labels, geometry, data and captions agree? Figure before its walkthrough, no card frames?
- Colour and shape carry consistent meaning per the visual vocabulary; no green/olive decoration.
- Labs: playable immediately, minimal controls, controls under the visual they change, every control changes something, nothing drawn outside the box at any control value, no practice answer reachable.

D. **Code and practice.** Scratch and library routes explained; displayed code matches downloads; practice requires transfer (answers not printed in body, figures, labs or programme output — check phrases and examples, not only numbers); hints and solutions present.

E. **Rendering.** Clipping, overlaps, unreadable labels, raw `_`/`^`/TeX in learner text, page-level overflow, at the three layouts.

Compare against an accepted reference lesson of similar kind when judging "best possible" (for example `causal-inference-do-calculus` or `entropy-cross-entropy-kl-divergence`).

## Record format (`<stable-topic-id>.md`)

```markdown
# <Title> — skill-conformance review

Reviewed: <date>, source as of commit <hash> plus working tree. Reviewer: independent.
Verdict: conforms | minor improvements | material improvements

## Material findings
1. [category A–E] <location: file:line or figure ID> — <problem>. Evidence: <...>. Fix: <concrete change>.

## Diagram and illustration gaps
1. <concept> — currently <prose/table/...>. Proposed drawing: <entities, labels, states, placement>.

## Minor findings
1. ...

## Verified clean
- ...
```

"Material" means a learner would be misled, blocked or left without the needed picture of a core idea. Proposed drawings for core ideas that are currently missing count as material; nice-to-have extra figures are minor.
