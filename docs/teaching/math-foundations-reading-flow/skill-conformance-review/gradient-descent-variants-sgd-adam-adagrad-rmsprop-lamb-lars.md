# Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS) — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson source `src/learn/data/topics/gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars.jsx` and the `GradientVariants*` components are unchanged in the working tree). Reviewer: independent.
Verdict: material improvements

Evidence: the production build at http://localhost:4795. Full-page tiles at 1280×900 (126), 390×844 (186) and 768×1024 with 200% root text (334); desktop contact sheets; element shots of G01, G02, G06, G11, G17, G29, G52, G63; a per-figure scroll-region scan at all three layouts; and an SVG DOM dump of G17. All files are in the session scratchpad `conformance/batch03/gd*/`. Numbers were recomputed in `conformance/batch03/gd_check.py` with `python -B`.

## Material findings
1. [C/E] Every drawing (`Scene` in `GradientVariantsDrawings.jsx` sets `minWidth: width/16 rem`, and `.gv-svg{max-width:none}`) sits in a horizontal scroll box and is never recomposed for narrow screens. Evidence from the scroll scan:
   - At 1280 px, 17 figures already overflow the reading column: G02, G06 (1.21×, with the "Update4" label cut at the edge), G09, G11, G15, G64, G37, G38, G39, G54 (1.26×), G55, G56, G57, G58, G59, G62 and G63 (1.34×).
   - At 390 px all 64 figures and labs overflow, by up to 2.99× (G63, G54, G06, G56, G62, G37).
   - At 768 px with 200% text all 64 overflow, by up to 5.05×. The G11 shot at that layout shows only the row labels; every value is off-screen.

   A reader on a phone sees a third of each drawing at a time. Fix: let SVGs scale to the column (`width:100%`, viewBox-relative label size with a minimum). Where labels cannot stay legible, recompose wide scenes into stacked panels, for example G06 into two batch rows of 12 cells and G54 and G62 into vertical lanes. Reflow the wide tables vertically.
2. [C] G17 (momentum trajectory lab, the main picture for §3) is unreadable at its reset state:
   - The comparison view auto-scales to ±4306.58, because the lookahead run diverges: a = ηc = 1.6 is above its bound 2(1+β)/(1+2β) = 1.385. All three paths then collapse into about one pixel. The DOM dump puts every path vertex within 0.2 px of (240, 210).
   - The ±2.75 "first-move" inset draws only the first segment, [2, 1] → [1.84, −0.6], which is identical for all three methods, so only the olive Nesterov line is visible.
   - The legend ("sgd / momentum / nesterov / Selected evaluation point") is plain text with no line swatches.

   The zigzag-versus-momentum contrast the section promises ("Imagine following gradients through a narrow valley") is never visible. Fix:
   - Fix the view to the start box (±2.5 on equal axes) and mark off-scale escape with an arrow and a label.
   - Draw every method's path up to the selected update.
   - Default to a stable lookahead setting, for example rate .05.
   - Add a swatch and a shape for each series.
3. [C] The moves in the decay and block figures are too small to see:
   - G41 (plain decay identity) and the G42 lab draw moves of 0.02–0.12 on a ±12 domain. The "coupled direct" and "shrink then data" routes render as a 3 px squiggle near [2, 10] (desk-071), and the legend text has no swatches.
   - In G45, the [.3, .4] block's 0.1-long move on ±4.8 is barely visible.

   The claimed feature, that the two routes meet at [1.88, 10] through the intermediate point [1.98, 9.9], is not perceptible. Fix: add a local panel on equal axes around the start point (for example x 1.8–2.05, y 9.85–10.05) showing the radial-shrink arrow and the data arrow. Keep the ±12 view only as a locator inset, and add swatches.
4. [C] G55 (training trace) plots only two endpoint marks per method: 3.39 at update 0 and ≈0.002 at update 160. The three methods overlap, so the plot shows nothing. The caption apologises: "No intermediate optimization curve is interpolated. Overlapping endpoint marks are separated by exact method-labelled numerical rows." Fix: have `controlled_optimizer_training.py` record the full training loss after each of the 160 events for each method, and plot three real curves on a log y-axis with per-method shape and colour. Otherwise drop the plot and keep the table.
5. [C] Lab layout in all 14 labs (G03, G10, G17, G20, G23, G25, G32, G34, G37, G42, G52, G58, G61, G63):
   - The control block renders above the drawing (for example desk-003/004, desk-029, desk-089).
   - Each lab is preceded by a paragraph that lists control ranges and reset values (lines 42, 82, 133, 145, 177, 189, 222, 227, 239, 276, 329, 358, 378, 385) instead of the lab's question.
   - G17 has six controls and G52 has six controls plus reset, more than their questions need.

   Fix: put one compact control row under each visual and replace each range paragraph with a one-sentence question. Trim G17 to method, β and update; trim G52 to method, block preset and rate, with γ and λ shown as fixed values.
6. [C colour] The shared palette `colors` in `GradientVariantsDrawings.jsx` includes olive `#a9b688` as identity hue 3. It is visible on:
   - the a3 curve in G01 and G03;
   - the event-3 bars in G08, G12, G24 and G29;
   - the Nesterov path in G17;
   - batch 3 in G06.

   The module vocabulary forbids green/olive. Amber is also used as the identity of observation a1, and then again for "Used gradient" in G03, while cyan is reused for "Full mean". Selection and identity therefore collide. Fix: replace the olive hue with a permitted identity hue plus a distinct marker shape. Reserve amber for the selected or used result and draw "Full mean" with the pale reference colour and a dashed line.
7. [B] Terms are used before they are taught:
   - G11 at line 93 (§2) is titled "Two coordinates flow through actual Adam operands". Lines 92–94 introduce retention factors, epsilon, and raw and corrected first and square histories, which §4–§5 teach later. The prose admits this with "Sections 4/5 define … formally".
   - The opening (line 26) sends the reader to "modal-root and online-regret branches" before either is defined.

   Fix: move G11 to the start of §5 as the Adam anatomy (see diagram gap 3). In §2, use a term-free preview, or none.
8. [B] Author, process and verifier language reaches the learner:
   - Line 55: "The original numerical programs … The new scalar-mode and online-cycle programs".
   - Line 385: "uses the original after-five NumPy state … not by a JavaScript substitute for its PCG generator".
   - Line 387: "The other prepared branches".
   - 19 figure readouts of the form "Shared axes: Update t 0 to 10; Parameter / mean ± SD -0.56991 to 1.34616".
   - "Comparison domain uses all three complete 24-update traces…" and "All selected states remain within the declared 100000-coordinate replay bound" (G17).
   - "Actual plot domain … It includes both parameter endpoints" (G03).

   Fix: delete these readouts. Rewrite the rest as statements about the subject, for example "Every program below runs on Python 3.12 with NumPy; three also need PyTorch."
9. [E] Raw or broken notation appears in learner text:
   - Line 125 renders "storedq 1=x 1+βv 1" with its subscripts lost.
   - Line 128: "v_new=βv_old−ηg … q_new=q_old−η(g+βb_new)".
   - Line 143: "x_new … x_old … x_previous".
   - Line 253: "0≤β₁, t≤β₁<√β₂<1" and "β₁, t=β₁ζ^(t −1)", where the comma reads as a separator.

   Fix: typeset these with the existing `MathBlock`/inline math, for example β₁,ₜ ≤ β₁ and β₁,ₜ = β₁ζ^{t−1}.
10. [D] Two practice answers can be read off the page:
    - The answers to "A maximum and an event clock carry different information" (line 417: 10.461283 and 9.142925) are printed in the body (line 237) and are shown in G36 and in the G37 lab at events 5 and 6.
    - "Keep the correct modal stability region" (β = .5, a = 2) can be set directly in the G20 lab (β 0–.95, a .02–4), which shows both root pairs and radii.

    Fix: change the practice values. For example, use spike inputs 2, 5, .3 with β₂ = .8 for the first, and β = .97 (outside the lab's range) or a symbolic boundary derivation for the second.

## Diagram and illustration gaps
1. **Momentum in a narrow valley (the field's standard picture).** It is currently a 1-D ruler (G12) plus the unreadable G17 (finding 2). Proposed drawing: a static figure at the start of §3. Show contours of F = (x² + 20y²)/2 on equal axes and draw two paths from [2, 1] for 12 events:
   - plain descent at η = .08, a cyan dashed line with square markers;
   - heavy-ball with β = .8, an amber line with circle markers.

   Label the steep y-direction "alternates, cancels in b" and the shallow x-direction "consistent, accumulates in b". Mark event 3 on both paths with its buffer vector drawn as an arrow. Place it before G12, so the 1-D trace reads as a cross-section of it.
2. **Why per-coordinate scaling helps, and when it does not.** G28 currently draws a static ellipse with no steps. Proposed drawing: two side-by-side panels with a shared scale.
   - (a) Axis-aligned valley with H = diag(1, 12): gradient-descent and RMSProp/Adam paths from the same start for 10 events. The adaptive path straightens because each coordinate is rescaled.
   - (b) The lesson's rotated H = [[6.5, −5.5], [−5.5, 6.5]]: the same two paths, where the diagonal rescaling cannot align the steps with the eigenaxes.

   Label the per-coordinate denominators √v₁ and √v₂ on the axes. Place it in §4 just before G28. It is the geometric reason adaptive methods exist and the bridge to Second-Order Methods.
3. **Adam anatomy as a state loop.** Section 5 has weight bars (G29–G31) but never draws the update machine. Proposed drawing: the incoming gradient gₜ splits into two lanes.
   - Upper lane: an EMA box with β₁ feeding raw mₜ, then "÷(1−β₁ᵗ)", then m̂ₜ.
   - Lower lane: square, then an EMA box with β₂ feeding raw vₜ, then "÷(1−β₂ᵗ)", then v̂ₜ, then √·+ε.
   - The lanes join at a divide node, then "×ηₜ", then θₜ₋₁ → θₜ.

   Draw a feedback arrow from raw mₜ and vₜ, and the counter t, back into the next event, labelled "stored state". Mark m̂ and v̂ as temporary with a dotted outline. Show the numbers for gₜ = [2, .2] (the existing G11 values). This replaces G11's §2 placement (finding 7). Re-use the same drawing in §6 with a "+λθ" branch inserted before the EMAs (coupled L2) versus a "×(1−ηλ)" branch on θ (AdamW).
4. **The block that LARS and LAMB normalise.** Currently every block is a 2-vector in a plane (G45–G52), so the real object, a layer's weight tensor among other layers, is never drawn. Proposed drawing: a three-layer stack drawn to relative size.
   - Layers: a 3×3 grid "W₁ (conv, 432 entries)", a 4×6 grid "W₂ (dense)", and a 1×4 strip "b₂ (bias, excluded)".
   - Beside each, two bars for ‖W_l‖ and ‖g_l‖ and the computed trust ratio r_l.
   - An arrow per layer showing ‖ΔW_l‖ = η·r_l·‖g_l‖ as the same fraction ηγ of ‖W_l‖ under LARS, contrasted with a global-rate row where the relative changes differ by 10×.

   Place it at the start of §7, before G45.
5. (Minor) **SGD noise in 2-D.** Proposed drawing: on the G28 ellipse, draw five seeded mini-batch paths (B = 1) as thin lines next to the full-batch path, to give the sampling-variance idea in §2 a geometric picture. G10 already teaches the scalar moments.

## Minor findings
1. Each figure starts with a bold `figcaption` title (`.gv-title`, for example "Four sample losses and their empirical mean"). This acts as a figure banner; the skill asks for a lead sentence instead.
2. Many figures append a table that repeats the drawn values: the G01 loss table, the "Literal weighting operation" tables in G24 and G29, the 16-row G07 table, the 32-row G53 table, and raw PCG64 state integers in G56 and G63. Keep the tables as text equivalents, but collapse long ones or move them to accessible descriptions.
3. Static figure G22 renders the same AdaptiveView as lab G23 (desk-040 equals desk-043), and G57 duplicates G58 (desk-103 equals desk-104). The AdaGrad figure also shows a "First memory" row, which AdaGrad does not have.
4. The full `SmallOptimizer` class is printed in four programs (coupled_and_direct_decay, adaptive_gradient_history, controlled_optimizer_training, optimizer_state_resume). Show it once and import or link it afterwards.
5. G26 (epsilon placement) uses a meaningless vertical axis "Convention lane" from 0 to 1. Two labelled horizontal bars on a log₁₀ denominator axis would say the same thing.
6. G56 is sentences joined by arrows ("Parameters + memories + active count 5 → Next supplied-noise update"), not a drawing of the state.
7. Typos: "Goodfellow,Bengio" (line 424), "section5" (line 291), "remains5" (line 417).
8. Specialist depth: the lesson has no note on where practice is heading (Adafactor's factored second moment, Lion, schedule-free variants, Muon as a link to Second-Order Methods) and none on the large-batch linear-scaling and warmup rule that motivates LARS. Add short dated pointers or a destination note.
9. In G11 and the join figures, "g2" means coordinate 2, while elsewhere g₂ means the gradient at event 2.

## Verified clean
- Coverage: all eight blueprint outcomes are taught, with derivations, programmes and practice.
- These numbers recompute exactly (`gd_check.py`):
  - F(1) = 3, F(0) = 2.5, F(1.4) = 3.48;
  - pair-mean variance 5/2; subset variances 5, 5/3, 0;
  - momentum 5 → 4 → 2.3 → .31 with buffers 10, 17, 19.9;
  - rate placement .61 versus .52; Nesterov q = 3.1, v = −1.52, θ = 2.48, stored q = 1.112;
  - AdaGrad sums [12, 16] and a step of ≈.1; RMS history; epsilon directions .00990099 and ≈9.95e−7;
  - Adam raw .372 and .139104, masses .271 and .029701, corrected 1.372694 and 4.683479;
  - vmax 4.284 and its corrected values 15.808118, 10.461283, 9.142925, 8.211567;
  - online cycle square history 8.1, 1.71, 1.071 with endpoints +.00445305 and −.06027803;
  - shrink 9.65349; LARS relative movements .01 and .019091; LAMB u ≈ [1.3, 1.4] with norm-.5 move;
  - accumulation .866667, .95, .93; practice 1, 2, 3 and 4 answers.
- The heavy-ball and lookahead stability conditions and the Jury-type criterion are correct (1+D > 0 follows from the other two conditions). The quoted radii .894427, .618634 and 1.796290 and the practice-7 roots are correct. The AMSGrad hypotheses (β₁,ₜ ≤ β₁, β₁/√β₂ < 1, α/√t) match Reddi et al.
- Necessary conditions are retained throughout: unbiasedness is conditional on the sampling rule; the stationary-variance formula is limited to its scalar model; the LARS first-step equality becomes a bound with decay; zero-norm fallbacks are declared; the resume claim is limited to local float64.
- No page-level horizontal overflow at any of the three layouts (scrollWidth equals clientWidth) and no page errors.
- Drawings that work well at desktop: G07 (16-outcome grid), G04 (gradient parallelogram), G18/G19 (root circles), G28 (rotated ellipse with eigenaxes), G59 (state vectors as cell rows).
- Practice has hints and full solutions behind disclosures. Scratch (NumPy/stdlib) and library (torch.optim SGD/Adagrad/RMSprop/Adam/AdamW and AMSGrad state parity) routes are both explained, with downloads listed.

## Corrections

Author: topic fixer, 2026-10-19 (self-check, not independent review). Checks live in the local topic folder `docs/teaching/math-foundations-reading-flow/gradient-descent-variants-sgd-adam-adagrad-rmsprop-lamb-lars/`:
- `check-conformance-corrections.py` recomputes every added number and scans the rewritten practice tasks for leaks (281/281 pass).
- `check-conformance-corrections-browser.cjs` checks the production build at 1280 px, 390 px and 768 px with 200% root text. It covers page and figure overflow, console errors, raw `_ ^ { }`/TeX in rendered text, SVG labels outside their drawing or overlapping, labels rendering below 11 px, and controls placed below each lab's first drawing. It also sweeps every lab slider end and select option at 1280 px and 390 px (188 states).
- `conformance-programmes.mjs` and `conformance-run-programmes.py` hold the programme edits and their re-execution.
- `write-ledger-row-proposal-conformance.mjs` writes `ledger-row-proposal.json`.

Final run on a fresh build: overflow 0, console errors 0, raw notation 0, label/mark problems 0 at all three layouts, sweep problems 0 of 188, every lab's controls below its drawing. Screenshots of every figure at the three layouts, plus sweep extremes for G17, G42 and G52, are in the session scratchpad (`shots-final/`).

### Material findings
1. **Fixed-width SVGs.** Every figure and lab now measures its own column (`Measure` in `GradientVariantsDrawings.jsx`) and lays out in units of 1/16 rem, so 16-unit labels render at body-text size at any width or text scale. The SVG `minWidth` and `max-width:none` are gone, and drawings scale to the column. The components recompose at narrow widths rather than shrink:
   - Bars put labels above the bars.
   - Cells move row labels above their rows.
   - Ruler lists numbered points below the axis and wraps long entries.
   - Join stacks vertically.
   - Plane and Field move legends below the plot.
   - G06 uses rows of 12 cells.
   - G54 uses one lane per batch.
   - G62 uses vertical lanes.

   Wide tables reflow to label/value rows below 64 rem (40 rem for the others), and long tables are collapsed into "Exact values" disclosures. Check: browser report, overflowing = 0 and labels below 11 px = 0 at all layouts.
2. **G17 at its reset state.** The lab now uses fixed η = .065 and c = 20, and the check script verifies that all three rules are stable for every β from 0 to .95. The view is fixed at x ∈ [−1.6, 2.3], y ∈ [−1.3, 1.3] on equal axes. All three paths are drawn up to the selected update with distinct colour, dash and marker plus legend swatches, and a path that leaves the window gets an outward arrow labelled "leaves view, update k". The inset and the domain readouts are removed. Default: heavy-ball, β = .5, update 12. Check: sweep screenshots `sweep-G17-*`.
3. **Decay and block moves too small to see.**
   - G41 is now a close-up on equal axes (x 1.8–2.05, y 9.85–10.05) with the radial shrink arrow, the data arrow and the coupled arrow, each labelled with its endpoint, plus a ±12 locator.
   - The G42 lab draws both paths in an equal-axis window fitted around the moves, with corner values shown.
   - In G45/G46/G52 each block panel spans ±1.35 times its own block size, so the [.3, .4] move is visible; the readout states this scaling.
   - All of these have legend swatches.
4. **G55.** `controlled_optimizer_training.py` now records the full training loss before the first update and after each of the 160 updates. `conformance-run-programmes.py` re-ran it: the first four output lines are unchanged and the curve endpoints match the recorded fields. The curves are stored as `training.curves` in `gradient-variants-runtime-records.json`. G55 plots three real curves on a log axis with per-method colour, dash and marker, plus the least-squares reference. The prose statements about the curves are checked in the check script.
5. **Lab layout.** In all 14 labs the drawing comes first, followed by one compact control row (`.gv-controls`, flex-wrap) and then readouts and secondary plots. Each range or reset paragraph is replaced by a one-sentence question. Trims:
   - G17: method, β, update.
   - G52: method, block preset, rate; γ = .1 and λ = 0 shown as fixed.
   - G03: dropped the mean/sum control, which was taught after the lab.
   - G23: profile, event. G25: profile, ρ, event. G32: profile, β₂, correction, event.
   - G34: dropped the rate.
   - G42: dropped the rate.

   Fixed values appear in a one-line `gv-fixed` note. Check: browser report `labsNotBelow` = [] at all layouts.
6. **Olive in the palette.** The palette now follows the module vocabulary: amber `#edc267` for the selected result, pale `#ded5bf` for references, cyan `#97bfca` dashed for comparisons, and lavender/rose/coral as further identities. Every identity also has its own marker shape. Observation identities never use amber. In G03 the "used" gradient is amber and the "full mean" is a pale dashed outline. Check: no `#a9b688` in any component (check script).
7. **Terms before teaching.** G11 is redrawn as the Adam state loop (diagram gap 3) at the start of §5, keeping `data-job="G11"`. §2 now has a term-free preview of what each later section changes. The opening's "modal-root and online-regret branches" now reads as two "Deeper" passages that can wait.
8. **Author/process language.** Rewritten or removed:
   - the line-55 programme note (now "Every program below runs on Python 3.12…");
   - lines 385 and 387;
   - all "Shared axes" readouts, G17's domain and replay-bound readouts, and G03's "Actual plot domain".

   The figure banners are now accessible names only. Check: the phrase list in the check script.
9. **Notation.** Now set as Unicode sub/superscripts:
   - stored q₁ = x₁ + βv₁;
   - vₜ = βvₜ₋₁ − ηgₜ and qₜ = qₜ₋₁ − η(gₜ + βbₜ);
   - xₜ = (1−a)[(1+β)xₜ₋₁ − βxₜ₋₂];
   - β₁,ₜ ≤ β₁ with β₁/√β₂ < 1, and β₁,ₜ = β₁ζᵗ⁻¹.

   SVG labels use subscripts, and numbers use a typographic minus. Check: rendered-text scan, 0 raw hits. The PyTorch state keys in the library table are identifiers and are excluded from the scan by name.
10. **Practice leaks.**
    - "Keep the correct modal stability region" now uses β = .97 and a = 1.5. The β value is outside the G20 slider range of 0–.95. The roots, Jury quantities and bound are recomputed.
    - "A maximum and an event clock" now uses gradients 2, 5, .3 with β₂ = .8. The G37 lab fixes β₂ at .9. Results: raw v .8 / 5.64 / 4.53, corrected maximum 11.557377, and after an active zero 9.552846.

    Check: none of the answers or setup phrases appear in the body, figure/lab sources or programme outputs; lab reach is checked against the control ranges.

### Diagram gaps
1. **Narrow valley (G65, new, start of §3 before G12).** Contours of (x² + 20y²)/2 with plain descent (cyan, dashed, squares) and heavy-ball (amber, circles) at η = .09. β = .5 replaces the proposed .8, because at .8 the heavy-ball y-mode oscillates more than plain descent and would not show the contrast. Both paths share θ₁; the second steps −ηg₂ and −ηb₂ are drawn as arrows and walked through in the prose (y-gradient −16 against buffer −6, x-gradient 1.82 against buffer 2.82).
2. **Per-coordinate scaling (G66, new, §4 before G28).** Panels for H = diag(1, 12) and the rotated H, each with gradient descent (η = .15) and RMSProp (ρ = .9, η = .08) from [−2.4, 1.2], on shared domains. √v₁ and √v₂ at event 10 are labelled: 1.33/5.56 and 11.02/10.1. RMSProp is used rather than Adam because Adam is taught only in §5.
3. **Adam loop (G11, §5).** Gradient, two lanes (cyan EMA β₁ → raw m → ÷(1−β₁ᵗ); lavender square → EMA β₂ → raw v → ÷(1−β₂ᵗ) → √·+ε), the divide node, ×η, then θ. Stored values have solid outlines and feed dashed lines back up; temporary values have dotted outlines. The figure shows the numbers for g = [2, .2]. It is reused in §6 as G67 with an "add λθ" box before the split (coupled) and a "θ × (1 − ηλ)" box after the step (AdamW).
4. **Layer tensors (G69, new, start of §7 before G45).** W₁ is drawn entry for entry as 48 slices of 3×3 (432 entries), W₂ as 4×6 and b₂ as 1×4 (excluded), each with ‖W‖, ‖g‖ and r. Shared-scale bars give ‖ΔW‖/‖W‖: under the global rate .005 versus .05 (10×); under LARS .01 for both. A preceding paragraph covers the linear scaling rule and warmup (Goyal et al. 2017) that motivated LARS.
5. **SGD noise in 2-D (G70, new, §2).** Five seeded single-observation paths and the full-batch path on ½‖θ − a‖² with four points whose mean is the origin.

### Minor findings
1. Bold figure titles are removed; each title is now only the figure's accessible name, and lead sentences carry the reading.
2. Long or repeated tables are collapsed into "Exact values" disclosures (including G01, G07, G53, the PCG64 states in G56/G63, and the per-event lab traces). The G24/G29 "literal weighting" tables are replaced by bar labels of the form "event k: g × weight".
3. G22 is now its own accumulator cells (G after events 1–3, √G+ε, move) and no longer duplicates G23. G57 shows only the weighted join, while the G58 lab adds the results ruler. The AdaGrad and RMSProp views no longer show a "first memory" row.
4. `SmallOptimizer` is printed once, in `coupled_and_direct_decay.py`, whose demonstration is now under `if __name__ == "__main__"`. The adaptive, experiment and resume programmes import it, and the lesson's setup paragraph says to save that file alongside. All four were re-executed in a fresh folder; outputs are unchanged apart from the experiment's new loss lines.
5. G26 is now two labelled horizontal bars on a log₁₀ denominator axis.
6. G56 now draws the checkpoint as cell rows (θ, m, v, count, generator) feeding the next event.
7. Typos fixed: "Goodfellow, Bengio", "section 5", "remains5" (rewritten), plus the missing spaces in "with −v/η", "is −η", "at +.0044", "loss −|…|" and "or +.2".
8. A dated destination note ("as of October 2026") covers Adafactor, Lion, schedule-free methods and Muon, with a link to Second-Order Methods. The linear-scaling/warmup motivation is in §7. Authors, years and one-line mechanisms were checked in this session against the arXiv abstracts (1804.04235, 2302.06675, 2405.15682, 1706.02677) and the Muon post (kellerjordan.github.io, 8 December 2024). Lion's "blend of momentum and gradient" comes from the paper's algorithm, not from its abstract.
9. Event indices are written "event k" and coordinates "coordinate 1/2" throughout; g₁/g₂ appear only as coordinate column headers in the per-event tables.

### Left open
- The G17 lab rate (.065) differs from G65 (.09) so that every β in the lab stays stable; the lab prose states this.
- PyTorch state-key identifiers in the library table stay plain text, because rows of the shared `LessonTable` are strings.

## Closure

Reviewer: independent (batch03 reviewer), 2026-10-19. Checked against the working-tree source and the current production build at http://localhost:4795. Evidence is in scratchpad `conformance/batch03/closure/`:
- `gd.cjs` and `gd/report.json`: an automatic scan of all 69 `data-job` figures at 1280 px, 390 px and 768 px with 200% text. It checks figure versus column width, scroll containers, SVG text and marks outside their box, glyph height, painted olive colour, the control position in each lab and page errors.
- `gd/{desk,phone,tab200}-G*.png`: element shots of every figure.
- `gd/text.txt` (rendered text with disclosures open), `g17.cjs` and `g17-*.png` (the G17 sweep), and `g66.py`.

Verdict: **accepted.**

Material findings:
1. **Fixed-width drawings: closed.** At all three layouts the scan found:
   - 0 figures wider than the column;
   - 0 open scroll containers;
   - 0 SVG labels outside their box, and 0 glyphs under 9 px;
   - no page overflow (scrollWidth = clientWidth) and 0 page errors.

   At 390 px, G06 renders as rows of 12 cells, G54 as one lane per batch and G62 as vertical lanes. G11 and G69 recompose legibly.
2. **G17: closed.** The lab has three controls: method, β and update. I drove it at β 0, .5 and .95, at update 12 and at the maximum update 24, and at reset:
   - All three paths draw on the fixed equal-axis window, with swatched legend entries, and no mark falls outside it.
   - At β = 0, heavy-ball reproduces plain descent ([.89283, 5.3e−7] = [2·.935¹², .3¹²]).
   - At reset (heavy-ball, β .5, update 12) the zigzag-versus-momentum contrast is visible.
3. **Decay and block moves: closed.** The G41 close-up uses equal axes and shows [2,10] → [1.98,9.9] → [1.88,10] together with the coupled arrow. The arithmetic is correct: ηλ = .01, −ηg = [−.1,.1]. The block panels are scaled to block size.
4. **G55: closed.** Three real 160-update curves on a log axis, with the least-squares reference and per-method markers.
5. **Lab layout: closed.** In all 14 labs the first control sits below the first drawing at every layout (scan `labs`, 0 above). Trims confirmed: G17 has 3 controls, and G52 has method, preset and rate, with the fixed values stated.
6. **Olive: closed.** No painted fill or stroke equals rgb(169,182,136) in any figure, and `#a9b688` does not appear in the source.
7. **G11: closed.** It is now the Adam state loop, at the start of §5. Its numbers recompute (m₁ = [.2,.02], v₁ = [.4,.004], bias-corrected [2,.2] and [4,.04], θ [1,−2] → [.95,−2.05]).
8. **Process language and readouts: closed.** I searched the rendered text and found none of the listed phrases.
9. **Raw notation: closed.** No v_new, x_old, storedq, ζ^ or similar fragments remain.
10. **Practice leaks: closed.** I recomputed both new tasks:
    - Modal region: heavy-ball roots .235 ± .956439i with modulus .984886; lookahead roots .360469 and −1.345469, 1 + A + D = −.47, bound 1.340136.
    - Event clock: v = .8/5.64/4.53, corrected maximum 11.557377, after an active zero 9.552846.

    Neither answer appears in the body before practice. Neither setup is reachable: the G20 β slider stops at .95, and G37 fixes β₂ at .9 with fixed events.

Diagram gaps:
- **G65.** It walks through the stated values: θ₁ = [1.82,−.8], g = [1.82,−16], b = [2.82,−6], on equal axes.
- **G66.** I recomputed √v at event 10: 1.33/5.56 and 11.02/10.1.
- **G67.** The coupled-L2 and AdamW branches are drawn.
- **G69.** I recomputed the relative changes: .005 versus .05 under the global rate, .01 for both under LARS, and r = 2 / .2.
- **G70.** Five seeded paths are drawn.

Minor findings 1–9: closed as described in the Corrections section. I confirmed:
- G22 is its own accumulator grid, and its moves −.05774 and −.1 recompute.
- G26 shows two bars on a log₁₀ axis (1.010e−8 and 1e−4).
- G56 draws the checkpoint as cell rows.
- The destination note "as of October 2026" is present.
- The typos are gone.

Regressions: none found.
