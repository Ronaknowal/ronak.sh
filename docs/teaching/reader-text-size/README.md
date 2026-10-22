# Reader text size and shared presentation

22 October 2026. This is a presentation follow-up to the shared reader and its content
primitives. It is not a lesson rewrite or a scientific re-review. The review of the 57
math lessons found six shared issues that per-topic fixers could not touch. They are
fixed here. All prose, formulas, programs, labs and numerical evidence are unchanged.

## What changed

- **The sidebar follows the reader's text size.** The reader's breakpoints in
  `learning-base.css`, `lesson-guide.css`, `lesson-endings.css` and `lesson-code.css`
  are now in em. Media-query em is the browser's default font size, so 45em equals
  720 px at the default 16 px. For someone whose default font is 32 px, the sidebar
  collapses below 1440 px. At 768 px the lesson column grows from 411 px (12.8 em) to
  691 px (21.6 em).
- **Inline math, inline code and the text around them follow text size.**
  - `Math.jsx` uses 0.8125rem and the class `lesson-inline-math`; `Code.jsx` uses 0.75rem.
  - An independent review found inline code at 24 px inside fixed 14 px callout text. So
    every shared container that can hold inline math or code now uses the rem
    equivalent of its former px size:

    | File | Element | Size |
    |---|---|---|
    | `Callout.jsx` | Body | 0.875rem |
    | `Callout.jsx` | Label | 0.5625rem |
    | `Figure.jsx` | Caption | 0.6875rem |
    | `Math.jsx` | `MathBlock` caption | 0.6875rem |
    | `Headings.jsx` | `H2` | 1.375rem |
    | `Headings.jsx` | `H3` | 1.25rem |
    | `learning-base.css` | `.reader-article__section h2` | 1.375rem |
    | `topic-content.css` | `.reader-prerequisites` | 0.875rem |
    | `lessons.css` | `LessonTable` text | 0.875rem |
    | `lessons.css` | `.lesson-note`, `.lesson-legend` | 0.8125rem |
    | `lessons.css` | `.lesson-controls` labels, `.lesson-sources` | 0.875rem |
    | `lessons.css` | `.lesson-lab h3` | 1.25rem |

    A lab `select` follows its label's size, so `lessons.css` also limits it to
    `calc(100vw - 4rem)`. That way a long option cannot widen the page.

  - The lesson guide, endings, `Prose` and `lesson-flow.css` were already relative.
  - Two topic stylesheets used to select inline math by its `font-size: 13px` style
    string. They now select the class, with the same specificity and the same result.
- **Slider readouts.** The number in a `FlowSlider` readout no longer breaks
  (`overflow-wrap: normal`). On a narrow row the label wraps first (`overflow-wrap:
  anywhere` on the row), and a readout of several words wraps only between words.
  - The first reviewed build used `flex: 0 0 auto; white-space: nowrap` on the readout.
  - The current rule is a later edit that has not had independent review (see
    "Unreviewed later edits").
- **Code links wrap.** Code-block and file-index links can wrap a long filename.
  Before this change, a placeholder link such as "Download originals/temperature_monitor.py"
  pushed a lesson 26 px sideways at 768 px with large text.
- **Neutral loading text.** `RemoteCodeBlock` no longer says "The program loads here as
  you reach this part of the lesson". It shows its existing "Loading program…" status
  and keeps the download link.
- **PyTorch identifiers appear as code.** The finding came from
  `gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars`. `LessonTable` already
  renders any React node, so the shared component needed no change. In the optimizer
  contract table and the next sentence, these are now wrapped in `Code`:
  - `torch.optim.*`, with a `<wbr />` after `torch.optim.`;
  - the constructor settings;
  - `None`;
  - the state keys `momentum_buffer`, `sum`, `square_avg`, `exp_avg`, `exp_avg_sq`
    and `step`.

  The rendered text is identical.

## Evidence and limits

- **Source changes.** [Source changes](source-changes.json) record the exact before/after
  SHA-256 and line diff of all 16 files. Each before hash was checked against a hash
  recorded before editing, the Git blob, or the current ledger binding.
- **Conservation.** [Conservation checks](conservation-checks.json): every changed topic
  line differs only by markup. The rendered article text and inline-formula count of all
  254 lessons are identical before and after.
- **Default size.** [Browser checks](browser-checks.json), using Edge, cover 14 lessons at
  1280, 1024, 768, 721, 720 and 390 px.
  - **Lessons:** seven math lessons, Rademacher complexity, end-to-end error analysis,
    diagnostics, anomaly detection, backpropagation, PyTorch and attention. Between them
    they include callouts, captions, headings, sliders, tables, inline math, and local
    and remote code.
  - **Layout:** every element box is identical except in the optimizer lesson, and the
    sidebar still collapses at exactly 720 px.
  - **The one intended visual change** is the optimizer table, which gains 27 code
    elements (3 more in the next sentence). The lesson's total height changes by 0 px at
    1280, +69 px at 768 and −23 px at 390, so the boxes below the table move. The view-height screenshots did not capture that table; see
    [after-optimizer-table-default-1280.png](images/after-optimizer-table-default-1280.png)
    and [the before view](images/before-optimizer-table-default-1280.png).
  - **Screenshots:** 465 of 468 are pixel-identical. The other three differ by 4–40
    pixels in 1–2 px strips inside SVG drawings, on pages whose boxes are all identical.
    This is rasterization noise.
- **Real large text.** The profile preference `default_font_size` is 32, confirmed as a
  32 px html font size. At 768 px all 57 math lessons collapse the sidebar.
  - **Equations:** display equations that scroll sideways fall from 586 to 171 of 850.
    Calculus goes 18→0, counting 9→0, algebra 4→0, sets 2→0 and convex optimization 9→0.
  - **Differential geometry:** its 19 overflow their own box by exactly 2 px both before
    and after. This is that lesson's fit-to-width rounding, not visible scrolling.
  - **Tables and labs:** the six-site Fix(r) table scrolled at 568/411 px and now fits
    (620/691). The sets mod-3 board has 683 px instead of 406.
  - **SVG labels:** the smallest SVG-label-to-prose ratio rises from 0.21 to 0.35, and
    the median from 0.55 to 0.75.
  - **Inline elements:** in 9 lessons rich in callouts, no inline formula or code is
    larger than its surrounding text ([callout](images/after-callout-real32-768.png)).
  - **Overflow and errors at 768 px:** Rademacher complexity's 88 px page overflow is
    now 0. No math lesson overflows the page and there are no console errors.
  - **Lab controls at 390 and 768 px.** All 57 math lessons and the 6 non-math lessons
    with `.lesson-controls` were swept before and after
    ([browser checks](browser-checks.json), `labControlsReal32Sweep`). The six are
    numpy, pandas, Linux, complexity, binary search and dynamic programming.
    - **The problem.** Without a limit, the larger label text made lab selects overflow.
      Pandas' "Join type" select was 404 px wide and caused 47 px of page overflow.
      Two dynamic-programming selects stuck out 57 and 113 px.
    - **The fix.** `.lesson-controls select` now has
      `max-width: calc(100vw - 4rem)`. At 390 px each of those selects is 262 px and
      lies inside the column
      ([pandas](images/after-pandas-controls-real32-390.png)).
    - **390 px:** 21 of 63 lessons overflow the page both before and after. This
      overflow comes from topic drawings, tables and equations, for example
      dynamic programming's 92 px, which was there before. The counts are identical:
      913 elements past the column, no lab control past its row or lab, and one topic
      select (geometry's `geo-select`, 29 px) past its box.
    - **768 px:** the after build is equal or better everywhere. One page overflowed
      before and none do now: dynamic programming goes from 13 px to 0. Elements past
      the column fall from 838 to 489. No lab control passes its row, lab or column.
    - **Default size:** the six lab lessons, geometry and sets were compared at the six
      default widths (`labControlsDefaultSize`). All boxes and all 450 screenshots are
      identical.
    - **Limit:** at 390 px with large text, a long option such as "Left: preserve
      orders" is truncated in the closed select. The open list shows it in full.
- **Injected `html{font-size:200%}`.** This common check does not reproduce the
  sidebar change, because media-query em ignores the html element's font size. The
  sidebar stays at 280 px and the column at 411 px, as before. It does confirm the
  code-link fix (page overflow 26→0 px).
- **Sliders.** 306 math-lesson sliders were checked at 390 px (default and 32 px) and at
  768 px with 32 px text, on the first reviewed build. No readout overran before or after.
  The sliders have not been re-scanned since the readout rule changed.
- **Unreviewed later edits.** After the independent re-review, three more edits went into
  the same source, all intended to keep large text inside the column:
  - `Headings.jsx` `H2`/`H3` and `.reader-article__section h2` in `learning-base.css`
    gained `overflow-wrap: break-word`.
  - `learning-base.css` lets an inline formula in a paragraph or list item wrap inside
    itself when it is wider than the column:
    `.reader-article :is(p, li) > .lesson-inline-math .katex .base`, with
    `width: auto; max-width: 100%; white-space: normal; overflow-wrap: anywhere`.
  - The `FlowSlider` readout rule changed as described above.

  [Source changes](source-changes.json) and the hashes in this record match the current
  files. These edits are covered by:
  - the default-size comparison of the 16 sample lessons (box changes only in the
    optimizer table);
  - the lab-control sweeps and lab default-size checks above;
  - CI.

  The independent reviewer has not yet looked at them.
- **Limits.** Labels and drawings authored in px inside topic labs still do not scale
  with text size. Many topic stylesheets keep px breakpoints. Those belong to their
  topics.

## Not changed

- Topic copies of the old loading wording in `RecommenderFlowPrograms.jsx`,
  `HybridMemoryFlowStudy.jsx` and `VisionTransformerFlowLabs.jsx`.
- Fixed px text that never contains lesson math or code:
  - the sidebar, header and hub UI;
  - reader metadata;
  - the `lesson-eyebrow` label;
  - the "Code & supporting files" heading;
  - code-block body text (12 px code itself);
  - the programming reference, whose code and text are both fixed and scale together;
  - topic visualizer widgets.
- `lessons.css`'s 480 px rule, which also resizes lab SVG text, and `site-shell.css`.
- Existing mid-word breaks in narrow optimizer-table cells were already present at
  390 px.

## Ledger

`python -B docs/teaching/reader-text-size/update-ledger-bindings.py` writes the plan
(`ledger-update-plan.json`). With `--apply` it refreshes only the changed bindings of
rows that were current before the change and appends this receipt to
`implementation.presentationReviews`. Stale, legacy and historical rows stay
byte-for-byte unchanged. Revisions, phase dates and user acceptance are not edited.
Apply it only after the independent UI review has passed.

## Outcome (22 October 2026)

The independent UI review passed on its final re-review with no reverts
([independent-ui-review.md](independent-ui-review.md)); `presentation-review.json`
records the pass. The ledger update was then applied: 70 rows refreshed, 75 left
unchanged.

The wider column at large text exposed two topic-owned overflows at 768 px with a
32 px default font. Gaussian Processes' key labels could not wrap (26 px overflow).
`gaussian-process.css` now lets them wrap; this is identical at the default size and
removes the overflow (the 42 px at 390 px is unchanged topic content). That row does
not bind the file, so no ledger binding changed. Perceptrons' `template-example-case`
grids (17 px) remain open for that topic.
