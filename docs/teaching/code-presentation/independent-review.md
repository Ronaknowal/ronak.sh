# Independent UI review: shared code presentation

28 November 2026. Reviewer: independent agent. I did not write the change and did not edit any source.

**Verdict: PASS.** No defect blocks the change. Two follow-ups are recorded below but are not required for this change.

Scope: the working-tree diff of `src/learn/components/content/lesson-code.css`, compared using the builds `dist-code-before` (served on port 4801) and `dist-code-after` (port 4802). I wrote my own measurement scripts and chose my own lesson sample. I did not reuse the author's `browser-checks.json`.

## What I checked

- **Environment.** Microsoft Edge driven by Playwright (`channel: 'msedge'`), headless, one browser at a time.
  - Default font: a fresh persistent profile.
  - Real large text: a persistent profile with `Default/Preferences` set to `{"webkit":{"webprefs":{"default_font_size":32}}}`. The html computed font-size was 32px on every page in that mode, and 16px in default mode.
- **Sample.** 14 lessons, 460 code blocks per configuration (209 of them output blocks):
  - Programming: Python basics, NumPy, decorators.
  - Algorithms: string matching, hashing, algorithm correctness, dynamic programming.
  - Math and statistics: randomized linear algebra, hypothesis testing.
  - ML: DBSCAN, GMM, naive Bayes.
  - Deep learning: message passing, learning-rate schedules.
- **Configurations.** Widths 1280×900, 768×1024 and 390×844, each at the default font and at a real 32 px font, for both builds. That is 168 page loads. Each page was scrolled twice to mount lazy content before measuring.
- **Measured on each page:**
  - computed code size, line-height and code-to-prose ratio;
  - which blocks scroll, their `tabIndex`, and blocks extending past the viewport;
  - page overflow;
  - ligature computed style on every reader `code`, `pre`, `kbd` and `samp`;
  - inline code font and size;
  - code toolbar height and overflow;
  - article text length and block count, before and after;
  - console errors.
- **Keyboard.** On each page I focused the first horizontally scrolling block, pressed ArrowRight three times, and recorded `scrollLeft` and `window.scrollX`.
- **Ligature probe.** I replaced the text of a Python basics block with `a == b != c >= d <= e -> f := g // h === i`. I screenshotted it with the inherited style, then again with ligatures forced on by an inline `!important` declaration, and compared the bytes.
- **Edge shadows.** I sampled the amber excess (mean R−B) in 6 px strips at the inner left and right edges of a scrolling dynamic-programming block. I took samples at scroll start, middle and end, plus a non-scrolling block, at 390 and 1280 with both fonts.
- **Looked at by eye.** I viewed screenshots of:
  - the Python basics first block and its output, before and after, at 1280 default, 390 at 32 px and 1280 at 32 px;
  - the hashing lab script disclosure;
  - prose paragraphs with bare inline code (Python basics, NumPy, DBSCAN);
  - a paragraph mixing the `Code` component and bare code;
  - scrolled blocks.

## Results

| | before | after |
|---|---|---|
| Block code size, default font (all widths) | 12px, ratio to prose 0.75 | 13px, 0.81 |
| Block code size, real 32 px (all widths) | 12px, ratio 0.375 | 26px, 0.81 |
| Line-height ratio | 1.75 | 1.70 on all 460 blocks |
| Scrolling blocks, 1280 / 768 / 390, default font | 66 / 305 / 343 | 94 / 323 / 350 |
| Scrolling blocks, 1280 / 768 / 390, 32 px | 66 / 96 / 344 | 338 / 350 / 419 |
| Scrolling blocks without tabindex | — | 0 |
| Blocks extending past the viewport | 0 | 0 |
| Keyboard scroll (ArrowRight moves `scrollLeft`, page `scrollX` stays 0) | — | passed on every page in all 6 configurations |
| Page overflow | — | identical before/after on all 84 page pairs |
| Text length and block count | — | identical before/after on all 84 page pairs |
| Reader code/pre/kbd/samp elements with ligatures enabled | 3214 | 0 |
| Bare `monospace` inline code | 1874 | 0 |
| Code toolbar height (median per page) | — | unchanged on all pages; no toolbar overflow |
| Console errors | 0 | 0 |

- **Page overflow at 390 with 32 px.** Seven lessons overflow, by 6–143 px: string matching, algorithm correctness, dynamic programming, randomized linear algebra, hypothesis testing, GMM and message passing. The overflow is the same in the before build, and no code block extends past the viewport, so code does not cause it.
- **Ligatures.**
  - Before: the inherited rendering is byte-identical to the forced-ligature rendering, so ligatures were drawn.
  - After: the two renderings differ. The inherited one shows `==`, `!=`, `>=`, `<=`, `->` and `===` as separate characters ([after](review-ligature-probe-after-inherited.png)). The forced one shows `≠`, `≥`, `→`-style glyphs ([forced](review-ligature-probe-after-forced.png), [before](review-ligature-probe-before-inherited.png)).
- **Edge shadows.** Amber excess (R−B) at each edge:

  | Scroll position | default 390 | default 1280 | 32 px 390 | 32 px 1280 |
  |---|---|---|---|---|
  | start, right edge only | 22.6 | 20.3 | 14.8 | 15.2 |
  | middle, both edges | ≈ 20 | ≈ 18 | ≈ 15 | 15.2 |
  | end, left edge only | 21.4 | 19.4 | 14.7 | 13.5 |

  Every other edge, every non-scrolling block, and every block in the before build reads about 0 ± 1. So the cue appears only on a side where more code is hidden, and the before build had none.

  To the eye it is a soft amber glow at the edge that does not compete with the text ([1280 scrolled to the middle](review-scroll-mid-default-1280-after.png)). At 390 with 32 px it is a 28 px glow, more prominent but still clearly a cue ([screenshot](review-python-basics-real32-390-after.png)). Headless Edge also draws a thin scrollbar.
- **Reading.** At 1280 with the default font, code went from 12 to 13 px. It sits comfortably beside 16 px prose, and the block and toolbar layout is unchanged ([before](review-python-basics-default-1280-before.png) / [after](review-python-basics-default-1280-after.png)). There is no "suddenly too large" effect.

  At 32 px, code at 26 px follows the reader's text size, where it was stuck at 12 px before. At 390 with 32 px a block shows about 20 characters per line and scrolls; I accept this, given readable size and preserved indentation.
- **Inline code.**
  - In prose, bare `<code>` changed from 16 px system monospace to 14.4 px JetBrains Mono ([before](review-inline-bare-dbscan-densi-default-1280-before.png) / [after](review-inline-bare-dbscan-densi-default-1280-after.png)). It stays legible and harmonises with block code.
  - The hashing script disclosure went from 13 px bare monospace (0.41 of its 32 px parent) to 28.8 px JetBrains Mono ([screenshot](review-hashing-disclosure-real32-1280-after.png)).
  - The `Code` component stays at 0.75rem: 12 px against 14.4 px bare code at default, 24 px against 28.8 px at 32 px. It is distinguished by its amber pill, so the size difference does not read as a clash.

## Defects

None that block the change. Two follow-ups:

1. **Bare inline code inside fixed-14 px tables shrinks slightly.** Examples: naive Bayes complexity table cells such as `O(n+nnz+KV)`, and 11 cells in message passing.
   - Size went from 14 px to 12.6 px at both default and 32 px.
   - The cause is `.neural-table-scroll table { font-size: 14px }` (`src/learn/components/lesson-labs/neural-lesson-elements.css:23`). It ignores the reader's text size; the change only applies 0.9em on top.
   - This is a table-presentation issue, not a code one. Fix it by moving that table to rem. Not required for this change.
2. **Scope of the inline rule.** The rule `:where(.reader-article code:not(pre code))` restyles all bare inline code in reader prose (about 1,800 elements in this sample), not only labs and disclosures. The author's README counts this (2,521 of 3,350 converted) and I judge the result an improvement. The ledger record should describe the change as covering all bare inline code in the reader.

The two `.string-arithmetic code` cells in string matching remain at 13 px in the after build because of topic CSS. The author's README already says their source has since changed to `.95em`, so this needs a rebuild, not a fix here.

## Housekeeping

Both preview servers (4801, 4802) were stopped. No builds, installs or worktrees were run, and the ledger was not touched. My raw measurements and scripts are disposable scratch outside the repository.
