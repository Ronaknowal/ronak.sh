# Bayesian Inference & Conjugate Priors — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: production build at http://localhost:4795/learn/topic/bayesian-inference-conjugate-priors. I captured all 55 `<figure>` elements (41 static figures and 14 labs) at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. I measured the labs separately and swept every range and select. Captures are in scratch `conformance/batch05/bayesian-inference-conjugate-priors/` (`capture.json`, `labs.json`, `desk-F*.png`, `phone-F*.png`, `tab200-F*.png`, `desk-L*.png`), with contact sheets `bi-desk-01…10.png`. I recomputed the numbers with `python -B bi_check.py`.

## Material findings

1. [C] Almost every lab re-renders, in full, the static figures placed just before it, and then puts its controls after that copy. The reader therefore sees the same drawing twice, and sometimes three times, in succession.

   | Static figures | Repeated in lab | Lab height | Controls below first drawing |
   | --- | --- | --- | --- |
   | F04 (BetaPowerFigure) + F06 (ThresholdRegionFigure) | F07 BetaUpdateLab, `.jsx:101`; F08 BetaRegionLab (`.jsx:104`) shows the same Beta(10,4) a third time | 1,981 px | about 1,400 px |
   | F14 + F16 | F17 FreshEvidenceLab | — | — |
   | F20 + F21 + F22 | F24 ExposureLab | — | — |
   | F25 + F26 | F28 CategoryLab | — | — |
   | F29 + F30 + F31 | F32 KnownNormalLab | — | — |
   | F33 + F34 + F36 | F37 UnknownNormalLab | 3,126 px | — |
   | F39 + F40 + F41 | F42 SleepInferenceLab | 4,013 px | — |
   | F44 | F46 PredictiveRunsLab | 4,945 px | — |
   | F47 + F48 | F49 ModelEvidenceLab | — | — |
   | F50 | F51 PosteriorLossLab | — | — |
   | F53 | F54 ReporterGridLab | — | — |

   Measured from `labs.json`, the controls sit 186–775 px below the lab's last drawing at desktop and up to 1,228 px below it at phone width. A lab cannot answer a question about a drawing that is several screens above its controls. Fix:
   - Keep the static figure only where the lab's starting state is not already shown, or drop the static copy and let the lab be the figure.
   - Inside each lab, show only the drawing that its controls change, for example BetaUpdateLab = token row + exponent bars + posterior. Put the controls directly under that drawing.
   - Move tables and secondary drawings out of the lab.
2. [E] Small-multiple plots have unreadable axis text. The two-up and four-up panels draw tick labels about 8 px high at desktop, and at 768 px with 200% text they are about a quarter of the prose size (`tab200-F03.png`). Affected figures: F03 (prior × likelihood → posterior, the lesson's core picture), F05, F19, F23, F33 (conditional slices), F35, F47, F49 and F53. The axis meaning is carried only by the caption lines under each panel ("Horizontal: θ … Vertical: …"). Fix:
   - Stack the panels in one column at narrow widths.
   - Give the shared θ axis readable ticks.
   - Label each curve on the drawing ("prior Beta(2,2)", "likelihood θ⁸(1−θ)²", "product", "posterior Beta(10,4)").
3. [D] Practice answers are on the page.
   - **Exercise 6** (`.jsx`, "Diagnose a falsely reassuring model check") asks the learner to "reproduce the conditional probability of at most two runs". F45 prints the full 45-word conditional set with "Selected R≤2: 2/45", and the surrounding §8 text gives the diagnosis (an ordering-conditioned reference set ignores the totals).
   - **Exercise 1** (Beta(3,2) prior, then 2S/4F, then 3S/1F) can be reached in BetaUpdateLab. Uniform prior with 4 successes/5 failures gives Beta(5,6), and 7/6 gives Beta(8,7). The lab reads out the mean, the mode and the next-success probability (8/15, 7/13).

   Fix:
   - Change Exercise 6 to a different observed word (for example 7S/3F clustered, asking for P(R≤2 | 7 successes)), or ask for R≥5 under the posterior-predictive reference instead.
   - Change Exercise 1 to a prior with non-integer shapes (for example Beta(2.5,1.5)), which cannot be reproduced from the uniform preset plus integer counts.

## Diagram and illustration gaps

1. **Material: credible probability versus repeated-sampling coverage** (blueprint outcome 2). This is explained only in prose at `.jsx:107` ("A 95% confidence interval instead describes repeated-sampling coverage…"). Proposed drawing, two panels sharing a θ axis, placed directly after F06/F08:
   - **Left:** the Beta(10,4) posterior with its 95% equal-tailed region shaded and labelled "P(θ ∈ [.462, .909] | D) = .95". The data D are fixed and θ is uncertain.
   - **Right:** θ held at a fixed hypothetical value (for example .75, a vertical pale line), with 20 replicated 10-visitor datasets drawn as interval rows. Covering rows are amber and missing rows are cyan dashed, labelled "procedure covers in about 95% of repeats", in the same style as the Hypothesis Testing coverage figure.

   This makes "what is random" visibly different in the two panels.
2. **Minor: one conjugate-update map for the whole lesson.** The five conjugate pairs (Beta–Binomial, Gamma–Poisson, Dirichlet–Categorical, Normal–Normal, Normal–Inverse-Gamma) each get their own figures, but the composition is never shown together. Proposed drawing, placed in the §10 recap: a five-row diagram. Each row shows the likelihood kernel → prior kernel → posterior kernel as the same exponent-bar strip used in F04/F21 (prior part neutral, data part amber), with the update rule beside it (a+s, b+f; α+k, β+t; …).

## Minor findings

1. [C] Every figure has a bold in-figure title ("Beta(10,4) posterior and cyan prior", "Prior and data quadratics; their sum" and so on), and many carry a readout grid or table that repeats the drawing (F02, F11, F19, F26, F28, F34, F44, F53, F55). F44/F46 embed a 1,024-row scroll table, and F55 has two long tables.
2. [C] Colour vocabulary: violet/lavender is used for a third Beta shape (F09), category C (F25–F28), the posterior dot (F15), future-reading predictive mass (F31/F32/F36) and the utility line (F50). The module vocabulary reserves violet for the Information Theory lessons and some named topics, not Bayesian Inference. Either add a Bayesian entry to `visual-vocabulary.md`, or keep violet for a single identity (category C) and use pale neutral for predictive and utility.
3. [C] F34's three squares (prior β₀, SSE/2, between/2) are filled in near-black teal, brown and purple, and are barely visible against the background. Use the declared hues at an opacity that reads.
4. [C] F10 (SharedFutureFigure) is drawn at about 10 px node text inside a 430 px-wide scene. This is the key "shared parent creates dependence" picture, so enlarge it to reading width.
5. [E] Float noise is shown as a value: the covariance row sums print "8.674e-19" in F26 and F28. Show them as 0, or round to 6 decimals.
6. [E] F53/F54 clip the "Unnormalized" column of the grid-cell table at desktop (707/355 scroller).
7. [C] F06's lower annotation is a tangle of three dashed leader lines (threshold .70, mean 5/7, mode 3/4) whose ends nearly coincide. Mark the three positions directly on the density's θ axis instead.

## Verified clean

- **Correctness (recomputed):**
  - Z = 6·B(10,4) = 3/1430. Beta(10,4): 95% interval [0.461868, 0.909080], P(θ>.7) = .579394, density at .7 = 3.116106, variance .013605.
  - Shared-rate joint 11/21 against 25/49, covariance 2/147. Beta-binomial variance 3.265306 against 2.040816.
  - Fresh update Beta(13,6) with mean .684211 and P(θ>.7) .46562. Beta(100,1)/(100,2) variances 9.611e-5 and 1.866e-4.
  - Gamma(11, 3.5 h): mean 3.142857/h, predictive variance 4.040816, P(K=0) = .063010. Dirichlet (7,4,2)/13.
  - Normal precision 1+1, mean 2, variance .5; future variance 4.5.
  - Evidence: uniform .0020202, Beta(2,2) .0020979, Beta(20,20) .0012607; Bayes factors 2.0687, 2.1483, 1.2910; P(M1|D) = .674128.
  - Posterior-predictive P(R≤2) = .131628. Launch loss 7.991507 against wait loss .579394; linear utility 1.428571.
- **Necessary conditions are present:** proper priors for evidence, the support constraint for unseen versus undeclared categories, exposure units, the known versus unknown noise variance split, and κ₀ scaling under the NIG prior.
- **Coverage:** all eight blueprint outcomes are taught. Nonconjugate grid and misclassification routes are present, with scratch and SciPy programs.
- **Foundational picture:** the visitor model F01 (θ → ten outcomes → future visitor) and F03 (prior × likelihood ÷ Z) draw the object and one traced update before the labs.
- **Labs:** no prediction gates. All 14 labs show a live result at load, and no swept extreme drew outside its SVG or printed NaN. Page overflow is 0 at all layouts. Phone scene scrollers overflow by only 5 px (340/335).

## Corrections

Author: 2026-10-20. Lesson files changed: the topic entry, `BayesianInferenceDrawings.jsx`, `BayesianInferenceFigures.jsx`, `BayesianInferenceContinuousFigures.jsx`, `BayesianInferencePredictiveFigures.jsx`, `BayesianInferenceFlowLabs.jsx` and `bayesian-inference-reading-flow.css`. No shared reader component, ledger, registry or vocabulary was edited. Checks (local, topic folder): `conformance-numbers.py` (recomputes every new or changed number; output `conformance-numbers.json`) and `check-conformance-corrections.cjs` (browser geometry at 1280 px, 390 px and 768 px with 200% text, full control sweeps, rendered-notation scan and practice-leak scan; result `conformance-corrections-browser-report.json`). The final run against a fresh production build reported: page overflow 0 at all three layouts, no text or marks outside any SVG, no label overlaps, no sweep issues across 69 swept states, no raw notation, no leaks. I looked at the screenshots of the changed figures and labs at all three layouts and at the extreme sweep states.

| Finding | Resolution | Check |
| --- | --- | --- |
| M1 labs repeat static figures; controls far below | Every lab now draws only what its controls change, with controls directly beneath (control top is 16 px below the last drawing in all 14 labs) and a one-line live readout. Tables and secondary drawings were removed from labs. The static F06 copy was removed and BetaRegionLab now stands in its place; BatchVarianceFigure no longer repeats the count bars; the loss lab dropped the utility selector its question does not need. | `gaps` in report; screenshots |
| M2 unreadable small-multiple axis text | Axis names are drawn on each plot; curves carry on-drawing labels or colour-matched legend lines (F03 "prior Beta(2,2) = 6θ(1−θ)", "likelihood θ⁸(1−θ)²", "product 6θ⁹(1−θ)³", "posterior Beta(10,4)"). Panels stack at narrow widths; SVG labels grow to 16 px in narrow columns and 18 px when the text is enlarged relative to the column; scenes have no fixed minimum width. Minimum SVG-label/prose ratio rose from about 0.23 to 0.54 at 768 px with 200% text (0.86 desktop, 0.91 phone). | `minLabelRatio` in report |
| M3 practice leaks | Exercise 1 is now a germination trial with a Beta(2.5,1.5) prior (non-integer shapes cannot be reached in any lab). Exercise 6 is now a seven-pass/three-fail inspection log (1/60; the lab's same-count reference fixes eight successes). Exercise 10 also leaked: the body printed its minute values and the reversed-contrast lab reached its probability. It now uses κ₀ = 2, which no lab offers, and the minute numbers were removed from the body. | leak scan (body, readouts, both example files) |
| Material gap: credible vs coverage | New `CredibleCoverageFigure`, placed after the confidence-interval sentence: the left panel is the Beta(10,4) posterior with P(θ ∈ [.462, .909] given D) = .95; the right panel holds θ at .75 and draws all eleven possible ten-visitor datasets as interval rows, amber where they cover and cyan dashed where they miss, with their probabilities. I drew every possible dataset rather than 20 simulated ones, so the figure shows exact coverage (.921873) and invents no samples. | `conformance-numbers.py` |
| Minor gap: conjugate map | New `ConjugateMapFigure` in the §9 recap: five rows with prior part neutral and data part amber, plus each update rule. The prose now says "five". | screenshot |
| m1 in-figure titles and repeated tables | Plot titles are hidden visually (they remain as accessible labels) except panel labels inside comparisons. Removed tables: F02 slice, F19 atoms, F34 deviations, the F40 squared deviations, F44 and F46 (1,024 rows), the F55 27-row and 11-row tables, and the F35 legend table. Values moved onto the drawings. | screenshots |
| m2 violet | Violet now means only category C. Predictive, utility, the third Beta shape, the posterior dot (now amber) and the grid reference use pale neutral or labelled amber/cyan. | CSS |
| m3 F34 squares | The squares are filled at opacity .6 with outlines. | screenshot |
| m4 F10 small | Redrawn as one scene at reading width with subscripted nodes. | screenshot |
| m5 float noise | Covariance entries below 1e-12 print as 0. | readout |
| m6 F53 clipped column | The table moved out of the two-column comparison to full width. | screenshot |
| m7 F06 leader tangle | Mean 5/7 and mode 3/4 are now short ticks on the θ axis with labels beside them. | screenshot |
| Notation, spacing and process language | Subscripts: κ₀, M₀/M₁, Y₁/Y₂, θ₁/θ₂, x₁…x₄, n₁/n₂, β₀, D₂, t₈/t₁₄, X<sub>new</sub>. Missing spaces fixed ("or 3,003", "or 14", "Clustered: 2 runs", "at θ"). Author language removed ("original programs remain", "new routes", "original example", "prerequisite owns", "fixture", "browser contract"). | rendered-notation scan |

Left open: at 768 px with 200% text, SVG labels are about 0.54–0.62 of prose size. They are legible (17–20 CSS px), but matching the prose size would mean recomposing every 360-unit drawing, so I did not attempt it. `BayesianInferenceLabs.jsx` and `bayesian-inference-labs.css` are unused legacy files and were not touched.

## Closure

Reviewer: independent (same reviewer), 2026-10-20. This was a read-only check of the working-tree source against the current production build at http://localhost:4795. I captured all 56 figures at 1280 px, 390 px and 768 px with 200% text, and all 14 labs at 1280 px and 390 px. I swept every range to both ends and every select option. Evidence is in scratch `conformance/batch05/closure/` (`bayesian-inference-conjugate-priors/capture.json`, `labs-fig.json`, `b-desk-*.png`, `b-phone-*.png`, `b-tab-*.png`).

**Verdict: accepted.** All three material findings, both diagram gaps and all seven minors are closed. One small M1 residue remains, described below. The small labels at 768 px with 200% text stay open; that is the known shared item.

- **M1 (labs repeating figures, controls far below):** closed in substance. In all 14 labs the controls now start 46–51 px under the last drawing, at both desktop and phone. Lab heights fell from up to 4,945 px to 615–1,179 px. There are no tables inside labs, and no lab draws outside its SVG, overlaps or shows NaN at any swept state.
  - Residual (minor): three static-then-lab pairs still show the same drawing back to back: F48→F49 (the model-indicator tree), F50→F51 (the loss branches and bars) and F41→F42 (the mean/next-person density). Dropping the static copy of each, or starting the lab in a different state, would finish the job.
- **M2 (unreadable small multiples):** closed. Curves are labelled on the drawing (F03: prior, likelihood, product, posterior), and panels stack at 390 px and at 768 px with 200% text. Page overflow is 0, and no SVG scrolls internally at any layout.
- **M3 (practice leaks):** closed. I recomputed the changed answers with `python -B`:
  - Exercise 1: Beta(5.5,6.5), then Beta(9.5,8.5); mean 19/36 = .527778; mode 17/32.
  - Exercise 6: 2/C(10,7) = 1/60.
  - Exercise 10: β₀ = 7,200 min², location −79 min, αₙ = 7, βₙ = 39,198, scale 21.601918, P(μ>0) = .001294.

  None of these answers or setup phrases ("germinat", "PPPPPPP", "seven passes", "7,200", "39,198") appears in the rendered body. They are also out of lab reach: the lab priors are integer presets, the runs lab fixes eight successes, and the κ₀ options are .25, 1 and 4, with no 2. The body's minute values in F41 use κ₀ = 1 and the original sign, so they are a worked example of the method rather than the answer.
- **Gap 1 (credible versus coverage):** closed. F08 shows the left posterior band at .95 and the right panel with all 11 datasets at θ = .75. Recomputed equal-tailed coverage is .921873.
- **Gap 2 (conjugate map):** closed. F56 has five rows with the prior part neutral and the data part amber.
- **Minors 1–7:** closed:
  - Titles and tables are removed.
  - Violet appears only for category C.
  - The F34 squares are legible.
  - F10 is drawn at reading width.
  - Covariances print as 0.
  - The F53 table is full width.
  - F06 has mean and mode ticks on the axis.
- **Regressions:** none found. The unchanged values recompute: Z = 3/1430, P(θ>.7) = .579394, Bayes factors 2.068687, 2.148252 and 1.290974, and P(R≤2) = .131628. There are no console errors.

### Corrections, round 2 (reviewer residue of M1)

Three static figures still sat just above a lab that drew the same thing. Each static figure was removed and the lab now takes its place in the reading flow: SleepPredictionFigure before SleepInferenceLab, ModelIndicatorFigure before ModelEvidenceLab, and LossBranchesFigure before PosteriorLossLab. Each lab's lead paragraph moved up with it. The interpretation the removed captions carried is now in the lab captions: the shared centre with different widths and unit invariance for sleep, the point atom versus continuous density for model evidence, and the branch-weight reading of expected loss. The loss lead now introduces the linear utility after the drawing. No anchor or link referenced the removed figure IDs. `check-conformance-corrections.cjs` was re-run on a fresh build and was clean (overflow 0, no geometry, sweep, notation or leak issues), and I looked at the three labs at desktop and phone. `ledger-row-proposal.json` hashes were refreshed.

**Closure addendum, 2026-10-20 (M1 residue):** confirmed closed.
- **Build checked:** a fresh capture of the build at http://localhost:4795 at 1280 px, 390 px and 768 px with 200% text (scratch `conformance/batch05/closure/r2/`) shows 53 figures, down from 56.
- **Duplicates gone:** the static SleepPredictionFigure, ModelIndicatorFigure and LossBranchesFigure no longer appear in the topic source, and nothing references them.
- **Reading flow:** the sleep, model-evidence and posterior-loss labs (now F41, F47 and F48) each follow their lead sentence. Each opens with the drawing the static copy used to show, and the static captions' content now appears in the lab captions.
- **No regressions:**
  - Page overflow is 0 at all three layouts.
  - All 14 labs keep their controls 46–51 px under the drawing.
  - The sweeps found no out-of-box marks, overlaps or non-finite readouts.
  - The readouts are unchanged: P(M₁|D) = .674128, Bayes factor 2.068687, loss 7.991507/.579394, μ interval [.665653, 2.207075].
