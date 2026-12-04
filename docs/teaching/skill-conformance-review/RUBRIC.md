# Skill-conformance review: rubric

Scope: every topic in [scope.json](scope.json), reviewed against the current lesson-authoring skill (`skills/lesson-authoring/SKILL.md` and its references). One folder per topic, `<stable-topic-id>/`, holding the record `review.md` and any lean evidence. Reviewers do not edit lesson source. The Mathematics foundations pass used the same rubric; its records are in `docs/teaching/math-foundations-reading-flow/skill-conformance-review/` and are good examples.

## What to read

1. `skills/lesson-authoring/SKILL.md` (especially the failure modes), then `references/review.md` (learning-experience checklist, items 15–16 in particular), `references/visuals-and-labs.md` (foundational visual coverage, reading flow, colour), `references/teaching.md` (deep-dive ladder, continuity), `references/examples-and-code.md`, `references/practice-and-resources.md`, the relevant section of `references/domain-playbook.md`, and `references/dsa-practice.md` for data-structure and algorithm topics.
2. The section's visual vocabulary when one exists: `docs/teaching/classical-ml-reading-flow/visual-vocabulary.md`, `docs/teaching/deep-learning-beginner/visual-vocabulary.md`, `docs/teaching/llm-architecture-training/visual-vocabulary.md` (and `inference-visual-vocabulary.md`). Otherwise the conventions in `references/visuals-and-labs.md`.
3. For each topic: its topic entry `src/learn/data/topics/<id>.jsx` and every lesson file it imports; its ledger row in `docs/teaching/lesson-delivery-progress.json` and the `record` it names; `node scripts/build-curriculum-inventory.mjs --topic <id>` for blueprint and outcomes.
4. The rendered page on the shared review server (address in your brief). Open it at 1280×900, 390×844 and 768×1024 with large text, and look at the screenshots yourself. For large text use a real default font size: an Edge persistent profile whose `Default/Preferences` sets `webkit.webprefs.default_font_size` to 32. Injected `html{font-size:200%}` does not trigger the reader's em breakpoints.

## What to judge

A. **Coverage and correctness.** Do the blueprint outcomes all get taught? Any false statement, missing necessary condition, library behaviour stated from memory, or number that does not recompute (spot-check with Python `-B`)?

B. **Explanation.** For each core concept: question and need, concrete entities, a traced worked example, why it works, when it fails, alternatives, practice today. No term, symbol or control used before it is taught; bridges between sections; one meaning per symbol; no author/process language reaching learners.

C. **Diagrams and illustrations (primary focus).**
- Is the basic object of the topic drawn (its parts, one traced operation, its place in the larger system) before behaviour plots and labs?
- Is every concept that benefits from a picture given one? List each important idea that is explained only in prose or tables and would be clearer drawn, with a concrete proposal (what to draw, entities, labels, states).
- Are figures real drawings (not sentences in boxes, not formatted text)? Do labels, geometry, data and captions agree? Figure before its walkthrough, no card frames?
- Colour and shape carry consistent meaning per the section vocabulary; no green/olive decoration.
- Labs: playable immediately, minimal controls, controls under the visual they change, every control changes something, nothing drawn outside the box at any control value, no practice answer reachable.

D. **Code and practice.** Scratch and library routes explained; displayed code matches downloads; practice requires transfer (answers not printed in the body, figures, labs or programme output — check phrases and examples, not only numbers); hints and solutions present.

E. **Rendering.** Clipping; labels overlapping each other or with a line, arrow, axis or curve running through them; raw `_`/`^`/TeX; literal `undefined`/`null`/`NaN`/`Infinity` in cells, readouts or lab states; set notation broken by JSX (run `node scripts/find-jsx-comma-text.mjs` on the topic's `.jsx` files); "left/right" wording for panels that stack; glyph marks (×, ★) off their coordinates; page-level overflow; drawings or tables scrolling sideways — at the three layouts, including lab extremes and longest-printing inputs.

Compare against an accepted reference lesson of similar kind when judging "best possible".

## Record format (`<stable-topic-id>/review.md`)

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

Fixers append a `## Corrections` section; closure reviewers append `## Closure`. "Material" means a learner would be misled, blocked or left without the needed picture of a core idea. Proposed drawings for core ideas that are currently missing count as material; nice-to-have extra figures are minor.
