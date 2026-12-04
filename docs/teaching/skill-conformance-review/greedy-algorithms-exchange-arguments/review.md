# Greedy Algorithms & Exchange Arguments — skill-conformance review

Reviewed: 2026-11-27, source as of commit 3f426dcd plus working tree. The lesson files have no working-tree changes:
- `greedy-algorithms-exchange-arguments.jsx`;
- `GreedyExchangeLabs.jsx`, `greedy-exchange-labs.css`;
- `greedy-exchange-models.js`, `greedy-exchange-examples.js` and the practice dataset.

Reviewer: independent.
Verdict: material improvements

The proofs are careful and complete:
- feasible versus optimal, and maximal versus maximum;
- the "some optimum is consistent with the choice" framing plus the residual subproblem;
- the earliest-finish exchange, including why G cannot duplicate a later request;
- stays-ahead with a precisely defined "ahead";
- the room lower bound from an overlap witness;
- adjacent deadline swaps that bound the pair's maximum rather than improving each job;
- the equal-weight exchange for fractional knapsack and why 0/1 breaks it;
- the Huffman sibling exchange plus the contraction cost a + b;
- the reachable-prefix dominance invariant;
- the matroid augmentation counterexample.

All 9 programmes reproduce their output, and all stated numbers recompute.

The pictures are mostly real drawings: timelines, schedule strips, a capacity track, a tree and a reach band.

The weaknesses:
- **Page overflow.** Topic-owned tables and one select overflow the page by 210 px at 390 px.
- **Huffman.** The core merge process is shown only as its final tree, without edge bit labels.
- **Fixed-pixel drawings.** The SVGs are drawn at fixed pixel widths, so at 1280 px they render at 12–14 px beside 23 px prose, and at 390 px they scroll.
- **Card chrome.** The labs carry eyebrow banners, `h3` titles and many controls.
- **Colour.** Green is the "kept/certified" colour throughout.

**No section visual vocabulary.** No visual vocabulary exists for Algorithms. Drawings were judged against `references/visuals-and-labs.md`, and against the conventions proposed in `linked-lists-stacks-queues/review.md`: identity hue per item across views, the active operation as an outline, amber pointer tags.

Consistent with them:
- Interval letters keep their identity across the selection lab, the exchange figure and the room lanes.
- The current request uses an amber outline.

Inconsistent:
- **Job identity colours.** Jobs A/B/C get identity fills in the deadline strips (`gx-job--A/B/C`). The capacity track reuses the same classes for unrelated items A/B/C, so "B" is green in both views although they are different objects.
- **Green state colour.** Green means "kept" (intervals), "certified reachable" (reach band) and "leaf symbol" (Huffman).

## Evidence

Rendered page: http://localhost:4799/learn/topic/greedy-algorithms-exchange-arguments (fresh production build).

**Captures.** Edge persistent profile with `default_font_size` 32. Computed `html` font size was 32px at 1280×900, 390×844 and 768×1024. Captures were taken of all 13 visuals at each width (`scratchpad/review/a4/gx/cap/`).

**Lab sweep at all three widths** (`a4/sweep.cjs`, plan `a4/gx/plan.json`):
- **Interval lab:** every rule × objective, plus default, empty, six intervals spanning 0–16 with value 30, three duplicates and an invalid interval; each trace stepped to the end.
- **Deadline lab:** default; processing 8 with deadlines 0/30; processing 1 against 8; invalid input; every exchange and "Order all".
- **Capacity lab:** the range at 0, 1, 5, 10, 15, 29, 30, 31, 45, 50, 59 and 60 in both divisibility states.

Sweep results:
- No console errors.
- No NaN/undefined/raw TeX in any lab state.
- Validation messages are correct.

**Narrow bar** (`a4/minfont3.cjs`): the smallest label in every visual is ≥ 12.0 px at 390 and 768 px. The timelines and the reach figure sit exactly at 12.0.

**Overflow** (`a4/textwide2.cjs`, a text-node scan excluding scrolling and clipping parents).

**Code** (Windows CPython 3.12.8): all 9 examples match. Recomputed independently:
- earliest start on the appointments gives A, E; rooms 2;
- Huffman 5 + 12 + 21 = 38 = 2·3 + 3·3 + 7·2 + 9·1;
- Exercise D 3 + 7 + 15 = 25 = 1·3 + 2·3 + 4·2 + 8·1;
- Exercise A points [4, 8];
- Exercise C maxima 9 and 0;
- fractional 240, whole 160 versus 220.

**JSX:** `node scripts/find-jsx-comma-text.mjs`: no findings.

## Material findings
1. [E] Page-level horizontal overflow of 210 px at 390 px. All sources are topic-owned lab/figure tables or controls, not `LessonTable`:
   - **Huffman figure's code table** (`GreedyExchangeLabs.jsx:291`): its "Bits contributed" column ("2 × 3 = 6") ends at x = 600 and is the widest source (`huffman-table-page-overflow-390-32px.png`). The "Code" column is cut at the viewport edge.
   - **Deadline lab's result table** (`:241`): "Deadline" and "C − d" columns reach x = 461 (`deadline-table-overflow-390-32px.png`).
   - **Capacity lab's allocation table** (`:270`): "Value added" reaches x = 462.
   - **Interval lab's "Score this selection by" `<select>`** (`:105`): its intrinsic width at 32 px exceeds the 350 px column. The `.gx-comparison` text beside it ("Selected: …", "selection", "final") is pushed outside the lab to x = 419.

   Fix:
   - Give these tables a responsive wrapper, or stack them as label/value lists below about 30 em. For Huffman, replace "2 × 3 = 6" with a depth column and put the product in the drawing (gap 1).
   - Set `width: 100%` on the select, or shorten its options ("Count" / "Value").
2. [C] Huffman's merge process, the defining operation of the structural greedy, is never drawn step by step, and the final tree is not self-labelling (failure modes 3 and 15).
   - **Final state only.** `HuffmanMergeFigure` shows only the final tree of 2, 3, 7, 9. The merges appear as a text line ("2+3=5; 5+7=12; 9+12=21").
   - **Unlabelled bits.** Edge bits are not drawn; "Left edge means 0 and right edge means 1" is stated in a paragraph under the drawing.
   - **Prose-only exchange.** The sibling-exchange proof (`:111–113`) is prose only.

   See diagram gaps 1 and 2.
3. [C] All three labs and four inline figures carry card chrome, and the labs are crowded (failure modes 1 and 4).
   - **Banners and captions.** Labs open with an uppercase eyebrow ("SELECTION · KEEP A FEASIBLE SUBSET", "EXCHANGE · …") and an `h3`. Figures open with gold `figcaption` titles above the drawing, and everything is fenced by `border-block` rules.
   - **Interval lab:** a textarea, a rule select, Apply, Reset, two preset buttons, three step buttons, an objective select, an inspection table repeating the timeline, and two notes. The setup controls sit above the timeline.
   - **Deadline lab:** a three-fieldset form above the strips, and a result table repeating the strip's numbers.

   Fix:
   - Drop the eyebrows and titles, and move questions into the lead prose.
   - Keep one input row and the step row under each drawing.
   - Fold the two presets into the prose ("try 0 4, 4 8, 3 5").
   - Remove the inspection table and the repeated completion table; show lateness on the strip (gap 3).
4. [C] Green and olive fills against the theme rule:
   - kept intervals `#3b5429`/`#b1ce8c`, base intervals `#252e1e`/`#8b9977`;
   - job B `#2a4227`;
   - Huffman leaves `#3d4c2b`/`#bed28f`;
   - reach band `#293f20`/`#9db785` with known dots `#b6ce95`;
   - olive inputs `#191e15`, rules `#3e4734` and `#9eac7e`.

   Fix: move to neutral/amber. Keep identity hues for jobs/items only where the same object recurs, and give the capacity items their own classes so "B" does not share a colour with job B.

## Diagram and illustration gaps
1. **Huffman merges as a forest sequence (§6, material).** Currently: the final tree plus a merge text line.
   - **Forest rows:** draw four small rows: {2, 3, 7, 9} as four leaf circles → {5[2, 3], 7, 9} → {12[5, 7], 9} → {21}.
   - **Highlighting:** in each row the two smallest roots are outlined and their merge sum is written on the new parent.
   - **Edge bits:** label each edge 0/1 in the final row.
   - **Depth sum:** beside the leaves, write "depth × frequency" so 38 is read off the drawing.
2. **Sibling exchange (§6, material).** Two small trees:
   - an optimum where a frequent symbol sits deeper than a rare one;
   - the same shape with the two labels swapped, with the cost change annotated "(f_small − f_large) × (d_deep − d_shallow) ≤ 0".
   - A third mini-figure contracts the deepest sibling pair into one leaf of weight a + b.
3. **Lateness on the schedule strip (§4, material).** The deadline strips show blocks with "0 → 4, d=9" text but no time axis or deadline marks.
   - **Axis and deadlines:** add a time axis and a tick for each deadline under its job.
   - **Lateness:** draw lateness as a bracket from deadline to completion (red when positive, dashed when early). The before/after pair then shows A's lateness growing from −5 to −2 while the maximum bracket shrinks from 2 to −2, the exact content of the checkpoint.
   - **Labels:** short jobs' "start → completion" labels ("7 → 9") currently just fit their blocks at the 300 px strip width; axis labels would replace them.
4. **Stays ahead (§2, minor).** Draw greedy's G₁…G₄ and an arbitrary feasible O₁…O₃ as two aligned timeline rows with dotted verticals at each finish, showing f(Gⱼ) ≤ f(Oⱼ) at every j.
5. **Point cover (practice, minor).** Not needed in the body (it is practice), but a reusable picture of closed versus half-open endpoints, [1, 2] and [2, 3] sharing point 2, would help §2's endpoint discussion.

## Minor findings
1. [E] The fixed-pixel SVGs render small at desktop: `TimeRows` is `maximum*34+50` px wide (356 px), and the Huffman tree is fixed width. At 1280 px their 12–14 px labels sit beside 23 px prose. At 390 px the timelines scroll (356 / 350; 594 / 350 for a 0–16 range). Size them from a `viewBox` with a maximum width.
2. [E] The automated scan flags time-grid lines through the interval letters (A–F) at every width. Inspection shows the opaque bars cover the grid, so this is not visible. No action is needed.
3. [D] In-body checkpoints are reachable lab states:
   - the weighted checkpoint (`:57`, A [0,5) value 10, B, C) is exactly the "Weighted-value trap" preset;
   - the swap checkpoint (`:88`, pA = 4, dA = 9, pB = 3, dB = 5) is the deadline lab's default with its first exchange.

   These are in-body checks, not closing practice. Changing the preset to different numbers would keep the checkpoint's arithmetic for the learner.
4. [B] §8 links "The later Algorithm Correctness … topic". That is consistent with the module order (Correctness follows DP).
5. [C] `CoinFailureFigure` is a figure caption above two rows of coin circles. It works, but its `figcaption` is a title above the drawing rather than a caption.

## Verified clean
- Blueprint coverage: all seven outcomes are taught, including transfer to point cover and threshold matching, and when DP is needed.
- Necessary conditions are retained:
  - positive durations and half-open endpoints;
  - all jobs available at time 0;
  - divisible and linear value;
  - at least two positive-frequency symbols;
  - "at most" jumps;
  - the matroid's augmentation property.
- Closing practice A–D: answers are not in the body, programme output or reachable lab states. The release-time task (Exercise C) is outside the deadline lab's model.
- Labs: no console errors and no NaN/undefined at any tested input. The capacity range works at both ends (0 shows "Zero capacity: nothing fits"), and the empty interval input is handled.
- No raw `_`/`^`/TeX in the rendered text. `{A}` and `{B,C}` render correctly.
- The bridge to DP (weighted intervals, whole-item capacity) is present.

## Corrections

Fixer: topic author, 2026-11-27 (improve mode, scoped to this record). Files changed: the topic entry, `GreedyExchangeLabs.jsx` (labs only now), the new `GreedyExchangeFigures.jsx` (all static drawings plus the shared `TimeRows` axis), and `greedy-exchange-labs.css` (rewritten). `greedy-exchange-models.js`, the examples, the practice dataset and the blueprint are unchanged. The drawing vocabulary for the topic is declared in the header of `GreedyExchangeFigures.jsx` and follows `docs/teaching/algorithms-data-structures/visual-vocabulary.md`.

### Material findings
1. **Page overflow (fixed).** Every topic-owned table is gone: the Huffman code table (codes and frequency × depth are now drawn under the leaves, gap 1), the deadline lab's completion table (lateness is drawn on the strip, gap 3), the capacity lab's allocation table (each item now has its own drawn row with "taken of weight → value"), and the interval lab's inspection table (each row of the timeline is labelled with its interval). The "Score this selection by" select is removed (see 3). Controls are `max-width: 100%`, inputs fill their row. Measured: document overflow 0 px at 1280, 390 and 768 with a real 32 px default font, in every swept lab state.
2. **Huffman merge drawn (fixed).** `HuffmanMergeFigure` is now four stacked rows: the forest at the start and after each merge, with the two smallest roots outlined amber, the new parent's edges dashed amber, then the finished tree with 0/1 on every edge, each leaf's code and "frequency × depth" under it, and "total 9 + 6 + 9 + 14 = 38". Leaves are squares (symbol + frequency), merged trees circles (sum). The sibling exchange and the contraction are drawn (`SiblingExchangeFigure`, `ContractionFigure`, gap 2), each placed before its walkthrough.
3. **Card chrome and crowding (fixed).** No eyebrows, visible `h3`s, gold figcaption titles, `border-block` rules, filled status panels or fieldsets remain. Each lab is a `section` with a visually hidden title as its accessible name, and its question is now a lead sentence in the prose before it. Order in every lab: drawing → step row (interval lab) → one control row → one live sentence. Interval lab: rule select (applies immediately), one-line request input + Apply, Reset; presets folded into prose ("apply the requests 0 4; 4 8; 3 5"); objective select, value field, inspection table and notes removed (the weighted objective is taught by the checkpoint after the proof). Deadline lab: pair select, Exchange pair, Sort by deadline, Reset, and one "processing deadline; …" input row instead of the three-fieldset form. Capacity lab: slider, fractions checkbox, Reset. Figures have no titles; short interpretation captions sit below the drawings.
4. **Green/olive (fixed).** All green and olive values are gone. Kept requests use a light neutral fill, rejected ones are dashed and dimmed, the examined one has an amber outline; the reach band is sand on charcoal; Huffman leaves are sand-outlined squares. Jobs A/B/C keep identity hues (blue/violet/cream). Capacity items are different objects, so they get no identity hue: their fill is the charcoal-to-amber scale of value per unit weight, written beside each item.

### Diagram gaps
1. Huffman forest sequence: done (see finding 2).
2. Sibling exchange and contraction: done. Swap figure: same shape, A (2) at depth 1 and D (9) at depth 3, cost 52 → swapped, cost 38, caption "(2 − 9) × (3 − 1) = −14"; the general (f<sub>rare</sub> − f<sub>frequent</sub>) × (d<sub>deep</sub> − d<sub>shallow</sub>) ≤ 0 is in the prose after it. Contraction figure: T (cost 38) → T′ with leaf AB 5 (cost 33), "cost(T) = cost(T′) + 5".
3. Lateness on the strip: done. The strip has a time axis; under it each job has a row running from its deadline (◆ in the job's hue) to its completion, solid rose when late, dashed sand when early, labelled with the signed lateness and "max" on the maximum. Before/after strips share one axis.
4. Stays ahead (minor): done (`StaysAheadFigure`): greedy G₁…G₄ and another schedule O₁…O₃ in aligned rows with dotted connectors from each j-th greedy finish to the j-th other finish (2 ≤ 3, 4 ≤ 6, 6 ≤ 9).
5. Endpoints (minor): drawn only for the half-open convention (`HalfOpenFigure`: [1, 3) and [3, 5) touching at 3, filled versus hollow ends), placed where §2 defines half-open requests. The closed-interval contrast ([1, 2] and [2, 3] sharing 2) is not drawn, because it is part of Exercise A's prompt and solution.

### Minor findings
1. Fixed-pixel SVGs: all drawings are viewBox-scaled (≤ 340 units wide) with a max width in em. Smallest rendered label per visual (`minfont`): 12.9 px at 390, 25.4 px at 768, 26.7 px at 1280; nothing scrolls.
2. Grid lines under letters: grid lines are drawn beneath opaque bars; the sweep's stroke-through-text check excludes only grid lines and reports nothing.
3. Checkpoints no longer equal lab states: weighted checkpoint is now A [0,6) value 9, B [0,3) 3, C [3,6) 4 (earliest finish keeps B, C for 7 < 9), and no lab offers values any more. Swap checkpoint is now t = 2, p<sub>A</sub> = 5, d<sub>A</sub> = 10, p<sub>B</sub> = 2, d<sub>B</sub> = 6 (before −3, +3; after −2, −1), which differs from the lab's default jobs. §4 notation now uses real subscripts (p<sub>A</sub>, d<sub>B</sub>) in prose, table and checkpoint.
4. Link to Algorithm Correctness: no change needed (consistent, as recorded).
5. `CoinFailureFigure`: title figcaption removed; prose leads into it ("Both rows below pay exactly 6"); row labels sit on their own line so the coins wrap cleanly at 390.

### Evidence
- `check-numbers.mjs` / `check-numbers.json` (this folder): recomputes every new or changed number (checkpoints, stays-ahead finishes, room lanes and witness, Huffman merges/codes/38, swap 52 → 38, contraction 33 + 5) and scans the body, figures and labs for closing-practice setups and answers (no leaks).
- `scripts/verify-greedy-exchange-models.mjs`: passes (models unchanged). `node scripts/find-jsx-comma-text.mjs` on the three changed .jsx files: no findings. Examples unchanged, not rerun.
- Browser (production build, Edge persistent profile with `default_font_size` 32, html 32 px at 1280×900, 390×844, 768×1024): no console errors, overflow 0, no undefined/null/NaN/Infinity or raw TeX in the page. Lab sweep at all three widths: interval lab 9 inputs (default, 0–16 extremes, the trap, duplicates, empty, one request, invalid) × 3 rules, opening and finished; deadline lab 10 inputs (default, processing 8 with deadlines 0/30, all-zero deadlines, two jobs, invalid) with every exchange and the sort; capacity 0–60 in both modes. Checks: SVG text inside its drawing, no label/label overlap, no stroke through a label, no overflow: clean after two fixes (half-open axis labels clipped at the viewBox bottom; a mid-bracket lateness label touching an axis tick label at deadlines 30/0). Reviewers' checks (copies pointed at port 5987, every button/step state at the three widths): boxedge clean; wordbreak flagged "j-th" broken at its hyphen in the stays-ahead caption at 1280 (fixed with non-breaking hyphens; rerun clean); arrowtext flags only time-grid lines under the interval letters, which are drawn beneath the opaque bars and are not visible (as in minor finding 2), and the visually hidden lab title (1 px clip).
- Screenshots: `huffman-forest-390-32px.png`, `deadline-lab-390-32px.png`, `capacity-lab-1280-32px.png` (this folder).

## Closure

Closure reviewer: independent (the original reviewer), 2026-11-27. Checked against http://localhost:4796 (`dist-review2`, built 23:20, after the last topic-source change at 23:15).

Verdict: **ACCEPT, with two minor items**. Every material finding and material diagram gap is closed. The two minor items below do not block closure, but should be fixed in the next pass.

### What I checked
- **Setup.** Edge persistent profile with `default_font_size` 32. Computed html was 32 px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/closure/a4c/`.
- **Page (`capture.cjs`, `textwide2.cjs`):**
  - page overflow is 0 px at all three widths, both with solutions closed and with every `details` opened;
  - no topic-owned table remains;
  - no console errors;
  - no undefined/null/NaN/Infinity and no raw `_`/`^`/TeX. The subscripts p<sub>A</sub> and d<sub>B</sub> render as subscripts.
- **Narrow bar (`minfont3.cjs`).** The smallest label in each of the 12 drawings and labs is ≥ 12.9 px at 390 and ≥ 25.4 px at 768. Nothing scrolls sideways except shared code blocks and `LessonTable` headers (shared items).
- **Mid-word breaks (`midword.cjs`, 390).** None.
- **Lab sweep (`sweep.cjs`, plan `gx-plan.json`, 1280/390/768):**
  - interval lab: default, empty, a 0–16 spread, the shortest-duration trap, six duplicates, one request and an invalid request, each under all three rules, stepped to the end;
  - deadline lab: default, processing 8 with deadlines 0/30, short versus long, all-zero deadlines, two jobs and invalid input, with every exchange and the sort;
  - capacity lab: W at 0, 1, 2, 5, 9, 10, 11, 15, 29, 30, 31, 45, 49, 50, 51, 59 and 60, with fractions on and off.

  Results:
  - no text outside its drawing and no box overrun;
  - no overflow and no console errors;
  - validation messages are correct.
- **Drawings read in page order at 390:**
  - coin rows;
  - the half-open endpoint figure;
  - the interval lab;
  - the exchange rows;
  - stays-ahead with dotted j-th connectors;
  - room lanes with the witness;
  - the deadline strips with deadline-to-completion lateness rows and "max";
  - the capacity bar with its value-per-unit scale;
  - the four-row Huffman forest with 0/1 edges, codes and depth products;
  - the sibling swap (52 → 38) and the contraction (38 = 33 + 5);
  - the reach band.

  All are unframed and green-free, and they follow the section vocabulary. The job identity hues (blue/violet/cream) are no longer shared with the capacity items.
- **Numbers recomputed:**
  - weighted checkpoint 3 + 4 = 7 < 9;
  - swap checkpoint: before −3/+3, after −2/−1;
  - Huffman 9 + 6 + 9 + 14 = 38;
  - swapped labels 2·1 + 7·2 + 9·3 + 3·3 = 52, with change (2 − 9)(3 − 1) = −14;
  - contraction 5·2 + 7·2 + 9·1 = 33, plus 5 = 38;
  - fractional 60 + 100 + 80 = 240.

  The programmes are unchanged from the reviewed version, which already matched its output (9/9).
- **Practice.**
  - Closing exercises A–D and their solutions are unchanged.
  - No setup phrase or answer appears in the body, figures or a reachable lab state: the labs no longer take values, and the Huffman figures use 2/3/7/9, not Exercise D's 1/2/4/8.
  - In-body checkpoints no longer equal lab states.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic, labs and figures files: no findings.

### Fixer notes judged
- **arrowtext flags.**
  - The visually hidden lab titles are 1 px clipped screen-reader text. They are not visible; this is a shared-wrapper item.
  - Grid lines under **kept** and figure bars are genuinely hidden, because those bars are opaque (zoom of the exchange figure checked).
  - Grid lines under **rejected** bars are visible; see minor item 1.
- **Endpoints gap only partly drawn.** Acceptable. `HalfOpenFigure` draws the convention §2 relies on. Drawing the closed [1, 2] / [2, 3] contrast would answer part of Exercise A, and the original gap was minor.

### Remaining (minor)
1. **Grid line through a rejected-bar label.** In `IntervalSelectionLab`, rejected requests are dashed bars with no fill. A time-grid line therefore runs straight through a label whose centre falls on an integer time. Examples:
   - "A" of [0, 6) at t = 3 in the default lab's finished state (`closure-rejected-bar-gridline-768-32px.png`, zoom `closure-rejected-bar-gridline-zoom.png`);
   - "A" and "C" in the "0 4; 4 8; 3 5" trap.

   The labels stay legible, but this is a stroke through text. Fix: give rejected bars an opaque charcoal fill under the dashed outline (as kept bars have), or draw a background plate behind bar labels.
2. **Huffman total line is crowded.** In the finished Huffman tree, the "total 9 + 6 + 9 + 14 = 38" line sits about 1 px below the "2 × 3 = 6" / "3 × 3 = 9" products (`closure-huffman-total-tight-zoom.png`). Add roughly 6 viewBox units of space above it.

### Coordinator follow-up (2026-11-27)

Applied both closure minor items: rejected interval bars now have an opaque charcoal fill under the dashed outline, so grid lines no longer cross their labels; the Huffman total line has 6 more viewBox units above it. Recheck requested on the rebuilt closure server.

## Closure recheck (2026-11-28)

Closure reviewer: independent. Checked on http://localhost:4796, rebuilt at 23:57 after the coordinator's edits at 23:55 to `GreedyExchangeFigures.jsx` and `greedy-exchange-labs.css`. I used an Edge profile with a 32 px default font.

1. **Rejected-bar grid line: closed.** In the interval lab's finished default state at 768 px, the rejected [0, 6) bar now has an opaque fill, and no grid line crosses its "A" label (`recheck-rejected-bar-opaque-zoom.png`; compare `closure-rejected-bar-gridline-zoom.png`). The fill is a neutral charcoal, not green. The dashed outline still marks the rejection.
2. **Crowded Huffman total: closed.** At 390 px, the "total 9 + 6 + 9 + 14 = 38" line now has a clear gap below the "2 × 3 = 6" and "3 × 3 = 9" products (`recheck-huffman-total-390-32px.png`).

Verdict: **ACCEPT**. No items remain open.
