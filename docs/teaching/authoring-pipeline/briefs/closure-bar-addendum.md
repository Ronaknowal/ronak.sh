SECTION CLOSURE BAR (in addition to closure-brief.md; all are material unless noted):
- No drawing or table scrolls sideways at 390/768/1280 (code blocks and KaTeX displays are a known shared follow-up; note but do not block).
- Every lab control is within one screen of the drawing it changes, measured per control and figure-local (tool: scratchpad/closure/anom2/ctrl2.cjs). Also use scratchpad/review/cml15/textclip.cjs, scratchpad/closure/tsne/labelcheck.cjs, docs/teaching/skill-conformance-review/bias-variance-tradeoff-learning-curves/labelcheck-fill.cjs (lines/fills over labels), scratchpad/fs/selects.cjs (clipped selected options). Grid-sweep labs: every select option x each slider at 0, 1/4, 1/2, 3/4, 1.
- No clipped text, no run-on words/numbers ("k = 1 0.93", "slope −.8gives"), no internal IDs or "<lesson-id>-example-NN" file names.
- No revision/author words attached to programmes, runs, files or outputs (new, original, retained, supplied, witness, historical, projected, recorded, author, manuscript, fixture, inspected, accepted), including linked docs, docstrings and file names. Plain statistical meaning is fine.
- No practice leaks, "Practice N" presets or graded submit/check/reveal gates.
- No lines or filled shapes over labels; no tall text outlines standing in for drawings; no green or olive.
- Stated statistics must be exact for the drawn points (recompute).
- Shown programme outputs must be verbatim real runs; never accept hand-edited outputs.
Write scripts under scratchpad/closure/<short>/. Server: http://localhost:PORT (dist DIST, build started at the time in scratchpad/build-reviewN.start; check topic source mtimes are older).
- JSX line-break run-ons: a line ending in a closing inline tag (</strong>, </Math>, </em>, </a>) followed by a word on the next line, or a word followed by an inline tag on the next line, renders without a space ("maximiseis", "C=0and"). Scan the source for both patterns and check the rendered text.
- Programmes whose stated environment is newer than the local one (e.g. scikit-learn 1.9.1) often still reproduce their shown output byte for byte here. Try a real local rerun before ruling an edit out; if stdout and written files are identical, wording edits plus a rerun are allowed.
- Sweep every reachable value of controls that move labels (every integer/slider step), not just quarter points.

- Measure page overflow and equation clipping on a DIRECT load of the topic URL (a removed shared-component import can drop a side-effect stylesheet). Check marker/ring/arrowhead overlap against axis tick text at the clamp edges of every draggable board.

**Control distance (2026-12-04, replaces any stricter earlier wording, including in other reviewers' records):** use the single rule at the end of scratchpad/fix-brief.md. It is the GAP from a control to the nearest edge of each thing it changes, under one full viewport height. Never the far edge, never minus the header.

**Scope of a RECHECK (round 2 and later):**
- Verify the listed items and look for regressions caused by the changes since the last check.
- Block (material) only for: a listed material item still open; a regression; or something plainly wrong for a learner (incorrect fact or number, a leaked practice answer, broken or unreadable content, a crash).
- Anything else you newly notice on parts that earlier rounds already accepted is MINOR. List it; it does not block. The coordinator fixes or records it.

## Libras hand-path direction (found 2026-12-04)

The UCI Libras `movement_libras.data` y coordinate grows DOWNWARDS (image coordinates). Checked on the raw rows: if y is drawn upwards, 22 of 24 "anti-clockwise arc" rows turn clockwise and 24 of 24 "clockwise arc" rows turn anticlockwise. Any drawing of these paths must put small y at the top, name the axes and say y is measured from the top. Drag handles need the inverse mapping changed too. Text that says a path rises, falls or turns must match what is drawn. Model inputs and stored results do not change. A path drawn upside down is a blocking defect (plainly wrong for a learner).
