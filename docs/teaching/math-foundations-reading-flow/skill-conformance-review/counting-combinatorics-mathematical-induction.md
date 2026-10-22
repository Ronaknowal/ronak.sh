# Counting, Combinatorics & Mathematical Induction — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd (lesson files unmodified in the working tree). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/counting-combinatorics-mathematical-induction, every `figure` captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` (43 figures per layout: 35 static figures plus 8 labs at default state), text-box overlap/overflow scan, rendered-text scan and a font-size probe (`fs.cjs`) (scratch `conformance/batch12/counting-combinatorics-mathematical-induction/`, sheets `sheet-desk-0*.png`). Python `-B` recomputation in `conformance/batch12/c.py`. Lab ranges read from `src/learn/components/lesson-labs/CountingCombinatoricsLabs.jsx`.

## Material findings
1. [D] Six of the twelve practice answers are already on the page (failure mode 16).
   - **C**: seven tokens, minima (1,0,2), capacities (4,3,3) is the worked example at `counting-…jsx:134` and `:138`, which gives "15−1−1−6=7". It is also an `AllocationBarsLab` preset that lists all seven tuples.
   - **J**: capacities (1,2,2), total four, is solved at `:140` ("(0,2,2),(1,1,2),(1,2,1), so its count is three") and is a `CoefficientConstructionLab` preset.
   - **H**: C₄=14 is stated at `:215` ("For n=4, 70−56=14"). The word `())(` and its reflection are `FirstBadReflectionFigure` and the `ReflectionPathLab` default.
   - **G**: the complete 3/5 proof with bases 8, 9, 10 is at `:190`. `InductionCoverageLab` offers "3 and 5; start at 8" with targets up to 80, so it shows the chain for 29.
   - **K**: `RotationOrbitsLab` offers five sites and prints the fixed counts and the orbit total. The six-site answer 64,2,4,8,4,2 → 14 is at `:250`.
   - **L**: both answers are printed in plain text after the exercise, at `:303`.

   Fix: give each exercise a changed object.
   - C: total 8, minima (0,1,1), capacities (3,3,4).
   - J: capacities (2,2,1), total three.
   - H: C₆ (=132) and a six-pair bad word such as `()))((()()()` (the labs stop at five pairs, so every smaller word is reachable).
   - G: tokens 5 and 6 from 20.
   - K: seven sites, or 3-colour rings on four sites, outside the lab.
   - L: move the accepted reports into the solution disclosure.
2. [C] Many core figures are formatted text, not drawings (failure mode 15). They show lines of 13 px monospace such as "A B → B A → {A, B} 2 descriptions", with no geometry:
   - `EqualCommitteeFibersFigure` (F03) and `UnequalMultisetFibersFigure` (F04);
   - `ChoiceIdentityLab` (F06);
   - `SubsetComplementFigure` (F08) and `TaggedSymbolsFigure` (F09);
   - `MultinomialGroupsFigure` (F10);
   - `LowerBoundsFigure` (F12) and `SmallCapExclusionsFigure` (F13);
   - `DoubleCountingFigure` (F14) and `PascalPartitionFigure` (F15);
   - `HockeyStickFigure` (F18) and `CompressionFigure` (F25);
   - `PartitionDecompositionFigure` (F27) and `NamedRoomsFigure` (F28);
   - `ResidueCoverageFigure` (F29) and `ShiftCyclesFigure` (F42).

   Section 2 defines the fiber/division rule, the central idea of the lesson, and section 2 shows it only as such text rows. The prose for F03 promises "Each bracket below groups precisely the descriptions", but no bracket is drawn. Fix: see the drawing proposals 1–6 below. Keep the text rows as the accessible table companion.
3. [C/B] Prose promises pictures that the figures do not contain:
   - `:146` says "compare their arrows with a fixed-position counterexample", but `DerangementAssignmentsFigure` (F23) is a 10-row table of numbers.
   - `:111` says "Each leaf retains the three choices", but `BinomialChoicesFigure` (F17) is a table, not a tree.
   - `:108` says "Compare the six actual routes and their final-step families", but `GridPathsFigure` (F16) draws six paths without grouping them by final step.

   Fix: draw the derangement as items A–D on the left and stations 1–4 on the right, with one arrow per item; no arrow may be horizontal, and the counterexample's fixed arrow should be dashed. Draw a three-level 1/x choice tree whose leaves are grouped into x⁰…x³ brackets (1,3,3,1). Split the grid paths into "last step R" (3) and "last step U" (3) columns, labelled C(3,2) and C(3,1).
4. [E] Notation renders as source (failure mode 18):
   - `x^1`, `x^2`, `x^3` in the F17 product column (`CountingCombinatoricsFigures.jsx:19`, a template literal).
   - `x^0`…`x^6` column headers and "A: 1 + x + x^2" factor labels in `ConvolutionFigure` (F36) and `CoefficientConstructionLab` (F37/F38).
   - "n^k" in the summary table at `counting-…jsx:84`.

   Fix: use superscript digits (x², xⁿᵏ → nᵏ) or KaTeX.

## Diagram and illustration gaps
1. Fibers and the division rule (section 2). Currently text rows. Proposed drawing: a two-column map. The left column has the 12 ordered lead/helper pairs as small two-cell chips (lead cell amber outline, helper cell plain), and the right column has the 6 committee ovals. Draw a solid line from each chip to its committee; two lines enter every oval, with a "2" badge. Directly beside it, show the A/B multiset version: 4 chips → 3 ovals with badges 1, 2, 1, the unequal fiber outlined. Place it at `:47` and `:51`.
2. Inclusion–exclusion (section 6). Currently `LiteralOverlapFigure` (F20) is membership lists, and the lab is a signed table. Proposed drawing: the field's canonical Venn picture. Draw circle A (multiples of 2) with C (multiples of 4) nested inside it, and B overlapping A. Write the numbers 1–12 in their regions, with 1, 5, 7, 11 outside. Then add a weight strip for the object 12: +1+1+1 (singles), −1−1−1 (pairs), +1 (triple) → net 1. In the lab, outline the region of the inspected member.
3. Double counting (section 5). Currently text. Proposed drawing: a 10×3 grid with committees as rows and the chosen chair as columns, so each cell is one chaired committee. Recolour the same 30 cells by chair (5 colour groups of 6) to show 10×3 = 5×6. Highlight one cell, {A,C,E} with chair C, in both views.
4. Stars and bars (`StarsAndBarsFigure`, F11, and `LowerBoundsFigure`, F12). The station bins are drawn, but the bijection is not: there is no line from each run of stars to its station. Proposed: draw the 7-slot word ★★|·|★★★ with numbered slots 1–7, mark the chosen bar slots 3 and 4, and draw brackets from each star run to stations A, B, C. This shows "choose 2 of 7 slots".
5. Set-partition recurrence (F27/F28). Currently text chips. Proposed: draw the 7 partitions of {A,B,C,D} as blobs around dots. Show the 1+6 split as two columns: "D alone" and "D joined block 1 / block 2", with D's dot amber and an arrow from each 3-item parent. Use room names X/Y consistently (`:176` names the rooms "A and B", which clashes with the items A–D; F28 uses X, Y).
6. Rotation cycles (`ShiftCyclesFigure`, F42). Currently "0→2→4→0" text. Proposed: draw three 6-site rings for shifts 1, 2 and 3, with curved arrows site→site+r. Colour each cycle (1, 2 or 3 cycles) and print "2^cycles" under each ring.
7. (minor) Pigeonhole compression (F25): draw the 8 three-bit inputs on the left and the 7 shorter strings on the right (ε, 0, 1, 00, 01, 10, 11), with injective arrows, so that 111 has nowhere to go.
8. (minor) Residue chains (F29): draw a number line from 18 to 30 with four coloured +4 hop chains, one per residue class mod 4, and the base highlighted on each.

## Minor findings
1. [B] Reading order: `:30` uses "the drawing" and the initials before the volunteers are introduced at `:31`, so swap them. Likewise `:165`, which says "drawn `tilings`" with a code-font term, comes before the recurrence definition at `:166`. At `:177`, S(4,2) is computed before `NamedRoomsFigure` but after the room bridge sentence.
2. [B] `:301` "count_plan enumerates…" names the function in plain text; wrap it in `Code`. Many sections end with a programme-internals paragraph (`:42`, `:54`, `:81`, `:122`, `:141`, `:149`, `:161`, `:180`, `:192`, `:218`, `:233`, `:254`). They are mostly cost caveats and make the reading heavy, so trim them to one sentence each.
3. [E] At 390 px and at 768 px with 200% text, the summary tables in F17, F21, F23, F36–F38, F41 and F43 scroll horizontally inside the figure (scan: `cc-table-scroll` 403/335, 1057/396). Path-plot axis tick labels overlap (F31–F33, "-3"/"-2" …). F32 and F33 render their axes at roughly three times the type size of F31.
4. [C] `RotationOrbitsLab` (F43) repeats the full 16-row incidence table that F41 already shows, and has three controls plus a select. Show only the selected word's row and the column totals.
5. [C] `InductionScopeFigure` (F19) is three large circles with words. It conveys "base → arbitrary m → successor", but the residue-class coverage idea is elsewhere. Acceptable, but consider a domino-row form.
6. [B] Sources annotations contain process statements ("full playback and exact timestamps are not claimed"). Keep a learner-facing description only.

## Verified clean
- Coverage: all blueprint outcomes are taught. These include outcome definition, sum/product with a varying branch count, equal-fiber division and its failure, permutations/combinations/multinomials, stars and bars with bounds, double counting and Pascal, the binomial theorem, inclusion–exclusion with a per-object weight proof and derangements, pigeonhole and compression, recurrences and Stirling numbers, strong induction with coverage of every residue, Catalan via first return and reflection, and optional generating functions and orbit counting.
- Numbers recompute: practice A gives 10 assignments and 6 committees; capped allocations 12; shifted example 7 with the seven listed tuples; capacities (1,2,2) total 4 give 3 tuples; D₄=9; rotation rings 6, 8 and 14 for four, five and six sites; L gives 7×12=84 and 9×6=54; I gives 15 partitions; the 3/5 chain gives 29=8×3+1×5; Catalan C₃=5, C₄=14; S(4,2)=7.
- Necessary conditions kept: equal fiber sizes for division; m>0 for pigeonhole; n≥1 for the compression count; the coefficient is extracted, not substituted; formal and analytic series are distinguished; the strong-induction hypothesis excludes the current case; Burnside's lemma is stated with n≥1, rotations only.
- Labs open with live results and have no prediction gates. No page-level overflow at any layout and no console errors. No green/olive. Scratch programmes and a SymPy route are both present; practice has hints and solutions.

## Corrections

Corrected 2026-10-21 by the topic author (not an independent review). Files changed: `src/learn/data/topics/counting-combinatorics-mathematical-induction.jsx`, `src/learn/components/lesson-labs/CountingCombinatoricsFigures.jsx`, `CountingCombinatoricsLabs.jsx`, `CountingCombinatoricsDrawings.jsx`, `counting-combinatorics-flow.css`, and the new `CountingCombinatoricsSketches.jsx` (all SVG drawings). The models, the programmes and their outputs are unchanged.

Checks (scripts are in the local topic folder `docs/teaching/math-foundations-reading-flow/counting-combinatorics-mathematical-induction/`):
- `check-conformance-leaks.mjs` scans the body outside section 13, every figure/lab source and all programme questions and outputs for each changed task's answers and setup phrases. It compares the tasks with every lab preset and control range and recomputes every changed practice number from the models. Its output is in `check-conformance-leaks.stdout.txt`: no leaks, no reachable state, all numbers recompute.
- `check-conformance-render.cjs` (Playwright) ran against a production build served on port 5906 at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, with all practice disclosures open. It scans rendered text for raw `_ ^ { }`/TeX and `undefined/null/NaN/Infinity`, page and figure overflow, inner table scroll, SVG text escape, overlap and tiny text. At 390 px it sweeps every lab control across its full range, under every select and choice. The report is `conformance-render-report.json`: 43 figures at each layout, 0 issues, 0 sweep findings, 0 console or page errors. The report confirms that the new text rendered (`freshBuild: true`). Screenshots of every figure at the three layouts are in the session scratch `counting-evidence/` (desk-/phone-/tab200-F01…F43.png); F03, F04, F06, F08–F14, F16–F20, F23, F25, F27–F29, F34, F37, F42 and F43 were inspected.
- `node scripts/find-jsx-comma-text.mjs` on the changed JSX found no hits. The rendered practice solutions were read (`practice-rendered.txt` in the scratch).

Material findings
1. Practice leaks. Each changed task has a new object and new numbers, with hints and solutions recomputed.
   - C: eight spare drives to racks P, Q, R with caps (3,3,4) and minima (0,1,1). The answer is 28−6−10−6 = 6, and the six tuples are listed.
   - G: boxes of 5 or 6 items from n ≥ 20, with five bases and the packing 47 = 7×5 + 2×6. The solution notes that 19 cannot be packed.
   - H: C₆ = 132 = 924 − 792, and the six-pair bad word `()))((()()()` reflects to `)(()((()()()`. The labs stop at five pairs.
   - J: three shelves of capacity 2 holding three books: coefficient 7, row 1,3,6,7,6,3,1, value at 3 = 2197. The coefficient lab presets do not include (2,2,2).
   - K: two-colour napkins at a seven-seat table (20; 128 marked) and a three-colour four-bead bracelet (24; 81 marked). The rotation lab is binary with 3–6 sites.
   - L: the `count_plan` paragraph, the capstone programme and the two reports now sit inside L's solution disclosure.
2. Formatted text instead of drawings. Each is now an SVG drawing of the counted objects:
   - F03/F04/F06: chips → committee/multiset ovals with incoming lines and size badges; the unequal fiber is outlined amber.
   - F08: two rows of seven people with the subset and its complement.
   - F09: tagged tiles → NOON, with ×4 per untagged string.
   - F10: BANANA positions wired to groups 1–3.
   - F11/F12: stars-and-bars bins, slot word with numbered slots, chosen bar slots and run brackets; F12 adds six mini allocations with the reserved tokens ringed.
   - F13: the 21-point triangle with the three dashed excluded corners.
   - F14: a 10×3 committee×chair grid and a 5×6 chair×companions grid; {A,C,E} with chair C is outlined in both.
   - F15: twenty dot-strip triples split by F.
   - F18: largest-member strips and Pascal's triangle hockey stick.
   - F25: injective 3-bit → shorter-string map with 111 unmatched.
   - F27/F28: partition blobs with D amber; the 1 + 3×2 insertion and the X/Y room assignments.
   - F29: number line 18–30 with four +4 arc chains and a legend.
   - F42: three six-site rings with shift arrows coloured by cycle and 2ᵏ under each.
   The text rows are kept only where they are the table companion (tuple lists in labs).
3. Promised pictures:
   - F23 is nine item→station arrow diagrams plus a counterexample whose fixed arrow is dashed rose.
   - F17 is a three-level 1/x tree whose leaves are grouped into x⁰…x³ (1,3,3,1).
   - F16 splits the routes into "last step right" C(3,2) and "last step up" C(3,1), with the last step in amber.
   - The F03 prose now describes lines, not brackets.
4. Notation. F17's table is gone. The coefficient tables, factor labels and `nᵏ` summary cell use superscripts (`xPow`). Catalan lab readouts use C₀…C₅. The rendered-text scan is clean.

Diagram gaps 1–8: done as listed under finding 2. Gap 2: F20 is now the canonical Venn diagram (C nested in A, B overlapping, 1–12 placed in their regions) with a weight strip for 12; the inclusion–exclusion lab shades the inspected member's region and shows its weight strip, and its separate generic object uses a three-circle Venn.

Minor findings
1. Reading order. The volunteers are introduced before "the drawing". The recurrence definition now precedes the tiling lead, and the code-font `tilings` was removed from it. S(4,2) = 7 is computed before the room bridge, and the rooms are named X and Y.
2. `count_plan` is wrapped in `Code`. The twelve programme-internals paragraphs, and the two library paragraphs, are each one sentence.
3. The summary tables no longer scroll at 390 or 768@200%. The F17/F23 tables were replaced by drawings. The coefficient table is transposed (powers as rows). The incidence and inclusion–exclusion tables are compact, and their member lists wrap. Path plots use a fixed 24-unit level spacing, label every other level when there are more than seven, have a max width of 24rem (the F31/F32/F33 type sizes now match) and show a panel name. The equation regions are `position:relative`, so the hidden MathML no longer widens the page. Long unspaced sums in solutions E, H, J and L were spaced so that they wrap.
4. RotationOrbitsLab has two controls (sites, pattern). It draws one mini ring per shift, outlined when that shift fixes the pattern, and its table shows only the selected word's row plus the Fix(r) totals.
5. InductionScopeFigure is a domino row: base 2 (amber), arbitrary m (dashed), m+1, and a "Pascal step" arrow.
6. Sources: the playback/timestamp process statement was removed, and the SymPy note reads "the optional route uses version 1.14.0".

Still open:
- SVG labels scale with the drawing width, not the root font size. At 768 px with 200% text they render at about 12–15 px beside 32 px body text. They are legible and the tiny-text check passes, but they are smaller than the prose.
- `CountingRecurrenceFigures.jsx` is an orphan file that nothing imports. It was left untouched.
- `PigeonholePlacementFigure` (HTML number chips in three containers) was not in the findings and is unchanged.

### Follow-up: closure minor items (2026-10-21)

Fixed by the topic author after the Closure below (not independent). Changed: `CountingCombinatoricsLabs.jsx`, `CountingCombinatoricsSketches.jsx` and `CountingCombinatoricsFigures.jsx`.
- **F43 readout (closure item 1).** `Slider`/`Pager` take a `display` value. The "Binary pattern" readout now shows the word itself, and `aria-valuetext` is set to the same word. Six sites at position 63 read 111110, which matches the caption.
- **PigeonholePlacementFigure (closure item 3).** It is now an SVG drawing (`PigeonholeBoxes`): three open boxes A, B, C hold numbered disks 1–3, 4–5 and 6–7. A dashed cyan "limit 2" line marks two per box, and object 3 and box A (load 3) are amber. Loads are printed under each box. The caption was updated to match the drawing and uses "box" as the prose does. The figure is capped at 24rem.
- **Not changed.** Display equations that scroll at 768 px with 200% text (closure item 2) are the shared narrow-column item. `CountingRecurrenceFigures.jsx` remains an unimported orphan.
- **Checks.** These ran on a production build served on `127.0.0.1:5913`. `check-conformance-render.cjs` found 43 figures at each layout with 0 issues, 0 sweep findings and 0 errors. `check-conformance-leaks.mjs` found no leaks, and its output is unchanged. `node scripts/find-jsx-comma-text.mjs` on the changed .jsx files found no hits. The pigeonhole figure and F43 at 63 were inspected at 1280, 390 and 768@200%.

## Closure

Closed 2026-10-21 by an independent reviewer (not the fixer), against the production build on the shared review server `localhost:4795`. The new SVG drawings and the changed practice tasks were present. Verdict: **accepted**. The minor items below remain and do not block closure.

What was checked:
- **Rendered pages.** All 43 figures were captured and inspected at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, with every disclosure open. The same DOM scan as for calculus was run.
  - There were 0 console errors and 0 page overflow.
  - The only brace hits are genuine set notation ({A,B}, {A,C,F}, {1,…,n+1}, {{A,B},{C,D}}). They are mathematical content, not raw source.
  - The "label outside" hits are edge cases that paint fully on screen: F42's "2ᵏ fixed" lines, and the "height" titles at 768 px with 200% text.
  - F18's stroke hits are the hockey-stick polyline, which runs beneath the ringed entries.
- **Labs.** Every lab control was swept across its range at 390 px (196 states), including choices, presets and sliders, with no findings. Extreme and preset states were inspected:
  - F6 Committee and A/B multiset;
  - F21 generic three-circle Venn;
  - F22 seven-token shifted preset at its last tuple;
  - F30 4/7 at target 80;
  - F38 (0,0,0);
  - F43 six sites at the last slider value.
- **Material finding 1 (leaks): closed.**
  - The new answers and setups were searched in the body, SVG text, programme output and all lab states. These were 132, 924/792, both six-pair words, 2197/13³, (2,2,2), napkin, bracelet, 140/7, 96/4, 7×5, drives, (1,3,4), C(8,2), 5 or 6, and 15 partitions/2⁵. None was found.
  - The remaining 84 in the body belongs to the six-site rotation worked example, not to L. L's reports now sit inside its solution.
  - Lab presets reached by the sweep: allocation (3,3,3)/5, (4,3,3)/7 with minima (1,0,2), and (1,2,2)/4; coefficient (2,3,1), (1,2,2) and (0,0,0); rotation 3–6 binary sites; denominations 3/5 and 4/7; Catalan up to 5 pairs. None reproduces C, G, H, J, K or L.
- **Material finding 2 (text figures to drawings): closed.** Each redrawn figure was compared with its prose and recounted:
  - **F03** draws 12 ordered chips (lead cell amber outline) feeding 6 ovals, with two lines into each.
  - **F04** draws AA, AB, BA and BB feeding {A,A}, {A,B} and {B,B}, with sizes 1, 2 and 1.
  - **F06** lab states give 12→12 for distinct roles, 12→6 for committee and 4→3 for multiset.
  - **F08** draws the complement rows A,C,F against B,D,E,G.
  - **F09** draws 4 tagged NOON arrangements and 6 untagged strings, each ×4, for 24.
  - **F10** wires BANANA positions into groups {1}, {2,4,6} and {3,5}, giving 6!/(1!3!2!).
  - **F11** draws ★★|·|★★★ with bars in slots 3 and 4, giving (2,0,3).
  - **F12** shows (3,1,1) with its word, plus six minis whose (free→restored) labels match their dots.
  - **F13** draws 21 lattice points with three corners of 3 excluded, leaving 12 amber dots.
  - **F14** draws a 10×3 grid and a 5×6 grid, with every companion column checked and {A,C,E} chaired by C outlined in both.
  - **F15** shows 10+10 strips, all distinct, with every left strip containing 3 of A–E and every right strip containing 2 of A–E plus F.
  - **F16** groups UURR, URUR, RUUR and URRU, RURU, RRUU correctly by last step.
  - **F17** routes the tree leaves 1, x, x, x², x, x², x², x³ to groups 1/3/3/1.
  - **F18** shows strips 1, 3, 6, 10, 15 and the Pascal diagonal C(2..6,2) with sum C(7,3) = 35 ringed.
  - **F20** places 1–12 correctly in the Venn regions, with C inside A, and the weight strip nets 1.
  - **F23** shows exactly the 9 derangements of 4. Arrows and labels share one `perm`, and the counterexample [1,3,4,2] fixes only A.
  - **F25** shows 8→7 with 111 unmatched.
  - **F27** shows 1 + 3×2 = 7 partitions.
  - **F28** shows the 7 two-block partitions × 2 rooms = 14.
  - **F29** draws four +4 chains, each starting from a base that is certified correctly.
  - **F42** draws shift cycles of 1, 2 and 3 on six sites, coloured by cycle, with 2, 4 and 8 fixed.
- **Material findings 3–4 and minor findings 1–6: closed.** Material findings 3–4 cover the derangement arrows, the 1/x tree and the routes split by last step, and the notation. The minor findings cover reading order, `count_plan` in Code, table scrolling, the reduced rotation lab, the domino row and the Sources wording, which has no process language.
- **Practice solutions.** All 12 were read in the rendered page (`practice.txt`).
- **Comma text.** `node scripts/find-jsx-comma-text.mjs` on the topic file and all `Counting*.jsx` files, including `CountingCombinatoricsSketches.jsx`, returned no hits.
- **Python `-B` recomputation:**
  - C: 6 tuples, matching the listed six
  - G: every n ≥ 20 packs, and 19 does not
  - H: C₆ = 132 = 924 − 792; the reflection image is `)(()((()()()`; the heights match the solution
  - J: 7 placements, 13³ = 2197
  - K: 20 and 24 by orbit enumeration
  - L: 7·12 = 84 and 9·6 = 54
  - D₄ = 9, with the same nine words as F23
  - F13: 12
  - F36: 6 tuples

Evidence: session scratch `conformance/closure/counting/` (`report-static.json`, `report-sweep.json`, `sweep-states-phone.txt`, `desk-/phone-/tab200-F01…F43.png`, `state-390-*.png`, the `sheet-*.png` contact sheets, `practice.txt`, `body-desk.txt`). The scripts are in `conformance/closure/common/`.

Remaining items (minor; none blocks closure):
1. **F43 slider readout.** The "Binary pattern" readout shows the 1-based position (1–64), not the pattern. For example, "63" displays the word 111110. Label it "Pattern number", or show the word itself next to the slider.
2. **Display equations scroll at 768 px with 200% text (not a regression).** Nine `.cc-equation-region` display equations scroll sideways inside their region. This is pre-existing and deliberate, and it is the same shared narrow-column item as SVG text that does not scale with root text.
3. The items under "Still open" above still stand: `CountingRecurrenceFigures.jsx` is an orphan, and `PigeonholePlacementFigure` uses HTML chips.

### Closure recheck (2026-10-21, independent reviewer)

Against the production build at http://localhost:4795, at 1280, 390 and 768 px with 200% text. Scratch: `conformance/closure/r6/counting/` (`report-static.json`, `f.cjs`, `t.cjs`, `pigeon-*.png`, `f43-*.png`, `fixtable-z768.png`).

Verdict: **CONFIRMED.** Items 1 and 3 are closed. One minor item, which predates this round, is recorded below.

- **F43 readout:** the "Binary pattern" output and its aria-valuetext now show the word itself.
  - With 3 sites, positions 1, 7 and 8 read 000, 110 and 111.
  - With 6 sites, positions 1, 63 and 64 read 000000, 111110 and 111111.
  - In each case the word matches the caption ("Pattern 111110: its orbit … 6 words … 84/6 = 14").
  - Checked at all three layouts, with no console errors.
- **PigeonholePlacementFigure** is now an SVG: open boxes A, B and C hold disks 1–3, 4–5 and 6–7, with a dashed cyan "limit 2" line. Disk 3 and box A are amber, and the loads read "3 objects / 2 objects / 2 objects".
  - The caption ("loads 3, 2, 2 … object 3 (amber) sits above it in box A") and the aria label match the drawing. The prose before and after it also uses "boxes" and seven objects.
  - The figure is 384, 350 and 411 px wide at the three layouts.
  - 0 label overlaps and 0 labels out of the box.
  - Labels are 20–23 px high.
- **Regression:** the static scan's issue list is identical to the earlier closure scan. It has the same set-notation braces, F18 hockey-stick polyline, F42 "fixed" lines and F31–F35 "height" titles at 768@200%. The 9 `.cc-equation-region` scrollers at 768@200% are the shared item. Page overflow is 0 and there are 0 errors.
- **Minor (not introduced by this round; the earlier sweep covered only 390 px).** In RotationOrbitsLab at 768 px with 200% text, the Fix(r) table scrolls inside `.cc-table-fit` when Ring sites is 5 (478/411) or 6 (568/411).
  - Columns r = 4 and r = 5 are hidden until the region is scrolled (`fixtable-z768.png`).
  - Ring sites 3 and 4, and every case at 1280 and 390, fit.
  - Suggested fix: under a narrow container, stack this table or shorten the "word" column header, so that seven columns fit in 411 px.
