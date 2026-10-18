# Itô Calculus & SDEs — reading-flow revision (ledger revision 4)

Topic `it-calculus-stochastic-differential-equations`. Mode: improve, full delivery, under the lesson-authoring skill as updated on 10 October 2026. Recorded 17 October 2026. Status: stages 1–3 complete (author). Independent review of the implemented lesson has not happened yet. Nothing committed.

File-name suffixes in this folder (`-r3`, `-r4`) count design and script rounds inside the topic folder; the delivery-ledger revision for this work is **4**.

## Design and research owners

The accepted design is three layers, read together:

- [design-r2.md](design-r2.md): the base. It holds the learning contract and the **seven-question deep coverage map** (concept rows answering need, mechanism, justification, failure, alternative, implementation and current direction). It also holds the 54 drawing placements, the investigation state contracts, programme ownership and the practice boundaries.
- [design-r3.md](design-r3.md): the current-skill closure. It adds the concept map, the foundational-visual decisions, a 16-row misconception placement table, the colour reconciliation and the reading-flow contract. Its deep-dive additions are Wong–Zakai, the Langevin stationary density, ULA bias, the reverse-time SDE and the probability-flow ODE.
- [design-r4.md](design-r4.md): the corrections to [independent-design-review-r3.md](independent-design-review-r3.md). Where the layers conflict, r4 wins.

The design reviewer accepted r4 ("Closure r4" in that review) with non-blocking notes n1–n3. The research record is [research-r1.md](research-r1.md), plus the dated source notes in design-r3 §2.

Together these supply the full deep-dive pass required because the topic was absent from the deep-research registry.

**What is deliberately left out** (design-r3 §9): score estimation and training, sampler schedules (owned by [Score-Based Models & SDEs](../../topic-notes/score-based-models-sdes.md) and the diffusion-sampler topic), MALA implementation (Monte Carlo owner), rough paths and Lévy-area simulation, general Girsanov and control, the local-time formula, jump-driven SDEs and parameter estimation.

## What was weak and what changed

The published lesson (before this revision) used the September card pattern:

- `Callout`, `Checkpoint` and `LessonTable` cards;
- `RunnableExample` blocks;
- equation-lane "figures" (`ConventionConversionFigure`, `ProbabilityDualityFigure`);
- labs with many controls.

A rollback copy with hashes is in [original/published-before-r3/](original/) (git-ignored, local only).

A stopped earlier author wrote the new manuscript as semantic production source:

- `ItoReadingLesson.jsx` holds §1–5.
- `ItoReadingLater.jsx` holds §6–10, practice and endings.
- Drawings D01–D60 live in four topic-owned drawing files.
- Models live in `ito-reading-models.js`.
- The 13 inline programmes were exported byte-exactly to `public/learn-assets/ito-calculus/`, and C15–C19 were added.

This session verified that work against the design and finished it:

1. **Content check.** The whole manuscript was read against design r2–r4.
   - Every number in prose, captions, practice and solutions was recomputed by hand against its formula, and all agree.
   - The quoted programme outputs match their stdout files, including the reverse-time sample-within-error-bars claim.
   - The model checker covers the interactive values.
   - One defect was fixed: practice task 15's prompt said "the case below" but stated the case only in its solution. The prompt now gives B, the start and the increments.
2. **Page overflow.** At 768 px with 200% text the page overflowed by 87 px. The cause was the shared `RemoteCodeBlock` pending state, whose "Download …stdout.txt" links do not wrap; Itô's long output filenames pushed the page wider.
   - Fixed in topic CSS: `.ito-reading .ito-programme a { overflow-wrap: anywhere }`.
   - **Shared finding for the coordinator:** the pending-state download link in `RemoteCodeBlock.jsx` cannot wrap, so any lesson with long filenames can overflow at large text.
3. **Drawing legibility at 390 px and 768 px/200%.** The previous browser check measured only canvas scroll and minimum text size. A new label-bounds check (`ito-labels.cjs`: text clipped by its drawing, and text overlapping text) found the scale of the problem.
   - Before the fixes: issues in 35 drawings on phone, 40 at 768/200% and 3 on desktop ([label-bounds-before-fix.json](runtime-author-r3/label-bounds-before-fix.json)).
   - After the fixes: 0 at all three layouts ([label-bounds-final.json](runtime-author-r3/label-bounds-final.json)).

   The fixes:
   - `Svg` gained 16 units of top headroom, so axis titles are no longer clipped as text grows.
   - `Svg` gained a `maxWidth` (1.6 px per viewBox unit) so narrowed canvases do not inflate on desktop.
   - A new `Key` primitive renders legends and sentence-length notes as wrapping page text below a drawing. Swatches carry the same dash patterns and shapes, so identity never relies on colour alone.
   - These drawings moved their notes or legends into keys: D06, D07, D08 (title), D09, D17, D19, D26, D27, D28, D29, D31, D37, D40, D41, D42, D44, D45, D46, D47, D48, D50, D51, D56 and D58.
   - Labels were repositioned in D01, D02, D04, D11, D12, D14, D15, D20, D30, D33, D55 and D59.
   - D08's rectangles were rescaled so ΔW = ±2 stays inside the drawing.
4. **Drawing correctness and clarity found by looking at screenshots.**
   - D60: arrows far outside the band near t = 0, where the velocity reaches about −14, rendered as bare arrowheads. Arrows now sit inside the ±2 SD band at fixed standardized positions, with one screen length, so they visibly follow the band.
   - D57: the two landing-value labels overprinted the trajectories. They moved into a four-line legend above the band, computed from the exact targets (1.8637 and 1.9907).
   - D55: the double-well U was clamped into flat dashed segments at the window top, which misreads as a flat potential. It is now drawn only where it fits, from x = −1.447 to 1.447.
   - D56: "h = 2: no limit" was crossed by the curve and has moved. An off-scale note appears when the marker is clipped, for example 20 at h = 1.9.
   - D42: design finding IT1 requires exact zero biases on a labelled zero strip, but the implementation only had a sentence. There is now a real strip with markers at each h and the selected step ringed.
5. **Prerequisite (design note n3).** `Ordinary Differential Equations & Linear Systems` was added to the topic-owned blueprint `src/learn/data/curriculum/blueprints/it-calculus-stochastic-differential-equations.js`. It resolves to `ordinary-differential-equations-linear-systems`. Generated metadata must be regenerated by the coordinator's build.

**Deviation from design, with reason.** D58/L17 offers n ∈ {4, 16, 64, 256, 1024, 4096} where r4 m1 listed {4, 16, 64, 256}. On the seeded path Euler–Maruyama is still 0.082 from the Itô solution at n = 256 and only reaches 0.001 at 4096 (`wong_zakai_gbm.py` output). The prose's "EM's path error shrinks only slowly and unevenly" needs the larger values to be visible. The choice row stays one control.

**Preserved:**
- All ten section anchors and `ito-calculus-code-route`.
- The 13 retained programmes, byte-identical.
- The stable ID and URL.
- The original practice outcomes, which became tasks 1–16 with 17–18 added.

## Non-blocking design notes (n1–n3) disposition

- **n1** (λ ≥ 0 convention for D44, L11 and T08): implemented. The §8 stability prose, D44's key and practice 8 use −λX with λ ≥ 0.
- **n2** (C19 prints the 512-step bias): implemented in `reverse_time_gaussian.py`, which prints the bias per process and start law.
- **n3:** done, as item 5 above.
- **Citations:** Kupferman–Pavliotis–Stuart, Phys. Rev. E 70, 036120 (2004) carries its DOI link. Roberts–Tweedie, Bernoulli 2(4) (1996) is cited by DOI 10.2307/3318418; the end page is not printed because Crossref did not confirm it.

## Fifteen failure modes (SKILL.md) checked

1. Figures precede their walkthroughs; there are no card frames.
2. Terms are taught before use: score at D55, continuity form at D60 before D57, filtration at D04, integral after D11.
3. The basic objects are drawn: the step anatomy (D01), the traced operation (D03), the ensemble (D59) and the solver acting on supplied noise (D34–D39).
4. Lab controls: corrected after review finding R9. The original count was wrong, so see the correction section below.
5. Necessary conditions are retained: the isometry contract, Wong–Zakai hypotheses, Anderson's regularity qualification and the convergence-order conditions.
6. Colour roles are declared at D01, D17 and D34, where the switch to method colours is stated. Keys carry dash and shape.
7. Cautions are stated once.
8. Every claim in this record has an artifact listed below.
9. Labels: 0 clipped or overlapping at 390 and at 768/200% (label check).
10. No frozen receipt was overwritten; `runtime-author-r3/` belongs to this revision. No caches are in `public/`.
11. Changed section starts were reread; no duplicated lead sentences.
12. No author or process language remains in learner text.
13. Prose numbers were recomputed (above).
14. The browser checks ran against fresh private builds, with the port verified free and new text confirmed rendering (the D57 legend values, practice 15).
15. The figures are drawings, compared side by side with the accepted ODE lesson at the same layouts.

## Checks actually run (17 October 2026)

- **Native programmes.** `check-programmes-r3.py` with Python 3.12.8, NumPy 2.3.5, SciPy 1.18.1 and sdeint 0.3.0 (scratch venv outside the repo): all 19 programmes match their published stdout. See [native-results.json](runtime-author-r3/native-results.json).
- **Models.** `check-models-r3.mjs`: 18/18 pass. They cover:
  - D57 targets 1.990715, 0.250016, 1.863725 and 0.253482, with factors 0.034305 and 0.503470;
  - the ULA variances, the double-well densities and the T18 score and velocity;
  - the seeded L16 sample against its target;
  - Wong–Zakai convergence.
- **Build.** The private production build (`dist-ito`) succeeded three times. The last build contains every lesson change; only the blueprint prerequisite edit came after it, and that changes catalogue metadata, not the lesson.
- **Browser.** Microsoft Edge driven by Playwright at 1280, at 390, and at 768 with 200% text ([browser-results.json](runtime-author-r3/browser-results.json)):
  - all 60 drawings present;
  - 0 page or console errors;
  - 0 page overflow at every layout;
  - 19 programme blocks;
  - lab interactions:
    - slider, choice and number field, with invalid then valid entry and reset;
    - D06 next path, D17 at ρ = 1 and D21 at σ = 0;
    - D26 at θ = 0 and at its corner, D58 at n = 4096;
    - D42 at n = 512 and at μ = 0, and D43's pending-then-ran readout;
    - D44 at h = 1.5, D56 at h = 1.9 and D57's seeded run;
    - keyboard ArrowRight on D09.

  The browser run of 2,000 reverse-SDE samples from N(0, 1) gave 1.9746 ± 0.0114 against target-plus-bias 1.9899: 1.3 SE.
- **Label bounds.** 0 issues at all three layouts after the fixes.
- **Screenshots opened by the author:**
  - all 60 phone drawings via contact sheets, before and after the fixes;
  - all desktop drawings for D01–D24 via sheets;
  - 768/200% sheets for D37–D60;
  - individually: D55, D56, D57, D58, D59, D60, phone D58 and the D42 μ = 0 state.

  A representative set of 19 is retained in [runtime-author-r3/screens/](runtime-author-r3/screens/).

## Open findings and limits

- **Internal scroll.** At 768 px with 200% text every drawing scrolls sideways inside its own frame, because `Svg` keeps a 20.6 rem minimum width so labels stay at the reader's size. The page itself does not overflow. The accepted Entropy and ODE lessons do the same for many of their drawings; making the drawings narrower would bring back the label collisions above.
- **Text touching lines.** A few labels still touch a curve or axis line on phone without overlapping other text: D02's ±b√h labels, D09's endpoint-average label, D12's "stopped" and D21's percentile labels. The label check does not measure text against lines.
- **Unused legacy files.** `ItoSdeLabs.jsx`, `ito-sde-labs.css`, `ito-sde-examples.js` and `ito-calculus-mechanism-program.js` are no longer imported by the lesson. `ito-sde-examples.js` is still read by `export-programmes-r3.mjs`. They are left in place for the coordinator to decide.
- **Shared component.** The `RemoteCodeBlock.jsx` pending download link cannot wrap; see item 2.
- **Not run.** Screen-reader pass; lazy-load failure and retry; `npm run check:*` (coordinator integration).
- **Read time.** The topic file says ~130 min + 3 h practice. The generated navigation picks it up on build.

## Reviewer reading list

- This record, then design r2, r3 and r4.
- `src/learn/components/lesson-labs/ItoReadingLesson.jsx` and `ItoReadingLater.jsx`.
- The drawing files `ItoFoundationDrawings.jsx`, `ItoLawDrawings.jsx`, `ItoNumericDrawings.jsx` and `ItoProbabilityDrawings.jsx`, with `ItoReadingPrimitives.jsx` (`Svg`, `Key`).
- `src/learn/data/ito-reading-models.js`.
- The programmes in `public/learn-assets/ito-calculus/`.
- The evidence in `runtime-author-r3/`.

## Correction round 1 (independent-review-r4)

Findings from [independent-review-r4.md](independent-review-r4.md), resolved by the author on 17 October 2026. The reviewer accepted these resolutions in the Closure section of the review, with three follow-ups (N1–N3) resolved in correction round 2 below.

### Material

| Finding | Resolution | Check |
| --- | --- | --- |
| C1/R2: D57's thick trajectory missing; its process choice inert | Flow trajectories are drawn at z = −1.5, −0.75, 0, 1 and 1.5, with z = 1 thick. It lands at 2 + 0.5 = 2.5, and the lavender SDE path starts on it (white start mark). The process choice now changes the drawing. "Probability flow" brings the five curves forward over one faint SDE path. "Reverse SDE" brings three seeded SDE paths from the same start forward and dims the flows. With the N(0, 1) start it also swaps the emphasis between the dashed flow from 0 and the SDE mean path. A completed Run draws its sample mean (diamond) with ±1 sample SD at t = 0. Reset added. One prose sentence says what switching shows. | Model checks: flow lands at 2.5; targets unchanged. Rendering: see "Rechecks" below. |
| R1: D56 spike at h = 0 | `ulaVariance` uses the equivalent form 2·s2/(2 − h/s2), whose h → 0 limit is the target 1. A dot marks (0, 1). | Model checks: ULA values at 0.1, 0.5, 1, 1.5 and 1.9 unchanged; T17's 32/(8 − h) unchanged. |
| R3: D58's exact curves and axis change with n | Both exact solutions are drawn from the 4,096-step fine path (every 8th point), independent of n. The y-axis maximum is fixed once, over all six n values and the exact curves. Stratonovich exact is drawn in long dashes, so it differs from Heun's dash-dot by pattern as well as colour (R8). | Rechecks. |
| R4: two-panel contrasts hidden at 768/200% | `Svg` gained a `panels` option. When the whole drawing would scroll, each panel renders as its own canvas cropped from the same drawing (`overflow: hidden`), and the canvases stack. It applies to D04, D07, D08 (three columns), D12, D15, D16, D21, D30, D31, D46, D51, D55, D56 and D58. The minimum width now scales with the viewBox width, so narrower drawings (D17, D19, D28 and each stacked panel) no longer scroll at 200%. Single-panel 480-unit drawings still scroll inside their frame at 768/200%, for the label-size reason in "Open findings". | Label check against current source: 0 issues at three layouts. Rechecks. |
| L1: the first-pass route skips what the core uses | The integral equation and a one-line isometry statement now come before §2's Deeper heading: E(ΣHᵢΔWᵢ)² = EΣHᵢ²hᵢ, for coefficients known when their intervals begin. The deeper subsection derives it. The route now reads "§1–5 up to each Deeper subsection" and adds §9 from the generator through Langevin sampling. It notes that §10's last part uses §9's score. | §2 and the opening reread. |
| L2: figure IDs in learner text | All five references now describe the figure: "the three tagged sums drawn above", "the two-interval drawing above", "the parabola drawing", "the lognormal law drawn above" and "the weight curve in the restoring-force drawing". | Grep finds no `D\d\d` in learner strings. |
| L3: the Brownian path with its partition never drawn | New drawing D61 in §2, between the increment arrows and the nested grids. It is a seeded Brownian bridge through the node values 0, 0.5, 0.25, 1 and 0.5, labelled as a path that keeps moving between grid times. It shows the partition lines, the left-value circles and the four ΔWᵢ rises. The selected interval carries its right-value square and the coefficient its chosen tag uses. It shares the interval and tag state with the other §2 drawings, and a walk-through paragraph follows it. | Rechecks. |
| L4: Measure Theory unlinked; terms never taught | Measure Theory joins the opening prerequisites, citing its §1, §9–10 and §11. It is linked at the filtration sentence (`#1-outcomes-events-and-information`) and at dQ = Z_T dP (`#11-transfer-a-measure`). Two glosses are added: "progressively measurable (jointly measurable in time and outcome, and adapted)" and "not uniformly integrable: a fixed share of the mean keeps escaping into ever rarer, ever larger outcomes". | The anchors match the Measure Theory headings "1. Outcomes, events and information" and "11. Transfer a measure". |

### Minor

- **C2:** D47 now uses the normalised Gamma(3, rate 2) density 4x²e^(−2x), with its y-range halved to match.
- **C3:** D34's text alternative uses the σ = 0.3 the drawing shows.
- **C4:** the Heun sentence now reads "falls much faster than EM's overall, though not at every step".
- **C5:** the isometry wording follows the reviewer's suggestion (see L4).
- **C6:** not changed. The C19 rows share seed 13, so they are not independent checks. Each row's within-error-bars statement remains true, and the prose claims no independence. Reseeding would rewrite a verified output for no teaching gain.
- **L5:** colour declarations no longer say "always" or "throughout".
  - D01 now says these colours hold for the first sections' drawings, and that later drawings say when a colour changes role.
  - D17 now says lavender marks the second driver here.
  - D32's iterate 3 is drawn in muted grey.
- **L6:** a §10 clause says f and g are the earlier a and b, and that f is no longer an observable there.
- **L7:** added glosses for Lévy area (½∫(W₁dW₂ − W₂dW₁)) and for commutative noise.
- **L8:** D06 now opens by recalling the Stochastic Processes §8 result, with a link.
- **L9:** new numbers for two practice tasks.
  - T08: dX = −2X dt + 1.5X dW at h = 0.4 and 0.9. The factors are 0.94 and 2.665; the exact equation is stable since 2.25 < 4.
  - T10: dX = (2 − X)dt + 0.5X dW gives 1.25p + (1.5x − 2)p′ + 0.125x²p″, verified with SymPy.
- **L10:** D37 drops its μ and σ sliders, now fixed at 0.4 and 0.3. D57 gains a working process choice and a Reset. D22's prose says where the σ slider is.
- **L11:** "over 4 and 16 steps", in the prose and the key.
- **L12:** not changed. Keys are needed at phone and 768/200%; desktop-only in-drawing labels would double the layouts to verify.
- **L13:** "on its own example".
- **R5:** D42's zero strip is labelled "bias 0", and the y-axis shows its two end ticks. The readout explains σ = 0 and μ = σ = 0.
- **R6:** boundary and threshold marks are now grey dashes with muted labels (D12, D33, D38, D52, D54, D56). Coral stays only for the declared second-order and curvature role: the squares, the curvature gap, ½Q, the Milstein and Stratonovich corrections, the Hessian cells and the kink. For the coordinator: record this declared coral role in `visual-vocabulary.md`, or rule it out.
- **R7:** D33's colliding t = 1 tick is removed. The other text-touching-line contacts are legible, overlap no text, and are left as they are.
- **R8:** D38's start ring is labelled. D41's step boxes and D36's connectors are explained in keys. D26 at θ = 0 shows a plain note. D58's Stratonovich curve uses long dashes.
- **R9:** the selected interval now also shows in D61's path. Corrected control count:
  - D22: μ, time cursor, seed.
  - D25: t, m₀, v₀.
  - D53: t, β, x₀.
  - D42: μ, σ, n.
  - Each has a Reset, and each input is named in its prose. D37 is reduced as in L10.
- **R10:** the browser receipt now records `measuredAt`, the SHA-256 of every lesson source file, which figures stacked, and scroll for every canvas.

### Shared-dependency outage

Around 22:08 the shared `node_modules` lost its `.bin` folder and some packages, and builds failed. The coordinator restored it with `npm ci`; the author did not touch it.

### Rechecks after correction round 1

Run on 17 October 2026, after the restore, against a fresh private production build (`dist-ito`, port 5835 checked free).

- **Label bounds:** 0 issues at 1280, 390 and 768/200% across all 61 drawings ([label-bounds-final.json](runtime-author-r3/label-bounds-final.json)). In stacked canvases, text wholly outside a canvas belongs to the other panel and is not counted.
- **Browser** ([browser-results.json](runtime-author-r3/browser-results.json), which carries `measuredAt` and the SHA-256 of the 11 lesson source files):
  - all 61 drawings present;
  - 0 page and console errors;
  - 0 page overflow at every layout;
  - 19 programme blocks.

  At 768/200%:
  - **Stacked:** the 14 contrast figures, which no longer scroll.
  - **Still scrolling inside their own frame (47):** the single-panel drawings, plus D17, D19 and D28 by a few pixels.

  Lab interactions as before, plus D57's reverse-SDE run (1.9746 ± 0.0114 against target plus bias 1.9899) and its exact-start state. At D56 h = 1.9 the readout is 20.
- **Models:** `check-models-r3.mjs` 18/18. The ULA change keeps every checked value.
- **Programmes:** none changed in this round; the earlier `check-programmes-r3.py` result (19/19) stands.
- **Practice arithmetic:** T08 and T10 recomputed (factors 0.94 and 2.665; SymPy expansion).
- **Screenshots opened:** D61 at desktop; D57 in both process states and after a run; D56; D58 stacked at 768/200%; D08, D04 and D15 stacked at 768/200%. A representative 13 are retained in [screens/](runtime-author-r3/screens/).
- **Stacked-canvas size:** a stacked panel is capped at 1.4× its label-preserving minimum width, so narrow panels (D08's columns) do not inflate to the full column.

### Correction round 2 (closure follow-ups N1–N3)

The reviewer's Closure section accepted round 1 on 17 October 2026 and asked for N1–N3 before integration.

- **N1:** D42 now keeps a fixed log range when every error is 0, draws no y ticks in that state, and places the bias and both RMS errors on the zero strip. On 18 October 2026, on a fresh private build (`dist-ito`, port 5835 checked free), both D42 sliders were set to 0 at 1280, 390 and 768/200%. The console showed no errors or warnings, and the drawing and readout contained no ∞, Infinity or NaN. [closure-desktop-D42-zero.png](runtime-author-r3/screens/closure-desktop-D42-zero.png)
- **N2:** D61's labels moved from the drawing into its key, so no label crosses the path at 390 px. [closure-phone-D61.png](runtime-author-r3/screens/closure-phone-D61.png)
- **N3:** this record now states the reviewer's acceptance only for round 1, as given in the Closure section. Closure of N1–N3 awaits the reviewer or coordinator.
