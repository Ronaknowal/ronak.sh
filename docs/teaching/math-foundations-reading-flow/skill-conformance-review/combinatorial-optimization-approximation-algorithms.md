# Combinatorial Optimization & Approximation Algorithms — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

**Evidence.**
- Production build at http://localhost:4795/learn/topic/combinatorial-optimization-approximation-algorithms.
- All 61 figures (160 SVGs, all inside `<figure>`) were captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. The lesson has no `section.flow-lab`; its labs are figures.
- I looked at the desktop contact sheet `sh/co-desk-01.png` (F01–F16) and at single shots of F01 (desktop and 768/200%), F05 (phone) and F16 (desktop).
- Rendered text is in `text.txt`, geometry in `capture.json`, and the raw-notation scan in `…-scan.txt`. Numbers were recomputed with `python -B co_chk.py`. All are in the scratch folder `conformance/batch08/`.
- The lesson was last revised on 7 October 2026 (`reading-flow-revision.md`). Paths below are relative to `src/learn/`.

## Material findings
1. **[E/C] Almost every drawing is clipped at the narrow layouts and must be scrolled sideways.**
   - The SVGs sit in `.co-svg-scroll` wrappers with a fixed minimum width:
     - at 390 px, the drawings are 620–700 px wide in a 335 px column (2,370 px for F18), in 60 of 61 figures;
     - at 768/200%, they are drawn at 1,240–1,400 px in a 396 px column (4,740 px for F18; tables up to 5,340 px for F49/F50).
   - The visible window often shows almost nothing:
     - the F05 bound rulers show only the "0" tick and a cut-off "infea…" at 390 px (`phone-F05.png`);
     - F01's bipartite graph shows only the A/B nodes at 768/200% (`sh/co-tab-F01top.png`);
     - the cost matrix is cut at column 2.
   - Each drawing is preceded by the visible instruction "Focus the diagram and use arrow keys to read its full width when it extends beyond the window." It is repeated before every SVG, five times in F01 alone, and it appears even on desktop, where nothing scrolls.
   - The skill requires wide figures to "recompose into stacked panels at narrow widths rather than scrolling them", and labels to stay legible at 768/200%. This page fails that for nearly every figure: a phone reader cannot see the drawings that carry the lesson.
   - Fix:
     - Let each SVG scale to the column (`width:100%`, `height:auto`, no min-width).
     - Stack two-panel figures (matrix above graph).
     - Size the label fonts for the 335/396 px column. Where 200% text needs bigger labels, render a narrow-layout variant with fewer, shorter labels and move sentences into the HTML caption.
     - Show the arrow-key hint only when the wrapper actually overflows (measure `scrollWidth`), once per figure.
2. **[D] Practice answers on the page (failure mode 16).**
   - **Practice 1** (incumbent 72; bounds 80, 69, 77) is §4's "declared search certificate", stated with the same values. The body shows the prune decision and the gap row "72 | 80 | 8 | 8/72 = 1/9".
   - **Practice 3** (`[[-4,2],[0,None]]` with required sizes 1 and 2) is executed in the §11 library programme. Its displayed output prints "signed/missing size: 1 cost: -4 …" and "size: 2 cost: 2 pairs: [(0, 1), (1, 0)]".
   - **Practice 6** (triangle costs 2,3,4 with loads AB=2, BC=1, AC=0) is §7's worked example. The prose says "let loads AB=2, BC=1 and AC=0 … These loads are feasible", and the figure table and programme output print "dual edge loads [2, 1, 0] lower bound 3".
   - **Practice 12** (LP 13.5, rounded 16, local ratio 17) is answered in §7's recorded instance: "LP lower 13.5; integer feasible upper 16, same-input factor at most 1.185185", with the integer optimum 14.
   - **Practice 10** is partly given. §10 says "a shortcut can replace edges of costs 1 and 1 by an edge of cost 100. The proof fails exactly there", which is the counterexample the task asks the learner to construct.
   - Fix:
     - Practice 1: change to incumbent 64 with bounds 70, 61, 66.
     - Practice 3: change to `[[-3,5],[1,None]]`, or remove that line from the library programme's demo.
     - Practice 6: change to costs 3,5,6 with proposed loads 3,0,2.
     - Practice 12: change to a different recorded instance, or ask for the factor on a perturbed support whose numbers are not printed.
     - Practice 10: ask for the triangle-violation construction with a different structure, for example a 4-vertex instance.
     - Rescan afterwards.
3. **[E] Raw subscript and superscript notation in learner text and SVG labels (failure mode 18).**
   - "x_A", "x_B" and "x_A+x_B≥1" appear in the §2 relaxation prose, in the F07 axis labels and the svg caption, and in the table headers "x_A | x_B".
   - The PTAS paragraph has "n^(1/ε)". The F49 SVG caption has "2^40−1" and "2^40 columns".
   - Practice 9 has "n^(1/ε)" and "2^(-n)", and its solution has "n^(1/ε)".
   - Fix: write x<sub>A</sub> and x<sub>B</sub> (or inline KaTeX), n<sup>1/ε</sup>, 2<sup>40</sup>−1 and 2<sup>−n</sup>, and use tspan baseline-shift in the SVG labels.

## Diagram and illustration gaps
No material gaps in what is drawn. The canonical objects are present as real drawings, in reading order:
- the cost matrix with its bipartite assignment graph and selected incidences (F01–F03);
- the 16 binary patterns (F04);
- bound rulers for min and max (F05, F06);
- the LP relaxation triangle on equal axes (F07);
- the forest exchange (F09, F10);
- interval failure (F11);
- the greedy forest with DSU parent pointers (F14–F16);
- the branch-and-bound frontier with fractional bounds;
- residual refund paths and cycles;
- potentials;
- the bipartite cut;
- the odd-cycle matching obstruction;
- the set-cover incidence grid with element charges;
- the harmonic bound;
- the fractional vertex-cover triangle with shared edge budgets;
- diminishing coverage;
- the DP transition table;
- metric operands;
- the doubled tree with Euler shortcut;
- odd-parity repair;
- predicted versus realized plans.

The problem is that the narrow layouts do not show these drawings; see finding 1.

Minor:
1. **F16 (graph edges versus parent pointers).** Edge labels "AB · 6", "BC · 5" and "AC · 4" are struck through by their own edges, and "AC · 4" sits on the BD/AC crossing. Offset the labels perpendicular to each edge. The geometry check also flags "new parent"/"B" there, plus "closure 2"/"a" in F53 and "4: d4"/"4" in F55 and F57, at all layouts.
2. **F01/F16 colour.** Worker A and node A carry an amber identity fill, while amber also marks the selected edges and cells (the module vocabulary reserves amber for selection). The selected plan therefore reads as "things belonging to A". Use the declared identity hues (cyan, lilac, rose) for nodes and keep amber for the selection outline only.

## Minor findings
1. **[C] Figure titles act as card headings.** Each figure opens with a bold title line ("A cheap pair must still belong to a legal plan", "The direction of a bound depends on the objective"). F01 also repeats its table caption: "Both complete feasible alternatives in the second fixture" appears twice. The skill replaces bold figure titles with the preceding lead sentence.
2. **[C] Mismatched label scale on desktop.** In F01 the matrix cell numbers render at about 24 px while the adjacent bipartite graph's labels are about 9 px. Size both from one scale.
3. **[C] Very long figures.** F12 is 3,423 px on desktop and F54–F57 are 2,950–3,470 px, because each repeats its state in tables. Keep one exact table per lab.

## Verified clean
- Recomputed with `co_chk.py`:
  - the five-item knapsack (C=10) has optimum 57 and fractional root bound 59, matching "b 59" on the frontier;
  - the [[1,2,8],[2,9,8],[8,8,1]] assignment optimum is 5;
  - the recorded tie-support ratio 16/13.5=1.185185.
- Page-level overflow is 0 at all three layouts and there are no console errors. The overflow is contained inside the per-figure scroll wrappers; see finding 1.
- Reading flow and content: each section opens with a concrete question and a bridge, then the drawing, then the walkthrough, equation, program and changed case. Deeper material is marked.
- The coverage of the nine blueprint outcomes is complete:
  - modelling;
  - certificate versus ratio versus heuristic;
  - matroid exchange;
  - bound-driven search;
  - residual assignment;
  - set-cover charging;
  - LP rounding and primal-dual;
  - submodular coverage;
  - knapsack FPTAS;
  - metric routing and Christofides;
  - a model audit.
- Thirteen practice tasks, each with a hint and an explained solution.

## Corrections (2026-10-20, topic author)

Source changed: `src/learn/components/lesson-labs/CombinatorialOptimizationDrawings.jsx`, `CombinatorialOptimizationFigures.jsx`, `CombinatorialOptimizationLabs.jsx`, `combinatorial-optimization-flow.css` and `src/learn/data/topics/combinatorial-optimization-approximation-algorithms.jsx`. Models, programmes and their outputs are unchanged. Check scripts (topic folder, local): `check-conformance-corrections-browser.cjs` and `check-conformance-practice-leaks.mjs`.

| Finding | Resolution | Check |
| --- | --- | --- |
| Material 1: fixed-width drawings scroll sideways; arrow-key hint before every drawing | `Scene` no longer has a minimum width: every SVG is `width:100%`, capped at its own viewBox width, `height:auto`. A measured label size sets SVG text in user units so every label paints at 12 px (15 px at 200% text) whatever the drawing's scale; plain-text labels are clamped inside their drawing; graph and route edge labels are placed perpendicular to the edge and moved outward until they clear nodes and earlier labels; graphs and ruler/tree/budget rows grow vertically with the label size. Recomposed: the 2,370–4,740 px search tree is now an indented one-row-per-node outline (F18/F19); the sixteen patterns are a 4×4 set of 2×2 grids (F04); the 40-bit word is four rows of ten (F47); floor bins and rounding loss put their text above each bar (F48/F52); budget strips put the budget line above and one lane per edge load below (F37–F39); DP join boxes widened (F49/F50). Two-panel comparisons stack below 22rem per panel (side by side only on the desktop column). Tables that do not fit become one labelled block per row; the DP table is transposed (one row per score) and is the only table that still scrolls, at 768/200% only. The arrow-key hint is gone from drawings and appears only on a table that actually overflows (3 at 768/200%, 0 at 1280 and 390). | Browser check: page overflow 0, drawing overflow 0 at all layouts; painted label size 11.97–12.03 px (1280, 390) and 14.97–15.03 px (768/200%); labels outside drawing 0; marks outside drawing 0. Screenshots of all 61 figures were captured at the three layouts; I looked at F01 (390), F04 (390), F16 (1280), F18 (390), F23 (390), F24 (768/200%), F37 (390) and F48 (768/200%). |
| Material 2: practice answers on the page | Practice 1 → research-portfolio search, incumbent 64, bounds 70, 61, 66 (64≤OPT≤70, 32/35≈.914). Practice 3 → drivers P/Q with [[-3,5],[1,None]] (stage costs 0, −3, 6; path change 1+3+5=9). Practice 6 → camera sites P,Q,R costing 3,5,6 with loads 1,3,2 (feasible, bound 6; LP 7 certified by loads 1,4,2; integer 8). Practice 10 → a four-depot instance with star MST and WZ=50 (shortcut tour 54 = 9·OPT, OPT 6). Practice 12 → a traffic-counter network with LP 20.5, rounded 24, local ratio 25 (48/41, tightened to 8/7 by integrality). | `check-conformance-practice-leaks.mjs`: recomputes every new number (including the K4 tours and MST uniqueness and the triangle LP/IP by half-integral enumeration); scans body, figure/lab/drawing source and every programme's code and expected output for each task's setup and answer phrases; enumerates 253 reachable lab states (knapsack capacity 0–15 × every trace step, vertex-cover graph × A cost 0–10, both assignment presets × every step, the four recorded methods). 0 failures. |
| Material 3: raw sub/superscripts | x<sub>A</sub>, x<sub>B</sub> in §2 prose and the F07 table; SVG axis labels use a `baseline-shift` tspan; H<sub>|S|</sub>, H<sub>r</sub>, H<sub>d</sub> in §6; n<sup>1/ε</sup> in §9 and Practice 9; 2<sup>−n</sup> in Practice 9; the F47 description and caption use 2⁴⁰; the LP-rounding lab and recorded-tie tables use x<sub>a</sub>, x<sub>b</sub> with a caption naming a, b. | Rendered-text scan (prose, captions, readouts, SVG text, titles and descriptions) at three layouts: no `_`, `^` or TeX; the only brace hits are set notation such as {1,2,5}. |
| Diagram minor 1: F16 edge labels struck through; F53/F55/F57 overlaps | Perpendicular label placement; diagonal AC/BD labels at t=.27 so they leave the crossing; the find-path "new parent" and the F53 closure edge arc around the middle node. | Label/label overlap scan (painted glyph boxes): 0 at all layouts and in every swept lab state. |
| Diagram minor 2: amber identity fill | Nodes, matrix rows, intervals, items, tests, budget rows and walk steps use identity hues without amber (cyan, lilac, rose, blue, pale, coral); amber marks only selected edges, cells and include connectors. | Visual check of F01 and F16. |
| Minor 1: bold figure titles; duplicated table caption | Visible figure titles removed (kept as `aria-label`); the preceding lead sentence introduces each figure. Each panel shows its short name as reflowing HTML. Table label rendered once (as the caption). | Visual check. |
| Minor 2: mismatched label scale on desktop | One painted label size for every drawing (see material 1). | labelPx range above. |
| Minor 3: very long figures | The per-walk visit tables in F54–F58 are replaced by one visit-order line; tables longer than eight rows scroll vertically inside a bounded box; comparisons sit side by side on desktop. Tallest desktop figure 2,264 px (was 3,470). The labs keep their full traces, so the 768/200% layout remains long. | `heights` in the browser report. |

Labs: every lab control was driven through every select option and the minimum, middle and maximum of every range at 1280 and 390 px (174 states): no console or page error, no missing figure, no NaN/Infinity readout, no label or mark outside its drawing, no label overlap.

Open: SVG labels paint at 15 px against 32 px prose at 768/200% (the drawing geometry, not only the labels, would need a separate narrow composition to go further); the transposed DP table scrolls horizontally at 768/200%; the dense residual networks in F23, F24, F26 and F27 are legible but crowded at 390 and 768/200%, and their full arc tables carry every value.

## Closure (2026-10-20, same independent reviewer)

**Verdict: not accepted yet.** One defect remains (R1 below). Every original finding is closed.

**Checks run** against the fresh production build at http://localhost:4795:
- `capture.cjs`: all 61 figures at 1280, 390 and 768 px with 200% text.
- `scan.cjs` and `ovf4.cjs`.
- `sweep.cjs`: 194 lab actions at 1280 and at 390 px.
- Recomputed by hand: the new answers for practices 1, 3, 6 and 12.
- Evidence is in the scratch folder `conformance/batch08/closure/`. I looked at phone F01, F05, F18 and F23, and at F05 and F16 at 768/200% (`co-closure-sheet.png`).

### Original findings

**Material 1 (drawings scroll sideways): closed.**
- Page and drawing overflow is 0 at all three layouts.
- Only the three DP tables F49–F51 scroll, and only at 768/200% (512/396 px).
- The arrow-key hint no longer appears before drawings.
- On phone: F01 stacks its matrix and graph, the F05 rulers are fully visible, and the F18 search tree is now an indented outline that fits the column.

**Material 2 (practice leaks): closed.**
- My recomputed answers:
  - P1: prune the 61 subtree; report 64 ≤ OPT ≤ 70.
  - P3: size 1 costs −3; size 2 costs 5+1 = 6.
  - P6: loads 1, 3, 2 are feasible (vertex totals 3, 4, 5 against costs 3, 5, 6) and certify 6. The LP optimum is 7 (all ½, dual 1, 4, 2) and the integer optimum is 8, so the loads do not prove LP = 6.
  - P12: 24/20.5 = 48/41; integrality tightens it to 24/21 = 8/7.
- None of the new setup phrases or answers appears in the body before the practice section: research portfolio 64/70/61/66, drivers [[-3,5],[1,None]], camera sites, the four-depot WZ instance, traffic counters 20.5/24/25.

**Material 3 (raw notation): closed.** The rendered-text scan finds only set braces and the code name `linear_sum_assignment`.

**Diagram minors: closed.** F16's edge labels clear their edges. Nodes use identity hues and amber marks only the selection. Figure titles are gone and the duplicated caption is removed.

### The three items the fixer left open

All three are acceptable:
- **SVG labels at 15 px against 32 px prose at 768/200%.** They are legible, and every value is also in reflowing HTML.
- **The transposed DP table scrolls at 768/200%.** It is a single exact-value grid, flagged by its hint.
- **Crowded residual networks F23, F24, F26 and F27 on phone.** The labels are crowded but readable, and the arc tables beside them carry every value.

### R1 (must fix): trace tables print the JavaScript value "undefined"

About 20 cells across four lab trace tables render the literal string "undefined":

| Trace | Column and steps affected |
| --- | --- |
| Branch-and-bound "Entire exact search trace" | step 0, "Expanded node" |
| Vertex-cover "Every actual load-growth state" | step 0, "Edge" |
| First Hierholzer "Every actual stack/circuit operation" | step 0 and every "pop into circuit" row, steps 9–17, "Copy consumed" |
| Second "Entire Euler stack/circuit trace" | step 0 and steps 7–13, "Copy" |

- Evidence: `closure/…/text.txt` lines 1471, 3213, 5365–5382 and 5887–5900. The values are present in the default state at both widths.
- This was already in the earlier build (I missed it in my first review). The fixer's sweep checks for NaN and Infinity, not for undefined.
- It is failure mode 18: a readout that does not mean what it says.
- **Fix:** render an em dash or "—none—" for empty cells, in the table-cell formatter rather than per table. Then rescan the rendered text for `\bundefined\b` across all lab states.
- Leave the deliberate prose cells as they are: "0/0 undefined", "undefined when optimum zero", and the empty-input "Scale: undefined" row (better written as "no scale needed").

### Regressions

None besides R1. There were no page or console errors in the sweep.

### Closure follow-up R1 (2026-10-20): literal "undefined" in trace cells

The shared cell formatter `fmt` in `CombinatorialOptimizationDrawings.jsx` printed "undefined" for an empty value. It now prints "—" for null, undefined and NaN. This covers step 0 of the branch-and-bound trace, step 0 of the vertex-cover load-growth trace, and step 0 and every "pop into circuit" row of both Euler traces. The route-lab readout now omits "edge copy" on steps that consume no copy. Three phrases that used the word as text were reworded: the set-cover price cell ("no ratio; no new element"), the F48 empty-branch scale ("not defined: no item to scale") and the F51 caption ("the scale K without a value (shown as —)"). The mathematical phrases "0/0 undefined" (F06) and "undefined when optimum zero" (F20) are deliberate and are kept.

Checks added:
- `check-conformance-corrections-browser.cjs` now scans every table cell, header, readout, caption, panel name, visit line and SVG label of every figure for undefined, null, NaN and Infinity. It runs at all three layouts. It then sweeps every select option and every integer value of every range at 1280 and 390 px (636 states) with the same scan.
- `check-conformance-practice-leaks.mjs` walks the model state behind every reachable control combination (5,253 states: knapsack capacities, cover graph × A cost, assignment steps, both route methods, set-cover presets with and without the budget, ε × capacity for scaling, every DP cell, every recorded method × tie, and every matroid pair and weight) for NaN and token strings.

Results:
- Final scans show 0 hits at all layouts. The earlier full sweep hit only the F51 caption, which was then reworded.
- The geometric sweep (174 states) still shows no problems. Page overflow is 0, console errors are 0, and no label overlaps or leaves its drawing.

### R1 recheck (2026-10-20, same reviewer)

**R1: closed. Verdict: accepted.**

**Checks run** against the fresh build at http://localhost:4795:
- `capture.cjs`: all 61 figures at 1280, 390 and 768 px with 200% text.
- `sweep.cjs`: 194 lab actions at 1280 and at 390 px.
- Evidence is in the scratch folder `conformance/batch08/closure/r1/`.

**What the rendered text now shows:**
- The four traces show "—" where they printed "undefined":
  - branch-and-bound step 0;
  - vertex-cover load-growth step 0;
  - the Hierholzer and Euler start rows and every "pop into circuit" row.
- Genuine zeros are unchanged, for example the step-0 incumbent 0 and the loads 0,0,0.
- Across all swept states, the only remaining "undefined" text is the intentional "0/0 undefined" (F06), the OPT=0 prose and "undefined when optimum zero" (F20).

**Regressions: none.**
- Page overflow is 0 at all three layouts.
- No page or console errors.
- No new scrolling regions; only the accepted DP tables F49–F51 scroll, at 768/200%.
