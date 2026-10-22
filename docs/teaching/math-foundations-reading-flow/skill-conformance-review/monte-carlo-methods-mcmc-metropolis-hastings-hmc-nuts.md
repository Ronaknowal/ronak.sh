# Monte Carlo Methods & MCMC (Metropolis-Hastings, HMC, NUTS) — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: production build at http://localhost:4795/learn/topic/monte-carlo-methods-mcmc-metropolis-hastings-hmc-nuts. I captured all 58 `<figure>` elements at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. The 8 labs (`section.flow-lab`) I measured and swept separately. A DOM probe checked how the practice section renders. Captures are in scratch `conformance/batch05/monte-carlo-methods-mcmc-metropolis-hastings-hmc-nuts/` (`capture.json`, `labs.json`, `desk-F*.png`, `phone-F*.png`, `tab200-F*.png`, `desk-L*.png`, `desk-L06-r0-max.png`, `practice.png`), with contact sheets `mc-desk-01…10.png` and `mc-labs-01/02.png`. The lesson text is the single-line manuscript in `src/learn/data/monte-carlo-reading-flow-text.js:7`, so findings cite section and figure.

## Material findings

1. [D] Every practice solution is printed in plain view. In §9, the 13 tasks are an ordered list of paragraphs, each of the form "**Task.** question … Hint: … Solution: …". None of them is inside a `<details>` element. A DOM probe confirms that "Linear antithetic transfer" sits in `OL > LI > P` with `inDetails: false` and is visible. A learner reading the question also reads the answer, so the page contains no independent practice. Several tasks also restate body fixtures:
   - "Reverse flow": C→A acceptance 1/9 and flow .02 are printed in the F16 table.
   - "Deleted waits": (.75, .25) against (.5, .5) is F22.
   - "Metric convention": diag(1, 25) is in the F33 table.
   - "Leapfrog arithmetic": the same half-kick/drift/half-kick pattern as the ε=.2 lab.

   The section opens with author language: "These tasks remain available with authored hints and explained solutions. None gates the controls or complete files."

   Fix:
   - Render each task through the shared exercise component (prompt visible; hint and explained solution in separate disclosures), as the other module lessons do.
   - Change the fixtures that repeat the body: for example a different three-state target for Reverse flow, target (.6, .4) for Deleted waits, and Σ=diag(4, .25) for Metric convention.
2. [E] Drawings are clipped behind horizontal scrollers at every layout. Several captions start with "Scroll to see the complete drawing. Focus this region and use Left/Right arrow keys."
   - **Desktop 1280:** the scenes in F02, F22, F40, F45 (two panels, 932 and 1220 px), F49 (1180), F51, F53, F54 (1000), F57 and F58 are wider than the 745 px column. F57's "Exact reference" values and F58's method table are cut at the right edge, and F39's table loses its last column.
   - **Phone:** every scene is a 640 px drawing in a 335 px column. In F15, the three-state proposal graph (the lesson's core MH object), state B and its arcs are entirely off-screen (`phone-F15.png`).

   Fix:
   - Compose each drawing for the reading width. Wrap the F02, F22 and F49 index strips into rows of 8–10. Stack the NUTS tree above its phase plot. Lay the F15 graph out as a compact triangle within 335 px.
   - Remove the "scroll to see" instructions, which signal that the figure has failed.
3. [C] In every lab, a full scrolling table sits between the drawing and the controls. The controls are 331–654 px below the last drawing at desktop and up to 769 px at phone (`labs.json`): L01 contributions, L02 evaluations, L04 MH trace (573 px), L06 ε/L, L07 NUTS round and L08 ρ.

   Two labs are also preceded by an identical static copy: F17 is repeated by the F18 lab, and F27 by the F28 leapfrog lab. The NUTS lab (L07/F43) opens at round 0, showing a single dot "s0" in an otherwise empty tree and phase plot. The richer round-3 state appears only in the static F42 just above it.

   Fix:
   - Put each slider row directly under its drawing and move the tables below the readout.
   - Drop the static duplicates.
   - Start the NUTS lab at round 2 or 3.
4. [B] Author and provenance language reaches the learner throughout:
   - "preserved complete importance_weights.py", "preserved browser mathematical module", "the preserved builder" (§6 NUTS lab lead), "The preserved complete posterior run", "unchanged whole file".
   - In the F55 table: "|ΔH|>1000 teaching guard".
   - In the file index: "Preserved executed whole source/output", "New complete source, actual stdout and exact moment checks", "Preserved historical library execution with explicit LF/CRLF conservation".
   - "declared" appears 18 times, as in "Every declared funnel integration state".

   These describe the authoring history, not Monte Carlo (failure mode 12). Fix: rewrite them as subject statements (for example "importance_weights.py uses uniform q…"), and delete the provenance column from the file index.

## Diagram and illustration gaps

1. **Material: why gradients help, as the field's canonical picture** (Neal 2011, MacKay, the Stan manual). §5 opens with a single sentence of prose: "Random-walk proposals ignore the target's local shape." It then goes straight to a 1-D harmonic oscillator, F24–F28. The reader never sees a random walk failing on a correlated target, or HMC succeeding on it. Proposed drawing, placed before F24:
   - **Target:** a strongly correlated 2-D Gaussian (for example Σ with correlation .95) drawn as contour ellipses.
   - **Left panel:** 50 seeded random-walk MH steps from a corner, with rejected proposals as rose crosses, crawling along the ridge.
   - **Right panel:** five HMC trajectories with the same start, each shown as a leapfrog polyline ending in an accepted endpoint, crossing the ellipse.
   - **Below:** both chains' first-coordinate traces on a shared axis, labelled with each chain's lag-1 autocorrelation.

   Both panels use the same target and the same total number of density/gradient evaluations, stated in the caption.
2. **Minor: a missing mode** (blueprint outcome 8). The limits of agreement are carried only by a caption line in F50 ("Agreement can still miss a mode"). Proposed drawing: a two-mode 1-D density with four chains whose traces all stay in the left mode. Show rank R̂ ≈ 1 beside it, then the same four chains with one started in the right mode and R̂ ≫ 1. This shows that diagnostics compare chains and cannot see a mode none of them visited.

## Minor findings

1. [C] At ε=2.5 the leapfrog-trajectory lab (L06) diverges to ΔH=1.6e16, but its ΔH panel keeps a fixed ±0.1 axis and shows a flat dashed line with one point (`desk-L06-r0-max.png`). Off-scale states are listed as text rows, and the sweep flagged marks drawn outside the SVG at both extremes. Use a symmetric-log ΔH axis or a clipped-arrow marker per step, so the divergence is visible.
2. [C] Chain identities use rose and violet in addition to amber and cyan: four chains in F23, F50 and F52, the energy contours in F24/F38, the tree colours "gold: final pool; rose: outside pool; cyan: recursive call" (F42/F45), and rose for rejected proposals in F21. Rose then means both "rejected" and "chain 3" on the same page. Keep rose for rejection and outside-pool status, give chains labelled line styles, and record the mapping in `visual-vocabulary.md`.
3. [C] Each figure repeats its marks in a long scroll table ("Scroll to see the complete table. Focus this region and use Up/Down arrow keys"), for example F05, F08, F21, F23, F26, F32, F34, F48 and F50 (three of them). The tables belong in the text equivalent.
4. [E] F46's subtree-weight blocks and F57's chain bars are filled in dark brown, teal, maroon and slate, which read close to the olive/green decoration that the vocabulary excludes. Use the declared hues at legible opacity.

## Verified clean

- **Correctness (recomputed by hand and with `python -B`):**
  - Three-state MH: A→B acceptance .625, C→A acceptance 1/9. Rows (.4, .5, .1), (.2, .62, .18) and (.0667, .3, .6333), with πP=π.
  - Leapfrog ε=.2 from (1, .7): (1.12, .488), H .746272, ΔH .001272.
  - Antithetic variance ratio 8 (1/180 per pair against 4/45). Control variate 1/180.
  - AR(1) ρ=.8, N=100: Var(mean) .0215, MCSE .146629, ESS 11.6279.
  - Beta(3,7) tail .004290894. Jacobian omission gives Beta(9,3) with mean .75.
- **Necessary conditions are present:**
  - Rejections retained as repeats, with the accepted-only chain shown to target the wrong law.
  - Hastings correction for asymmetric proposals, and zero acceptance for one-way moves.
  - Fresh momentum and the Jacobian for transformed coordinates.
  - NUTS subtree-turn exclusion versus whole-tree stop, and uniform pool selection (Algorithm 2) distinguished from multinomial selection.
  - Function-specific MCSE/ESS. R̂ and agreement are not proof of convergence.
- **Foundational objects drawn:**
  - F01: expectation as mass × height rectangles.
  - F15: the proposal graph. F16/F17: accepted flows and the transition matrix.
  - F20: one MH transition with its uniform test.
  - F27: one leapfrog step's substeps. F29: shear area preservation.
  - F42/F45: the NUTS doubling tree linked to its phase trajectory.
  - F47: the covariance cell grid behind dependent-sample variance.

  These precede the behaviour plots.
- **Coverage:** all eight blueprint outcomes are taught, with scratch NumPy/standard-library and PyMC/ArviZ routes and the real sleep data.
- **Labs:** no prediction gates, and all eight show a live result at load. Page overflow is 0 at all layouts.

## Corrections

Author: the topic author, working in improve mode and limited to this record, on 2026-10-20. This is not an independent review.

**Files changed:**
- `src/learn/data/monte-carlo-reading-flow-text.js`: the manuscript, a new `practice` array and four programme explanations.
- `src/learn/data/monte-carlo-reading-flow-models.js`: new models for the correlated target, a general rank/folded split R̂ and the two-mode target. Existing functions are unchanged.
- `MonteCarloReadingLesson.jsx`, `MonteCarloReadingPrimitives.jsx`, `MonteCarloReadingDrawings.jsx`, `MonteCarloReadingLabs.jsx`, `MonteCarloEstimatorDrawings.jsx`, `MonteCarloHamiltonianDrawings.jsx`, `MonteCarloNutsDrawings.jsx`, `MonteCarloDiagnosticDrawings.jsx` and `monte-carlo-reading-flow.css`.

These files are unchanged: the topic entry, `monte-carlo-mcmc-models.js` and the programmes in `public/learn-assets/monte-carlo-mcmc/`.

**Stable IDs:** the lab anchors (`mc-M05` to `mc-M48`), the section headings and the `mc-file-*` anchors are kept. The static duplicates M18, M27 and M42 no longer render. Their reading positions now hold the labs `mc-M17`, `mc-M28` and `mc-M43`.

**Check scripts** (all in the topic folder, local only):
- `check-conformance-practice-numbers.py` recomputes the 66 practice values with exact fractions, plus one simulation.
- `check-conformance-practice-leaks.mjs` searches for 74 answer and setup phrases in the rendered body, the manuscript and all 14 programmes (code, explanation and recorded output). It also compares 23 numeric answers with the 361,200 numbers that every lab can display across its full control ranges.
- `check-conformance-figure-numbers.mjs` runs 20 checks on the numbers stated beside new or changed drawings.
- `check-conformance-render.cjs` checks the built page at 1280 px, 390 px, and 768 px with a 32 px root. With `--sweep` it also drives every control value of all eight labs at 390 px and at 768 px with 200% text.
- `write-conformance-ledger-proposal.mjs` writes `ledger-row-proposal.json`.

### Material findings

1. **Practice in plain view, and fixtures that repeat the body.**
   - **Resolution.** §9 renders `text.practice` with the shared exercise markup: a `lesson-ending--practice` section and one `lesson-exercise` per task, each with an H3, the visible task and closed Hint and Solution disclosures. The author sentence ("authored hints… None gates…") is replaced by a plain instruction. All 13 tasks have new numbers or a new setting, and every hint and solution was recomputed:
     1. a linear cost, 3U+1;
     2. a three-state X/Y/Z target (.25,.6,.15) with its own proposal rows;
     3. deleted waits on (.5,.3,.2), whose accepted-only occupancy is (5/14,5/14,4/14);
     4. leapfrog at σ=2 from (−2,.5) with ε=.4;
     5. new NUTS endpoints;
     6. a rule-of-three rare-overload bound;
     7. missing support on L/M/R, with SNIS limit 1.625;
     8. Beta(4,6);
     9. the cubic control U³ (c*=9/10, controlled variance 9/700, fitted-slope bias −1/8);
     10. the event V<U/2;
     11. Σ=diag(4,.25);
     12. the ψ=log v potential (coefficient 7.5, or 8.5 without the Jacobian);
     13. a five-pair normal–inverse-gamma posterior.
   - **Extra leak (task 8).** The review did not list this one: the old Beta(3,7) tail .004290894 was printed in the recorded output of `pymc_posterior.py`. Task 8 now uses Beta(4,6).
   - **Checks.** The render check finds 13 exercises with both disclosures closed at every layout. The leak scan finds no leaks. It reports two numeric coincidences, both reviewed as different quantities: −1.625 is a table coordinate in M59, and 8.5 is a sum in M12 and a tied rank. `check-conformance-practice-numbers.py` reports 66/66.
2. **Drawings clipped behind horizontal scrollers.**
   - **Resolution.** `McScene` no longer sets a minimum width or shows scroll instructions. Each scene measures its column. Below 36 root-em (phones, and 768 px at 200% text) it switches to a 420-unit composition:
     - index strips wrap: M02 into 2×4, M40 into rows of 8, M49 into rows of 25, M51 into 2×4, M53 into rows of 40 transitions, and M22 at a tighter spacing;
     - M15 becomes a compact triangle with every arc and self-loop inside 335 px;
     - M54 stacks its four stages;
     - the NUTS tree spaces its leaves to the width and staggers the leaf labels;
     - M46 gives each round's group its own row;
     - M45's two trees and phase plots are stacked panels.

     Plots keep their data domains; only the canvas changes. Phase-space and geometry plots now use equal x and y scales. The cut-off values in M57 and the method table in M58 are now value tables, not drawing columns.
   - **Checks.** At all three layouts: no drawing scrolls, no scroll instructions remain, page overflow is 0, no labels overlap and no mark falls outside its SVG or plot area. The smallest painted label is 14.1 px on desktop, 13.3 px on the phone and 15.7 px at 768 px with 200% text.
3. **Tables between drawing and controls, static duplicates, NUTS start.**
   - **Resolution.** Every lab now reads drawing, control row, live readout, then the closed value tables. The static M18 matrix and the M27 leapfrog step are removed, and their paragraphs now describe the lab beside them. The NUTS lab replaces M42's static round-3 tree; it opens at round 3 and Reset returns to round 3, with round 0 still reachable.
   - **Checks.** In all eight labs the last drawing ends 14 px above its controls (28 px at 200% text). Screenshots: `*-M17.png`, `*-M28.png`, `*-M43.png` and `phone-M43-round0.png`.
4. **Author and provenance language.**
   - **Resolution.** "preserved", "unchanged whole file", "historical", "browser module", "declared" and "the preserved builder" are rewritten as statements about the subject. This covers the manuscript, captions, table labels, the route text and four programme explanations. The F55 row now reads "|ΔH|>1000: divergent integration". The file index has two columns, file and what it computes, with no provenance column.
   - **Check.** A scan of the manuscript and the explanations finds none of "preserved", "declared", "historical" or "authored".

### Diagram and illustration gaps

1. **Material: why gradients help.** New figure M59 at the start of §5, before M24.
   - **Target:** a correlated normal (correlation .95) with contours enclosing about 39%, 86% and 99% of the mass.
   - **Left panel:** 50 seeded random-walk steps (scale .25) from (−2,−1.6); the 19 rejected proposals are rose crosses.
   - **Right panel:** five identity-metric HMC trajectories (ε=.2, L=10) from the same start, with numbered endpoints.
   - **Below:** both first-coordinate traces against evaluations spent, labelled with lag-one autocorrelations of .983 (random walk) and .103 (HMC), each from a 20,000-evaluation run.

   The caption states the equal budget of 50 evaluations. The lead paragraph names HMC before the figure, and the walk-through follows it. Checks: `check-conformance-figure-numbers.mjs` and screenshots `*-M59.png`.
2. **Minor: a missing mode.** New figure M60, after the folded R-hat paragraph in §8. The target is the two-mode density .5N(−2.5,.5²)+.5N(2.5,.5²), sampled by four random-walk chains (1,000 transitions, seeds 31–34). With all four chains started on the left, none crosses zero and the rank/folded R̂ is 1.003. Starting chain 4 on the right raises it to 1.533. The prose explains that the diagnostic compares chains with each other and cannot see a mode that no chain visited. Check: `check-conformance-figure-numbers.mjs`, where the general `rankSplitRhat` reproduces the three fixed fixtures exactly.

### Minor findings

1. **The divergence in L06 was invisible.**
   - **Resolution.** The ΔH panel uses a fixed symmetric-log axis: linear within ±10⁻⁹, with ticks to ±10³⁶. That covers the largest reachable |ΔH|, 2.95×10³⁵. A phase state outside the view is drawn as a hollow triangle on the border pointing toward it, and the readout counts these states. An acceptance that underflows is shown as exp(−ΔH) with the note "which underflows to 0". The separate out-of-range text scene is removed.
   - **Checks.** All 1,600 (ε, L) states were swept at 390 px and at 768 px with 200% text: no mark falls outside its plot and no labels overlap. Screenshots: `*-M32-min.png`, `*-M32-max.png` and `*-M32-divergent16.png`.
2. **Rose used as a chain colour.**
   - **Resolution.** The identity hues are now amber, cyan, pale neutral and violet. They pair with solid, dashed, dotted and dash-dot lines, and each caption names the pairing (M23, M50, M52, M57, M60). Rose (`#dc99ad`) is used only for rejected, discarded and outside-pool states (M14, M21, M22, M49, M59 and the NUTS trees). Energy and density contours (M24, M33, M34, M38, M59) are pale neutral levels that fade outward and carry labels where they fit; they no longer use category hues.
   - **Left open.** Recording this mapping in `visual-vocabulary.md` is outside what this fix may edit. Proposed line for the coordinator: "Monte Carlo & MCMC: chains 1–4 are amber solid, cyan dashed, pale dotted and violet dash-dot; rose (`#dc99ad`) marks only rejected, discarded or outside-pool states; density and energy contours are pale neutral levels."
3. **Scrolling tables that repeat the marks.** `McTable` now renders each table as a closed "Values: …" disclosure after its drawing (in labs, after the readout), with no scroll region or instruction.
4. **Muddy fills.** M46's leaves and round groups and M57's chain bars are now outlines in the module's hues, with labels in the same hue. These figures no longer use low-opacity fills.

### Extra repairs not in the review

- **Single-tilde strikethrough.** The lesson calls remark-gfm with `{ singleTilde: false }`.
  - **Check.** At every layout the rendered lesson contains no `del` or `s` elements, and the text keeps literal notation such as "r~Normal(0,M)", "v~IG(α₀=2,β₀=2 hours²)" and "μ|v~Normal(mₙ,v/κₙ)".
- **Raw notation.** A small remark plugin turns `_{…}` and `^{…}` into real subscripts and superscripts. Examples are E_q, N_eff, v^(−α−1) and the exponents in the practice solutions. SVG labels use Unicode: Y₁, ρᵏ, R̂, κₙ, t₁₄ and q⁺−q⁻. Readouts and tables print very small or very large values as a×10ⁿ. Values below one keep their significant digits; before this fix, M02 printed its first input as 0.
  - **Check.** A scan of the rendered text outside code finds no `_`, `^`, `{`, `}`, `\` or `$` in the prose, the practice or the SVG text at any layout.

### Evidence

- **Build and server.** The page was built with `vite build --outDir dist-fix-mcmc` and served by `vite preview` on 127.0.0.1:5880, after checking that the port was free on both stacks. Afterwards the server was stopped, the port was confirmed to have no listener and `dist-fix-mcmc` was deleted.
- **Files.** In scratch `mcfix/`: `final2/` holds the full control sweep, with no failing states, plus screenshots at all three layouts and the lab extremes. `final3/` holds the rendered-page check of the last build, `body-text.json` and the screenshots.
- **Screenshots inspected.** M02, M15, M24, M28, M32 (default, minimum, maximum and divergent), M40, M43 (round 3 and round 0), M45, M46, M49, M53, M54, M57, M59 and practice task 1, each at the relevant layouts.

## Closure

Reviewer: independent (same reviewer), 2026-10-20. Read-only check of the working-tree source against the current build at http://localhost:4795.
- Captured all 57 figures at 1280 px, at 390 px and at 768 px with 200% text.
- Measured all 8 labs at 1280 px and 390 px, sweeping every slider to both ends.
- Ran a DOM probe of the §9 exercises.
- Evidence is in scratch `conformance/batch05/closure/r3/` (`capture.json`, `labs.json`, `practice.json`, `sel-01.png`).

**Verdict: accepted.** All four material findings, both diagram gaps and all four minor findings are closed. One item stays open: adding the chain and rose mapping to `visual-vocabulary.md`. The coordinator owns that edit.

- **M1 (practice in plain view).** Closed.
  - **Layout.** All 13 tasks render as `.lesson-exercise`, each with two `details`, and none is open at load.
  - **Recomputed with `python -B`:**
    - Task 4: q′ = −1.76, r′ = .688, ΔH = −.001128.
    - Task 6: .029513 and N = 2,995.
    - Task 8: Beta(4,6) has variance 6/275 and tail .025295.
    - Task 9: 9/700, and the reuse bias of −1/8 is confirmed by simulation (.12503).
    - Task 13: SSE 2.892, mₙ 1.033333, βₙ 4.086667.
    - Tasks 2, 3, 7 and 10: checked by hand. Results are acceptance .15/1, (5/14, 5/14, 4/14), SNIS 1.625, and 1/48 + 1/6 = 3/16.
  - **Leaks.** None of the answers or setup phrases (for example "3U+1", "X→Z", "Beta(4,6)", "V<U/2", "diag(.25,4)", "q⁻=−.4") appears in the body before §9.
  - **Programmes.** .025295 is absent from every programme in `public/learn-assets/monte-carlo-mcmc/`.
  - **Labs.** I also checked whether the labs could reach these answers. Their fixtures are the original targets, and the tasks use new targets and starts.
- **M2 (scrollers).** Closed. No figure contains a scene scroller at any layout, and page overflow is 0.
  - The F15 graph fits in 335 px with A, B and C all visible.
  - The index strips wrap.
  - The NUTS trees and the M45 panels stack.
- **M3 (controls far from drawings, duplicates).** Closed.
  - In six labs the controls sit 45 px under the drawing.
  - In the MH trace lab and the leapfrog-step lab the gap is 97–164 px. That space holds one key sentence explaining the marks, which is acceptable.
  - The static M18 and M27 figures are gone.
  - The NUTS lab opens at round 3.
- **M4 (author language).** Closed. The rendered body has no "preserved", "declared", "historical" or "authored", and the file index has no provenance column.
- **Gap 1 (why gradients help).** Closed. The new correlated-target figure has random-walk and HMC panels at an equal 50-evaluation budget, and traces with lag-1 autocorrelation .983 versus .103. It precedes the oscillator.
- **Gap 2 (missing mode).** Closed. The two-mode figure shows R̂ 1.0034 with every chain in one mode, versus 1.5334 when one chain is in each mode.
- **Minor 1 (ΔH axis).** Closed. The symmetric-log ΔH axis shows the ε = 2.5, L = 16 divergence (ΔH = 1.6×10¹⁶). Off-view phase states are drawn as border triangles and counted in the readout.
  - The sweep flagged a circle at the plot edge in that state. It is a border marker, not a clipping fault.
- **Minors 2–4.** Closed. Rose is now used only for rejection and outside-pool marks, chains carry labelled line styles, tables sit in disclosures, and the muddy fills are gone.
- **Extra repairs.** No `del` or `s` elements remain, and the rendered prose has no raw `_`, `^` or TeX.
- **Regressions.** None found and no console errors. Unchanged values still recompute: .625 and 1/9 flows, ΔH .001272, MCSE .146629.
