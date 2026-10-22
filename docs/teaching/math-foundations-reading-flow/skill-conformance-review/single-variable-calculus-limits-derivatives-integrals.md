# Single-Variable Calculus: Limits, Derivatives & Integrals — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd (lesson files unmodified in the working tree). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/single-variable-calculus-limits-derivatives-integrals. Every `figure` was captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`: 54 per layout, 45 static drawings and 9 labs at their default state. A text-box overlap/overflow scan and a rendered-text scan were also run. Scratch output is in `conformance/batch12/single-variable-calculus-limits-derivatives-integrals/`, with sheets `sheet-desk-0*.png` and `sheet-tab-0*.png`. Python `-B` recomputation is in `conformance/batch12/k.py`. Lab options were read from `SingleVariableCalculusLabs.jsx`, and the library programme from `src/learn/data/single-variable-calculus-library-example.js`.

## Material findings
1. [D] Practice answers appear on the page.
   - **K**: "how much tail area remains beyond B=100 for x^(−3/2)" is the default state of `ImproperIntegralLab` (tail, p=1.5, m=2). That state prints "Finite limit 2, exact omitted amount 0.2". The lead-in at `single-variable-…jsx:342` also states "For power 1.5 the tail has finite limit 2 and missing amount 2/√B". Choosing "Origin" with p=1.5 shows the divergence half of the answer.
   - **G**: ∫₁³ 2x/(1+x²) dx is the integral the SymPy programme evaluates. The programme prints `definite transformed integral: log(5)`, and `:396` says "The rational integral on [1,3] gives ln5 with transformed bounds".
   - Fix: change K to x^(−4/3) with B=1000 (or drop p=1.5 from the lab options and use p=2 as the default), and rewrite `:342` without the 1.5 tail. Change G to ∫₀² 2x/(4+x²) dx (answer ln2), or switch the SymPy fixture to a different rational integrand.
2. [E] Notation reaches learners as source text (failure mode 18). The rendered-text scan found these:
   - `r_g(h)` in the chain-proof deeper section (`:139`)
   - `log_b x = ln x / ln b` in the rules table (`:305`)
   - `x^(1−p)/(1−p)`, `B^(1−p)` and `δ^(1−p)` (`:351–352`)
   - `x^(r+1)/(r+1)` (`:306`)
   - `x^(3/2)` (`:382`, `:384`)
   - `y_next=y+hky` (`:390`)
   - `|h|^(−2/3)` (`:115` and the F13 caption)
   - `1.5^n` (F45 caption)
   - `x^(−1/2)`, `x^(−3/2)` and `height x^(−1.5)` as SVG plot titles (F47, F48)
   - `δ=10^(−m)` and `B=10^m` in the improper lab readout

   Fix: use superscript characters (x⁻¹ᐟ², B¹⁻ᵖ, 10⁻ᵐ, y₊₁ or "next y") or inline KaTeX. A `MathBlock` already exists for the displayed formulas.
3. [C] The chain-rule picture does not show what it is for. `ChainChangesFigure` (F15) and the default of `ChainLocalChangeLab` (F16) are meant to show an input change 0.1 becoming an intermediate change 0.3 and then an output change 2.49. Each change is drawn on its own full-range ruler (−1.5…1.5, −4…6, 0…36). As a result the three highlighted segments are about 11, 10 and 23 px, and their two endpoint dots overlap (desk `sheet-desk-02.png`, F15). The ×3 and ×8 stretching is invisible, so the reader has to take it from the text readout. `ZeroInnerChangeFigure` (F17) has the same structure, and its caption concedes that the "lengths cannot be compared". Fix: draw each stage as a local magnifier window of the same physical width. Show the change as a labelled bracket ("0.1", "0.3", "2.49") between the two points. Put stretch arrows between the windows: "×g′(1)=3" and "×f′(4)=8 (actual ×8.3)". The full rulers can stay as small context strips above each window.

## Diagram and illustration gaps
1. Chain-rule magnification. See material finding 3.
2. (minor) `RadianSqueezeFigure` (F18), the canonical squeeze picture. The three nested regions, the height sin h, the tangent segment tan h and the arc length h carry no labels on the drawing. The angle label "π/6" sits mid-triangle rather than at the vertex. Label the vertical leg "sin h", the tangent segment "tan h" and the arc "h", and name the three regions.
3. (minor) `ToleranceBandFigure` (F06) and `LimitGateLab`. The ε band and the δ strip are only colours. Label "4±ε" on the horizontal band and "2±δ" on the vertical strip.
4. (minor) `DiskVolumeFigure` (F52) shows a 2-D meridian and three separate circles. It never draws a slice with thickness. Add an oblique disk of thickness Δx at x=2, labelled "area πx · Δx".
5. (minor) `ArcLengthFigure` (F53). The chords coincide with the curve at this scale, and no Δx/Δy triangle is drawn. Enlarge one chord and draw its Δx and Δy legs with "√(Δx²+Δy²)".
6. (minor) `ConstantPrimitiveFigure` (F33) and `DecayEulerFigure` (F54) identify their curves only through the readout line. Label each curve at its end ("C=−1", "exact", "one step", "two steps").

## Minor findings
1. [C] Several static figures are the same state as the lab placed just after them, so the default view appears twice: F06/F07 (with an identical two-paragraph caption), F15/F16, F22/F23 and F31/F32. Either drop the static figure or make it show a different, contrasting state.
2. [C] `SquareSumFigure` (F28) shows four cube-layer panels, and the paragraph "Each grid square marks one unit cube…" is repeated four times inside the figure. That puts a long proof aid in the main flow, ahead of the deeper section it supports. Keep one key paragraph and move the cube shells into the "Recover the sum of squares by telescoping" deeper section.
3. [E] At 390 px and at 768 px with 200% text, the candidate tables in F22/F23 (the "winner" column is clipped to "maxim") and the tables in F28, F45 and F46 scroll inside the figure. SVG axis labels render at about a third of the prose size at 200%. The remainder-inset label "0.025" (F11) and "0.003" (F43) sit just outside their SVG. Tick labels "1"/"2" overlap "length input x" in F53. Candidate values print as "4/1" and "−8/1".
4. [E] Missing spaces in captions and readouts: "quotient4", "quotient16", "sum0", "strip width1/4", "area0.8", "section4" (`:295`), "at0:1. At1e−16".
5. [B] The Sources annotations contain author-process statements ("Its text adaptation was reviewed…", "not a full viewing of the recording, informed this review", "informed this revision. The full book and recordings were not reviewed"). Describe what each resource offers instead.

## Verified clean
- Coverage: all blueprint outcomes are taught, each with a traced case: secant to tangent, ε–δ with a full proof, one-sided and infinite limits, continuity theorems with counterexamples, the derivative as a linear approximation with an o(h) remainder, the product, quotient, chain, trigonometric, inverse and implicit rules, MVT via Rolle/Fermat, the extrema candidate list, Riemann sums with mesh, both parts of the FTC with the continuity hypothesis kept, substitution (including non-monotone), integration by parts, partial fractions, trigonometric substitution, ln as an integral, exp as its inverse, Taylor with the integral remainder, series outside the radius of convergence, floating-point cancellation, improper integrals and principal value, l'Hôpital with its hypotheses, and work/mass/volume/arc length/Euler.
- Numbers recompute: s(2.5)=0.625 and −2.75 m/s; annulus 1.24π; strip 31/24 and 31/12; moving-bound value 62/3 with derivative 63; substitution 156; parts sin1+cos1−1; ln(4/3)=0.287682072; √4.4=2.097617696 with bound 0.0025; exp(0.2)−1=0.221403 and ln1.2=0.182322; practice I k=−0.0743812 and half-life 9.318851; J √9.3=3.049590136; ln2.5=0.91629073 with degree-6 value −0.1453125; 3e⁻²=0.40601; exponential-lab readouts 14.91825, 18.22119 and 3.30294; rod 6, 20/3, 10/9; volume 9π/2; arc length 14/3.
- Necessary conditions kept: δ may depend on ε; limit laws need a nonzero denominator; differentiability implies continuity but not the converse; MVT hypotheses; the FTC part 1 needs a continuous integrand (with the step counterexample); substitution conditions; branch choice before taking √; the Taylor bound holds on the whole segment; separate convergence of each improper side; l'Hôpital's nonvanishing g′.
- Figures are real plots and drawings with labelled axes and units, and equal scales where the geometry needs them (perimeter rectangles, quarter circle, arc length). Labs open live, use 1–3 controls placed under the drawing and have no prediction gates. There is no page-level overflow and no console error. No green/olive appears. Both the scratch Fraction programmes and the SymPy route are explained, and practice has hints and solutions.

## Corrections

Corrected 2026-10-21 by the topic author (not independent). Files changed: `src/learn/data/topics/single-variable-calculus-limits-derivatives-integrals.jsx`, `src/learn/components/lesson-labs/SingleVariableCalculusDrawings.jsx`, `SingleVariableCalculusFigures.jsx`, `SingleVariableCalculusLabs.jsx` and `single-variable-calculus-flow.css`. The models, examples, library example and public programme are unchanged. No shared component, ledger, registry or vocabulary was edited.

Checks are in the local topic folder `docs/teaching/math-foundations-reading-flow/single-variable-calculus-limits-derivatives-integrals/`:
- `check-conformance-fixes.cjs` is the browser check. It covers the stale-build guard, the rendered-notation scan over prose, SVG text and aria labels, the literal undefined/null/NaN/Infinity scan, the joined-word scan and the process-language scan. It searches 52 practice answer and setup phrases in the body, figure marks and programme output. It sweeps every option combination of all 9 labs (241 states) for label overlap, marks outside drawings, internal scrolling, raw notation and leaks. It also checks page overflow and screenshots at 1280×900, 390×844 and 768×1024 with 200% root text. Its result is `conformance-fix-report.json`, with screenshots in `paint-conformance-fix/`.
- `check-conformance-numbers.py` recomputes every new or changed number (20/20 pass). Its output is `check-conformance-numbers.stdout.txt`.

Final run: a production build of the final source, served on `127.0.0.1:5907`, passed with 0 failures, 0 leaks, 0 raw notation and 0 page overflow at all three layouts. `node scripts/find-jsx-comma-text.mjs` reported no hits on the changed files.

### Material findings
1. **Practice answers on the page.**
   - **K** now asks about a detector intensity x⁻⁴ᐟ³. Its integral over (0,1] diverges. Over [1,∞) the total is 3, and the share beyond x = 1000 is 3·1000⁻¹ᐟ³ = 0.3. The power 4/3 is not among `ImproperIntegralLab`'s options (0.5, 1, 1.5, 2).
   - The improper lead (§11) and F47 now use p = 2: limit 1, missing 1/B. The cut at B = 4 retains 0.75 and misses 0.25. The lab opens on p = 2 with B = 100.
   - **G** is now ∫₁² 6x²/(1+x³) dx = 2 ln(9/2) ≈ 3.008155, and the wrong answer to repair is 2 ln 2 (old endpoints). The SymPy programme's log(5) no longer matches any task.
   - Check: the leak scan found none in the body, the programmes or the 241 lab states.
2. **Notation as source text.** Every listed item now renders with real sub- and superscripts: r<sub>g</sub>, log<sub>b</sub>, x<sup>1−p</sup>, B<sup>1−p</sup>, δ<sup>1−p</sup>, x<sup>r+1</sup>, x<sup>3/2</sup>, y<sub>next</sub> and |h|<sup>−2/3</sup>.
   - The SVG axis titles now read x⁻¹ᐟ², x⁻² and height x⁻ᵖ (one superscript per lab power). The lab readout reads δ = 10⁻ᵐ and B = 10ᵐ.
   - Further items found and fixed: ∫₀^(π/2) and ∫₀^π in §8 and practice H, x^(3/2) in practice J's hint, and the series figure's 1.5ⁿ.
   - The lab option "Infinity: [1,B]" became "Tail toward ∞: [1, B]". The prose "Infinity/infinity" became "∞/∞". "derivative undefined" became "no derivative (corner)".
   - Check: the rendered scan found 0 raw `_ ^ { }` or TeX. The only literal "undefined" hits are the two intended mathematical uses (the 0/0 expression at 2, and ln at −1).
3. **Chain-rule picture (F15/F16/F17).** `ChainDrawing` now draws three compact full-range context strips (x, u, y). Below them are two magnifier pairs. Each pair puts two windows of equal width on one common scale, with a labelled bracket for each change and a stretch arrow between them.
   - F15: Δx = 0.1 becomes Δu = 0.3 under "× g′(1) = 3" (actual × 3). Then Δu = 0.3 becomes Δy = 2.49 under "× f′(4) = 8" (actual × 8.3).
   - F17: the factors are ×0.1, then ×0.01, under zero slopes. The caption's "lengths cannot be compared" is gone.
   - Negative changes draw leftward from a right or centre origin.
   - Check: screenshots F15/F16/F17 at three layouts, plus lab states x = −1/3, 1 with h = −0.25, and 0 with h = 0.25. All 16 chain-lab states were swept with no overlaps.

### Diagram gaps
1. Chain magnification: see material finding 3.
2. **F18 radian squeeze.** It now labels sin h (a dashed vertical leg), tan h, arc h, and the angle "h = π/6" at the vertex (with an angle arc). The three regions are named in their colours (inscribed triangle, sector, tangent triangle) with dotted leaders.
3. **F06 and the limit lab.** "4 ± ε" is now on the band and "2 ± δ" on the strip.
4. **F52 disk volume.** An oblique disk at x = 2 now has thickness Δx (bracket) and is labelled "πx · Δx". The end view reads "area π", not "1π".
5. **F53 arc length.** The third chord is emphasised, with its Δx and Δy legs and "√(Δx² + Δy²)". The caption gives Δx = 0.75, Δy ≈ 1.025 and length ≈ 1.270. The axis title was moved, so the tick/title overlap is gone.
6. **F33 and F54.** The curves are labelled C = −1, C = 0, C = 1 on F33, and exact, 1 step and 2 steps on F54.

### Minor findings
1. **Duplicate static and lab states.** Each lab now opens on a contrasting state:
   - `LimitGateLab` opens at δ = 0.25, which fails, with supremum 1.0625 and the certified witness 17/8. The two explanatory paragraphs now appear only in the static F06.
   - `ChainLocalChangeLab` opens at x = −1 (u = −2, outer slope −4, Δy = −1.11 against −1.2, actual × −3.7).
   - `ExtremaCandidatesLab` opens on [1, 3].
   - `AccumulationStripLab` opens at h = −0.5 (total −19/24, average 19/12), the backward case of F31's h = 0.5 strip.
   - The prose "Reset restores …" sentences were updated.
   - Check: the browser check asserts each new default (1.0625, u −2 → −1.7, [1, 3], h −0.5).
2. **F28.** It shows only the four rectangles (15/4).
   - A new `CubeShellFigure` sits in the deeper section "Recover the sum of squares by telescoping", with a lead sentence. It has the four cube-shell panels, one key paragraph stated once (it was repeated four times), and the table.
   - The §6 lead sentence was rewritten.
3. **Tables and labels.**
   - Tables with class `sc-stack-table` (candidates, cube shells, F45, F46) become one labelled block per row when their container is narrower than 36rem. They no longer scroll or clip "maximum".
   - Comparison panels are size containers, and the candidate and signed panels are wrapped so each plot keeps its own table.
   - Candidate values print 4 and −8.
   - `Plane` widens its left margin to fit the longest tick label, which fixes "0.025" (F11). F43 uses ticks 0, 0.001 and 0.002.
   - Check: 0 internal scrolling and 0 labels outside their SVG at all layouts.
4. **Missing spaces.** All listed items are fixed ("quotient 4", "sum 0", "strip width 1/4", "area 0.8", "section 4", "at 0 is 1. At h = 1e−16 …"). Further rendered items found and fixed include "mesh 1", "lower speed 1", "total 0", "polynomial at 1.5" and "ln 2.5", and the aria labels were spaced. Check: the joined-word scan over prose and SVG text found 0 candidates.
5. **Process language in Sources.** The 3Blue1Brown, video, Strang and SymPy annotations now describe what each resource offers. Check: a phrase scan finds none of the old statements.
6. **Further fix.** A long unbreakable token in practice J's solution caused a 22 px page overflow at 768 px with 200% text. Spaces were added, and the overflow is now 0.

### Still open
- At 768 px with 200% text, SVG labels paint at about 20–23 px against 32 px prose. This is the known shared item: the sidebar narrows the column, and SVG text scales with drawing width.
- Single full-width scenes such as F18 are large at 1280 px. This was not changed.

### Follow-up: closure minor items (2026-10-21)

Fixed by the topic author after the Closure below (not independent). Changed: `SingleVariableCalculusDrawings.jsx`, `SingleVariableCalculusFigures.jsx` and `single-variable-calculus-flow.css`.
- **F18 leader through "inscribed triangle" (closure item 1).** "sector" moved out of the left stack to the right of the drawing, under "arc h", with a short leader into the gold sliver. "tangent triangle" now leads from the end of its text, so no leader crosses a label. The `Scene` view box now starts at y = 40, which removes the empty band at the top.
- **F18/F14 too large at 1280 px (closure item 2).** A single scene that is a direct child of the figure is now capped at `max-width: 30rem` and centred. At 1280 px the drawings are 480 px wide (was 760), with labels at about 26 px against 16 px prose (was about 2.5×). At 390 px (350 px wide, about 25 px labels) and at 768 px with 200% text (411 px wide, about 30 px labels) nothing changes, because the column is already narrower than the cap.
- **F34 "C = 1" on the grid line (closure item 3).** `Label` takes a `halo` prop (`paint-order: stroke`, background-coloured stroke), used on the three C labels, so the 1.4 hairline is broken behind the text.
- **Not changed.** Display equations that scroll at 768 px with 200% text (closure item 4) are the shared narrow-column item.
- **Checks.** These ran on a production build served on `127.0.0.1:5913`. `check-conformance-fixes.cjs` passed with 0 failures, 0 leaks, 241 lab states and 0 page overflow. `check-conformance-numbers.py` gave 20/20. `node scripts/find-jsx-comma-text.mjs` on the changed .jsx files found no hits. F14, F18 and F34 were inspected at 1280, 390 and 768@200%.

## Closure

Closed 2026-10-21 by an independent reviewer (not the fixer), against the production build on the shared review server `localhost:4795`. The new text was present (K detector task, x = −1 chain default, cube-shell deeper section). Verdict: **accepted**. The minor items below remain and do not block closure.

What was checked:
- **Rendered pages.** All 55 figures were captured and inspected at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, with every disclosure open. A DOM scan covered page overflow, inner scrolling, raw `_ ^ { } \`, the literals undefined/null/NaN/Infinity, SVG labels outside their drawing or overlapping, and strokes sampled through label boxes.
  - There were 0 console errors and 0 page overflow.
  - No raw notation appeared in learner text. The only hits were programme filenames.
  - "undefined" appears only in its two intended mathematical uses (0/0 at 2, and ln at −1).
- **Labs.** Every select combination of all 9 labs was swept at 390 px and again at 768 px with 200% text (259 states each), with no overlaps, no literals and no inner scroll.
  - The improper lab's origin states report polylines extending past the SVG box. These are clipped by the `Plane` clipPath and do not paint. Screenshots of endpoint p = 2, m = 4 and of p = 0.5, m = 1 confirm this.
  - Extreme states were inspected: chain x = −1/3 with h = −0.25, x = 0 with h = 0.25, x = 1 with h = −0.25; Taylor ln(1+x) at degree 8 and x = 1.5; tail p = 0.5 with m = 4.
- **Material finding 1 (leaks): closed.**
  - The practice answers and setups were searched in the body, captions, SVG text and programme output, and in all 259 lab states. The phrases were x⁻⁴ᐟ³, 4/3, detector, 1000, 0.3, 6x²/(1+x³), 1+x³, 9/2, ln 9, 3.008, and 2 ln 2 / 2ln2. None was found.
  - The lab's powers are 0.5, 1, 1.5 and 2, so p = 4/3 is unreachable. B = 1000 is reachable only with those powers.
- **Material finding 2 (notation): closed.** The scan was clean, and the rendered sub- and superscripts were checked by eye.
- **Material finding 3 (chain picture): closed.** F15, F16 and F17 now show equal-width magnifier pairs. The bracket ratios match the stated factors: ×3 then ×8.3 at x = 1, ×−3.7 at x = −1, ×0.1 and ×0.01 for the zero-slope case, and ×−0.75 at x = −1/3 (checked against the `ChainMagnifier` scale code).
- **Diagram gaps 2–6 and minor findings 1–6: closed.** These are the F18 labels, ε/δ labels, the Δx disk, the arc-length triangle, the curve labels, the contrasting lab defaults, the cube shells moved to the deeper section, the stacked tables at 768 px with 200% text (the "winner" column is no longer clipped), the spacing fixes and the Sources wording.
- **Practice solutions.** All 13 were read in the rendered page (`practice.txt`).
- **Comma text.** `node scripts/find-jsx-comma-text.mjs` on the topic and lab .jsx files returned no hits.
- **Python `-B` recomputation:**
  - 2 ln(9/2) = 3.0081548
  - 3·1000⁻¹ᐟ³ = 0.3
  - Chain: Δy = 2.49 and −1.11
  - Cut from 0.04 retains 1.6; x⁻² cut at B = 4 retains 0.75
  - LimitGateLab: supremum 1.0625, witness error 33/64
  - Strip: −19/24 and 19/12
  - Arc-length chord: Δy = 1.0253, length 1.2703
  - 3e⁻² = 0.40601

Evidence: session scratch `conformance/closure/calculus/` (`report-static.json`, `report-sweep.json`, `report-sweep-tab.json`, `sweep-states-phone.txt`, `desk-/phone-/tab200-F01…F55.png`, `state-390-*.png`, `practice.txt`, `body-desk.txt`). The scripts are in `conformance/closure/common/` (`scan.cjs`, `state.cjs`, `eq.cjs`).

Remaining items (minor; none blocks closure):
1. **F18 leader crosses a label (introduced by the fix).** The dotted "sector" leader runs through the word "triangle" of the "inscribed triangle" label at every layout (`zoom-F18.png`). Re-route that leader, or reorder the label stack, so that no leader crosses another label.
2. **F18 is large at 1280 px (the fixer's note).** This matters only for presentation. The scene fills the 760 px column at about 650 px tall, and its labels paint at about 2.5× the prose size, with an empty label band at the top. F14 behaves the same way. Nothing is unreadable or wrong. Cap single-scene drawings at about 28–32rem, as the counting lesson does for its path plots, so that label size tracks the prose.
3. **F34 label on a grid line.** The faint 1.4 grid hairline passes along the baseline of the "C = 1" curve label. This is cosmetic. Nudge the label off the grid line.
4. **Display equations scroll at 768 px with 200% text (not a regression).** Display equations in `.sc-equation-region` (18 of them) scroll sideways inside their focusable region. They are clipped until scrolled, for example "f(a+h)=f(a)+f′(a)h|…". This is the pre-existing, deliberate `overflow-x:auto` rule and was not changed by these fixes. It is recorded for the shared narrow-column item.

### Closure recheck (2026-10-21, independent reviewer)

Against the production build at http://localhost:4795, at 1280, 390 and 768 px with 200% text. Scratch: `conformance/closure/r6/calculus/` (`report-static.json`, `desk-/phone-/tab200-F*.png`, `f.cjs`, `s-*-F14/F18/F34.png`, `c1-*.png`).

Verdict: **CONFIRMED.** Items 1–3 are closed. Item 4 is unchanged; it is the shared narrow-column item.

- **F18 leaders:** the stroke-through-label scan no longer reports the `sc-leader` through "inscribed triangle" at any layout, where the earlier scan reported it at all three.
  - "sector" now sits under "arc h" with a short leader into the gold sliver, and "tangent triangle" leads from the end of its text.
  - No leader crosses a label in `s-{desk,phone,z768}-F18.png`.
  - The empty top band is gone.
- **30rem cap:** all 29 single-scene figures measure 480 px wide inside the 760 px column at 1280 (max-width 480px). At 390 they are 350 px and at 768@200% they are 411 px, so nothing changes there. F14 and F18 were looked at.
- **F34 "C = 1":** the label has a 6 px background-coloured stroke (paint-order stroke), and the 1.4 grid hairline is visibly broken behind it at all layouts (`c1-*.png`). The geometric stroke scan still reports the line passing through the box, as expected with a halo.
- **Regression:**
  - The issue list is otherwise identical to the earlier closure scan: the same F6/F7/F48/F55 grid-through-label hits under halos, and the same programme names.
  - 0 page overflow and 0 console errors.
  - The same 18 `.sc-equation-region` scrollers at 768@200% (item 4).
