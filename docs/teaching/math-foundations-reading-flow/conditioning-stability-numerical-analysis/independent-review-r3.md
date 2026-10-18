# Independent review r3 — Conditioning, Stability & Numerical Analysis

Stage 4 review of revision 3, by an agent that authored neither the design nor the content. I read the lesson source only. The only file written in the repository is this record. Scratch work and screenshots are in the session scratchpad under `conditioning-review/`.

**Inputs.** I read:
- the skill: `SKILL.md` (decisions and the 15 failure modes), `references/review.md` (including the learning-experience checklist), visuals-and-labs and teaching;
- `visual-vocabulary.md`;
- the design records: design-r1, design-r2 and independent-design-review-r1 with Closure r2;
- the author record `reading-flow-revision.md`;
- the full lesson source: the topic JSX, `ConditioningReadingDrawings.jsx`, `ConditioningReadingLabs.jsx`, `conditioning-reading.css` and `conditioning-reading-models.js`;
- `conditioning-stability-examples.js`, the 15 programmes with `programmes.json`, and the generator;
- the author's `numbers-r3.py`, `leaks-r3.py`, `programmes-r3.mjs` and `browser-check-r3.cjs`.

**Environment.** Python 3.12.8 (MSC v.1942, x64), NumPy 2.4.4, SciPy 1.16.2, ml_dtypes 0.5.3, PyTorch 2.6.0+cu124 and black 25.9.0. These are already installed outside the repository; I installed nothing. The browser was Edge through Playwright from `C:/Users/ronak/projects/career-ops/node_modules/playwright`.

## Checks I ran

| Check | Result |
| --- | --- |
| `python -B numbers-r3.py` | 91 claims, 0 failures |
| `python -B leaks-r3.py` | 61 needles × 6 surfaces, 0 hits |
| `node programmes-r3.mjs` | 15 programmes, 0 differences |
| Generator, run twice into scratch from a copy whose only change is `OUTPUT` | Both outputs are byte-identical to each other and to the repository's `conditioning-stability-examples.js`. Generation is deterministic, and no `__pycache__` was left behind. |
| Independent recomputation (`conditioning-review/indep.py`, `ref14.py`) | See "Verified clean" below |
| Build: `npx vite build --outDir dist-conditioning-review` | Built. I grepped the new text in the bundle to confirm the build is current. |
| Serve: `vite preview --port 5854 --host 127.0.0.1` | Port 5854 was free on both 127.0.0.1 and ::1 beforehand. |
| `browser-check-r3.cjs`, my own run | No missing figures, no geometry problems, no errors, no raw markup, no process wording, no practice leaks, no page overflow, new text rendered, all six resets restore. Its four "joinedWords" are false positives: a table caption run into its header, and "LeVeque". |
| My own lab-state capture (`states.cjs`) at 1280, 390 and 768 px with 200% text | CS02 at 17/16, 19/16 and 3.3; CS05 at k = 1, 30 and 53; CS08 at ε = 1/2 with Δb₂ = −3, and at ε = 0 with Δb₂ = 0; CS10b on; CS11 reordered; CS15 pulse and alternating. Readouts are recorded and screenshots inspected. |
| Teardown | I stopped the preview. The orphaned `node vite preview` process (PID 37880) survived the task stop, so I killed it after confirming its command line. Afterwards netstat showed no listener on :5854, and `dist-conditioning-review/` was deleted. |

**Screenshots I looked at:**
- desktop: CS01, CS02, CS03, CS04, CS05, CS05a, CS06, CS07, CS08, CS09, CS10, CS11, CS12, CS13, CS14, CS14a, CS15, CS15b and CS16;
- phone: CS05 swept, CS06, CS08 swept, CS11 and CS14a;
- 768 px with 200% text: CS04, CS09, CS10 and CS11 swept;
- the non-default states listed above.

## Findings

### Material

**M1. Correctness and runtime: lab CS05 reports "relative error 0" for almost every k.**
- *Where.* `ConditioningReadingLabs.jsx:80` (the in-drawing label) and `:98` (the readout). Both use `fmt(p.directError, 3)`, which calls `flowNumber` → `toFixed(3)`.
- *Evidence.* The direct path's real relative error is:

  | k | Real relative error |
  | --- | --- |
  | 1 | 4.9e-16 |
  | 26 | 3.7e-9 |
  | 30 | 2.3e-10 |
  | 52 | 1, after √(1+x) rounds to 1 |

  `toFixed(3)` prints 0 for anything below 5e-4. So at k = 1–51 the drawing reads "relative error 0". The readout says "differs from the rationalized one by a relative 0: the subtraction exposes the rounding of √(1 + x)". I captured this at k = 1 and k = 30 at all three layouts.
- *Consequence.* This contradicts §3 ("the direct path loses more as x shrinks"), and it is a printed number that no check computes (failure mode 13). The author's sweep counted 60 distinct readouts, so it could not notice.
- *Fix.* Format with significant digits (`toExponential(2)`, written with ×10 and superscripts). Print "0 (agrees exactly)" only when the error really is 0. Consider stating the error in units of u.

**M2. Learning experience: the ill-conditioned geometry (CS08) has unlabelled lines and unequal axis scales.**
- *Where.* `ConditioningReadingLabs.jsx:112–137`.
- *Evidence.*
  - Three lines are drawn: the first row (pale), the second row as read (the same pale at 75% opacity) and the second row after Δb₂ (cyan dashed). None carries a label.
  - At ε = 1/16 all three nearly coincide (desktop CS08). At ε = 1/2 the two second-row lines overlap, and only opacity tells them apart from the first row.
  - The scales differ: x runs over 290 px per unit, y over 170 px per unit. The vocabulary requires equal physical scales because a drawn angle is a claim.
  - At ε = 0 with no crossing, the pale (1, 1) dot is still drawn.
- *Consequence.* This is the core figure of §4, and of the lesson. A reader cannot tell which line moved (checklist item 11; vocabulary: "label every part where it appears").
- *Fix.*
  - Put an endpoint label on each line: "row 1: x₁ + x₂ = 2", "row 2 as read" and "row 2 + Δb₂".
  - Use equal x and y scales.
  - Hide the (1, 1) dot when ε = 0.

**M3. Learning experience: CS07 does not draw the accepted design's second rounding source.**
- *Where.* `ConditioningReadingDrawings.jsx:238–264`.
- *Evidence.*
  - design-r2 row 10 says "CS07 shows both rounding sources", and design review M2 asked for that drawing: the shared offset plus the low bits each stored square loses.
  - The drawing shows only 10⁹ + vᵢ bars and the Welford table. The squares and their offsets (−16, −49, −41, 0 against a gap of 128) appear only in the caption and prose.
  - Prose line 95 gives the float64 loop (−170.67) and `fsum` (0). The design's third row, built-in `sum` (0.0), is absent, although it is what a learner writing `sum(x*x for x in xs)` gets.
  - The author record does not list this as a departure.
- *Fix.*
  - Add a second strip to CS07: each stored square against the exact square, with the gap of 128 marked. This could reuse CS05a's lost-bit hatching.
  - Add one clause on built-in `sum`.
  - Or record the departure, with a reason.

### Minor

1. **Correctness: CS09's caption gives the wrong scale ratio** (`Drawings:274–279`). It says the right panel is "drawn to a scale 33 times smaller", but `sIn` maps 1/256 to 60 px and `sOut` maps 33/256 to 72 px, a ratio of 27.5. The phrase "parallelogram 33/256 long" gives the half-extent in the ∞-norm. Fix either the scale or the words.
2. **Correctness: CS03 clips its tallest bars** (`Drawings:119, 133`). The half-gap bars are capped at y = 96, so the smallest subnormal (0.5) and 1/16 (0.25) are drawn at the same height. Rescale, or mark them as broken bars.
3. **Correctness: practice 7's hint uses different indexing from the body** (`topic:237`). The body indexes disturbances from d₀ (e₂ = q²e₀ + qd₀ + d₁). The hint gives "step k … (−1)ᵏ⁻¹/40", which under the body's indexing makes d₀ = −1/40, the opposite of the task's "starting with +1/40". This is design note 1 coming back through the index. Write "the j-th disturbance, j = 1…6, is (−1)ʲ⁻¹/40", or use dₖ = (−1)ᵏ/40.
4. **Correctness: the stochastic-rounding wording is inverted** (`topic:179`). "Rounds up or down at random in proportion to the distance" should say the probability of rounding to a neighbour is proportional to its closeness: P(up) = (x − lower)/gap.
5. **Correctness: §4's amplification statement mixes measures** (`topic:101`). "Relative change in the answer is 1/16, sixteen times the reading change" compares a relative answer change with the absolute reading change 1/256. Relative to ‖b‖∞ the reading change is 1/528, so the factor is 33. Say "sixteen times the reading change of 1/256".
6. **Learning experience: terms are used before they are defined.**
   - "binade" (`topic:52`, CS03 caption) is never defined.
   - "significand" (`topic:48`, and the CS02 readout) is not defined, while the text has said "significant bits".
   - m̂ (CS14a's table and caption, `Drawings:385, 399`) is never defined; the §7 prose defines only v, v̂ and ε.
   - Fix: one clause each.
7. **Learning experience: CS01 has no place for measurement uncertainty.** §1 defines the data link as storage/representation, from the recorded intended data to the stored data. Yet §7 (`topic:166`), §9 (`224, 232`) and CS13's "better measurement" put reading uncertainty on "the data link". Add one sentence in §1: the recorded readings may themselves differ from what a perfect instrument would give, and that uncertainty also counts on the data link. Alternatively, rename the links.
8. **Learning experience: the summation prose describes a channel that is not drawn** (`topic:154`). Neumaier's correction is "drawn as the second channel in the table above", but lab CS11 draws no correction channel. Only its final value appears, in the readout. Reword, or add a correction row under the naive fold.
9. **Learning experience: practice 11 repeats Entropy §7's worked example.** The shifted logits {0, −2, −4} give log s = 0.142932 and the softmax 0.86681, 0.11731, 0.01588, which is exactly what `EntropyReadingLesson.jsx:399` computes. The masked entry and the float16 storage part are new; the core is not. Change the logit gaps, for example to (50, 51.5, 47).
10. **Leak: practice 5's second part.** Its input [1.0, −1.0] and its outcome (every method 0, condition `None`) are printed by the summation programme. `leaks-r3.py` does not search for that input. The stakes are low because the answer is conceptual. Drop the case from the programme, or accept and record it.
11. **Rendering: tables hide key columns on narrow layouts.**
    - At 390 px and at 768 px with 200% text, CS04, CS11 and CS14a scroll sideways inside their own region. CS11 then hides the "error" column, which is the point of that table, and CS04 hides the range and overflow columns. (The author listed the scrolling as an open limit.)
    - CS11's table prints 16-digit integers while its drawing writes 2⁵³ + j. Use the compact labels in the table as well; it would then fit.
12. **Rendering: CS04's last column carries notes.** The column headed "exp(z) overflows for z above" holds notes in the FP8 rows. Give ln 57344 ≈ 10.96 and ln 448 ≈ 6.10, and move the infinity/NaN notes into their own column or the caption.
13. **Colour roles.**
    - Amber, the selected or result colour, is also used for wrong or lost values (`.cs-td-lost`), for input deviations in CS07, and for the changed cells in CS10b.
    - Cyan dashed, the comparison style, is used for CS14's update arrow and for CS16's τₕ and rₕ, where the vocabulary prescribes dotted lines for residuals.
    - CS15b's cyan stems (at most 0.5 on a 0–10 axis) are barely visible.
    - No green or olive appears anywhere. CS04's exponent segment renders as slate grey-blue (#5f7579). The low-alpha amber fills (cell band, changed cells, result bits) render as dark brown (≈ #342e21) under a solid amber stroke.
14. **Programme: the cancellation programme does not answer its own question.**
    - Its question asks "which intermediate first loses the increment?", but the programme prints only the final values; add the stored 1 + x and √(1 + x).
    - It prints the x = 0 reference as `0.000000000000e+12`.
15. **Provenance: CS12 cannot be reproduced by the learner.** The million-term data behind CS12 (seed 20261018, observed errors 1.268e-6 and 1.704e-8) are computed only in the author's `numbers-r3.py`, not in a learner-runnable programme. The values check out.

## Assessment by axis

### A. Correctness: every accepted-design correction is present and correct

| Item | Status |
| --- | --- |
| Compensated `sum` | Uses float literals. The 3.12 Neumaier statement is correct. Measured: `sum([2**53, 1.0, 2**-53])` gives 2⁵³ and `fsum` gives 2⁵³+2. The int-mixing caveat is stated as measured on 3.12.8 (I measured 0). The naive fold gives 2⁵³ on [2⁵³, 1.0×4]. |
| Variance | The loop gives −512/3 and `fsum` 0; the built-in `sum` (0.0) is the missing third row of M3. Stored-square offsets −16, −49, −41, 0; Welford M₂ = 0, 4.5, 42, 90; two-pass 30. |
| Adam ε | Correctly conditional on a float16 optimizer. In PyTorch 2.6, Adam on float16 parameters gives −inf for a gradient of 1e-4 and NaN for a zero gradient, with v stored as 0. In float32 the weight becomes 0.999000072. CS14 shows the remedy and CS14a the failure. |
| Practice 13 | Solvable as two parts: k from 6 to 10 works for 2⁻²⁰; nothing works for 2⁻³⁰. |
| CS01 order | Five nodes, with only the forward arc in §1 and the backward arc in CS01b after backward error is taught. |
| float16 range in core | ln 65504 = 11.0899; 88.72 for float32 and bfloat16; 709.78 for binary64. |
| CS05a | Uses the unbounded toy format: 35/32 → 9/8, √(9/8) = 1.0607 → 1, the rationalized path gives 3/64, the exact value is 0.045825. |
| Δb₂ notation | Used throughout. |
| Six non-blocking notes | All closed except the sign wording (minor 3), which persists through indexing. |

**Paper attributions.** I checked both against the papers myself.
- **Micikevicius et al. 2018:** the text I extracted from the arXiv PDF covers the FP32 master copy, FP32 accumulation of dot products, FP32 reductions for batch-normalization statistics and softmax, and skipping an update on overflow. It says nothing about optimizer-state precision. The lesson's credit to PyTorch for float32 optimizer state is correct.
- **Higham & Mary 2019:** I checked the statements against the MIMS EPrint PDF. Model 2.1 takes the rounding errors to be independent random variables of mean zero, and the paper says the model is "clearly not always realistic". Q(λ, n) = 1 − n(1 − P(λ)) gives 1 − 2n·exp(−λ²(1 − u)²/2). λ = 6.183 gives 3.69×10⁻⁴. The observed error is 1.27e-6, which is 21.3·u₃₂.

**Formats** (checked with ml_dtypes):

| Format | Fraction bits | Smallest normal | Largest | Other |
| --- | --- | --- | --- | --- |
| float16 | 10 | 2⁻¹⁴ | 65504 | Smallest subnormal 2⁻²⁴ |
| bfloat16 | 7 | 2⁻¹²⁶ | 3.39e38 | — |
| E4M3fn | 3 | 2⁻⁶ | 448 | 1000 → NaN |
| E5M2 | 2 | 2⁻¹⁴ | 57344 | 1e5 → inf |

Also checked:
- bfloat16 stores 300² as 90112, and its counter stalls at 256 (258 is the next value); a float16 counter stalls at 2048.
- u = 2⁻⁵³ while `eps` = 2⁻⁵². The convention sentence is correct.

**Linear algebra:**
- κ∞ = (2 + ε)²/ε, giving 1089/16 at ε = 1/16 and 4225/32 at ε = 1/32.
- The bounds 33/256 and 65/128 hold, and the corner attains the bound.
- Normwise η = 5×10⁻⁷ and componentwise η<sub>c</sub> = 1; after scaling the row, 1/2 and 1.
- The bound 2κη/(1 − κη) = 2.
- κ₂ goes from 24494.9 to 6.0×10⁸, and 3 + 2⁻⁵³ rounds to 3.
- The QR forward error κu + κ²u·tan θ against the normal equations' κ²u is stated correctly, with the full-column-rank condition.

**Other recomputed values.** All were recomputed independently:
- logsumexp 1000.4076059644444;
- the report fractions for ε = 2⁻¹⁶ and 2⁻¹⁸, and the float32 solves (0.3359375, 0.6640625) and (0.34375, 0.65625);
- practice 6 at 2⁻¹⁴: 6.51e-4, then 2.18e-11, then 0; at 2⁻²⁵, singular;
- practice 12: the one-pass float32 loop gives 0, two-pass 0.104166664, exact 5/48;
- practice 11: 1.153651, 52.142932, stored as 52.15625 (error 0.0133);
- practice 7: 91/2430 and −91/4860;
- practice 8: 7/2;
- the nonnormal sequence 10, 10, 7.5, 5, …, 0.625;
- (2ᴺ − 1)/N²;
- the isclose decisions;
- the loss scaling 6.55e-4, with relative error 2.83e-4, below u₁₆.

**Code and display.** The displayed code is the downloadable code: `RunnableExample` feeds `example.code` and `example.expected` to the same CodeBlock that Copy and Download use.

### B. Learning experience (heuristic; no learner was observed)

**Route and bridges.**
- The shared opening, prerequisites and route are good.
- The prerequisite links resolve to real section headings: Numerical Methods §2 and §6, Vectors §4, Entropy §7, Matrix Decompositions §2, §5 and §6, and ODE §10.
- Each section is bridged from the one before.
- Each figure comes before its walkthrough.
- No duplicated sentences, empty headings, author or process wording, or raw _ ^ found in the rendered text.

**Gaps.**
- The material gaps are M2 and M3.
- The term-order gaps are minor 6 and 7.
- The deep-dive ladder is complete through §2, §3, §5, §6, §7 and §8. Deeper subsections are labelled where they begin.

**Drawings.** All the canonical objects are drawn:
- the number line with its gaps (CS02, CS03);
- the rounding map (the CS02 cell band and arrow);
- amplification (CS09);
- backward-error witnesses as matrix cells (CS10);
- the cancellation strip (CS05a);
- ill-conditioned geometry (CS08, which needs labels).

**Labs.** Each lab has one or two controls, placed under its drawing, with a Reset. They show results immediately, and none asks for a prediction.

**Practice.** The practice tasks change both numbers and context. Only practice 11 has weak transfer (minor 9).

### C. Rendering

- No overlapping or clipped text, no page overflow, and no console errors at the three layouts in any of the 110 lab states.
- Visual issues: M2, and minors 2, 11 and 13.
- SVG text does not grow at 200% root size. This matches the other math lessons.

## Verdict

**Not ready until M1–M3 are fixed.** M1 is a factual error shown in the runtime, and M2 and M3 leave core figures without the labels or the mechanism the accepted design requires. The minor findings are focused copy, label and figure repairs. Everything else under A was verified clean.

**To close each finding:**
- **M1:** read CS05's readouts at k = 1, 30, 52 and 54.
- **M2:** screenshot CS08 at ε = 1/16, 1/2 and 0, at all three layouts.
- **M3:** screenshot CS07, and check the stored-square offsets against `varianceComparison`.
- **Copy fixes:** rerun `numbers-r3.py` and `leaks-r3.py`.

## Closure (18 October 2026)

**Verdict: accepted.** M1–M3 and all 15 minor findings are closed against the current source and the rendered page. The one remaining limit is that CS04's last table column scrolls sideways inside its own region on phone. I judge that acceptable: it is a labelled, keyboard-focusable scroll region, the float16 value 11.09 is also given in core prose, and the page itself does not overflow.

The safety classifier was unavailable while the author worked, so I checked the scope of the changes before anything else. Every file changed after this review belongs to the topic: the topic JSX, the two Conditioning component files, the CSS, the models file, the generated examples, `scripts/conditioning-stability-programmes/` and the topic folder. No shared component, ledger or registry was touched. The generator script is unchanged apart from the programmes it reads.

### Checks rerun (same environment as above)

| Check | Result |
| --- | --- |
| `numbers-r3.py` | 95 claims, 0 failures |
| `leaks-r3.py` | 63 needles × 6 surfaces, 0 hits |
| `programmes-r3.mjs` | 16/16 match |
| `lab-readouts-r3.mjs` | 60 CS05 states and 7 formatter cases, 0 failures |
| Generator, run twice into scratch | Both outputs byte-identical to each other and to the repository file |
| `__pycache__` | None left |
| Browser sweep | A fresh private build, `dist-conditioning-review`, served on 127.0.0.1:5854; the port was free beforehand. I ran `browser-check-r3.cjs`; its geometry, leak and process-wording checks are still all present. At 1280, 390 and 768/200%: no missing figures, no geometry problems in 110 lab states, no errors, no raw markup, no process words, no leaks, no overflow, and every reset restores its default. |

### Values I recomputed independently

- **Practice 11:**
  - s = 1.2342392;
  - log-sum-exp = 51.7104547;
  - softmax (0.18078, 0.81022, 0.00900);
  - stored in float16 as 51.71875, an error of 0.0082953.
- **CS04's FP8 overflow thresholds:** ln 57344 = 10.9568 and ln 448 = 6.1048.
- **CS05 at k = 1:** relative error 4.94×10⁻¹⁶ = 4.45u.
- **CS05 at k = 30:** relative error 2.33×10⁻¹⁰, about 2.1×10⁶u.
- **Variance:** built-in `sum` gives 0.0.
- **`summation-growth` programme** (it uses (1−u) correctly in λ and in γ̃):

  | Quantity | Value |
  | --- | --- |
  | Deterministic bound | 0.0596 |
  | Probabilistic bound | 3.686×10⁻⁴ (λ = 6.183) |
  | Naive loop | 1.268×10⁻⁶ = 21.3u |
  | NumPy pairwise sum | 1.704×10⁻⁸ |

- **CS07 strip:** the stored-minus-exact offsets −16, −49, −41 and 0 are drawn on the correct side of each exact square.

### What I looked at

**Screenshots:**
- CS05 at k = 30, which now reads "relative error 2.33×10⁻¹⁰";
- CS08 at ε = 1/2 with Δb₂ = −3 (desktop), at ε = 1/16 (phone) and at ε = 0 (768/200%);
- CS07 on desktop and phone;
- CS03, CS04 (phone), CS09, CS10b on, CS11 reordered (768/200%), CS14, CS14a (phone) and CS15b.

**CS08 is fixed:**
- equal x and y scales;
- three stacked endpoint labels with leader lines;
- row 2 as read drawn dash-dot;
- the (1, 1) dot hidden at ε = 0.

**Colour.** The lesson uses only the vocabulary hues: amber, pale, cyan, greys and the dark backgrounds. There is no green or olive.

**Prose.** The new sentences read correctly: significand, binade, m̂, measurement uncertainty on the data link, stochastic rounding by closeness, "sixteen times the reading change of 1/256", and practice 7's j-indexing.

**Remaining nit (not blocking).** CS09's caption still calls the parallelogram "33/256 long", which is its half-extent in the ∞-norm.

### Teardown

I stopped the preview and killed the two orphaned `vite preview` node processes, after matching their command line to `dist-conditioning-review`. netstat then showed no listener on :5854, only TIME_WAIT entries. `dist-conditioning-review/` is deleted.
