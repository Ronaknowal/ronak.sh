# Matrix Calculus & Jacobians — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/matrix-calculus-jacobians. Inspected: desktop 1280×900 (64 tiles; sections 1–7 and selected section 9 tiles), 390×844 (50 tiles, sampled) and 768×1024 with `html{font-size:200%}` (103 tiles, sampled), plus an overlap/overflow scan of all 167 SVG drawings at each layout (scratch `conformance/batch01/mc/`). Numbers were recomputed by hand and with Python `-B` (affine batch, implicit solve/adjoint, softmax, Hessian, practice answers).

## Material findings
1. [B] Section 4 `ChainCompositionFigure` (`matrix-calculus-jacobians.jsx:97`) draws two panels titled "Two q-weighted contributions join at the scalar objective", showing q₁=1, q₂=−1, L=24 and rate 12. The scalar objective L=q·z and the weights q are defined only in section 5 (`…jsx:107`). The section-4 reader meets an undefined symbol and an undefined objective inside the first chain-rule picture, which is skill failure mode 2. Fix: remove the objective panels from the section-4 figure (end at z and its rate (10,−2)). Show them first in section 5, beside `AdjointPairingFigure`, where L=q·z is introduced.
2. [C] The five labs (`MatrixCalculusFlowLabs.jsx:10`, `Investigation`) each render a visible h3 lab title such as "Collect every use of one selected shared parameter", which conflicts with the skill's "no separate lab headings". Several also carry more controls than their question needs:
   - `ChainRuleLab` has a route-emphasis select, direction select, objective select, four emphasis buttons, an input-point select and reset.
   - `LocalJacobianLab` adds base-point sliders to its direction and step selects.
   - `AffineGradientLab` places parameter kind, four cell buttons, fixture, reduction and reset below seven matrix grids (`mc/tiles/desk-t26.png`), so the controls are not directly under the drawing they change.

   The affine readout also uses an undefined symbol ("incoming G=R/2"). Fix: drop the h3 and state the question in the lead sentence. Keep at most three controls per lab:
   - chain: direction, q, input point;
   - local: direction, step;
   - affine: selected parameter cell (clicking the grid), objective reduction.

   Put the controls immediately under the contribution network, fold fixture and route-emphasis choices into prose suggestions, and write "G=(Y−T)/N" in the affine readout.
3. [E/B] Raw underscores in learner prose in the core sections: `…jsx:116` "g_z=(1,−1), g_y=(10,−2), and g_x=Aᵀg_y", and "G_W", "G_b", "G_X" throughout section 6 (`…jsx:126-150`, rendered at `mc/tiles/desk-t16.png`, `desk-t22.png`). Section 5 writes the same object as gₓ (`…jsx:107`), so the lesson uses two notations for one symbol. Fix: render these as subscripts (g_z → g_z in MathBlock, or Unicode gᵧ/G with a subscript span) consistently throughout the lesson.
4. [B] Author/process language (skill failure mode 12):
   - `…jsx:92`: "The original NumPy programs require NumPy… The additional library bridges…".
   - `…jsx:130` (figure label): "A; nonsymmetric prepared fixture".

   Fix: "The NumPy programs require NumPy…" and "A (nonsymmetric)".

## Diagram and illustration gaps
1. The field's canonical Jacobian picture, a nonlinear map taking a small grid patch to a nearly parallelogram-shaped patch, is not drawn. The lesson shows Δx→JΔx as single arrows (`JacobianMeaningFigure`, `LocalJacobianLab`), but never shows that J describes the whole neighbourhood. Proposed drawing, placed in section 2 just before `JacobianMeaningFigure`, using the running polynomial f(x₁,x₂)=(x₁²+x₂, x₁x₂) at (2,3):
   - Left: a small square of side 0.2 around (2,3), with e₁/e₂ edges coloured pale and cyan.
   - Right: its exact curved image under f (amber outline), overlaid with the parallelogram spanned by the J columns (4,3) and (1,2) (dashed). Label the columns "∂f/∂x₁" and "∂f/∂x₂".
   - Below: a second pair at side 0.05 showing the gap shrinking.
2. (minor) Cut repetition of the matrix-product quadruple. The "Left coefficients / Right coefficients / Product / index contraction" set recurs about ten times at very large cell size (cells ≈130 px, digits ≈26 px at desktop; `mc/tiles/desk-t12.png`), producing a long wall of equal-weight grids. Halve the cell size, colour the left operand amber and the right operand cyan dashed (module vocabulary), and use the full quadruple only for the first product. Later products can use a compact single-row form.

## Minor findings
1. [C] Many figures carry bold standalone titles ("Original square and two added strips", "Input movement", "x coordinates and directional rates"). The reading-flow rule asks for a lead sentence, not a figure title. Convert these titles to in-drawing labels or lead sentences.
2. [C] Operand identity uses amber for both the selected row and the selected column in the product drawings (`desk-t11.png`, `desk-t12.png`). The module vocabulary uses cyan dashed for the second operand.
3. [B] Figure labels use ASCII "x1, x2, y1, z1" (`desk-t10.png`) while the prose uses x₁, y₁.
4. [D] The practice item "Design a check that can reveal a transpose mistake" reuses the body's J=[[4,1],[3,2]]. Use a fresh nonsymmetric function and point so the learner must build J.
5. [E] At 768 px with 200% text the reading column is about 360 px wide and the page reaches about 246,000 px. This is a site-level layout shared by all topics, made heavier here by 167 drawings.

## Verified clean
- Coverage: all six blueprint outcomes are taught with traced fixtures. These include entries/units/shape/evaluation point; rate vs predicted change vs actual output with the remainder definition; chain-rule order, JVP vs VJP and the adjoint pairing argument; entrywise affine weight/bias/input gradients; central/forward truncation, kinks, complex step and loss scaling; and the matrix square, implicit solve/adjoint, inverse, softmax and Hessian.
- Numbers recompute:
  - Square 0.0401 vs 0.04; J(2,3)=[[4,1],[3,2]]; residuals (0.0001,−0.0002) and their quarter.
  - Chain diag(10,2)A=[[10,20],[−2,2]] and its reversed order [[10,4],[−10,2]]; g_x=(12,18); branch sum 7.
  - Frobenius pairing −0.4; Y=[[5,2],[1,−3]], L=11.5, G=[[2,1],[.5,−2.5]], XᵀG=[[3.5,−6.5],[3.5,4.5]], bias (2.5,−1.5), GWᵀ=[[1,5],[3,−1.5]].
  - Implicit u=(0.2,0.6), du=(−0.32,0.44); nonsymmetric u=(1,5)/7, du=(−10,13)/49, λ=(1,−5)/7, G_A=[[−1,−5],[5,25]]/49, pairing −36/49.
  - Softmax rate (2/9,1/9,−1/3); Hessian Hv=(5,6) and 2−t+8t²; descent 2−10η+16η²; S gradient (−1.317642,1.44) and rate −4.075284.
  - All seven practice solutions.
- Necessary conditions kept: differentiability (with the partial-existence counterexample); invertibility for the solve/inverse derivatives; analytic extension for the complex step; symmetry required for 2Bx; C² for a symmetric Hessian; the Euclidean inner product behind "gradient".
- Strong drawings: area strips and corner inset, tangent with local inset, product-rule strips, partial motion panels, units rulers, rectangular seeds, remainder scaling, the partial-existence counterexample, contribution networks for shared weight/bias/input, broadcast/sum/mean/transpose reverse rules, residual-square loss areas, secant/kink panels, complex-step plane, dual primitives, seed-cost diagrams, implicit and adjoint solves, softmax coupling, Hessian change.
- No page-level horizontal overflow, console errors or SVG text overlaps (one benign ".3 g" label contact in `DescentDirectionFigure`); no green/olive. Scratch (dual numbers, QR-based implicit solver) and NumPy/SciPy/PyTorch routes are both explained, and practice has hints and solutions.

## Corrections

Author corrections, 2026-10-19 (not independent review). Changed files: `src/learn/data/topics/matrix-calculus-jacobians.jsx`, `src/learn/components/lesson-labs/MatrixCalculusDrawings.jsx`, `MatrixCalculusFigures.jsx`, `MatrixCalculusFlowLabs.jsx`, `matrix-calculus-flow.css`. No model, programme or public asset changed. Checks: `docs/teaching/math-foundations-reading-flow/matrix-calculus-jacobians/check-skill-conformance-corrections.cjs` (Playwright/Edge against a private production build; result `skill-conformance-corrections-checks.json` in the same folder) at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. Ledger proposal: `make-ledger-row-proposal.py` → `ledger-row-proposal.json` (same folder).

Material findings
1. Objective used before definition. `ChainPaths` gained `objective={false}`; the section-4 `ChainCompositionFigure` now ends at z and its rate (10,−2). The q-weighted join was extracted as `ObjectiveJoin` and first appears in section 5 at the top of `AdjointPairingFigure` (values z=(25,1) → L=24; rates (10,−2) → 12), after L=q·z is defined. Check: `chainFigureHasObjective=false`, `adjointFigureShowsObjective=true` at all three layouts; screenshots of both figures inspected.
2. Lab headings and controls. `Investigation` no longer renders an h3 (aria-label kept); each lab question is now the lead sentence before it. Chain lab: direction v, weights q, input point x only (route emphasis, focus buttons and reset removed; prose suggests reading the amber rates, then the dashed returning sensitivities), controls directly under the trace. Local lab: direction and step only, under the two plots (base-point sliders and reset removed; base fixed at (2,3); lead sentence no longer mentions them). Affine lab: select a parameter by clicking a cell of XᵀG or the bias gradient (keyboard-operable SVG buttons), plus the reduction select, directly under the contribution network; fixture choices moved into a prose paragraph after the lab; Y, T and GWᵀ grids dropped (X and G kept as the sources of the products); readout now says `G=(Y−T)/N with N=2` (or `G=Y−T` for the sum). Check: headings 0 in all five labs; controls 2/3/2/3/2; full sweep of every control combination (28, 64, 12, 80, 9 states) with no marks outside a drawing, no stacked labels and no NaN/Infinity at every layout.
3. Raw underscores and two notations. g<sub>x</sub>, g<sub>y</sub>, g<sub>z</sub>, J<sub>g</sub>, J<sub>f</sub>, G<sub>W</sub>, G<sub>b</sub>, G<sub>X</sub>, G<sub>A</sub>, ‖A‖<sub>F</sub> now use real subscripts throughout prose and practice (the gₓ/gᵧ Unicode forms were replaced so one notation is used). Check: rendered-text scan for `_ ^ { } \` outside code and formulas returns nothing at all layouts.
4. Process language. "The original NumPy programs… The additional library bridges…" → "The NumPy programs… The PyTorch and SciPy programs state their dependencies where they appear."; figure label "A; nonsymmetric prepared fixture" → "A (nonsymmetric)". Check: process-wording scan empty.

Diagram gaps
1. Canonical neighbourhood picture. New `NeighbourhoodPatchFigure` in section 2 before `JacobianMeaningFigure`, with a lead sentence and a walk-through: input square corner (2,3), side 0.2 (pale e₁ edge, dashed cyan e₂ edge); its exact image under f (amber) against the dashed parallelogram spanned by 0.2×(4,3) and 0.2×(1,2) labelled ∂f/∂x₁, ∂f/∂x₂; far-corner gap marked with a dotted connector. Second row at side 0.05, magnified 4× so the square looks the same size. Numbers recomputed: f(2+h,3+h)=(7+5h+h², 6+5h+h²) vs linear (7+5h, 6+5h), gap (h²,h²) = (0.04,0.04) and (0.0025,0.0025); det J=4·2−1·3=5. Labels set at 17 px in the drawing; checked for overlap/outside marks at all layouts and inspected (desktop and 768 px/200%). A square around (2,3) was drawn with its corner at (2,3) so both columns start from one labelled point.
2. Matrix-product repetition (minor). Matrix grids now render at a fixed scale (`width: w/16 rem`, ≈79 px cells and 14 px digits at desktop instead of ≈130 px; they scale with root text). The full quadruple is kept only for the first product (section 4, correct order); every later product uses a compact single row `left × right = product` with a one-line contraction ("Amber row 1 meets dashed column 1: 10×1 + (−2)×(−1) = 12"), wrapping to a stack at narrow widths. Inspected composition-order, adjoint-pairing, frobenius and implicit-adjoint screenshots.

Minor findings
1. Bold standalone titles: `.mc-panel-title` restyled from a bold heading to a muted in-drawing label (normal weight, smaller); each figure keeps its lead sentence. Titles were not rewritten one by one.
2. Operand colours: the right operand's selected column is now cyan dashed in every product drawing; the left row stays amber.
3. ASCII labels: x₁, y₁, z₁, ∂L/∂x₁, q₁, e₁/e₂, f₁… now use subscript digits (`sub` helper) in the chain, rectangular-Jacobian and seed drawings; the bias source nodes read b[0], b[1] like the code indices.
4. Transpose practice: now uses k(x₁,x₂)=(x₁x₂, x₁+x₂²) at (3,−1), J=[[−1,3],[1,−2]]; solution gives Je₁=(−1,1) vs Jᵀe₁=(−1,3), Je₂=(3,−2) vs Jᵀe₂=(1,−2), J(1,1)=(2,−1) vs Jᵀ(1,1)=(0,1), and why symmetric J or a vanishing J hides the bug. Check: answer/setup phrases for all eight practice tasks absent from the body, figure text and every swept lab state (`bodyLeaks` and lab `leaks` empty at all layouts).
5. Site-level 768 px/200% layout: not changed (shared reader). SVG labels in this lesson do not scale with root text, so at 768 px/200% they render at roughly 13–15 px beside 32 px body text; a shared decision on SVG label scaling is needed rather than a per-topic fix.

Also fixed: the `DescentDirectionFigure` "x=(1,−1)" label moved left so it no longer touches ".3 g". No console errors and no page-level horizontal overflow at any layout.


## Closure

Reviewer: independent, 2026-10-19. Source: working tree on 189457cd (uncommitted fix pass), rendered from the fresh production build at http://localhost:4795.

Evidence (scratch `conformance/batch01/closure/mc/`):
- Neighbourhood figure at 1280, 390 and 768@200% (`figs/*Exact_curved_image.png`).
- Seed figure (`figs/*Input_sensitivity.png`).
- Desktop region shots of sections 4 and 5 (`chain.png`, `adjoint.png`).
- All five lab sections at 1280 and 390 (`lab-*.png`), with DOM counts of headings and controls.
- Rendered-text scan at all three layouts: raw notation, empty headings, duplicates, SVG overlap or out-of-box text, overflow, page errors, and 16 practice-answer strings.
- Recomputed by hand:
  - Neighbourhood: f(2+h,3+h) = (7+5h+h², 6+5h+h²) against the linear (7+5h, 6+5h), so the gap is (h², h²): 0.04 at h=0.2 and 0.0025 at h=0.05. det J = 5.
  - Transpose practice, k=(x₁x₂, x₁+x₂²) at (3,−1): J=[[−1,3],[1,−2]]. Je₁=(−1,1) vs Jᵀe₁=(−1,3); Je₂=(3,−2) vs Jᵀe₂=(1,−2); J(1,1)=(2,−1) vs Jᵀ(1,1)=(0,1).
  - Section-5 pullback: (diag(10,2)A)ᵀ = [[10,−2],[20,2]] applied to q gives (12,18).

| Finding | Status | Evidence |
| --- | --- | --- |
| M1 objective before definition | Closed | The section-4 figure ends at z with rate (10,−2), and no q or L appears there (`chain.png`). Section 5 opens with the joins z=(25,1)→L=24 and (10,−2)→12 after defining L=q·z (`adjoint.png`). |
| M2 lab headings and controls | Closed | 0 headings in all five labs. Controls: local 2, chain 3, affine 1 select plus clickable XᵀG/bias cells, softmax 3, each under its trace. The affine readout reads "G=(Y−T)/N with N=2" (`lab-desk-affine-gradient.png`). |
| M3 raw underscores and two notations | Closed | Real subscripts throughout. The scan found 0 raw notation outside code; its only flag is the plain-text download file name `matrix_decomposition_scratch.py`. |
| M4 process language | Closed | "The NumPy programs…", "A (nonsymmetric)". |
| Gap 1 neighbourhood picture | Closed | The input square at (2,3), its exact amber image and the dashed J parallelogram from the columns (4,3) and (1,2) are labelled ∂f/∂x₁ and ∂f/∂x₂. A far-corner gap is drawn in two rows: side 0.2 and side 0.05 magnified ×4. The numbers are correct. |
| Gap 2 product repetition | Closed | The full quadruple appears only for the first product. Later products use a compact "left × right = product" row with a one-line contraction. Cells are about 79 px; the right column is cyan dashed. |
| m1 bold titles | Closed | Muted in-drawing labels. |
| m2 operand colours | Closed | Left row amber, right column cyan dashed. |
| m3 ASCII labels | Closed | Subscript digits throughout. |
| m4 transpose practice reuse | Closed | New function and point (verified above). |
| m5 SVG labels about 13–15 px at 768/200% | Open, shared | Site-wide SVG label-scaling decision. Labels stay legible (`figs/z768-Exact_curved_image.png`). |

Practice-leak scan:
- 0 body occurrences of (0.41,−0.88), (0.4,−0.9), (9,0), 2(Y−T)/(Nm), [[−1,3],[1,−2]], (6,2)/49, (1,2)/7, 2/49, 3−h², (3,−1) and [[−1,−5],[−2,−10]].
- Hits for "x₁+3x₂", "[[1,3],[4,−4]]", "(5,4)" and "(−7,−4)" are inside the section-2 and section-8 in-body exercises' own solution disclosures.
- "(−1,3)" appears as the descent direction −g and as the Hessian table's ggᵀv. Both are coincidental values from unrelated calculations.

Regression scan at 1280/390/768@200%:
- 0 empty headings, 0 SVG text overlaps or out-of-box text, no overflow, no page errors.
- One shared panel caption between the chain lab and the static chain figure, which is intended.
- The `DescentDirectionFigure` ".3 g" label contact is fixed.

New minor findings:
1. [C] At 390 px the chain lab's three selects sit below the full value/rate/sensitivity trace, about 2,000 px below its top (`lab-phone-chain-rule.png`). A learner changing v cannot see the x/y panels at the same time. Move the selects under the first row, or make the readout sticky on narrow screens.
2. [C] The finite-difference lab still exposes four controls (function, point, step, selected step). It was outside the original finding. Consider selecting a step by clicking the error plot.

Verdict after corrections: accepted. All material findings and diagram gaps are closed. Minor 5 stays open as a shared SVG label-scaling item.
