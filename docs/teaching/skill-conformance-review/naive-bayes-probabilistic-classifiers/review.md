# Naive Bayes & Probabilistic Classifiers — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. The topic's files are unmodified in the working tree:
- `src/learn/data/topics/naive-bayes-probabilistic-classifiers.jsx`;
- the `NaiveBayesReadingFlow*.jsx` components and `naive-bayes-reading-flow.css`.

Rendered on the shared production build at http://localhost:4796. The Edge persistent profile was set to a real 32 px default font, and the computed `html` font size was confirmed at 32px. Layouts: 1280×900, 390×844 and 768×1024.

Reviewer: independent.
Verdict: material improvements

## Summary

The explanation is excellent and drawn throughout: 43 figures, 62 SVGs. Among them:
- tokens → count and presence columns;
- a discriminative plane versus a generative fan;
- the data roles;
- the conditional-independence graph;
- pooling areas;
- Bayes areas;
- log-sum-exp normalization;
- signed odds bars;
- the zero-support versus OOV routes;
- token pools;
- the count event;
- smoothing columns;
- the likelihood simplex;
- presence branches and missingness;
- categorical lookup;
- Gaussian density versus area;
- residual squares;
- the variance floor;
- diagonal versus full covariance;
- the quadratic boundary;
- copied alarms and XOR;
- complement pooling;
- CSR;
- fold lanes;
- the contingency table;
- streaming chunks and the M2 merge;
- the prior shift;
- the Spambase units and group split;
- reliability bins;
- the Brier parabola;
- the calibration split;
- the cost lines;
- the Dirichlet predictive;
- mixed families.

Every number spot-checked recomputes. The library semantics are stated with care: `force_alpha`, `binarize=None`, `min_categories`, `ComplementNB(norm=False)` with no prior, `var_smoothing` as relative epsilon, and `predict_log_proba` rounding.

The problems are presentation and practice:
- 54 fixed-width drawings scroll sideways at every width, including 1280.
- Every figure carries a bold title banner.
- Raw TeX appears in the prose.
- Internal figure IDs (D06, D10…) and revision language reach the learner.
- Seven practice tasks are answered in the body or reachable in labs.

## Material findings

1. **[E/C] Drawings scroll sideways at every width.**
   - Location: `naive-bayes-reading-flow.css:6–7` (`.nb-pan{overflow:auto}`, `.nb-pan svg{max-width:none;width:auto}`), together with SVGs declared 760–1130 user units wide (`NaiveBayesReadingFlowAnatomy.jsx`, for example `width={1050}`, `{1070}`, `{1130}`) and rendered at 2×.
   - `scan.cjs` found the same 54 `nb-pan` drawings scrolling at 1280, 768 and 390. At 1280 they are 1440–2260 px in a 760 px box.
   - Examples:
     - the class-root word-composition rows (1800/760);
     - the query-likelihood-to-normalization chain (2100/760);
     - the data-roles grid (2020/760);
     - the held-out evaluation flow (2140/760);
     - the fold lanes (2160/760);
     - the M2 merge areas (2160/760);
     - the Spambase group split (2260/760);
     - the calibration and test flows (2000–2240/760).
   - In-SVG sentences are cut mid-word at the column edge, for example "Supplied toy fitted state; section 3 builds its tr…" and "Joint class likelihood, conditional logistic loss a…" (`w1280-titled-figures-cut-off.png`).
   - `minfont3` at 390 reports a minimum label of 26.7 px. Legibility is achieved by not shrinking, which forces panning.

   Fix: compose each drawing for the reading column (about 720 user units, stacking stages vertically), move the sentence-length in-SVG notes into the caption, and give 390 a stacked variant.
2. **[C] Topic-owned figure title banners.** `naive-bayes-reading-flow.css:4` (`figcaption strong{font-size:1.12rem}`) and the `<Figure title=…>` wrapper put a bold heading and a subtitle above every drawing, for example "A separating score or a class generation model", "Documents estimate priors; token pools estimate compositions" and "Shift before exponentiating". The skill requires that a bold figure title be replaced by the lead sentence ("no card chrome … separate heading"). Fix: drop the title prop rendering and let the preceding prose lead carry it.
3. **[B] Process language and internal figure IDs reach the learner.**
   - The prose cites internal job IDs that are never shown on the page: "previewed in D10", "explain the free likelihoods used in D06", "the support distinction in D09", "storage strategy of D27", "introduced in D15" and "distinct from D41's eight-row equal-prior fit". These keys come from `NaiveBayesReadingFlow.jsx`'s `jobs` map.
   - Revision history is narrated to the learner: "Recorded original output (retained, not rerun)" (11×), "Recorded new-program output", "The new scratch reference", "the original complete program", and in section 8 "the initial report failure and arithmetic correction are explained below", "a bounded state-only continuation completed the report", "The displayed file incorporates this test-report arithmetic repair".

   This is failure mode 12.

   Fix: replace the D-IDs with named back-references ("the Bayes-area picture in section 2"). Label outputs simply as "Recorded output (Python 3.12, scikit-learn 1.9.1)". Describe the Spambase logistic log-probability issue as a subject fact (`predict_log_proba` logs a rounded probability; compute it from the decision score), not as the history of a run.
4. **[E] Raw TeX in rendered prose.**
   - Section 3's deeper branch prints "Let unrestricted logits z_j produce probabilities θ_j=e^{z_j}/Σ_k e^{z_k}", with braces and carets.
   - Underscored symbols appear throughout the prose: "C_j", "θ_j=C_j/T", "∂F/∂θ_j=C_j/θ_j−λ=0", "Σ_jθ_j", "n_A", "C_FN", "A_j", "Q_cj", "μ_cj", "D_cj^+".

   Fix: route these through `InlineMath` (already imported), or write HTML subscripts.
5. **[D] Practice answers are on the page or reachable in labs.**
   - **1** (spam prior 1/3, "free meeting"): the token lab accepts the message "free meeting" and "Spam prior" .01–.99, so it prints 49/170 directly.
   - **2** (α=0, "free meeting", then "zephyronic"): answered verbatim in section 3: "at α=0, 'free meeting' makes both class weights zero. Compare that support failure with a message containing only zephyronic". It is also reachable in the same lab.
   - **7** (complement query (0,2,1)): the complement lab's "Query counts A, B, C" field accepts 0,2,1 and prints all three scores.
   - **9** (cost threshold with FP 9 and FN 1): the cost lab's FP/FN fields reach 9/1 and print the .9 crossing.
   - **10** (Dirichlet shapes (2,2), two A tokens): the "Posterior shape vector" and "Matching future counts" fields reach it exactly.
   - **11** (prior .02, LR 9, balanced prior .5): section 7 states it verbatim, "A deployment prior [.02] and likelihood ratio 9 yield posterior odds 9/49 and probability 9/58≈.155172. Changing only the prior to [.5] gives odds 9 and probability [.9]". It is also reachable in the rare-class lab.
   - **14** (sparse fixture, α=.5, query [1,0,1], chunks 2/3/1): section 8 prints the raw counts, the compositions, [27/34, 7/34], the chunk invariance and the α=2 posterior [9/14, 5/14]. The last of these is the solution's "double-added α" answer.

   Fix: change each task's inputs to values outside the lab defaults and the body examples, or restrict the lab fields. Practices 3, 4, 6, 8, 12, 13, 15 and 16 were checked and are not pre-answered.

## Diagram and illustration gaps

No core concept lacks a drawing. Each core mechanism has a real drawing (the list is in the summary), placed before its walkthrough. The gap is visibility (finding 1).

## Minor findings

1. **[E] Mid-word breaking is enabled.** `naive-bayes-reading-flow.css:1` sets `overflow-wrap:anywhere` on the whole lesson, and line 26 sets it again on results. Use `break-word`.
2. **[E] Literal "undefined" in table cells.**
   - The Spambase candidate table prints "undefined under this API route" for candidate 12's validation log loss. Prefer "— (non-finite log output)".
   - The zero-support readouts ("0 / (0 + 0): undefined", "raw density undefined") are correct mathematical statements.
3. **[E] Odd scale label.** The signed odds bars carry the label "one unit = 122.26 drawing pixels; positive supports spam". "Drawing pixels" is a renderer quantity, not a learner unit, and an axis stroke crosses this label (svg 11/17 line-through). Replace it with a labelled log-odds axis with ticks.
4. **[E] Labels collide in the M2 merge drawing.** "group A: n=2; mean 1.5" overlaps the "1" tick, and a stroke crosses the "2" label. In the calibration flows, the arrow lines run through "base targets only" and "calibration targets y(C₀), … → mapping only".
5. **[C] Mode selector in the complement lab.** The lab offers an "Investigation focus" select (query products / alpha and full-row normalization) that swaps which controls exist. The vocabulary discourages display-mode selectors; split it into two local investigations.
6. **Shared item (noted, not counted).** At 390, seven `neural-table-scroll` tables scroll (360–400/350). This is the shared NeuralTable, with bare inline code fixed at 14 px by `.neural-table-scroll table { font-size: 14px }`.

## Verified clean

- **Exact recomputation with Python -B:**
  - 8/33, 1/21 and posterior 56/67;
  - Bernoulli "free" 6561/7585≈.864997;
  - Gaussian equal-height points ±1.359556;
  - practice 1 (49/170) and practice 4 (±1.572221).
- **Correctness of the conditions:**
  - conditional (not pooled) independence and the joint-versus-pairwise caveat;
  - the multinomial coefficient cancelling only in class normalization;
  - the Dirichlet mean versus mode;
  - the missing versus observed-absent factor;
  - the Jacobian cancelling under a unit change, while a floor must be converted;
  - `var_smoothing` as a relative epsilon;
  - the copied-alarm accuracy .64 under the true law;
  - the XOR repair note ("plain logistic cannot separate XOR either");
  - the complement score direction;
  - prior shift versus likelihood shift;
  - group splits and the dataset limitations.
- **Labs:** inputs show visible validation help ("help" ranges), and results update immediately. No console errors. No page-level overflow at any width.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and its components reported nothing.
- **Code:** scratch and library routes are paired (`nb_discrete_core.py` with `nb_discrete_library.py`, the Gaussian online merge versus GaussianNB, the Spambase study with locks).

## Corrections

Author fix, 2026-11-28, against this record.

Files changed:
- the topic entry `src/learn/data/topics/naive-bayes-probabilistic-classifiers.jsx`;
- `NaiveBayesReadingFlow.jsx`, `NaiveBayesReadingFlowElements.jsx`, `NaiveBayesReadingFlowAnatomy.jsx`, `NaiveBayesReadingFlowDiscrete.jsx`, `NaiveBayesReadingFlowContinuous.jsx`, `NaiveBayesReadingFlowWorkflow.jsx` and `NaiveBayesReadingFlowProbabilities.jsx`;
- `naive-bayes-reading-flow.css`.

No data model, observation file or public programme changed.

Evidence in this folder:
- `browser-check.json`: drawing geometry and lab sweep;
- `leak-check.py`: practice leaks, lab reach and process language;
- `fix-*.png`: three screenshots.

All browser evidence comes from a production build of the current source served on a private port. Checks used Edge with a persistent profile whose default font size is 32 px (computed `html` 32 px), at 390×844, 768×1024 and 1280×900.

### Material findings

1. **Drawings scroll sideways — fixed.**
   - `Svg` no longer sits in a scrolling `nb-pan`, and the scroll hint is gone. Every drawing is an SVG at most 440 user units wide that scales to the column (`width:100%`, capped at 1.25× its natural size).
   - All 57 drawings were recomposed for that width, stacking stages vertically. The class-root composition is now a word × class grid with priors underneath. These run top to bottom:
     - the query chain;
     - the data roles;
     - the calibration and test flows;
     - the fold lanes;
     - the M2 merge;
     - the Spambase units and group split;
     - the saved-query ports;
     - the mixed-family figure.
   - Sentence-length notes that sat inside drawings moved into captions or short paragraphs beside them.
   - The reviewers' `minfont` script at 390 px / 32 px: every figure's smallest label is 12.7 px; none is below 12 px.
   - `browser-check.json` confirms that no drawing is wider than its column at 390, 768 or 1280.
   - A sweep drove every lab control over its range: both ends, the longest-printing values, every select option, and Step forward/back. It finds no label outside its drawing, no label overlap, and no stroke, dot or box edge crossing a label. The reviewers' scripts, run over every figure at the three layouts: `boxedge` finds no text crossing a box edge; `arrowtext` finds no stroke through text. `wordbreak` reports breaks only at hyphens, en dashes and slashes in prose and table cells; the bin-interval cells and code cells in tables were then made no-wrap.
2. **Figure title banners — fixed.**
   - `Figure` no longer renders the bold title. The title remains only as the figure's accessible name (`aria-label`).
   - The caption is now a muted figcaption after the drawing.
   - The prose sentence before each figure carries the lead.
3. **Process language and internal IDs — fixed.**
   - The six D-ID references are now named back-references:
     - "Section 3 builds that table…";
     - "section 2's Bayes-area picture";
     - "section 2's distinction between a known zero-probability word and an unknown word";
     - "the CSR route drawn earlier in this section";
     - "the missing-alarm branches in section 4";
     - "section 10's eight-row equal-prior fit" (task 15).
   - All 17 output labels now read "Recorded output (Python 3.12, scikit-learn 1.9.1)". They were "Recorded original output (retained, not rerun)" ×11 and "Recorded new-program output" ×6.
   - Wording about program history ("original", "retained", "new", "older", "receipt") is gone from the prose, titles, captions and lab results. Examples removed: "source-bound author fixture", "retained seed2026 experiment", "unchanged study records", "supplied toy fitted state".
   - The Spambase report story is now stated as a fact about the subject. Logistic `predict_log_proba` logs a probability that can round to zero, so the report computes log p₀ and log p₁ from the saved decision score with `logaddexp`. There is no refit, and the locked selection is unchanged.
   - The same wording replaces the history in the study lab and in task 16's model answer.
4. **Raw TeX in prose — fixed.**
   - A topic component, `NaiveBayesSymbol` (exported from `NaiveBayesReadingFlow.jsx`), renders plain notation with real `<sub>`/`<sup>`. 71 math spans now use it, for example:
     - θ<sub>j</sub>=e<sup>z<sub>j</sub></sup>/Σ<sub>k</sub> e<sup>z<sub>k</sub></sup>;
     - C<sub>cj</sub>, ∂F/∂θ<sub>j</sub>, n<sub>A</sub>, C<sub>FN</sub>, Q<sub>cj</sub>, μ<sub>cj</sub> and D<sub>cj</sub><sup>+</sup>;
     - the powers of ten;
     - the rising factorial a<sup>m̄</sup>.
   - Code identifiers (`predict_log_proba`, `l1_ratio=0`, `max_iter=2000`, `partial_fit`, `draw_cases`) are in code spans. `var_smoothing=10^−9` is now `var_smoothing=1e-9`.
   - Drawing labels use:
     - full-size subscripts (C<sub>FP</sub> in the cost drawing);
     - Unicode superscripts on the variance ruler (10⁻¹²);
     - n(A) and M2(A) in the merge drawing.
   - A rendered scan of the lesson outside code finds no raw `_`, `^`, `{` or `}`, except in programme file names. The remaining "NaN" and "null" are prose explaining those values.
5. **Practice answers on the page or reachable — fixed.**

   Each leaked task has a new context and new numbers, recomputed with Python `-B` using fractions. Task 14 was also checked with `MultinomialNB.partial_fit` on the chunks.
   - **1:** A new support-ticket corpus (outage versus billing) that the learner fits. Deployment prior 1/4 gives 18/139≈.129496; training prior 3/4 gives 162/283.
   - **2:** The same ticket model at α=0. "slow refund" has no posterior; the out-of-vocabulary "printer" returns the prior 3/4.
   - **7:** A new three-queue count table and query (1,0,2). Queue 2 wins (4.556651).
   - **9:** A three-action rule (allow/quarantine/block): allow below .5, block above .9. The mapping .58→.41 moves the action from quarantine to allow.
   - **10:** Shapes (3,2) and a three-token count event. Plug-in gives 54/125; integrated gives 12/35.
   - **11:** Card fraud with rates .72/.06 (LR 12) and prior .01. The posterior is 4/37 versus 12/13 under a balanced prior; the threshold is 1/51.
   - **14:** A new five-row fixture with chunks 3/2 and α=1. The posterior is [49/241, 192/241]; the per-chunk α bugs give 4/13 and 169/457.

   Lab reach was closed wherever a control could reproduce a task:
   - The token lab knows only the spam corpus.
   - The complement lab keeps its fixed table.
   - The Dirichlet lab traces two shapes and at most two future tokens.
   - The cost lab accepts costs 1–20.
   - The rare-class drawing became four single-question drawings: the prior view holds LR at 9, LR ranges .1–10, and the missed-fault cost ranges 1–20.

   `leak-check.py` asserts these range guards. It also searches for every new answer and setup phrase in:
   - the body;
   - all drawing and lab sources;
   - the data files;
   - every public programme and recorded output.

   It passes.

### Diagram and illustration gaps

None were recorded. Every drawing still shows the same thing, but each was recomposed under finding 1, which closes the visibility gap.

### Minor findings

1. **`overflow-wrap:anywhere` — fixed.** The lesson now uses `break-word`, and the result blocks no longer set it.
2. **Literal "undefined" — fixed.**
   - The candidate 12 validation cell reads "— (non-finite log output)".
   - Its eligibility cell reads "ineligible: …" in plain text instead of raw JSON.
   - Drawings and readouts show "—" or "no posterior", never "undefined".
   - The number formatter shows "—" for a missing value.
3. **Odd scale label — fixed.**
   - The signed odds bars have a labelled log-odds axis with ticks ("log odds", "← favours ham · favours spam →").
   - The zero line no longer crosses a label.
   - The pixel-scale sentences in the residual, complement, merge, proper-loss and linear-odds drawings were replaced by labelled axes or removed.
4. **Label collisions — fixed.**
   - The merge drawing keeps the group header, the points, the merged-mean segment and the reading labels on separate rows. It labels only readings at least 40 units apart.
   - The calibration and test flows route their target arrows beside the labels instead of through them.
   - The sweep finds no crossings in any state.
5. **Complement mode selector — fixed.**
   - The "Investigation focus" select is gone. The lab shows the query counts and the norm choice together. α is fixed at 1, as the caption states.
   - For the same reason, the rare-class lab's "Intervention" mode selector became four successive single-question drawings.
6. **Shared NeuralTable 14 px code — not changed; this is a shared follow-up.**
   - Topic-owned numeric tables (`nb-table-pan`) no longer have a 26 rem minimum width.
   - At 390 px / 32 px, tables with five to eight numeric columns still scroll inside their own focusable region. A table of seven-digit numbers cannot fit 350 px at that text size.
   - Drawings never scroll.
   - Body overflow is hidden, so the page itself does not scroll sideways.
   - KaTeX display equations are wider than the column at 390/32. That comes from the shared `MathBlock`.

### Checks run

- `node scripts/find-jsx-comma-text.mjs` on the topic and every `NaiveBayesReadingFlow*.jsx` reported nothing.
- `python -B docs/teaching/skill-conformance-review/naive-bayes-probabilistic-classifiers/leak-check.py` passes.
- The production build (`vite build`) succeeded. The browser showed no console or page errors at any width.
- `browser-check.json`: 43 figures and 57 drawings at each width, 162 swept lab states per width, zero states with issues. The smallest label across all states is 12.73 px at 390, 25.14 px at 768 and 27.64 px at 1280.
- The practice solutions for tasks 1, 2, 7, 9, 10, 11 and 14 were opened and read in the rendered page at 768 px / 32 px.

## Closure

Independent closure review, 2026-11-28. Not the author.

**Build checked.** Production build dist-review6 on http://localhost:4797, built 09:16–09:18. The last source edits were at 09:06 (CSS and components) and 08:40 (topic entry), so the build is current.

**Method.** Edge persistent profile with a real 32 px default font (computed `html` 32px), at 1280×900, 390×844 and 768×1024. Scratch scripts are in `scratchpad/closure/cl4/`; outputs are in `scratchpad/closure/nbc/`.

**Verdict: not closed.** Two material defects remain. One is a regression from the fix (item 1). The other was missed in the first review and is now confirmed (item 2).

### Closed

- **Drawings no longer scroll.** `scan.cjs` finds no SVG drawing in a scrolling box at any width. In `minfont3` at 390, the smallest label in every figure is 12.7 px; none is below 12 px. I read the 390 and 1280 contact sheets: the recomposed stacks fit the column. I opened the Gaussian density figure (the one automated line-through hit) at full size: the dashed query line ends at its label and does not cross it.
- **Title banners are gone.** No bold figure headings remain; the captions follow the drawings.
- **Internal IDs and process language are gone.** The rendered text has no "D06"-style IDs. "retained" appears only in subject sentences ("every fitted model retained from the 2,811 training rows"). No "not rerun", "original output" or "new-program" remains.
- **Raw TeX is gone from prose.** The rendered-text scan finds no `_`, `^` or `{}` outside the recorded-output JSON. The "undefined", "null" and "NaN" hits are either recorded programme JSON or prose explaining those values.
- **Practice leaks are closed.** I recomputed the changed answers with Python -B and fractions:
  - task 1: 54/121 → 18/139, and 162/283;
  - task 7: 3.555202, 2.959365 and 4.556651;
  - task 10: 54/125 and 12/35;
  - task 11: 4/37, 12/13 and 1/51;
  - task 14: 49/241, 4/13 and 169/457.

  `leak-check.py` passes. A grep of `src/learn` finds those answer strings only in the topic entry's solutions. I read the solutions: the token lab knows only the spam corpus, the complement table is fixed, and the cost and rare-class ranges exclude the task values.
- **Remaining minor items are closed.** The mode selectors are gone; "undefined" cells now read "— (non-finite log output)"; the odds axis is labelled; no console errors.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all `NaiveBayesReadingFlow*.jsx` files reports nothing.

### Remaining — material

1. **[E] Regression: inline formulas are clipped at 390.** The new `NaiveBayesSymbol` spans are unbreakable: `naive-bayes-reading-flow.css:2` sets `.nb-sym{white-space:nowrap}`. At 390 px with 32 px text, four of them run past the column. Because shared `index.css:23` sets `body{overflow-x:hidden}`, the page does not scroll; the text is cut off instead.
   - Measured with `pagescroll.cjs` at 390, all disclosures open: document scrollWidth 529 against a 390 px viewport, and scrollX stays 0.
   - The clipped formulas:
     - "Ecb=(row totalc)(column totalb)/n" (section 8 contingency) renders as "E<sub>cb</sub>=(row total<sub>c</sub>)(colum" (`closure-w390-formula-clipped.png`);
     - "F(θ,λ)=Σj Cj log θj + λ(1−Σj θj)" (section 3 deeper), right edge 434;
     - "Σ(xi−μ)²=Σ(xi−x̄)²+D(μ−x̄)²" (section 5 deeper), right edge 409;
     - "log p1=−logaddexp(0,−s)" (section 8 Spambase), right edge 397.

   Fix: drop `nowrap` from `.nb-sym`, or allow breaks after "=", "+" and "·" (for example wrap each side of "=" in its own nowrap span with a space between). Then confirm documentElement.scrollWidth equals 390 with disclosures open.
2. **[E] Topic-owned numeric tables scroll sideways at every width, including desktop.** Location: `.nb-table-pan` (focusable, `overflow:auto`). 15 tables scroll at 1280 (778–1477 px in a 760 px column), 18 at 768 and 24 at 390. At 1280:
   - the word-composition and log-factor tables: class × free/money/win/meeting/agenda, 945 px, and with "+ log prior = score" 1198 px;
   - the Gaussian score terms (842);
   - the copied-alarm table (885);
   - both complement tables (780–835);
   - the feature-selection table (789);
   - the chunk-count table (1376);
   - the M2 merge table (896);
   - the Spambase candidate table (1048) and test table (1477);
   - the mixed-family log table (838).

   At 1280 the "Actual selected log factors…" caption itself is cut (`closure-w1280-table-scrolls.png`).

   Judgement on the coordinator's question: a focusable scrolling region is acceptable as a last resort for a genuinely wide record table at 390. It is not acceptable here, for two reasons. These are short-number teaching tables that scroll even on desktop. And the hidden columns are the operands the adjacent prose walks through. This is a material rendering defect.

   Fix:
   - Transpose the class × word tables to word rows × class columns (3 columns).
   - Use the stacked LessonTable pattern (as `RecMatrix` does in the recommender topic) whenever the natural width exceeds the column.
   - Keep scrolling only for the two Spambase record tables at 390, if stacking would destroy comparison there. Record that as a stated exception.

### Remaining — minor

1. **Unbreakable compounds break mid-token at 390.** The rendered break scan (`wbstatic.cjs`) finds 61 mid-token breaks at 390 and 8 at 768. Almost all are code spans, fractions or numeric lists that cannot fit an 11 em column. These are allowed, since "long code values break only where they cannot fit". A few are prose compounds joined by "/" or "→", for example "Gaussian/Bernoul|li/logistic", "observed/expec|ted", "vectorizer→sele|ctor→MNB" and "MultinomialNB/Bernoul|liNB". Add `<wbr>` after the slashes and arrows so these break at the joints.
2. **Display equations (shared, not counted).** At 390, 25 display equations (`.neural-equation`/KaTeX) scroll inside their own box; 17 do at 1280. This is the shared MathBlock. The page itself does not scroll, but see material 1: hidden body overflow is what masks the inline overflow.
3. **Shared tables (not counted).** At 390, seven shared `neural-table-scroll` tables scroll (the 14 px bare-code issue).

### Evidence

- `closure-w390-formula-clipped.png`
- `closure-w1280-table-scrolls.png`
- Scan, minfont, wordbreak and pagescroll outputs in `scratchpad/closure/nbc/`.

### Corrections (closure round 2)

Author fix, 2026-11-28, against the Closure section above.

Files changed:
- the topic entry;
- `NaiveBayesReadingFlowElements.jsx`, `NaiveBayesReadingFlowDiscrete.jsx`, `NaiveBayesReadingFlowWorkflow.jsx` and `NaiveBayesReadingFlowProbabilities.jsx`;
- `naive-bayes-reading-flow.css`.

Evidence:
- `browser-check-round2.json` records text past the column, table scrolling, stacking and caption checks at 390, 768 and 1280.
- `fix2-stacked-score-table-390-32px.png` shows a stacked table.

Both come from a fresh production build on a private port, in Edge with a real 32 px default font, with every disclosure open.

1. **Clipped inline formulas — fixed.**
   - `.nb-sym` is no longer `nowrap`. `NaiveBayesSymbol` now inserts a `<wbr>` after each "=" and "+" inside a formula.
   - The rendered text-rect check measures every text node outside its own scroll container: the visually hidden table headers, code blocks and KaTeX display equations. At 390 it finds no text past the article column and no `.nb-sym` past the column.
   - `documentElement.scrollWidth` is 390 / 768 / 1280 at the three widths.
2. **Scrolling numeric tables — fixed, with one stated exception.**
   - **Transposed tables.** These now use word or category rows × class columns (3 columns):
     - the class × word tables: the current token table, the smoothing table, the presence rates, and the selected log factors (with a final "sum + log prior = score" row);
     - the two category lookup tables;
     - the chunk-count table.
   - **Stacking.** The topic `Table` now uses the recommender pattern. When a table's natural width exceeds its column, each row is stacked as labelled values ("header: value", row heading first), and only then. No scrolling region remains for these tables.
   - **Measured.** Of 26 topic tables, 22 stack at 390, 10 at 768 and 8 at 1280. None of them scrolls.
   - **Exception.** Only the two Spambase record tables scroll: the 12-candidate validation outcomes (1048 px) and the 8-column untouched-test report (1477 px). Both are explicit `scroll` tables. Stacking them would break the row-to-row comparison of candidates and routes that the section asks for.
   - **Captions.** For these two tables the caption is now a paragraph above the scroll region, which it labels, so it is never cut off. No caption is cut at any width.
3. **Slash and arrow compounds — fixed.**
   - A `<wbr>` now follows "/" and "→" in 66 prose compounds, for example Gaussian/Bernoulli/logistic, MultinomialNB/BernoulliNB and CountVectorizer→selector→MNB. Code and formulas are untouched.
   - The selection lab text now reads "log(observed / expected)".
   - The Spambase field names in the raw-vector table break after their underscores when stacked.

Rechecked:
- Drawing geometry: 43 figures. The smallest label is 12.73 px at 390 and 27.64 px at 1280, with no flagged figures.
- `leak-check.py` passes.
- `find-jsx-comma-text.mjs` reports nothing.
- No console errors.

### Closure recheck (2026-11-28)

Independent reviewer. Production build dist-review9 on http://localhost:4797, built after the round-2 edits, which ended at 12:04. Edge used a real 32 px default font (computed `html` 32px) at 1280, 390 and 768, with every disclosure opened for the text checks. Outputs are in `scratchpad/closure/nbc2/`.

**Verdict: ACCEPT.** Both remaining material items are closed, and I found no regressions.

**Clipped formulas — closed.**
- The text-rect check (`pagescroll.cjs`) tests every element past the viewport whose parents do not clip. It is needed because body overflow is hidden.
- At 390 and 768, with all disclosures open, it finds no such element, documentElement.scrollWidth equals the viewport, and scrollX stays at 0.
- The four formulas that were clipped now wrap.

**Tables — closed, with the stated exception.**
- The only topic tables that scroll at 1280, 768 and 390 are the two Spambase record tables. These are `nb-table-pan--scroll`: candidate outcomes at 1048 px and the test report at 1477 px.
- Every other topic table fits or stacks.
- I accept the exception: candidates and routes are compared across rows, and the caption sits above the scroll region.
- The shared `neural-table-scroll` tables (4–7 of them at 390) remain a shared follow-up.

**Slash breaks — closed.**
- No prose compound breaks mid-token any more. "Gaussian/Bernoulli/logistic", "observed/expected" and "vectorizer→selector→MNB" are gone from the break scan.
- The remaining mid-token breaks are in tokens that cannot fit an 11 em column, which is allowed: long file names such as `nb_gaussian_online.py`, arithmetic runs such as "(.5000000004,.2499999999,…)" and "=18/139≈0.129496", and code.

**No regressions.**
- 43 figures and 65 SVGs. The capture finds no SVG text outside its drawing and no text-over-text overlap.
- The only line-through hit at 1280 is the Gaussian density figure's dashed query line, which ends at its "query" label, as verified in the previous closure.
- `minfont3` at 390: the smallest label is 12.7 px.
- No console errors and no page overflow at any width.
- `leak-check.py` passes. `find-jsx-comma-text.mjs` reports nothing.
- The practice answers are unchanged since the first closure, where they were recomputed.
