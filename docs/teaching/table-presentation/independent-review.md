# Independent UI review: shared LessonTable stacking

27 November 2026. I reviewed this change independently and did not write it. I edited no source.

**Current verdict: PASS** (re-review, 27 November 2026, below). The first review failed on
defect D1, which has since been fixed.

**First review verdict: FAIL.** One defect, in the narrowest layout. The rest of the change
worked and should be kept.

## What was reviewed

- Source: `src/learn/components/lesson-labs/LessonElements.jsx` (sha256 `8ce79ddb…1555`) and
  `lessons.css` (sha256 `ef4f28ed…634a`). Both match `presentation-review.json`.
- Builds: `dist-shared-table` (after, served on 4797) and `dist-shared-table-before` (served on
  4798) with `vite preview`. Both servers were stopped afterwards.
- Browser: Edge through Playwright (channel `msedge`), headless, reduced motion, one browser at a
  time.
- Viewports: 1280×900, 768×1024 and 390×844. Each was run at the default 16 px font and with a
  real 32 px default font. The 32 px font came from a persistent Edge profile whose
  `Default/Preferences` sets `{"webkit":{"webprefs":{"default_font_size":32}}}`, not from injected
  CSS. html computed `32px` on every page.
- Lessons (17 pages, 108 LessonTables per configuration):
  - **Data structures and programming:** arrays-strings-hash-maps, pandas-data-wrangling-joins-grouping.
  - **ML and probabilistic models:** gaussian-processes-gp, k-nearest-neighbors-knn,
    bayesian-networks-causal-graphical-models, evaluation-metrics-…, feature-selection-…,
    hidden-markov-models-hmm.
  - **Math:** vectors-matrices-tensor-operations, real-analysis-sequences-modes-of-convergence,
    tensor-algebra-einsum-notation, numerical-pdes-grids-finite-elements-stability,
    sets-logic-relations-proof-techniques.
  - **Deep learning and frameworks:** transfer-learning-fine-tuning-strategies,
    tensor-shapes-autograd-graphs-device-boundaries, pytorch.
  - **tokenization:** renders no LessonTable, so it is a no-change control.
- What each table was measured for:
  - its stacking state, and any sideways scroll in its wrapper;
  - cells outside the wrapper, and page overflow;
  - words split across lines, using Range rects per token, where a hyphen, dash or slash counts
    as a legitimate break;
  - label words wider than the label column;
  - value text overlapping the floated label;
  - console errors;
  - a Playwright `ariaSnapshot()` of every wrapper.
- I also took clean element screenshots, with the sticky header hidden for capture, and looked at
  them.

Scripts and raw results are in the session scratchpad (`table-review/check.cjs`, `analyze.cjs`,
`shot.cjs`, `bisect*.cjs`, `out/*/results.json`).

## Findings

| Check | Result |
|---|---|
| 1280, default font, ordinary pages | **Unchanged.** Every LessonTable box (width, height, y) and page height are identical before and after on 15 of 17 pages. Pandas differs because it was rewritten between the builds: 11 tables before, 6 after, and different text length. GP differs because of the history tables below. No table stacks except those 4. |
| 1280, GP "Historical forecast details" (4 tables, 345 px panels) | These tables stack, and each grows from 1719 to 4530 px. Before, they showed 3 of 6 columns, scrolled sideways, and broke dates as `1996-`/`01`. After, each month is a clean record, and the two side-by-side panels line up month by month. This is acceptable and better than before. The page is 5.6k px taller, and the topic may later prefer a disclosure ([image](independent-review-gp-history-1280-before-after.png)). |
| Sideways scroll, LessonTables (after / before) | 0/9 at 1280, 0/19 at 768, 0/26 at 390. With a real 32 px font: 0/17 at 1280, 0/22 at 768, 0/87 at 390. The 5 at 1280 default are k-NN and numerical-PDEs. They are topic `nowrap`, unchanged, and the README already notes them. |
| Words split mid-word | The change fixes most of these. Before, 11–18 tables had split words such as `Measurements`, `unsqueeze` and `(B,T,D)`; after, almost none do. The remainder are: (a) `pytorch#0` "Measurements" at 1280 default, identical before (topic CSS, not stacked); (b) `[[6,10],` / `[3,5]]` and `b=` / `(3,1)` in vectors-matrices, which are browser line-break opportunities at `,` and `=` and not splits inside a number; (c) at 390/32 px, long pandas code tokens (`value_counts(dropna=False)`, `to_numeric(errors='coerce')`) that are wider than the 350 px column and break only because they cannot fit, as review.md allows. No number is split. |
| Label column (side-by-side mode) | Labels sit in a grey left column and values in a right column. The row header is bold, and a rule separates records. There is no overlap. The only label words wider than the column are `cross-covariance` and `new-observation` (GP), which break at their hyphen. Each record reads as one record ([image](independent-review-gp-reading-real32-768-after.png)). |
| Compact tables that stay tables | They fit. For example, the arrays bit-mask table is a table at 390 and 768 default and at 768/32 px, with no scroll. |
| Page overflow | No page gains overflow from LessonTable. Where a page overflows at 390/32 px (pandas 437, GP 432, Bayes nets 450, HMM 394, feature selection 530), hiding every LessonTable wrapper, or every `thead`, leaves `scrollWidth` unchanged. |
| Screen reader | For every one of the 108 tables, the after build's aria snapshot at 390 (stacked) is identical to the same build's snapshot at 1280 (table). The tree has a `table` with a caption, `columnheader`s, and `rowheader`/`cell` rows. Cell names carry no label text, so the label is not read twice. Before against after is identical too, except pandas, whose content changed. The region and `tabindex` are kept. |
| Console | 0 errors in all 12 runs. |

### Coordinator's pandas report (390 px, real 32 px font)

I reproduced the overflow on 4797 and on the closure build at 4799 (read only): `scrollWidth`
437 against a 390 viewport. **LessonTable does not cause it.**

- Hiding all six `thead`s, or all six table wrappers, leaves `scrollWidth` at 437.
- A DOM bisection points to the practice paragraph in `section.lesson-ending--practice > div.lesson-check > p`,
  "Try it first. A long table records units sold…". It contains the unbreakable code-like run
  `pivot_table(index='shop',`, which at 32 px is wider than the 328 px paragraph.
- The header cells do report `right` up to 691 px in `getBoundingClientRect`. But they sit inside
  the 1 px `thead` with `overflow: hidden`, which clips them and keeps them out of scrollable
  overflow. A rect-based scan therefore misattributes the overflow to them.

The fix belongs to the pandas topic: put that call in `<code>` and let it wrap, or rephrase it.
The before build did not overflow only because the topic's earlier text lacked that paragraph.

## Defect (blocking)

**D1. In the label-above layout, labels differ from values by colour alone, so tables with short
or numeric labels stop reading as records.**

- **Where:**
  - **CSS:** the `lessons.css` rule `@container (max-width: 18rem)`, which applies the
    label-above layout.
  - **Width:** containers narrower than 18rem, which in practice means every stacked LessonTable
    at 390 px with a 32 px default font (108/108 sampled), and any panel narrower than 288 px at
    16 px.
  - **Styling:** the label is `#a3a3a3` at the same size and weight as the value (body `#c9c9c9`).
    Each label/value pair has only `0.2em` of padding above and below, so the gap inside a pair
    and the gap between pairs are almost equal.
- **Worst case:** the arrays table "The six positions in the mask 100101" (`data-stack="compact"`,
  7 columns).
  - At 390/32 px it becomes a single column, `Position i / Weight 2ⁱ / 5 / 32 / 4 / 16 / 3 / 8 / 2 / 4 / 1 / 2 / 0 / 1`,
    where only a slightly lighter grey marks which numbers are positions and which are weights.
  - The reader cannot tell whether 32 belongs to 5 or to 4.
  - Before, it scrolled sideways but kept its columns.
  - Images: [after](independent-review-arrays-mask-real32-390-after.png),
    [before](independent-review-arrays-mask-real32-390-before.png).
- **Text tables:** text tables in this mode stay usable because the row header is bold
  ([pandas](independent-review-pandas-real32-390-after.png)). Their non-header pairs
  (`Conclusion` / `No solution`) still rely on colour only, against review.md: "Do not
  communicate a distinction by color alone".

**Required fix (shared CSS only, no topic edit):**

1. **Add a cue other than colour.** In the `max-width: 18rem` rule, give the label one, for
   example a smaller size (`font-size: 0.8em`) with letter-spacing or small caps, or a trailing
   separator (`content: attr(data-label) ":" / ""`, keeping the empty alternative text).
2. **Group each pair.** Make the space between pairs clearly larger than the space between a
   label and its value, for example `padding: 0.45em 0` on the cell with `margin-bottom: 0.1em`
   on the label.
3. **Short labels.** Optionally, keep the label inline before its value when labels are short.
   That would read as `5: 32`, for example, through an inline label with a separator, instead of a
   block.

Then re-check the following, all with a real 32 px font: the arrays bit-mask table and one text
table at 390 px; that the aria snapshot is unchanged and the label is still not in any cell name;
and that the 768 and 1280 results are unchanged.

## Non-blocking notes (topic-owned or informational)

- GP history tables are 4.5k px each at 1280 default and 15.7k px at 1280 with 32 px. They read
  well, but the topic could put them in a disclosure.
- vectors-matrices `b=(3,1)` breaks after `=` in a narrow cell. A no-break span in the topic
  would keep it whole.
- The pandas practice paragraph overflows at 390/32 px (see above).
- k-NN and numerical-PDEs still scroll at 1280 because of topic `nowrap`, as the README already
  notes.

## Re-review, 27 November 2026: PASS

**Scope.** Only `lessons.css` changed (sha256 `0e90a2b0…36d1`). `LessonElements.jsx` is
unchanged (`8ce79ddb…1555`). The rebuilt `dist-shared-table/assets/lessons-8SUHDhwT.css` contains
the new `@container (max-width: 18rem)` rule:

- the label is `0.8em` with `letter-spacing: 0.04em` and reads
  `content: attr(data-label) ":" / ""`;
- the cell has `0.45em` block padding;
- the label has a `0.1em` bottom margin.

I served the rebuilt after build on 4797 and the unchanged before build on 4798, and stopped both
afterwards. I re-ran all six after configurations (1280, 768 and 390, each at the default font and
with a real 32 px profile; html was 32px). Each was compared with my first after run and with the
before build.

**D1 is resolved.**

- **The arrays bit-mask table at 390/32 px** now reads `Position i:` / **Weight 2ⁱ**, then
  `5:` / 32, `4:` / 16, and so on ([image](independent-rereview-arrays-mask-real32-390.png)).
  - The label is clearly smaller, letter-spaced and colon-terminated, so it no longer depends on
    colour.
  - Each label sits tight above its value, with a visibly larger gap before the next pair. The
    reader can tell which number is the position and which is the weight.
- **Text tables are clearer too.** I checked arrays "Start with the question", vectors-matrices
  "Is a requested output reachable", and the metric table 9 ([image](independent-rereview-arrays-question-real32-390.png)).
  The bold row header still opens each record, and the rule still separates records.
- **The `?:` ending** ("What locates the answer?:") is cosmetic. The label is still unambiguous and
  readable, and screen readers never hear it. It does not block the change. An optional later
  refinement would drop the colon for labels that already end in punctuation, which needs a
  `data-label` variant in the JSX.

**Accessibility.** At 390/32 px, every stacked table's aria snapshot is identical to the same
build's table snapshot at 1280, for all 108 tables. No cell or row-header name contains label or
colon text. Snapshots are also identical to my first after run in all six configurations.

**Nothing else changed.**

- **Default font at 1280, 768 and 390:** every LessonTable box has the same width and height as in
  the first after run.
- **Moved tables:** the only y-offset and page-height changes are in arrays and pandas. In both,
  the article text length changed (63057→64639 and 49855→49627), so these are concurrent topic
  edits picked up by the rebuild, not this CSS.
- **Width:** 1280 is still identical to the before build apart from the GP history tables already
  accepted.
- **32 px at 768 and 1280:** the only changes are the GP history panels (305–333 px, below 18rem
  at 32 px). They now use the new label-above layout and grow by about 1%. That is expected and
  reads well.
- **Sideways scroll and overflow:** no LessonTable scrolls sideways at 768 or 390 in either font.
  Split words, page overflow (the same 5 non-table pages at 390/32 px) and label checks match the
  first review.
- **Console:** 0 errors.

The non-blocking topic notes in the first review still stand.
