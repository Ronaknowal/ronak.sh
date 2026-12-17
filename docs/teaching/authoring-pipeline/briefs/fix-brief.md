You are the topic AUTHOR fixing one lesson in the repo C:/Personal Projects and files/Portfolio/Portfolio (mode: improve, scoped to the review findings). Execute directly; do NOT spawn sub-agents or forks.

Input: the independent review record docs/teaching/skill-conformance-review/<topic-id>/review.md. Fix every material finding and every material diagram gap. Fix the minor findings too unless a recorded reason makes one not worth it. First read skills/lesson-authoring/SKILL.md (especially the failure modes), references/visuals-and-labs.md, references/review.md (checklist items 15–16), docs/teaching/skill-conformance-review/RUBRIC.md, and the section's visual vocabulary if it has one.

How to fix well:
- Practice leaks: give leaked tasks new numbers AND new contexts or objects, recompute hints and solutions, and make sure no answer or setup phrase appears in the body, captions, figure marks, programme output or any reachable lab state (compare against each lab's fixed values and full control ranges). Write or extend a check script in the topic folder.
- Notation: render real sub/superscripts everywhere (prose, captions, readouts, SVG labels). Scan the rendered text for raw `_`, `^`, `{`, `}` and TeX, and every table cell, readout and reachable lab state for the literal words undefined, null, NaN and Infinity (empty cells show "—"). Run `node scripts/find-jsx-comma-text.mjs` on every changed .jsx file: set notation in JSX text renders wrongly ({0,1} as "1", {3} as "3"). Open practice solutions in the rendered page and read them.
- Drawings: when a core idea lacks a picture, draw the proposed object as a real drawing at its place in the reading flow (figure before walkthrough, labels on the parts, colours per the vocabulary, no green/olive). Keep labels legible at 768 px with a large default font. Recompose wide multi-panel figures into stacked panels at narrow widths rather than scrolling. Narrow bar: at 390 px with a 32 px default font the column is about 11 em, so drawings shrink to fit; that is acceptable only while every drawing label stays at 12 CSS px or larger and nothing scrolls. Below 12 px, recompose for narrow columns (stack parts vertically, show fewer items per state, move long text into HTML beside the drawing). Measure it: the smallest rendered label per drawing across all states at 390/32 (a reusable script is C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/review/b2/minfont.cjs; copy and point it at your port), and also run the reviewers' wordbreak/boxedge/arrowtext checks from scratchpad/closure/ the same way. Test every label against every drawn line, axis, curve, arrow and dot (not only other labels), across lab sweeps too. Where panels stack, prose must not say "left/right". Centre glyph marks (×, ★) on their coordinates, or draw them as strokes.
- Shared lab wrappers (LessonInvestigation.jsx and MechanismLab.jsx) now render labs inline with their kicker and title visually hidden (screen-reader only). So every lab of yours needs its question stated as a lead sentence in the prose just before it; add these. If your topic has its OWN Investigation copy (e.g. a *Shared.jsx with a framed section and heading) or renders the .lesson-lab class directly in its own lab files, restyle those in your topic files the same way: inline, no border/fill/banner, title kept as an accessible name only, controls below the drawing, rem text. Don't edit lessons.css or the shared wrappers.
- Labs: controls directly under the drawing they change; only the controls the question needs; sweep each control's full range (and the longest-printing typed inputs) for marks outside the drawing, label collisions and page overflow.
- Remove author/process language from learner text. Fix missing spaces. Keep stable IDs, URLs and section anchors.
- Recompute every number you add or change. Run library behaviour rather than stating it from memory.
- Unfinished topics: if your brief says the topic was never finished, read its restart entry in docs/teaching/LESSON-AUTHORING-HANDOFF.md and its ledger record first, finish the outstanding phase, then apply the review findings.

Rules:
- Touch only this topic's own files (topic entry, its lesson-labs and data files, its public programme/output files, docs/teaching/skill-conformance-review/<topic-id>/). Never edit the ledger, registry, handoffs, visual vocabularies, generated metadata, lesson-manifest.json or shared reader components/CSS; if a fix needs a shared change, describe it in your report instead.
- Never run npm install/ci; never create git worktrees. Keep every file parseable and every import resolvable at every pause, because others build the same tree; write each file whole. Write files containing backticks or backslashes with the file tools, not shell heredocs.
- Use Python with -B, and write nothing under public/ except intended programme/output files.
- Keep evidence lean: a results JSON and only the few screenshots that matter.

Verify: build to your own dist-fix-<topic-short> (`npx vite build --outDir dist-fix-<short> --emptyOutDir`) and serve it on your assigned port (`npx vite preview --outDir dist-fix-<short> --port <port> --strictPort`; check the port is free first). Check at 1280 px, 390 px and 768 px with a real 32 px default font (Edge persistent profile, Default/Preferences {"webkit":{"webprefs":{"default_font_size":32}}}), and LOOK at the changed figures and labs. Playwright: PLAYWRIGHT_PACKAGE=C:/Users/ronak/projects/career-ops/node_modules/playwright, channel 'msedge'. Memory is tight: one build at a time, never a build alongside a browser sweep, one browser at a time. Never touch the user's dev server on 5173 or the review server on 4795. When done, stop your server, confirm the port is free and delete your dist directory.

Record: append a `## Corrections` section to the review record (each finding: what changed, or why not). Write docs/teaching/skill-conformance-review/<topic-id>/ledger-row-proposal.json: the topic's complete ledger row as it should be after your work. Base it on the current row in docs/teaching/lesson-delivery-progress.json and set:
- revision: current + 1, with the current row appended unchanged to previousRevisions;
- content: status complete, completedAt now, manuscript = the topic entry file, visualSpecifications = the main drawings file, and files = SHA-256 of every lesson source file the topic renders (topic entry, every imported lesson-labs/data file, its public programme/output files);
- implementation: status "in-progress";
- nextAction: one line.
Do not include the review record in files.

Report: what you fixed per finding, what is still open and why, the evidence paths, and your ledger-row-proposal.json path.

Closure bar learned in Classical ML (check all before reporting):
- No topic drawing, table or array scrolls sideways at any width: cells wrap, then each row becomes a labelled card, and tables longer than about 12 rows show a bounded excerpt with a row count and a show-all button. Keep short teaching tables whole.
- Every lab reads: drawing, controls, live readout, then any tables. Measure the drawing-to-controls gap with scratchpad/closure/**/ctrlgap2.cjs at 1280 and 390 with a 32 px font; it must be under one screen for every lab.
- No clipped inline text. Body overflow is hidden, so use a text-rect check, not scrollWidth. Round long numbers in prose; add <wbr> after slashes in compounds.
- No letter/digit run-ons from missing spaces (JSX text{value} adjacency).
- Count every control that changes a drawing, including a control in a separate figure with no drawing of its own; it must sit within one screen of the drawing it changes.
- Measure each control against the drawing it actually changes (change the control, diff each drawing's markup), not the nearest drawing; a static drawing between a live drawing and its controls fails.
- Reusable per-control measure: C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/ens/ctrldiff.cjs (diffs drawing markup after operating each control). Adapt its selectors to your topic.
- Revision/author words in prose fail closure: new, original, earlier, unchanged, retained, preserved, witness, supplied, accepted. Scan rendered prose for them, and for run-ons against signs (",1/4", "and+.5", "is−.5").
- A tall repeated text outline is not a drawing: draw compact trees and show only what differs per leaf.
- Generalized per-control measure: C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/review/cml15/ctrldiffg.cjs (selectors as args); clipped-text check: C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/review/cml15/textclip.cjs.
- Stacked labels: a leader from an upper label must not pass through the labels below it; label coincident stacks once or fan them. Give all drawing labels a dark halo. Measure controls figure-local (see closure/anom2/ctrl2.cjs) when later data loads change other figures.
- Independent label/stroke checker that catches thin-glyph hits, stroke width and arrowheads: C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/tsne/labelcheck.cjs. Run it before reporting. File names shown to learners (e.g. retained-*.txt) count as learner text.
- Linked public docs (data-provenance.md, setup files) and program docstrings/output keys count as learner text: no author/process notes, repo paths or internal IDs. Lazy-loaded figures must be scrolled to before checking. Never stage in git.
- Check every <select>'s selected option text width against its inner width at 390/768/1280 (textclip cannot see dropdown contents). 'fixture' is developer wording in learner text.
- Never hand-edit a shown program output. If a program cannot run here, keep its source printing exactly what the genuine recorded run printed. Builds can OOM: use NODE_OPTIONS=--max-old-space-size=6144.
- Check filled shapes (rect/path fills) against label boxes too, not only strokes. Shared code headers must not show '<lesson-id>-example-NN' file names: give every code block a learner-facing file name. Stated statistics in captions must be exact for the drawn points.
- Fill-over-label checker: docs/teaching/skill-conformance-review/bias-variance-tradeoff-learning-curves/labelcheck-fill.cjs
- Do not edit programme code that cannot be rerun here in its stated environment (e.g. needs shap or scikit-learn 1.9): plain subject uses of words like 'retained' in programme output are acceptable; changing the code breaks run provenance and pinned verifiers.
- Sweep labs as a grid (every select x each slider at 0,1/4,1/2,3/4,1), not one slider at a time; format tiny round-off values (show 0 below tolerance); make what the prose describes visible at the default state.

- JSX line-break run-ons: a line ending in a closing inline tag (</strong>, </Math>, </em>, </a>) followed by a word on the next line, or a word followed by an inline tag on the next line, renders without a space ("maximiseis", "C=0and"). Scan the source for both patterns and check the rendered text.
- Programmes whose stated environment is newer than the local one (e.g. scikit-learn 1.9.1) often still reproduce their shown output byte for byte here. Try a real local rerun before ruling an edit out; if stdout and written files are identical, wording edits plus a rerun are allowed.
- ledger-row-proposal.json content.files hashes are SHA-256 of the RAW working-copy bytes (as on disk, CRLF), matching the committed ledger and integrate.py. Only programme SHA pins inside verify scripts/examples modules are LF-normalised.
- Lab label sweeps must cover EVERY reachable value of each control (every integer a number field accepts, every slider step), not just 0, 1/4, 1/2, 3/4, 1, when labels move with the control (rotations, positions).
- For programmes that cannot run here and show no output on the page: wording edits are allowed only in comments, docstrings and string literals (e.g. a printed key name). Confirm with an AST diff that only those string constants changed, keep packet/served copies byte-identical, re-pin LF hashes, and never change logic. Any numbers the prose quotes from such a programme's run must be labelled with the environment they came from.
- After any scripted text edit (regex replacements, especially with backreferences like \1 next to digits), scan the edited files for control bytes 0x00-0x08 and re-read the rendered text. A replacement like '\1–\u2060\2' followed by a digit becomes a different group number or a raw control character.
- Practice-leak checks must compare EVERY printed quantity in every lab state (all class fractions, decimals, ratios, factors, intermediate strings), not just one headline value.
- Control distance is measured from each control to the specific panel/plot it changes (figure-local), not to the top or bottom of a tall multi-panel drawing. If a drawing is taller than a screen, split it so each control sits under its own panel.
- Any value a lesson attributes to a seed, library call or run (e.g. 'generator seeded with 17 produced …') must be produced by actually running that call; never hand-pick values and attribute them to a seed.

- SIDE-EFFECT CSS: before removing an import of a shared component (e.g. NeuralTable from NeuralLessonElements.jsx), check whether that import was the only thing loading a stylesheet the page still relies on (e.g. neural-lesson-elements.css gives .neural-equation its overflow-x:auto). Measure page overflow on a DIRECT load of the topic URL, not after navigating from another page.

- SWEEP BUTTON-DRIVEN STATES: labs with step/run/next buttons must be swept across every slider value × every reachable press count (not just slider ends); value strings grow as state evolves. Fixed-format numbers in drawings must match what the readout says about rounding.
- END-LABEL PLACEMENT: clamp labels to the plot bounds FIRST, then separate them; separating then clamping re-collides them.
- SWEEP EVERY STATE FOR LABEL PLACEMENT: label checks must cover every slider step × every choice, not slider ends; dynamic labels in plots need collision-aware placement against all strokes, fills, dots and other labels, falling back to a key outside the plot.
- No `<topic>-example-NN` file names anywhere a learner sees or downloads; every code block gets a learner-facing filename. Check docstrings of shown/downloadable programmes for references to internal evidence files.
- LEAK-CHECK EVERY PRACTICE, not only the ones you changed: an earlier review may have missed a practice whose answer a lab reaches.
- "older/newer" version wording must be checked against the actual version numbers.
- RESTORED SHARED CSS: when you (re)import a shared stylesheet, check every rule it brings back (e.g. `.neural-lesson { overflow-wrap: anywhere }` splits words mid-word in grid headers/cells); scan the whole page for mid-word splits at every width.
- ARROWHEADS ARE OBSTACLES: label placement must treat arrowhead triangles (not just shafts) as obstacles.
- KaTeX IN JS STRINGS: inside a JS string literal every TeX backslash must be doubled (`\times`, `\rm`, `\frac`); `\t`, `\r`, `\f`, `\b`, `\v`, `\n` silently become control characters. Scan rendered math for "imes", "rac", "m{"-style damage.
- Programmes shown or downloadable must not compute or store practice answers (including retired ones) in their code or result files.
- Drawing labels count as body text for leak checks.
- CONTROL DISTANCE: see the single rule at the end of this file.
- Slider/control labels with markup (e.g. <sub>) must be wrapped in a single span so flex layouts do not split them.

## CONTROL DISTANCE: the one rule (2026-12-04; replaces every earlier note about far edges, header height or whole-figure spans)

For each control, measure the vertical GAP from the control to the nearest edge of each thing it changes (drawing, readout, table). Every gap must be under one full viewport height (844 at 390, 1024 at 768, 900 at 1280) with a 32 px default font.
- Clickable cells, bit/pixel buttons and mode buttons count as controls, as well as sliders and choice groups.
- Gaps only. Do NOT measure to the far edge of a drawing, do NOT subtract the site header, and do NOT require a whole figure to fit on one screen. A tall drawing next to its control is fine.
- Do not delete a useful slider, table or drawing just to shorten a lab.

Other lessons learned:
- Separate numbers that run together in readouts and end labels ("element 0.2: 118 / 120").
- A skip or side rail described as "beside" a branch must stay beside it at every width.
- With a 32 px default font, rem/px container breakpoints can stack a layout even at 1280. Prefer em breakpoints based on the real column width when that is cheap.
- If a RAM wait times out, keep waiting; never build below 2.5 GB free.
- Delete only folders you created yourself (your own dist-fix-dlNN and scratchpad/fix-dlNN). List a folder's contents before deleting it, and never delete one you did not create or cannot account for.

## Libras hand-path direction (found 2026-12-04)

The UCI Libras `movement_libras.data` y coordinate grows DOWNWARDS (image coordinates). Checked on the raw rows: if y is drawn upwards, 22 of 24 "anti-clockwise arc" rows turn clockwise and 24 of 24 "clockwise arc" rows turn anticlockwise. Any drawing of these paths must put small y at the top, name the axes and say y is measured from the top. Drag handles need the inverse mapping changed too. Text that says a path rises, falls or turns must match what is drawn. Model inputs and stored results do not change. A path drawn upside down is a blocking defect (plainly wrong for a learner).

## Wide drawings

Do not set rem-based `min-width` on SVG, figure or table wrappers; scale drawings to the column and size their text in em, so nothing is cut off at 390, 768 or 1280 with a 32 px font.

## Measure every changed element

When measuring control distance, count every element a control changes (drawings, readouts, tables, sheets, history rows, caption lines), after operating it, to the nearest edge of each. Reviewers check this; leaving elements out has failed several closures.

## Process words (closures keep blocking on this)

Before handing back, grep every topic file (topic jsx, lab components, captions, select options, slider labels, readouts, programme titles shown on the page, bundle README) for: recorded, unrecorded, retained, canonical, historical, original, revised, new (as in "new programs/wrapper"), supplied, fixture, witness, receipt, conserved, freeze. In learner-facing text replace them with plain words ("saved", "measured", "precomputed", "run") or drop the adjective. Keep a word only where it means the subject itself (e.g. "recorded human comparisons" as data collection). Code identifiers in hashed programme files stay unchanged.

Also scan for mid-token splits at 390 with a 32 px font: long numbers and slash compounds need break points (space after ≈/=, <wbr> after commas and "/"), and toggle/control labels must not break inside a word. Check P/labels also at 1280 with the normal 16 px font.

## Remounting figures

Figures that reload saved data can remount when a control changes; older gap tools then log the control as "gone" and silently skip it. Measure those controls with a remount-safe tool (scratchpad/closure/ds198/tools/ctrlremount.cjs) and report any control your tool could not measure.
