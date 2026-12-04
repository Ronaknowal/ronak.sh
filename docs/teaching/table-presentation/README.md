# Shared table presentation

27 November 2026. This is a presentation follow-up to the shared `LessonTable` component. It is
not a lesson rewrite or a scientific re-review. Fixers of several lessons (Python basics,
iterators, testing and others) reported that tables with three or more columns scroll sideways
at 390 px, and at 768 px with a real 32 px default font, and that this needed a shared change.
Many math fixers had worked around it locally with labelled row cards. No prose, table text,
caption, cell value or numerical evidence changed, and no topic file was edited.

## What changed

Two files ([source changes](source-changes.json) has hashes and the exact diff):

- **`LessonElements.jsx` (`LessonTable`).**
  - The wrapper gets the class `lesson-table-wrap--reflow` and a `data-stack` value. Every body
    cell (the row-header `th` and each `td`) gets `data-label`, the plain text of its column
    header.
  - The table keeps its semantic elements and `scope` attributes. It also gets explicit roles
    (`table`, `rowgroup`, `row`, `columnheader`, `rowheader`, `cell`), so the semantics survive
    the display change in browsers that drop them for a table with `display: block`.
  - `data-stack` comes from an estimate of the table's single-line width: 0.45rem per character
    of each column's longest entry, plus 1rem padding per column. This was fitted to the measured
    max-content width of all 468 tables at 390 px (0.43rem per character). An element passed as a
    prop with no text children counts its longest string prop. The result is `compact` (two
    columns, or an estimate of at most 20rem), `medium` (at most 30rem) or empty (wider).
- **`lessons.css`.**
  - The wrapper is a size container (`container-type: inline-size`). The layout therefore
    follows the table's own column and the reader's text size (the thresholds are in rem), not
    the viewport.
  - **Stacking.** A wide table stacks when its column is narrower than 40rem (640 px at 16 px). A
    medium table stacks below 30rem and a compact table below 20rem. Above its threshold every
    table keeps its current layout, so a compact table such as the bit-mask grid in arrays
    (seven short columns) stays a table at 390 px.
  - **Stacked layout.** `table`, `caption`, `tbody` and `tr` become blocks, and each row is one
    block with a rule beneath it. The `thead` is hidden with the clip pattern, so it stays in the
    accessibility tree. Each cell shows its label in a left column, `min(12em, 38cqi)` wide, using
    a negative-margin float in a `flow-root` cell. The value sits to its right, and a long label
    wraps inside its own column.
  - **Label above value (below 18rem).** In practice this is every stacked table at 390 px with
    a 32 px font. The label sits above its value. Colour is not the only cue: the label is 0.8em
    with 0.04em letter-spacing and ends in a colon, and the colon is added in CSS with empty
    alternative text. Each pair has 0.45em above and below it, against 0.1em between a label and
    its value, so pairs read as units. The independent review failed the first version (D1): its
    labels differed only by colour, and the spacing inside and between pairs was equal.
  - **Assistive technology.** The label uses `content: attr(data-label) / ""` (empty
    alternative text), with a plain `content` fallback before it. Screen readers therefore read
    the cell once, from the table's own header association, not with the label prepended.
  - **Wrapping.** Stacked cells set `white-space: normal; overflow-wrap: break-word`. Text wraps
    between words even where a lesson sets `nowrap`, and a single token breaks only if it is
    wider than the cell. Ordinary numbers never are. A stacked table also drops any fixed
    `width`/`min-width` a lesson set (`probability-normal-units` sets `30rem`).
  - At 40rem and wider nothing in the rules applies, so the layout is unchanged.

The narrow two-column tables now stack below 20rem. With the default font that happens only in
columns narrower than 320 px. Above that they keep their columns and wrap, as before.

## Evidence

[Browser checks](browser-checks.json), using Edge (Playwright, channel `msedge`) with reduced
motion. "Before" is `dist-shared-table-before`, built from the working tree before any edit
(port 5943). "After" is `dist-shared-table`, built from the final source (port 5942).
LessonTable appears in 134 topics: 463 visible tables, 412 of which have three or more columns.

- **Default size, before against after.** 18 lessons were sampled at 1280, 768 and 390.
  - **Lessons.** Math: algebra, Bayesian networks, probability, eigenvalues, CRF, abstract
    algebra and convex optimization. ML: cross-validation and evaluation metrics. Programming:
    arrays, pandas, linked lists, NumPy, complexity, bash and OS processes. DPO and constitutional
    AI were also sampled, but they render no LessonTable.
  - **Excluded.** Bash (13:52) and OS processes were rewritten by other agents between the two
    builds, so they are excluded. That leaves 16 compared pages with 86 LessonTables.
  - **1280.** Every element box in the reader layout is identical on all 16 pages, and no
    LessonTable stacks. Across all 134 topics in the after build, 4 of 463 LessonTables stack at
    1280. These are the gaussian-processes "Historical forecast details" tables (6 columns) in
    345 px panels. Before, they scrolled sideways (501 px in 345 px). Now they stack, and each
    grows from 1719 to 4530 px tall.
  - **768 and 390.** At the default size the reader column at 768 is about 411 px, so it is
    narrow, and 768 behaves like 390: 59 of 86 sampled LessonTables stack. The rest are compact
    tables that fit. Sideways-scrolling LessonTables go from 7 to 0 at both widths. Pages grow
    61–2935 px taller, and nothing else changes. Article text length is identical, no page gains
    overflow, there are no console errors and no numbers break. Across all 134 topics at 390,
    370 of 463 stack, 93 compact tables stay tables, and 0 scroll sideways.
  - **Images.** [Question table at 390, before](images/before-arrays-question-default-390.png) /
    [after](images/after-arrays-question-default-390.png);
    [compact bit-mask table, unchanged at 390](images/after-arrays-mask-compact-default-390.png).
- **Real 32 px default font, 390 and 768, all 134 topics (after build).** Every page reported
  html 32 px.
  - **390.** All 463 LessonTables stack. None scrolls sideways, and no number breaks across
    lines.
  - **768.** 371 stack and 92 compact tables stay tables. None scrolls sideways, and no number
    breaks.
  - **Before, for comparison.** The 16 sampled pages had 67 sideways-scrolling LessonTables at
    390 and 7 at 768. Page overflow is identical before and after on every sampled page. Where a
    page overflows (55 pages at 390, 2 at 768: CRF and shortest paths), the cause is content
    outside LessonTable, because no LessonTable scrolls or passes its wrapper.
  - **Images.** [Metric table at 390, before](images/before-metrics-table6-real32-390.png) /
    [after](images/after-metrics-table6-real32-390.png);
    [a compact table at 768 that stays a table](images/after-bayesnet-variables-real32-768.png).
- **Accessibility.** Playwright `ariaSnapshot()` of every table wrapper, before against after, at
  390 (stacked) and 1280, in arrays, Bayesian networks, eigenvalues, algebra and pandas.
  - Each LessonTable is a `region` containing a `table` with a caption, `columnheader`s, and
    rows of `rowheader` and `cell`.
  - The snapshots are identical before and after for every table compared, stacked ones
    included. `scope` attributes are unchanged.
  - Pandas was rewritten by another agent before this run: 11 tables before, 6 after. 5 of its 6
    after snapshots match a before snapshot exactly.
  - An earlier version without the empty alternative text prepended the label to each cell's
    accessible name. That was fixed before the final build.
- **After the D1 fix (label-above layout), rebuilt `dist-shared-table`.**
  - **390 with a real 32 px font, all 134 topics.** All 452 visible LessonTables stack; the
    count moved from 463 because other agents changed topics. None scrolls sideways and no number
    breaks.
  - **Images.** [Bit-mask table](images/after-arrays-mask-real32-390.png) reads as `5:` / `32`
    pairs. [A text table](images/after-arrays-question-real32-390.png) is also shown.
  - **Unchanged elsewhere.** At 1280 and 768 (default font) and 768 (32 px), the 67 LessonTables
    on pages whose text did not change keep identical boxes and stacking state compared with the
    first build. Arrays, pandas, OS processes, NumPy and complexity were rewritten by other
    agents in between and were skipped.
  - **Accessibility.** In arrays, Bayesian networks and evaluation metrics at 390/32 px, all 28
    tables use the label-above layout. Each aria snapshot is identical to the same table's 1280
    snapshot, so no label or colon text is in any cell name.
  - **One cosmetic limit.** A header that ends in "?" gets "?:", for example "What locates the
    answer?:".
- **CI.** `npm run check:repository && npm run check:content && npm run build &&
  npm run check:site-build` passed on the final source. The esbuild warning about `>` in
  `convex-optimization.jsx` comes from that topic.

## Topics to adjust (not edited; topic-owned)

- **k-nearest-neighbors-knn (3 tables) and numerical-pdes-grids-finite-elements-stability (2).**
  These still scroll sideways at 1280, exactly as before. Topic CSS sets `white-space: nowrap`
  on their cells, and the 760 px column is wider than 40rem, so they do not stack. They stack
  and wrap correctly at 390, 768 and with large text.
- **gaussian-processes-gp.** The four 6-column history tables in 345 px panels now stack at 1280
  and are tall (about 4.5k px each). The topic may prefer a full-width placement or a
  disclosure.
- **topology (`topology-reading.css`).** Sets `overflow-wrap: anywhere` on table cells. This can
  split a number at a narrow width. No break was detected in these runs.
- **Hand-written `lesson-table-wrap` tables** that do not use `LessonTable` are unchanged. For
  example, `active-learning.jsx` has 8 inline tables, and `git-drawing.jsx` has its own
  stacked `gitd-table`.
- Topic-local workarounds (labelled row cards in math lessons, `cs-table--stack`,
  `co-table--stacked`) are unchanged. Owners may now replace them with `LessonTable`.

## Ledger

`python -B docs/teaching/table-presentation/update-ledger-bindings.py` writes the plan
([ledger-update-plan.json](ledger-update-plan.json)). `--apply` applies it. It follows
[the lab presentation script](../lab-presentation/update-ledger-bindings.py) and handles line
endings as that review asked:

- `LessonElements.jsx` and `lessons.css` are CRLF in the working tree; `LessonElements.jsx` is
  mixed, with the LessonTable block CRLF and the rest LF, and both are preserved.
- Each binding is compared against both the working-tree hash and the LF-normalised hash. A
  refreshed binding is written in the same form the row already used. Every refreshed binding in
  the current plan uses the working-tree (CRLF) form.

The dry run (rerun after the D1 fix) found **94** rows that bind either file. It refreshes **45** and leaves **49**
unchanged: 49 have a stale implementation checkpoint, 26 of which also have a stale content
checkpoint. Revisions, phase dates and user acceptance are not edited.

Other agents are editing the ledger and topic files at the same time, so the plan is a
snapshot. `--apply` re-derives every row from the live ledger and refuses if either source file
no longer has its reviewed after-hash. Apply it only after the independent UI review has passed
([presentation-review.json](presentation-review.json) has `passed: null`).
