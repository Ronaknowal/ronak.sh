# Conditioning, Stability & Numerical Analysis — reading-flow revision 3

Stable ID `conditioning-stability-numerical-analysis`. Mode: improve, full delivery. This record covers stages 1–3 (research, content, implementation and author checks). Independent runtime review, corrections and integration follow.

- **Design (accepted):** [design-r1.md](design-r1.md) is the base and [design-r2.md](design-r2.md) the corrections; where they differ, r2 wins. The independent design review and its closure are in [independent-design-review-r1.md](independent-design-review-r1.md) ("Closure r2").
- **Coverage map, deep-dive research, misconceptions and concept map:** design-r1 §2–§5, as corrected by design-r2. The concept-map rows and the foundational-visual table were implemented as designed; departures are listed below.
- **Rollback copy** of the revision-2 published sources, with SHA256 hashes: `original/revision-2-published/` (git-ignored, local only).
- **Destination note:** routed to [matrix-decompositions-svd-qr-cholesky-lu](../../topic-notes/matrix-decompositions-svd-qr-cholesky-lu.md).

## What was weak in revision 2

- **Card framing:** titled `<section>` labs, Callout, Checkpoint and LessonIntro cards.
- **Undrawn basic objects:** the number line, evaluation graph, perturbed intersection, backward-error witnesses and summation trees were tables or prose. The labs file contained one SVG.
- **Overloaded symbols:** δ, u and ε each had several meanings.
- **No machine-learning practice:** nothing on float16, bfloat16 or FP8, log-sum-exp, one-pass variance, loss scaling or the optimizer ε.
- **Process language** reached learner text.
- **Practice answers in the body or programmes:** practices 3, 5, 7 and 8 (design review M5), plus 2 and 9 found in this pass.

## What changed

- **Reading flow:**
  - The lesson root uses `lesson-flow`, with labs built from `LessonFlow.jsx`. There are no card frames or lab headings, and each figure comes before its walkthrough.
  - The ten section anchors are unchanged.
- **Drawings (21, CS01–CS16):** every foundational object is now drawn:
  - the error chain (CS01, with the backward arc added in CS01b once backward error is taught);
  - the toy-format lattice and range (CS02, CS03);
  - format anatomy (CS04);
  - bit-by-bit cancellation (CS05a);
  - the evaluation paths (CS05);
  - the shift walls (CS06);
  - the variance offset (CS07);
  - near-parallel lines (CS08);
  - the amplification parallelogram (CS09);
  - both backward-error witnesses (CS10);
  - the scaling lab (CS10b);
  - summation trees (CS11);
  - error growth (CS12);
  - the repair map (CS13);
  - the training-step dataflow (CS14) and the float16-Adam failure (CS14a);
  - error propagation (CS15) and the nonnormal transient (CS15b);
  - defect plus residual (CS16).
- **Labs (6):** L1 (CS02), L2 (CS05), L3 (CS08), L4 (CS10b), L5 (CS11) and L6 (CS15). Each has one or two controls placed under its drawing, its current output shown at once, and a Reset.
- **New content, all with computed values:**
  - ML formats;
  - log-sum-exp, recalling Entropy §7's m and s;
  - one-pass variance, tabulated by accumulation method;
  - Python 3.12's compensated `sum` and its counterexample;
  - the probabilistic error-growth bound;
  - the float32/float16 roles in a training step, with the float16-optimizer failure;
  - normal equations with the full-column-rank condition and the tan θ comparison;
  - practices 11–13.
- **Programmes (15):** the 11 September programmes are kept; formats, logsumexp, variance and mixed-precision are new.

### Closing pass (this agent)

The previous author, stopped mid-implementation, had written the body, drawings, labs, models and programmes. This pass checked every part against design-r2 and completed or corrected the following.

| Item | Resolution |
| --- | --- |
| Design note 1: practice 7 sign | Already consistent. The task, the hint (disturbance (−1)ᵏ⁻¹/40) and the solution (−91/4860) all start positive. The hint's raw caret was replaced by a superscript. |
| Design note 2: CS05a format | Already uses §2's toy format with no exponent limits (`roundToy` with no `minExponent`). |
| Design note 3: practice 8 | Already states the starting error 2h² = 1/18. |
| Design note 4: L1 inputs | Already exclude 17/8 and 19/8 (`roundingInputs`). |
| Design note 5: practice 12 data | Distinct from every body fixture (8192.25 to 8193.0 in float32). |
| Design note 6: sources | Read both papers in full. **Micikevicius et al. (2018):** the paper keeps an FP32 master copy of the weights only and says nothing about optimizer state. It requires FP32 accumulation for dot products and large reductions (softmax, batch-norm statistics), and uses a constant loss scale, skipping the update on overflow. The §7 prose and the CS14 caption were corrected; they had attributed float32 optimizer state to the paper, and now name PyTorch for it. **Higham & Mary (2019):** Theorem 2.4 and §3 confirm the bound and its probability Q(λ, n) = 1 − 2n·exp(−λ²(1−u)²/2) under Model 2.1. That model takes the rounding errors to be independent random variables of mean zero, and the authors note it is not always realistic. The §6 prose and the CS12 caption now state the model and say the bound is relative to Σ\|xᵢ\|. |
| CS14a was a table | Added a drawing: one row per Adam quantity on a log axis, with float16's "stored as 0" region (below 2⁻²⁵) hatched and the subnormal band marked. The table is kept below it for the float32 vs float16 values. |
| L4 (CS10b) had no drawing and no Reset | Added the [A \| b] and residual cell drawing, which changes with the toggle, and a Reset. |
| Practice 2 leaked | Its setup and core fact (10000000000000001 stored as 10¹⁶) are printed by the rounding programme. Changed to 36028797018963971 = 2⁵⁵ + 3, which rounds down (gap 8) without a tie. |
| Practice 9 leaked | §9's body used the same voltages, budgets and millivolt conversion. Changed to 2×10⁻⁹ V vs 2.5×10⁻⁹ V with absolute budget 10⁻⁹ V, where the absolute budget decides and forgetting to convert it flips the decision. |
| Practice 6 could not run as written | The refinement programme rejected exponents above 24, so "run at 2⁻²⁵" raised ValueError instead of reaching the singular-factor check the solution describes. The guard is now 8..30, and the output is unchanged. |
| Generator out of sync | `scripts/generate-conditioning-stability-examples.py` still held the 11 September programmes, while the generated file had 15 hand-edited entries. Each programme now lives in `scripts/conditioning-stability-programmes/<id>.py`, with `programmes.json` holding the order, title and question. The generator reads them, black-formats them (asserting the AST is unchanged), executes them and writes LF output. Its first run reproduced every recorded output; black reformatted the code of four hand-written programmes (formats, variance, summation, mixed-precision) without changing their AST or output. Regeneration is idempotent. |
| Raw markup | The cancellation question read "x = 2^-54", and practice 7's hint used a raw caret. Both now use superscripts. |
| Geometry | CS11's tree height now follows its depth; the five-input tree's leaf labels had been clipped. CS08's ε = 0 message is shortened, because it ran into the x₂ axis label. CS15: the "0" step tick was removed (it touched "−0.01") and the plateau label moved off the stems. CS06's wall label moved clear of the wall line. |
| Colour | CS04's fraction segments were amber at 55% opacity, which reads as olive-brown on the dark background. They are now solid amber. |

## Checks run (closing pass)

- **Programmes:** `programmes-r3.mjs` re-executes all 15 programmes (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0) and compares them with their recorded outputs: 15/15 match.
- **Numbers:** `numbers-r3.py` recomputes every stated number and confirms the text is present in the source: 91 claims, 0 failures. That count includes the practice 2, 6, 9, 10 and 12 answers. Practices 6 and 10 were computed by running modified copies of the refinement and report programmes.
- **Leaks:** `leaks-r3.py` checks 61 practice-specific answers and inputs against six surfaces: the body before §10, drawings, labs, models (comments removed), programme code and programme outputs. Result: 0 hits. The values that recur with an unrelated meaning are listed in the script.
- **Browser:** `browser-check-r3.cjs`, on a fresh private build (`dist-conditioning`, 127.0.0.1:5840), at 1280, 390 and 768 px with 200% text. For each layout:
  - all 21 figures are present;
  - no console or page errors, and no page-level horizontal overflow;
  - no overlapping or clipped SVG text and no mark outside its drawing, both in the static drawings and in all **110 lab states**. The sweep tries every combination of each lab's controls; every reset restores the default;
  - no raw `_ ^ { }` in learner prose (code blocks and typeset KaTeX excluded);
  - no process wording, and no practice answers before §10;
  - the new text renders.
- **Screenshots opened:**
  - phone: CS01, CS02, CS03, CS04, CS05 swept, CS05a, CS07, CS10, CS13, CS14, CS14a, CS15 and CS16;
  - desktop: CS10b, CS12 and CS15 swept;
  - 768/200%: CS06, CS08 at ε = 0, CS09, CS10b and CS15b.

  The pre- and post-fix captures were compared for CS04, CS06, CS11 and CS15.

## Open findings and limits

- Tables inside CS04, CS07, CS11 and CS14a scroll sideways within their own region on phone; the page does not.
- SVG labels are sized in px, so they do not grow with 200% text. This is the same as the other math lessons.
- Three revision-2 files are no longer imported: `ConditioningStabilityLabs.jsx`, `conditioning-stability-labs.css` and `conditioning-stability-models.js`. Whether to keep or remove them is the user's decision. The historical `scripts/verify-conditioning-*.py` and `scripts/freeze-conditioning-author.py` belong to revision 2 and were not run.
- No screen-reader pass was done.

## Reviewer reading list

1. design-r2.md, then design-r1 §2–§6.
2. `src/learn/data/topics/conditioning-stability-numerical-analysis.jsx`: all sections, especially §2 Deeper, §3's shift and variance, §6 Deeper, §7 Deeper and the practices.
3. `ConditioningReadingDrawings.jsx`, `ConditioningReadingLabs.jsx`, `conditioning-reading-models.js` and `conditioning-reading.css`.
4. `scripts/conditioning-stability-programmes/` and the generator.
5. `numbers-r3.py`, `leaks-r3.py`, `programmes-r3.mjs` and `browser-check-r3.cjs` in this folder.

## Stage-5 corrections (independent-review-r3.md)

Each finding of [the independent review](independent-review-r3.md), with its resolution and the check that confirms it. Evidence is in `runtime-author-r3/correction/`.

| Finding | Resolution | Check |
| --- | --- | --- |
| **M1** CS05 printed "relative error 0" | The models now export `formatSignificant`, which writes significant digits with ×10 and superscripts and never rounds a nonzero value to 0. The CS05 label and readout use it. The readout also gives the error in units of u when the error is below 0.01, and says "agrees exactly" only when the error is exactly 0. | New `lab-readouts-r3.mjs` checks all 60 CS05 states and 7 formatter cases: 0 failures. Captured readouts: 4.94×10⁻¹⁶ (k = 1, about 4.4 u), 2.33×10⁻¹⁰ (k = 30), 1 (k = 52 and 54). |
| **M2** CS08 had unlabelled lines and unequal scales | Both axes now use 150 px per unit over [0.4, 1.6]. Each line is labelled outside the box with a leader line, and the labels are stacked at least 14 px apart because the lines nearly coincide: "row 1: x₁ + x₂ = 2", "row 2 as read" (shown as "= row 1" at ε = 0) and "row 2 + Δb₂". Row 2 as read is also drawn dash-dot. The (1, 1) dot is hidden at ε = 0. The drawing is 390 units wide to fit the labels. | Sweep: no overlap or clipping in any of the 35 CS08 states per layout. Screenshots at ε = 1/16 (phone), 1/2 (desktop) and 0 (768/200%). |
| **M3** CS07 lacked the second rounding source | Added a strip below the bars, one row per value: the exact square (pale ring) and the stored square (amber dot) on the binary64 grid near 10¹⁸ (gap 128), each labelled "off by −16 / −49 / −41 / exact". The values come from the new `storedSquares` model, computed with BigInt. The prose now says Python's compensated built-in `sum` also returns 0. The deviation bars are pale (they are data, not results). | `storedSquares` gives −16, −49, −41, 0, matching `numbers-r3.py`'s Fraction computation. A new claim checks that built-in `sum` returns 0. Phone screenshot. |
| m1 CS09 scale | `sOut` now maps 33/256 to 60 px, the same length that `sIn` uses for 1/256, so "33 times smaller" is exact. | Source. |
| m2 CS03 bars clipped | Bar heights are logarithmic from 1/64 to 1/2, with no cap. The caption says so. While checking it I also found and fixed "among subnormals it grows toward 1": the maximum is 1/2, at the smallest subnormal 1/32. | Phone screenshot; sweep geometry clean. |
| m3 practice 7 indexing | The hint now numbers the disturbances j = 1…6 in the order they are added: the j-th is (−1)ʲ⁻¹/40 and is multiplied by (1/3)⁶⁻ʲ. This agrees with the solution's −91/4860. | `numbers-r3.py` (−91/4860). |
| m4 stochastic rounding | It now rounds to each neighbour with probability proportional to its closeness, up with probability equal to the distance from the lower neighbour divided by the gap. | Source. |
| m5 §4 measures | Now reads "sixteen times the reading change of 1/256". | Claim in `numbers-r3.py`. |
| m6 undefined terms | *Significand* is defined where four significant bits are introduced, and *binade* at its first use. m̂ is defined in §7 ("Adam's step is m̂/(√v̂ + ε) …"). | Source. |
| m7 measurement uncertainty | §1 now says the data link also carries measurement uncertainty. | Source. |
| m8 undrawn correction channel | Reworded: the readout shows where Neumaier's separate correction ends. | Source. |
| m9 practice 11 repeated Entropy §7 | New logits (50, 51.5, 47, −∞): s ≈ 1.234239, log-sum-exp ≈ 51.710455, softmax (0.18078, 0.81022, 0.00900, 0), stored in float16 as 51.71875 = 1655/32 with error 0.0083. | `numbers-r3.py`; leak needles updated. |
| m10 practice 5 leak | `[1.0, −1.0]` removed from the summation programme. | `leaks-r3.py` now includes that input: 0 hits. |
| m11 narrow tables | The CS11 table uses the drawing's compact labels (2⁵³ + 4, 10¹⁶), so it fits on phone. CS04 has five columns instead of six (significant bits are shown by the bars) and compact largest values. CS14a has three columns, with the notes merged into the float16 cell. On phone, CS04's fifth column still needs a sideways scroll inside its own region (recorded limit). | Phone screenshots. |
| m12 CS04 last column | Numeric thresholds for FP8: ln 57344 ≈ 10.96, ln 448 ≈ 6.10. The infinity and NaN behaviour moved to the caption. | `numbers-r3.py` claims 10.9568 and 6.1048. |
| m13 colour roles | Lost table values (`.cs-td-lost`) use grey hatching instead of amber. CS07's deviations are pale. CS10b's scaled cells use the cyan dashed comparison style. CS14's update arrow is a plain process link. CS16's τₕ and rₕ are dotted residual connectors. CS14a's lost quantities are grey rings. CS15b's second component has rings and a thicker stroke, and the caption says it never exceeds 1. The low-alpha amber fills that rendered dark brown are replaced by the cell background with an amber outline. The CS02 band is a pale tint. | Screenshots; no green or olive. |
| m14 cancellation programme | It prints the stored 1 + x and √(1 + x) (hex) for each input, so it answers its own question, and prints the x = 0 reference as 0. | `programmes-r3.mjs`: 16/16 match. |
| m15 CS12 provenance | New learner programme `summation-growth` (seed 20261018) reproduces every CS12 bar: 0.0596, 3.686×10⁻⁴ (λ = 6.183), 1.268×10⁻⁶ = 21.3 u, 1.704×10⁻⁸. It runs after the drawing in §6 Deeper. | `programmes-r3.mjs`. |

**Checks after correction:**
- **Generator:** regenerated twice, byte-identical (16 programmes).
- **Programmes:** `programmes-r3.mjs` 16/16.
- **Numbers:** `numbers-r3.py` 95 claims, 0 failures.
- **Leaks:** `leaks-r3.py` 63 needles × 6 surfaces, 0 hits.
- **Lab readouts:** `lab-readouts-r3.mjs` 0 failures.
- **Browser:** `browser-check-r3.cjs` now takes an optional layout argument and was run once per layout on a fresh `dist-conditioning` build whose bundle contains the final caption text. At 1280, 390 and 768/200%:
  - 21 figures present;
  - no errors and no page overflow;
  - no geometry problems in the 110 lab states;
  - no raw markup, process wording or practice leaks;
  - every reset restores its default.
- **Cleanup:** the server was stopped and port 5840 confirmed free, with no orphaned node process. `dist-conditioning` was deleted, and there is no `__pycache__` under `public/` or the programmes folder.

**Still open (limits, not findings):**
- CS04's last table column needs a sideways scroll inside its region on phone.
- SVG labels do not grow with 200% text.
- No screen-reader pass was done.
- The unused revision-2 files listed above remain for the user's decision.
