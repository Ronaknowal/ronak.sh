# Hypothesis Testing & Confidence Intervals — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: production build at http://localhost:4795/learn/topic/hypothesis-testing-confidence-intervals. I captured all 25 static figures (`<figure>`) and all 12 labs (`section.hf-lab`) at 1280×900 and 390×844, and the figures at 768×1024 with `html{font-size:200%}`. I swept every range control to both ends and every select option on desktop. Captures are in scratch `conformance/batch05/hypothesis-testing-confidence-intervals/` (`capture.json`, `labs.json`, `desk-F*.png`, `phone-F*.png`, `tab200-F*.png`, `desk-L*.png`), with contact sheets `ht-desk-*.png`, `ht-labs-*.png`, `ht-phone-*.png` and `ht-tab-*.png`. I recomputed the numbers with `python -B ht_check.py`.

## Material findings

1. [E] On a phone, every drawing is cut off inside a horizontal scroller. Each SVG keeps a 440–830 px minimum width inside a 350 px column (`div.hf-svg-scroll`), so all 25 figures and all 12 labs scroll sideways at 390 px. At 768 px with 200% text they scroll as well (440/411). Page overflow is 0, so earlier gates passed. What a reader sees at 390 px (`ht-phone-01.png`):
   - F01: workload B's old point and the "4" saving label are cut off.
   - F02: the "… ms contrast" labels and the "Sample boundary" label are cut off.
   - F03: X3 is cut off.
   - F05: B's +2 residual and D's square are cut off.
   - F06: columns D–E of the basis grid are cut off.
   - F07: ξ₄ is cut off.

   At 768 px/200%, SVG labels render at about a third of the prose size (`ht-tab-03.png`; the F13–F15 axis text is barely legible). Fix:
   - Recompose each drawing for narrow widths (stack the measurement and contrast panels, wrap the A–E rows, shorten the right-hand labels) instead of using a min-width scroller.
   - Size the labels so they stay legible at 200% text.
2. [E] Desktop clipping. F16 (`CountWeightedCoverageFigure`) and the matching lab L08 (`ProportionCoverageLab`) cut off their fourth "Count mass" panel at 1280 px: the header reads "Count m" and the bars are partly hidden (830/760 scroller, `ht-desk-04.png`). The binomial mass per count is the point of the figure ("coverage adds event weights"), and the mass panel is the clipped part. Fix: put the mass bars on the left, beside the count labels, or narrow the three interval panels so that all four fit within 760 px.
3. [D] Practice answers can be reached in labs and figures on the page.
   - **Exercise 5** (topic `.jsx:254`) asks for all three 95% intervals at 10/10, and for a disproof of 95% Wald coverage at n=10, p=.2 from the 0-success event. F15 (`.jsx:158`) prints the exact 10/10 lower endpoint 0.691503. F16 (`.jsx:165`) prints n=10, p=.2, "0 (selected) 0.1073742, Wald covers? No" and Wald coverage .886256. ProportionIntervalLab can be set to k=10, n=10.
   - **Exercise 1** (`.jsx:250`, shift every saving by +2 ms) can be answered from NullTailLab: its Mean shift slider runs −2..3 in steps of .25 and gives the matching interval [1.677059, 6.322941] at shift 2.
   - **Exercise 2** (`.jsx:251`, n=100, SD 10) can be answered from MeanPredictionLab: its sample-size slider reaches 100 and reads out both half-widths (1.959964 and 19.697394).
   - **Exercise 7** (`.jsx:256`, five metrics) can be answered from MultipleChancesLab: its slider set to 5 reads 0.226219.

   Fix:
   - Change the Exercise 5 fixture (for example 9/9 and n=12, p=.15), or remove the 10/10 row from the F15 table.
   - Use shift 1.5 ms in Exercise 1, n=64 in Exercise 2, and six metrics in Exercise 7. Alternatively, cap the lab ranges so they cannot reproduce those inputs.
4. [C] Lab controls are not under the visual they change, and some labs offer more controls than their question needs.
   - In ConfidenceCoverageLab (L01), EstimatedCoverageLab (L03) and ProportionCoverageLab (L08), a scrolling table of 40 or 8 rows sits between the drawing and its controls. The controls are 515–539 px below the interval drawing at desktop and phone (`labs.json`, `ctrlMinusLastSvgBottom`). Moving the n slider therefore changes a picture the reader has scrolled away from.
   - NullTailLab (L04) and PlannedPowerLab (L06) have five controls each, plus "advanced" fieldsets (mean shift, spread multiplier, matched confidence; σ, δ, α, alternative). Shift/spread re-teach F10/F11, which have their own lab.

   Fix:
   - Move each `hf-controls` row directly under the SVG and put the tables after the readout, or into the text equivalent.
   - Reduce NullTailLab to alternative + null reference.
   - Reduce PlannedPowerLab to n + δ, keeping σ and α fixed and stated.
5. [B] Author and implementation language reaches the learner in instructions written around the controls. Examples:
   - `.jsx:104`: "The static effect-axis drawing includes both interval endpoints, even though the deliberately bounded live reference slider ends at 2 ms."
   - `.jsx:137`: "Use n = 25,σ = 4 ms,δ = 2 ms,α = .05 … advanced controls set σ = 2–10 ms…"
   - F13 caption: "All 31 points are actual SciPy planning values … The static range extends beyond the live n≤200 control."
   - The paragraph before NullTailLab listing "shift −2..3 ms and spread .25..2".
   - F09 caption: "six-decimal endpoint labels are rounded, not a new exact input".

   These paragraphs describe the widget and its provenance, not the statistics, and they defend the implementation (failure mode 12). Fix: replace each with one sentence stating the lab's question and what to try. Move range and provenance notes to the authoring record.

## Diagram and illustration gaps

1. **Material: the canonical "many samples → many means → sampling distribution" picture** (Seeing Theory, every intro text). Currently:
   - F02 draws a population ellipse of anonymous dots, an arrow to a dashed "Sample boundary", and two samples (A–E, F–J). No line connects any population dot to a sampled workload, and μ is never marked on the axis where the sample means land.
   - F03 then shows analytic densities only.

   The reader never sees the sampling distribution being built from repeats. Proposed drawing, placed in §2 before F03:
   - **Left:** a population of about 30 small paired glyphs (old/new dumbbells). Five are outlined in amber with lines to a "sample 1" row; a second set of five in cyan dashed go to "sample 2".
   - **Right:** a shared "mean saving (ms)" axis with μ as a fixed pale vertical line. Each sample drops its mean as a dot onto a growing dot-stack: the two traced samples are labelled, and about 40 more grey dots are labelled "further repeats".
   - **Overlay:** the SE = σ/√n density, matching F03.

   This makes "the parameter is fixed and the estimate varies" visible before coverage.
2. **Minor: the four decision outcomes.** The heading "Errors concern the sampling procedure…" (§6) is introduced in prose. Draw a 2×2 grid, with rows for the truth (null true / alternative δ true) and columns for the decision (reject / do not reject). Show the cells α, 1−α, power and β, each linked by a small arrow to the matching shaded area in F12.

## Minor findings

1. [C] Every figure and lab opens with a bold in-figure title ("Each workload keeps its two measurements" and so on). Most also repeat their marks in a table: F01, F03, F06, F08, F09, F13, F15, F16, F17 and F20–F24. The skill says to replace the title with a lead sentence and keep tables for the text equivalent. In F01 and F02, the filled-old/open-new meaning appears only in the caption; label one pair "old" and "new" on the drawing.
2. [C] Several labs repeat the static figure placed just before them, in the same default state: F16 and L08 (n=10, p=.2, count 0), F18 and L09, F20 and L10, and F23 and L12's first panel. Keep one: either the static figure with a lab that starts from a different state, or the lab alone.
3. [C] F03's three sampling densities (n=5, 25, 100) are identified only by a table ("5 / neutral, 25 / dashed cyan, 100 / amber"). Label each curve at its peak with "n=…".
4. [C] F07: the Student t₄ and Normal curves differ only slightly in the tails at the drawn scale, although the title claims the denominator "changes the reference tails". Add a tail inset (|t|>2) or a log-density panel.
5. [E] Spaces are missing in learner text:
   - "separate0 ms" (F25 caption, `HypothesisTestingFigures.jsx:411`)
   - "The95% interval compares0 and the illustrative1 hour" (F24, line 403)
   - "its complement is.641514" (F18, line 294)
   - "weights:128+96+66=290" (F20, line 350)
   - "The90% interval … The95% interval" (L05 caption, `HypothesisTestingFlowLabs.jsx:116`)
   - "estimated n = 25,95%,batch 0" and "n = 25,σ = 4 ms,δ = 2 ms" (`.jsx:137`)
6. [E] Lab sweep: OptionalLookLab at "Maximum fair-coin looks"=1 draws the axis title "Look n; right labels = heads" outside its SVG (`desk-L10-r0-min.png`).
7. [C] The F12 power area and the F09 non-rejection band use a dark amber-brown fill that reads close to olive on the charcoal background. Use the declared amber at reduced opacity.

## Verified clean

- **Correctness (recomputed):**
  - d̄=2, SE=√.7=0.836660, t=2.390457, p=.075130; 95% CI [−0.322941, 4.322941]; one-sided lower bound 0.216369. The Helmert projections in F06 sum to 14.
  - Wilson 0/10 upper bound .277533 and Clopper–Pearson .308497. Coverage at n=10, p=.2: Wald .886256, Wilson .967207, exact .993631.
  - Power .803765 with cutoff 1.315883. The n=395/396 boundary .799398/.800278. Family risk 1−.95²⁰=.641514. Cluster variance 4.008, SE 2.001999.
  - Sleep pairs: mean 1.58, SE .388959, t 4.062128, p .002833; Welch p .079394.
  - Exercise answers: shifted CI [1.677, 6.323]; TOST at ±.3 gives p .00438/.03757 (equivalent), and at ±.2 gives .149 (not equivalent).
- **Necessary conditions are present:** independent Normal differences for exact t, Gaussian independence of Z and U (not just residual counting), TOST at the same α with a 90% interval, a conservative discrete p-value, known-σ planning versus noncentral t, Holm without independence, and the symmetry null required for sign flips.
- **Coverage:** all eight blueprint outcomes are taught with scratch and SciPy routes. The misconceptions are each addressed in place (p≠P(H₀), non-rejection≠equivalence, prediction versus confidence, pseudoreplication, optional stopping).
- **Labs:** no prediction gates. Each lab shows a live result at load, and no NaN or Infinity appears at any swept extreme. Page overflow is 0 at all three layouts, and there are no console errors. TeX-scan hits are KaTeX annotations only.
- **Reading order:** figures precede their walkthrough. For example, F01 at `.jsx:28` is followed by "Read workload A across its connecting line", and F09 is followed by the inversion algebra. The opening uses the shared LessonIntro with the section index.

## Corrections

Author: topic fixer, 2026-10-19 (improve mode, scoped to the findings above). Files changed: `src/learn/data/topics/hypothesis-testing-confidence-intervals.jsx`, `src/learn/components/lesson-labs/HypothesisTestingDrawings.jsx`, `HypothesisTestingFigures.jsx`, `HypothesisTestingFlowLabs.jsx` and `hypothesis-testing-flow.css`. Models, programmes, data and public downloads are unchanged. Checks are kept in the local topic folder `docs/teaching/math-foundations-reading-flow/hypothesis-testing-confidence-intervals/`:
- `check-conformance-corrections.py`, with output `check-conformance-corrections.out.txt` (91 passed, 0 failed). It recomputes every changed number with SciPy/NumPy. It scans each practice answer and setup phrase against the body, the figure and lab source, the data, the programmes with their expected output and the public downloads, and it checks lab reach against each lab's control ranges.
- `conformance-corrections/browser-check.cjs`, with output `browser-report.txt`. It ran on a production build served on port 5877 at 1280 px, 390 px and 768 px with 200% root text, covering all 25 figures and 12 labs. It sweeps every range to both ends and middle values and every select option combined with the range ends. Result: 0 failures, document overflow 0, no console errors and no raw `_ ^ { }` in the rendered text.

| Finding | Resolution | Check |
| --- | --- | --- |
| Material 1: drawings scroll sideways at 390 px and 768/200% | Removed the min-width scroller (`Drawing` is now a plain responsive SVG). Every drawing was recomposed into a viewBox ≤ 440 wide: F05 squares 520→440, F06 basis grid 610→440, F16/L08 count coverage 830→440 with the mass bars beside the count labels, F17 570→440, F22 490→440, and the S/F row spacing adapts to n. Long SVG labels were shortened and their detail moved into captions. A container query raises label size from 15 to 18 user units when the lesson column is under 34rem. Rendered labels: 18.8 px at desktop, 14.3 px at phone, 16.8 px at 768/200%. | browser report: no "wider than its column", no text or marks outside, no overlaps at any layout or sweep state |
| Material 2: F16/L08 mass panel clipped at desktop | The mass column now sits left, beside k, on an absolute 0–1 scale; the three interval panels follow. Everything fits in 440 units. | `desk-figure-count-weighted-coverage.png`, `desk-lab-proportion-coverage*.png` looked at |
| Material 3: practice answers reachable | P1: profiling fix +1.5 ms, interval [1.177059, 5.822941]; NullTailLab no longer has a shift control. P2: 64 phones, 12.0 h, known SD 1.6 h (lab fixes 100/10). P5: 25/25 smoke tests plus a flaky test with n = 25, p = .1, Wald coverage .918734 (both labs stop at n ≤ 20). P7: four metrics at α = .10, giving .3439 (the lab fixes α = .05). P9 (found by the scan): the sleep lab's minutes switch reproduced the answer. The switch was removed and the task now tests a 30-minute criterion (t = 2.776644, p = .010759). The old answers .691503/.886256 are only body values now. | check script: recomputation, absence of answers and setup phrases, lab-reach items |
| Material 4: controls far from drawings; extra controls | Every lab's controls now sit directly under its drawing (22 px at desktop/phone, 45 px at 200%), with tables moved after the readout into collapsed "Exact values" text equivalents. NullTailLab has only alternative and μ₀ (α = .05 stated). PlannedPowerLab has only n and δ (σ = 4, one-sided α = .05 stated). ProportionCoverageLab lost its realized-count control. | browser report "controls N px below" lines |
| Material 5: author and implementation language | The listed paragraphs and the F09/F13 captions were rewritten as a question plus what to try. Range lists, the "static vs live" remarks and the provenance notes are gone. Also removed: the Sources "links were checked…" sentence, "Estimated spread returns only after…" and "table remains available in a scroll region". | rendered text reread |
| Gap 1 (material): sampling-distribution picture | New `EstimandSamplingFigure`, placed in §2 before F03 and removed from §1. It draws an illustrative population of 30 old/new dumbbells (μ = 1.5 ms, σ = 2 ms). Sample 1 (A–E, amber, solid leaders) and sample 2 (F–J, cyan, dashed) feed rows that drop their means 2 and 1 as dots on a shared axis with a fixed μ line. Forty grey seeded repeats (NumPy `default_rng(20261019)`) are added, with the exact SE = 2/√5 density scaled to dots per 0.25 ms bin. There is a walkthrough paragraph. | check script regenerates the 40 means; `*-figure-estimand-sampling.png` looked at at all layouts |
| Gap 2 (minor): four outcomes | New `DecisionOutcomesFigure` replaces the §6 table: a 2×2 grid of truth by decision. Each cell shades its area of the null (cyan) or alternative (amber) density against one cutoff and is labelled 1−α / α / β / power. F12 and L06 now label the same four areas. | `*-figure-decision-outcomes.png`, `*-figure-power-regions.png` |
| Minor 1: in-figure titles; repeated tables; old/new only in caption | `Block` no longer renders an h3 (the title remains the aria-label), and every figure has a lead sentence. All tables became collapsed "Exact values" text equivalents. F01 labels "old"/"new" on pair A, and the sleep pairs label "drug 1"/"drug 2". | screenshots |
| Minor 2: labs duplicating figures | The static F18 was removed and the family lab stands in its place. L08 opens at p = .04 (F16 is p = .2), L10 at 8 looks (F20 is 12) and L12 at person 5. F23 now shows only the unlinked groups and refers back to the lab's matched drawing. | — |
| Minor 3: F03 curves | Each curve is labelled n = 5 / 25 / 100 at its peak, in its own colour. | screenshot |
| Minor 4: F07 tails | Added a tail-zoom panel (t from 2 to 6, density 0–.07) in which t₄ visibly exceeds the Normal. Curves are labelled. | screenshot |
| Minor 5: missing spaces | All the listed spaces were fixed, plus "rate</strong>1−", "itsα", "plotted75" and "zero,hours". Prose subscripts were made real: t<sub>.95,4</sub>, t<sub>obs</sub>, z<sub>.95</sub>, z<sub>1−α/2</sub>, H<sub>0L</sub>, P<sub>p</sub>, p<sub>U</sub>, σ<sub>e</sub>, n<sub>A</sub>, v<sub>A</sub> and the Γ integral; Y<sub>new</sub> is a tspan in the SVG. | browser text scans: 0 raw hits; letter-digit scan shows only `ttest_rel(drug2,drug1)` code |
| Minor 6: OptionalLookLab axis title outside at 1 look | The axis label is now placed at a fixed centre, and the strips are spaced further apart (that overlap was found at 18 px labels). | sweep of looks 1–12 clean |
| Minor 7: olive-looking fills | Probability areas now use `Shade`: amber or cyan 45° hatching in full colour over a light tint, with a full-colour outline. F09's band is an outlined light-amber rectangle. | `*-figure-power-regions.png`, `*-figure-decision-outcomes.png` |

Left open (shared, outside this topic's files): at 768 px with 200% text the shared 280 px sidebar leaves a ~411 px column, so SVG labels render at about 16.8 px against 32 px body text. Fixing that needs the shared `learning-base.css` change already noted for other topics.

## Closure

Reviewer: independent (same reviewer), 2026-10-20. Read-only check of the working-tree source (the five files listed under Corrections) against the fresh production build at http://localhost:4795. I captured all 25 figures at 1280, 390 and 768 px with 200% text, and all 12 labs at 1280 and 390 px. I swept every range to both ends and stepped through every select option. Evidence is in scratch `conformance/batch05/closure/` (`capture.json`, `labs.json`, `c-desk-*.png`, `c-phone-*.png`, `c-tab-*.png`, `c-labs-01.png`).

**Verdict: accepted.** All five material findings and both diagram gaps are closed. All seven minors are closed. One item stays open: small SVG labels at 768/200%, which is the known shared sidebar issue.

- **M1 (drawings scroll):** closed. No `hf-svg-scroll` remains. No drawing is wider than its column at any layout, and page overflow is 0. At 390 px, F01's workload B, F05/F06's columns D–E and F07's ξ₄ are all visible (`c-phone-01.png`). The only remaining inner scrollers are tables inside the collapsed "Exact values" disclosures.
- **M2 (F16/L08 clipped):** closed. The mass bars now sit beside k inside 440 units, at desktop and phone.
- **M3 (practice reach):** closed. Recomputed with `python -B`:
  - P1: [1.177059, 5.822941], width 4.645881.
  - P2: [11.608, 12.392], prediction half-width 3.160347.
  - P5: Wilson .866808, exact .862815, .9²⁵ = .071790, Wald coverage .918734.
  - P7: .3439.
  - P9: t = 2.776644, p = .010759; 60 min gives .085056; SSE 13.616.

  None of these answers or setup phrases ("25/25", "smoke", "flaky", "1.6 hours", "30 minutes", "four independent") appears in the rendered body before §10. They are also out of lab reach:
  - NullTailLab has no shift control, and its μ₀ only runs to 2.
  - The prediction lab is fixed at SD 10.
  - The binomial labs have n ≤ 20.
  - The family lab is fixed at α = .05.
  - The sleep lab has no units switch.

  The library programme's printed minute mean and SE (94.8, 23.3375) are an intermediate the task asks the learner to reproduce, not its answer.
- **M4 (controls far from drawings, extra controls):** closed. Every lab's controls are 51–101 px below its last drawing (label included). NullTailLab and PlannedPowerLab have two controls each. No sweep state draws outside its SVG, overlaps labels or prints NaN.
- **M5 (author language):** closed. The cited sentences are gone from the rendered text.
- **G1 (sampling-distribution picture):** closed. F02 draws the population dumbbells, two traced samples feeding their means (2 and 1), a fixed μ = 1.5 line, 40 grey repeats and the SE curve. It sits in §2 before F03.
- **G2 (2×2 decisions):** closed. F12 is a truth × decision grid with hatched 1−α / α / β / power areas, which F13 reuses.
- **Minors 1–7:** closed:
  - Titles are gone and each figure has a lead sentence.
  - Duplicates are removed or started in different states.
  - F03 curves carry their n labels.
  - F07 has a tail-zoom panel.
  - No missing spaces or raw `_ ^` remain in the rendered text.
  - The looks-1 axis title stays inside its SVG.
  - Fills are hatched in the declared hues.
- **Regressions:** none found. Recomputed body values are unchanged (CI [−0.322941, 4.322941], power .803765, coverage .886256/.967207/.993631 at p = .2). No console errors.
