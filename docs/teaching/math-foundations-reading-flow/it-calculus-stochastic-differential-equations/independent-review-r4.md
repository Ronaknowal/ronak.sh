# Itô Calculus & SDEs — independent review of the implemented lesson (ledger revision 4)

Reviewer: independent reviewer (stage 4), 17 October 2026. I did not author this lesson or its design. Mode: review, read-only on lesson source. Nothing committed. The ledger, the registry and shared files were not touched.

**Reviewed source** (git HEAD `f5dffa5e` plus the uncommitted working tree; sha256 prefixes):

| File | sha256 (12) |
| --- | --- |
| `src/learn/components/lesson-labs/ItoReadingLesson.jsx` | f3c38085d664 |
| `src/learn/components/lesson-labs/ItoReadingLater.jsx` | a1eee6faa99b |
| `src/learn/components/lesson-labs/ItoFoundationDrawings.jsx` | 99733a0c3601 |
| `src/learn/components/lesson-labs/ItoLawDrawings.jsx` | 8862cd81b50f |
| `src/learn/components/lesson-labs/ItoNumericDrawings.jsx` | 6a3e19abe8d2 |
| `src/learn/components/lesson-labs/ItoProbabilityDrawings.jsx` | b93739170652 |
| `src/learn/components/lesson-labs/ItoReadingPrimitives.jsx` | 76bb23a823cc |
| `src/learn/components/lesson-labs/ItoReadingShared.jsx` | 3dcef4e8c5a2 |
| `src/learn/data/ito-reading-models.js` | 1586ef29347f |
| `src/learn/components/lesson-labs/ito-reading.css` | 60b978e80400 |
| `src/learn/data/topics/ito-calculus-stochastic-differential-equations.jsx` | e6db7cb15412 |

Read in full: the skill (decisions and 15 failure modes), `review.md`, the reading-flow and foundational-visual sections of `visuals-and-labs.md`, the continuity and deep-dive sections of `teaching.md`, the module visual vocabulary, the author record `reading-flow-revision.md`, design r2 (prerequisite table), r3 and r4, design review r3 with its closure, both lesson files, all four drawing files, the primitives, the models, the CSS, all 19 programmes and their stdout, the blueprint, the onward note `docs/teaching/topic-notes/score-based-models-sdes.md` and the relevant sections of the three prerequisite lessons.

Severity: **material** blocks readiness until fixed; **minor** should be fixed but does not block.

## Summary

The mathematics is in very good shape. Every accepted design correction is honoured, every number I recomputed agrees, all 19 programmes reproduce their published output in an environment independent of the author's, and the reverse-time targets were confirmed by a separate ODE integration. The material findings are about the reading, plus one figure that contradicts its prose:

- **C1** D57 has no thick trajectory, although the prose describes one.
- **L1** The stated first-pass route skips material the core sections use.
- **L2** The learner text cites figure IDs that are never shown on the page.
- **L3** §2 never draws the Brownian path with its partition and left-point tags.
- **L4** Measure Theory is a declared prerequisite but is never linked or recalled.

Rendering adds three material findings:

- **R1** D56 draws a false spike at h = 0.
- **R3** D58's exact solutions and axis change with n.
- **R4** At 768@200%, two-panel contrasts hide their second panel.

The lesson is **not ready** until these eight material findings (C1, R1, R3, R4, L1–L4) are closed.

## A. Correctness

### Material

**C1. D57 does not draw the trajectory its prose walks through.** At `ItoReadingLater.jsx:156` the prose says: "the one starting one SD above the mean at T (thick) lands exactly at 2 + 0.5 = 2.5. The lavender line is one reverse-SDE path from the same start."

- `ItoProbabilityDrawings.jsx:266` draws flow trajectories at z ∈ {−1.5, −0.75, 0, 0.75, 1.5} and thickens only `z === 1`, so no trajectory is thick and none lands at 2.5.
- The lavender path does start at z = 1 (`:259`), so in the drawing it starts between two amber curves, not on one.
- The author's own screenshot `runtime-author-r3/screens/desktop-D57.png` shows this: five thin amber curves and no 2.5 landing.

Fix: add z = 1 to the list (or change the thick test to `z === 0.75` and rewrite the prose to 2.375). Then confirm the thick curve and the lavender start coincide at desktop and at 390 px.

### Minor

- **C2. D47's "illustrative density" integrates to 2.** `ItoProbabilityDrawings.jsx:33` uses `4x²e^(−2x)·2`, but the Gamma(3, rate 2) density named in the comment is `4x²e^(−2x)`. The axis has no height ticks, so nothing visible is wrong, but the key calls it a density p. Fix: drop the factor 2 and rescale `yd`, or call it "an illustrative (unnormalised) profile".
- **C3. D34's text alternative disagrees with its drawing after a D35 edit.** D34 always draws with σ = 0.3 (`ItoNumericDrawings.jsx:36`). Its `aria-label` endpoint uses the shared, editable `s.sigma` (`:35`). After moving D35's σ slider, a screen reader hears an endpoint D34 does not show. Fix: use 0.3 in the label.
- **C4. Overstatement about Heun.** "Heun converges quickly" (`ItoReadingLater.jsx:32`) is not true at every step on the browser path. The browser model `wongZakai` gives Heun errors of 0.020, 0.069, 0.008, 0.003, 0.0003 and 0.0001 at n = 4, 16, 64, 256, 1024 and 4096: worse at 16 than at 4. Python's seed gives −0.011, +0.034, …, also worse at 16. Fix: "Heun's error falls much faster than EM's overall".
- **C5. Loose wording in the isometry contract.** "adapted continuous processes qualify" (`ItoReadingLesson.jsx:86`) reads as if continuity and adaptedness alone were sufficient. The sentence's own E∫H² < ∞ is still needed. Fix: "adapted continuous processes are progressively measurable, so they qualify when E∫H² < ∞".
- **C6. Rows of the C19 check reuse one seed.** In `reverse_time_gaussian.py` every row is simulated with seed 13, so the exact-p_T and N(0, 1) rows of each process share their noise (both SDE rows show sample variance 0.2490 ± 0.0079). The "within its error bars" statement is still true for every row. The rows are not independent checks, and the prose need not imply they are.

### Accepted-design corrections: verified

- **One target per process and start law (r4 M1).**
  - The prose (`ItoReadingLater.jsx:157`), C19 and the model all give: SDE from N(0, 1) → N(1.990715, 0.250016); flow from N(0, 1) → N(1.863725, 0.253482); exact start → N(2, 0.25).
  - I confirmed all four independently by integrating the reverse-time mean and variance ODEs with SciPy `solve_ivp` (rtol 1e-12). This does not use the lesson's closed forms.
  - Factors: G = 0.034305, s₀/√v_T = 0.503470.
- **512-step bias.** My own linear recursion gives SDE N(0, 1) → (1.989853, 0.253728), so the bias is (−0.000862, +0.003712), matching the C19 output. "At most a few thousandths" is correct.
- **Monte Carlo error bars.** Every C19 sample lies within 1 SE of target plus bias. Rows: means 2.0092, 1.9904, 1.9999, 1.8535 against 1.9991, 1.9979, 1.9899, 1.8610, with SE ≈ 0.011; variances likewise.
  - The browser model's four seeded runs, recomputed in Node: SDE from N(0, 1) gives 1.9746 ± 0.0114 against 1.9899, which is 1.34 SE and matches the author's figure. The flow from N(0, 1) gives 1.8507 ± 0.0113 against 1.8610, 0.9 SE.
- **Score before use (M2).** The score is named at D55 (`ItoReadingLater.jsx:123`) before D60 and D57. The continuity form D60 (`:151–154`) comes before D57 (`:155`).
- **ODE links and the λ ≥ 0 convention (M3, n1).**
  - The ODE links go to §3, §4 and §10, and the anchors match the H2 slugs in `ordinary-differential-equations-linear-systems.jsx:68, 99, 257`.
  - The ODE lesson does use z′ = −λz with nonnegative λ and the factor 1 − λh (`:299`), and 1/(1 − t) reaching 10 at t = 0.9 (`:95`).
  - D44 (`u = λh`), the §8 prose and T08's hint all use −λX with λ ≥ 0.
- **No reverse-step control K (M4).** D57 offers only the start law and the process (`ItoProbabilityDrawings.jsx:281–282`). The onward topic is plain text (`ItoReadingLater.jsx:159`).
- **ULA bias 1/(1 − h/2) (m2).**
  - Values: 1.052632, 4/3, 2 and 20 at h = 0.1, 0.5, 1 and 1.9.
  - The h = 2 boundary and the multiplicative-versus-additive explanation are both present.
  - The seeded chain gives 1.3322 ± 0.0060 (batch means) against 4/3.
  - T17: 32/(8 − h) = 4.102564, stable for 0 < h < 8.
- **OU stationary domain (IT2).** D26 computes the stationary law analytically, only when θ > 0, and classifies θ = 0 with η > 0 and θ = η = 0 separately. The corner θ = 0.05, η = 1.2 gives 14.4.
- **Wong–Zakai leads to Stratonovich (m1).**
  - The static smooth-noise panel equals Stratonovich at every node.
  - The conditions are stated once (scalar driver, b ∈ C² with bb′ Lipschitz, Lipschitz drift, uniform approximation, convergence in probability uniformly on compacts), with the Lévy-area caveat.
  - Kupferman–Pavliotis–Stuart is cited with its DOI.
  - Fixtures: EM 1.265000, Heun 1.300113, Stratonovich 1.303431, Itô 1.203218.
- **Signed bias on a log scale (IT1).** D42 plots |E Y − E X|, the readout keeps the sign (−0.00731908 at n = 16), and exact zeros at μ = 0 go to a zero strip (`ItoNumericDrawings.jsx:194–198`).

### Theorems and their conditions: verified

- **Quadratic variation.** E Q = T, Var Q = 2Σhᵢ² ≤ 2T max hᵢ. Convergence is in mean square, and almost sure along dyadic grids via Chebyshev and Borel–Cantelli. The lesson excludes path-dependent grids.
- **Itô isometry.** For simple integrands it requires F_tᵢ-measurable Hᵢ and E ΣHᵢ²hᵢ < ∞. For general integrands: progressively measurable with E∫H² < ∞, and a local martingale when ∫H² is finite only pathwise.
- **Itô's formula.** f ∈ C^{1,2}, with localization when derivatives are unbounded, and a kink counterexample (|x|, local time named only).
- **Existence and uniqueness.** Global Lipschitz with linear growth, a square-integrable F₀ initial state, and W Brownian relative to the filtration. Explosion under local Lipschitz is recalled from the ODE lesson.
- **GBM.** X₀ > 0, σ ≥ 0, mean, median, variance and quantiles. The almost-sure versus mean contrast includes the non-uniform-integrability caveat.
- **OU.** θ > 0 for stationarity, a Gaussian initial state independent of future noise, and the non-Gaussian start caveat.
- **Convergence orders.** EM strong order ½ and weak order 1 (Lipschitz, linear growth, smoothness, moments, smooth test functions of polynomial growth). Milstein strong order 1 needs extra regularity; with several drivers it needs commutative noise or Lévy areas.
- **Fokker–Planck.** Conservative form with boundary flux. The expansion 2p + (3x − 1)p′ + ½x²p″ re-derived. Weak form when there is no density.
- **Anderson reverse time.** Smooth positive density; the lesson presents the reverse drift as motivation only.
- **Girsanov.** Constant case, true martingale, with the random-drift caveat.
- **Langevin.** The stationary density follows from zero flux, provided e^(−U) is integrable.

### Numbers recomputed: all agree

I recomputed by hand or with `python -B` every value in the prose, readouts, captions and figure labels of §1–§10. The list:

- **§1–§3:**
  - 0.075, −0.2, 0.875; the four-step trace 1.475, 1.35, 2.025, 1.7; band [−0.268, 2.868];
  - L = −7/16, R = 11/16, S = 1/8, −0.375; midpoint SD 0.25;
  - 0.995, 1.16, −0.0323; −2.1, 2.1, −0.03, −0.707, 6T³.
- **§4–§6:**
  - e^(−0.6) = 0.5488116; 0.5518, 0.2767, 14.4;
  - the J residual of order θ²h³ (my expansion gives θ²h³/12); 0.42, 0.64, e^0.64 = 1.896; (0.5, 1).
- **§7–§8:**
  - 1.04, −0.00945, 1.03055, 1.4641 against 1.491825, −0.6 and e^(−1.92) = 0.1466, (0.17, −0.11);
  - 0.015, 0.1225, 1.1, 1.10517, 1.3, 1.33643, 1.31515;
  - 0.75, 1, 1.75, 0.5, −0.75.
- **§9–§10:**
  - −0.84, −1.176, 0.64, −0.536; 0.658, N(0.368, 0.432); Z = 1.973732, 0.186 and 0.507;
  - 0.28, 0.1 and 0.18; 0.04 mV² and 0.2 mV; 1.2131 and 0.6321;
  - p_T = N(0.270671, 0.986263); 0.1353.
- **Practice T01–T18:** all solutions recomputed. A sample: T01 6.4; T02 −3/8, 15/16, 9/32, −7/32; T06 1.426181, 0.870701, 2.336037, 0.209589, 0.014477, 1.488864, −0.002961; T12 1.08875; T13 −0.55, −0.35, 1.15; T15 (0.3, −0.55), (1.3, −0.8), (1.1, −0.95); T16 1.75; T17 4.102564; T18 1.213061, 0.724090, 0.294247, ∓1.294247, ∓1.588494.

My independent fixture script is `scratchpad/ito-review/indep.py`. It is scratch, not retained.

### Programmes, displayed code and APIs: verified

- **All 19 programmes re-executed** with `python -B` from a scratch copy, in a fresh venv: Python 3.12.8, **NumPy 2.4.4** (the author used 2.3.5), SciPy 1.16.2 and sdeint 0.3.0. Each output matches its published `.stdout.txt` exactly. No `__pycache__` was created and nothing was written to `public/`.
- **The 13 retained programmes are byte-identical to the inline versions at HEAD** (`git show HEAD:src/learn/data/ito-sde-examples.js`, compared string by string).
- **Displayed code equals the download by construction.** `Program` renders `RemoteCodeBlock` from the same `/learn-assets/ito-calculus/` file it offers for download (`ItoReadingShared.jsx:15–19`).
- **Library API statements.**
  - The installed signature is `sdeint.itoEuler(f, G, y0, tspan, dW=None, generator=None)`, so the lesson's "itoEuler(..., dW=increments)" contract holds.
  - The bridge programme's second case is genuinely non-diagonal ([[1, 0.3], [−0.2, 0.7]]), with sd 0.1 = √0.01.
  - The "maximum error 0" claim matches the output (0.00e+00).
  - `ito_isometry.py` does use `np.polynomial.hermite.hermgauss`.

### Judgement on the D58 deviation (n up to 4096)

Accepted as non-blocking. It is still one control, the cost is trivial (a 4,096-step scalar loop), and at n = 4096 EM runs on the very fine path that defines the Itô reference, so the comparison stays exact.

On Python's seed 7 path, EM is still −0.0816 from the Itô solution at n = 256 and −0.00096 at 4096, so the larger values do help "shrinks slowly and unevenly". The browser path, which uses a different generator stream, gives EM errors of 0.198, −0.152, 0.0245, 0.0117, −0.0009 and 0.0030, which already shows the unevenness by 256. Keep the deviation and record it as accepted.

## B. Learning experience

### Material

**L1. The first-pass route skips material that the core sections then use.** The route (`ItoReadingLesson.jsx:18`) says: read §1–§5, part of §6–§8 and "the applications in section 10", then return to the "Deeper" subsections. Following it exactly:

- **The integral equation.** Xₜ = X₀ + ∫a ds + ∫b dW is stated only inside "Deeper: build the integral…" (`:78`, equation at `:88`). Yet §4 defines a solution as "an adapted process X that satisfies **the integral equation of section 2**" (`:129`).
- **The Itô isometry.** It is defined only in that Deeper subsection (`:86`). Yet the core OU solution relies on it: "…so it is Gaussian, and **the isometry** gives its variance" (`:155`).
- **The score and the forward equation.** §9 is not on the route at all. "Run the corruption backwards" (`ItoReadingLater.jsx:150`, an unmarked H3 inside §10's applications) depends on the score, taught at D55 in §9, and on the forward equation of D47 ("The forward equation of section 9 explains how", `:151`).

So the design's M2 ordering correction is undone for any reader who follows the route. Fix:

1. Move the integral-equation sentence and the one-line isometry statement (E(ΣHᵢΔWᵢ)² = EΣHᵢ²hᵢ for adapted Hᵢ) ahead of the Deeper heading in §2. The construction, the L² completion and localization stay deeper.
2. Either add "§9 up to and including Langevin sampling" to the route, or relabel "Run the corruption backwards" as "Deeper: …" and say in the route that it needs §9.

**L2. The learner text cites figure IDs that never appear on the page.**

- The citations: "drawing D08" (`ItoReadingLesson.jsx:75`), "drawing D12" (`:89`), "drawing D13" (`:101`), "the lognormal of D21" (`:142`), "the curve of D24" (`:155`).
- Figures carry IDs only as `data-mechanism` attributes. There is no visible number or caption (`ItoReadingPrimitives.jsx:30–34`; `ito-reading.css` has no counter), and the IDs are not even sequential on the page: D59 sits between D03 and D04, D58 between D29 and D30.
- The design contract forbids this (design r3 §8: "no D/C/L inventory labels visible to learners"), and it is the inventory-language failure mode (SKILL failure mode 12).

Fix: refer by content ("the three-tag drawing in section 2", "the curvature drawing above", "the lognormal law drawn above", "the weight curve of the restoring-force drawing").

**L3. The basic object of §2, a Brownian path cut by a partition with left-point tags, is never drawn.** The section's increments appear only as:

- separate arrows from zero (D05);
- a parabola (D07);
- three rectangles for one selected interval (D08);
- a single interval's midpoint (D09).

No drawing shows the path W through the nodes 0, 0.5, 0.25, 1, 0.5 on its time grid, with the left values Wₜᵢ marked and the increments ΔWᵢ as the rises between nodes. That is the canonical picture of the stochastic Riemann sum. The task names it explicitly, and foundational-visual coverage requires it ("A behavior plot or table does not automatically cover anatomy").

D03 traces X, not W. D58 draws a W path, but only in §6. As a result the learner meets "left value Wᵢ / right value Wᵢ₊₁" (D08 prose, `ItoReadingLesson.jsx:66`) without having seen Wᵢ as heights of a path.

Fix: add a top panel to D05, or a small drawing before D07. Draw the four-step W path with nodes, left-point dots (circles), right-point squares and the ΔWᵢ rises, linked to the selected interval of L2, and reuse D08's shapes.

**L4. Measure Theory is a prerequisite on paper but is never linked or recalled.**

- The blueprint lists "Measure Theory & Probability Spaces" (and Dynamical Systems), and design r2's continuity table assigns Measure Theory §6 and §9–§11 a local bridge.
- The lesson's opening prerequisites (`ItoReadingLesson.jsx:17`) name only Stochastic Processes, ODE and Multivariate Calculus. No link to Measure Theory appears anywhere.
- Terms that the Measure Theory lesson owns or that need it are used bare:
  - filtration as information (`:44`; Measure Theory §1 "Outcomes, events and information");
  - conditional expectation and the tower property (§2 and §9 core; Measure Theory §9–§10);
  - dQ = Z_T dP (`ItoReadingLater.jsx:136`; Measure Theory §11 "Transfer a measure", which teaches Radon–Nikodym).
- Two terms are taught in neither lesson: "progressively measurable" (`ItoReadingLesson.jsx:86`) and "uniformly integrable" (`:144`).

Fix:

1. Add Measure Theory to the opening prerequisites with its sections.
2. Link Measure Theory §1 at the filtration sentence and §11 at dQ = Z_T dP.
3. Gloss the two untaught terms in half a sentence each. Progressively measurable: "jointly measurable in time and outcome, and adapted". Uniformly integrable: "no fixed share of the mean escapes into ever-rarer outcomes".

### Minor

- **L5. The colour declarations say "always" and "throughout", and the lesson then breaks them.**
  - D01 (`ItoReadingLesson.jsx:25`) says dashed blue is "the noise from the first driver". D17 (`:117`) says "lavender marks an independent second driver throughout the lesson".
  - Lavender is first used, at D09 (`:73`, before D17's declaration), for a conditional density. It later means h·ΔW (D14), J's weight (D27), Stratonovich (D29), Heun (D58), Milstein (D35, D37 and D42) and the reverse-SDE path (D57).
  - Blue later marks densities and laws (D02, D21, D26, D56), the EM region (D44), score arrows (D55) and the velocity field (D60). D37 announces the switch for blue only.
  - The identities are recoverable locally, but the global claims are false. Fix: declare per figure family ("in this section…") and drop "always" and "throughout".
  - Also, D32 draws Picard iterate k = 3 solid blue (`ItoLawDrawings.jsx:377`), which reads as noise. Use grey.
- **L6. §10 changes notation without a bridge.** "Write the forward equation with drift f = −βx/2 and noise g = √β" (`ItoReadingLater.jsx:151`) switches from a/b to Song et al.'s f/g. f has meant the observable since §3 and in the §9 generator. Fix: one clause, "renamed f and g (the a and b of earlier sections) to match the score-model literature".
- **L7. Lévy area and commutative noise are named but never explained** (`ItoReadingLater.jsx:34`, `:87`). Fix: one gloss at first use, for example "the signed area ½∫(W₁dW₂ − W₂dW₁) between two drivers, which increments alone do not determine".
- **L8. The nested-grid quadratic variation is presented as new.** D06 (`ItoReadingLesson.jsx:55–57`) does not mention that Stochastic Processes §8 already showed realized squared sums on 4–256 nested intervals, which need not improve monotonically. Fix: one recall sentence with a link, then the added content (the variance bound and the convergence modes).
- **L9. Practice.**
  - T08's prompt (`ItoReadingLater.jsx:183`) does not state its SDE: dX = −X dt + X dW appears only in the solution and λ = σ = 1 only in the hint. This is the same defect the author fixed in T15. Give the equation in the prompt.
  - T08 then repeats D44's worked numbers exactly (h = 0.5 → 0.75, h = 1.5 → 1.75, `:101`).
  - T10 repeats §9's worked expansion of the same SDE word for word (`:116` against `:186`).
  - Change the numbers or the model in both, for example λ = 2, σ = 1.5, h = 0.4 and 0.9, and dX = (2 − X)dt + 0.5X dW.
- **L10. Lab controls.**
  - D37 has n, μ, σ, the selected step, New path and Reset (`ItoNumericDrawings.jsx:97–104`), but its prose asks only about n. Drop μ, or both μ and σ.
  - D57's "process" choice changes only the readout and the Run target, not the drawing, which always shows both processes. D57 also has no Reset.
  - D22's prose says "Raise σ" (`ItoReadingLesson.jsx:142`), but the σ slider sits under D21.
- **L11. D58 wording.** "interpolations at 4 (dashed) and 16 (solid) nodes" (`ItoReadingLater.jsx:31`; key at `ItoLawDrawings.jsx:316`): these are 4 and 16 steps, which means 5 and 17 nodes. Say "steps".
- **L12. Too much is in legends.** To fix collisions, 24 drawings moved labels into wrapping keys, so several figures now depend on decoding a legend (D29: 3 items; D58: 8 items; D37: 4 items). The skill asks for legends only when labels cannot fit. At desktop width, endpoint labels would fit for D29 and D37. Optional: keep keys for phone and put endpoint labels in the drawing at desktop.
- **L13. Process word.** "on its own fixture" (`ItoReadingLesson.jsx:89`). Say "on its own example".

### Learning-experience checklist (verified clean or adequate)

- **Opening.** The shared opening (summary, prerequisites, route) sits below the title. There is no second table of contents.
- **Real question.** The opening uses temperature and voltage and returns to the voltage in §10.
- **Bridges.** Every H2 opens with the question it answers and refers back by name: §2 "Section 1 added up…", §6 "Section 2 left a choice open", §9 "Sections 7 and 8 simulated paths".
- **Figure order.** Each figure precedes its walk-through. There are no cards or banners, and the in-body "Check." is a plain sentence with a disclosure.
- **Canonical pictures present:**
  - step anatomy (D01);
  - traced operation (D03);
  - sample-path fan with the prerequisite's 1.96 band and dotted mean (D59);
  - coupled exact, EM and Milstein paths (D37);
  - stability plane (D44);
  - forward band with velocity field (D60);
  - reverse trajectories (D57).
- **Misconceptions.** All 16 rows of the r3 misconception table are placed where the design says.
- **Cautions.** Each is stated once, and no programme prints a disclaimer.
- **No author or process language** apart from L2 and L13. No duplicated lead sentences: an 8-gram scan of all learner text found only intentional reuse of fixtures. No empty headings, and no missing spaces at JSX string and tag boundaries (regex scan).
- **T15 prompt** now states B, the start and both increments.
- **Deep-dive ladder.** For each concept the core route reaches the formal statement, and the deeper rungs keep full explanation: isometry, clock and vector rules, OU coupling, existence, exact error moments, the generator to Girsanov, and reverse time. This holds except for the route defects in L1.
- **Onward note.** `score-based-models-sdes.md` matches the lesson's numbers and ownership boundary.

## C. Rendering

**Method.**

- **Build and serve.** I made a private production build (`npx vite build --outDir dist-ito-review`, exit 0). Before serving, netstat showed port 5849 free on 127.0.0.1 and on ::1. I served the build with `vite preview --host 127.0.0.1 --port 5849 --strictPort`.
- **Fresh build confirmed.** The new text renders: D57's legend shows 1.8637 and 1.9907, and practice 15 shows the new prompt.
- **Browser.** Microsoft Edge, driven by Playwright from `C:/Users/ronak/projects/career-ops/node_modules/playwright`, at 1280 px, 390 px, and 768 px with 200% root text.
- **What was captured and looked at.**
  - All 60 drawings were captured at all three layouts.
  - Every desktop drawing D25–D60 was looked at.
  - Every 768@200% drawing D01–D36 was looked at, at both ends of its internal scroll.
  - At 390 px: D02, D09, D12, D21, D37, D42, D44 and D55–D60.
- **Labs.** Every lab was exercised at all three layouts: sliders at minimum and maximum, every choice, number fields with "abc" and with 999999, Run, and Reset.
- **Retention.** Screenshots and scripts are in the session scratchpad (`ito-review/shots`, `labs`, `d42`, `t200`, `sheets`) and are not retained in the repository.
- **Cleanup.** A stray preview process had to be stopped by PID. Afterwards netstat showed no LISTENING socket on 5849 on either 127.0.0.1 or ::1 (only TIME_WAIT entries). `dist-ito-review` was deleted.

### Material

- **R1. D56 draws a false spike at h = 0.**
  - At 1280 and at 390 px, a vertical dashed blue line rises from variance 1 to 6 at h = 0. It reads as "the variance blows up as h → 0", which is the opposite of the lesson's claim.
  - Cause: `ulaVariance(0)` returns ∞, because ρ = 1 is caught by the |ρ| ≥ 1 branch (`ito-reading-models.js:89–92`). The value is clamped to 6 and plotted from h = 0 (`ItoProbabilityDrawings.jsx:111`).
  - Fix: plot 2/(2 − h), or start the domain at 0.01, and return 1 for h = 0 in the model.
- **R2 = C1. D57's figure and prose disagree** (see C1). Rendering confirms it: no thick trajectory is visible, and the lavender path starts between two amber curves.
  - The "process" choice and the Run button leave the drawing unchanged; only the readout changes (see L10).
- **R3. D58's right panel redraws its "exact" solutions at each n.**
  - The exact Itô and Stratonovich curves are drawn through the coarse nodes of the selected n (`ItoLawDrawings.jsx:309–310`). At n = 4 the exact Itô solution is a four-segment polyline.
  - The y-domain is recomputed from that run (`:300`), so the panel rescales with n. At n = 4 the fixed amber "smooth-noise = Stratonovich" dots float far above every drawn curve.
  - The reference should not move when only the method's resolution changes. The module vocabulary says "an input change must not silently erase a magnitude change through automatic rescaling".
  - The endpoint numbers are correct: Itô 0.3801, Stratonovich 0.7209.
  - Fix: draw both exact solutions from `fineRows` and fix the y-domain over all n.
- **R4. At 768 px with 200% text, two-panel comparisons hide the second panel.**
  - The author's claim is confirmed: every one of the 60 canvases (660 px) scrolls inside a 411 px frame. A scroll hint is shown, and the frame can be focused.
  - The measurement understates the cost. In two-panel drawings the comparison panel is entirely off-screen at first view: D04 (the second tree), D07 (the per-interval bars), D08 (the right-tag and endpoint-average copies), D12 (the stopped path), D15, D16, D21, D30 and D31.
  - So at that text size the learner sees only one side of each contrast, and these are the very figures that carry §1–§6's contrasts.
  - Fix: when the canvas would scroll, render the two panels as stacked `Svg`s. The CSS already has an unused `.ito-panels` auto-fit grid.

### Minor

- **R5. D42's edge states.**
  - At μ = 0 the zero strip sits below the "log₁₀ h" axis title, detached from the plot. Move it between the tick labels and the plot, or give it its own label row.
  - At μ = σ = 0 every error is exactly 0. The plot body is empty, the strip holds only the bias dots, and the RMS errors, also 0, are not shown on it.
  - The y-axis has no ticks at any setting.
  - At σ = 0 with μ = 0.4 the three curves coincide and only amber is visible. Say so in the readout.
  - There is no NaN and no console message.
- **R6. Coral appears throughout this mathematics lesson.** It marks curvature and second-order terms (D05, D07, D10, D13, D14, D16, D46 and D47), the Milstein correction (D35) and boundary or threshold marks (D30, D33, D38, D52, D54 and D56).
  - Curvature coral was declared in design r3 §7 and accepted in the design review. Even so, `visual-vocabulary.md` admits coral only for the Information Theory lessons.
  - Coral as boundary or threshold colour (D33, D38, D52, D54, D56) has no declaration at all.
  - Fix: either record this topic's exception in the vocabulary (coordinator) or use grey dashed lines for boundaries.
- **R7. Text touching marks.**
  - Desktop: in D49 the curve crosses "(τ = 0)"; in D55 "×2" touches the density.
  - 768@200%: D22's "95th" and D23's "mean e^(μt)" sit on their curves; D33's "0.9" and "1" ticks collide with the "time" title.
  - 390 px: the author's known D02, D09, D12 and D21 contacts are confirmed. D12's "stopped" sits on the boundary line.
  - Slider value labels crowd the right edge (D22, D25, D37, D42). At μ = 1, D22's "median" label sits under the marker and the 0 and 1 ticks overlap.
- **R8. Unlabelled marks.**
  - D38's hollow start ring at 1 is unlabelled. D34 labels the same marker.
  - D41's boxes "1 2 3 4" are unexplained.
  - D36's dotted pairing connectors are unexplained.
  - D26 at θ = 0 keeps a "no stationary law" swatch for something that is not drawn.
  - In D58, Stratonovich and Heun are both dash-dot and differ only by colour; vary the dash.
- **R9. Controls with no visible effect, and the author's count.**
  - D05's interval choice and D08's tag choice change the ring or opacity only slightly and mostly change the readout text. At least highlight the selected interval in every L2 drawing.
  - The author's record says only D37 exceeds three controls. Also over three are D22 (two sliders and a seed field), D25 (three sliders), D53 (three) and D42 (two sliders and a ten-button step choice). D37 has nine. Correct the record, and see L10.
- **R10. The browser receipt is not bound to the source.** `runtime-author-r3/browser-results.json` records only the route and layouts, with no source hash (SKILL failure mode 14). A fresh-text check was run, but the receipt cannot prove which build it measured.

### Verified clean

- **Integrity at every layout.** All 60 drawings render. The page has 0 overflow at all three layouts, and there are no console or page errors, including during lab runs.
- **Readouts.** No NaN, ∞ or "undefined" text appears in any exercised state. Invalid entries show the constraint message and keep the last value (D05, D06, D22). Reset restores the defaults.
- **Edge states.** D43's pending-then-ran readout behaves correctly. Boundary texts are correct:
  - D21 at σ = 0 shows a point mass.
  - D26 at θ = 0, and at θ = η = 0, shows the stated texts.
  - D56 at h = 1.95 shows the off-scale note.
  - D44 at h = 2 gives the factor 3.
- **D57 seeded runs.** Readouts agree with my Node recomputation, for example N(0, 1) with the SDE gives 1.9746 ± 0.0114.
- **Links.** All 21 on-page anchors resolve, and so do the cross-page anchors: ODE #3, #4 and #10, and Stochastic Processes #8 and #9.
- **Programmes.** All 19 blocks render, and all 76 download links return 200. Copy shows "✓ Copied" and fills the clipboard.

## Readiness

**Not ready.** Material findings C1/R2, R1, R3, R4 and L1–L4 must be closed first.

All are bounded. C1, R1 and R3 are a few lines each. L2 is a wording fix. L1 and L4 need sentence moves and links. L3 needs one added drawing panel. R4 needs a stacking rule for two-panel figures.

Closure checks after the fixes:

- Rerun the label-bounds and browser scripts against a hash-bound build.
- Look at D57, D56, D58, the §2 drawings and the stacked two-panel drawings at 1280, 390 and 768@200%.
- No programme reruns are needed unless C6 is changed.

## Closure (correction round 1)

Checked 17 October 2026 against the author's correction table in `reading-flow-revision.md`, the current source and a fresh private build.

**How it was checked.**

- **Build and serve.**
  - The build was `npx vite build --outDir dist-ito-review`, with no install and no worktree.
  - Port 5849 was confirmed free on 127.0.0.1 and ::1 first. The build was served with `vite preview --host 127.0.0.1 --strictPort`.
  - Afterwards the leftover preview process (PID 35356) was killed by PID. netstat then showed no listener on 5849, and `dist-ito-review` was deleted.
- **Sweep.** An Edge/Playwright pass over all 61 drawings at 1280, 390 and 768@200%.
- **States exercised** at all three layouts:
  - D57: reverse SDE, Run, then Reset;
  - D58 at n = 4;
  - D42 at μ = σ = 0.

**Material findings: all closed.**

- **C1/R2.** In the source, the z set is now {−1.5, −0.75, 0, 1, 1.5} with z = 1 thick (`ItoProbabilityDrawings.jsx:266`). Rendered, the thick curve lands at 2.5 and the lavender SDE path starts on it.
  - "Reverse SDE" visibly re-weights the drawing: three SDE paths come forward and the flows dim.
  - Run draws its sample mean; the readout gives 1.9746 ± 0.0114, as before.
  - Reset restores the default readout.
- **R1.** `ulaVariance` is now 2s₂/(2 − h/s₂), whose h → 0 limit is 1. Rendered, D56 starts at (0, 1) with no spike. The ULA values and T17 are unchanged.
- **R3.** D58's exact curves are drawn from the fine path and the y-axis is fixed. At n = 4 the amber node dots sit on the Stratonovich curve. Stratonovich now uses long dashes, which separates it from Heun's dash-dot.
- **R4.** At 768@200% the 14 contrast figures stack (checked D04, D08, D21 and D58), so both sides of each contrast are now in view.
  - The remaining internal scroll affects the 47 single-panel drawings, 48 in my measurement including D61. D17, D19 and D28 overflow by a few pixels.
  - **Judged acceptable.** The page itself has 0 overflow. Each scrolling drawing carries a hint and is focusable. Labels keep the reader's chosen size. A single-panel drawing has no hidden counterpart to compare with, and the accepted Entropy and ODE lessons behave the same way.
- **L1.** The integral equation and the isometry statement now precede §2's Deeper heading (`ItoReadingLesson.jsx:78–80`). The route includes §9 from the generator through Langevin sampling and names §10's dependence on the score.
- **L2.** The rendered page text contains no `D\d\d` reference.
- **L3.** The new D61 draws the Brownian path between grid times, the partition, left-value circles, the ΔWᵢ rises and the selected interval's coefficient and right value, linked to the interval state. It renders at desktop and at phone.
- **L4.** Measure Theory is linked at §1 and §11. The anchors resolve: the sweep found no broken anchors. Both terms are glossed.

**Minor findings.**

- **Closed:** C2–C5, L5–L11, L13 and R5–R10.
  - T08 and T10 have new numbers. I recomputed them: T08 gives 0.94 and 2.665, with exact stability since 2.25 < 4; T10 gives 1.25p + (1.5x − 2)p′ + 0.125x²p″.
- **C6 not changed: accepted.** The prose claims no independence between the rows, every row's within-SE statement is true, and reseeding would rewrite a verified output for no teaching gain.
- **L12 not changed: accepted.** Keys are needed at phone and at 768@200%. In-drawing labels at desktop only would be an optional improvement.

**New issues found in this pass (minor, non-blocking).**

- **N1. D42 with μ = σ = 0 now logs console errors.** The R5 fix added end ticks taken from the y-domain. With every error exactly 0, that domain is computed from an empty list, so it is non-finite.
  - The result: "Error: <line> attribute y1/y2 … NaN" and "<text> … NaN" at all three layouts, plus a stray "−∞" tick at the top left (`ItoNumericDrawings.jsx:181, 189`).
  - The readout and the zero strip are correct.
  - Fix: when the list of positive values is empty, use a fixed domain such as [−3, 0], or omit `yt`. Re-verify with a console check only.
- **N2. D61 at 390 px:** the "ΔW₃ = 0.75" label crosses the path line. It is legible.
- **N3. The author's correction section says "The reviewer confirms closure"** before this review ran. It is true now, but such a statement should cite this section.

**Verdict.** **Accepted**: all eight material findings are closed. N1 should be fixed before integration; it needs only a console check, not a new review.

The sweep found 0 page overflow at all layouts and no NaN, ∞ or "undefined" text in the page. Apart from N1, there were no console errors.
