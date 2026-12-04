# Cross-Validation & Hyperparameter Tuning: revision-4 content review

Reviewed: 2026-12-01. Reviewer: independent; did not author this content.
Scope: the revision-4 packet under `docs/teaching/classical-ml-reading-flow/cross-validation-hyperparameter-tuning/content-authoring/`:
- `lesson.md` (sha256 `4b6ef391…a408`, 2,892 lines);
- `visual-specifications.md` (D01–D41) and `investigation-specifications.md` (L01–L14);
- `setup-and-files.md`, `programmes/` (15 teaching programmes plus A01) and the solved practice.

The rendered page review (`review.md`) covers the old revision-1 page and was read only for the failure modes to avoid.

## Verdict: accept with corrections. Practice (§10) needs reworking.

The teaching sequence, the mathematics and the programmes are sound.
- **Numbers:** every number I recomputed agrees.
- **Programmes:** every runnable programme reproduces its displayed output byte for byte.
- **Drawings:** most of the 41 drawing contracts describe real pictures (role matrices, shared rulers, mask grids, covariance matrices, paid-cell matrices).

The packet must not go to implementation until the material findings below are closed and a reviewer has rechecked them:
1. Seventeen of the 23 practice tasks can be answered from the page.
2. Process and authoring language runs through the learner text, code and file index.
3. Printed outputs, and several specifications, require sideways scrolling.
4. Three labs put their result far from their controls.

## Material findings

1. **[D, practice leaks] §10, lines 2383–2856: seventeen tasks have their answers on the page.**
   - **Tasks 11–22 repeat body examples exactly**, with the same inputs and the same answers. Each also appears in a programme's printed output and in a reachable lab default:

     | Task | Body | Programme output | Drawing / lab |
     | --- | --- | --- | --- |
     | 11 | line 184 | P04 | D07 / L02 |
     | 12 | line 125 | — | D08 |
     | 13 | line 119 | — | — |
     | 14 | line 480 | P05 lines 640–641 | D11 / L03 |
     | 15 | line 514 | P05 line 644 | D15 / L04 |
     | 16 | line 972 | P08 line 1066 | D26 / L07 |
     | 17 | line 952 | P08 line 1069 | — |
     | 18 | line 1233 | P09 lines 1334–1337 | L08 |
     | 19 | line 1451 | P10 line 1529 | L09 |
     | 20 | line 1741 | P12 | D35 |
     | 21 | lines 1553–1557 | P11 | D34 / L10 |
     | 22 | line 2122 | P14 lines 2239–2243 | D40 / L13 |

   - **Task 23:** its model answer is mostly the §9 report at line 2372.
   - **The tasks kept from the old page leak too:**
     - **Task 4:** answered by lines 500–504 on the same forward plan, and by P05's output.
     - **Task 5:** answered by line 679 and P06's printed line `changed pattern (2, Fraction(1, 1))`. L05 can also reach it. Its solution still says "Both cases are saved setups in the selection investigation above", but L05 no longer has saved setups, so this pointer is stale.
     - **Task 6:** both repairs are stated at line 913.
     - **Task 7:** "At p=0.02 and q=0.95 this requires 149 draws" (line 966).
     - **Task 10:** the always-zero leave-one-out counterexample with variance 1/(4n) appears at lines 1455–1459, in P10's output and in D33.
     - **Task 8:** the same move appears at line 1841 (only the worse branch changes), and L11 can reach it with any two-point table.
     - **Task 9:** L13's allocation view can reach it if the initial count can be set to 27.
   - **The answers are printed on the page.** A01 `practice_answers.py` and its stdout sit in open reading flow after the tasks (lines 2744–2856), outside any disclosure. Its output prints every numeric answer under internal keys N1–N13.

   Fix: see corrections C1–C4. Each changed setup is computed below.

2. **[B, process language] The whole learner surface reads as an authoring record.** Examples:
   - **Output banners:** each new-programme output has the banner "Complete actual stdout from this new constructed programme's recorded execution" (lines 428, 637, 733, 887, 1059, 1331, 1521, 1703, 1799, 2016, 2230, 2310, 2839). The three older programmes have "Exact retained displayed stdout; historical execution, without retained terminal process newline" (lines 165, 1216, 2086).
   - **Section text:**
     - line 129: "We have preserved the source and output without running them again";
     - line 504: "We reuse the recorded library limitation without executing its known failure again";
     - line 657: "supplied illustrative alignment data … pretending its old supplied values";
     - line 1105: "inspection does not fabricate a new fitted experiment or causal edit of this retained record";
     - line 1229: "none of these original fits has been repeated for this lesson";
     - line 1720: "a new exact teaching computation, separate from every historical Penguins fit";
     - line 2047: "The complete twenty-trial history and INFO stderr were not retained in these displayed strings … Our new A/B/C traces cannot fill that historical absence";
     - lines 2358 and 2364: "Our new examples", "our retained fit-count ledgers";
     - line 2372: "historical environment are supplied";
     - line 2376: "exact historical strings from new raw process streams, current CRLF data from historical normalized data";
     - line 2530: "the original fold … arguments".
   - **Internal IDs in learner text:**
     - P04 (lines 792 and 1720), P09 (lines 2352 and 2366) and P15 (line 2366);
     - task titles "(N1)" to "(N13)" (lines 2532–2726);
     - in learner code: `# Separate static D37 supplied distributions` (line 2005); P15's docstring "One new constructed ordinary halving run" (line 2268); A01's docstring "thirteen added transfer tasks … Does not run the old experiments" (lines 2751–2753); and the comment "no unchanged historical fit runs" (line 2818).
   - **Lab-contract wording in prose:**
     - "without a learner answer gate" (line 101);
     - "No task selector hides …" (line 490);
     - "No answer entry or reveal gate is involved" (line 1890);
     - "require no submitted prediction" (line 2385).
   - **Resources:**
     - "Individual video contents were not independently reviewed for this lesson" (line 2875);
     - "full textbook PDF access was unavailable for the fresh research pass, so no complete newly read ESL chapter is claimed" (line 2889);
     - "current CRLF bytes versus the historical LF byte statement" (line 2890).
   - **Learner-facing files:** the linked `setup-and-files.md` and `programmes/README.md` are written in this register throughout: "this authoring phase", "Author evidence preserves earlier attempts", SHA-256 hashes, byte counts, "P09", "zero captured bytes, not an absent stream".

   I reran P02 `cv_penguins.py` with a different library stack and it reproduced its output exactly. That removes any reason to frame P01–P03 as unrerunnable historical strings.

3. **[B, privacy/process] Absolute local paths in learner text.** P09's displayed stderr (lines 1353 and 1362–1373) contains `C:\Personal Projects and files\Portfolio\Portfolio\scratch\lesson-tools\Lib\site-packages\…`. Strip the paths to `…/sklearn/model_selection/_validation.py`, or show only the two warning lines.

4. **[E, sideways scroll / tall text] Printed outputs and several specifications force sideways scrolling.**
   - **Long output lines:**
     - P07's three "inner lineage" lines are 3,655 characters each (lines 891, 894 and 897);
     - P11's lines reach 2,597 (lines 1706–1715);
     - A01 reaches 997 (line 2849);
     - P05, P08, P09, P13 and P14 have lines of 246–372 characters;
     - 121 of the 233 output lines exceed 70 characters, and output totals 46 KB.
   - **Long source lines:** 404 of the 1,333 displayed Python lines exceed 70 characters (the maximum is 161).
   - **Specifications that require sideways scroll:** the shared drawing grammar mandates "a labelled horizontally scrollable region" for wide matrices (`visual-specifications.md` line 11). D04, D12, D16, D27, D29, D32 and L09 each specify local horizontal scrolling on phone.
   - **The §1 table** (line 33) has seven columns, which cannot fit an 11 em column.

   These collide directly with the closure bar.

   Fix: see C6. Recompose matrices for narrow columns (a transposed table, one inspected row with summary cells, or a row-per-entity list) rather than scrolling them.

5. **[C, control distance] Three labs end their operation far below their controls.** Each spec serializes a long pipeline on phone:

   | Lab | Serialized pipeline on phone |
   | --- | --- |
   | L06 | "serializes each stage" of a six-stage nested trace |
   | L10 | source → copies → inner folds → refit → query |
   | L12 | history → membership → mass → proposal |

   A control placed under the drawing will then sit several screens above the result it changes (outer predictions, T, the proposal). L05's 16-row enumeration has the same risk if its bit editors are not directly under the current-case trace.

   Fix: give each lab a compact always-visible result readout adjacent to its controls:
   - L06: chosen k, the 8 outer predictions and the correct count;
   - L10: selected k, final mean/variance and T;
   - L12: l/p per setting and the proposal.

   Split L06 into an inner-selection view and an outer-refit view, each with its own one or two controls.

6. **[C, drawings] The foundational loop drawing is at risk of being word boxes, and the specs require process labels in drawings.**
   - **D02 (§1)** is the lesson's anatomy of select → refit → assess. Its contract lists nodes ("preparation state", "recipe cards", "correct-count nodes") but no drawn rows. This is the same failure the old page's Figure 1 had (seven text boxes). D03 and D30 carry the same risk at a smaller scale. Require D02 to draw an actual small row table (for example six Penguins rows with T/V/A role colours) and the fitted state as cells with values. Arrows should carry named quantities (rows → median/scale cells → predictions → score → k).
   - **Process labels:** the shared grammar requires source labels such as "Retained measurements … newly executed constructed examples" (line 9). D14 requires labelling the predictions "supplied", D27 and D29 say "retained", and D38 requires the label "full twenty-trial history and INFO stderr unretained, not empty". D38 exists only to report an absent log, so it is a text table, not a picture.
   - **Fix:** replace the label vocabulary with learner meanings: "measured on Penguins", "exact calculation", "assumed beliefs" and "constructed example". Either drop D38 (keep two prose sentences), or rerun `cv_optuna.py` printing `study.trials_dataframe()` and draw the actual 20-trial history, with startup trials and guided trials distinguished. That would be a real picture of TPE.
   - **D27** asks for literal 229/115 ID lists. Draw a 344-cell role strip coloured by outer role, with one inspected ID, instead of printing lists.

7. **[B, voice / reading load] The same cautions are repeated, and lab contracts are restated as prose** (failure mode 7).
   - **Repeated cautions:**
     - "does not establish new-island or future-season performance" appears at lines 37, 1091, 2372 and 2740;
     - "not measured time" or a timing disclaimer appears at lines 1125, 2104, 2337, 2352, 2356 and 2364;
     - "illustrative, not measured" or "not a … claim" sentences close nearly every walk-through.
   - **Lab paragraphs** restate the investigation contract (refusals, stale outputs, reset behaviour) instead of posing the lab's question: lines 101, 490, 506, 683, 782, 1235, 1451, 1843 and 1896.
   - **Fix:** state each caution once at its home and refer back. Reduce each lab paragraph to its question plus one "try this" sentence. Delete sentences that say what the page, evidence or lab is not, unless a learner would plausibly make that mistake.

## Minor findings

1. **Terms and notation used before they are defined:**
   - "nested subset" (line 77) comes before nested selection is taught (line 768);
   - "six-card example" (line 922) refers to cards that have not yet appeared;
   - "OOF" appears in P05's output (line 645) and is never expanded;
   - "Bernoulli" (line 1459), "iid" and "homoskedastic" (line 1818), "surrogate" (line 1849), "acquisition" (line 1843) and "rung" (line 2350) are used undefined;
   - line 1428 switches from m to n ("At n=12") for training size.
2. **Compass labels do not match the headings:** items 6, 7 and 9 differ from the headings at lines 1089, 1393 and 2344. The headings for §7 and §8 do not carry the "Deeper" label at their start. Anchors 5–9 keep old slugs.
3. **Tables repeat their drawings:** the §1 table (line 33) repeats D01, line 81 repeats D04 and line 95 repeats D05. Keep the table only as the text equivalent.
4. **Unsupported claim:** line 2358 says the examples use "bounded thread settings". The programmes set `n_jobs=1` but do not limit BLAS/OpenMP threads. Remove the claim or set the threads.
5. **Optuna version:** the claimed version 5.0.0 (line 2049, `requirements-optuna.txt`) could not be verified here because Optuna is not installed. P03 was not rerun.
6. **Validation lines crowd the mechanism** in P04, P05, P11 and P13 (checklist item 7). Consider moving the input checks into one `validate_*` helper per file.
7. **Fold indexing is inconsistent:** D29 uses 0-based fold labels ("outer-fold-2", "fold 1's three-way tie"), while the prose and P02 use 1-based labels. Specify 1-based labels for learner-facing drawings.
8. **Specification typography:** the specs run numbers into words ("At390px", "held masks012/34/56", "A3×7"). "012/34/56" is ambiguous for an implementer. Restore the spaces and use set notation.
9. **Mixed maths delimiters:** the lesson uses `\( \)` and `\[ \]`, practice uses `$…$`, and prose uses Unicode subscripts. Choose one route so nothing renders as source (failure mode 18).
10. **Labels and strokes:** D05, D11, D18 and D24 put arrows between tracks or rulers that also carry labels. Each should state where labels sit (above or below the track) and keep the arrow channel free, so labels stay clear of strokes at 390 px.
11. **L13's allocation view** does not state its starting resource, so its reachable range is unspecified. State it, and bound the initial count to ≤ 12 so task 9 is not reachable.

## Verified clean

- **Sequence.** The order works for a beginner: one row, then the learning loop, then folds and one traced prediction. Aggregation comes next, then fitted preparation, then information masks, then selection optimism and the nested enclosure. Search spaces follow, then the real experiment, then the deeper branches. Each section opens from the previous one's limitation.
- **Correctness.** I checked library and theory claims against their stated behaviour:
  - `cross_val_predict` partition, `TimeSeriesSplit` gap in rows, `ParameterSampler` list versus distribution sampling;
  - callable refit without `best_score_`, and `error_score` scope;
  - Hyperband n/r/rounding, TPE factorization, the E[max] ≥ max E inequality, LOO counterexample scope and the Bates holdout identity.

  No false statement or dropped condition found.
- **Programmes.** Fourteen of the 15 teaching programmes plus A01 were run with `python -B`, with LESSON_PYTHON=python, on Python 3.12.8, scikit-learn 1.7.2, NumPy 2.4.4, pandas 2.3.3 and SciPy 1.16.2. That is not the pinned stack, yet every stdout equals the displayed output; P09's stderr is the expected FitFailedWarning. Every displayed source equals its file. P03 (Optuna) was not run.
- **Drawings.** Most contracts are real pictures with exact data: D04–D09, D11–D16, D18, D19, D23–D26, D28, D31–D37 and D39–D41.

## Recomputed numbers (all agree with the manuscript)

| Location | Value |
| --- | --- |
| §2 seven-row CV | fold mean 1/2, pooled 3/7; fold variances 1.25/5.36/2.0 |
| §2 fitted preparation | median 2, var 2, held [4√2, 0]; 10→100 gives 49√2; train 4→6 gives mean 5/2, var 19/4 |
| §2 F1 | 2/3, 0 → mean 1/3; pooled 1/2. Person weighting 4/5 vs 1/2 |
| §3 time masks | delay 3 → {0,1,2}; delay 4 → {0,1}; joint → {1}; map [1,5,9,13]; LeavePOut(5,2) = 10 |
| §4 selection | 44/64 = 11/16; nested inner 7/8, 7/8; outer 7/8; edits 0.5/0.625 → k=3, 7/8; row 2 → 6/8 |
| §5 sampling | 1−0.95⁶⁰ = 0.9539302010; 1−0.99⁶⁰ = 0.4528433576; T = 148.28 → 149; decade 900/999.999; 4/5 and 19/27; 1/4 and 1/16 |
| §6 Penguins (from `nested-experiment.json`) | train/test 229/115, 229/115, 230/114; inner 77/76/76; k11 Std mean 0.9869560264; ties fold 2 {3S,3R,5R} at 0.9825700615, fold 3 five-way at 0.9870129870; final 3S = 3R = 0.9913043478, k5 0.9884057971, k11 0.9854818205; 340/344 = 0.9883720930; fold mean 0.9883549453; baselines 152; fits 57+19+3 = 79 |
| §6 table selector | B at cap 5 and 10, refusal at cap 2, A after edit |
| §7 | 7/2, 9/2, 11/3, 13/3, gap 1/6; 5/8 vs 1/4; 9/25 vs 1/5; LOO 1/8, 1/16, 1/32; 175/64; T = 1, T = 0; law 188/64/4; 3/16 − 1/8 = 1/16; −1/16 |
| §8 | EI 0.02/0.075; TPE static 7/40, 7/20, 19/40 → 16/7, 4/7, 16/19; history tables; halving 270/210/810; Hyperband R=9: 78/69, R=27: 423/357; P15 90 tree units, 39 fits |
| §9 | 165+33+5 = 203; 3 concurrent jobs, waves 6/3/2 |
| Retained practice | 7/12 and 0.6; 540, 3645, 405; EI 0.10 with means 0.30 → 0.50 |

## Correction list for the author

**C1. Rewrite tasks 11–22 with changed inputs that the labs cannot reach.** The values below were computed with the lesson's own helpers.

- **Task 11.** Five training values [1, 5, NA, 9, 10], held [12, NA]: median 7, mean 6.4, variance 10.24, scale 3.2. Held coordinates are [1.75, 0.1875]; held NA does not map to 0 because median ≠ mean. Changing 12 → 28 gives 6.75. L02 has four fixed training cells, so it cannot reach this.
- **Task 12.** Folds (TP, FN, FP, TN) = (2, 0, 1, 1) and (0, 1, 0, 3): fold F1 4/5 and 0, mean 2/5; pooled 2/3.
- **Task 13.** Three people with 2/3, 2/2 and 0/1 correct: row accuracy 2/3, equal-person accuracy 5/9.
- **Task 14.** Events [0, 2, 3, 4, 7, 10], decision 6. Delay 2 gives {0, 1, 2, 3}, which tests the inclusive arrival bound. Delay 3 gives {0, 1, 2}.
- **Task 15.** Outer [2, 4, 7, 8, 11, 13, 14, 19] with local positions [1, 3, 6] gives [4, 8, 14]; position 8 is out of range.
- **Task 16.** Eight cards, three acceptable, two draws: 1 − 10/28 = 9/14 without replacement; 1 − (5/8)² = 39/64 with replacement. Bound L07 to six cards.
- **Task 17.** Branches of 3 and 6 settings: 1/6 and 1/12 per setting, versus 1/9 under uniform union; branch masses 1/3 and 2/3.
- **Task 18.** A [.70, .80, .90] cost 4; B [.85, failed, .95] cost 1; C [.80, .80, .80] cost 6.
  - cap 5 → A;
  - cap 3 → refuse;
  - cap 6 → A and C tie at .80, so A wins by first input;
  - repairing B's cell to .90 at cap 5 → B.
- **Task 19.** a² = 1/4, b² = 3/4, K = 3: diagonal 1, off-diagonal 1/4, mean variance 1/2 versus 1/3.
- **Task 20.** Three fair holdout losses with A = 1/4 and μ = 1/2: Var(H̄) = 1/12, E[(A − H̄)²] = 7/48, difference 1/16. The observed H̄ = 0 gives −1/48.
- **Task 21.** Keep x = [0, 1, 2, 3] but change targets to y = [0, 1, 1, 0], which L10 holds fixed.
  - draw [0, 1, 2, 3]: k=1 scores 1/4 and k=2 scores 1/2, so k=2 is selected and T = 1;
  - draw [0, 0, 2, 2]: T = 1;
  - sampling law: T=1 on 238 draws, T=0 on 14, undefined on 4.
- **Task 22.** R = 8, η = 2: s_max = 3, B = 32.

  | Bracket | Rounds (count, resource) |
  | --- | --- |
  | s = 3 | (8,1), (4,2), (2,4), (1,8) |
  | s = 2 | (6,2), (3,4), (1,8) |
  | s = 1 | (4,4), (2,8) |
  | s = 0 | (4,8) |

  Each bracket's fresh work is 32, for 128 in total. Continuation work is 20, 22, 24 and 32, for 98 in total.

**C2. Rewrite the leaking tasks kept from the old page.**
- **Task 4:** a three-split forward plan on ten rows. Train 0–4 → hold 5–6; train 0–6 → hold 7–8; train 0–8 → hold 9. Coverage is [0×5, 1×5].
- **Task 5:** three fair bits with candidates 000, 111 and 100. Expected selected score is 19/24, versus 3/4 for the two constants alone; fresh accuracy stays 1/2. L05 is fixed at four bits, so it cannot reach this. Delete the "saved setups" sentence.
- **Task 6:** choosing a decision threshold on the outer assessment fold.
- **Task 7:** p = 0.03, q = 0.90 → T ≥ 75.6, so 76 draws.
- **Task 8:** a continuous Uniform(0.1, 0.5) loss with incumbent 0.3 → EI = 0.05. A finite table cannot reach this.
- **Task 9:** keep the task, but bound L13 so that 27 starting candidates cannot be reached.
- **Task 10:** replace with the majority-vote leave-one-out failure on perfectly balanced labels. Each held row leaves the other class in the majority, so leave-one-out accuracy is 0. Ask why overlap makes this case strongly dependent.

**C3. Task 23:** change the deployment request so it differs from §9's closing sentence, or remove the duplicate scope sentence from the §9 report.

**C4. A01 `practice_answers.py`:** move it and its output into a final "check your answers" disclosure, or make it a download only. Replace the N1–N13 keys with task numbers. Strip "added", "old" and "historical" from its docstring and comments.

**C5. Language sweep** (finding 2). Use a single output caption such as "Output:". Remove every "retained / historical / supplied / new constructed / recorded execution / original (in the authoring sense)" phrase, every P/N/D ID, every gate or answer-entry sentence and every resource-access disclaimer. Rewrite `setup-and-files.md` and `programmes/README.md` for a learner: what each file does, how to run it and its dependencies. Move hashes, byte counts and stream roles to an author-only manifest. Strip the absolute paths in P09's stderr (finding 3).

**C6. Outputs:**
- P07 and P11: print one compact summary line per fold or candidate (IDs, k, score, prediction) and put the full JSON lineage in a downloadable file.
- A01, P05, P08, P13 and P14: wrap lines or pretty-print them to ≤ 70 characters.
- Displayed source: wrap lines to ≤ 79 characters.

**C7. Specifications:** remove horizontal-scroll provisions (finding 4). Add the result readouts next to the controls and the L06 split (finding 5). Rework D02, D27 and D38, and replace the label vocabulary (finding 6). Specify label placement for D05, D11, D18 and D24 (minor 10). Restore spacing (minor 8) and use 1-based fold labels (minor 7).

**C8. Voice:** state each caution once and reduce each lab paragraph to its question (finding 7). Close the minor findings 1–6 and 9.

**Closure checks:** rerun every changed programme and compare its displayed output. Rescan each practice task's distinctive phrases and values against the body, the outputs and each lab's control ranges.

## Author corrections

Applied 2026-12-01 by the content author, to the packet under `docs/teaching/classical-ml-reading-flow/cross-validation-hyperparameter-tuning/content-authoring/`. `lesson.md` was recomposed from `opening.md` and `sections/` with `compose-manuscript.py` (now 4,146 lines, sha256 `2dbc94ff…`, recorded in `composition.json`). This is author work; the reviewer's recheck is still required before implementation.

**Environment.** The earlier tool environment no longer exists, so every programme except `cv_optuna.py` was rerun with `python -B` (LESSON_PYTHON=python) through `run-new-programme.py` on Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, pandas 2.3.3 and scikit-learn 1.7.2. `requirements.txt` now pins that stack. Each displayed output is that run's stdout; a final independent rerun of all fifteen matched every `.stdout.txt` byte for byte (CRLF-normalized) with empty stderr. Receipts are in `checks/programme-attempts/`. Optuna was not installed: `cv_optuna.py` and its output are unchanged, and `requirements-optuna.txt` now pins the environment that produced that output (Optuna 5.0.0, scikit-learn 1.9.1, NumPy 2.3.5, SciPy 1.18.1, pandas 3.0.1). The lesson says so plainly after the output.

### C1. Tasks 11–22

All twelve tasks use the replacement inputs from C1. I recomputed every answer with the lesson's own helpers in `practice_answers.py`, and the results agree with C1: task 11 median 7, mean 6.4, variance 10.24, scale 3.2, held [1.75, 0.1875], 12 → 28 gives 6.75; task 12 4/5 and 0, mean 2/5, pooled 2/3; task 13 2/3 vs 5/9; task 14 delay 2 {0, 1, 2, 3}, delay 3 {0, 1, 2}; task 15 [4, 8, 14], position 8 refused; task 16 9/14 vs 39/64; task 17 1/6 and 1/12 vs 1/9; task 18 cap 5 A, cap 3 refused, cap 6 A (exact tie), repaired B at cap 5 → B; task 19 diagonal 1, off-diagonal 1/4, 1/2 vs 1/3; task 20 1/12, 7/48, 1/16 and −1/48; task 21 [0, 1, 2, 3]: 1/4 and 1/2, k = 2, T = 1; [0, 0, 2, 2]: T = 1; law 238/14/4; task 22 s_max 3, B 32, rounds as in C1, fresh 128, continuation 20 + 22 + 24 + 32 = 98.

Two further findings came out of the recomputation:
- **Task 18 tie.** In floating point, mean(0.70, 0.80, 0.90) = 0.7999999999999999 and mean(0.80, 0.80, 0.80) = 0.8000000000000002, so the old `select_table` would have chosen C at cap 6. `select_table` now averages decimal scores as exact fractions, and §6 says why. The §6 outputs are unchanged by this.
- **Task 21 code.** `whole_statistic` gained a `targets` argument (default unchanged) so that the changed labels can be computed rather than asserted.

Lab bounds that make the tasks unreachable are specified in `investigation-specifications.md` and summarized under C7.

### C2. Kept tasks

- **Task 4** is now the ten-row, three-split forward plan; coverage [0×5, 1×5].
- **Task 5** is now three fair bits with candidates 000, 111 and 100. The constants alone give 3/4 and all three give 19/24; fresh accuracy is 1/2. The "saved setups" sentence is gone.
- **Task 6** is now a threshold chosen on 50 protected rows (0.80/0.86/0.84). The §11 sentence about choosing a threshold from assessment outcomes was reworded, so it no longer states this answer.
- **Task 7** uses p = 0.03 and q = 0.90, giving 75.6 → 76.
- **Task 8** uses a Uniform(0.1, 0.5) belief with incumbent 0.3, giving EI 1/20 and P(improve) 1/2.
- **Task 9** is kept. L13's starting count is bounded to 2–12, and Hyperband brackets are static in L13.
- **Task 10** is the majority-vote leave-one-out case on eight balanced labels: 0/8, and 5/8 after one label flip. `practice_answers.py` computes both. It asks about dependence through the shared class balance.

### C3. Task 23

The request is now "same islands next season, but body mass unavailable at prediction time". The model answer covers the changed feature schema, rerunning selection without body mass, a year-based time boundary, the baseline, ties, refit and protected data. It does not restate the §9 report.

### C4. Answer programme

`practice_answers.py` and its output now sit inside a final "Check your answers with code" disclosure at the end of §10. Output blocks are labelled "Task n", and the N1–N13 keys are gone. The docstring and comments contain no added/old/historical wording. The programme covers tasks 1, 4, 5, 7–22.

### C5. Language sweep

- **Captions.** Every output caption is now "Output:", generated by `compose-manuscript.py`. Programme markers are filename-based HTML comments.
- **Removed wording.** All retained, historical, supplied, new-constructed and recorded-execution phrasing is gone. So are P/N IDs and the D37 code comment, the gate and answer-entry sentences, and the resource-access disclaimers (video review, ESL access, newer-HTML access, CRLF/LF note). A final grep of `lesson.md` finds only API uses of "supplied" ("supplied split pairs").
- **Learner files.** `setup-and-files.md`, `programmes/README.md` and `programmes/data-provenance.md` are rewritten for learners: what each file does, how to run it, dependencies and data. Hashes, byte counts and stream roles moved to the author-only `author-file-manifest.json`, generated by the rewritten `prepare-file-index.py`. `programmes/source-role-manifest.json` was removed from the learner folder.
- **Local paths (finding 3).** `search_results_and_refit.py` now catches its warnings and prints the warning class, first line and cause, wrapped to 66 characters, with no paths. Its stderr is empty, and `compose-manuscript.py` refuses any programme with nonempty stderr.

### C6. Outputs and source width

- **Outputs.** `nested_procedure_from_indices.py` prints one compact block per case and writes the full lineage to `nested_lineage.json`. `bootstrap_the_whole_statistic.py` prints one block per draw and writes `bootstrap_audit.json`. Both files are listed in the setup page. Every other output was reformatted: `split_information_contracts.py` reasons per row, `search_results_and_refit.py` the decision audit, `discrete_adaptive_search.py` l/g/p/(l/p) tables, `resource_tournaments.py` per-round ledgers, `ordinary_halving_audit.py` a fixed-width table, `risk_and_covariance_exact.py` matrix rows, `fold_fitted_pipeline.py` state and fold lines, and `practice_answers.py` per-task lines. The longest displayed output line is now 67 characters, apart from the unchanged `cv_optuna.py` line (77).
- **Source.** All programme sources except `cv_optuna.py` are formatted to 72 columns. Black was used, then a packing pass that put argument lists back on shared lines; the pass was checked with an AST-equality assertion. Two `cv_optuna.py` source lines (76 and 88) remain because that file cannot be rerun here.

### C7. Specifications

`visual-specifications.md` and `investigation-specifications.md` were rewritten.

- **Shared grammar.** It now forbids sideways scrolling and defines three phone forms: stacked bands, excerpt plus count with "Show all", and summary. It also sets label placement (labels above or below tracks, arrows in a clear channel), learner data labels ("measured on Penguins", "exact calculation", "assumed beliefs", "constructed example") and 1-based fold labels.
- **Phone layouts for the scrolling specs.**
  - D04: the matrix fits at seven 36 px columns.
  - D12: one band per source ID.
  - D16: excerpt of the current case and three-row summary, with "Show all 16".
  - D27: the 344-cell role strip wraps into 8 × 43 cells.
  - D29: two-column tables.
  - D32: grid for K ≤ 6, summary swatches plus a 3 × 3 corner beyond.
  - L09: a² in steps of 0.1 with b² = 1 − a², and K from 2 to 10.
- **D02** now draws six real Penguins rows (T 0, 1, 152, 276; V 153, 277; A 2) and fitted-state cells (bill length median/mean/scale 42.8/42.8/3.51, refit 46.3/45.2/4.44). Arrows carry named quantities through k = 1 (2/2) vs k = 3 (0/2) and the refit prediction Adelie. The values come from `checks/d02-anatomy-values.py`, with output in `d02-anatomy-values.txt`, and §1's walk-through matches them.
- **D03 and D30** use table glyphs, not boxes.
- **D27** is the role strip with an inspected-cell readout, replacing the ID lists.
- **D38** is retired. The Optuna result is two prose sentences after its output.
- **D05, D11, D18 and D24** now state label placement.
- **Specification typography** has spaces restored, and sets use braces.
- **Result readouts.**
  - L06 is split into L06a (inner selection: toggle one odd row's target; readout inner scores and k) and L06b (outer refit: toggle one even row's target; readout eight predictions and the count).
  - L10's readout (scores, k, refit mean/variance, T) is pinned under its editor.
  - L12's readout (l/p and proposal) is pinned under its controls, with α fixed at 1.
  - Every other lab also has a readout under its controls.
- **Reachability bounds.**
  - L02: four training and two held cells.
  - L03: events fixed; time view edits decision and delay.
  - L04: eight IDs; outer list fixed in the mapping view.
  - L05: four bits.
  - L07: six cards, T ≤ 6.
  - L08: costs fixed.
  - L09: a² on a 0.1 grid.
  - L10: targets fixed.
  - L11: finite tables only.
  - L13: n₀ 2–12; Hyperband static.

  A scripted scan of distinctive task values against the body, all programme outputs except the answer programme, and both spec files found only coincidental matches, such as 0.86 inside a halving-table cell.

### C8. Voice and repetition

- **Cautions stated once.**
  - New-island/later-season: once in §6. The §9 report keeps a one-line scope as part of the report, and the §1 instance was removed.
  - Timing: once in §9 ("A fit count is not a running time … this lesson measures no running times"). Removed from §6, §8 and the other §9 places.
  - "Illustrative, not measured" and "not a … claim" closers were cut or reduced to the data label.
- **Lab paragraphs** in §§2–9 are now a question plus one or two "try this" sentences, with no refusal, reset or stale-output contract text.

### Minor findings

1. **Terms used before definition.**
   - "nested subset" is replaced by a pointer to §3.
   - "six-card example" now introduces cards.
   - OOF is gone from all output, and the function is renamed `aligned_partial_predictions`.
   - Bernoulli, iid, homoskedastic, surrogate, acquisition function, incumbent and rung are defined at first use.
   - §7 now uses m = 12 for training size.
2. **Compass and headings.** Compass items and headings now match. §7 and §8 headings begin "Deeper:". New anchors match the headings, and the old anchors are kept as aliases so existing links still resolve.
3. **Tables that repeated drawings.** The §1 seven-column table and the two §2 tables are removed; their values are in prose and in the drawings' text equivalents.
4. **"Bounded thread settings".** The claim is removed; §9 now says only that the programmes use `n_jobs=1`.
5. **Optuna 5.0.0.** Still not independently verifiable here. The lesson attributes the output to the pinned environment in `requirements-optuna.txt` and makes no claim beyond the two printed lines and their comparison with §6.
6. **Validation lines.** Input checks moved into helpers:
   - `validate_knn_inputs` and `validate_split` (`fold_fitted_pipeline.py`);
   - `validate_times` (`split_information_contracts.py`);
   - `validate_patterns` (`finite_selection_optimism.py`);
   - `validate_units` (`bootstrap_the_whole_statistic.py`);
   - `validate_masses` (`holdout_mse_identity.py`);
   - `validate_inputs` and `validate_belief` (`discrete_adaptive_search.py`);
   - `validate_schedule` (`resource_tournaments.py`).
7. **Fold labels.** They are 1-based in all specs and in §2's prose.
8. **Specification spacing.** Restored throughout both spec files.
9. **Maths delimiters.** Practice uses `\( \)`, and no `$` remains. Unicode-subscript and raw-underscore maths in §§2, 4, 7, 8 and 10 were converted. A scripted scan of prose outside code and TeX finds no raw `_`, `$` or `x*` forms.
10. **Label placement.** Specified for D05, D11, D18 and D24.
11. **L13 starting resource.** L13 states its starting count (2–12), factor (2 or 3) and first resource (1–10).

### Left open

- `cv_optuna.py` was not rerun: Optuna is not installed. Its two source lines over 72 characters and its 77-character output line remain.
- The older author checkers in `checks/` (`check-whole-content.py`, `check-new-programmes.py` and others) and `retained-practice.md` / `prepare-retained-practice.py` belong to the previous composition. They were not updated or run, and `compose-manuscript.py` no longer uses the retained practice file.
- `nested-experiment.json` and `calculated-inputs.json` are unchanged data files from the revision-1 calculation. They index folds from 0; the drawings label folds from 1.
- No browser or rendered check was run. Phone fit is specified, not verified.

## Content recheck

Rechecked 2026-12-01 by the same independent reviewer, against the recomposed packet:
- `lesson.md` (sha256 `2dbc94ff…059b`, 4,146 lines);
- `visual-specifications.md` and `investigation-specifications.md`;
- `setup-and-files.md`, `programmes/README.md` and `programmes/data-provenance.md`;
- `programmes/` and `checks/d02-anatomy-values.py`.

I edited nothing except this file. Scratch copies are in the session scratchpad.

### Verdict: accept for implementation

Every material finding (1–7) and every correction (C1–C8) is closed. The items under "Before or during implementation" below are small, and none blocks implementation.

### What I checked

1. **Practice.**
   - **Tasks 11–22** use the C1 inputs. I recomputed tasks 11, 14, 16, 19, 20, 21 and 22 independently, and the values agree.
   - **The rewritten tasks are correct and new:**
     - Task 4: ten rows, coverage [0×5, 1×5].
     - Task 5: three bits, 3/4 and 19/24, fresh accuracy 1/2.
     - Task 6: a threshold chosen on 50 protected rows.
     - Task 7: 75.6 → 76.
     - Task 8: Uniform(0.1, 0.5), EI 0.05, P(improve) 1/2.
     - Task 10: majority-vote leave-one-out, 0/8 and 5/8. Checked by hand: holding a 0 out of {3×0, 5×1} leaves the 1s in the majority.
   - **Task 9** is unreachable because L13 bounds n₀ to 2–12.
   - **Task 23** has a new request (no body mass at prediction, next season). Its model answer does not restate §9.
   - **The answer programme** sits inside the final "Show the answer-checking programme" disclosure, with "Task n" labels and no N-keys.
   - **The task 18 tie fix is real.** `np.mean([.7, .8, .9])` = 0.7999999999999999 and `np.mean([.8, .8, .8])` = 0.8000000000000002. `select_table` now averages `Fraction(str(v))` values (lesson line 1798), and §6 explains why (line 2028). L08 uses exact decimals.
   - **Leak scan.** I scanned the distinctive values and setup phrases of tasks 4–23 against the body outside §10, all programme outputs except the answer programme, and both specification files. Every match was coincidental: 0.86 inside a halving-table cell, 405 inside 0.9884057971, 5/8 as the covariance example, 0.70 as an unrelated cell value.
   - **Lab reach**, checked against each control range:
     - L02 has four fixed training cells, while task 11 has five.
     - L03 events are fixed (task 14).
     - The L04 outer list is fixed and its coverage view has eight IDs (tasks 4, 15).
     - L05 is four bits (task 5).
     - L07 has six cards (task 16).
     - L08 costs are fixed and only C has a failed toggle (task 18).
     - L09 sets a² on a 0.1 grid (task 19).
     - L10 targets are fixed (task 21).
     - L11 offers finite tables only (task 8).
     - L13 shows Hyperband as a static drawing (task 22).

     None reproduces a task (one partial exception is noted below).
2. **Language.**
   - All 16 programme captions read "Output:".
   - A word-boundary scan of `lesson.md` for retained, historical, supplied, newly, unretained, gate, reveal, authoring and inspected finds only subject uses: "supplied split pairs" (API), "original source ID", "Original TPE paper", "the original Hyperband schedule".
   - No P/N/D/L/A IDs remain in learner text. Drawing and programme markers are HTML comments only.
   - The three linked .md files are written for learners and carry no hashes, byte counts or stream roles.
   - Nothing learner-facing links to `author-file-manifest.json`.
   - The lesson and the three .md files contain no `Users`, drive-letter or `site-packages` paths. `search_results_and_refit.py` has empty stderr and prints no paths.
3. **Width.**
   - `nested_procedure_from_indices.py` and `bootstrap_the_whole_statistic.py` now print compact blocks. Their detail is in `nested_lineage.json` and `bootstrap_audit.json`, which my reruns regenerate byte for byte (line endings normalized).
   - Every displayed source line is ≤ 72 characters and every displayed output line ≤ 67, except `cv_optuna.py`: source 88 and output 77.
   - Neither specification file mentions scrolling except to forbid it (shared grammar line 19 and the investigation common rules). The former scrolling contracts now use stacked bands, an excerpt with "Show all", or a summary.
   - The seven-column §1 table is gone.
4. **Specifications.**
   - **D02** draws six real Penguins rows, with fitted-state cells, k = 1 vs k = 3 scores and a refit. I reran `checks/d02-anatomy-values.py` with `python -B` in a copy of the packet layout. Its output matches `d02-anatomy-values.txt` exactly (median/mean/scale 42.8/42.8/3.5057; k=1 2/2, k=3 0/2; refit 46.3/45.2/4.44; A predicted Adelie), and §1's walk-through (line 39) quotes the same values.
   - **D03 and D30** use table glyphs rather than text boxes.
   - **D27** is a 344-cell role strip with the 6 × 3 score matrix.
   - **D38** is retired; two prose sentences follow the Optuna output.
   - **L06** is split into L06a (inner selection) and L06b (outer refit). L06a, L06b, L10 and L12 each put a readout directly under their controls, and the common rules require this for every lab.
   - **Data labels** use "measured on Penguins / exact calculation / assumed beliefs / constructed example".
   - Folds are numbered from 1, and label placement is specified.
5. **Programmes.** I reran all 15 runnable programmes with `python -B` (LESSON_PYTHON=python) on Python 3.12.8 and scikit-learn 1.7.2, the pinned stack. Every stdout matches its `.stdout.txt` and every stderr is empty. Every displayed source and output in `lesson.md` equals its file.

### Judgements on the open items

- **`cv_optuna.py` not rerun.** Acceptable. The lesson attributes the output to a named environment and claims nothing beyond the two printed lines and their comparison with §6, which my rerun of `cv_penguins.py` independently confirms (0.9913043478). The 77-character output line cannot change without a rerun. The 88-character source line can be wrapped safely, because the author's own AST-equality pass shows formatting does not change behaviour. Wrap it during implementation; it does not block.
- **Stale checkers and the old practice files.** They are author-only, unlinked and no longer used by `compose-manuscript.py`. They do not affect learners. Retire or clearly mark them during handoff cleanup, so that nobody runs `check-whole-content.py` against the new manuscript and treats a failure as a regression.
- **JSON fold indices from 0 vs drawings from 1.** Acceptable. The specification states the rule. Add one line to `setup-and-files.md` (or the JSON descriptions in the README) saying the data files count folds from 0, because learners download those files.

### Before or during implementation (non-blocking)

1. **Conflicting pins.** `requirements-optuna.txt` pins scikit-learn 1.9.1 and NumPy 2.3.5, while `requirements.txt` pins 1.7.2 and 2.4.4, so they cannot share one environment. Tell learners in `programmes/README.md` to install Optuna in a separate environment, or accept a range.
2. **One Hyperband bracket is reachable in L13.** Its allocation view at n₀ = 8, η = 2, r₀ = 1 reproduces one task-22 bracket: (8,1), (4,2), (2,4), (1,8), fresh 32, continuation 20. The task asks for all four brackets, s_max and B, so this is partial. Capping n₀ at 7 when η = 2 would remove it.
3. **`cv_optuna.py` and the fold-index note.** Wrap the source line and add the fold-index note, as above.
4. **Rendering is unverified.** This recheck covers content only. The phone forms, readout placement and label-stroke clearance are specified but not rendered. The runtime review must verify them at 390 px, at 768 px with 200% text, and with a real 32 px default font.
