# Randomized Linear Algebra — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: production build at http://localhost:4795/learn/topic/randomized-linear-algebra. I captured all 56 figures at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. The captures are in scratch `conformance/batch02/randomized-linear-algebra/` (`capture.json`, `pd-*.png`). I recomputed the numbers with `python -B` (`t2.py`).

## Material findings

1. [D] Practice answers are printed in the body.
   - **Exercise C** (`randomized-linear-algebra.jsx:268-271`) asks the learner to describe every sketched minimizer for A=I₂, b=[1,1], S=[1,0] and its unbounded original residual. That is exactly the body fixture and argument at line 135: "Every coefficient vector [1,t] … length |t−1|". Figure F27 also draws it, and its caption says "x=[1,t] … invisible vertical component can grow".
   - **Exercise F** (lines 283-286) asks for the captured trace, residual and query count for M=uuᵀ with u=[1,2,−1,0]. The F38 "rank one" panel already shows that exact M, captured Q, captured 6, residual 0 and 3 calls. Lines 190 and 192 add "a nonzero rank-one range uses three calls at s=1" and "captures trace 6 exactly".
   - **Exercise D** reuses the checkpoint matrix [[3,2],[2,5]], whose values 4/12, mean 8 and variance appear in the checkpoint answer at line 194.
   - Fix: give C a different S or b (for example S=[1,1]/√2 with b=[1,−1]), so the destroyed direction must be found. Give F a different u, or a rank-two M, so the learner must compute the capture. Give D a new matrix.
2. [E] Matrix panels are clipped behind inner horizontal scrollers, even at desktop width. At 1280 px, 35 of 56 figures have an `overflow-x` region wider than its box. All 56 do at 768 px with 200% text, and 49 do at 390 px. Examples at desktop:
   - The SpectralBudgetLab panel F14 is titled "Input A · 6×6" and "Observed Q · 6×4", but shows only columns j0–j1 (the j1 values are cut, as in "0.767266").
   - "Small B · 4×6" and "Final approximation · 6×6" show three columns, with the third clipped.
   - F38 "M · 4×4" shows 3 columns. F13's three 6×6 residual arrays show about 1.5 columns each. F20 V and Q, F39/F40 R, and F07 QᵀQ ("−1.388e-1") are clipped.

   Page overflow is 0, so earlier checks passed. A reader sees a labelled 6×6 matrix with most of it missing.

   Fix:
   - Show 6×6 fixtures as heat-map cell grids with 2–3 significant digits, and put exact values in the accessible table.
   - Or show only the traced row and column and state that explicitly.
   - Recompose panels to stack at narrow widths rather than scroll.
3. [C] The SpectralBudgetLab (F14) result is not perceptible at its default. The squared-error bar uses a fixed 0–161.097 scale, so the default error of 1.153 draws as a 1-px hairline (`desk-F14.png`). The lab exists to show range loss against truncation loss, and that split cannot be seen. Its controls also sit about 1,000 px below the bars, after the clipped matrices. Fix:
   - Use a scale per spectrum preset, or a log axis, with the rank-floor marker.
   - Put k, p and the seed directly under the singular-value bars and the error bar.
   - Move the arrays below the controls, or drop them.

   PowerIterationLab (F19) has the same placement problem: its controls sit about 1,100 px below the loss bars they change.
4. [C] Colour does not encode the concept in the spectrum figures. In F12, F14 and F19, the singular-value bars cycle amber, cyan, rose, lavender, amber, cyan by index. So σ₁ and σ₅ share the "selected result" amber, while the kept-versus-tail split (the point of §3) is carried only by the text labels "keep1/tail3" below the area squares. F30 (leverage) and F40 (sign masks) cycle the same four hues over 8 IDs, so ID0 and ID4 look identical, and amber marks an arbitrary unselected bar. Fix:
   - Colour kept directions amber and tail directions pale neutral, following the visual vocabulary.
   - When k changes in the lab, move the split line.
   - In F30 and F40, keep the bars neutral and outline the selected row or mask in amber.

## Diagram and illustration gaps

1. **Material: the two-stage randomized SVD as blocks drawn to scale (the field's canonical picture, as in Halko–Martinsson–Tropp and Brunton).** Currently F06–F09 trace a 4×3 fixture whose blocks are all about the same size, so "small" is never visible. The checkpoint at line 53 (1000×80, k=5, p=4) is answered in text only. Proposed drawing:
   - **Blocks, left to right, at a common scale:** a tall rectangle A (1000×80), a thin Ω (80×9), a thin Y=AΩ (1000×9), then Q (1000×9).
   - **Second row:** a short wide B=QᵀA (9×80), its SVD Ũ (9×5), Σ (5×5) and Vᵀ (5×80), then the lifted U=QŨ (1000×5).
   - **Annotations:** label "read A, pass 1" on AΩ and "pass 2" on QᵀA. Shade the storage held after each step.
   - **Placement:** directly after the checkpoint at line 55, reusing the same labels as the equation block at line 49.
2. **Material: what the probe space captures, geometrically.** Currently F03 shows one 2-D probe line, and the dominant-subspace argument (line 73 onward) is prose and block matrices. Proposed drawing:
   - **Scene:** a 3-D column cloud of a nearly rank-2 matrix, drawn as an elongated ellipsoid or points near a tilted plane.
   - **Contents:** two random probe outputs Ay₁ and Ay₂ landing near the plane. Show the spanned plane Q, the perpendicular residual R from one column to the plane (dotted), and the in-plane discarded part D (dashed).
   - **Placement:** beside "Account for two distinct losses" (line 63), replacing the illustrative 2-D F13 arrow.
   - **Links:** it connects R and QD to the equation ‖E‖²=‖R‖²+‖D‖².
3. **Minor: the trace estimator as quadratic-form cells.** Currently F32 (SignProductFigure) works in arrays. Proposed: draw the 2×2 matrix [[4,1],[1,2]] as a cell grid with zᵢzⱼ sign overlays for each of the four sign vectors, so the diagonal cells always contribute +4 and +2 while the off-diagonal cells flip together. Show the two outcomes 8 and 4 as dots on a number line with mean 6.

## Minor findings

1. [C] Every figure opens with a bold in-figure title (for example "Three snapshots; the same two sensors" and "Mix before selecting a coordinate"). Each also has a "Focus the table and use arrow keys to read its full extent" table that repeats the drawing's values. The skill says to replace bold figure titles with the lead sentence and to drop tables that repeat the drawing. Move the tables into the text equivalent.
2. [E] Spaces are missing in prose. Lines 192 ("returns15"), 225 ("contain150", "actual150-row"), 227 ("means are[…]", "All150"), 229 ("error37.043…", "totaling67.66…", "is7.166769551cm"), 190 ("products:2s+r", "r0"), 281 ("residual[0,0,−2], squared norm4"), 286 ("total3"), 290 ("features100"), 300 ("chapter4", "chapters8–10"), 303 ("version1.9.1") and 69 ("error0").
3. [E] Line 114 shows a raw underscore in learner prose: "B=Σ Q_blockᵀ A_block". Use subscripts or words.
4. [E] F12: the label "tail6" is clipped at the right edge of the first panel. F11's squares are ordered entry0, entry2, entry1.
5. [C] F03 (WeightedColumnProbeLab): the upper head-to-tail plot uses a fixed ±13 range, so the default y=[3,1] is a short arrow near the origin. The ±4 lower plot carries the teaching. Consider a single plot with a fixed range that is legible at the default.
6. [B] Line 31 places CancellationNullFigure after the lab, and its explanation follows in a code caption (line 32). Add one lead sentence before the figure.

## Verified clean
- **Correctness (recomputed):**
  - y=[3,1], projections [2.7,0.9]/[0.3,0.1]/[3,1], residual total 1.8; cancelling probe gives 0 with lost norm 20.
  - Blind-spot residual ‖R‖²=8.6, and the average over all eight sign vectors is 8.6.
  - Smoother diagonal 5/6, 1/3, 5/6. Nyström W=[[1,1],[1,2]] with exact recovery.
  - Exercise E: optimum [−2/7,12/7], residual² 2/7. Exercise F: ‖u‖²=6.
  - Iris rank-one floor 7.166769551 cm, and 7.342506268 after the ×10 petal-length scaling. Pass model 720,000 MACs and 9,720 entries.
- **Necessary conditions are present:** k≥2, p≥2 and k+p≤min(m,n) for Theorem 10.5; full row rank of Ω₁; the same S applied to A and b; embedding over span([A,b]); 0<ε<1; positive-semidefinite assumptions for relative-error trace bounds; undefined relative error at a zero target.
- **Coverage:** all eight blueprint outcomes are taught, each with scratch and library routes (scratch QR/SVD reuse is linked, plus scikit-learn `randomized_svd` with matched settings).
- **Labs:** no prediction gates, and RowSketchLab lets the learner choose any rows (an entity-level control). No page-level overflow at any layout. Console errors are only external `ERR_CONNECTION_CLOSED` resource loads. TeX-scan hits are KaTeX annotations, apart from minor 3.

## Corrections

Author corrections, 2026-10-19 (not independent review). Lesson files changed: `src/learn/data/topics/randomized-linear-algebra.jsx`, `src/learn/components/lesson-labs/RandomizedLinearAlgebraDrawings.jsx`, `RandomizedLinearAlgebraFigures.jsx`, `RandomizedLinearAlgebraFlowLabs.jsx`, `randomized-linear-algebra-flow.css`. Models, drawing data, programmes and stable IDs/anchors are unchanged. Check scripts (topic folder, local): `check-probe-plane.py` (recomputes every added or changed number, 47 checks, 0 failed) and `check-conformance-fixes.cjs` (rendered checks on a production build at 1280 px, 390 px and 768 px with 200% text; result `conformance-fixes-report.json`: 0 failures, 57 figures captured per layout, 1,059 lab states swept).

| Finding | Resolution | Check |
| --- | --- | --- |
| M1 practice leaks (C, D, F) | C: new context and objects (pipeline storing S=[1,1]/√2; A=diag(2,1), b=[1,−1]); answer x=[t,−2t], residual (2t−1)[1,−1], destroyed direction [1,−1]. D: new operator M=[[1,3],[3,6]] (values 13/1, trace 7, [1,13,13] → 9). F: rank-two M=uuᵀ+wwᵀ, u=[1,1,0,0], w=[0,0,2,1], s=2, Gaussian versus coordinate range block (captured 7 vs 2, H=0 vs wwᵀ, 6/5/4 calls, estimates 3/7/11). Hints and solutions rewritten; practice figures C51, C52, C54 show setup only. | `check-probe-plane.py`; `check-conformance-fixes.cjs` scans 16 answer/setup phrases against body, captions, SVG titles/desc, aria labels and the four programme/output files (none found) and confirms no trace-lab preset or trace-deflation operator equals the new D or F operators; RowSketchLab cannot form S=[1,1]/√2. |
| M2 clipped matrix panels | `Matrix` is now a reflowing HTML cell grid (3 significant digits, shading by \|entry\|, exact values for screen readers); font shrinks only when the column is too narrow; 9×40 and 80×30 arrays become heat maps. `Scene` SVGs scale to width instead of scrolling. SpectralBudget/PowerIteration arrays and F13 6×6 arrays removed. | Layout audit: no figure element wider than its box and no inner scroller (data tables excepted) at all three layouts. Remaining internal scrolling: tall/wide data tables (Iris 150 rows, library 40/100-row tables, small summary tables at 200% text), recorded as tables, not drawings. |
| M3 SpectralBudgetLab imperceptible result; controls far away | New `LossLog`: fixed 10⁻³–10³ log axis shared by all presets with the rank-k floor marker, plus a share strip (outside Q hatched cyan / inside Q pale). Controls sit directly under the bars and error panel; the live sentence gives r, reads, both parts, floor and relative error. Same for PowerIterationLab (q row and q=0 baseline). | Sweep of every preset × full k, p, q and seed ranges: marks and text inside the drawing, finite readouts. Desk/phone/zoom screenshots inspected. |
| M4 colour cycles by index | Spectrum bars: kept σ₁…σₖ amber, tail pale, dashed split line labelled "kept: k" / "tail", moving with k (F12, F14, F19, F43, F49). F30 bars neutral with ID 7 outlined amber; F40 bars neutral with the selected z outlined amber. Default Bars/Squares neutral; loss parts use hatched cyan / pale consistently. | Visual inspection (F12, F14, F19, F30, F40). |
| D1 two-stage blocks to scale | New figure C06b after the 1000×80 checkpoint: A, Ω, Y, Q; B=QᵀA = ŨₖΣₖVₖᵀ; Q·Ũₖ = Uₖ, with n, ℓ, k at 1.8 px per index, m cut with a labelled zigzag, pass 1/pass 2 labels, kept storage in amber with entry counts (9,000; 720; 5,405 vs 80,000). Rows wrap at narrow widths. | Numbers in `check-probe-plane.py`; screenshots at 1280/390/768+200%. |
| D2 probe space geometry | F13 replaced by an oblique 3-D drawing: six columns near a tilted plane, probe outputs Aω₁, Aω₂ spanning Q, the kept k=1 direction, and for a₅ the dotted R off the plane and dashed cyan D inside it (0.664 + 3.97 = 4.63), with the whole-matrix split 0.668 / 9.22 against floor 9.84 on a shared linear scale. | `check-probe-plane.py` (orthogonality, values); rendered text-overlap audit clean. |
| D3 trace as quadratic-form cells (minor) | F34 now draws M=[[4,1],[1,2]] as four cell grids of mᵢⱼzᵢzⱼ (diagonal pale, off-diagonal cyan solid/dashed by sign) and a number line with the values 4, 4, 8, 8 and mean 6; the enumeration table is screen-reader only. | Visual inspection; values in `check-probe-plane.py`. |
| m1 bold titles; repeated tables | Every figure title is now a plain lead sentence before the figure; Plane coordinate tables, traced-entry and row-identity tables are screen-reader only; the "Focus the table…" hint is removed; lab tables replaced by live readouts. | Screenshots. |
| m2 missing spaces | All listed instances fixed, plus figure/SVG labels (seed 7, ID 7, row 0, q = 1, record 1, etc.). "Fixture" replaced by "example" in learner prose. | Rendered-text scan for glued word+digit and digit+unit: 0 hits. |
| m3 raw underscore | "B=Σᵢ QᵢᵀAᵢ" with the row-block meaning in words. | Rendered-text scan for raw `_ ^ { } \` and e-notation: 0 hits (small values print as ×10⁻ⁿ). |
| m4 F12 clipping; F11 order | F12 scales to width (no clipping); F11 squares labelled R₀₀, R₁₁, R₂₂ in order. | Layout audit. |
| m5 F03 two plots | Single plot on equal scales covering every reachable output (x ±12.5, y ±4.5), columns as identity-coloured points with dotted residual connectors; float noise prints as 0. | Sweep of all weight values; screenshots. |
| m6 lead before CancellationNullFigure | Lead sentence added (figure lead). | Reading pass. |

Open: SVG labels scale with the drawing, so at 768 px with 200% text they are about 13–15 px against 32 px prose (legible, smaller than text). At 390 px the C03 plot and C06b blocks are small but unclipped; C06b rows wrap. No shared component or CSS outside this topic was changed.

## Closure

Independent closure review, 2026-10-19 (read-only). Source: commit 189457cd plus the working tree. Fresh build at http://localhost:4795.

Evidence:
- 57 figures re-captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. Scratch: `conformance/batch02/closure/randomized-linear-algebra/`.
- Rendered-text leak search (`text.cjs`).
- `python -B` recomputation, plus a read-only run of the author's `check-probe-plane.py`: 47 checks, 0 failed.

**Verdict: accepted.** All four material findings and both material diagram gaps are closed. One residual figure item is listed below.

**Material findings**
- **M1, practice leaks: closed.** Solutions recomputed:
  - Exercise C: S(Ax−b)=(2x₁+x₂)/√2, minimisers [t,−2t], residual (2t−1)[1,−1].
  - Exercise D: 7+6z₁z₂ is 13 or 1, mean 7, and [1,13,13] → 9.
  - Exercise F: the Gaussian block captures 7 with H=0 and 6 calls. The coordinate block captures 2, with H=wwᵀ, probe values 9 or 1, estimates 3, 7 or 11, and 5 calls. The zero M takes 4 calls.

  None of these phrases or operators appears in the rendered body, captions or aria text. The only body hit for "uuᵀ + wwᵀ" is the setup-only practice figure C54. Practice figures C51, C52 and C54 show setup only.
- **M2, clipped matrices: closed.** Matrices are now reflowing grids or heat maps. The geometry scan finds no drawing scrollers at desktop. The scrollers that remain at 390 px and at 768/200% are all `.rla-table-scroll` data tables.
- **M3, SpectralBudget and PowerIteration labs: closed.** The default error is visible on a fixed log axis with the floor marker and a share strip. Controls sit directly under the bars. The readout 1.15 = 0.0856 + 1.07, with floor 1.1, matches the earlier recomputation.
- **M4, colour assigned by index: closed for F12–F19, F30 and F40.** Kept bars are amber, the tail is pale, and the split line is labelled. See residual 1 for F51.

**Diagram gaps**
- **G1 (C06b): closed.** Blocks are drawn to scale with labelled storage: Q 9,000, B 720, and 5,000 + 5 + 400 = 5,405 against A's 80,000. The pass 1 and pass 2 labels are present, and the rows wrap at 768/200%.
- **G2 (F13, now a 3-D plane): closed.** For a₅: R = 0.815 (R² = 0.664), D = 1.99 (D² = 3.97), total 4.63. Whole-matrix losses are 0.668 + 9.22, which is at least the floor 9.84.
- **G3 (F34 sign cells): closed.** Cell sums are 8, 4, 4, 8 with mean 6.

**Minor findings**
- **m1–m6: closed.**
  - Bold figure titles are gone, and the repeated coordinate tables are now read by screen readers only.
  - The glued-digit scan of prose finds only the identifiers `float64` and `stop2`.
  - The Q_block notation is now Σᵢ QᵢᵀAᵢ.
  - F11 is labelled in order.
  - F03 is a single plot.
  - A lead sentence now precedes the cancellation figure.
- No duplicated sentences and no empty headings.

**Residual items (not blocking)**
1. **F51 (`LatentNoiseObjectFigure`, practice setup), 30-bar spectrum strip.**
   - Its labels are 7 px at desktop and about 3 px at 390 px (`desk-F51.png`, `phone-F51.png`). They cannot be read, and this case is not covered by the shared small-label item.
   - Its tail bars still cycle identity hues by index (cyan, rose, lavender…), which is the M4 pattern.
   - Fix: draw the tail neutral and give the strip a minimum height and font size, or label only σ₁–σ₄ and σ₃₀.
2. **C06b at 768/200%:** the lift row wraps as "Q", "×", "=", "Ũₖ", so both operators come before the second operand. Keep each operator attached to its following operand.
3. **F03:** the fixed ±12.5 range leaves the default y = [3,1] short. This is intentional (the range covers every reachable output) and acceptable.

### Follow-up after review (2026-10-19)

| Item | Resolution | Check |
| --- | --- | --- |
| C49 (Exercise A setup) 30-bar spectrum: labels about 7 px on desktop and 3 px on phone | Replaced by a compact `SpectrumStrip`: value axis 0/30/60, 12-unit slots, index labels only at 1, 3, 10, 20 and 30, values printed only on the three kept bars, one sentence label "tail: σ₄…σ₃₀ ≤ 0.665". Labels are about 15 px on desktop and 12 px on phone. | Rendered check rerun (0 failures); screenshots at 1280, 390 and 768 px with 200% text inspected. |
| C49 tail colour | Kept σ₁–σ₃ are amber; every tail bar is one neutral colour; dashed line at the boundary. | Visual inspection. |
| C06b lift row wrapped as "Q × = Ũₖ" at 768 px with 200% text | Each operator now sits in a non-wrapping group with the operand that follows it (`.rla-block-group`), so a row can only break before an operator. | Screenshots at all three layouts: "× Ũₖ" and "= Uₖ" stay together. |

**Closure addendum (2026-10-19, follow-up confirmed).** Fresh build, checked at 1280, 390 and 768 px with 200% text; screenshots are in scratch `conformance/batch02/closure/q/`.
- **Spectrum practice-setup figure (now C49):**
  - value axis runs 0–60;
  - index labels 1, 3, 10, 20 and 30;
  - the three kept bars are amber, with values 55, 49 and 31, separated by a dashed split line;
  - one neutral tail, labelled "σ₄…σ₃₀ ≤ 0.665";
  - legible at every layout.

  At 390 px, the "55" value label sits tight against its bar top, which is acceptable.
- **C06b at 768/200%:** the lift row now reads "Q × Ũₖ", then "= Uₖ", keeping each operator with its operand.
- **Residuals 1 and 2:** closed.
