# Algebra, Functions, Exponentials & Logarithms — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/algebra-functions-exponentials-logarithms.
- **Captures:** all 38 SVG drawings and labs were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` and inspected as contact sheets. Labs and the checkpoint were also captured with their controls.
- **Rendered text:** the full learner text was extracted with every disclosure open; code and KaTeX were excluded. It was used for the joined-word and leak scans.
- **Numbers:** Python `-B` recomputed 6.025685, 298.5984/358.31808, 4.818842, 25.3125/18.984375, 5.283854, 109.85/185.6465/241.34045, √13 ≈ 3.60555, 2/7, 3.106284, ln 1.2 = 0.182322 and (1 + 1/4)⁴ = 2.4414. All match.
- **Scratch:** `conformance/batch11/al/`.

## Material findings
1. [D] Two practice tasks are answered on the page (failure mode 16).
   - **Practice “Read the ruler and the reference”:** both halves leak.
     - `ReferenceRulerFigure` (`AlgebraFunctionsFigures.jsx`, the §10 figure before “An ordinary linear axis…”) prints “arithmetic midpoint 505” and “Geometric midpoint: √(10×1000) = 100” for exactly the asked pair 10 and 1000.
     - `algebra-functions-exponentials-logarithms.jsx:190` states “an increase from 2 milliseconds to 8 milliseconds gives ln 4 whether times are represented in milliseconds or seconds”, which is the second question word for word.
   - **Practice “Find where a quadratic is allowed”** (x² + 4x − 5): `QuadraticLab` allows h from −2 to 4 and k from −9 to 4 in steps of 0.5 (`AlgebraFunctionsLabs.jsx:153–154`). h = −2, k = −9 is reachable, and the lab then prints the vertex (−2, −9), the expanded form x² + 4x − 5 and the roots −5 and 1.
   - Fix: give the ruler figure a different pair (1 and 100, midpoint 10), or change the practice to 2 and 2000. Replace the ms/s sentence's numbers (3 ms → 12 ms). Change the practice quadratic to one whose vertex the lab cannot reach (x² + 10x + 16, vertex (−5, −9)), or narrow h to [−1, 4].
2. [E] Seventeen joined words reach the learner. The rendered text contains:
   - in §3: “at or below5”, “subtract4”, “divide by−2”, “gives4≤10”, “gives12≤10”;
   - in §8: “such as2ˣ”, “A−20% change”, “A−100% change”;
   - in §10: “logarithms:1,10,100,1000”;
   - in practice: “n can be0”, “a40% rise”, “A40% fall”, “Only√13”, “is√(3x−6)”;
   - in Sources: “2e,1.1”, “functions1.3”, “SymPy1.14.0”.
   - Some change the reading for a beginner: “A−20% change” reads as “A minus 20 %”, and “by−2” hides the sign being divided. These are in the source (`…logarithms.jsx:72, 152, 153, 187, 206, 208, 210, 211, 219, 223, 224`).
   - Fix: restore the spaces. Run the repository's joined-word scan over this file's rendered text.

## Diagram and illustration gaps
1. **The logarithm as a function (§9, the lesson's destination).** The log is drawn only as a ruler correspondence (`LogRulerLab`) and as exponent arithmetic (`LogProductFigure`). Its graph is never shown. The domain rule the prose stresses (“a real logarithm has no value at 0 or at negative inputs”), the vertical asymptote and the inverse relationship therefore have no picture. `InverseReflectionFigure` reflects only the line 2x + 1. Proposed drawing, after the definition `log_b y = x ⇔ bˣ = y` and before `LogRulerLab`: equal-scale axes from −3 to 8, with y = 2ˣ in amber and y = log₂x in cyan dashed, mirrored across a dotted y = x. Mark the matched points (3, 8) and (8, 3), and (0, 1) and (1, 0), joined by perpendicular dotted segments to y = x. Shade the forbidden region x ≤ 0 for the log with the label “no real log”. Add a second state or panel for base ½ showing the decreasing pair. This is the field's canonical picture of the topic.

## Minor findings
1. [C] `InequalityRangeFigure`'s caption apologises: “The first solution ray continues beyond the displayed right edge.” Draw an arrowhead on the ray (x ≥ −3) instead and delete the sentence. The skill treats an apologising caption as a failed figure.
2. [C] `EquationStepsLab` has seven controls: three coefficient fields, an operation slider and three buttons. Its pans are empty outlines that never carry the quantities, so the “balance” does not show what is removed. Reduce the controls to the step slider plus one coefficient choice. Draw 3x + 6 as three x-tiles and six unit tiles that disappear in step 1 and split into three groups in step 2, reusing `ExpressionAnatomyFigure`'s tiles.
3. [C] `GrowthScaleLab` repeats its drawing as a nine-row table under the controls. The skill asks to drop tables that repeat the drawing. Keep the readout sentence and move exact values to an accessible text equivalent.
4. [B] Process language reaches learners:
   - “The area fixture uses x≥3…” (`:112`) and “Replace the rational fixture…” (`:133`);
   - lab notes such as “These are calculated models”, “Plot bounds are named and change with the target” and “The axes stay fixed and contain every supported vertex and root” (`AlgebraFunctionsLabs.jsx:157, 179, 233`).
   - Fix: “the area picture”, “the rational example”, and delete the notes that describe the implementation.
5. [B] The code commentary repeats complexity and precision caveats after nearly every programme. Examples: “Exactness does not mean constant cost…” (`:47`), “The solver uses a bounded number of arithmetic operations…” (`:78`), “These fixed scalar functions use a constant number of operations…” (`:106`) and the retry-cost notes (`:195`). State the exact-versus-float caution once in the §1 code note and remove the repetitions (skill: say each caution once).
6. [B] The shared opening has prerequisites and the section index but no first-pass route. Add one sentence naming the core path (§§1–9) and that §10 is application.
7. [E] `QuadraticLab`'s readout prints “y = (x − (3))² + (−4)” and “x² + (−6)x + (5)”. Format the signs: “(x − 3)² − 4”, “x² − 6x + 5”.
8. [E] In the §1 percentage figure at 1280 px, the 40 and 50 tick labels collide, so 40 is pushed below the axis. On every plot the origin tick “0” sits on a second row below the other x ticks. Offset the percentage labels, and align the origin label with the other ticks.
9. [D] The end practice “The missing algebraic answer” repeats (x² − 9)/(x − 3), whose domain answer is already in the solution of the §6 in-body practice. Use a different hole, for example (x² − 16)/(x + 4).
10. [C] The `Checkpoint` blocks render as a filled panel. The skill asks for a plain sentence with an answer disclosure.

## Verified clean
- **Coverage:** the topic runs from signed quantities to floating-point log1p in reading order. Each step is bridged from the previous section (“An equation found the input for one requested output…”, “Reversing a square depended on its branch…”), with necessary conditions intact: a ≠ 0, b > 0 with b ≠ 1, y > 0, r > −1, the cancellation domain, ln(x²) = 2 ln|x|, and the |a| step in the quadratic formula.
- **Foundational drawings:**
  - number-line moves and distance;
  - fraction pieces and products (HTML piece strips);
  - percentage reference bars on one scale;
  - operation trees;
  - inequality ranges and the two-equation intersection/coincident/parallel views;
  - function anatomy with table and graph;
  - the piecewise fee;
  - composition pipelines with domains;
  - inverse reflection;
  - the completed-square area;
  - the rational hole versus extension;
  - candidate checking;
  - power factors and the root branch;
  - additive versus multiplicative growth on one scale;
  - subdivision, the log product, semilog/log-log families, the reference ruler and the retry sum;
  - precision loss.
- **Labs:** they show results immediately with no prediction gate. Function, composition, inverse, quadratic, growth, log-ruler and crossing labs have one or two controls plus Reset under the drawing. The rate and target menus exclude the practice values (no −25 %, no 0.25× target, no 1.3 multiplier).
- **Colour:** amber marks the active rule or result and cyan dashed the comparison, and each is keyed in text under the plot. No green or olive appears.
- **Rendering:** page width equals the viewport at all layouts, there are no console errors and no raw TeX. Superscripts render.
- **Practice:** 12 end tasks plus two in-body checks, with hints and explained solutions. Every stated number recomputes.

## Corrections

Corrected 2026-10-20 by the topic author (not independent). Files changed: `src/learn/data/topics/algebra-functions-exponentials-logarithms.jsx`, `src/learn/components/lesson-labs/AlgebraFunctionsFigures.jsx`, `src/learn/components/lesson-labs/AlgebraFunctionsLabs.jsx`, `src/learn/components/lesson-labs/algebra-functions-labs.css` and `public/learn-code/algebra-functions-exponentials-logarithms/symbolic_algebra.py` (docstring only, kept equal to the embedded programme). The models and examples files are unchanged. Checks are in the topic folder, which is local: `check-conformance-fixes.cjs` (browser: rendered text, leaks, lab sweeps, geometry and screenshots; result in `conformance-fix-report.json`, screenshots in `paint-conformance-fix/`) and `check-conformance-numbers.py` (recomputes every new number, 26 checks). Both passed on a production build of the final source served at `127.0.0.1:5903`.

### Material findings
1. **Answered practice tasks.**
   - *Read the ruler and the reference* now asks for the halfway reading between 2 lux and 2000 lux on a log axis (√4000 ≈ 63.2456; the arithmetic midpoint is 1001). It also asks whether the natural-log difference of 4 kB and 64 kB files changes in bytes (ln 16 ≈ 2.772589). The ruler figure keeps 10/100/1000 as the worked example. The body's ms/s sentence now uses 3 ms → 12 ms.
   - *Find where a quadratic is allowed* now uses a heater controller with q(x) = x² + 10x + 16 = (x + 5)² − 9. Its roots are −8 and −2, and the allowed range is [−8, −2]. The vertex h = −5 is outside `QuadraticLab`'s h range [−2, 4].
   - Further leaks found by the scan and fixed:
     - *Diagnose a vanishing change* repeated the 1e-16 log1p example from §10's figure and programme. It now asks why a 3×10⁻¹⁷ per-step loss vanishes over a million steps, and how `log1p`/`expm1` keep it (0.99999999997, loss ≈ −3×10⁻¹¹).
     - The §5 checkpoint shared y = 3x − 6 with the composition practice. It now uses y = 4x − 8.
   - Check: `check-conformance-fixes.cjs` searches 46 answer and setup phrases in the body (in-body practice excluded), captions, drawing labels and programme output, and in 642 reachable lab states, including all 351 quadratic states. It found 0 leaks.
2. **Joined words.** All 17 are restored (§3, §8, §10, practice and Sources). Check: the joined-word patterns flag all 17 in the commit 189457cd source. Over the final rendered text they found none.

### Diagram gap
- **The logarithm as a function.** Added `LogFunctionFigure` after the definition and before `LogRulerLab`, with a lead sentence and a walkthrough paragraph after it.
  - Two stacked-on-narrow panels on equal axes from −4 to 9: base 2 (increasing) and base ½ (decreasing).
  - Amber bˣ and cyan dashed log_b x are mirrored across a dotted y = x.
  - Dotted segments join the matched points: (3, 8)/(8, 3) and (0, 1)/(1, 0) for base 2; (−3, 8)/(8, −3) for base ½.
  - The shaded x ≤ 0 region is labelled, and the key reads "Shaded x ≤ 0: no real logarithm".
  - The prose names the inverse relationship, the domain and the behaviour near the vertical axis.
  - Each panel has a text equivalent.
  - Inspected at 1280 px, 390 px and 768 px with 200% text.

### Minor findings
1. **Inequality ray.** It now ends in an arrowhead, and the apologising caption is deleted. Check: the ray-head is present (screenshot `inequality-*`).
2. **`EquationStepsLab`.** It is redrawn as a tile balance: x-tiles and unit tiles in two pans. Step 2 fades the removed b units on both sides. Step 3 splits each pan into a groups and outlines one matching group in amber. The zero-coefficient cases show empty pans (0 = 0) or a ≠ relation (0 = 3).
   - Controls: one equation menu (3x + 6 = 21, 2x + 5 = 13, 0x + 6 = 6, 0x + 6 = 9) and the step slider. The three text fields and three buttons are removed.
   - Check: 2 controls, 12 faded tiles at step 2 and 6 groups at step 3. All 12 states were swept, and screenshots were taken at three layouts.
3. **`GrowthScaleLab` table.** Removed. The readout sentence stays, and the exact whole-period values for both rules are in the plot's accessible label. Check: no table in any lab.
4. **Process language.** "fixture" became "picture"/"example", and the docstring now reads "Substitute each finite answer back into the expression". The implementation notes in `QuadraticLab`, `GrowthScaleLab`, `GrowthCrossingLab` and `FunctionProbeLab` were rewritten for learners. Check: phrase scan.
5. **Repeated code caveats.**
   - The exact-versus-float and digit-cost caution is now stated once, in the §1 code note.
   - Removed the repetitions after the measurement, equations, functions, roots, SymPy, growth, subdivision, doubling and precision programmes.
6. **First-pass route.** Added through the shared opening's `route` slot (`LessonOpeningNote kind="route"`): sections 1–9 are the core path and section 10 is application.
7. **`QuadraticLab` signs.** It now prints, for example, "(x − 3)² − 4" and "x² − 6x + 5". It drops zero terms and unit coefficients, and uses true minus signs. Check: all 351 states are free of "+ (", "+ −", "− −" and "± 0".
8. **Tick labels.**
   - The percentage 40/50 labels are offset left and right on one row.
   - `AlgebraPlot` now puts every x label, including the origin, on one row. When labels would collide, it keeps them in priority order (origin, ends, middle) and omits the colliding label while keeping its grid line.
   - Check: pairwise SVG label-overlap and bounds test on every figure, at all three layouts and in every swept lab state.
9. **Repeated end practice.** *The missing algebraic answer* now uses (x² − 16)/(x + 4) = x − 4 for x ≠ −4. The simplified formula would give −8 there.
10. **Checkpoint panels.** The two checkpoints now render as a plain sentence followed by an "Answer" disclosure, through a topic-local `Checkpoint`. The shared component is unchanged. Check: there are no `div.lesson-check` panels in the body, and 2 `.algebra-checkpoint` elements.

### Other checks
- Rendered text has no raw `_`, `^`, `{}` or TeX outside code.
- The only "undefined" or "Infinity" words are the two mathematical sentences (0/0 is undefined; infinity is an unbounded direction).
- No horizontal scroll at 1280 px, 390 px or 768 px with 200% text.
- No console errors.
- Screenshots looked at: log-function (all three layouts), equation lab (default; steps 2 and 3; the no-solution and every-x cases), inequality, percentage, systems origin ticks, quadratic, growth and checkpoint.

## Closure

Closed 2026-10-21 by an independent closure reviewer (replacing an interrupted one). Verdict: **ACCEPT**. Both material findings, the diagram gap and all ten minor findings are closed, and no material regression was found. Three minor label and accessibility items remain; none blocks closure.

Checked on the shared production build at http://localhost:4795/learn/topic/algebra-functions-exponentials-logarithms at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. Fixed and sticky chrome was made static for the captures.

**Geometry and text.**
- I scanned every figure and lab and captured 37 elements per layout. SVG labels: 0 outside their SVG and 0 overlapping labels.
- Page width equals the viewport, there are 0 console or page errors, and no lab scrolls sideways.
- There is no raw `_`, `^` or TeX in learner text. The underscores found are programme file names.
- The only literal words are the two intended mathematical sentences: 0/0 is undefined, and infinity is an unbounded direction.

**Labs.**
- I swept all 8 range controls through every step and all 7 selects through every option: 178 states at each of the three layouts. That gave 0 labels out of bounds, 0 NaN/undefined/Infinity/null and no overflow.
- `EquationStepsLab`: I checked all 4 equations × 3 steps at each layout. The lab has 2 controls, an equation menu and a step slider.
  - Step 1 shows x-tiles and unit tiles in tray pans. Step 2 fades b units on both sides: 6/6, 5/5, 6/6 and 6/6.
  - Step 3 shows a groups per pan with one amber outlined matching group: 3 + 3 groups, then 2 + 2.
  - The 0x + 6 = 6 case shows empty = empty, "every real x". The 0x + 6 = 9 case shows empty ≠ 3, "no real x".
  - No tile leaves its pan, and the readouts agree with the tiles.

**Checkpoints.** Both render as a plain prompt followed by an "Answer" disclosure. They have a transparent background, no border and no padding, the disclosure is closed by default and opens on click, and there are 0 `div.lesson-check` panels in the body. The §5 checkpoint now uses y = 4x − 8 and its answer x = (y + 8)/4. That does not touch the composition practice, which still uses 3x − 6.

**Logarithm graph (`LogFunctionFigure`).** Inspected at all three layouts.
- There are two panels, stacked on narrow screens, on equal −4…9 axes. Amber bˣ and cyan dashed log_b x are mirrored across a dotted y = x.
- The matched points (3, 8)/(8, 3) and (0, 1)/(1, 0), and (−3, 8)/(8, −3) for base ½, are joined by dotted segments.
- x ≤ 0 is shaded and labelled, and the text key names every encoding. The canonical picture asked for is present.

**Rewritten practices.** Python `-B` with SymPy:
- *Lux:* log₁₀2 = 0.30103, log₁₀2000 = 3.30103, midpoint 1.80103, √4000 = 63.2456 and arithmetic midpoint 1001.
- *kB:* ln 16 = 2.772589 in both units.
- *Quadratic:* x² + 10x + 16 = (x + 2)(x + 8) = (x + 5)² − 9, with solution set [−8, −2].
- *3×10⁻¹⁷:* 1 − r == 1.0 in float64, because 1 − nextafter(1, 0) = 1.11×10⁻¹⁶. The naive route prints 1.0. log1p gives −3×10⁻¹⁷, a million steps give −3×10⁻¹¹, exp gives 0.99999999997 and expm1 gives −2.99999999996×10⁻¹¹.
- *Rational expression:* (x² − 16)/(x + 4) cancels to x − 4, which would give −8 at −4.
- All match the solutions.

**Leak search.**
- I searched every practice answer and setup phrase in the rendered body with disclosures open (practice excluded), in captions and labels, and in the rendered programme text: 2000, 63.2, 4000, 1001, lux, kB, ln 16, x² + 10x, (x + 5)², −8 and −2, 3×10⁻¹⁷, 10⁻¹¹, x² − 16, √13, 5/7, 126, 109.85, 4.818 and 5.2838. There were 0 hits. The −10 hits are axis ticks.
- The body's ms sentence now reads 3 ms → 12 ms. The programmes use 1e-16, not the practice value.
- `QuadraticLab`: of its 351 (h, k) states, none has vertex −5. The only state sharing any feature is h = 1, k = −9 (roots −2 and 4), which is a different quadratic, so it is not a leak.

**Other minor findings.**
- The inequality ray ends in an arrowhead, and the apologising sentence is gone.
- The percentage figure's 40 and 50 labels sit on one row without collision, and every x axis puts the origin label on the tick row.
- The `GrowthScaleLab` table is gone. The `QuadraticLab` readout prints "(x − 3)² − 4" and "x² − 6x + 5".
- The first-pass route is in the opening.

**Evidence.** Scratch `conformance/closure/al/`:
- scripts `check.cjs`, `labs.cjs`, `eq.cjs`, `text.cjs`, `code.cjs` and `nums.py`;
- `report.json`, plus `body.txt`, `aria.txt` and `code.txt`;
- screenshots in `d1280/`, `p390/`, `t768z/`, `eq-d/`, `eq-p/` and `eq-t/`.

Remaining (minor):
1. **`LogFunctionFigure`, base ½ panel.** The cyan dashed log curve runs through the "8)" of the "(−3, 8)" label at every layout, because the curve hugs x ≈ 0 near y = 8. The label remains legible. Fix: reduce the label's `dx` from 10 to about 4, so it ends left of the vertical axis, or move it under the point inside the shaded strip.
2. **`EquationSystemsFigure`, first panel.** The amber line crosses the "1)" of the "(3,1)" label at 1280 px. This is pre-existing. Fix: offset the label up and left (for example dx −14, dy −12) or right of the dashed line.
3. **Joined words in aria-labels (pre-existing).** Several aria-labels have joined words, outside the rendered-text scope of material finding 2. Examples: "Input2 output5", "Cost5 up to distance2", "The point2,5 reflects to5,2", "vertex3 minus4 and roots1 and5", "excludes1,2", "durations1,2,4,8,16 seconds total31" (`RetrySumFigure`, `AlgebraFunctionsFigures.jsx:422`, and the function, piecewise, inverse, quadratic and rational figures). Fix: restore the spaces in the template strings and run the joined-word scan over aria-label text as well.

Closure minor-items recheck (2026-10-21, independent reviewer, production build at http://localhost:4795; 1280, 390 and 768 with 200% text). Verdict: **CONFIRMED.** All three remaining minor items are closed, and no regression was found.
- **Point-label halo.** `text.point-label` is drawn with a 5 px #050505 stroke behind the fill (`paint-order: stroke`). In the piecewise, inverse, quadratic, missing-input and squaring figures the curves are now interrupted behind the labels and no longer run through the glyphs.
- **`LogFunctionFigure`, (−3, 8).** With dx 4, the label ends at the cyan curve at every layout. The halo breaks the curve there, so no stroke crosses "8)".
- **`EquationSystemsFigure`, (3, 1).** The label sits in the wedge left of the intersection, between the amber line and the dashed line, with no crossing at any layout.
- **Aria-labels.** All 174 rendered aria-labels were read. The previously joined examples now read "Input 2, output 5 locates the point (2, 5)", "Two lines intersect at (3, 1)", "Cost 5 up to distance 2, …", "The point (2, 5) reflects to (5, 2) …", "Parabola with vertex (3, minus 4) and roots 1 and 5", "Original graph excludes (1, 2)" and "… durations 1, 2, 4, 8 and 16 seconds, total 31". No joined words remain.
- **Regression scan.** 0 SVG overlaps, 0 labels out of bounds, no page overflow, 0 console errors and no literal undefined/NaN at all three layouts. The lab sweep covered 178 states at 390 and at 768/200 % with 0 problems. `find-jsx-comma-text.mjs` reports nothing. Four display equations scroll inside their KaTeX wrapper at 768/200 %; the label fixes did not touch them.
- Evidence: scratch `conformance/closure/r3/` (`scan-algebra-…txt`, `al/*-F09.png`, `al/*-F27.png`, `al/zoom-*.png`, `al/pts-*.png`, `al/text.txt`, `al/labs390/`, `al/labs768/`).
