# Random Variables, Expectation & Covariance — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd (lesson files unmodified in the working tree). Reviewer: independent.
Verdict: material improvements

Evidence:
- Rendered page: http://localhost:4795/learn/topic/random-variables-expectation-covariance.
- Captures: every `figure` at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. That is 52 figures per layout: 42 static figures plus 10 labs, each lab at its default state.
- Automated scans: a text-box overlap/overflow scan and a rendered-text scan.
- Scratch folder: `conformance/batch12/random-variables-expectation-covariance/`, with sheets `sheet-desk-0*.png` and the per-figure `tab200-F*.png`.
- Python `-B` recomputation: `conformance/batch12/r.py`.
- Lab ranges were read from `RandomVariableFlowLabs.jsx`. Programme outputs were read from `src/learn/data/random-variables-examples.js`.

## Material findings
1. [D] Practice answers are on the page before or beside the exercises (failure mode 16):
   - **5** (θ+S+e model; variances 9, 1, 4; a=4/5; 49/5; B−A variance 5) is worked verbatim at `random-variables-…jsx:215` and drawn in `CalibratedEstimandFigure`, whose curve has its minimum marked at 4/5.
   - **6** (all off-diagonals −0.8, giving −1.8) is worked at `:231` and drawn in `InvalidPsdFigure`.
   - **7** (masses 3/4 and 1/4; means 2 and 6; variances 1 and 9; total 6; "9 exceeds 6") is worked at `:289` and drawn in `SubgroupCounterFigure`.
   - **4**: the `dice` programme is placed directly after the exercise, outside the disclosure. Its displayed expected output prints "means: 7 0 / variances / covariance: 35/6 35/6 0 / 1/36 1/216", and its interpretation says the variables are dependent.
   - **8**: `SquaredUniformLab` endpoints run 0–100 hundredths, so the interval [.04, .49] can be set and the lab shows probability 1/2.
   - **10**: the copied mode of `SampleMeanLawLab`, with success probability 25%, shows variance 0.1875 (the answer is 3/16, and n does not matter).
   - **9**: `ParetoThresholdFigure` uses α=1.8, the practice value, and tabulates "finite" for k=1 and divergence for k=1.8 and 2.5. The prose example uses α=3/2.

   Fix:
   - 5: change the exercise to variances 4, 1, 9, so a=9/10.
   - 6: use off-diagonals −0.6 on a four-variable matrix.
   - 7: use masses 2/3 and 1/3, means 1 and 4, variances 4 and 16.
   - 4: move the `dice` example inside the solution disclosure.
   - 8: use endpoints off the lab's hundredths grid, e.g. P(1/9≤U²≤4/9)=1/3.
   - 10: use p=2/5.
   - 9: change `ParetoThresholdFigure` to α=3/2 to match the prose.
2. [C] The basic object, a random variable as a many-to-one function, is never drawn as one. `OutcomeMappingLab` (F01), `PreimageFigure` (F02) and the map half of `GroupingFigure` (F04) draw four parallel arrows to four separate value labels, so TH and HT point at two different "1" nodes. `NonlinearAverageFigure` (F09) does the same: −1 and +1 go to two separate "1" nodes, and `NonlinearWitnessFigure` (F25) repeats it. The lesson's key sentence at `:50` ("collect *every* outcome that X sends to 1") and the PMF definition depend on several arrows converging on one value. That convergence is never visible. Fix: in every outcome→value map, draw one node per distinct value. Draw TH→1 and HT→1 as two arrows into a single "1" node and label it "1/4+1/4=1/2". Keep each arrow's own mass label, and outline the preimage set for X≤1 in amber.
3. [E] At 768 px with 200% text, 35 of 52 figures scroll horizontally inside the figure (`rv-scroll`, e.g. F19 1025/396, F43 1043/396, F45 1223/396). At 390 px, 23 do. The tables inside figures are the main cause: F26 shows only "sign s / sign e / sign f" with the A, B and output columns cut off (`tab200-F26.png`). Even at desktop, the `CancellationFigure` (F51) "Exact" column is clipped at "10²⁴". Inside the same figures the SVG labels render at about a third of the prose size at 200%. The skill says to recompose rather than scroll. Fix: at narrow widths, stack the exact-value tables as label/value lists or move them into the accessible text equivalent. Give the SVG labels a minimum rendered size.
4. [E] Notation is shown as source text (failure mode 18):
   - prose: `I_A` (`:97`), `p_X(x)p_Y(y)` (`:156`), `Σ_xΣ_y` and `p(x,y)` subscripts (`:159`), `e_A`, `e_B` (`:198`, `:220`, practice 5), `μ_X`, `μ_Y` (`:183`, `:239`, `:354`), `f_X` (`:295`), `s_XY` (`:353`);
   - SVG/caption text: `αx^(k−α−1)` in the F43 caption;
   - spacing faults: "targetθ" and "preservesθ" (`:215`), "(a −4/5)", "0 toε", "adds(x −newMean)", "at(0,4)", "preimages are[−.7,−.2]", "section8", "MIT6.041", "NumPy2.3", "pages242–243".

   Fix: use Unicode subscripts (I_A → 1_A or I with a subscript A; μ_X → μₓ; e_A → e_A in KaTeX), and correct the spacing.

## Diagram and illustration gaps
1. Many-to-one outcome map and preimage grouping. See material finding 2.
2. Covariance as signed rectangles. `CenteredProductFigure` (F21) is two columns of 1-D arrows; the quadrant picture appears only inside `CenteredCovarianceLab` (F23), and then for one selected outcome at a time. Proposed drawing, placed at `:163` before the formula: two small scatter panels for the matching and opposite laws. Draw dashed mean cross-hairs through (μ_X, μ_Y). From each point draw a rectangle to the mean point: amber fill for a positive product (quadrants I and III), rose dashed for a negative one. Label each rectangle with its area × p (1/3, 0, 1/3, then −1/3, 0, −1/3), and print the sum, "Cov = 2/3", under each panel.
3. (minor) Shared-noise lab (`SharedNoiseLab`, F26). At default settings the output PMF occupies about 10% of a fixed −41…41 frame, so the variance comparison cannot be seen. The lab also has four sliders. Show the eight outcomes as an A–B scatter, as `LinearMapFigure` already does, with the averaging direction (1/2, 1/2) and the difference direction (−1, 1) drawn as projection lines. Keep the amplitude controls and drop the B coefficient (let a set 1−a or a preset pair).
4. (minor) `WeightedCauchyFigure` (F24) draws the three weighted coordinates as unlabelled vertical arrows on three separate stubs. The dot-product reading is not visible. Draw the two 3-component vectors as bars side by side per coordinate, with the products labelled.

## Minor findings
1. [B] The shared-noise labels use different symbols from the prose: F26 and F27 write "A = 10 + 2s + 1e" and "B = θ+S+f", while the text uses S, e_A and e_B. Use one set of names.
2. [B] Several figures sit before the paragraph that introduces their objects without a lead sentence: `GroupingFigure` (`:49`) comes immediately after the H2, `WeightedBalanceFigure` (`:76`) appears before its law is stated, and `DatasetStatisticFigure` (`:331`) likewise. Add a one-line lead naming what to look at.
3. [C] `GroupingFigure` (F04) pairs a "1 total mass" strip with a duplicate of the F01/F02 outcome map. One of the two is enough.
4. [E] Sentence labels sit inside boxes-with-arrows in `DenominatorTargetFigure` (F50: "different targets, same observed rows"). The signed-contribution rulers repeat as near-identical 1-D rows in F10, F16, F21, F29, F34 and F49. The overlap scan flags their "signed contribution" headings colliding with the first row label.
5. [E] The joint-law lab readouts use rounded decimals (0.333, 0.3333) where the prose uses 1/3.
6. [B] The Sources annotations are mostly learner-facing. Some page-range detail ("article pages242–243", "equations 288–291") is reference metadata and is fine.

## Verified clean
- Coverage: all blueprint outcomes are taught with traced finite cases:
  - outcome/random-variable/realization distinction, pushforward PMF, CDF with endpoint conventions;
  - expectation, LOTUS, linearity without independence, indicators, variance and affine rules;
  - the squared-loss optimum, joint/marginal/conditional tables, the independence witness;
  - covariance, correlation and its undefined case, the Cauchy–Schwarz bound, zero covariance with dependence;
  - the variance of combinations with shared noise, the covariance matrix with PSD and its counterexample, AΣAᵀ;
  - total expectation, variance and covariance; conditional-mean optimality;
  - densities, the mixed law, the two-branch transform; Cauchy and Pareto moment existence;
  - Var(X̄) with all pair covariances, the binomial law, Chebyshev, the n−1 derivation, Welford.
- Numbers recompute:
  - −2/0/3 law: mean 1/4, variance 51/16, E[X²]=13/4; the affine map gives 19/2 and 51/4.
  - Shared noise: means 10 and 20, variance 5, covariance 4, average 9/2, difference 2.
  - Calibrated 49/5; total covariance 3 and total variance 5; affine risk 2/9.
  - P(.04≤U²≤.49)=1/2; Var(U²)=4/45; Pareto α=3/2 mean 3.
  - Practice 12: −1/4, 7/16, 1/5.
- Necessary conditions are kept: integrability for linearity; positive-mass rows for conditioning; finite second moments for covariance; σ>0 for correlation; joint Gaussianity for zero-covariance independence; iid plus finite moments for the n−1 unbiasedness; a principal value is not a mean.
- Many core ideas are drawn as objects: joint grids, the balance line with a μ pivot, the probability tree for the tower property, the preimage strips for U², the density area, the binomial arrangements, the covariance array. Labs open live with no prediction gates. No page-level overflow and no console errors at any layout. No green/olive. Scratch programmes plus NumPy/SciPy comparisons are present, and every practice item has a hint and a reasoned solution.

## Corrections

Applied 2026-10-21 by the topic author (not independent review). Files changed: `src/learn/data/topics/random-variables-expectation-covariance.jsx`, `src/learn/components/lesson-labs/RandomVariableFigures.jsx`, `RandomVariableDrawings.jsx`, `RandomVariableFlowLabs.jsx`, `random-variable-flow.css`, `src/learn/data/random-variable-library-examples.js` (interpretation spacing only). Models, programmes and their outputs are unchanged.

Checks (kept in the local topic folder `docs/teaching/math-foundations-reading-flow/random-variables-expectation-covariance/`):
- `check-practice-leaks.mjs`: searches every task's answers and setup phrases in the body, all figure/lab source and every programme's question, code, output and interpretation; sweeps the shared-noise, conditional, squared-uniform, sample-mean and joint-law labs over their full control grids for states that reproduce tasks 3, 5, 7, 8 and 10; asserts the dice programme sits inside task 4's solution; recomputes every changed answer with exact fractions. Result: pass.
- `check-conformance-corrections-browser.cjs` (Playwright, Edge): every figure at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, practice disclosures opened; page overflow, figure/inner horizontal scroll, SVG label overlap/outside, smallest SVG label relative to prose, raw `_ ^ { }`/TeX, literal `undefined/null/NaN/Infinity` in figure readouts, missing-space patterns, console errors, and a sweep of every lab range (min, max, midpoint) and select option at desktop and phone. Final result (`conformance-corrections/browser-report.json`): overflow 0, scrolling figures 0/52 at all three layouts, raw notation 0, literal words 0, missing spaces 0, label overlaps 0, console errors 0, sweep problems 0. (Correction, see the follow-up below: the 0.97 figure compared label box height with prose font size; measured as rendered font size the smallest label is 23 px against 32 px prose, 0.72×, at 768@200%, and 16–17 px against 16 px at desktop/phone.)
- `node scripts/find-jsx-comma-text.mjs` on the four changed .jsx files: no findings. Screenshots of every figure at each layout were inspected for the changed figures (scratch `rv-fix/r3/`).

| Finding | Resolution |
| --- | --- |
| M1 practice leaks | 3: X uniform on −2,−1,1,2 with Y=\|X\| (witness 1/8). 4: `dice` programme moved inside the solution disclosure. 5: thermometers, variances 4, 1, 9 → a=9/10, 49/10, B−A variance 10. 6: four channels, off-diagonals −0.6 → −3.2 (bound −1/3 noted). 7: regions with masses 2/3, 1/3, means 1, 4, variances 4, 16 → mean 2, total 10. 8: U on [−3,3], P(1≤U²≤9/4)=1/6, E[U²]=3 (outside the lab's U range). 9: claim sizes, α=7/4; `ParetoThresholdFigure` now uses α=3/2 (orders 1, 3/2, 2; finite limit 3) to match the prose. 10: a copied reading equally likely 2, 4, 9 → 5, 26/3, 0 (no Bernoulli lab state reaches it). |
| M2 many-to-one map | `MappingDrawing` redrawn as a function: outcomes in a row, one arrow per outcome with its own mass, one node per distinct value on a value line, node labelled with the added masses (e.g. 1/4+1/4 = 1/2). Preimage of X≤1 outlined in amber, excluded route dashed cyan (F02). Used in F01, F02, F09, F25, F44. |
| M3 scrolling / label size | Tables restack as label/value lines in containers narrower than 40em (all tables at 390 and 768@200%); tables removed from side-by-side panels; SVG drawings capped at 25rem; SVG label size grows with root text (15→19 user units). Scrolling figures 0 at all layouts (was 23 at 390, 35 at 768@200%). |
| M4 notation and spacing | All listed subscripts rendered with `<sub>` (prose, practice, table headers) or SVG `tspan` (labels); F43 caption uses a superscript; all listed spacing faults fixed, plus spacing in the library-programme interpretations. |
| Gap 1 | As M2. |
| Gap 2 covariance rectangles | `CenteredProductFigure` (F21) is now two scatter panels with mean cross-hairs and rectangles to the mean point (amber filled positive, rose dashed negative), each labelled ±1/3 or 0, Cov = ±2/3 under each panel; placed before the formula. The same rectangle drawing replaces the rulers in F25 and F34. |
| Gap 3 shared-noise lab | `SharedNoiseLab` is now an A–B scatter of the eight outcomes with the averaging (½,½) and difference (−1,1) directions through the mean and dotted projections onto the selected one; controls reduced to shared amplitude, local amplitude and an average/difference choice; Var(A), Cov, Var(½A+½B), Var(B−A) shown exactly; table and readouts below the controls. |
| Gap 4 weighted Cauchy | F24 draws a and b as side-by-side bars per coordinate with each product labelled, for matching and Y=X². |
| Minor 1 symbols | S, e_A, e_B used in the lab, F27, F28 captions, tables and prose. |
| Minor 2 figure order | Lead sentences added before F02, F03, F04, F07, F08 (law now stated before the lever), F09, F10, F11, F14, F16, F17, F19, F24, F25, F29, F33, F34, F36, F37, F38, F42, F43, F44, F48, F49, F52; duplicated sentences after them trimmed. |
| Minor 3 duplicate map | `GroupingFigure` is now outcome strips flowing into value strips (pushforward), with no second copy of the map. |
| Minor 4 sentence boxes and rulers | F50 redrawn as the numerator 14/3 laid out as its three squared residuals, then cut into 3 parts (14/9) and 2 parts (7/3). The repeated signed-contribution rulers are gone: F08 and F16 use a tip-to-tail running sum, F10 stacked per-outcome arrows, F21/F25/F34 signed rectangles, F29 a matrix cell grid, F49 residual arrows on the number line; the heading collision no longer exists. |
| Minor 5 rounded readouts | Readouts and tables print exact fractions when a value equals one with denominator ≤64 (1/3, 2/3, 9/2); decimal fixtures (the .3/.2/.1/.4 grid, the squared-uniform endpoints, binomial masses) stay decimal to match the prose. Literal "undefined"/"null" readouts replaced by "not defined". |
| Minor 6 Sources | Annotations rewritten as learner-facing descriptions ("selected", "both content pages" removed), spacing fixed, missing `target`/`rel` added; page ranges kept. |

Still open: `scripts/verify-random-variables-models.mjs` and `-independent.mjs` pass their JavaScript assertions but then fail because the local `scratch/lesson-tools/Scripts/python.exe` environment is absent (environmental, unrelated to these edits; models and programmes are unchanged). At 768@200% the shared-noise scatter remains a compact equal-scale plot and its eight-row table stacks into a long list; both are legible. Practice 12 reuses the body's 3/8, 1/2, 1/8 law by design (a programme-modification task); its answers are a shift of the body's numbers and were left as the reviewer recorded them.

## Closure (2026-10-21, independent closure reviewer)

Verdict: not closed. One material defect class remains. In three redrawn figures a line runs through a label. Every original material finding, diagram gap and minor finding is otherwise closed.

What I checked:
- Rendered page at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. I captured all 52 figures at each layout. Scans covered overflow, raw notation, literal words, label overlap, labels outside their drawing, label-versus-stroke crossings and inner horizontal scroll. Each layout also had a sweep: all 18 sliders to both ends, all 10 buttons and every option of the 5 selects. Results:
  - page overflow 0 and console errors 0 at every layout;
  - no label overlaps and no label or mark outside its SVG;
  - no table or drawing scrolls sideways (the only hits were the visually hidden screen-reader `thead`);
  - the sweep added no new problems.
  - Raw notation: the only hits outside code blocks are the full set {TH,HT,HH}.
  - Literal words: "undefined" appears only in prose that explains it and in programme output ("undefined groups: 0").
- `node scripts/find-jsx-comma-text.mjs` on the four topic .jsx files: clean. `python -B scripts/verify-random-variables-native.py`: pass (maximum absolute error 5.8e−11).
- I opened and read all 13 practice solutions. The answers and setups of tasks 3–10 (9/10, 49/10, B−A variance 10, −3.2, 2/3 and 1/3 regions with total 10, 1/6 and E[W]=3, α=7/4, and 2, 4, 9 → 5 and 26/3) do not appear in the body, captions or programme output. The dice programme is inside task 4's solution. The shared-noise lab gives eA and eB one common amplitude, so it cannot reach task 5's 1 and 9. I recomputed tasks 2, 3, 5–10 and 12, plus the Pareto α=3/2 cutoffs (2.0513, 2.7, 3.4539, 6.9078, 6.4868, 27), the shared-noise readouts (5, 4, 9/2, 2), the F24 products (±1/9, ‖b‖²=2/9) and the F50 residuals (16/9, 1/9, 25/9 → 14/3, 14/9, 7/3). All are correct.
- I inspected the redrawn figures:
  - MappingDrawing in F01, F02, F09, F25 and F44: one node per value, converging arrows, added masses, and the amber preimage outline in F02.
  - F04: strips into value strips.
  - F21: two signed-rectangle panels with Cov ±2/3.
  - F23 lab, F24 paired bars, F26 A–B scatter with projections, and F34 rectangles (±1/2).
  - F50 cut bars: the clipped "1" of "14/9" in the element capture is a capture artefact. It renders whole in page context.
  - Readouts print exact fractions.

Remaining items:
1. Material: lines run through labels in three redrawn figures (scan, `rv/1280x1-C09.png`, `C10.png`, `C25.png`; zooms `z-C09.png`, `z-C10-C33.png`, `z-C25b-C11.png`).
   - F08 `WeightedBalanceFigure` (job C09): the dashed 0 reference line runs through "¼ × 3 = 3/4" and the end of "¼ × (−2) = −1/2". At 768@200% it also touches "½ × 0 = 0".
   - F09 `NonlinearAverageFigure` (C10): the diagonal −1 → 1 arrow runs through its own "1/2" mass label.
   - F25 `NonlinearWitnessFigure` (C25): the diagonal −1 → 1 arrow runs through its "1/3" mass label.

   Fix: in `MappingDrawing`, place the mass label beside a diagonal arrow (offset along the arrow's normal), or start the arrow below the label. In F08, stop the reference line short of each row label, or right-align the labels clear of x=0.
2. Minor: further strokes touching labels.
   - F43 (C43): the k = 1 curve passes through its "k = 1" label.
   - F25: the ±1/9 labels sit on the rectangle top edge (haloed, legible).
   - F33 `TowerPartitionFigure` (C33): the −3 and 1 arrows graze "p 1/4" (pre-existing).
   - F10 (C11) at 768@200%: the "sum" divider touches "2/3".
3. Minor: at 768@200% the smallest SVG label is 23 px against 32 px prose, a ratio of 0.72 (`rv/sizes.js`), not the 0.97 the Corrections record. It is legible. Correct the record or raise the minimum.
4. Minor: in F02 and F44, "The white ring marks the realized outcome …" appears twice, in the note and again in the caption. Practice 13 prints ".01V and 20mV"; it should read ".01 V and 20 mV".

Evidence: scratchpad `conformance/closure/rv/` (`check.js`, `report.json`, `summ.py`, `sizes.js`, `practice.txt`, `body.txt`, `<layout>-C##.png`, `z-*.png`).

## Corrections follow-up (after closure)

Applied 2026-10-21 by the topic author. Files: `RandomVariableDrawings.jsx`, `RandomVariableFigures.jsx`, the topic `.jsx` (practice 13 spacing).

| Closure item | Resolution |
| --- | --- |
| Material: lines through labels (F08, F09, F25) | `MappingDrawing` prints each outcome's mass directly under its outcome and starts the arrow below that label, so no arrow can pass through a mass label, even when arrows cross (the `Coins agree` rule). The value line is drawn as segments between value nodes. The F02 preimage outline now encloses the outcomes and their masses. In `SignedChain` (F08, F16) the zero reference is two short ticks (at the "0" label and at the axis) instead of a line through the rows, and label placement uses the room on each side; F08's range widened to −0.8…1.05 so "¼ × 3 = 3/4" sits right of its arrow. |
| F43 curve through "k = 1" | Curve names moved into a reflowing key under the plot (amber solid k = 1, cyan dashed k = 3/2, rose solid k = 2). |
| F25 ±1/9 on a rectangle edge | Labels placed above the thin rectangles (`labelAbove`). |
| F33 arrows grazing "p 1/4" | "p 1/4" now sits under each Y value, left of where the arrows start; scene enlarged. |
| F10 divider touching "2/3" | Totals now sit above their white dots, clear of the divider. |
| F02/F44 repeated white-ring sentence | Removed from under the drawing; F02's caption carries the full sentence. |
| Practice 13 ".01V and 20mV" | Now ".01 V and 20 mV". |
| Label size record | Corrected above: 0.72× at 768@200% (23 px vs 32 px), legible; the minimum was not raised. |

Check: `check-conformance-corrections-browser.cjs` now tests every label's glyph box against every painted stroke (lines, arrows, arrowheads, curves, paths, polygon and rectangle edges, dotted connectors; the plot clip is respected; only the background grid is excluded), sampled every 1.5 px in screen coordinates, at all three layouts and in the full control sweep (now also at 768@200%). Final run (`conformance-corrections/browser-report.json`): crossings 0, label overlaps 0, labels outside 0, overflow 0, scrolling figures 0, raw notation 0, literal words 0, missing spaces 0, console errors 0, sweep problems 0 at 1280, 390 and 768@200%. `check-practice-leaks.mjs` and `find-jsx-comma-text.mjs`: pass. Screenshots of F02, F08, F25 and the other changed figures were inspected (scratch `rv-fix/r7/`).


## Closure recheck (2026-10-21, independent closure reviewer)

Against the production build at http://localhost:4795, at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. Scratch: `conformance/closure/rv2/` (the `check.js` rerun, `report.json`, `<layout>-C##.png`, the sheets `d1.png`, `d2.png`, `t1.png`, `t2.png` and `t3.png`, `practice.txt` and `body.txt`), plus a rerun of `rv/sizes.js`.

Verdict: **closed (ACCEPT).**

- **Material: lines through labels in F08, F09 and F25: closed.**
  - F08: the zero reference is now two short ticks. "¼ × 3 = 3/4" sits right of its arrow tip, and "½ × 0 = 0" is clear at 768@200%.
  - F09 and F25: each mass prints under its outcome, with the arrow starting below it, so no arrow crosses a mass label.
  - The stroke-through scan finds 0 crossings at 1280 and 390. At 768@200% its only hit is the background grid behind "p·Y" in C11, which the scan excludes.
- **Minor findings:**
  - F43: closed. The curve names are in a key under the plot.
  - F25: closed. The ±1/9 labels sit above the rectangles.
  - F33: closed. Each "p 1/4" sits under its Y value, clear of the arrows.
  - F10: closed. The 2/3 totals sit above their dots, clear of the "sum" divider.
  - F02/F44: closed. The white-ring sentence appears once, in the caption.
  - Practice 13: closed. It reads ".01 V and 20 mV".
  - Label-size note: confirmed. At 768@200% the smallest label is 23 px against 32 px prose (0.72×). At desktop and phone it is 16.1–16.8 px against 16 px.
- **Regression:**
  - At each layout: page overflow, console errors, label overlaps and labels outside their drawing are all 0. The sideways hits are the screen-reader `thead` only.
  - The control sweep (18 sliders to both ends, 10 buttons and 5 selects) adds nothing new at any layout.
  - The raw-notation hits are code and {TH,HT,HH}. The literal-word hits are explanatory prose and programme output.
  - All 13 practice solutions were opened.
  - `find-jsx-comma-text.mjs` on the topic .jsx files: clean.

No remaining items.
