# Independent UI review: reader text size and shared presentation

22 October 2026. I reviewed this as an independent UI reviewer and did not write the change. I checked
the 12 changed files, the default-size claim, real large text and the ledger plan,
using the before (`dist-shared-presentation-before`, port 5931) and after
(`dist-shared-presentation`, port 5930) builds in Edge.

**Verdict: not passed.** There is one material defect. The README also has two
minor accuracy problems. Everything else passes.

## What I checked

- **Source.** All 12 files match the reviewed after-hashes in `source-changes.json`.
  Both builds are newer than every changed file. The before build still contains the
  old loading sentence and has no `lesson-inline-math` or 45em rules. The after build
  has both.
- **Diff correctness.** Each em breakpoint equals the old px value at 16 px
  (45, 27.5, 43.75 and 37.5 em). `span.lesson-inline-math` has the same (0,1,x)
  specificity as the attribute selector it replaces, and no other `[style*=…13px]`
  or `12px` selectors remain in `src/`. `Code` and `Math` sizes equal the old values
  at the default size. The `FlowSlider` readout rule matches the local copies in eight
  topic stylesheets, and no topic rule overrides it. Code-link wrapping keeps the 40
  and 44 px targets and the focus outline. `RemoteCodeBlock` still uses `role="alert"`
  and Retry for errors. The static `role="status"` text is not announced on mount,
  which is correct. Nothing involves motion, and colours are unchanged.
- **Default size, 7 lessons × 6 widths (1280/1024/768/721/720/390).** The lessons
  were clustering-evaluation (remote code), convex-optimization (sliders and tables),
  second-order-methods (selector swap), neural-training-diagnostics (selector swap,
  48 inline formulas and remote code), advanced-optimizers (sliders) and
  gradient-descent-variants. Every lesson except gradient-descent-variants had
  identical element boxes and identical screenshots (7–11 viewport screenshots per
  page, including the first table, code block, slider and formula). One exception
  is the advanced-optimizers 1280 run, where only the header logo's animated dot
  differed (34–96 × 23–33 px). This is unrelated to the change and was identical at
  the other five widths. The sidebar collapses at exactly 720 px (280 px at 721, full
  width at 720). No page overflowed and there were no console errors.
- **Real large text.** I used a persistent Edge profile with
  `webkit.webprefs.default_font_size = 32`. Every page reported a computed html font
  size of 32 px. On anomaly-detection, convex-optimization, neural-training-diagnostics,
  gradient-descent-variants and second-order-methods, at 768 px:
  - the sidebar becomes a static 378 px panel and the column grows from 411 to 691 px;
  - "Skip to content" is the first tab stop;
  - 53 of 53 sidebar tab stops are visible when focused, because the topic list
    scrolls the focused item into view, and each shows the gold focus outline;
  - pages have no horizontal overflow, nothing leaves the column, no lesson table
    scrolls and no slider readout overruns.

  At 390 px the anomaly lesson's remote-code links previously overflowed by 106 px.
  They now fit with 0 px overflow, and the 768 px overflow (26 px) is also fixed. At
  1280 px the sidebar now collapses, as designed below 1440 px. The second-order
  lesson's 44 px overflow at 390 px is identical before and after. Its `so-object-label`
  drawings belong to that topic. The catalogue page's filters, previously squeezed
  into a 40 px column at 768/32 px, now stack.
- **Ledger plan.** The dry run reproduces `ledger-update-plan.json` byte for byte
  (sha256 `67742aff…`) and leaves `lesson-delivery-progress.json` untouched. I ran
  `--apply` against a copy of the ledger. Exactly 68 rows changed, and every change
  is confined to `content.files` and `implementation.reviewedFiles` entries for the
  changed files plus one `presentationReviews` record. Revisions, statuses, dates,
  acceptance and the top-level keys are unchanged, and the other 167 rows are
  identical. All 68 refreshed rows match the files on disk afterwards. The 74 rows
  left alone were already stale on unrelated bindings, such as `index.js`,
  `Prose.jsx` and `LIVE-EXPLORATION-FOUNDATIONS.md`, which matches the ledger rule.
  The object form of the record (`date/record/review/scope`) is already used in
  seven entries. The historical verifiers `verify-lesson-code-access`,
  `verify-lesson-endings` and `verify-lesson-navigation` already fail on the current
  tree for unrelated snapshot reasons. They are not part of CI.

## Defects

### 1. Material: inline code and math are now oversized inside px-sized Callouts at large text

`Code` (0.75rem) and inline `Math` (0.8125rem) now scale, but `Callout` body text is
still a fixed `fontSize: 14`
(`src/learn/components/content/Callout.jsx:14`). At a 32 px default, code inside a
callout is 24 px and math is 26 px, against 14 px callout text, a ratio of 1.7–1.9.
Before the change the sizes were 12 and 13 px in 14 px text. Lines inside these
callouts become uneven, with chips almost twice the height of the text around them.
I measured this in rademacher-complexity (2 formulas),
end-to-end-supervised-learning-error-analysis (1 formula) and
algebra-functions-exponentials-logarithms (5 code chips).
Screenshot: `scratchpad/.../shared-ui-review/large/algebra-functions-exponentials-logarithms-callout-after.png`.
A source scan finds 75 `Math` and `Code` uses inside `Callout` in 28 topics. None of
these lessons is in the browser evidence.

**Required fix:** set the Callout body to `fontSize: "0.875rem"`, which is 14 px at
the default size. Also consider changing its 9 px label to `"0.5625rem"`. Do not
switch `Code` or `Math` to em, because that would change default rendering in px
headings and labels. Then:

- add `Callout.jsx` to `source-changes.json` and `presentation-review.json`;
- re-run the default-size pixel check on at least one callout lesson, such as
  algebra-functions, and the 32 px check;
- regenerate the ledger plan with the dry run. `Callout.jsx` is bound in many rows,
  so the refresh set will change;
- record that other px containers (`Figure` caption 11 px, `MathBlock` caption 11 px,
  topic lab labels) remain px. I found no `Code` or `Math` inside them in the lessons
  I measured.

### 2. Minor: the README overstates element-box identity for the optimizer table

The README says "Every element box is identical except in the optimizer table". At
768 px, with default text, the table becomes 23 px taller (page height 123 424 →
123 448). Every box below it moves, about 1 195 elements, and the sidebar list
shifts by under a pixel. At the other widths only the column widths change and
height is preserved. The README also says "All 234 screenshots are pixel-identical",
but none of those screenshots showed the optimizer table at the default size,
because the change to it is visible.

**Fix:** reword both statements. Say the optimizer table is the one intended visual
change at the default size and that it adds 23 px at 768 px. Cite
`after-optimizer-table-default-1280.png` as the evidence for it.

### 3. Minor, optional: consistency in the optimizer table

`None` in the following sentence, the AdaGrad state key `sum` ("cumulative sum") and
the `step` key remain plain text, while the other state keys are now code. Wrap them
in `<Code>` if they are meant as identifiers. Narrow-column breaks such as
`torch.op|tim.` at 768 px already happened before this change and are no worse.

## Not required

The `lessons.css` 480 px rule, the sidebar and header px text and topic px
breakpoints stay as the README documents. The topic copies of the old loading
wording stay too.

## Re-review, 22 October 2026 (later)

The author revised the change set to 16 files. Callout body and label, Figure and
MathBlock captions, H2/H3, `.reader-article__section h2`, `.reader-prerequisites` and
five more `lessons.css` rules now use rem. The README is reworded, and `None`, `sum` and
`step` are now code. Every file matches its after-hash in `source-changes.json`. The
after build (`dist-shared-presentation`, port 5930) is newer than every source file.
The before build is unchanged.

**Verdict: still not passed.** The original defects are closed, but the new
`lessons.css` conversion introduces one material regression.

### Original findings

1. **Callout defect: closed.** With a real 32 px default (html font size 32 px), I
   measured every inline math span and inline code element against its parent's font
   size. In all six published lessons that put `Math` or `Code` inside a `Callout`, the
   largest ratio is 1.00. I checked algebra-functions, rademacher-complexity and
   end-to-end-error-analysis, plus three the author did not list:
   time-series-validation, pac-learning-vc-dimension and ml-problem-formulation.
   Inside callouts the ratio is now 0.86–0.93, where it was 1.7–1.9. In the algebra
   callout the chips now sit level with 28 px text.
2. **README accuracy: closed.** It names the optimizer table as the one intended
   change and gives the height change (0 / +69 / −23 px). My measurements agree:
   0 at 1280, +70 at 768, +23 at 721 and −24 at 390.
3. **Optimizer-table consistency: closed.** `None`, `sum` and `step` are now `<Code>`.

### Default size (16 px), before vs after, 8 lessons × 6 widths

The lessons were model-merging, algebra-functions (callouts with code and figure
captions), rademacher-complexity (callouts and MathBlock captions),
vectors-matrices-tensor-operations (MathBlock captions), random-matrix-theory
(Figure), dynamic-programming (`lesson-controls`, H3) and pandas-data-wrangling (lab
controls, tables). The last was gradient-descent-variants. I added screenshots aimed
at the first H2, H3, figcaption, display equation, `.lesson-controls`, `.lesson-note`,
`.lesson-sources`, `.lesson-legend` and lab H3.

- All boxes and all 8–16 screenshots per page are identical for the first seven
  lessons. That includes every heading screenshot.
- In gradient-descent-variants, a block-level comparison of 444 blocks outside the
  table shows that no block changes size. The first block that moves sits directly
  below the optimizer table, so the table is the only change.

### Ledger dry run

- **Dry run.** It writes `refreshed 70, leftUnchanged 75`, reproduces the committed
  plan byte for byte (sha256 `e13cdcfd…`) and leaves the ledger untouched. The script
  logic is unchanged; only the scope string is new.
- **Scratch apply.**
  - It changes exactly the 70 planned rows.
  - Each changed binding goes from the recorded before-hash to the after-hash, and
    each refreshed row gains exactly one `presentationReviews` entry.
  - No other field and no top-level key changes, and all 165 other rows are identical.
  - Every refreshed row matches the files on disk afterwards.
- **What changed from the first plan.** Two rows are added through `Headings.jsx`:
  inference-cost-economics and p-tuning. One row, t-sne-umap, is correctly left
  alone (content stale, implementation not complete). None of the first plan's rows
  dropped out.

### Remaining defect

**Material: lab selects overflow the column at large text, narrow widths.**
`.lesson-controls label` is now `font-size: 0.875rem`
(`src/learn/components/lesson-labs/lessons.css:16`). Its `select` uses `font: inherit`
and keeps the flex/grid default `min-width: auto`, so at 28 px the select's intrinsic
width exceeds the column. With a 32 px default at 390 px:

- **pandas-data-wrangling:** page overflow is 0 px before and 47 px after. The "Join
  type" select is 404 px wide and is clipped 67 px past the article edge
  (`scratchpad/.../shared-ui-review/large/controls-pandas-data--after.png`).
- **dynamic-programming:** two selects stick out by 57 and 113 px, where none did
  before. The page's 92 px overflow existed before this change.

At 768 and 1280 px these lessons do not overflow. The README's "No page overflows"
claim does not hold at 390 px.

**Required fix:** in `lessons.css`, add `min-width: 0` to `.lesson-controls label`
and add `min-width: 0; max-width: 100%` to `.lesson-controls select`. This is the
rule `complexity-recursion-labs.css` already applies locally. I injected exactly
this CSS in the browser:

- pandas: the select becomes 324 px, its 16 px width, and overflow falls back to 0 px;
- dynamic-programming: all four selects fit, and only the 92 px overflow that
  existed before remains;
- at 16 px the controls already fit, so default layout should be unaffected.

Then:

- confirm default-size identity on a `lesson-controls` lesson such as pandas or
  dynamic-programming;
- update `lessons.css` in `source-changes.json` and `presentation-review.json`;
- re-run the dry run. The refresh set should not change, but the after-hash will;
- correct the README's overflow statement, or extend the large-text overflow sweep to
  390 px for lab lessons.

### Not changed and acceptable

At 390 px with 32 px text, the lab tables in pandas and dynamic-programming scroll
inside their focusable `.lesson-table-wrap`, where they did not before. That
container is designed to scroll, so it is not a defect. I set no pass flags in any
other file.

## Final re-review, 22 October 2026 (evening)

**Scope.** This pass covers the final 16-file change set, including the three edits
the README lists as "Unreviewed later edits".

**Builds and source.**
- All 16 files match their after-hashes in `source-changes.json`.
- The after build (`dist-shared-presentation`, port 5930) is newer than every source
  file.
- I served the before build on 5931 and have stopped it.

**Text size.** Real large text uses the persistent Edge profile with
`default_font_size = 32`, and every page reports a computed html font size of 32 px.

**Verdict: PASS. All three later edits stay, with no reverts.** The minor notes below
do not block the ledger update.

### 1. Lab select limit, `max-width: calc(100vw - 4rem)`: keep

**Default size.** The selects in pandas, dynamic-programming and Linux have the same
width at 16 px before and after: 324 px at 390 and 245 px at 768. All element boxes and
screenshots match at all six widths for pandas, dynamic-programming and Linux (from my
re-review and this pass).

**Real 32 px.**
- **390 px:** the pandas select is 262 px, 62 px inside its row. Page overflow is 0 px
  (it was 47 px before the fix). The dynamic-programming selects fit, and only that
  page's 92 px topic overflow, which existed before this change, remains.
- **768 px:** the pandas select is 449 px wide, 194 px inside the row.

**Truncation.** At 390 px with large text, the closed select reads "Left: preserve or…",
cut by the arrow. The option is readable when the list is opened, the control keeps
its 44 px height and focus outline, and nothing overflows. I accept this.

The limit leaves about 60 px of the row unused at 390 px. The rule I suggested,
`min-width: 0; max-width: 100%`, would use the whole row and show more of the label.
That is an optional refinement, not a defect. The vw limit is correct and safe at the
default size, and that safety is the property the author optimised for.

### 2a. Heading `overflow-wrap: break-word`: keep

The default-size comparisons cover 13 lessons in this and the previous pass. They
include aimed screenshots of the first H2, H3 and lab H3, plus every viewport sample,
and none of them changed. `break-word` acts only on a word wider than the line. With
32 px text at 390 px, long heading words now wrap inside the column. The
feature-scaling H3 ("7. Which part of target encoding changed? — deeper") wraps
cleanly.

### 2b. Inline-formula wrapping inside `.katex .base`: keep

**Default size.** calibration-conformal-prediction, non-negative-matrix-factorization,
rademacher-complexity, residual-connections and the earlier math samples have identical
boxes and screenshots at all six widths.

**Real 32 px scan.** I scanned all 22 published lessons that use inline `Math`, about
3,000 inline formulas, at 390 and 768 px. The rule activates only for formulas wider
than the column, and only at 390 px. Seven formulas wrapped, in calibration (3), NMF,
HMM, neural-ODE and positional-encodings.

**Where the breaks fall.** Every break is at a point KaTeX already allows: after a
comma inside a vector or tuple, or after a relation (`=`, `≈`).

- No subscript or superscript separated from its nucleus. My check compared each
  `.msupsub` with its nucleus and found 0.
- No fraction or root split. Those are atomic inline-blocks in KaTeX.
- No operand was stranded from an operator in the middle of a term.

**Examples.** `[0.333333333, / 0.333333333, 1]`,
`P(Walk, Shop, Walk, / Clean) =`, `q′ ≈ / [−0.721434, 0.607892, / 0.263870, 1.208459]`.

**What it fixes.** Wrapped formulas never pass the column, and there is no new page
overflow. Before the change, the same lessons had page overflows such as rademacher's
88 px at 768 px.

**Cosmetic.** A wrapped formula fills the line, so the punctuation or words after it
start a new line (". Averaging block"). This is better than sideways scrolling and is
not a defect.

Inline formulas in table cells (perceptrons, bias-variance, HMM) are not affected,
because the selector is limited to `p` and `li` children. They stay inside their
scrollable `.lesson-table-wrap`.

### 2c. FlowSlider readout without `flex: 0 0 auto; white-space: nowrap`: keep

I scanned 409 slider readouts across ring-attention, rwkv, positional-encodings,
hybrid-ssm, gmm, hopfield, neural-ode, spectral-norm, ODE linear systems and
state-space-models. I checked 390 and 768 px, each at the default size and at real
32 px.

- **Result after the change:** no readout is pushed past its row or the column. No
  readout breaks between two non-space characters (all line breaks were checked,
  including dashes and slashes). No readout wraps at all.
- **Before the change:** state-space-models at 32 px had 14 mid-value breaks at
  390 px and 5 at 768 px.
- **Default size:** the state-space-models and ODE boxes and screenshots are identical
  before and after.

### Ledger dry run

- **Dry run.** The script logic is unchanged since the last pass. It writes
  `refreshed 70, leftUnchanged 75` and reproduces the committed plan byte for byte.
  `lesson-delivery-progress.json` is untouched, and all 16 after-hashes match disk.
- **Scratch-copy `--apply`.**
  - Exactly the 70 planned rows change.
  - Each changed binding goes from the recorded before-hash to the after-hash, and
    each refreshed row gains exactly one `presentationReviews` entry.
  - No revision, status, date, acceptance or top-level field changes, and the other
    165 rows are identical.
  - Every refreshed row matches the files on disk afterwards.
- **Refresh set.** It is identical to the previous plan.

### Minor notes (non-blocking, topic-owned)

- **New overflow at 768 px.** With 32 px text, the collapsed sidebar widens the column
  from 411 to 691 px. Two ML lessons outside the README's 63-lesson sweep then show
  new topic-layout overflow:
  - gaussian-processes: 26 px. `.gp-key span { white-space: nowrap }` sits in the
    second `.gp-panels` column, which now appears at a 691 px column.
  - perceptrons: 17 px, in the `template-example-case` grids.

  Both are topic stylesheets and belong to those topics' follow-up. The shared change
  is correct. The README's overflow statements are scoped to the swept lessons and
  remain accurate.
- **Unchanged overflow at 390 px.** These lessons overflow by the same amount before
  and after: CRF (700 px from an unbreakable sentence ID; 627 → 347 px at 768),
  automl, feature-selection, cross-validation, time-series, GMM, HMM and second-order.
  All are topic content.
