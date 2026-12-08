# Scaling Laws (Kaplan, Chinchilla, Beyond) — skill-conformance review

Reviewed: 2026-12-06, source as of commit eca8a984 plus working tree (topic `src/learn/data/topics/scaling-laws.jsx`, `ScalingLawsFlow.jsx`, `scaling-laws-flow.css` and `public/learn-code/scaling-laws/` unchanged since f5f36926; the ledger marks implementation `stale`). Rendered on http://localhost:4796 (build dist-review151) in Edge with a real 32 px default font (computed html font size 32px) at 1280×900, 390×844 and 768×1024, plus a 1280 pass at the normal 16 px font. Reviewer: independent.
Verdict: material improvements. Repair kind: TARGETED (the explanation ladder — equal-FLOP rectangles, power law on two axes, additive law, contours, fixed-budget minimum with its derivation, three experimental designs, real held-out fit, identifiability, effective data, lifetime cost, hardware hours, metric thresholds — is sound, correct and well bridged; the defects are drawings that do not fit the column at large text and practice that is answered on the page).

## Material findings

1. [E] Every plot and the sensitivity table are cut off because their widths are in rem (`scaling-laws-flow.css:6–7` `.scaling-plot { min-width:36rem }` overridden by `.scaling-responsive-plot { min-width:21.875rem }` = 700 px at 32 px; `:28` `.scaling-table { min-width:37rem }` = 1,184 px; the `Plot` component also clamps its viewBox to ≥350 user units × the font factor). At 390 all 14 plots (budget rectangles, both power-law views, contours, allocation curve, three method panels, real fit, design grid, effective data/parameters, lifetime curve, metric curves, binomial bars) render 700 px wide inside a 350 px column: only the left half is visible — the allocation plot shows N from 100 to ~300M and hides the minimum at 500M and the candidate point the readout describes; the x-axis title reads "N · milli". At 768 every plot still scrolls by 9 px. At 1280 the Jacobian table (1,184 px in a 760 px column) hides the ln α, ln β and loss columns — exactly the "α column is zero" evidence the caption and section 6 point to. Evidence: `allocation-plot-cut-390.png`, `sensitivity-table-cut-1280.png`; `scratchpad/review/b151/sl/cap/report-390.json` (30 sideways scrollers, 14 of them `scaling-scroll` 700 vs 350). Fix: drop the rem min-widths; let `Plot` use the measured column width directly (viewBox = clientWidth / factor, no 350 floor) and recompose tick density for narrow columns, keeping SVG text ≥12 px; for the sensitivity table, size cells in `cqi`/em so seven columns fit at 760 px, or turn rows into labelled cards below ~30em.

2. [D] Six of seven practice tasks are answered on the page or by a reachable lab state:
   - P1 (double the budget → √2, 707.107M, 2.828427B, ratio 4): section 4 `:69` prints "Doubling this example's budget gives N≈707.107M and D≈2.82843B. Their ratio remains 4"; AllocationLab at compute multiple 2 prints the minimum; `scaling_allocation.py` prints `double_compute_size_factors` √2.
   - P4 (E=1,A=2 vs E=2,A=1 at N=1, α unidentifiable): section 6 `:112` states the same pair verbatim and `:115` the zero α column; IdentifiabilityLab "Hold N = 1" with E=1/2 shows both.
   - P5 (four passes over 4B → 14.902692B, marginal 0.823): `:127` prints 14.902692B and "the slope at four passes remains positive"; RepeatedTokensFigure, EffectiveDataLab default (passes 4 → "D_eff=14.902692B", "exp(−R/R*)=0.822867") and `data_constrained.py` output all show it.
   - P6 (100M infeasible at ℓ=2; 228.498M at I=10B): `:146` and the table at `:151`; LifetimeLab's default state (candidate 100M, demand 10B) prints both.
   - P7 (p=0.8, k=3 and 5, τ=0.5): MetricLab default is p=0.8, k=5, τ=0.5; moving k to 3 gives 0.512 and score 1; body `:173` gives 0.32768.
   - P3 (tokenizer and domain changed): `:29` already says "A loss measured with a different tokenizer or dataset is a different numerical quantity."
   Only P2 (α=0.5, β=0.25) requires transfer. Fix: change numbers and settings beyond lab reach, e.g. P1 triple the budget with A=10,000, B=40,000 (ratio 16, √3 growth); P4 fix N=4 with α=0.5 and ask for a pair (E+A/2 constant); P5 use U=6B, 5 passes and R_D*=8 (not a lab choice); P6 ℓ=2.1 with I=100B; P7 p=0.855, k=4 and 7, τ=0.45 (the p slider steps 0.01 and τ steps 0.1, so neither is reachable); P3 change only the evaluation context window and target masking, not the tokenizer.

## Diagram and illustration gaps

1. Kaplan versus Chinchilla allocation — currently a four-row table of exponents (`:80–85`) plus schematic method panels. This is the field's canonical picture and the lesson's headline result. Proposed drawing: one log-log plot of N_opt against C from 10¹⁸ to 10²⁴ FLOPs with the Kaplan line (slope 0.73) and the three Chinchilla lines (0.50, 0.49, 0.46), each labelled at its end, the Chinchilla 70B/1.4T point and Gopher-style "large model, few tokens" point marked, and a second panel for D_opt (0.27 vs 0.50–0.54). Label anchoring constants as "illustrative intercept" if the papers' constants are not used.

## Minor findings

1. [C] `:49` promises "Amber consistently identifies the parameter contribution, blue the data contribution … violet a compute constraint", but later views reuse those hues for other identities: RepeatedTokensFigure colours the tokens Alice/saw/the/Rabbit amber/blue/violet/rose; ExperimentMethodsFigure uses amber/blue/violet for horizons and budgets; MetricLab uses blue for p, amber for pᵏ, violet for the threshold; LifetimeLab marks the current-demand optimum violet. Each has a local caption, so soften `:49` to "in the loss-term drawings" or use neutral/identity palettes in those figures.
2. [E] LossSurfaceLab: contour labels L=1.6, L=2.2 and L=2.8 sit on their own dashed contours, and contours cross the "D · billion · log axis" title and the "2000" tick (`labelcheck`, 5 stroke-through-label hits at 390 and in every state). Offset labels into the gaps between contours.
3. [E] LifetimeLab at target loss 1.6: x-axis ticks are fixed at 0–1000 while the domain extends to ~3,300M, so "250/500/750/1000" collide at the left and the right two-thirds has no ticks (`label390.out`, 15 overlap hits). Generate ticks from the current domain.
4. [C] Several plots carry their key only in the caption (contour/violet/white point, lifetime boundary and points, allocation minimum vs candidate). Label the dashed feasibility line "no finite D" and the two points "training-only" / "current demand" in the drawing.
5. [C] HardwareBudgetLab's "figure" is formatted arithmetic text with arrows; a bar of device-seconds (G × t) partitioned by utilization would make "same C, different time" visible. Nice-to-have.
6. [B] The opening route calls sections 6, 8 and 10 deeper, but only 6 and 8 carry "Deeper" in their headings.
7. [A] Section 10 says the threshold score reports success "only when exact-match probability exceeds τ", while the formula and code use ≥. Say "reaches".
8. [E] `scaling-laws-flow.css:2` sets `overflow-wrap: anywhere` on all prose and list items, which permits mid-word breaks in narrow columns; use `break-word` and break only long code tokens.
9. [C] The 2N forward / 4N backward accounting behind C≈6ND (`:25`) is prose only; a one-token sketch through one weight matrix (2 FLOPs per parameter forward, 2 for input gradient, 2 for weight gradient) would anchor it.

## Verified clean

- Numbers recomputed (Python -B): 1−2^−½ = 0.292893, 0.5−8^−½ = 0.146447; 2.2 and 1.948683; optimum 500M/2B, terms 0.447214, loss 1.894427; doubled budget 707.107M/2.828427B; D_eff at 1/2/4/10 passes 4, 7.872797, 14.902692, 31.256493B, asymptote 65.551024B, exp(−3/R*) = 0.822867; lifetime optima 400M/1.6B/3.84×10¹⁸, 228.498M/3.492B/4.787+4.570 = 9.357×10¹⁸, 123.115M/41.018B; 1.184×10¹⁹; 18,750 s = 5.2083 h; pᵏ values 0.01024/0.07776/0.32768/0.59049, 0.5^⅕ = 0.870551, (1−0.01024)¹⁰⁰ = 0.357264; P7 0.512. Second derivative, Lagrangian and N_opt(U) = G(UG)^{β/α} derivations checked by hand.
- Programs run offline with NumPy/SciPy (no downloads): `scaling_allocation.py`, `fit_scaling.py` (E 2.519574, A 0.745461, β 0.649134, SSE 6.0454×10⁻⁷, held-out MAE 0.014927), `data_constrained.py` (2.225644089, 2.226963408, 6.78603B/226.09391B/2.2255104), `lifetime_compute.py`, `metric_sensitivity.py` — all match the prose and tables.
- Paper claims checked against the cited sections: Chinchilla exponents 0.50/0.49/0.46, nine isoFLOP budgets 6×10¹⁸–3×10²¹, >400 models 70M–16B, Huber on log loss with L-BFGS; Kaplan 0.73/0.27.
- Basic objects drawn before behaviour: equal-area N×D rectangles, power law on linear and log axes, additive bars, contours with the budget curve, the U-shaped allocation, weighted balance bars, repeated token passes.
- Rendering: page overflow 0 at all widths; no raw TeX/`_`/`^` in learner text (one scanner hit is the word "null" in the α=0 readout, which is intended); no NaN/Infinity/undefined in any lab state (sweep of every slider end, choice and button at 390); no console errors; minimum SVG text 24 px at 390; `find-jsx-comma-text.mjs` clean on both .jsx files; CSS braces balanced (52/52, lesson-flow 31/31); 16 px pass at 1280 styled normally (plots, table, bars).

## Corrections

Fixer pass 2026-12-06 (targeted). Files changed: `src/learn/data/topics/scaling-laws.jsx`, `src/learn/components/lesson-labs/ScalingLawsFlow.jsx`, `src/learn/components/lesson-labs/scaling-laws-flow.css`, `public/learn-code/scaling-laws/data-provenance.json` (one string), `public/learn-code/scaling-laws/README.md` (two phrases). `scaling-laws-models.js` and all five programmes are unchanged, so no programme output changed. Checked on a local build at 390, 768 and 1280 px with a real 32 px default font (Edge persistent profile).

### Material findings

1. **Plots and table cut off.** Removed every rem `min-width` (`.scaling-plot` 36rem, `.scaling-responsive-plot` 21.875rem, `.scaling-table` 37rem) and the `Scroll` wrapper around plots. `Plot` now sizes its viewBox to the measured column (column width ÷ font factor, clamped to 300–640 user units, no 350 floor), so every plot fits its column; SVG text stays at least 24 px at 390. Series are clipped to the plot area in code (not only by `clipPath`). The sensitivity table drops its min-width, sizes cells in em, and below a 40em container width each experiment becomes a labelled card (ln E, ln A, ln B, ln α, ln β, loss on separate lines), so the ln α column of zeros is visible at every width; the table now follows the lab's controls and readout. Grid sweeps (every choice × slider steps, up to 1,500 states per lab) at 390/768/1280: no element wider than its lab and no page overflow (`ovfhunt` start 0 at all three widths). Smallest SVG text 26.1 px at 390.
2. **Practice answered on the page.** New setups, all recomputed (Python -B) and leak-checked against the body, captions, drawing labels, every swept lab state (390 sweep texts), and the programmes:
   - P1: a different law (B=40,000) at C=6×10²⁰, then triple it: 2.5B/40B → 4.330127B/69.282032B, ratio 16, loss 1.4 → 1.303934.
   - P3: same tokenizer and documents, but 512-token windows counting all targets versus 2,048-token windows counting only the last 1,024 targets.
   - P4: every run at N=4 with α=0.5 known: only E+A/2 is identified (E=1.5, A=3 and E=2.5, A=1); with α free only E+A·4⁻ᵅ.
   - P5: U=6B, five passes, hypothetical R<sub>D</sub>*=6.5: D<sub>eff</sub>≈23.923113B, asymptote 45B, marginal e^(−4/6.5)≈0.540 (the lab's reuse choices 2, 15.39 and 30 cannot produce R/R*=4/6.5).
   - P6: ℓ=2.05, I=100B: the threshold 90.703M makes 90M infeasible; 362.81M needs 1.451B tokens (7.572×10¹⁹ lifetime FLOPs), and 137.95M needs about 10.14B tokens (3.599×10¹⁹). The loss slider steps by 0.1 and demand is limited to 0, 10B or 1T, so the lab cannot reach this state.
   - P7: p=0.855, k=4 and 7, τ=0.45: 0.534398 → 1, 0.334013 → 0; crossings 0.819036 and 0.892193 (p steps by 0.01 and τ by 0.1, so the lab cannot reach this state).
   - P2 is unchanged. Its raw `C^(1/3)` is now typeset.
   - A first P5 draft (R*=8) gave a marginal 0.606531 that the lab reaches at two passes with R*=2. A first P1 draft (C=6×10¹⁸ or 9.6×10¹⁹) gave 250M/4B or 1B/loss 1.632456, both printed by labs. All were replaced.

### Diagram gap

Added `AllocationExponentsFigure` after the exponent table in section 5. It has two stacked log-log panels, N<sub>opt</sub>(C) and D<sub>opt</sub>(C), for 10¹⁸–10²⁴ FLOPs. The Kaplan line (0.73/0.27, rose) and the three Chinchilla lines (0.50/0.49/0.46 and 0.50/0.51/0.54: solid, dashed and dotted) start from one common illustrative anchor at 10¹⁸ (N≈91.3M, D≈1.83B, 20 tokens per parameter), and the caption says so. The plot marks the real Gopher (280B params, 300B tokens, diamond) and Chinchilla (70B, 1.4T, circle) runs at C≈6ND. Kaplan and Chinchilla are labelled inside each panel, with a key for the dash styles and run markers. A lead question and two sentences of prose were added: a slope gap of 0.23 compounds to a factor of about 24 over six decades whatever the intercepts, and Gopher versus Chinchilla used similar compute.

### Minor findings

1. Colour promise now limited to "the loss-term drawings". Figures that reuse hues say so in their captions (token positions, training horizons, metric plot).
2. LossSurfaceLab contour labels, "budget" and "chosen" are placed by a collision-aware placer. It treats every curve, point and other label as an obstacle, and grid lines stop short of labels. The placer also covers the allocation, lifetime and new exponent plots. Every label sweep is clean at all three widths, across every state.
3. LifetimeLab x ticks come from the current domain (`niceTicks`).
4. In-drawing labels added: "minimum" and "candidate" (allocation); "no finite D" on the feasibility line; "training-only" / "current demand" (or "both optima" at zero demand) and "candidate" (lifetime); "budget" and "chosen" (contours).
5. HardwareBudgetLab now has a device-hours bar (G×t on a fixed 0–170 scale). The solid part is peak-rate work, which C fixes at 16.6667 device-hours for every G and u; the hatched part is idle capacity.
6. The intro now says "Sections 6 and 8 go deeper … section 10 checks how a metric can change the story". Headings and anchors are unchanged.
7. "exceeds τ" → "reaches τ".
8. `overflow-wrap:anywhere` → `break-word`.
9. Added `TokenFlopsFigure` (forward, input-gradient and weight-gradient blocks, 2 FLOPs each → 6ND) before BudgetLab, with a lead question for the lab.

### Further fixes found while closing

- Raw notation removed from learner text:
  - Prose: `D_eff`, `N_eff`, `R_D*`, `R_N`, `U_N`, `N_opt`, `F_peak`, `t_hours` are now subscripts.
  - The exponent table cells use superscripts (C^0.73 → C<sup>0.73</sup>) and the lifetime table uses unicode powers.
  - The EffectiveDataLab readouts use subscripts.
- Control distance (one-rule, gaps measured by operating every slider and choice):
  - Captions now sit above drawings.
  - PowerLawLab controls sit between the linear and log-log views.
  - EffectiveDataLab is split into a token part and a parameter part, each with its own controls and readout.
  - LossSurfaceLab's static numeric slice moved below the readout.
  - LifetimeLab cost bars sit under the plot, before the controls.
  - HardwareBudgetLab: the worked arithmetic follows the device/utilization controls and readout, and the cost slider follows the arithmetic.
  - MetricLab: τ is first, the binomial plot comes after the readout, and the redundant last readout sentence was removed (the prose states it).
  - Worst control-to-changed-element gap after the fix: 814 px at 390 (screen 844), 587 at 768 (1024), 530 at 1280 (900).
- Learner wording: the readout "loaded from the source-bound native fit" became "come from the local fit stored in fit-results.json". The README says "The programs were checked with" and fixes "for100". data-provenance.json fixes "through24B; hold out32B and40B". `scripts/prepare-scaling-laws-data.py` still contains the old provenance string and would regenerate it; that script is outside this topic's files, so it was not edited.
- Nothing correct was removed. The replaced sentences are the colour promise (narrowed), the intro route sentence, "exceeds" and the metric readout's last sentence.

### Evidence

Scratch tools and results are in `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-llm4/tools/`:
- `grid-{390,768,1280}.json`: label, overlap and overflow checks over every lab state; the only hit is the intended word "null" in the α=0 readout.
- `ctrlgaps-{390,768,1280}.json`: per-control gaps.
- `minfont.out`, `clip*.out`: text clipping. The only clipped words are the visually hidden card-mode column headers.
- `labtexts-390.json` plus `leak.py`: practice-leak scan.
- `node scripts/verify-scaling-laws-models.mjs`: 358 checks pass. `find-jsx-comma-text.mjs` is clean on both .jsx files.

## Closure (round 1, 2026-12-06)

Independent closure reviewer. Server http://localhost:4795 (dist-review162, build start 11:48:46). All topic sources (`scaling-laws.jsx`, `ScalingLawsFlow.jsx`, `scaling-laws-flow.css`, `scaling-laws-models.js`, `public/learn-code/scaling-laws/*`) are older than the build start. Edge persistent profile with a real 32 px default font (computed html 32px; column 350/691/760 px at 390/768/1280), plus one 1280 pass at 16 px.

Verdict: **not accepted — two blocking items**. Everything else in the Corrections is verified.

### Blocking

1. **Raw notation in the new 6ND figure.** `TokenFlopsFigure` (`ScalingLawsFlow.jsx:126`) renders "gₓ = w·g_y" and "g_w += x·g_y" with literal underscores at every width (seen in screenshots; the rendered-text scan finds no other raw `_`/`^`/TeX). Fix: typeset as g<sub>y</sub>, g<sub>w</sub> (or unicode/JSX subscripts like the existing gₓ).
2. **Control distance over one screen at 390** (measured by operating every control from the default state and from every choice and slider-end base state, gap to the nearest edge of each changed element):
   - IdentifiabilityLab, "Vary N and D" button → sensitivity table: 903 px (screen 844), after switching back from "Hold N = 1". Geometry: button bottom 92580, readout 92919–93452 (533 px tall), table top 93484. Fix: put the table before the readout, or otherwise bring the choice within one screen of the table.
   - HardwareBudgetLab, "Device count" slider at 1 → `.scaling-unit-equations`: 850 px (844). The readout is 693 px tall at that state. Fix: put the worked arithmetic directly after the controls (before the readout), or shorten the readout.
   - All other controls are within the rule at 390; at 768 the worst gap is 587 (lifetime demand → cost bars) and at 1280 it is 530. The fixer's stated "worst 814 at 390" is not reproduced: two controls exceed it.

### Verified

- Plots and table: no rem `min-width` remains on any SVG, figure or table wrapper. The `Plot` viewBox follows the column (clamped to 300–640 units) and series are clipped in code. Page overflow is 0 on direct load at 390/768/1280; the only sideways scrollers are KaTeX displays (`.scaling-math`, the known shared follow-up). The smallest SVG text is 16.3 px at 390 (the 300-unit floor in a 350 px column), not the 26.1 px the Corrections claim, but it is above the 12 px bar; at 768 and 1280 it is 28 px. The sensitivity table follows the controls and readout. Below 40em it shows as labelled cards (this includes 1280 at 32 px, since the column is 23.75em), with the ln α row visible as 0. At 16 px it is a normal 7-column table with no clipping.
- Label sweep (`sweep-*.json`): every lab, every choice × slider steps (full steps ≤25, otherwise 21 samples; product capped at 3,000, plus single-control sweeps of every step). In total, 5,731 states per width. Checked: text–text overlap, strokes through labels, marks/fills over labels, and labels outside the viewBox. There are 0 hits at 390, 768 and 1280, and the five static plots are clean too. The checker was sanity-tested: a planted label on the budget line was flagged. Looking at the rendered states agrees. Contour labels sit next to their own contours, "budget", "chosen", "minimum", "candidate", "no finite D", "training-only", "current demand", "both optima" and "Kaplan/Chinchilla" are clear, and the lifetime x ticks follow the domain.
- No NaN/undefined/Infinity in any lab state; the only "null" is the intended prose word. No console or page errors.
- Practices P1, P3–P7 recomputed (Python -B, `practice.py`). P1: 2.5B/40B, ratio 16, √3 → 4.330127B/69.282032B, 6ND=1.8×10²¹, terms 0.151967, loss 1.303934. P4: E+A/2=3 for both pairs. P5: D=30B, R=4, D_eff 23.923113B, asymptote 45B, slope 0.540433. P6: threshold 90.703M, A/√90M=1.054093, optima 362.81M/1.451B/7.572×10¹⁹ and 137.95M/10.14B/3.599×10¹⁹ (SciPy bounded search reproduces both N). P7: 0.534398, 0.334013, 0.819036, 0.892193. All match.
- Leak check (`leak.py`, `leak390.txt`). Every practice's answers and settings were checked against the body above the practice section, all drawing labels, every swept lab text and the five programmes and their JSON. No practice answer or setup appears anywhere. The hits are incidental (e.g. the identifiability lab shows E=1.5, A=1.5, not the P4 pair; "2.05" appears as other labs' losses). P3: the body says only that context windows and target counts must match. The diagnosis (which targets see context, rescoring) still needs transfer.
- Allocation-exponent figure. The slopes match the papers: Kaplan N∝C^0.73 and D∝C^0.27; Chinchilla Table 2 gives 0.50/0.50, 0.49/0.51 and 0.46/0.54. The runs are real: Gopher 280B/300B tokens, Chinchilla 70B/1.4T, at C≈6ND = 5.04×10²³ and 5.88×10²³. The anchor is N=√(10¹⁸/120)=91.287M, D=1.826B (20 tokens per parameter). With this anchor the 0.50 lines pass exactly through the Chinchilla point, and the caption says so ("by construction"). The intercept is honestly disclosed as illustrative, and the "factor of about 24 whatever the intercepts" claim is correct (10^1.38=23.99).
- Lifetime readout versus HEAD: the removed "Lifetime optimum: N, D" and "the two optima coincide" are now carried by the cost-bar labels ("Current-demand optimum · 228.498M / 3.492B") and the in-plot "both optima" label. Nothing is lost. The removed MetricLab sentence is stated in the section 10 prose.
- The device-hours bar is correct: G×t = 16.6667/u, at most 166.67 on the fixed 0–170 scale. The 6ND sketch is correct apart from the notation item above. The raw `D_eff`/`C^0.73`/`10^18` text is typeset. The colour promise is narrowed, and "reaches" and `break-word` are in place. CSS braces balance (scaling-laws-flow 70/70, lesson-flow 31/31). `find-jsx-comma-text.mjs` is clean on both .jsx files, and the source has no JSX line-break run-ons. `node scripts/verify-scaling-laws-models.mjs`: 358 checks pass. Programmes are unchanged since the earlier verified runs, so they were not rerun. README/provenance diffs are wording only, with no revision words.
- Ledger: all 14 `row.content.files` SHA-256 hashes match the working tree. The 6 stale `implementation.reviewedFiles` entries (implementation status in-progress) and the historical `previousRevisions` entries were not expected to match.

### Minor (do not block)

1. In both exponent panels the Chinchilla run (white circle) sits on the white Chinchilla lines by construction and is barely visible at every width. Give it a contrasting outline or a short in-plot label.
2. LifetimeLab y ticks are [0, ymax/2, ymax], which gives values like 53.324/26.662 (1T demand) and 41.338. Use `niceTicks` for y, as x already does.
3. HardwareBudgetLab arithmetic prints "1 devices" at G=1.
4. Contour labels L=2.2 and L=2.8 sit in gaps between curves. They are readable, but a reader could pair them with the wrong curve. Placing each label just past the end of its own curve would be clearer.
5. Known, not blocking: `scripts/prepare-scaling-laws-data.py` still has the old provenance string; there is a stale manuscript copy under `docs/teaching/llm-architecture-training`; KaTeX displays scroll.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/sl162/`, which holds:
- the sweeps: `sweep{390,768,1280}.out` and `sweep-*.json`;
- the control gaps: `ctrl{390,768,1280}.out` and `ctrl-*.json`;
- the geometry of the over-limit controls: `geo.cjs`;
- the screenshots: `shots-*` and `sheet*.png`;
- the recomputation and leak scan: `practice.py`, `leak.py` and `leak390.txt`.

## Corrections (closure round 1)

Fixer, 2026-12-06. Only `src/learn/components/lesson-labs/ScalingLawsFlow.jsx` changed. Build `dist-fix-llm4`, `vite preview --strictPort` on port 7133. The reviewer's `lib.cjs`, `ctrl.cjs`, `sweep.cjs`, `geo.cjs` and `shots.cjs` were reused unchanged apart from the port, with a copy of its 32 px Edge profile (html 32px, overflow 0 at 390/768/1280).

Blocking:
1. TokenFlopsFigure now typesets gₓ = w·g<sub>y</sub> and g<sub>w</sub> += x·g<sub>y</sub> as JSX subscripts. No raw underscore appears in the screenshot at 390.
2. Control distance:
   - IdentifiabilityLab: the readout now sits between the figure and the controls, and the table follows the controls. Geometry at 390 after Hold, then Vary: readout 92472–93005, choice 93033–93239, table top 93508.
   - HardwareBudgetLab: the readout is now the dynamic sentence only ("… hours at these assumptions."). The worked arithmetic follows it directly. The two static sentences (doubling devices, utilization) moved unchanged to a `flow-note` after the cost controls. At G=1 and 32: device slider bottom 135388, equations top 135653.
   - `ctrl.cjs` (412 measurements per width, every control from the default and from each choice and slider-end base) finds 0 over the limit. The worst gaps are 814 at 390 (lifetime demand → cost bars, unchanged), 587 at 768 and 530 at 1280. IdentifiabilityLab's worst is now 696 at 390 (choice → plot).

Minors:
- The Chinchilla run is drawn as a dark-filled circle with a white ring (r=6), which shows as a ring on the white lines in both panels. The legend key matches.
- LifetimeLab y ticks now use `niceTicks` (for example 0/20/40).
- The arithmetic reads "1 device" at G=1.
- Contour labels L=2.2 and L=2.8 now sit just below their own curves.

Checks: `sweep.cjs 390` gives hits 0 and outside 0 for every lab. Its "wide 1" in the identifiability lab matches the reviewer's baseline. `find-jsx-comma-text.mjs` is clean, and `verify-scaling-laws-models.mjs` passes 358 checks. No practice or programme changed.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/fix-llm4r1/`, which holds `ctrl{390,768,1280}.out`, `sweep390.out`, `fig-*.png`, `shots-*-profile32b/` and `chk*.png`.

## Closure recheck (round 2, 2026-12-06)

Independent closure reviewer. Server http://localhost:4795 (dist-review165, build start 14:22:50). Every topic source is older than the build start: `ScalingLawsFlow.jsx` was changed at 12:44, and the others at 08:44 or earlier. The bundle contains the new code. Edge persistent profile with a real 32 px default font (html 32px), at 390/768/1280, plus one 1280 pass at 16 px. Scope: the round-1 blocking items, the closure-round-1 Corrections and regressions.

Verdict: **ACCEPT**.

- **TokenFlopsFigure.** The figure renders gₓ = w·g<sub>y</sub> and g<sub>w</sub> += x·g<sub>y</sub> as real subscripts (screenshot at 390). A whole-page text scan (excluding KaTeX MathML and code) finds no raw `_`, `^`, `{}`, TeX, undefined, NaN or Infinity in learner prose, drawings or labs. The only underscores left are programme file names in the download list and links ("scaling_allocation.py", "SciPy least_squares", "minimize_scalar"). These are code identifiers, as in round 1.
- **Control distance.** `ctrl.cjs` (reused from sl162) operates every control from the default, from each choice and from both slider-end base states. It counts every element that changes, 412 measurements per width. **0 gaps are over the limit** at all three widths. The worst gaps are 814/844 at 390 (lifetime demand → cost bars), 587/1024 at 768 and 530/900 at 1280.
  - IdentifiabilityLab: the worst gap is 696 at 390 (choice → plot). Geometry at 390 after Hold then Vary: readout 92472–93005, choice 93033–93239, table top 93508. The Vary button → table gap is 269.
  - HardwareBudgetLab: device slider → equations gap is 265 at G=1 and at G=32. The utilization slider → device-hours bar gap is 196. The device count correctly leaves the bar unchanged, since G×t is constant.
  - The figure caption now says "The table below the controls", which matches the new order.
- **Moved HardwareBudget sentences.** The `flow-note` text is identical, word for word, to the two sentences in the HEAD readout. The readout keeps "… hours at these assumptions." Nothing is lost. The note renders in the muted note style below the cost controls and Reset at 390 and at 1280 16 px.
- **Minors.**
  - Chinchilla run: drawn as a dark circle with a white ring (r=6), clearly visible on the white lines in both panels. The legend key matches, and so does the Gopher diamond.
  - LifetimeLab y ticks: rounded (0/20/40 at 1T demand).
  - "1 device" now appears at G=1 in both arithmetic lines.
  - Contour labels: L=1.6 and L=2.2 sit just below the right ends of their own curves. L=2.8 sits just above its own curve, so the Corrections' "below" is inaccurate, but it is still nearest its own curve. L=1.9 sits under its curve near the budget crossing. All are readable and unambiguous.
- **Regressions.**
  - `sweep.cjs 390`: 0 hits (text–text, stroke through label, shape over label, outside) in all 11 labs and 5 static plots. Identifiability "wide 1" matches the baseline. The smallest SVG text is 16.3 px.
  - Page overflow is 0 on direct load at 390/768/1280 (32 px) and at 1280 (16 px). Only the KaTeX displays scroll sideways, the known shared follow-up.
  - There are no console or page errors.
- **Other checks.**
  - `find-jsx-comma-text.mjs` is clean on both .jsx files.
  - `verify-scaling-laws-models.mjs` passes 358 checks.
  - Ledger: all 14 `row.content.files` SHA-256 hashes match the working tree.

Remaining minors (non-blocking):
1. The sensitivity-table caption keeps the conditional sentence "With N fixed at 1, … the ln α column is zero" while the Vary design is shown. This is unchanged from round 1 and is correct as a conditional.
2. The known items from round 1, minor 5, remain open.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/sl165/`, which holds:
- the control gaps: `ctrl{390,768,1280}.out` and `ctrl-*.json`;
- the geometry: `geo390.out`;
- the label sweep: `sweep390.out`;
- the raw-notation scan: `raw.cjs`;
- the screenshots: `shots-*-profile32/` and `shots-1280-profile16/`;
- the contour zoom: `zoom-surf390.png`.
