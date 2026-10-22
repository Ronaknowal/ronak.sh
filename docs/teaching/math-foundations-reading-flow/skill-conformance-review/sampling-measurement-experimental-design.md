# Sampling, Measurement & Experimental Design — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson and figure files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/sampling-measurement-experimental-design. Per-figure captures of all 59 figures/labs at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, plus a geometry and text scan (scratch `conformance/batch13/sampling-measurement-experimental-design/`, contact sheets `conformance/batch13/sheets/sm-*.png`). Python `-B` recomputation (`conformance/batch13/sm.py`) of the section 3–9 numbers and practice B, G, L and M. Programme outputs were read from `sampling-measurement-reading-flow-examples.js`.

## Material findings
1. [E] `SamplingMeasurementDrawings.jsx:38` (`Scene`, used by every drawing and lab). At 768 px with 200% text, every `sm-scroll` drawing is 680 px wide inside a 396 px column, so it is cropped and scrolls sideways. All 59 figures are affected (`tab200-F01`…`F59`). In F01 (`CollectionTraceFigure`) the U3/U4/U7/U8 columns and the whole method-B arm are off-screen. In F02 (`UnitRolesFigure`) the second student branch is hidden, and in F04/F05 so are half the class units. The reader sees half of the object the lesson is building. Fix: let the SVG scale to the column (`width:100%; height:auto` with its 340-unit viewBox), so the drawings shrink like the phone layout, and move sentence-length labels into the caption. Alternatively, stack each `Compare` pair and cap the scene's width in `rem` rather than px.
2. [E/C] `Compare` layout (drawing beside table) at 1280 px. Eleven tables are clipped at full desktop width with an inner scrollbar, which hides columns: F03 (`SelectionAssignmentFigure`, “Example” column cut), F05, F06, F25 (`JointInclusionVarianceFigure`, U4 column of the covariance matrix cut), F35, F41, F46 (“Unobserved control” column cut), F50, F53, F54 (“Weight” column cut) and F58. Evidence: `sheets/sm-desk-01/05/08/09/10.png`. Fix: stack the table under the drawing whenever the table has more than three columns, or give the table the full reading width.
3. [C] Colour carries no meaning in the unit drawings. `tones[i % 4]` cycles gold/cyan/lavender/rose by column (`SamplingMeasurementDrawings.jsx:85`; `SamplingMeasurementDesignFigures.jsx:4`, `:96`, `:99`, `:128`; F01, F08, F09, F13, F15, F28, F31, F32, F42, F43, F48, F50, F58). Amber, which the module reserves for the selected object or result, and cyan, which it reserves for the comparison, are used as decoration:
   - In F01, U1 (amber) and U4 (rose) are assigned to arm A, which is labelled in amber, while U3 (lavender) and U6 (cyan) go to arm B, labelled in cyan.
   - In the systematic lab (F31), the hue cycle does not follow the 0/10 values that make up the periodicity being taught.
   - The six identical-condition readings in F08/F09 receive four different hues.

   Fix: draw units in pale neutral and colour by the quantity the figure asks about: arm A amber and arm B cyan (dashed) after assignment, value 0 versus 10 in F31, and one hue for all readings in F08. Keep selection as the white outline.
4. [C] The central point of section 4 is that the fixed-N HT mean is unbiased but more variable, and the normalized ratio is biased. Its distribution is shown only as numbers in tables (F23 `InclusionWeightsLab`: 5/6/5.5087 expectations and 3.8/13.21/4.84 variances). Section 3 has a distribution plot of this kind (F15), but section 4 does not, so “unbiased does not mean precise” is never visible. See diagram gap 1.
5. [B] F57 (`MissingOutcomeLab`) labels the zero reference line “target 0”. No estimand here equals 0. The quantity is the full assigned-group contrast, bounded in [−1.25, 3.75], and a learner may read the line as the truth. Fix: label it “zero contrast”, and draw the bound interval as a bracket with the observed-only contrast 3 and the current completion marked.

## Diagram and illustration gaps
1. Section 4 sampling distributions (material, see finding 4). Proposed drawing, placed after `InclusionWeightsLab` or replacing its expectation table: three stacked dot-plots on one shared score axis 0–12. Rows: raw mean, fixed-N HT mean, normalized ratio. Each row shows the six subset estimates as dots with area proportional to probability 0.4/0.2/0.1…, a dashed target line at 6, and an expectation tick per row (5, 6, 5.51) with its ± one-SD bar. The HT row is centred on 6 but visibly wider; the ratio row is narrower and off-centre.
2. Unlike-pair blocking (`BlockContrastFigure`, F50). The prose before it introduces pairs (0,11), (1,10), (5,6), but the drawing shows only the similar pairs (0→1, 5→6, 10→11), all labelled “Gap 1”. Add a second column of the same drawing with the unlike pairs, gaps 11, 9 and 1, under the same scale, so the reason for 203/9 is seen. Label the pair members with their U-IDs instead of “P1 … P1”.
3. (minor) Sample-by-unit incidence and joint-inclusion matrices (F21, F25). These appear as text strings (“1100”) and number tables, although the NumPy route depends on the 6×4 incidence matrix. Draw the incidence matrix as a 6×4 cell grid with filled cells for membership and the probability bar to the left of each row. Draw πᵢⱼ as a 4×4 grid with the selected U1/U2 cells outlined, and the sign of πᵢⱼ−πᵢπⱼ shown by pattern.
4. (minor) `OperationalQuantityFigure` (F07) is three text boxes joined by arrows. Replace it with a timeline from day 0 to day 28 that places the immediate quiz, the delayed retention test and the transfer task at their times, with a short label saying what each measures.

## Minor findings
1. [E] Raw `_` in learner text: `…jsx:205` “uses s_d/√n” and `:334` “s_d²=6/(3−1)”. Use sᵈ or s with subscript d.
2. [B] Spacing typos: `:64` “gap+2 mV”; `:87` “row is(1, 1…”; `:117` “average(7/10)”; `:143` “and(1, 0)”; `:291` “equal-class11/3”; `:330` “off-diagonalπij”; `:331` “keepsπi”; `:333` “quantities(0, 1),(2, 6),(−1, 0)”.
3. [B] Authoring-history language: `:30` “The twelve original scratch programs and the new joint-inclusion program”. `:51` instead says “thirteen scratch examples”. Describe the subject only.
4. [B] `:188` “Return to the earlier covariance example”. No such example exists earlier in this lesson; link the Random Variables lesson section or drop “earlier”.
5. [C] F42/F43/F46 label treatment and control as “A”/“B” in the “Assigned” column, while section 7's prose and figure headers use Y(1)/Y(0) and treatment/control. Use “T”/“C” or Y(1)/Y(0) consistently.
6. [C] Probability axes run 0–1 for distributions whose largest mass is 0.04–0.375 (F15 population and sample-mean law, F43, F49). The stems are compressed into the bottom few pixels. Use a shared 0–0.4 axis or scale per figure pair.
7. [E] F55 (`PrecisionPlanningFigure`): the y-axis labels “0” and “1” overlap (geometry scan at all three layouts). In F48, the “Recruit” and “Measure” labels touch their circles' edges.
8. [D] Practice L's answer “known-law total variance is 16” for the alternating law repeats the number the body gives at `:138` for a different population. It is a coincidence, but a learner may copy it; changing L's values (for example 0, 2, 4, 8) would avoid it.
9. [C] F03 (`SelectionAssignmentFigure`) is two labelled circles with arrows to text plus a table. A 2×2 grid would show the four combinations more directly: rows sampling chance/chosen, columns assignment chance/observed, with a tiny population-to-sample drawing in each cell.

## Verified clean
- Coverage: all nine blueprint outcomes are taught with traced finite cases. They are: estimand and unit; measurement, calibration and shared correction; exact SRS law and FPC; HT versus normalized ratio, including joint inclusion; strata, systematic and multistage designs; G/m readings and pairing; potential outcomes and the randomization variance; blocking and factorial designs with the OFAT gap; precision, budget, attrition bounds and the protocol. All ten listed misconceptions are met.
- Numbers recompute exactly. These include 28/70 subsets with Var 9 and 3; Var(I)=3/16 and Cov=−3/112; π=(7/10, 3/5, 2/5, 3/10) and 200/21 → 50/21; expectations 5, 6 and 27571/5005; variances 19/5, 832/63 and 4.8427; 13312/63; the V̂ values 8080/441 and −1040/9 with expectation 13312/63; the alternating law's 16; strata 5/6; systematic 25 versus 25/7; 65/16, 17/16, 5/16; 9/2 and 2; sleep 1.58 and 0.388959; 203/15 and 251/15; blocks 1/3 and 203/9; n=6; G=6, m=1, 5/6; attrition [−5/4, 15/4]; and practice B (3), G (5/3), L (80/3) and M (SE 1).
- Necessary conditions are kept: positive known πᵢ, πᵢⱼ>0 for V̂, N>1, nₕ>0, no interference and consistency, and n₁, n₀>0. The text states that a realized unbiased variance estimate can be negative.
- The basic object is drawn before the labs: target→frame→sample→assignment→records (F01) and the class/student/reading hierarchy (F02). The canonical pictures are present: sampling distribution, strata versus clusters, potential-outcome table, interaction plot and the missing OFAT corner. Labs are live with no prediction gate.
- No page-level overflow at the three layouts and no console errors. The phone layout is legible; its drawings scroll by only 5 px. Scratch (Fraction/itertools) and library (NumPy, pandas) routes are both explained. Every practice task has a hint and an explained solution, and no checked lab state reproduces a practice task.

## Corrections (2026-10-21, author fix round; awaiting reviewer confirmation)

Scope: topic files only — `src/learn/data/topics/sampling-measurement-experimental-design.jsx`, `src/learn/components/lesson-labs/SamplingMeasurement{Drawings,Figures,DesignFigures,FlowLabs}.jsx` and `sampling-measurement-flow.css`. No model, programme, shared reader component, ledger or manifest was changed. Check script (local topic folder): `docs/teaching/math-foundations-reading-flow/sampling-measurement-experimental-design/check-conformance-corrections.mjs`; its report and per-figure captures at 1280×900, 390×900 and 768×900 with 200% root text are in that folder's `conformance-corrections/` (`check-report.json`, `<width>-<scale>-<job>.png`, lab extreme states `*-slider*-end.png`, `*-choice*.png`, rendered practice solutions `practice-solutions-rendered.txt`).

Material findings
1. Scene scrolling at 768@200% — `Scene` no longer sits in a scrolling region and the SVG has no `min-width`; it scales to the column (`width:100%`, max 32rem, `height:auto`, 340-unit viewBox). Check: the script asserts every drawing fits its column and the page has no sideways scroll at all three layouts; captures `768-2-C01.png`… show whole drawings.
2. Eleven clipped Compare tables at 1280 — any `Compare` containing a table with three or more columns now stacks (`.sm-compare:has(.sm-table th:nth-child(3))`); F03's table was replaced by the drawing (minor 9). Check: script lists every `.sm-table-scroll` with horizontal overflow at 1280 (none).
3. Decorative colour cycling — `tones[i % 4]` removed from every unit drawing. Units, arrows and readings default to pale neutral (#ded5bf). Colour now means: F01/F03 amber = method A, dashed cyan = method B (after assignment only), white ring = sampled; F31 filled = value 10, hollow = 0; F08/F09 all readings one pale hue; F42/F43 amber Y(1) column, dashed cyan Y(0) column; F13, F15, F17, F28, F48, F50, F58 neutral. GroupTree (F34/F35) keeps per-unit identity hues because each unit's readings share its hue. Captions state each mapping.
4. Section 4 sampling distributions — new `EstimatorSpreadFigure` (job C24b) after `DenominatorTargetFigure`, with a lead sentence before it and a walk-through added to the following paragraph: three rows (raw mean, fixed-N HT, normalized ratio) on one 0–14 score axis, the six pair estimates as dots with area ∝ probability, an amber expectation triangle and ±1 SD bar per row, and the dashed target 6. Values recomputed with Fractions: expectations 5, 6, 27571/5005≈5.51; SDs √3.8≈1.95, √(832/63)≈3.63, ≈2.20; HT estimates span 50/21≈2.38 to 40/3≈13.33.
5. F57 "target 0" — the lab's contrast panel is now its own drawing: a bracket for the bounds −1.25 to 3.75, an amber dot for the current completion, a cyan diamond for the observed-only contrast 3 and a short dashed tick labelled "zero contrast". The script sweeps both sliders to both ends (bounds states captured).

Diagram gaps
1. = finding 4.
2. F50 now draws similar and unlike pairs in two stacked panels on one baseline scale, members labelled U1–U6, gaps 1/1/1 and 11/9/1.
3. F21 is a 6×4 incidence cell grid with a probability bar and value per row and amber column sums π; F25's πᵢⱼ table is a 4×4 cell grid with U1/U2 cells outlined in white and the sign of πᵢⱼ−πᵢπⱼ shown by solid (positive, diagonal) versus hatched (negative) fill. Remaining tables stack below.
4. F07 is a day 0–28 timeline placing the immediate quiz (day 0), the delayed retention test (day 28, amber as the opening question's outcome) and the transfer task.

Minor findings
1. `s_d` → s with a real subscript in prose and practice M. Script scans rendered text for raw `_`, `^`, TeX (only code file names such as `target_weighting_scratch.py` remain, as expected) and asserts "sd²=6/(3−1)=3" renders.
2. Spacing typos fixed at all listed places, plus F17 "7 included / 28 allowed", F39 "Mean, variance: 15, 4.5 / 10, 2", F43 "3-of-6"; πij/πi in practice L hint and solution use real subscripts. Script asserts the old strings are absent.
3. Authoring-history language: prerequisites now say "The thirteen scratch programs use the Python standard library" (13 scratch + 2 library examples counted); "the original covariance calculation" → "the covariance calculation above"; F43 caption no longer says "no reveal gate".
4. "earlier covariance example" now links Random Variables section 7, which contains the same A=10+S+e_A, B=20+S+e_B model.
5. F42/F43/F46 "Assigned" column says Treatment/Control; F46 headers are "Y(0), table 1", "Y(0), table 2", "Y(1), both"; F44 labels use Zᵢ, n₁, n₀.
6. Probability axes: `Law` takes a probability maximum from a nice-step scale; paired laws share it (F15, F29 per state, labelled ticks; F31 and F49 fixed across their modes).
7. F55 now plots the design SD √(24/n−3) (target 1 well separated from 0; the table keeps variances); F48 circles enlarged to r=42 and the Conceal/Blind labels moved beside their paths. Script text-overlap scan: none at any layout or lab extreme.
8. Practice L uses population 0, 2, 4, 10: V̂=2(a−b)² gives 8, 32, 200, 8, 128, 72, mean 224/3; expanded totals 4, 8, 20, 12, 24, 28, expectation 16, total variance 224/3, mean variance 14/3; alternating law totals 8 and 24, known-law variance 64. Recomputed by enumeration; the script checks the answers and setup are absent from the body. No lab uses this population (InclusionWeightsLab is fixed at 2, 4, 8, 10).
9. F03 is a 2×2 grid (sampling chance/chosen × assignment chance/observed) with a population-to-sample drawing in each cell.

Open: none known; independent reviewer to confirm closures and check for regressions.

## Closure (2026-10-21, independent closure reviewer)

Verdict: not closed. One material regression in the new figure C24b; every original finding and diagram gap is otherwise closed.

What I checked:
- I recomputed with Python `-B` and Fractions (`closure/sm/calc.py`). π=(7/10, 3/5, 2/5, 3/10). The expectations are 5, 6 and 27571/5005≈5.5087. The variances are 19/5, 832/63 and 606553029/125250125≈4.8427, so the SDs are 1.949, 3.634 and 2.201. The HT pair estimates run from 50/21≈2.381 to 40/3≈13.333. For practice L, with πᵢⱼ=1/6, V̂=2(a−b)² gives 8, 32, 200, 8, 128 and 72, with mean 224/3. The expanded totals are 4, 8, 20, 12, 24 and 28, with expectation 16, total variance 224/3 and mean variance 14/3. The alternating law's totals are 8 and 24, giving variance 64. Everything matches the page. In C24b the dot positions, the SD bar ends (3.05–6.95, 2.37–9.63, 3.31–7.71) and the merged raw-mean mass at 6 (0.2) are drawn correctly.
- I loaded the rendered page at 1280, 390 and 768 px with 200% root text (`closure/sm/check.js`, `tables.js`; report `report.json`, `tables.json`; captures `<layout>-C##.png`, taken with the sticky lesson tabs hidden). Results:
  - no page overflow and no console errors;
  - no SVG label outside its drawing, and no label overlapping another label;
  - every drawing fits its column at 768 px with 200% text;
  - no clipped table at 1280.
- I moved all 20 sliders to both ends and clicked all 31 buttons at each layout. No new overlap, stroke-through, escaped mark or bad literal appeared. The only "undefined" is prose that explains why HT and the ratio are not defined under Only U1/U2.
- Raw `_`/`^`/TeX scan, excluding code blocks and KaTeX MathML: clean. The only braces are the set notation {U1,U3}/{U2,U4} in practice L's question (an attribute string, which renders in full). `node scripts/find-jsx-comma-text.mjs` on the topic file: clean.
- I opened every practice solution (`practice.txt`). None of practice L's answers or setup (0, 2, 4, 10; 224/3; 14/3; 8, 32, 200; 4, 8, 20, 12; 64; 8 and 24) appears in the body (`body.txt`). InclusionWeightsLab is fixed at 2, 4, 8, 10, so no lab state reaches L.
- I looked at the redrawn figures:
  - F03 (C03): the 2×2 grid follows the stated colour key. Amber means A, dashed cyan means B and a white ring means sampled, and each cell's sample matches its ringed units.
  - F07 (C07): the timeline runs day 0–28.
  - F21 (C21): the 6×4 incidence grid has probability bars and amber π sums.
  - F25 (C25): the 4×4 πᵢⱼ grid has the U1/U2 cells outlined. Hatching is correct for every off-diagonal entry, since each is below πᵢπⱼ.
  - F50 (C50): similar and unlike panels on one scale, U1–U6, gaps 1/1/1 and 11/9/1.
  - F55 (C55): the SD axis runs 0–5, with target 1 clear of 0.
  - F01, F31, F42/F43 and F57: colour now carries the stated meaning.
  - F15, F43 and F49: probability axes are now data-scaled (0–0.2).
  - F57: bracket −1.25..3.75 with the "zero contrast" tick. At both slider ends the marks align with the axis.
  - Every minor-finding string fix is present in the rendered text.

Remaining items:
1. Material: `SamplingMeasurementFigures.jsx:147–149` (`EstimatorSpreadFigure`, C24b). The dashed rose target line runs from y=34 to y=300 through the row labels "Fixed-N HT mean: E 6, SD 3.63" and "Normalized ratio: E 5.51, SD 2.2". This shows at all three layouts (stroke-through scan, and `1280x1-C24b.png`). Required fix: draw the target as one segment per row, under the dots and bar only (about top+12 to top+76), or move the row labels clear of x=6.
2. Minor: C24b prints "SD 2.2" while the other rows print two decimals, and the caption says about 2.20. Use a fixed two-decimal format.
3. Minor: the C25 legend "hatched: below 0" does not name the quantity, but the cells show positive πᵢⱼ. Change it to "hatched: πᵢⱼ − πᵢπⱼ < 0".
4. Minor, already present before the fixes (not a regression): data tables scroll sideways inside their focusable `sm-table-scroll` region at 390 px (19 tables, worst C49 594/335) and at 768 px with 200% text (32 tables, worst C49 1188/396). Consider stacked row cards for tables with four or more columns at narrow widths.

Evidence: scratchpad `conformance/closure/sm/`.

## Corrections follow-up (2026-10-21, after Closure)

1. Material, C24b target line through row labels: the target is now one dashed rose segment per row (top+12 to top+76, under the dots and bar only) plus a short mark on the axis, so it stays clear of the row labels. The caption now says "segments". Check: `check-conformance-corrections.mjs` now tests every label box against every thin drawn line or stroke in every drawing, including all lab extremes. It found no crossings in C24b. The only crossing it found anywhere was an older one in C38: the "Independent" label ran under the bar grid. That label now reads "i.i.d.", and the caption says "independent (i.i.d.) readings".
2. C24b SDs use a fixed two-decimal format: 1.95, 3.63, 2.20.
3. The C25 legend reads "solid: πᵢⱼ − πᵢπⱼ > 0" and "hatched: πᵢⱼ − πᵢπⱼ < 0".
4. Wide tables at narrow widths: when the lesson column is narrower than 40rem (390 px, and 768 px with 200% text), every table with three or more columns becomes labelled row cards (`data-label` on each cell; the header is kept for screen readers). Cells in two-column tables wrap. At 1280 px the tables stay tables. Check: the script now flags sideways overflow of any table at all three layouts and found none, C49 included (`768-2-C49.png`). Long ledgers keep their existing vertical height limit.

Result: 0 findings and 0 console errors at 1280, 390 and 768 px with 200% text, after every slider was moved to both ends and every choice button was clicked. `ledger-row-proposal.json` was regenerated with the same revision (4) and new hashes.

## Closure recheck (2026-10-21, independent closure reviewer)

Verdict: closed (ACCEPT).

What I checked: I reran the rendered-page check (`closure/sm2/check.js`) at 1280, 390 and 768 px with 200% text. At each layout I moved all 20 sliders to both ends and clicked all 31 buttons.
- Page overflow, console errors, label overlaps, labels outside their drawing and label-versus-stroke crossings are all 0, including every lab extreme.
- No table scrolls sideways at any layout.
- The raw-notation hits are only f-strings in code and the set {U1,U3}/{U2,U4}. The only "undefined" is explanatory prose.
- `find-jsx-comma-text.mjs` on the five topic .jsx files: clean.

Each Closure item:
1. C24b: the target is now one dashed rose segment per row, clear of all three row labels (`sm2/1280x1-C24b.png`).
2. C24b: the SDs read 1.95, 3.63 and 2.20.
3. C25: the legend reads "solid: πᵢⱼ − πᵢπⱼ > 0" and "hatched: πᵢⱼ − πᵢπⱼ < 0".
4. Below 40rem, tables with three or more columns become labelled row cards. At 390 px and 768@200% none scrolls sideways (`sm2/768x2-C49.png`).

The C38 "i.i.d." relabel sits clear of the bar grid.

Remaining (minor, not blocking):
- At 768@200% the C49 "Actual within-pair comparisons" card ledger keeps its vertical height limit. It cuts off mid-card at pair 3, directly above the drawing, with no visible scroll cue. Consider dropping the height limit for ledgers of six rows or fewer in card mode.
- The C25 legend's monospace subscripts render with a visible gap (πᵢ ⱼ).

Evidence: scratchpad `conformance/closure/sm2/` (`report.json`, `<layout>-C##.png`, `z-C49.png`).

## Corrections follow-up 2 (2026-10-21, after acceptance)

1. Card mode no longer caps height. When a table is shown as row cards, its scroll box has no height limit and does not scroll (`.sm-table-scroll:has(.sm-table-wide){max-height:none;overflow:visible}`), so all three C49 pairs show in full. Card cells keep normal word wrapping, so numbers such as 18.322 no longer break mid-number. Check: the C49 box's scrollHeight minus clientHeight is 0, and no table cell overflows, at 1280, 390 and 768 px with 200% text.
2. In the C25 legend, the quantity πᵢⱼ − πᵢπⱼ is now set in a proportional font (`tspan.sm-prop`), so the subscripts sit together. Check: computed font family at all three layouts; capture `conformance-corrections/legend-768-2.png` (also `legend-1280-1.png` and `legend-390-1.png`).

The full corrections check was rerun: 0 findings and 0 console errors at all three layouts. `ledger-row-proposal.json` was regenerated with the same revision (4).


## Closure recheck 2 (2026-10-21, independent closure reviewer)

Verdict: **confirmed.** Both minor notes from the previous recheck are closed, and there is no regression.

- **C49 card ledger: confirmed.** At 1280, 390 and 768@200%:
  - no element in C49 scrolls vertically or sideways; the only hits are the screen-reader caption and thead;
  - all three pairs (U1/U2, U3/U4, U5/U6) and all eight blocked-assignment cards render in full;
  - no cell overflows, and numbers such as 1.6667 and 2.3333 do not break (`sm3/c49-strip.png`, `sm3/hi-*-C49.png`).
- **C25 πᵢⱼ legend: confirmed.** The expression is set in a proportional font, and πᵢⱼ shows no gap at any layout (`sm3/leg-sheet.png`).
- **Full rerun:** `sm3/check.js` moved all 20 sliders to both ends and clicked all 31 buttons, at each layout.
  - Overflow, overlaps, labels outside their drawing, stroke crossings and console errors are all 0.
  - The raw-notation hits are the same as in the accepted run.
  - The "undefined" hits are explanatory prose only, including the C22 "Only U1/U2" state.

Evidence: scratchpad `conformance/closure/sm3/`.
