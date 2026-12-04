# Survival Analysis: Cox Regression, Kaplan–Meier & Hazard Models — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree (the topic files are unmodified in the working tree):
- `src/learn/data/topics/survival-analysis-cox-regression-kaplan-meier-hazard-models.jsx` (3471 lines);
- `src/learn/components/lesson-labs/survival-reading-flow/*`.

Reviewer: independent.
Verdict: material improvements

This is the strongest lesson of this batch in teaching and drawing. The pump cohort A–H carries the reader through:
- the event clock, censoring as an inequality, identification versus estimation, and selection by retention;
- delayed entry versus censoring;
- the Kaplan–Meier risk set drawn as people, then as a probability budget and a staircase;
- Greenwood and log-log intervals, and RMST as an area;
- hazard, cumulative hazard, Weibull ageing, and the exposure likelihood;
- log-rank risk tables;
- Cox risk-set competition with weights and shares, score/information, Newton with backtracking, and tied subsets via a recurrence;
- Breslow baseline recovery, proportional hazards and Schoenfeld residuals;
- censor-aware C, Brier/IBS and reverse KM;
- AFT, survival trees/forests, discrete-time and neural heads;
- competing risks (Aalen–Johansen, Fine–Gray), delayed entry/time-varying histories, and a held-out report.

All twelve blueprint outcomes are taught, each with a worked operation. There are 104 drawings, which are real drawings of the objects: observation lanes, rosters of people, probability budgets, staircases, shaded areas and pair boards. At 390 they recompose into stacked lanes with readable labels rather than shrinking. The problems are rendered notation in prose and solutions, missing spaces, learner-facing figure IDs and process words, two practice leaks, and a narrow-width overflow.

Numbers I recomputed agree:
- §3 KM steps 7/8, 35/48, 35/64 and 35/128;
- §2 completion means 47/8 and 165, and the 2/3 retained fraction;
- practice A;
- practice B (S=4/5, 3/5, 3/10; median 4; RMST(5)=3.3);
- practice C (.451188, 0.2/24 per hour, 3/25);
- practice D (4/7, 4/7, 26/49);
- practice E (3/4, 1/4, 45/112, √.36=.6, .4/.64=.625);
- practice F (crossing at 6);
- practice G (C=0);
- practice H (0.1+0.15=0.25 with weight 4);
- practice I (F1=3/4, F2=1/4);
- practice J (2^−1.5=.353553);
- practice L (p>0.3);
- practice M (3/4 and 2/3);
- practice N (c=1/16, ΔV=1/16);
- practice P (F1=.3, F2=.45, S=.25; gradient [.2,−.1,.3,−.15,−.25]).

Evidence. Server: http://localhost:4798. Browser: an Edge persistent profile with `default_font_size` 32; computed `html` was 32px at 1280×900, 390×844 and 768×1024. Scripts are in `scratchpad/review/cml13/`.
- **Stats** (`capture.cjs`, output in `surv/cap/report.json` and `surv/cap/text.txt`): 203 SVGs and 104 figures. No console errors at any width. The SVG label/stroke scan found no overlaps at any width.
- **Lab sweep** (`sweep.cjs` at 390, output in `surv/sweep/sweep-390.jsonl`):
  - 36 interactive drawings;
  - every select option, both ends of every range, and min/max/0/tiny for every number input (all have min and max);
  - every action button;
  - no console errors.
  - The "null" hits in D22 are the intended "null comparison" wording.
- **Overflow** (`textwide2.cjs`, 390): see finding 5.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all `survival-reading-flow/*.jsx` files is clean.
- **Not counted:** the shared MathBlock equations that pan in their own box (70 at 390, 38 at 1280) and the 14 px NeuralTable inline code.

## Material findings
1. [E] Raw notation renders as source in prose and in several solutions.
   - **Underscore and brace sequences.** The rendered text contains about 195 underscore-subscript sequences and a dozen `^{…}`/`^(…)` sequences, all outside KaTeX. Examples:
     - "Let n_j be the risk count … d_j the failures … The factor is (n_j−d_j)/n_j" (§3, the first KM formula in words);
     - "L=∏_i ∏_{j in observed rows of i} q_ij^{d_ij}(1−q_ij)^{1−d_ij}" and "A_j(x)=A_{0j}exp(xᵀβ), where A_{0j}=∫_{τ_{j−1}}^{τ_j}h_0(u)du" (§12 discrete-time);
     - "our implementation solves I_{ββ}a=I_{βθ}" (§10);
     - "dᵢⱼ=F_{kᵢ}(τ_{bᵢ}|xᵢ)−F_{kᵢ}(τ_{bᵢ}|xⱼ)" (§13).
   - **Stripped inline-math delimiters.** In practices M, N and P the delimiters were lost, leaving parentheses and ASCII:
     - "The ordinary event step is ((4-1)/4=3/4)";
     - "Here (c=1/16). Initially (V=(1/16)(1)(3)=3/16)";
     - "Through bin 1, (F_1=.2), (F_2=.3) and (S=1-.2-.3=.5)".

     Source lines 3297, 3325 and the P solution contain these literal strings.
   - **Markdown emphasis.** Eighteen emphasis markers render as literal asterisks: "*after*", "*first*", "*before*", "*next*", "*unsolved*", "*Heart Failure Clinical Records*".
   - Fix: wrap every such expression in `InlineMath`, or write it with Unicode subscripts as the rest of the lesson does (nⱼ, dⱼ). Restore `InlineMath` in practices M/N/P. Replace `*word*` with `<em>`. Then rescan the rendered text for `_`, `^`, `{` and `*`.
2. [B/E] Spaces are missing between words and numbers. About 160 distinct instances appear in the rendered text (`spaces.py` on `surv/cap/text.txt`; `grep` on the source finds about 316 occurrences of the same pattern). Examples:
   - "First seal failure at day2" (every row of the §1 table);
   - "δ is1 for a recorded failure and0 otherwise";
   - "failing at days4,5,8 and10 … at100,100,100 and1000";
   - "giving factor7/8", "Section14 will draw";
   - "uses NumPy2.3.5";
   - "is.892857", "to.451188".

   Several read as different quantities: "at.2", "of.6", "is−.5". Fix: restore the spaces in the topic strings (`grep -E "(day|days|is|at|and|to|of|by)[0-9.−+]"`), then rescan the rendered text.
3. [B] Learner-facing figure IDs and author process words appear in the text. The rendered text names drawings by internal job IDs 21 times:
   - "The likelihood cells in D10 estimated…";
   - "matching D13";
   - "the probability in D15 is exactly…";
   - "The bottom part of D18…";
   - "Now use D20's one control";
   - "D48's sum…" and "D49's opportunity effect".

   The page shows no figure numbers, so the learner cannot resolve them. There is also process wording: "Run the accepted program", "The accepted changed run selects linear Cox", "supplied-beta library reference", "Run the two supplied-coefficient R checks together", "The supplied interval_terms … routines". Fix: refer to the drawing by what it shows ("the likelihood cells drawn above") and remove "accepted" and "supplied".
4. [D] Two practice answers are on the page.
   - **Practice C** (constant rate 0.2/day, failure probability in the next 3 days). §5 computes this exact case: "H(3)=.2×3=.6, S(3)=e^−.6≈.548812, P(T≤3)=1−e^−.6≈.451188". Its window lab prints "changes from about .181269 to .451188" when the window is moved from one day to three. Fix: change the practice rate or window so that the product is not .6 (e.g. 0.25/day over 2 days → 1−e^−.5≈.393469). Keep the exposure half (3/25), which is new.
   - **Practice D** (x=[0,1,2], β=log 2, the x=2 subject fails). The body's six-subject example at β=log 2 uses features −1, 0, 1 with the same weights 1, 2, 4. It prints "information 26/49" and derives "Their weighted squared distance is 5/7−(3/7)²=26/49". It also explains that adding a constant to every score cancels. The practice's information answer and its "add 5 to every x" question are both already answered. Fix: use β=log 3 or a four-member risk set (e.g. x=[0,1,1,3]), so the moments must be recomputed.
5. [E] The page pans sideways at 390, and five topic tables scroll at every width.
   - **390 overflow.** `scrollWidth` is 436 against 390. `textwide2.cjs` traces it to the concordance pair board in §11 (`.survival-metric-pairs`, D34a/D35), where pair text such as "M1 is the observed earlier event" runs past the viewport (`d34a-concordance-pairs-cut-at-390-32px.png`). The sweep reports the same outside-root text for D34a and D35 at every control value.
   - **Topic tables.** The `.survival-scroll` tables are 1344 px wide (the §4 risk-roster/Greenwood table) or 1120 px (bootstrap occurrence counts and the two multistate FROM→TO transition tables). The Fenwick tree (`survival-fenwick-scroll`) is 1024 px. All of these scroll inside a 760 px column even at 1280.
   - Fix: let the pair-board text wrap inside the board (normal word wrap, no fixed width). Recompose the roster and transition tables as stacked per-row records below the em breakpoint. At desktop, drop the repeated roster column into a caption line.

## Diagram and illustration gaps
None material. The basic objects are drawn before behaviour plots:
- the event clock and lanes;
- the risk set as people;
- the KM step as a probability budget;
- the staircase;
- the hazard-to-survival accumulation;
- Cox weights and shares with the multiply-then-exponentiate anatomy;
- tied-subset cells;
- the Schoenfeld residual against time;
- pair boards;
- the AFT time stretch;
- the tree split;
- the person-period expansion;
- the joint cause-by-time head;
- start–stop history rows.

One nice-to-have, minor:
1. The §9 Breslow baseline is shown as a staircase and an increment table, but no single drawing connects one event time's increment dⱼ/Σw to the risk-set people drawn in §8. A small figure would help: the same six A–F people with their weights summed under the day-2 event and the resulting ΔĤ₀ step added to the cumulative staircase. Place it at "How do we implement the baseline…".

## Minor findings
1. "The left side repeats the observation lanes … The middle completion … The right completion" (§2) describes three side-by-side panels. At 390 the figure stacks them vertically. Name the panels by their headings ("Recorded", "Completion 1", "Completion 2").
2. Several recorded outputs are single-line JSON dumps 10,000–22,000 px wide (§6 event-time contributions 14,571 px, the §9 information dump 10,359 px, the §8 result 22,121 px). Pretty-print the shown excerpt, or print a short summary and keep the full JSON in the download.
3. NeuralTable captions repeat the section heading ("1. Define the event and start the clock", "3. Count your way to a survival curve") instead of describing the table.
4. Reading load is very high (16 sections, 144 subsections, 104 drawings, 17 practices). The route paragraphs mark a first pass well. Still, sections 12–14 would benefit from one-line "rejoin at §15" pointers at each deeper heading, as §9 has.

## Verified clean
- Necessary conditions are kept throughout:
  - noninformative censoring is stated conditional on X, with its marginal counterpart for an unadjusted KM;
  - positivity;
  - delayed entry is not censoring;
  - Cox coefficients are associational;
  - PH versus a time-varying ratio;
  - C's dependence on censoring;
  - IPCW positivity;
  - CIF coherence;
  - immortal time.
- Each major mechanism has an explain, a changed case and code. Scratch and library routes (lifelines, scikit-survival, R) are stated with versions.
- Practices A–Q have hints and explained solutions. Apart from C and D, I found no answer phrase or setup in the body, captions, figure marks or reachable lab states.
- No console errors, and no NaN/Infinity/undefined in any lab state. The "null" hits are intended statistics wording or JSON `null` in recorded outputs.
- No SVG label collisions at any width. Labels stay at full reading size at 390.

## Corrections

Fixer: topic author, 2026-11-28 (improve mode, scoped to this record).

Source edited in the working tree:
- the topic entry;
- `src/learn/components/lesson-labs/survival-reading-flow/*.jsx` and `survival-reading-flow.css`;
- the print label in `public/learn-assets/survival-reading-flow/programs/cox-fixed-baseline-library.py`.

Evidence comes from a local production build served on port 7010, in an Edge persistent profile with `default_font_size` 32. Computed `html` was 32px at 1280×900, 390×844 and 768×1024. The working scripts are in the session scratchpad `fix-surv/`. Kept here: `leak_check.py`, `leak-check-results.json` and `corrections-results.json`.

### Material findings

1. **Raw notation.** Fixed.
   - Twenty-one plain-text formula paragraphs are now KaTeX display equations:
     - §12's interval hazard and survival product;
     - the person-period likelihood and NLL;
     - the logit and cloglog links, and the accumulated-rate block;
     - the neural Cox partial likelihood and its gradient;
     - the neural Breslow increment;
     - the joint-head CIF, survival, normalization, softmax, masked-loss and ranking-gradient formulas.
   - About 35 complex inline expressions are now `InlineMath`, for example:
     - `(n_j−d_j)/n_j`, `I_{ββ}a=I_{βθ}`, `(τ_{j−1},τ_j]`;
     - the DeepHit gap `d_ij`;
     - `a^{−k}`, `t^{k₁−k₀}`, `[−log(1−p)]^{1/k}`;
     - `S_mix`, `x_failure`, `L_new`, `θ_new`.
   - Simple subscripts are now Unicode subscripts, matching the rest of the lesson (nⱼ, dⱼ, qⱼ, τᵣ, S₁ …). Capital subscripts with no Unicode form are `InlineMath` (S_A, H_B, U_w, D_j).
   - Snake-case identifiers in prose are wrapped in `<code>`.
   - Practices M–Q had lost their inline-math delimiters. All 34 parenthesised expressions are `InlineMath` again, for example `(4−1)/4=3/4`, `c=1/16`, `V=(1/16)(2)(2)=4/16`, `F₁=.2`, `[.2,−.1,.3,−.15,−.25]`, `e^{−4r}` and `S(4)=e^{−.5}`. I opened and read the rendered solutions to M, N and P.
   - All 21 `*emphasis*` markers are now `<em>`, including the two citation titles.
   - In figure text, `α{bin} + β x{subject}` uses `<sub>` and the report generator's exponent uses `<sup>`.
   - Rendered-text scan at all three widths, with code and KaTeX excluded: 0 raw `_`, 0 raw `^`, 0 literal `*`. Ten `{…}` hits remain; all are intended mathematical notation (the indicator 1{Tᵢ>u}, the set {A,C} and the grouping {Zᵢ(u)−Ŝᵢ(u)}²).
   - `node scripts/find-jsx-comma-text.mjs` is clean on every changed `.jsx` file.
2. **Missing spaces.** Fixed.
   - Restored 382 run-ons in prose literals: a word followed directly by a digit, `.digit`, `−digit` or `+digit`.
   - Also fixed "are(Y=3", "receives(3/4)", "0.45mass" and "givingF1".
   - Code-like tokens were kept and set as `<code>`: `float64`, `expm1`, `log1p`, `risk1`/`risk0`, `right4`/`exact2` and similar. SHA256 and the course codes were kept as written.
   - JointHead figure labels now read "bin 2" and "boundary 1".
   - Text-node scan of the rendered page: 0 run-ons. The six remaining hits are intended labels such as "P6", split across JSX nodes, and `N×(KB+1)`.
3. **Figure IDs and process words.** Fixed.
   - All 20 learner-facing figure IDs now describe what the drawing shows, for example "the conditional-loss cells in the section 3 probability budget", "the exposure drawing's one control" and "the horizon-observation figure". The rendered scan finds no `D\d\d` references.
   - "Accepted program" and "accepted changed run" are removed. "Supplied coefficient/β/beta/state" became "fixed …" and other article-led uses became "given". The `cox-fixed-baseline-library.py` print label and the recorded output were renamed together.
   - "Fixture" became "example", and figure labels "Supplied …" became "Given …" or were dropped.
   - The 21 remaining uses of "supplied" are ordinary subject-matter verbs ("time order supplied by the caller", "supplied logits" for a function's inputs). "Accepted" remains only for the Newton line-search outcome.
4. **Practice leaks.** Both practices have new numbers and new contexts.
   - **C** is now a pressure valve at 0.08 per week. The learner converts the rate to 0.0114286 per day and finds the 10-day probability 1−exp(−0.8/7)≈0.107997. The solution contrasts this with the unconverted 0.550671. The exposure part is now 5 failures in 64 valve-weeks, giving 0.078125 per week. Hint and solution were recomputed.
   - **D** is now four bearings with wear x=[0,1,1,3] at β=log 2, where the x=3 bearing fails.
     - Answers: contribution 8/13, score 11/13, information 204/169≈1.207101.
     - The "add 5" question is replaced by a changed risk set: remove the x=0 bearing. Answers: contribution 2/3, score 2/3, information 8/9, with the direction of each change explained.
     - The Cox lab works only on rows with x=−1, 0 and 1, so it cannot reach this case.
   - `leak_check.py` recomputes every answer with exact fractions. It finds 0 hits in the body before section 16, the lab and model sources, the programmes and the recorded outputs.
   - Caveat for C: the §5 window lab and the accumulated-rate lab are continuous calculators. A typed width of 4/7 day reproduces C's accumulated rate, but no default or preset state does.
5. **Overflow and scrolling tables.** Fixed.
   - The pair board and the candidate grid now use `minmax(min(13rem,100%),1fr)` tracks.
   - A topic-local `SurvivalTable` in `SurvivalPrimitives.jsx` replaces all 14 `NeuralTable`s and the five `.survival-scroll` tables (Greenwood roster, out-of-bag, three transition matrices).
     - It keeps its columns while they fit without breaking words.
     - Otherwise it renders one labelled card per row.
     - It can show a bounded excerpt with a count and a show-all button. No table here is longer than 8 rows, so none uses it.
   - The out-of-bag table now shows the selected member's slot counts and each pump's out-of-bag total; the bag itself is listed above the table.
   - The Fenwick nodes keep their coordinate spans with short labels and no scroll box.
   - Rendered results at 1280, 390 and 768:
     - page overflow 0;
     - sideways scrollers 0, excluding code `pre` and the shared MathBlock;
     - text rects outside the column or a clipping ancestor 0;
     - stacked tables 4, 18 and 7.

### Diagram gap
1. Added a Breslow baseline drawing (D30c, `BaselineIncrementFigure`) at "Relative risk is not yet a still-running probability".
   - It shows the same A–F people with their weights 2ˣ for each event day, failing people in amber.
   - Each step is shown as d/Σw: 1/7, 2/6.5=4/13 and 1/3.
   - The cumulative Ĥ₀ staircase below reaches 214/273.
   - The profile lab (D30a) now follows after its own lead question, and its duplicate text strip of increments was removed.

### Minor findings
1. **Panel wording.**
   - §2 now names the panels "Hypothetical completion 1/2".
   - §5's "upper/lower plot" became "rate plot" and "survival plot".
   - §10's "top/middle/bottom panel" became "rate", "accumulated-rate" and "survival panel".
   - The discrete-jump and competing-pump paragraphs now name what is drawn.
   - The reference-change lanes became "first/second calculation".
   - Kept: "on the left" for the tree's left child, and for the neural-network figure, whose geometry does not restack.
2. **Long JSON output lines.** The 11 displayed outputs with lines over 150 characters now pretty-print their JSON.
   - Only whitespace changed: values and key order are identical, and scalar lists stay on one line.
   - The longest remaining output line is a 190-character Python tuple list.
3. **Table captions.** All 14 captions now describe the table, for example "Kaplan–Meier risk table for pumps A–H".
4. **Reading load.** Added four one-line first-pass pointers in §12–14: the forest implementation, the full-gradient scan, the competing-risk implementation, and the repair/multistate part ("rejoin at section 15").

### Additional repairs found while verifying
- **Lab controls.** At 390 with a 32 px font, 21 labs had their controls one to seven screens below the first picture.
  - Each is now ordered first picture, controls, live readout, then the rest.
  - The `ctrlgap2` measure, adapted to `figure.survival-drawing`, now gives a maximum of 0.89 screen at 390 (D38a) and 0.71 at 1280 (D35).
  - Remaining limit: D36's law tree is itself about 8,900 px tall at 390. Its control sits directly under the tree, but the upper leaves are several screens above it. A narrow recomposition of that tree is still to do.
- **Word breaks.**
  - The lesson-wide `overflow-wrap:anywhere` is now `break-word`.
  - Axis tick labels no longer wrap; "10", "27" and "14" were splitting.
  - Below 30em, the block-Hessian stacks; joint-grid cells, history bands and the information matrix use smaller rem text; and row stacks wrap.
  - The bag slots are labelled "#1–#8".
  - The wide multistate node no longer clips at the left edge.
  - The §4 area plot no longer shows colliding "8"/"9" ticks.
  - In that plot, H's censor tick at day 9, the end of the axis, is unlabelled and named in the guide sentence: every label position crossed the day-8 median guide.
  - History-band text hyphenates at narrow widths.
- **Long numbers in prose.** The longest floats in prose are rounded: β̂≈−0.432574, objective ≈1.528101, root ≈.306212 and ≈4.44×10⁻¹⁶. The deliberate rounding artefacts (`.6000000000000001`, `.30000000000000004`) are kept, and they wrap.

### Verification
- **Build.** Every `vite build` passed, and new text was confirmed in the served page each time.
- **Rendered page.** No console errors at any width.
- **Label size.** The smallest drawing label at 390/32 is 25.6 px, and no label anywhere is under 12 px.
- **Lab sweep at 390.** All 36 labs, at every range end, typed extreme and button: no console errors and no NaN, Infinity or undefined. The "null" hits are the intended "null comparison" wording.
- **Closure checks.** Results of the wordbreak, boxedge and arrowtext checks are in `corrections-results.json`.

### Corrections (D36 narrow recomposition)

Date: 2026-11-30. Build served from `dist-fix-surv` on port 7010, in an Edge profile with a 32 px default font.

**Problem.** At 390 px, D36's law tree was about 8,900 px tall. Every leaf printed the forecast-dependent squared loss and weighted contribution. The forecast control sat under the tree, so most of the leaves it changed were several screens above it.

**Change.** D36 is now a static overview followed by a focused, controlled view.

1. **The tree no longer responds to the forecast.**
   - The forecast line is removed from the root. The root now says the tree is fixed and that the forecast changes only the loss terms below.
   - Each leaf now keeps only its forecast-independent parts: follow-up branch, joint mass, hidden lifetime, recorded outcome, day-5 target and observation chance.
   - The removed loss and contribution rows are shown in the controlled view below.
2. **The controlled view sits directly under the forecast control.** Its order is:
   - a 2×2 grid of path tiles, one per tree path (T 2/C 3, T 2/C 10, T 8/C 3, T 8/C 10), each giving its loss and weighted contribution in the path's lifetime colour;
   - the four error bars, relabelled with shorter names;
   - a shorter live readout with the full-law formula and the weighted sum;
   - the closing paragraph.
3. **Removed and updated.**
   - The duplicate expectation-and-sum strip is gone; its content is in the readout.
   - Two prose sentences in §11 now point to "the path tiles under the control" instead of the tree's leaves.

**Measured** with `fix-surv/d36parts.cjs` (distances from the bottom of the control row):

| Width | Path tiles | Error bars | Readout begins |
| --- | --- | --- | --- |
| 390 | 32–428 px | 454–805 px | 821 px |
| 1280 | 32–347 px | 373–725 px | 741 px |

Every part that changes with the forecast is now within one screen of the control: 844 px at 390, 900 px at 1280.

**Also reordered: D43b.** Its live readout now sits below the first survival plot, so the "Query day" control's nearest changed drawing is the plot. That distance is now 333 px at 390, down from 1,004 px.

**Per-control check.** I adapted `scratchpad/ens/ctrldiff.cjs` to `figure.survival-drawing` as `fix-surv/ctrldiff.cjs`. It moves each control and diffs every part of the figure, at 390 and 1280. Results for all 42 controls:
- No console errors.
- No nearest changed drawing is more than one screen away. The worst cases are D33a's second slider (443 px at 390, 307 px at 1280) and D43b's query day (333 px at 390).
- "Previous" in D26, D29a and D42c changes nothing in the sweep. Those buttons start disabled at the first step, so they have nothing to undo.
- The script also reports a stricter "farthest changed part" figure. It exceeds one screen for most multi-part labs, because their final readouts and secondary plots run below the first changed drawing. For D36 it is now 1,248 px at 390, which is the bottom of the readout text. Every D36 tile and bar is within 805 px.

**Recheck after this change** at 390 and 1280:
- page overflow 0;
- sideways scrollers 0;
- clipped text 0;
- tick collisions 0;
- rendered-notation scans unchanged.

`ledger-row-proposal.json` hashes were refreshed after this change.

## Closure

Closure reviewer: the original independent reviewer (did not write the fixes), 2026-12-01.

Build: http://localhost:4797 serves `dist-review18`, built 2026-11-30 23:32. That is after the last edits (`MetricFigures.jsx` at 23:19, `survival-reading-flow.css` at 23:14).

Browser: an Edge persistent profile with `default_font_size` 32; computed `html` was 32px at 1280×900, 390×844 and 768×1024.

Scripts and output are in `scratchpad/closure/surv13/`:
- `capture.cjs` → `cap/`;
- `layout3.cjs` → `layout3.log`;
- the fixer's `ctrldiff.cjs` and my extension `ctrlparts.cjs`, which lists every changed part with its distance → `ctrlparts-390/1280.json`;
- `figs.cjs` → `figs390/` and `figs1280/`;
- `sweep.cjs` → `sweep/`.

Verdict: **not closed** — two material items remain:
1. the D36 law tree (judgment requested);
2. residual process wording and a few run-ons.

The rest is closed.

### Verified closed
- **Notation.** Practices M, N and P render through KaTeX: (4−1)/4=3/4, (3−1)/3=2/3, c=1/16, V=(1/16)(2)(2)=4/16, F₁=.2, F₂=.3, S=.25 and −log(.5). I read all three solutions. The rendered-text scan, outside code and program output, finds no raw `^{`, no `*emphasis*` and no prose `x_y`; the only remaining `_` occurrences are code identifiers such as `n_causes` inside code. `find-jsx-comma-text.mjs` is clean.
- **Figure IDs.** No D-number reaches learner prose. The two "D44"/"D45" strings are inside a recorded program output.
- **Practice.** `leak_check.py` reruns with 0 hits.
  - **C (valve), recomputed:** 0.08/7 per day; 1−exp(−0.8/7) ≈ 0.107997; the unconverted value 1−exp(−0.8) ≈ 0.550671; 5/64 = 0.078125 per week.
  - **D (bearings), recomputed:** contribution 8/13, score 11/13, information 204/169; after removing x=0, 2/3, 2/3 and 8/9.
  - **Judgment on C and the §5 calculators: not a leak.** The calculators reproduce C's accumulated rate only if the learner types a width of 4/7 day, and choosing that value already requires the unit conversion the task asks for. No default, preset or labelled state shows it.
- **D30c Breslow drawing, recomputed:**
  - steps 1/7 (Σw=7), 2/6.5=4/13 and 1/3;
  - cumulative 1/7+4/13+1/3 = 214/273.

  The drawing shows the A–F people with weights and amber failures, and the staircase follows.
- **Tables and pair board at 390.**
  - The page is exactly the viewport width at 390, 768 and 1280, with disclosures closed and open.
  - No topic drawing or table scrolls; the only scrollers are the shared display equations and code `pre`.
  - No text node is clipped.
  - The D34a pair board wraps ("M1 is the observed earlier event" fits; `figs390/w390-D34a.png`). `SurvivalTable` switches to labelled cards.
- **Controls.**
  - The fixer's ctrldiff, run on my profile, covers 42 range/button controls. The nearest changed part is within one screen at both widths: the maxima are D33a at 443 px at 390 and 307 px at 1280, and D43b at 333 px at 390.
  - "Previous" in D26, D29a and D42c starts disabled and changes nothing.
  - The 390 sweep covered 36 labs and every number field; all have bounds. Every field and range was driven to both ends, with every option and button. It found no console errors and no NaN/Infinity/undefined (the "null" hits are the null-comparison wording).
  - The capture found no SVG label overlap or line-through at any width.
- **R67 (neural anatomy, D46a) and R101 (multistate graph, D57b): accepted.** The flagged strokes end under opaque node discs and are not visible through the labels (`figs390/`).

### Remaining material items (block closure)
1. **D36's "law tree" is a long text outline, not a readable drawing.** This answers the judgment requested.
   - **Size.** At 390 the static overview is about 7,000 px of the 9,143 px figure; at 1280 it is about 4,900 px of 5,964 px (`closure-d36-text-outline-390-32px.png`).
   - **Content.** Each of the four paths repeats the same eight text blocks: "Independent branch probability", "Joint mass", "Hidden lifetime socket", "T = …", "Record min(T, C) and the event flag", "Recorded outcome socket", "Known day-5 target…", "Chance this target is observed". They are joined only by ↓ glyphs and an indent rule. It is formatted text in an outline (failure mode 15), and the 2×2 path tiles under the control already carry the per-path result.
   - **What I need instead:**
     - one compact drawn tree: root, then T=2 (0.4) / T=8 (0.6), then C=3 / C=10 (0.5 each), giving four leaves;
     - each leaf a small tile carrying only what differs: joint mass, (Y, δ), day-5 target or "unobserved", and observation chance;
     - the repeated operation text ("record min(T, C) and the event flag", "hidden/recorded socket") stated once as an edge label or a legend above the leaves.

     At 390 the four leaves should stack as a 2×2 grid under the two T branches. The target is at most about 1½ screens at 390, with the forecast control and tiles following as they do now.
2. **Remaining process wording and run-ons in learner prose.** The closure bar requires none.
   - **Revision wording** that survived the fix:
     - "The unchanged source uses a direct power difference…; the new stable window helper handles short-window cancellation… Here is the complete earlier file" (topic line 392);
     - "The following complete original program constructs two simulated groups" (648);
     - "In this new numerical witness only" (790);
     - "the new untied witness" (794);
     - "distinguishes this witness from the original day-2 tied table" (1209);
     - "The picture uses a new four-record tie witness" (1475);
     - "λ=.5 in the new tiny fitting witness" (1995);
     - "The complete new example instead matches…" (2023).
   - **"Witness" as author jargon.** It is used about 18 times to mean "example" or "test case": "On this witness the default capped fitter…", "this tiny witness", "the Uno witness", "the tested witness", "constructed importance-weight witness", and others. Replace it with "example" or "check case".
   - **Run-ons still rendered in prose:**
     - "Of one unit of population,1/4 is both…" and "still has a50/50 composition" (line 94);
     - "−1.5 for the failure and+.5 for the censor";
     - "The left contribution is−.5."

     The remaining scan hits (C1, k2, n0, m2, z−1…) are math or code labels; "at10"/"at2,4,6" are inside recorded program output.

### Minor (do not block)
1. **Changed drawings far from their control.** The nearest changed part is within a screen for every control, which is the measure the coordinator's bar uses. However, several labs also redraw a second plot or bar block more than one screen from the control. At 390:
   - D33a: margin plot at 2,921 and 3,097 px;
   - D22: number bars at 2,715 px;
   - D43b: Nelson–Aalen plot at 1,927 px;
   - D51b: joint grids at 1,242 and 2,388 px;
   - D20: likelihood plot at 1,248 px;
   - D15: 1,207 px;
   - D49a and D59: 1,110 px;
   - D07–D08: 1,008 px.

   At 1280 the far ones are D33a (1,864–2,094), D43b (1,357), D22 (1,039) and D51b (938–1,855). Where the second drawing is the point of the control (D33a's margin plot, D22's bars), consider moving it directly under the controls or splitting it into its own small lab.
2. **D46a at 390.** The x₁ and output s node discs are cut at the left and right edges of the drawing (`figs390/w390-D46a.png`); the labels stay readable. Inset the node centres by one radius.

### Corrections (closure round 2)

Date: 2026-12-01. Build: `dist-fix-surv`, served on port 7010. Browser: Edge persistent profile with a 32 px default font.

**1. D36 redrawn as a compact tree.**
- The text outline (`MetricFigures.jsx`) is gone. In its place:
  - one legend sentence states the shared operation once: Y = min(T, C), δ = 1 if T ≤ C, and the day-5 target I(T > 5) is known only when the record settles it; "target ?" marks a path whose record cannot;
  - a drawn tree runs from the root ("Known law · T and C independent") through a connector fork to two lifetime nodes, T = 2 (prob. 0.4) and T = 8 (prob. 0.6), each drawn in its own path colour.
- Each lifetime node has a coloured rail. Ticks run from the rail to two leaf tiles.
- Each tile shows only what differs: C and its probability, joint mass, (Y, δ), target 0/1 or "target ?", and observation chance or "not scored".
- At every width the four leaves form a 2×2 grid, with one column per lifetime and one row per follow-up limit.
- Tree height, measured from the root to the bottom of the last leaf (`fix-surv/partsof.cjs`):
  - 905 px at 390, about 1.07 screens; with the legend, 1,353 px (1.6 screens);
  - 766 px at 1280; with the legend, 1,003 px.
  - Before this round the outline was about 7,000 px at 390 and 4,900 px at 1280.
- The controlled view under the forecast control is unchanged: the 2×2 path tiles at 32–428 px and the bars at 454–805 px below the control at 390.
- Leaf text is sized to the column: no word is wider than its tile, and "Y = 2," / "δ = 1" never split. At both widths the text-rect check finds no clipped text.

**2. Revision wording and run-ons.**
- Fixed every quoted instance: lines 392, 648, 790, 794, 1209, 1475, 1995 and 2023, plus:
  - "Complete original source" and "Recorded output from the original implementation";
  - "the original lesson's two PH probability conversions";
  - "the original/new … program/helper/module" in §6, §12 and §14;
  - "the new … example/table" in the A–F introduction and its table header;
  - "the original table" (now "the A–F table").
- All 29 uses of "witness" in learner prose are replaced with "example". The three that remain are JSON keys inside recorded program output.
- Fixed run-ons: "population, 1/4", "a 50/50", "and +.5", "is −.5", "four, 35/192", "rows, 96 … deaths, 203", "train, 600", "[log 12, log 2, log 2]".
- Rendered-text scan at 390, with code, KaTeX and program output excluded:
  - No "witness", and no new/original/earlier/unchanged attached to a program, file, source, helper, module, version, lesson, implementation or run.
  - The remaining "new", "original", "earlier", "unchanged" and "retained" are subject-matter uses: "a new profile", "original pump identity", "earlier failures", "the unchanged risk roster", "retained records/lane".
  - The text-node run-on check finds only the intended split labels (P6, N×(KB+1)).

**Minors.**
- D33a: the marginal-ratio plot now sits directly under its two controls, 32 px below the second slider at 390. It was about 2,900 px away.
- D22: the probability bars sit directly under its control, at 32–683 px at 390. They were 2,715 px away.
- D46a: the x₁, x₂ and s node centres are now at least 1.4rem from the drawing edges, so the discs sit fully inside the drawing at 390.

**Verification.**
- Static check at 1280, 390 and 768: page overflow 0, sideways scrollers 0, clipped text 0, tick collisions 0, no console errors.
- Notation scans: 0 `_`, 0 `^`, 0 literal `*`, 0 figure IDs.
- `ctrldiff`, 42 controls: the nearest changed part is within one screen at 390 (maximum 443 px) and at 1280 (maximum 307 px).
- Smallest drawing label: 25.6 px.
- 390 sweep of 36 labs: no console errors and no NaN, Infinity or undefined.
- `boxedge`: clean.
- `arrowtext`: only the accepted R67 and R101 strokes under opaque discs.
- `wordbreak`: breaks occur only at dashes, plus one hyphenated "maintenance" at 390.
- `leak_check.py`: 0 hits.
- Hashes in `ledger-row-proposal.json` refreshed.

## Closure recheck (round 2, 2026-12-01)

Closure reviewer: independent (same reviewer as the round-1 Closure).

Build: http://localhost:4796 serves `dist-review21`, built 2026-12-01 20:36. That is after the last edits (`MetricFigures.jsx` and `survival-reading-flow.css` at 20:25).

Browser: the 32 px Edge profile. The fixer's last two text edits came after most of its own checks, so I reran every check on this build.

Scripts and output are in `scratchpad/closure/surv13/r2/`:
- `cap/text.txt`, the rendered text dump;
- `layout3.log` and `layout.json`, at 390, 768 and 1280, with disclosures closed and open;
- `figs390/`;
- `ctrlparts-390/1280.json`, which records every changed part per control;
- `sweep/sweep-390.jsonl`.

The capture script's own summary (`report.json`) timed out before it was written; the text dump and screenshots were produced, and layout3 covers the page-width and scroll checks.

Verdict: **not closed** — one small material item remains: four sentences of revision wording in learner prose. Everything else is closed.

### Verified closed
- **D36.** D36 is now a compact drawn tree (`figs390/d36-d46a.png`):
  - one legend sentence at the top;
  - a "Known law · T and C independent" root;
  - a drawn fork to T = 2 (prob. 0.4) and T = 8 (prob. 0.6);
  - four leaf tiles in a 2×2 grid, showing only C and its probability, mass, (Y, δ), target 0/1/? and chance or "not scored".

  At 390 the tree runs from the root (y 448) to the last leaf (1353): 905 px. The forecast control follows at 1385, then the path tiles at 1761 and the bars at 2182. "Y = 2," and "δ = 1" each stay on one line.
- **Run-ons.** The rendered text now reads "population, 1/4", "a 50/50", "and +.5", "is −.5", "four, 35/192", "rows, 96", "deaths, 203" and "train, 600". A fresh run-on scan finds only math labels (C1, k2, n0, z−1…), recorded program output and two R `tail(x,1)` calls inside code.
- **"Witness"** is gone from learner prose. The remaining three are a JSON key in recorded output and two comments in displayed R programs (minor 1).
- **Minors from the round-1 Closure.**
  - D33a's ratio plot now starts 31 px under its second control at 390.
  - D22's probability bars now start 31 px under its control.
  - D46a's x₁, x₂ and s discs sit fully inside the drawing at 390.
- **No regressions.**
  - The page is exactly the viewport width at 390, 768 and 1280, with disclosures closed and open, and no text node is clipped.
  - No topic drawing or table scrolls; only the shared KaTeX display equations do.
  - **Controls.** All 42 controls change a drawing, except D26, D29a and D42c "Previous", which start disabled. The nearest changed drawing is at most 443 px away at 390 and 307 px at 1280 (both D33a).
  - The 390 sweep covered 36 labs with all number fields bounded, driving every field and range to both ends and pressing every button. It found no console errors and no NaN/Infinity/undefined.
  - `leak_check.py` finds 0 hits.
  - `find-jsx-comma-text.mjs` is clean.
  - There are no `*emphasis*` markers, and the only D-numbers are inside recorded program output.

### Remaining material item (blocks closure)
1. **Four revision-wording sentences remain in learner prose.** The fixer's scan looked for these words attached to "program/file/source/…", but these attach them to "example" or "file" in a different word order:
   - topic line 428: "The new complete file `survival_rates.py` contains…";
   - line 864: "The earlier complete scalar example below is a different simulation of 200…";
   - line 1045: "…the original complete fitted example below demonstrates that combination.";
   - line 2653: "The original saved example has no entry at a failure time…".

   Fix: describe each program or example by what it is, for example "The complete file `survival_rates.py`…", "The complete scalar example below…", "The complete fitted example below…" and "The saved example…".

### Minor (do not block)
1. **Displayed program comments still carry revision and jargon words:**
   - `entry-and-history-cox-library.R` line 23: "# NEW finite six-subject fitting witness, distinct from the original two IDs" and "# This constructed witness…";
   - `typed-censored-likelihood-library.R` line 5: "# NEW finite witness matching…";
   - `exact-discrete-cox-library.R` line 15: "For a NEW coefficient-fitting experiment".

   Reword them when the programs are next re-recorded.
2. **Secondary drawings more than a screen from their control,** carried over from round 1. The nearest changed drawing passes for every control, but these also redraw a later plot:
   - at 390: D07–D08 1,008 px, D15 1,207, D20 1,248, D43b 1,927, D49a and D59 1,110, D51b 1,242 and 2,388;
   - at 1280: D43b 1,357 and D51b 938–1,855.

### Coordinator follow-up (2026-12-01)

The four revision-wording sentences named in Closure recheck (round 2) were reworded in the topic entry: line 428 "The complete file `survival_rates.py`…", line 864 "The complete scalar example below…", line 1045 "the complete fitted example below demonstrates…", line 2653 "The saved example has no entry at a failure time…". Text-only change; no layout or drawing changed. The displayed R program comments ("# NEW finite … witness") remain a recorded minor, to be reworded when those programs are next re-recorded.
