# Causal Inference & Do-Calculus — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (fixes are narrow; the teaching and drawings are of reference quality)

Evidence: rendered page at http://localhost:4795/learn/topic/causal-inference-do-calculus. All 53 `section.flow-lab` drawings (C01–C53) were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` and inspected as contact sheets. An SVG text overlap/out-of-box scan, a rendered-text raw-notation scan, a KaTeX overflow probe and a console-error check were run at all three layouts. Python `-B` recomputed the frontdoor, AIPW, IV and bounds numbers. Scratch is in `conformance/batch07/causal/`.

## Material findings
1. [D] Four practice answers can be read on the page (failure mode 16).
   - **Practice 7 (mediator .2/.6 plus direct .1):** the `C31` sliders are `P(M=1|X=x)` with min 0, max 1 and step .05 (`CausalMediationDrawings.jsx:11`), so .2/.6 can be set. The lab then prints the valid do risks .3/.5. With "Add direct X→Y contribution .1" ticked, it prints the frontdoor result .35/.55 beside the model-known .3/.6. That is the whole worked solution.
   - **Practice 8 (r=.20):** the `C35` slider runs 0–.25 in steps of .025 (`CausalMediationDrawings.jsx:37`), and its readout prints `(.75 − 0.2)/.75 = 0.733333`.
   - **Practice 12 (sizes (60,30,40,70), successes (6,9,12,35)):** the body (`causal-inference-do-calculus.jsx`, the paragraph after the estimation-bridge output) and the C44 caption already state the shares .45/.55 and the result that "all three estimates are .20".
   - **Practice 13 (delete C→D, given D):** the NetworkX paragraph and C13 ("Detached D, given D: True") already answer it, including the explanation that isolated D no longer opens the collider.

   Fix: give practice 7 values the slider cannot reach, such as .15/.65, or move the slider to a coarser grid that excludes them. Change practice 8 to evidence the lab does not show (an untreated success, or r=.05 with that evidence). Give practice 12 a new cell table. Change practice 13 to a graph the lesson does not show, for example add an edge D→Y and ask about {D}.
2. [E] Raw underscore notation reaches learners in the first structural-model figure and in three prose paragraphs (failure mode 18).
   - `C03` (`CausalPopulationDrawings.jsx:19`) has SVG node labels `U_Z`, `U_X`, `U_Y` and HTML lines "Z = 1 when U_Z < .5", "X = 1 when U_X < e_Z" and "Y = 1 when U_Y < m_ZX".
   - `C04` (`:23`) has "U_Z selects activity…" and "Keep U_Z = .30, U_X = .60…".
   - `causal-inference-do-calculus.jsx:271`, `:285` and `:289` print "p_xy=P(X=x,Y=y)", "p_11", "p_01" and "p_11=36/200" as plain text, although the displayed formulas between them typeset p₁₁.
   - At 390 px the `U_Z` labels also overrun their dashed node circles.

   Fix: use Uz/Ux/Uy (or U with subscript glyphs) in the nodes and lines, write m with subscript ZX, and render p₀₁/p₁₁/p_{xy} with `InlineMath`.

## Diagram and illustration gaps
None material. The basic objects are all drawn before they are used:
- the selected population strips (C01) and the potential-outcome slot pair (C02);
- the SCM with background inputs, thresholds and one traced unit (C03–C04);
- conditioning versus surgery as population masses (C05–C07);
- the motifs, the collider's selected cells and the moralization trace (C08–C13);
- standardization and IPW as weighted strips (C14–C17);
- observational equivalence with the diagonal outlined (C18–C21);
- original versus test graphs for each do-calculus rule (C22–C27);
- frontdoor paths with nested mixtures (C28–C31), response-type coupling with abduction rows (C32–C35);
- AIPW and bootstrap constructions, the NHEFS timeline, design rows and resampling paths, IV types, the longitudinal graph, and RDD/DiD (C36–C53).

Minor, optional additions:
1. Section 8: the field's canonical twin-network picture is not drawn. It would show factual and counterfactual copies of X→Y that share one hidden U (response type), with the evidence X=1, Y=1 on the factual side and do(X=0) cutting into the counterfactual copy. The type-row figures (C33/C34) carry the arithmetic. A small twin network placed before C33 would tie "same unit" to the graph language used in sections 2–7.
2. Section 9 "Cross-fitting" is prose only. A three-fold strip would make it concrete: fit nuisances on two folds, score the held-out fold, rotate, then average the scores.

## Minor findings
1. [E] At 1280 px, the two-column endpoint-completion tables (C20) and the IPW table (C15) still scroll horizontally. The Y(1) and "Weighted difference" columns are cut off ("0 — c…") and a "Scroll horizontally" note shows even on desktop. Stack the two endpoint tables, or drop the duplicated "— observed/completed" suffix into a column marker.
2. [C] The sticky "Explore / Paths / Projects" header overlays tall drawings when they scroll into view. This is a site-shell matter and is noted only because it hides the top node of tall graphs (C06, C18, C27) mid-scroll.
3. [B] Practice 6 changes only the Bernoulli parameter of the body witness (.5→.3). It is a near-repeat and could change the graph shape too (for example W = Z OR V).

## Verified clean
- Coverage: all eight blueprint outcomes are taught with traced finite cases, including rule 3's ancestor qualification, failed-sufficient-rule wording, sharp bounds, response-type coupling, the double-robustness decomposition and LATE versus ATE.
- Numbers recompute: frontdoor inner means .2/.7, do .25/.60 and, with direct .1, formula .30/.65 vs truth .25/.70; AIPW both-wrong .19; IV Wald .30 vs ATE .34; bounds [−.2, .8] and the plug-in [−.39, .61].
- Colour vocabulary is consistent: lavender/rose for activity, amber X, cyan Y, dashed hidden U, white rings for observation and crossed edges for surgery. Response-type identity hues are declared, and nothing is green or olive.
- No page-level overflow at 390 or 768 px with 200% text; no console errors; no SVG text overlaps flagged.
- Labs start with live results and have no prediction gates. Every explanation, including the frontdoor derivation, is visible rather than hidden in a disclosure. Scratch and library routes are taught (moralization vs NetworkX, cells vs statsmodels GLM, NumPy vs scikit-learn). All 15 practice tasks have hints and worked solutions.

## Corrections (author, 2026-10-20)

Scope: this topic's own files only. Check scripts live in the local topic folder `docs/teaching/math-foundations-reading-flow/causal-inference-do-calculus/`: `check-conformance-practice-r1.py` (recomputes every changed practice answer with exact fractions, runs the published bridge programme's `estimate()` on the new cells, and scans the rendered body, captions and all `public/learn-assets/causal-inference/` programmes and outputs for each answer and setup phrase), `conformance-lab-states-r1.mjs` (enumerates all 882 reachable C31 states and all 11 C35 states with the lesson's own models, plus the C12/C13 graph presets), and `conformance-browser-r1.cjs` (rendered text, raw-notation scan, missing-space scan, SVG text overlap/out-of-box and node-label-in-circle checks, table overflow, page overflow and console errors at 1280×900, 390×844 and 768×1024 with 200% root text). Final receipt, rendered text, practice-check output and screenshots: `conformance-evidence-r1/` (built `dist-fix-causal`, served on port 5885, then the server was stopped and the build deleted).

### Material findings
1. **Practice leaks.**
   - Practice 7 has a new context and model: a renewal reminder, hidden motivation, an opened guide, risk .12+.4M+.3U, mediator .25/.75 and a direct contribution .04. The answers are frontdoor = do = .37/.57; with the direct path, the truth is .37/.61 and the frontdoor result .39/.59. C31's outcome model is fixed at .1+.5M+.2U, and its direct path is .1. The enumeration shows that none of its 882 states prints any of these risk pairs or the inner pairs .27/.67 and .29/.69.
   - Practice 8 is now a tutoring experiment with margins .4/.7 and type-11 share .25. The evidence is an untreated failure. The answer is .75, with a range of [.5, 1], and the treated-pass contrast is 9/14. C35's margins are fixed at .25/.75, and none of its readouts equals .75 or 9/14.
   - Practice 12 uses a new clinic table, sizes (90,30,20,60) and attendances (27,15,4,30). Stratum contrasts .20/.30 give .24 for all three estimators, and the raw difference is .218182. The published bridge confirms the manual/GLM agreement. None of these values or setups appears on the page or in the programmes.
   - Practice 13 uses a new graph, A→B→D←C→E, queried given {D}, then {B,D}, then with C→D deleted. The answers are not separated, separated and separated. No preset has this graph.
   - Check: `check-conformance-practice-r1.py`, 80 PASS, 0 failures.
2. **Raw notation.**
   - Graph node ids such as `U_Z` now render as U with a lowered subscript, and they fit their circles at all three layouts.
   - C03/C04 lines use `<sub>` (U<sub>Z</sub>, e<sub>Z</sub>, m<sub>ZX</sub>).
   - The bounds prose uses `InlineMath` for p<sub>xy</sub>, p<sub>11</sub> and p<sub>01</sub>.
   - The scan also found `Y_T,pre`/`Y_C,post` in C53, which is now fixed with `<sub>`.
   - Check: the browser scan finds no raw `_`, `^`, TeX or non-set braces. Its only remaining hits are downloadable file names.

### Diagram additions (optional items taken)
1. The twin network (C32a) now comes before C33. It shows a factual X→Y and a counterfactual X*→Y* that share a dashed response type U. The evidence X=1, Y=1 is ringed, X* is set to 0, and the randomization edge into X* is crossed. A walkthrough paragraph follows the figure.
2. The cross-fitting strip (C40a) shows three rounds: two pale "Fit" folds and one amber "Score" fold per round, dotted model-transfer arrows, collected held-out scores and their average. The prose paragraph was split, so the figure comes after the need for it and before the definition's walkthrough. At 768 px with 200% text, the final label wraps onto two lines.

### Minor findings
1. **Horizontal table scroll.** C21 (the review's C20) now stacks its two endpoint tables, and a "Filled slot" column replaces the "— observed/completed" suffixes. C16 (the review's C15) has shorter headings. At 1280 px, neither table scrolls any more. C25 and C47 still scroll at 1280; the review did not report them.
2. **Sticky header overlay.** This is site-shell CSS, which this topic must not edit. It is left open for the shared shell owner, and it is visible in several screenshots.
3. **Practice 6 near-repeat.** Practice 6 now uses a different graph, Y→Z→W←V with W = Z OR V, Y~B(.3) and V~B(.5). The answers are 6/13 ≈ .461538 versus .3, and the rule-3 reasoning is unchanged.

Also fixed: missing spaces in section 8 ("type 11", "00 lavender, 01 cyan, …", the mass lists) and in C42/C43 ("seed 18", "seed 41"). The rendered missing-space scan is clean. No lab controls changed, and no stable IDs, URLs or section anchors changed. C32a and C40a are new figure IDs.

## Closure (independent reviewer, 2026-10-20)

Verdict: **accepted.** All three of my material findings are closed and I found no regressions.

How I checked:
- I read the working-tree source of the topic entry and of the C03/C04/C31/C35 components.
- On the fresh build at http://localhost:4795, I extracted the rendered text and ran an SVG text overlap/out-of-box/scroll scan at 1280, 390 and 768 px with 200% text. I also screenshotted C03, C04, C13, C16, C21, C25, C32a, C40a, C47 and C53 at all three layouts, with the sticky header disabled, and looked at them.
- Scratch is in `conformance/batch07/causal2/`.

1. **Practice leaks: closed.** I recomputed every changed answer with my own Python (`-B`):
   - **P6:** P(W=1)=.65, so 6/13 versus .3.
   - **P7:** inner risks .27/.67, frontdoor = do = .37/.57. With direct .04, the truth is .37/.61, the frontdoor result .39/.59, and the inner risks .29/.69.
   - **P8:** type shares .15/.45/.15/.25, posterior .75, range [.5, 1] for type-11 share in [.1, .4].
   - **P12:** .24 for all three estimators, raw difference .218182.
   - **P13:** not separated, separated, separated.

   Leak checks:
   - I enumerated C31 myself with its fixed model (risk .1+.5M+.2U, assignment .2/.8, sliders in steps of .05, direct path 0 or .1). That gives 722 states with defined arithmetic; the other 160 states contain an unsupported cell and print "unavailable". No state prints any P7 risk pair, either among the inner, frontdoor or true risks.
   - C35's margins are fixed at .25/.75. Its readout (.75−r)/.75 takes values in [2/3, 1] on a .025 grid and never equals .75.
   - None of the answers or new setup phrases appears in the rendered body or in any published programme or output. The only hits were the task statements themselves and the unrelated [−.39, .61] plug-in bounds. The bridge programme still uses only the (60,30,40,70) fixture, which is no longer a practice input.
2. **Raw notation: closed.** The rendered text has no raw `_`, `^` or TeX outside downloadable file names. U<sub>Z</sub>/U<sub>X</sub>/U<sub>Y</sub> nodes fit their circles at 390 px. C03/C04 now show e<sub>Z</sub> and m<sub>ZX</sub>, the bounds prose typesets p₁₁ and p₀₁, and the C53 subscripts render. The section 8 and C42/C43 spacing is fixed.
3. **Optional figures: correct.**
   - C32a is a correct twin network. The shared dashed U feeds Y and Y*, U<sub>X</sub>→X* is crossed, and the evidence ring is on X and Y. It is readable at all three layouts.
   - C40a's three-round fit/score strip matches its prose and stacks legibly at 768 px with 200% text.

Remaining minor items:
- C21 and C16 no longer scroll at 1280 px. C25's "Reason" column and C47's "Whole record" column still scroll inside their half-width tables at 1280 px, with the scroll note and keyboard access. That is acceptable as minor: the hidden text is a repeated record label and a sentence also stated in the caption.
- The sticky site header (shell-owned) remains open.
