# Real Analysis, Sequences & Modes of Convergence — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/real-analysis-sequences-modes-of-convergence.
- All 53 `figure` elements (F01–F53) and all 9 labs (`section.analysis-lab`, L01–L09) were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, and the contact sheets were inspected.
- Every lab range, select and button was driven to both ends at desktop and phone width (148 states, no SVG text outside or overlapping, no NaN/∞ readouts, no page errors).
- No document-level overflow. At phone width 17 figure tables scroll internally; at 768/200%, F35's figure body itself scrolls.
- The full rendered text (153 kB) was read in page order.
- Python `-B` recomputed the following, and all agree with the page:
  - geometric tails 1/768 and 1/3072;
  - harmonic block .66287;
  - alternating bracket 1627/2520 and 20417/27720;
  - Bernstein 21/80 at n=4 and .12754 at n=16, x=.4;
  - polynomial areas 97/325 and 59/202 with errors 11/1300 and 21/10100;
  - 101-point grid error .036449;
  - finite sums 1.614167 and 4.058495;
  - envelope omitted area .2.
- Scratch is in `conformance/batch14/`: `ra-text.txt`, `ra.py`, `raw.cjs`, `real-analysis-…/`, `…-labs/`, `…/sweep/` and `sheets/ra*`.

## Material findings
1. [D] Seven of the thirteen practice tasks are answered in the body or reachable in a lab (failure mode 16):
   - **C** (`…jsx:431`, √n has small steps but is not Cauchy): F09 and the section 3 prose state it ("√n has shrinking adjacent steps but the pair n,4n separates…", "that latter gap is sqrt(n)").
   - **D** (`:434`, 1/x on [1,∞) has no minimum; 1/x on (0,1]): F14's caption states "1/x on [1,infinity) approaches an unattained infimum 0", and section 4 states "1/x on (0,1] is unbounded".
   - **E** (`:437`, the first n with geometric (1/4)ᵏ error below 1/1000): F18 is exactly this problem ("N=4 leaves 1/768, exceeding 1/1000; N=5 leaves 1/3072").
   - **G** (`:443`, triangle with height √n): F26 uses h=√n (n=16) and gives the general sup/L1/L2² formulas and the conclusion "can lose L1 error while retaining squared L2 and growing supremum error".
   - **H** (`:446`, repair x+n): F33 draws x+n and the repair x+1/n.
   - **L** (`:458`, typewriter block k=3, U=1/2): L09 (typewriter lab) offers k=3 and U=1/2 and prints "Observer is hit at j".
   - **M** (`:461`, √n on (0,1/n)): F47 is that family, with second moment 1 and uniform integrability concluded.

   Fix: change the family and numbers in each task while keeping the skill.
   - C: aₙ=log n, or the partial sums of 1/√k.
   - D: eˣ on (−∞,0], and x² on [0,∞).
   - E: ratio 1/3 with tolerance 1/500.
   - G: height n^(1/4), and ask also for the L2 norm.
   - H: x²+n with derivative 2x.
   - L: block k=4 with U=5/8, outside the lab's offered observers.
   - M: n^(1/3) on (0,1/n), or 2√n.
2. [E] Raw ASCII notation reaches learner text throughout figure titles, axis captions, legends, tables and lab readouts. A DOM scan excluding KaTeX found 131 text nodes, for example:
   - "Value a_n", "a_n = (−1)^n", "real cut sqrt(2)", "k=3; width 1/2^3";
   - "f_10(x)=x+1/10", "h_2(x)=sqrt(x²+1/2²)", "x_n=2^(−1/n)≈0.917";
   - "X_n=sqrt(n) on (0,1/n)", "Y(u)=u^−1/2", "Function term x^k/k²", "Exact width 1/2^3".

   Greek letters are also spelled out ("epsilon/3", "delta=.1") beside ε/δ in the prose.

   Fix: use the same Unicode subscripts/superscripts and √ that the prose uses (aₙ, (−1)ⁿ, 2⁻³, √2, f₁₀, ε/3) in `RealAnalysisFigures.jsx`/`RealAnalysisDrawings.jsx`/`RealAnalysisLabs.jsx`. Then re-run the scan (`raw.cjs`).
3. [C] Figures are not self-explaining drawings. They read as cards and carry their meaning in text beside the drawing.
   - Every figure has a bold title line plus a second meta line ("Number line: actual numerical positions. Common scale 1.38 to 1.45", 16 times; "Input x: 0 to 2. Vertical scale: 0 to 4", on every plot).
   - Points are labelled with placeholders (p1, p2, A, B, C) and decoded in a bulleted list below. Examples:
     - F03: "p1: 7/5; position 1.4";
     - F09, F10, F28, F29, F34: "A: a_n = 0.92 … A → B: Cauchy < epsilon/2";
     - F20: four points all labelled "selected point".
   - Bar charts print a visible numbered list ("1. Bar 9: 0.1111", 69 lines).
   - Most figures and labs also embed a data table (17 scroll at phone width) that repeats the drawing.

   Fix:
   - Put the value on the mark ("7/5", "141/100", "√2"; "a_n=0.92", "a_{n_k}", "L").
   - Delete the title and meta lines, and replace each with the lead sentence before the figure.
   - Move the bar-value lists and duplicate tables into the accessible text alternative or a collapsed "values" disclosure.
4. [C] Lab L05 ("Find the error that a coarse grid misses") opens with its two primary views blank. At the default n=64 with unit height, the triangle is drawn on a fixed 0–256 vertical scale, so it is invisible in both the full-domain and local-coordinate panels (`sheets/ral-desk-02.png`, top left). The feature only appears in the third, magnified panel further down. The claimed feature is therefore not perceptible where the lab shows it (visuals-and-labs, "claimed feature must be perceptible").

   Fix: either default to amplitude "n Tₙ" so the fixed 0–256 scale shows a visible spike, or make the first panel's vertical scale follow the selected amplitude rule (0–1.1 for Tₙ, 0–n for nTₙ) and state the scale in the readout.

   L04 has a related problem: at the default n=8, the fixed-point and moving-witness errors are shown only as readout numbers. Draw them as vertical error segments on the plot.
5. [B] There is no first-pass route, the reading load is very high, and process/implementation language reaches learners.
   - The opening (`…jsx:33`, `LessonIntro`) has no route, although the page is about 150 kB of text with 53 figures and 9 labs. "The marked extensions add depth" does not say which sections to read first.
   - Cautions are restated after nearly every figure and program (failure mode 7):
     - "The finite picture by itself does not";
     - "This is an algebraic parity argument, not a decimal test";
     - "This is a continuity obstruction, not a Fourier solver or a claimed Gibbs percentage";
     - "These are exact calculations for complete functions, not trends inferred from a plotted sample";
     - "No infinite value was inferred by drawing a smooth curve through a few partial sums";
     - "The proof controls every admissible nearby input, rather than only these four marks".
     About 48 such contrastive disclaimers appear.
   - Each program is preceded by an implementation-cost paragraph, 11 in all: "This uses a constant number of rational operations; their bit cost depends on the tolerance", "Each accumulation has O(n) terms, with rational/binomial bit cost…", "visit constructs exact dyadic endpoints…".
   - Labs include build commentary: L08 (Bernstein) "This bounded investigation evaluates finite polynomials numerically. It reuses the computed curve when only the inspection point changes. The native example verifies the weight identities with exact fractions" (`RealAnalysisLabs.jsx:338`).
   - Control manuals precede labs: "Reset restores 1/10 and N=9", "An observer outside the new domain is clamped; Reset restores the default".

   Fix:
   - Add a first-pass route: sections 1, 2 (to the bracket), 3 (Cauchy), 5, 6, 7, 8 and 11 as core; section 4's uniform-continuity part, the "Deeper" blocks and section 12 as deeper.
   - State once, in section 1, that a finite picture or program illustrates and an inequality proves. Delete the per-figure restatements.
   - Remove the cost and implementation paragraphs and lab build notes; keep one sentence per program saying what it checks.
   - Replace control manuals with the lab's question.

## Diagram and illustration gaps
1. **Uniform convergence as an ε-tube (core, missing at its definition in section 6).** The definition is given in quantifiers. The figures show a per-input threshold map (F22), moving witnesses (F23), and lines x+1/n without a band (F24). The field's canonical picture is never drawn at the point of definition: the limit f with a shaded band f±ε and an fₙ lying entirely inside it.
   - Proposed drawing, two panels sharing axes, beside the quantifier block:
     - Left: on [0,3/4], f=0 with an amber band ±ε (ε=.1), and x⁸ (cyan) lying wholly inside, labelled "sup error (3/4)⁸≈.10 < ε".
     - Right: on [0,1), the same band, with x⁸ leaving it near 1. The exit point is marked "x where xⁿ=ε" and the moving witness 2^(−1/8) is labelled "error 1/2".
   - Reuse the band in L04 so the selected n's curve is drawn against the tube.
2. **Uniform limit of continuous functions is continuous (ε/3 argument, section 8, F29).** This is drawn as four dots on a single value line (A–D with brackets), a 1-D strip that does not show where x, x₀, f and f_N are.
   - Proposed drawing: f (pale) and f_N (amber) as two nearby curves over an x-axis, with x₀ and a nearby x marked on the axis.
   - Three vertical segments: f(x)→f_N(x) (cyan, "<ε/3, uniform"), f_N(x)→f_N(x₀) along the f_N curve (amber, "<ε/3, continuity of f_N"), and f_N(x₀)→f(x₀) (cyan, "<ε/3, uniform").
   - A δ-window shaded on the x-axis.
3. **Bolzano–Weierstrass (section 3, F08).** Each stage shows the retained half with one chosen point. The sequence's many terms, the reason a half contains infinitely many of them, and the discarded half are not visible.
   - Proposed drawing: about 40 terms of a bounded sequence (for example aₙ = (−1)ⁿ + 1/n scattered on [−1,2]) as ticks on each row, with counts per half shown ("29 terms | 11 terms").
   - The kept half is amber and the discarded half greyed, and the chosen subsequence indices n₁<n₂<n₃ are circled.
4. **Partial sums of a series (section 5, F17–F18).** The concatenated-length strip in F17 is about 10 px tall, and F18's first two rows on the 0–1.4 scale show no visible difference between N=4 and N=5. This is minor: add a staircase plot of Sₙ against n with the limit 4/3 dashed and the tail rₙ₊₁/(1−r) drawn as the vertical gap.

## Minor findings
1. [C] F03: the dashed √2 cut sits beside the axis midpoint tick labelled "1.415", which reads as the value of √2. Label the cut "√2≈1.4142" and drop the midpoint tick label.
2. [E] At 768 px/200%, F35 scrolls horizontally inside the figure (445/411). Stack its two panels and legend.
3. [C] F16 (finite cover): the six half-neighbourhoods are rendered as short faint bars, and the "margin" being taught is not visible at desktop size. Thicken them and draw one pair x, y with |x−y| below the half-radius inside a full neighbourhood.
4. [C] F44 draws four separate two-leaf trees for the coupling example. One sample space of four outcome cells, with X and Y as two rows of values under the same cells, would show the pairing directly.

## Verified clean
- Coverage: all ten blueprint outcomes are taught with proofs:
  - all-tail definition and negation, completeness (sup, Archimedean, density, monotone convergence, nested intervals, irrationality of √2);
  - uniqueness/boundedness/subsequences, Bolzano–Weierstrass, Cauchy;
  - EVT/IVT/uniform continuity on compact intervals;
  - series (geometric, comparison, p-series, ratio/root/alternating, rearrangement);
  - pointwise/uniform with sup error and uniform Cauchy, moving triangles and grid failure, jump obstruction;
  - continuity/integral/derivative interchange with the base-value condition;
  - M-test and power series interior/endpoints, the smooth non-analytic function;
  - Bernstein with a Cauchy–Schwarz certificate and the Weierstrass extension;
  - an optional probability bridge (modes, typewriter, uniform integrability with proof);
  - a capstone report.
- Hypotheses are stated where needed (finite interval for integral interchange, C¹ and anchor for derivatives, compact interior for power series). No false statement was found.
- All labs open with a live result. No prediction UI. Every control changes the drawing; no extreme state breaks the layout.
- Colour is consistent with the module vocabulary (amber current or selected, cyan comparison or fixed point, rose excluded or witness). No green or olive.
- The thirteen standard-library programs with outputs, plus a NumPy/SciPy comparison, are present. Every practice task has a hint and an explained solution. Tasks A, B, F, I, J and K change both numbers and context.

## Corrections

Author corrections, 2026-10-21 (not an independent review). Files changed: the topic entry `src/learn/data/topics/real-analysis-sequences-modes-of-convergence.jsx`, `RealAnalysisFigures.jsx`, `RealAnalysisDrawings.jsx`, `RealAnalysisLabs.jsx` and `real-analysis-figures.css` under `src/learn/components/lesson-labs/`. Models, programmes and their outputs are unchanged. Checks live in the local topic folder `docs/teaching/math-foundations-reading-flow/real-analysis-sequences-modes-of-convergence/`: `check-practice-leaks-r8.py` (249 checks: the arithmetic behind every changed task and figure, answer and setup phrases against the body, figure and lab source, all programme outputs and the rendered page outside practice, and the labs' fixed option lists) and `check-conformance-render-r8.cjs`. The render check covers 53 figures and 9 labs at 1280, 390 and 768 px with 200% text. It runs a DOM text scan, an SVG label bounds and overlap test and an overflow test, and drives each select option and each range end of all 9 labs (72 states per layout). Its output and screenshots are `conformance-render-r8.json` and `paint-conformance-r8/`. Final run: 0 raw-notation nodes, 0 label overlaps or out-of-box labels, 0 overflow, 0 page errors, 0 sweep issues. `node scripts/find-jsx-comma-text.mjs` reported nothing on the changed files.

Material findings
1. Practice leaks were fixed with new numbers and new contexts. Hints and solutions were recomputed and are checked by `check-practice-leaks-r8.py`.
   - C: log n, with the pair n, 2n and the gap log 2.
   - D: eˣ on (−∞,0] for the minimum, and sin(1/x) on (0,1] for uniform continuity. x² on [0,∞) was rejected because the body's x=n, y=n+1/n witness answers it.
   - E: ratio 1/3 and tolerance 1/500, giving n=6 and 7 alternating terms.
   - G: height ⁴√n, with L¹ and L² errors → 0 while the supremum grows. F26 now uses n=8, h=2.
   - H: x²+n, repaired as x²+1/n.
   - L: k=4 with U=5/8 (j=10). The lab observers remain 0, 1/4, 1/2 and 3/4, and the programme prints 1/3 and 1/2.
   - M: ∛n on (0,1/n), using the third moment 1.
   - Further leaks found during the fix:
     - B was answered by F05/§2 (1−1/n). It now uses (n−1)/(2n).
     - J was answered by `approximation_report.py` output (slope 2, n=100). It now uses L=3 and budget 0.05, giving n≥900.
     - N was printed verbatim by `approximation_report.py` and `bernstein_bpoly_comparison.py`. It now uses 3|x−1/4| with tolerance 0.15: areas 381/404 and 15/16, error 9/1616.
     - O was printed by the BPoly programme and reachable in L08. It now uses n=12, c=1/5, x=1/4, giving 4518161/41943040, area 23/65 against 17/50, and bound 1/(2√12). Degree 12 and corner 0.2 are not lab options.
2. Notation: SVG labels, captions, readouts and tables use a mini-notation renderer (`Rich` in the HTML, tspans in the SVG). Titles and aria-labels use Unicode via `plain()`, and `fmt` writes small values as a × 10ⁿ. Empty cells show "—". Greek and √ replace the spelled-out names. The rendered scan finds 0 nodes. Set braces such as {2,5,7}, the pronunciation “epsilon” and prose about NaN output are allowed by name.
3. Figures as drawings:
   - Figure titles, meta lines ("Number line…", "Input x: … Vertical scale"), p1/A–D placeholders with decoding lists, and visible bar-value lists were removed.
   - Values now sit on the marks, and axis titles and curve tags sit in the SVG.
   - Duplicate tables are collapsed "Values" disclosures. Two teaching tables stay open.
   - Each figure is preceded by a lead sentence and followed by a walk-through.
   - F07 (parity) is now a MathBlock.
   - Redrawn: F08 Bolzano–Weierstrass with 40 terms, per-half counts, a kept and a dropped half, and circled n₁<n₂<n₃<n₄ (2, 4, 6, 16). Also F11 telescoping as tiling lengths, F17, F18 as a staircase with tail gaps plus a magnified ruler (gap 4), F22, F29 as the ε/3 legs on f and f_N with a δ-window (gap 2), F36, F39 and F40 as node values and weights with products, F44 and F52.
   - New: an ε-tube figure at the uniform-convergence definition (gap 1), ε=1/8. (3/4)⁸≈0.100 lies inside the tube; the curve exits at x≈0.771 and has error 1/2 at 2^(−1/8). The reviewer's ε=0.1 was not used because (3/4)⁸>0.1.
4. L05: both panels' vertical scale follows the height rule (0 to 1.1·h) and is stated in the axis title. The redundant magnified panel and the 0–256 bar chart were removed. L04 draws the ε=1/8 tube and vertical error brackets at the fixed input and at the witness, and reports "whole curve inside the tube?".
5. Reading load:
   - LessonIntro gives a first-pass route (§1–3, EVT/IVT in §4, §5–8, §11) and a second pass (uniform continuity, §9–10, Deeper blocks, §12).
   - Section 1 states once that pictures and programs illustrate and inequalities prove. The per-figure disclaimers were removed.
   - The 11 implementation-cost paragraphs became one sentence per programme saying what it checks.
   - The L08 build note and all lab titles, guidance and "Reset restores…" manuals were replaced by the lab's question in the prose and one live result sentence. Reset sits in the control row.

Minor findings
1. F03: the cut is labelled "√2 ≈ 1.4142" on the drawing, and the ticks are only 1.38 and 1.45.
2. F35 at 768/200% shows no overflow. Compare grids use minmax(0,1fr), the tags replace the long legend, and the SVG width no longer letterboxes.
3. F16: the full and half neighbourhoods are drawn as thick bars. The 0.4 row shows x=0.48 and y=0.56 with |x−y|<r/2 and |y−0.4|<r.
4. F44 is one sample space: four outcome cells with X and Y rows under the same cells, the disagreeing cells ω₂ and ω₃ outlined, and both laws drawn below.

Open: no independent re-review yet. The shared vite chunk-size warning is not related to this topic.

## Closure

Independent closure review, 2026-10-21, against the production build on http://localhost:4795 (not the author). Verdict: **not closed — 2 material items remain**; everything else is closed or minor.

What was checked
- Rendered page at 1280, 390 and 768 px with 200% root text: 53 figures and 9 labs captured; DOM scan of all learner text (KaTeX/code excluded) for raw `_`, `^`, `{…}`, TeX, spelled Greek and undefined/null/NaN/Infinity; SVG label-vs-label, label-outside-box and a new label-vs-stroke test (sampled line/path geometry against each label box); overflow; console/page errors. Lab sweep: every select option, with all ranges at min and at max (116 states per layout). Result: 0 raw nodes (5 hits are allowed prose: “read epsilon”, “run off to infinity”, “produces NaN”, ×10⁻¹⁶), 0 label overlaps, 0 labels outside, 0 overflow, 0 bad cells or readouts, 0 empty cells, 0 errors. The stroke test found real collisions (below); the author's r8 check tested only label-vs-label.
- All 15 practice solutions opened and read; `node scripts/find-jsx-comma-text.mjs` on the four changed .jsx files reports nothing.
- Python `-B` recomputation (`recompute.py`), all agree with the page: B elements 0, 1/4, 1/3 and the choice n>1/(1−2b); C log 2; D |xₘ−yₘ|=π/[(2πm+π/2)(2πm+3π/2)]; E 1/486, 1/1458, 1/512, 1/343; G h/n and 2h²/(3n) (checked by quadrature), L¹=n^(−3/4), L²=√(2/3)n^(−1/4); J n≥900; L j=10 only; M first moment n^(−2/3), third moment 1; N 15/16, 381/404, 9/1616≈0.005569; O 4518161/41943040≈0.107721, 23/65, 17/50, 9/650, 1/(2√12)≈0.1443; ε-tube (3/4)⁸≈0.1001<1/8, exit 8^(−1/8)≈0.7711, (2^(−1/8))⁸=1/2, L04 “from n=8 on” on [0,3/4] ((3/4)⁷≈0.133); F26 n=8, h=2 gives 1/4 and 1/3; staircase gaps 1/3, 1/12, 1/48, 1/192 and ruler positions 1/768, 1/1000, 1/3072 to scale; Bolzano–Weierstrass counts and circle positions for aₙ=(−1)ⁿ+1/n; F16 x=0.48, y=0.56, r=0.21; F03 mark positions; moving-witness dot positions 2^(−1/4), 2^(−1/16), 2^(−1/64) in both panels; L05 readouts 1/64, 2/(3·64), 1 and 128/3.
- Leaks (`leaks.py`): each task's answer and setup phrases against body text, opened “Values” disclosures, SVG text, aria-labels and all programme outputs; lab option lists compared with tasks. No leak: remaining hits are unrelated coincidences (log 2 for the alternating series, x²+1/n² in hₙ, n=12 in the derivative output, 1/20 in other contexts). L's U=5/8, N's corner 1/4 and slope 3, and O's degree 12 and corner 1/5 are not lab options.
- Reading load (`sentdiff.py`, `keep.py`): 419 removed sentences read. They are the per-figure disclaimers, cost paragraphs, control manuals and rewordings. 39 probes confirm each needed argument is still present: “eventually”, density p=⌊qa⌋+1, monotone convergence proof, nested-interval and (0,1/n) counterexample, √2 irrationality, Cauchy⇔convergent, harmonic block, δ=min(1,ε/3), IVT and uniform-continuity proofs, geometric and integral tail bounds, alternating bracket, rearrangement, uniform Cauchy, ε/3, Riemann-integrability and integral bound, infinite-domain escape, base value, interior radius r/s, smooth non-analytic, Bernstein moments, finite Cauchy–Schwarz, ω-modulus near/far proof, the CDF sandwich, uniform-integrability definition, bounded L¹, domination, clipping proof, extra moment. Nothing a learner needs was lost. The first-pass route is present.
- Original findings: material 1–5, gaps 1–4 and minor 1–4 are closed in substance (F03, F16, F35 at 768/200%, F44, L04 tube and brackets, L05 scale at all height rules and n).

Remaining items
1. **Material: left/right panel prose contradicts the stacked layout.** No multi-panel figure or lab renders side by side at 1280, 1920, 768 or 390 (DOM check `panels.cjs`: 32 multi-panel items, 0 side by side), but the new walk-throughs say “left/right”. Locations: topic `…jsx` lines 149, 176, 228, 252 (L05 “The right panel shows the same triangle…”), 254, 275, 299, 307, 327, 365 and 529, and `RealAnalysisFigures.jsx` 171, 293 and 445 (“The right panel magnifies…”). Fix: refer to “upper/lower” or to the panel headings (for example “Magnified near 1”).
2. **Material: strokes run through labels (checklist 16).** Confirmed in screenshots and crops:
   - Partial-sums ruler (“Partial sums climb toward 4/3”): at every layout, the dashed tolerance-edge line cuts both “after n = 4: tail 1/768 > 1/1000” and “after n = 5: tail 1/3072 < 1/1000” (`crop-ruler.png`).
   - Moving-witness figure, top panel: the “x⁶⁴” tag is hidden under the two rose witness dots near x≈0.96–0.99 and is illegible (`crop-x64.png`).
   - ε/3 figure: the right “< ε/3” sits on the f_N line, and both “uniform” tags sit on the f line (`crop-eps3.png`). This is worse at 390.
   
   Fix: move the labels off the strokes (row labels left of the edge or at the row ends; the x⁶⁴ tag beside its curve away from the dots; the ε/3 tags outside the two lines).
3. Minor:
   - At 390 px, the √2 cut line runs through “√2 ≈ 1.4142”, “q² < 2” and “q² > 2” (F03). The log 2 line runs through all five row labels of the alternating-brackets figure. At n=1 on [0,3/4], L04's curve runs through “witness: error 1/2”.
   - Faint grid lines cross “peak at x = 1/n” (L05 lower panel), “peak h = 2” (F26) and “peak 1 at 1/64”.
4. Minor: aria-labels read “x⁴, x¹6, x⁶4” and “h₂, h₄, h₁6” because the source has `x^16`, `x^64` and `h_16` without braces (`RealAnalysisFigures.jsx` 294, 311, 406 and 407). Write `x^{16}`, `x^{64}` and `h_{16}`.
5. Minor: in the Bolzano–Weierstrass figure, the chosen terms a₄=1.25 and a₁₆=1.0625 sit on the split points and are counted in both halves (19+2 of 20 terms; 13+7 of 19). Say that the closed halves share the midpoint, or count the midpoint once.
6. Minor: in the ε/3 figure, the δ-window labelled “around x₀” is not centred on x₀ and runs to the panel edge.
7. Minor:
   - The native select in L05 renders the subscript in “Tₙ” as a barely legible glyph.
   - The bracket-index notation a[n₁], x[nₖ] (jsx 98 and 154; pre-existing) differs from the a<sub>nₖ</sub> style used elsewhere.

Evidence: scratchpad `conformance/closure/ra/`: `render.cjs`, `report-{desk,phone,tab200}.json`, `shots/` (figures, labs and sweep extremes per layout), `crop-*.png`, `panels.cjs`, `recompute.py`, `leaks.py`, `practice.txt`, `body.txt`, `sentdiff.py` with `removed.txt`/`added.txt`, `keep.py`.

### Follow-up to the Closure findings (author, 2026-10-21)

- **Material 1, panel directions:** every "left/right" reference to a panel now says "upper/lower" (topic prose and figure captions), because multi-panel figures stack at every width.
- **Material 2, lines through labels:** `check-conformance-render-r8.cjs` now also tests every SVG label against every painted line, polyline, path, stroked rect edge, large circle and dot in the same drawing, with clip regions respected, at 1280, 390 and 768/200%, and in every lab sweep state. Fixes:
  - Plot grid lines were replaced by axis ticks, and the zero-lane tick label was removed.
  - Number-line cuts are short marks across each row axis instead of a full-height line.
  - Point labels on number lines are pushed apart in one row with slanted leaders.
  - Crowded curve tags (the moving-witness, limit-jump, smooth-corner, x + 1/n, polynomial-questions and f₁₀ figures) moved to clear areas with leaders.
  - The ε/3 figure was re-laid out with x = 0.3, x₀ = 0.55 and a δ-window [0.25, 0.85] centred on x₀; its leg labels sit in clear areas with leaders.
  - L04's witness label switches side with the witness position, and the fixed-x label moved below the tube.
  - The peak labels in L05 and F26 now sit above the peak.
- **Minors:**
  - Screen-reader labels use braces: x^{16}, x^{64}, h_{16}.
  - The Bolzano–Weierstrass caption states that the closed halves share their midpoint and that a term on it is counted in both.
  - L05's height-rule options are plain text, with no tiny subscript.
  - a<sub>n₁</sub>, x<sub>nₖ</sub>, y<sub>nₖ</sub> and X<sub>nₖ</sub> now use the subscript style.
- **Final production run:** 0 raw notation, 0 label–label overlaps, 0 label–geometry crossings, 0 overflow and 0 page errors at all three layouts. The lab sweep found 0 issues in 72 states per layout. The practice-leak check passed again (249). `ledger-row-proposal.json` hashes were regenerated; the revision stays 4.
- **Leaders (author, 2026-10-21):**
  - The moving-witness and limit-jump figures now label x⁴ and x¹⁶ directly in clear gaps between the curves. x⁶⁴ sits in a clear band right of the curves, with a short dotted grey leader that crosses no curve.
  - All remaining leaders are dotted grey, which nothing else in the figures uses.
  - In the smooth-corner, repaired-anchor, nonanalytic and polynomial-questions figures, the long leaders were replaced by a curve key.
  - The render check now also fails any leader that crosses a curve. The final production run at all three layouts, sweep included, reports 0 issues. The proposal hashes were regenerated; the revision stays 4.

## Closure recheck (2026-10-22, independent closure reviewer)

Against the production build at http://localhost:4795, at 1280, 390 and 768 px with 200% root text. Scratch: `conformance/closure/ra2/`:
- `render.cjs` and `report-{desk,phone,tab200}.json`, with `shots/`: the earlier closure check rerun, covering the DOM text scan, label against label, label against stroke, overflow, errors, and the lab sweep of 116 states per layout;
- `zoom.cjs` and `zoom/`: 2–3× captures of items 4, 9, 20, 22, 26, 27, 29, 30, 31, 34, 40, 41, 45 and 51;
- `sheet-labs.png` and `sheet-keys.png`: contact sheets, with `crop-sup-desk.png`;
- `panels.cjs`: the side-by-side check;
- `leaks.py`, `leaks.txt` and `leaks-old.txt`: the practice-leak check, compared with the previous run;
- `practice.txt` and `body.txt`: the extracted practice and body text.

Verdict: **accepted.** Both material items are closed. One new minor item is recorded below.

- **Material 1, panel wording: closed.**
  - The rendered text has no "left/right panel" or "on the left/right" phrasing about panels. The remaining "right" uses refer to the right-hand side of an inequality (jsx 323 and 339).
  - `panels.cjs` at 1280 and 1920 finds 0 multi-panel items rendered side by side.
- **Material 2, lines through labels: closed.**
  - The stroke test reports 0 hits at all three layouts and in every sweep state. Previously it reported several.
  - Checked visually:
    - Partial-sums ruler: the tolerance edge is a short tick on each row axis, and both row labels sit clear above. Ruler positions to scale: 1/768 and 1/3072 under the 1/1000 edge.
    - Moving-witness: x⁴ and x¹⁶ sit in clear gaps; x⁶⁴ sits right of the curves with a short dotted grey leader.
    - ε/3: the legs at x = 0.3 and x₀ = 0.55, with the δ-window [0.25, 0.85] centred on x₀. Both "< ε/3 uniform" tags are off the lines; the upper one has a dotted leader.
- **Minors from the Closure: all closed.**
  - F03 at 390: the cut is a short mark per row, so no labels are crossed.
  - Alternating brackets at 390: the log 2 mark is per row, so no labels are crossed.
  - L04: "error 1/2" is clear at n = 1 on [0, 3/4] and at n = 64 on [0, 1].
  - Peak labels in L05 and F26 sit above their peaks, and the grid lines are gone.
  - aria-labels now read x⁴, x¹⁶, x⁶⁴ and h₂, h₄, h₁₆.
  - The Bolzano–Weierstrass caption states the shared midpoint. Recomputed counts 20/20, 19+2, 19/0 and 13+7 match the drawing, as do the circled n = 2, 4, 6, 16.
  - The ε/3 window is centred.
  - The L05 select reads "height 1", "height n (area 1)" and "height 1/n".
  - Subscript indices are consistent.
- **Dotted grey leaders and curve key: clear.**
  - The leaders are short, cross no curve and are not used for anything else.
  - The curve keys in the smooth-corner, nonanalytic and polynomial-questions figures, the anchor figure (anchor 1 + area 0.64 = 1.64), and the related figures read cleanly at all layouts.
- **Recomputed:**
  - F26: 1/4 and 1/3.
  - Witnesses 2^(−1/4) ≈ 0.841, 2^(−1/16) ≈ 0.958 and 2^(−1/64) ≈ 0.989.
  - Fixed-input values 1/16, 1/65536 and 2⁻⁶⁴.
  - exp(−16) ≈ 1.125 × 10⁻⁷.
  - Tails 1/3, 1/12, 1/48 and 1/192.
  - Smooth-corner hₙ(0) = 1/2, 1/4 and 1/16.
  - Bernstein node values 0.3, 0.05, 0.2, 0.45 and 0.7.
- **Regression:**
  - 0 raw notation; the same 5 allowed prose hits as before.
  - 0 overflow, 0 bad or empty cells and 0 console errors at any layout.
  - The practice text is identical to the previous closure run.
  - `leaks.py` differs from the previous run only in reworded context around the same coincidences. The one new hit is "1/200" in an aria-label matching the substring "1/20".
  - `find-jsx-comma-text.mjs`: 0 hits.
- **New minor item: superscript curve tags.**
  - The moving-witness and limit-jump figures write the curve tags as Unicode "x¹⁶" and "x⁶⁴" in the monospace label font. At every layout they render as spaced, undersized digits ("x¹ ⁶", "x⁶ ⁴"; `crop-sup-desk.png`).
  - Suggested fix (`RealAnalysisFigures.jsx` lines 14–15 and the limit-jump tags): use the tspan superscript path already used for the "xⁿ" axis title (`x^{16}`), or give the tags a proportional font.

## Closure recheck 2 (2026-10-22, independent closure reviewer)

This recheck covers the coordinator change: the x⁴, x¹⁶ and x⁶⁴ curve tags are now SVG tspan superscripts. It ran against the production build at http://localhost:4795 at 1280, 390 and 768 px with 200% text. Scratch files are in `conformance/closure/ra3/`:
- `sup.cjs` and `sup.json`: glyph extents and font sizes;
- `dist.cjs`: the distance from each glyph to the curves;
- 3× captures `{desk,phone,tab200}--x*-*.png`.

Verdict: **superscripts confirmed. One minor contact remains at 768@200%.**

- **Compact superscripts: closed.** All six tags render compactly at every layout:
  - x⁴, x¹⁶ and x⁶⁴ in the moving-witness whole-domain panel;
  - the same three tags in the limit-jump figure.
- **Superscript measurements:**
  - The digit runs are 0.72 of the base size: 10.08 on 14, and 8.64 on 12 for x¹⁶.
  - They are raised by 4.6–6 units.
  - Adjacent digits are 0.0 units apart, so there is no spacing ("x¹ ⁶" is gone).
- **Curve clearance:**
  - Every tag is inside its drawing.
  - x⁴ is clear of all curves.
  - x⁶⁴ is clear; its short dotted leader ends 0.9–1.7 units from the glyph box.
  - No console errors or overflow.
- **Remaining (minor): x¹⁶ against its own rose curve.** In both figures the superscript "6" sits close to the rose x¹⁶ curve:
  - 2.3 units from the curve centre at 1280 (clear);
  - 1.5 units at 390 (about 0.5 unit of gap beyond the 2-unit stroke);
  - 1.3 units at 768@200%.

  At 768@200% the curve's halo visibly clips the right edge of the "6" (`tab200--x16-1.png`, `tab200--x16-4.png`). Fix: move the x¹⁶ tag 4–5 units left (anchor end at x(.94) − 5), or lower it a little, in `powerTags` in `RealAnalysisFigures.jsx`.
- `find-jsx-comma-text.mjs` on RealAnalysis*.jsx: clean.

## Closure recheck 3 (2026-10-22, independent closure reviewer)

This recheck covers the coordinator change: the x¹⁶ tag in `powerTags` is now anchored at `x(.94) - 5`. It ran against the fresh production build at http://localhost:4795 at 1280, 390 and 768 px with 200% text. Scratch files are in `conformance/closure/ra4/`:
- `sup.cjs`, `sup.log` and `sup.json`;
- `dist.cjs` and `dist.log`;
- `dots.cjs` and `dots.log`, which add circle edges to the distance check;
- 3× captures `{desk,phone,tab200}--x*-*.png`.

Verdict: **rose-curve contact closed. At 768@200% the move creates a new contact in the moving-witness figure (minor).**

- **Rose x¹⁶ curve: closed in both figures.** The curve is no longer within 6 units of the tag at any layout. Before, it was 1.3 units away at 768@200%.
- **Unchanged and clean:**
  - superscripts are 8.64 on a 12-unit base, raised 4.6–4.9 units, with no gap between the digits;
  - every tag is inside its drawing;
  - x⁴ and x⁶⁴ are as before;
  - no console errors and no overflow.
- **Limit-jump figure: clear at every layout.** The nearest neighbour of x¹⁶ is the gold x⁴ curve, 2.3 units away at 768@200% (`tab200--x16-4.png`).
- **Remaining (minor, new): moving-witness figure at 768@200%.** The tag now sits between the gold x⁴ curve and the n = 4 witness dot.
  - The gold curve is 1.06 units from the "x" glyph. With the 2-unit stroke that leaves about 0.06 units, so the curve touches the "x".
  - The rose witness dot at (228.3, 115), r = 4, overlaps the glyph box by 1.0 unit and visibly sits on top of the "x" (`tab200--x16-1.png`).
  - At 390 the same dot clears by 1.2 units and the gold curve by 5.2 units: tight but clear (`phone--x16-1.png`). 1280 is clear.
- **Fix:** lower the x¹⁶ tag, for example to `y(.3)` with the anchor end at about `x(.92) - 3`.
  - At y = 0.3 the curves are further apart: gold at x = 0.740 and rose at x = 0.928, against 0.798 and 0.945 at y = 0.405.
  - The tag is then below the y = 0.5 witness line and its dots.
  - Alternatively, keep the old position only in this figure.
- `find-jsx-comma-text.mjs` on RealAnalysisFigures.jsx: clean.

## Closure recheck 4 (2026-10-22, independent closure reviewer)

This recheck covers the coordinator change: the x¹⁶ tag in `powerTags` is now at `x(.92) - 3`, `y(.3)`. The build at http://localhost:4795 is fresh: `dist/` was written at 03:51, `RealAnalysisFigures.jsx` was saved at 03:34, and the chunk contains `x:n(.92)-3,y:t(.3)`. Checked at 1280, 390 and 768 px with 200% text. Scratch files are in `conformance/closure/ra5/`: `dots.cjs` with `dots.log`, `sup.cjs` with `sup.log` and `sup.json`, `dist.cjs` with `dist.log`, and the 3× captures `{desk,phone,tab200}--x*-*.png`.

Verdict: **confirmed.** The moving-witness contact is closed.

- **Moving-witness figure:**
  - The gold x⁴ curve is no longer within 6 units of the x¹⁶ glyphs at any layout. Before, it was 1.06 units at 768@200%.
  - No witness dot is within 4 units of the glyphs. Before, a dot overlapped the glyph box by 1.0 unit at 768@200%.
  - The y = 0.5 dashed witness line is no longer within 6 units.
  - The nearest mark is the tag's own rose x¹⁶ curve: 5.89 units at 1280, 5.03 at 390 and 4.75 at 768@200%, so about 3.75 units clear of its 2-unit stroke (`ra5/tab200--x16-1.png`, `ra5/phone--x16-1.png`).
- **Limit-jump figure:**
  - The gold curve is no longer within 6 units. Before, it was 2.31 units at 768@200%.
  - The rose curve is 5.08 units away at 390 and 4.79 at 768@200%, and is not within 6 units at 1280 (`ra5/tab200--x16-4.png`).
- **Unchanged and clean:**
  - superscripts are 8.64 on a 12-unit base, raised 4.6–4.9 units, with no gap between the digits;
  - every tag is inside its drawing;
  - x⁴ and x⁶⁴ are as before: the x⁶⁴ leader ends at its own tag, as intended;
  - no console errors and no overflow.
- `find-jsx-comma-text.mjs` on RealAnalysisFigures.jsx: clean.
