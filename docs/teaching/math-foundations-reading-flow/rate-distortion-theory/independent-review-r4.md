# Rate–Distortion Theory: independent review of revision 4

17 October 2026. Stage 4 (independent review). I did not write this lesson. This was a read-only review: no lesson source, ledger, registry or shared file was changed. The earlier reviewer stopped after a failed build attempt (another author's in-progress `DivergenceReadingElements.jsx`; it parses now). Their scratch contained only `build.log` and a `gen-before/` snapshot. There were no findings to build on, so everything below was redone.

**Source reviewed** (HEAD `f5dffa5e`, uncommitted working tree; sha256 prefixes):
- `RateDistortionReadingLesson.jsx` 233c4344292053a5
- `RateDistortionTheoryDrawings.jsx` 3dd985331b3d0822
- `RateDistortionGaussianDrawings.jsx` 4709ab70ed62a61c
- `RateDistortionBinaryDrawings.jsx` 2462fc8a5ee38fab
- `RateDistortionCodecDrawings.jsx` cc6908349404e5df
- `RateDistortionPrimitives.jsx` 26bc9dfe1412f6ee
- `rate-distortion-reading.css` f65ad6e6fecde2c6
- `rd_finiteOptimizer.py` c8d39b15bbb6287d
- `rd_highResolution.py` 30a0e31d2e7831fc

All line numbers below are in `src/learn/components/lesson-labs/RateDistortionReadingLesson.jsx`.

## What I ran

**Programmes.** I copied all 13 runnable programmes to scratch and ran them with `python -B` (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, zlib 1.3.1).
- 12 of the 13 outputs match their `.stdout.txt` exactly.
- `penguins_quantization` differs only in the printed zlib version line (1.3.1 here vs 1.3.2 recorded). The byte counts are identical.
- No `__pycache__` was left under `public/`.

**Practice code.** I compared the 4 inline practice `CodeBlock`s with `rd_practice.py`. Every function body is contained verbatim; the only difference is that the file defines `CODEBOOK` earlier.

**Remote code.** The other displayed code is loaded by `RemoteCodeBlock` from the same public files, so it is identical to the downloads by construction.

**Prose numbers.** `check-prose-numbers-r4.py` passes 31/31. I also recomputed these independently, in my own NumPy implementation of Blahut–Arimoto (BA) and by hand:
- **Three-level BA example:** first-step gap .4383; 148 updates to 10⁻⁹ and 168 to 10⁻¹⁰ (counting marginal updates after the first Gibbs step); final score .8889; locked scores 3.95 and 51.226; locked gap 5.679.
- **Practice 12:** every number (q, r, g, D, I, bounds and gap).
- **Binary examples:** D23 rows (.941, .059)/(.5, .5); D27 ln Zᵢ and f/ln2 = 1.0364; D04 four-entry p=.2 error .10667.
- **Gaussian and allocation:** D12 symmetric MI .35775; D14 λ=5 optimum D=1/33; D35 rates.
- **Practice and bitstreams:** all practice 1, 3, 7, 9, 11, 13 and 15 values and hex strings; the §8 header and payload bytes; penguin bits per value.
- **Quantizer bounds:** the uniform-source SLB/upper values and the quarter-bit identities.

**Browser.**
- **Build:** `vite build --outDir dist-rd-review`. Generated metadata was not changed by the build.
- **Server:** `vite preview` on 127.0.0.1:5847, after confirming that 127.0.0.1 and ::1 were both free.
- **Browser and layouts:** Playwright with Edge, at 1280×900, 390×844 and 768×1024 with 200% root text.
- **Captures:** all 49 figures at each layout (147 captures). There were no page errors or console errors. Document width equals viewport width at all three layouts.
- **Non-default lab states,** captured at each layout:
  - D04: four-entry code at p=.2, empty-codebook refusal, p=0.
  - D12: fair source at .25 with the cell selection moved, p=0, budget beyond threshold.
  - D14: p=.2 with λ=0, λ=5, non-numeric entry.
  - D31: D>v, D=0 with x=−6, v=0.
  - D34/D35: 4/1 at 1.5, budget 12, budget .5.
  - D39: every rule, prevalence .9.
  - D40: multiplier 10, then λ=.5.
  - D41/D42: every select option.
  - D47: End, 20 steps, locked start at End.
- **Inspected:** I opened about 45 captures: desktop D01, D02, D04, D12, D14, D15, D16, D20, D23, D26, D27, D31, D46, D47, D48, D49; phone D34, D47, D48, D49; 768/200% D35, D46, D48, D49; and the D04, D12, D14, D31, D39, D40 and D47 states.
- **Cleanup:** the server was stopped (netstat shows no listener) and `dist-rd-review` was deleted.
- **Scratch:** `…/scratchpad/rd-review/` (`probe.json`, `states.json`, `shots/`, `states/`, `prog/`).

## Findings

### Correctness

**C1 (material). The prose promises output that the programme does not print (line 331).**
- **What the page says.** Line 329 walks through the three-level example: 148 updates, score .889, locked (1,0,0), gap 5.68, scores 3.95 and 51.2. Line 331 then says "The complete scratch programme prints the same two experiments."
- **What the programme prints.** `rd_finiteOptimizer.py` runs the fair-binary λ=2 case. Its output is `positive … (0.2, 0.278072, 0.678072, 0.678072, 0.0)` and `missing output … (0.5, 0.0, -0.087463, 1.0, 1.087463)`.
- **Consequence.** A learner comparing the output with the paragraph above finds none of the stated numbers.
- **Fix.** Either point the sentence back to the fair-binary D24/D26 pair (and say its locked gap is 1.087), or extend the programme with the three-level runs.

**C2 (minor). The non-Gaussian upper bound relies on a fact the lesson never teaches (line 495).**
- **The step.** "no input of that power carries more information through such a channel than a Gaussian one" is the Gaussian-channel capacity bound. Mutual Information teaches only the binary symmetric channel's capacity.
- **Fix.** Derive it from max-entropy, which §6 already taught: I = h₂(Y)−h₂(N) ≤ ½log₂(2πe·Var Y) − ½log₂(2πe·D(1−D/v)), with Var Y = v−D.
- **The result itself is correct;** I rechecked the algebra.

**C3 (minor). The operational theorem has only one distortion criterion.** It is stated for average (expected) distortion only (lines 223, 245), and the conditions given there are right. Excess-distortion (P(d>D)→0) formulations are never mentioned, although the §2 alarm discussion motivates them. One sentence noting that the same R(D) holds under the excess-distortion criterion for finite alphabets would complete the specialist rung.

**C4 (minor). Small text slips.**
- D14 at λ=0 prints "slope −0 bits per distortion unit".
- D31 at D≥v still labels its sentence "Backward interior law".
- D39's cell buttons are named "Select X0, -1", which mixes an index with a sign value.

### Learning experience

**L1 (material). The core lesson solves most practice tasks in advance.** Checklist item 8 is not met. In each case the exercise uses the same numbers and the same context as the core text:
- **Practice 1:** line 47 says "Adding 001 and 110 gives the four-entry code of practice 1", and the D04 lab then shows rate 2/3 and error 1/6.
- **Practice 6:** this is D24 and line 291, with the same fair λ=2 locked (1,0) and the values .5/0/1 vs .678.
- **Practices 7 and 13:** line 467 already states "variances 4/1 at total budget 1.5 allocate .75/.75 and need 1.415037499 bits".
- **Practice 8:** the D39 "Three rules" table lists copy-source MSE 0 and MI 1.
- **Practice 11:** D17 uses the same .1/.3 mixture, with D=.2 and I=.278.
- **Practice 15:** D46 prints the entire answer. It has the same AAAABBCD and the same two books, with H 1.75, cross-entropy 2.625, 14/21 payload bits and hex `000000080adc` / `00000008db6fe0`.

**Fix.** Change the practice numbers or the context (or the core examples), keeping one reproducible exact-value exercise. Remove "of practice 1" from line 47.

**L2 (minor). Figures D15, D16, D20 and D23.** I judged each of the four figures the author flagged:
- **D15:** a table is a reasonable way to count words. An acceptable alternative would be bars of count × per-word probability.
- **D16 (failure mode 15):** a "↓" sentence list that repeats the prose inequality chain at lines 201–221. Its first step repeats the chain caption ("J → deterministic decoder → reconstruction block X̂ⁿ" appears twice). It also shows the convexity/Jensen step before that step is taught at lines 211–219. **Fix:** keep the drawn chain (message boxes and coloured X̂ᵢ cells), delete the step list, and draw the Xᵢ↔X̂ᵢ pairing instead of the position table.
- **D20:** the cost table is the correct cell-grid form. The 3-step arrow list is decorative, and its "I_bits(p,q)" is raw notation.
- **D23:** mostly a step list. The ruler of "I_nat+sD" vs the auxiliary value is useful; a two-block alternating diagram (q-step, r-step) would teach the separation better.

**L3 (minor). The three-level example is introduced only by a table caption.** D20's caption is its first appearance (line 251). The surrounding prose (lines 249, 253) never names its values, yet line 309 refers back to "the three-level example from the start of this section". The values are first spelled out in prose at line 325. **Fix:** add one sentence after D20 that walks through its table.

**L4 (minor). Duplicated control rows.**
- D34 and D35 each carry the same three inputs and Reset, bound to one shared state.
- D41 and D42 both have a "Selected source block" select.
- The author record's claim "No lab has more than three" does not match the page: D04 has 8 toggles, p and Reset; D12 and D39 have 4 cell buttons plus inputs and Reset.

**L5 (minor). The same colour means different things.**
- **D47:** lavender is the X̂=3 column, the gap curve and the lower bound; amber is X̂=0 and the achieved objective.
- **D02 to D04:** flow colours follow the index slot, not the codeword. In D02, 111 is lavender; in the four-entry state, blue is 001 and 111 is pink, while §1 says blue means bit 1.
- Labels keep every view readable, so these are not blocking. A short local note, or neutral bound markers in D47, would fix them.

**L6 (minor). Wording.**
- Line 37: "The codebook lab after the next figure" — D04 *is* the next figure.
- D31 detail: "multiply an axis coordinate by 1 source units".
- Line 623 refers to the Information Bottleneck lesson without linking it.

### Rendering

**R1 (minor; failure mode 9). D48 labels are clipped at 768 px with 200% text.** In the staircase panel the marker label is cut at the right edge ("x=1.3 -" instead of "x=1.3 → 1"). In the gap plot the "Δ=2" label loses its Δ at the left edge. Desktop and 390 px are fine. The author's 768/200% captures did not include D48.

**R2 (minor). D49 tick labels at 390 px.** The tick labels "0" and "0.477" collide.

**R3 (minor; already in the author's open findings). Internal scrolling.** Many figures contain internally scrolling tables: 25 at phone width and 36 at 768/200%. Examples are D46's "Four named quantities" table and D34's table, where the "Retained variance" and "Rate bits" columns are hidden. D04 at 768/200% shows the scroll cue even though its table fits.

## Verified clean

- **Correctness of the core results.** I checked each of the following against the lesson:
  - R(D) definition, endpoints D_min/D_zero, monotonicity, convexity proof via joint KL convexity, and D(R) naming.
  - Bernoulli R(D)=H₂(p)−H₂(D) for D<min(p,1−p), with zero beyond; the backward construction r=(p−D)/(1−2D); the support-line D_λ=1/(1+2^λ).
  - Converse chain, including the iid condition and the ceiling vs cardinality rate; the achievability sketch with bounded-distortion and tail-control caveats.
  - Gaussian ½log₂(v/D), its forward channel (slope 1−D/v, variance D(1−D/v)), the sign quantizer v(1−2/π), reverse water-filling with caps, and the covariance rotation.
  - Shannon lower bound conditions (density, finite h₂, D>0) and the Gaussian worst case.
  - BA updates and timing; the auxiliary decomposition with its KL term; zero-support lock; KKT scores; the Jensen bracket; Csiszár 1974 convergence from a positive start with finite costs and λ≥0.
  - High-resolution gap ½log₂(πe/6)=.254614 bit (1.533 dB); table values; the uniform-source coincidences.
  - Hyperprior and β-VAE (Alemi) readings, both within what the sources say.
- **Prerequisites.** H₂ and h₂ match Entropy (§2 anchor "2-average-over-what-actually-happens" exists) and Mutual Information. All seven internal topic links exist in the generated navigation. The MI lesson does derive the variational identity used at line 625.
- **Labs.** No prediction gates. Reset works and invalid entries are refused with a status message. D04 refuses an empty codebook. The D12 p=0 "unavailable" row, the D31 D>v/v=0 branches, the D34 unused budget and the D40 gap readout are all correct. The D47 locked state, end state and 10⁻⁹ stop agree with the prose.
- **Learner text.** No author or process language found. The in-body checks are a question plus an answer disclosure. The opening route lists all nine sections.

## Closure

18 October 2026. Same independent reviewer. I checked the author's correction table (`reading-flow-revision.md` § Corrections after independent review) against the current source and a fresh private build.

**Source checked** (sha256 prefixes):
- `RateDistortionReadingLesson.jsx` 70a33d45007284a5
- `RateDistortionTheoryDrawings.jsx` 301fde29dc6d1774
- `rd_practice.py` eea9dfa98cc14987
- the other drawing modules as in the working tree on 18 October

**Checks run**
- **Prose numbers:** `check-prose-numbers-r4.py` passes 60/60.
- **Programmes:** I reran `rd_practice`, `rd_finiteOptimizer` and `rd_highResolution` from a scratch copy with `python -B`. Each output matches its published stdout. No `__pycache__` was left under `public/`.
- **Changed practice values, recomputed by hand:**
  - P1: indices and errors, .468/3 = .156.
  - P6: Z, g₀ = 6.425, g₁ = 1, D_λ = 1/9, objective .552003.
  - P7: 1.763034 and .584963.
  - P8: 2/3, 4/3, log₂3.
  - P11: .390160 and .451162.
  - P13: eigenvalues 6/1, Σ_E = [[1.8,.4],[.4,1.2]], 2.180281.
  - P15: 15/8 and 19/8, hex `0000000874ce` and `00000008cdf580`.
- **Corrected passages:**
  - The C2 upper-bound algebra holds: Var Y = v−D and h₂(N) = ½log₂(2πe·D(v−D)/v) give ½log₂(v/D).
  - The C3 excess-distortion statement holds for finite alphabets with bounded distortion.
- **Leak search:** none of the new answer strings appears before line 637 or in any drawing module.
- **Build and browser:**
  - Fresh build to `dist-rd-review`; generated metadata unchanged.
  - Served on 127.0.0.1:5847; both loopback addresses were free first.
  - Playwright with Edge at 1280, 390 and 768/200%.
  - New text renders (ADABACAD, 1.087, excess-distortion, h₂(Y)), so the build was not stale.
  - 49 figures; no page or console errors; document width equals viewport width; no SVG text outside its drawing.
  - Captured 16 figures at each layout, plus the D14 λ=0, D31 D>v, D34→D35 shared-state and D47 locked states.
- **Cleanup:** the server was stopped (only TIME_WAIT entries remain on 5847) and `dist-rd-review` was deleted.
- **Evidence:** `…/scratchpad/rd-review/closure/` and `closure.json`.

**Closed**

| Finding | Evidence |
| --- | --- |
| C1 | Line 335 now describes the fair-binary pair, and the printed gap 1.087463 matches. |
| C2 | Algebra rechecked; see above. |
| C3 | Excess-distortion sentence at line 247 is correct. |
| C4 | D14 now prints slope 0; D31 names the constant-reconstruction branch. D39 button names use row values; they still mix "−1" and "-1", which is trivial. |
| L1 | Practices 1, 6, 7, 8, 11, 13 and 15 have new contexts, and no answer leaks. P1 points to the D04 lab only as a way to confirm an answer, which is acceptable. |
| L2 | D16 is now a real block-pairing drawing (Xᵢ → J → X̂ᵢ with matching colours and Dᵢ). D23 shows the q-step and r-step as two side-by-side bar blocks. Both are drawings, not step lists. "I_nat+sD" remains as a raw label; trivial. |
| L3 | A walk-through of D20's table now follows the figure (line 255). |
| L4 | D35 has no controls and follows D34's state. D41 and D42 no longer share a select. |
| L5 | D47's objective marks are neutral. D04 explains its flow colours. |
| L6 | Fixed. |
| R1 | D48 labels are fully visible at 768/200%. |
| R2 | D49 ticks no longer collide at 390 px. |
| R3 | Accepted as a known limit. |

**D04 control-minimalism judgement: justified.** The lab's question is how the codebook set (its size M) fixes the index width, the rate and the errors. The eight toggles are one control: membership of each possible reconstruction word in the codebook. Any subset can be built this way, which no preset could offer. p is the only parameter, and the prose at lines 37 and 47 uses it. Reset is required. The static three-entry table repeats the M=3 case, but it teaches the unused address, so it is acceptable.

**New finding**

**N1 (material; correctness and learning experience). Practice 9 no longer matches practice 1.**
- **What changed:** practice 9 still says "Adapt the complete serializer to the four-word codebook from task 1". Task 1 is now the parity code 000/011/101/110.
- **What practice 9 still uses:** its solution text, the inline `CODEBOOK = ('000','001','110','111')` and `rd_practice.py` all use the old code. The stated answer is indices 1,1,1,3, hex `0000000c57`, decoded 001001001111.
- **What the parity code gives:** for 001011101111, indices 0,1,2,1 and payload bits 00011001 (hex 19).
- **Consequence:** a learner who follows the prompt gets a different answer from the solution.
- **Fix (either):** state the codebook 000,001,110,111 explicitly in the practice 9 prompt, or switch practice 9 to the parity code and update its solution, inline code, `rd_practice.py` and its stdout.

**Verdict.** All 15 original findings are closed except R3, which is accepted as a known limit. Nothing else broke in rendering. The correction is **not accepted** until N1 is fixed. N1's closure needs only a source check and a rerun of `rd_practice.py`; no new browser campaign is required.

### N1 closure

18 October 2026. I checked the source only; this text-and-programme fix needed no browser run.

**Files checked** (sha256 prefixes):
- `RateDistortionReadingLesson.jsx` 521f97eb685c7dfb
- `rd_practice.py` def2f12b1d5b4463

**Practice 9 now matches practice 1**
- **Prompt, solution and code:** the prompt, solution text, inline `CODEBOOK` and `rd_practice.py` all use the parity code 000/011/101/110.
- **Solution text:** it gives indices 0,1,2,1, payload 00011001 (hex 19), message `0000000c19` and decoded 000011101011 with two wrong positions. It also explains the ties.
- **My own computation (`python -B`):** identical results, and a fair three-bit average error of 1/6, as the solution's acceptance test states.

**Other checks**
- `rd_practice.py` rerun from a scratch copy: output matches its published stdout.
- Every line of the inline practice code appears in `rd_practice.py`.
- `check-prose-numbers-r4.py` passes 66/66.
- No `__pycache__` under `public/`.

**N1 closed. The corrected revision 4 is accepted.**
