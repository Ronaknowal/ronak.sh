# Shared code presentation

27–28 November 2026. This is a presentation follow-up to the shared lesson code styles. It is not
a lesson rewrite or a scientific re-review. No code text, programme output, prose or numerical
evidence changed, and no topic file was edited.

Two problems prompted it:

- `.reader-article .lesson-code pre` set `font-size: 12px`. Code blocks ignored the reader's
  text size: with a real 32 px default font, prose was 32 px and code stayed 12 px.
- JetBrains Mono's ligatures joined `==`, `!=`, `>=`, `<=` and `->` into single glyphs, so a
  beginner could not see the characters to type.

A closure reviewer found a related case, added during the work. A bare inline `<code>` in lab
notes, investigations and disclosures had no reader rule. It rendered in the browser's bare
`monospace` at a fixed 13 px. The hashing lab's script disclosure was the example.

## What changed

One file, `src/learn/components/content/lesson-code.css`. [Source changes](source-changes.json)
has the hashes and the exact diff.

- **Code block size.** `.reader-article .lesson-code pre` is `0.8125rem` (13 px at 16 px, 26 px
  at 32 px), with line-height 1.7 (was 1.75). Reader prose is `clamp(1rem, 1.25vw, 1.08rem)`,
  so code is about 0.8 of the prose at every text size. This covers every renderer built on
  `CodeBlock`: `CodeBlock` itself, `PythonExample`, `RunnableExample`, `RemoteCodeBlock` and
  their output blocks (`language="output"`). All of them use the same `pre`.
- **Long lines.** They still scroll inside the block and never wrap. Wrapping would change how
  Python indentation reads. The `pre` sets `white-space: pre; overflow-wrap: normal;
  word-break: normal`, so nothing breaks mid-token. Before, it inherited
  `overflow-wrap: anywhere` from `topic-content.css`, which had no effect under `pre`.
- **Scroll affordance.**
  - A thin amber scrollbar (`scrollbar-width: thin; scrollbar-color`).
  - Edge shadows: Lea Verou's pattern, with local cover gradients over scroll-attached amber
    radial shadows. A shadow appears only on a side where more code lies beyond the visible
    edge, and only while the block can scroll.
  - `overscroll-behavior-inline: contain`.
  - The `pre` already had `tabIndex={0}` and an aria-label ending "scroll horizontally when
    needed" (`Code.jsx`), so a scrolling block is keyboard-focusable. No markup change was
    needed.
- **Ligatures off.** `.reader-article :is(code, pre, kbd, samp)` and
  `.lesson-code-downloads__filename` set `font-variant-ligatures: none` and
  `font-feature-settings: "liga" 0, "calt" 0`. Both use `!important` because some lesson styles
  reset fonts with the `font` shorthand.
- **Bare inline code.** `:where(.reader-article code:not(pre code))` sets
  `font-family: 'JetBrains Mono', 'Fira Code', monospace; font-size: .9em`.
  - The rule has zero specificity. The inline `Code` component (inline style, 0.75rem) and every
    lesson rule that sizes code still win.
  - It fills only the gap where the browser default applied, including lab notes, `.nt-lab`,
    investigations, `details` disclosures and tables.

### Other code renderings checked, not changed

- **Topic CSS that sizes `.lesson-code pre`.** About 20 lessons do this, for example
  `ensemble-flow-programs.css` (.75rem), `second-order-reading-flow.css` (.9375rem !important)
  and `random-matrix-flow.css` (.75rem). These are topic-owned. They already use rem and still
  win over the shared rule.
- **`python-trace.css` (`.python-trace__code`).** Fixed 14 px with `pre-wrap` and
  `overflow-wrap: anywhere`. It is an interactive tracer used by PythonTrace, BroadcastLab and
  GitIndexLab, not a code or output block. It now gets ligatures off but keeps its size and
  wrapping. Owners may want it in rem.
- **`MultiLabelReadingFlowPrograms.jsx`.** It renders its own `.lesson-code` markup, so it
  inherits the new block styles. It is topic-owned and was not edited.
- **`learning-base.css` `.programming-reference__functions code`.** Fixed 11 px. This is the
  programming reference outside lesson bodies, not a reader code block, so it is out of scope.

## Evidence

[Browser checks](browser-checks.json) has the per-page data. It uses Edge (Playwright, channel
`msedge`) with reduced motion.

- **Builds.** "Before" is `dist-code-before`, built from the unchanged source (port 4801).
  "After" is `dist-code-after`, built from the final source (port 4802).
- **Sample.** 24 lessons at 1280, 768 and 390 px, with the default font and with a real 32 px
  default font (persistent Edge profile, `default_font_size: 32`; html computed 32 px on every
  page). 866 code blocks per configuration.
  - Programming: Python basics, iterators, OOP, pandas, NumPy, testing.
  - Algorithms: dynamic programming, binary search, string matching, shortest paths, hashing.
  - Math: eigenvalues, convex optimization, matrix calculus, tensor algebra.
  - ML: k-means, PCA, SVM, survival analysis, calibration, ensemble stacking.
  - Deep learning: message passing, learning-rate schedules, second-order methods.

| | before | after |
|---|---|---|
| Code size, default font | 12 px (843 blocks) | 13 px (806); topic overrides unchanged |
| Code size, real 32 px font | 12 px (806 blocks) | 26 px (806); topic overrides unchanged |
| Code to prose, median per page (32 px) | 0.375–0.938 | 0.75–0.938 |
| Blocks scrolling inside, 390 at 32 px | 663 | 804 |
| Blocks scrolling inside, 1280 at 32 px | 159 | 650 |
| Scrolling blocks without tabindex | 0 | 0 |
| Blocks extending past the viewport | 0 | 0 |
| Page overflow | identical on every page and width | identical |
| Reader `pre`/`code` with ligatures | 4929 of 5089 | 0 of 5089 |
| Bare-`monospace` inline code | 2521 of 3350 | 0 |
| Inline code in labs/details at fixed 13 px | 7 of 349 | 2 (see below) |

- **Scrolling stays inside the block.** In every configuration, scrolling the first long block
  moves `scrollLeft` while `window.scrollX` stays 0.
- **Page overflow.** Shortest paths overflows at 768 and 390; with 32 px several more lessons
  overflow at 390. In every case the overflow is identical before and after, and it comes from
  content outside code blocks.
- **Conservation.** Rendered article text length and code-block count are identical before and
  after on all 144 page pairs.
- **Ligature glyph probe.** The string `== != >= <= -> := //` was inserted in a Python basics
  block and rendered as inherited, then forced to `ligatures: normal`.
  - Before, the two renderings are pixel-identical, so the block drew ligatures.
  - After, they differ: [inherited, after](images/after-ligature-probe-default-1280.png)
    shows two `=` glyphs, `!=`, `>=` and `->`;
    [forced ligatures](images/forced-ligatures-probe-default-1280.png) shows `≠`, `≥` and `→`
    style glyphs.
  - Text widths are equal either way, because JetBrains Mono ligatures keep the monospace
    advance. Width therefore cannot show whether ligatures are on.
- **Screenshots.**
  [Python basics at 390, 32 px, before](images/before-python-basics-real32-390.png) /
  [after](images/after-python-basics-real32-390.png). The after image shows the right-edge
  shadow on a block that scrolls.
  [1280 default, before](images/before-python-basics-default-1280.png) /
  [after](images/after-python-basics-default-1280.png).
- **Inline code.** Hashing at 32 px: 4 disclosure `<code>` elements went from 13 px bare
  `monospace` (0.41 of their 32 px parent) to 28.8 px JetBrains Mono (0.9).
  - The 2 elements still at 13 px are string matching's `.string-arithmetic code`. The topic
    CSS in the after build set 13 px there. That topic's source has since changed to `.95em`
    (another agent's edit), so it follows the reader once rebuilt.
- **Console.** One `ERR_NO_BUFFER_SPACE` resource fetch error (message passing, 32 px, 1280,
  after). It is a transient socket error from the local preview server during the long run.
  There were no other console errors.
- **CI.** See [presentation review](presentation-review.json) `checks.ci`.

## Limits for the reviewer

- At 390 px with a 32 px default font, a code block shows about 20 characters per line, so most
  blocks scroll. This is the intended trade (readable size, indentation preserved).
- Inline code from the `Code` component stays at 0.75rem. Bare inline code is 0.9em of its
  context. The two differ slightly where both appear in the same lab.
- Headless Edge draws classic scrollbars; overlay-scrollbar platforms rely on the edge shadows.

## Ledger

`python -B docs/teaching/code-presentation/update-ledger-bindings.py` writes the plan
([ledger-update-plan.json](ledger-update-plan.json)). `--apply` applies it.

- The script is adapted from [the table presentation script](../table-presentation/update-ledger-bindings.py).
- It accepts working-tree and LF-normalised bindings. `lesson-code.css` is LF, so both forms
  are equal.
- `--apply` re-derives every row from the live ledger. It refuses if `lesson-code.css` no longer
  has its reviewed after-hash. It also refuses unless [presentation-review.json](presentation-review.json)
  records `passed: true`; it is `null` now.
- The dry run found **69** rows that bind `lesson-code.css`. It refreshes **42** (45 bindings,
  all in working-tree form) and leaves **27** unchanged: 27 have a stale implementation
  checkpoint, 4 of which also have a stale content checkpoint.
- Revisions, phase dates and user acceptance are not edited. The ledger has not been applied;
  the independent UI review comes first.
