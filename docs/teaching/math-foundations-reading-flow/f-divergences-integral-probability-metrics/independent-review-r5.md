# f-Divergences & IPMs: independent review (stage 4)

Reviewer: independent agent. I did not author this lesson. I edited no lesson source, shared file, ledger or registry. Date: 17 October 2026.

The brief calls this revision 5. The author record (`reading-flow-revision.md`) calls the same work "reading-flow revision 2". I reviewed the current working-tree source, not a revision number.

## Reviewed source identity

The SHA-256 sums were taken before the build and re-checked after it with no change. They are in the scratch file `fdiv-review/reviewed-source.sha`. They cover:

- the manuscript `reading-flow-manuscript-r2.md`;
- the topic entry `src/learn/data/topics/f-divergences-integral-probability-metrics.jsx`;
- the generated lesson and drawing files `src/learn/components/lesson-labs/DivergenceReadingLesson.jsx`, `DivergenceReadingDrawings.jsx`, `DivergenceReadingElements.jsx`, `DivergenceRatioDrawings.jsx`, `DivergenceObserverDrawings.jsx`, `DivergenceKernelDrawings.jsx`, `DivergenceSamplingDrawings.jsx`, `DivergenceCriticDrawings.jsx` and `DivergenceApplicationDrawings.jsx`;
- `divergence-reading.css`, `src/learn/data/divergence-reading-models.js` and `src/learn/data/divergences-iris-data.js`.

The programmes are in `public/learn-assets/divergences/`.

## What I ran

**Programmes.** I copied all 14 programmes to scratch and ran each with `python -B`, using Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and scikit-learn 1.7.2. Every stdout matches its `.stdout.txt` byte for byte. There is no `__pycache__` or `.pyc` under `public/`.

**Numbers in prose and figures.** I wrote my own check, `check_prose_values.py`, which does not use the author's helpers. It recomputes:

- f(1.75) and its row contribution;
- KL; Pinsker (.322857); Bretagnolle–Huber (.433794, and .929873 at KL=2; D55's KL=5 row is 1.581139 / .996625);
- D11's KL .183787;
- the Fenchel and DV values: .059752, .101942, .208473 for both shifts, and .160407 for every offset at a=.5;
- the gap .148721; D* (.636364, .285714, .5); the GAN value −1.278448;
- the median pairwise distance (2, from 28 pairs);
- B at σ=.5/1/3 (.864832, .450196, .053435); D33's B (.036347712); D43's B (1.640442909);
- χ² (.818182 and 9.810811); the rare-event JS (.003478) and .99²⁰ (.817907);
- D16's legs (.431523 and .929003); the Iris pair similarity (.1572371663); D35's MMD².

By hand I also checked:

- D04's chord heights (.231637, .208473);
- D31's block means (.500168, .567668, .30882);
- D43's XX mean (.904974);
- D44's tangent and gap (−.970192, .623619);
- D47's population values (−.359141, −2.194528);
- D48's log term (−.72103);
- D50's ε=.02 row;
- T1, T3, T4 (including the scores (0,−2,2) and W₁=3), T8 and T9.

**Displayed code against downloads.** A Python comparison of every manuscript `File:` block and `Recorded output:` block against the bytes served from the build found all 15 programmes and 14 outputs identical.

**Rendering.** Production build `vite build --outDir dist-fdiv-review`. The build regenerates `src/learn/data/generated/*`; I compared their hashes before and after and nothing changed. I served it with `vite preview` on 127.0.0.1:5846, after checking that neither 127.0.0.1 nor ::1 was listening on that port. Browser: Playwright with Edge. Then:

- I captured all 55 drawings at 1280, 390 and 768 px with 200% text. None were missing, there were no page errors, and page-level horizontal overflow was 0 at all three widths.
- I drove 37 non-default lab states at 390 px:
  - ratio lab: support removed, JS generator, invalid weight, match, swap;
  - event mask and weight edits;
  - the δ−1/δ+1 preset; the Lipschitz zero rule and a slope edit;
  - early h=0 and h=2;
  - quadratic kernel; sample-list edit and invalid text; witness query 1.5; σ=3;
  - late h=0 and coordinated h/σ scaling;
  - the estimator default and an edit;
  - allocation inspection; the maximum-over-three mode; all-zero pool;
  - critic offset, scale and constant critic;
  - Iris petal, mm and same-sample.
- I looked at about 70 of these images in contact sheets and singly, including about 10 at 768/200%.
- I extracted the rendered text and scanned it for joined words, duplicated sentences, empty headings and process wording.
- I stopped the server (PID 3436) and deleted `dist-fdiv-review`.

Scratch evidence is in `fdiv-review/` in the session scratchpad: `shots/`, `states/`, `sheets/`, `page-text.txt`, `capture.cjs` and `interact.cjs`.

---

## Findings

### Correctness

**C1 (minor). Some standard material is cited but not taught.** Section 8's Fenchel bound with e^{T−1} is the Nguyen–Wainwright–Jordan (NWJ) bound. The lesson cites the NWJ paper (manuscript l.1760) but never names the bound "NWJ" in the text, so the comparison "NWJ vs Donsker–Varadhan" that readers meet in the MI-estimation literature is not connected. The references credit f-GAN (l.1757) with "critic-domain restrictions", but the body never teaches that T must lie in dom f*, for example |t|≤½ for TV, or the f-GAN output activation. The generator table (l.61–68) also omits the α-divergence family, which contains KL, reverse KL and H² as members; Rényi is listed as deliberately left out.
- *Fix:* after l.983, add one sentence that names this the NWJ bound and states the domain restriction with the TV example. In the D54 paragraph, label the comparison "NWJ (Fenchel) versus DV". Add one line naming the α-family, or route it explicitly.

**C2 (minor). The MINE sentence says the bias is "corrected".** l.1009 says the mini-batch bias of ln E_Q e^T is something "those methods correct separately". MINE uses a moving average to reduce the *gradient* bias; the estimate itself stays biased.
- *Fix:* "MINE reduces the resulting gradient bias with a moving-average denominator; the plug-in estimate stays biased."

**C3 (minor). The energy-distance and FID statements leave out their conditions.**
- Energy distance (l.647) needs finite first moments, and the correspondence holds for the distance-induced kernel (Sejdinovic et al.).
- FID (l.1289) is described as "compares the two Gaussians" without naming the Fréchet (2-Wasserstein) distance. That name is a natural link to Optimal Transport.
- KID is normally averaged over feature subsets; that is not mentioned.
- *Fix:* add the conditions and names in about one clause each.

**C4 (minor). The library-bridge programme's version pins disagree with the run stack.** The docstring of `mmd-library-bridge.py` (manuscript l.871) pins `numpy==2.3.5, scipy==1.18.1, scikit-learn==1.9.1`. "Files and setup" (l.1766) says every output was reproduced with NumPy 2.4.4, SciPy 1.16.2 and scikit-learn 1.7.2, and that is what I reproduced. A learner who installs the pins runs a different stack from the one evidenced.
- *Fix:* pin the stack that was actually run, or state the pins as "documentation checked against".

No material correctness errors were found. Every definition, condition, inequality constant, estimator formula and stated number I checked is correct. They are listed under "Verified clean" below.

### Learning experience

**L1 (material). Visual-specification sentences reach the learner (failure mode 12).** Several sentences tell an implementer what a drawing must or must not do, instead of telling the learner about the subject:
- l.484: "a display offset must not masquerade as displacement";
- l.532: "All sample identifiers and selected-pair readouts must refer to that same current state";
- l.1215: "An inset may magnify the small mass for inspection, but its scale must say so; cost is not encoded by secretly enlarging a probability bar";
- l.530: "The exact-cell table remains accessible when a narrow screen cannot display every label at once";
- l.643: "…introduces only the stated coordinate approximation";
- l.665: "The equal-height mass stems continue to encode unit probability, not kernel amplitude";
- l.772: "This deliberate colour role is different from treating colours as immutable sample identities";
- l.431: "the current rule is not silently optimized";
- l.400: "The plot keeps the chosen rule after a law edit so that its consequence is visible".

The rendered text confirms them. These read as visual-spec acceptance criteria.
- *Fix:* delete them, or rewrite each as a statement about the mathematics. For example, for l.1215: "The inset uses a 0–.02 scale; the cost appears only in the expected-cost bars."

**L2 (material). Undefined and overloaded terms in section 5 (failure mode 2), which is on the first-pass route.** l.492 reads: "Generators supported on lower-dimensional sets encounter related singular-support issues… Whether a trained critic supplies useful gradients…". Up to this point "generator" has meant only the convex f (section 2), so a novice reads the sentence as being about f. Generative models and GANs are not introduced until section 8. "Critic" is also first defined in section 8.
- *Fix:* say "generative models whose samples lie on lower-dimensional sets (section 8 returns to this)", or move the sentence into section 8's WGAN paragraph.

**L3 (material). The ratio and permutation labs are long on phones, and their controls sit far from the drawing they change.** Each lab offers more inputs than its stated question needs.
- The D07 ratio lab is 2,712 px tall at 390 px. It stacks a support-case drawing, the law columns, two tables and the contribution bars, then 8 weight inputs, a generator choice, three presets and reset. When a learner edits a weight, the bars it changes are about 1,300 px above the last input (`states/phone-D07-*.png`).
- The prose question (l.88) is how support and direction change each generator. Swap, remove-support and the generator choice answer that; eight free weight fields go beyond it.
- D18 (2,030 px; 8 weight inputs plus 4 mask buttons) and D40 (1,928 px; 8 coordinate inputs) repeat the pattern.
- *Fix:* split D07's static support-case drawing into its own figure before the lab. Make the weights compact (one row per law, or steppers beside the columns), or keep only the presets plus one editable law. Keep the controls directly under the bars.

**L4 (minor). The 1-D W₁ result is taught again with no link back.** Optimal Transport section 3 already teaches W₁=∫|F_α−F_β| and the 1-Lipschitz certificate. Here l.420 says "The sum of interval imbalance times interval width is also the exact one-dimensional W₁ distance" without pointing back to that formula. The lesson's new contribution, constructing the critic that attains the bound by summation by parts, is legitimate but is not marked as new. Optimal Transport also uses φ for the Lipschitz critic, whereas this lesson uses φ for the feature map.
- *Fix:* add one linked sentence, "This is Optimal Transport's cumulative-gap formula; here we build the critic that attains it", and note the change of symbol.

**L5 (minor). Notation and link gaps.**
- "H" now means Hellinger (l.66, l.304). The prerequisite Entropy lesson uses H and H₂ for entropy, and this lesson also uses H for the RKHS and H₀ for the null. A one-line note at l.66 would prevent the clash.
- P≪Q is used at l.1112 in a first-pass section, but l.100 introduces absolute continuity only in words, in a Deeper branch.
- "The rate–distortion lesson" (l.1295) has no link.
- The visual-vocabulary mismatches are under L6.

**L6 (minor). Colour wording does not match the stated rule.**
- The rule at l.15 says "cyan squares". D26's table and D40's caption say "blue square".
- Violet (#baa4e8) is not in `visual-vocabulary.md`. It is declared locally and matches Entropy rev 4, so this is acceptable, but the vocabulary file should record it.
- In D04 the chord and averaged point are drawn in Q's cyan. The chord is Q-weighted, so that is defensible, but under the "violet and light lines draw everything else" rule it should either be violet or be explained.
- The rule itself holds in all the figures and states I inspected. P is amber circles and Q is cyan squares throughout D01–D55. The local exceptions in D40 (group), D45 (reward/penalty), D52 (X/Y roles) and D53 (role, not species) are each explained.

**L7 (minor). The same 30-line helper is displayed five times.** `validate/kl/comparisons` appears in `fdiv_events`, `fdiv_support`, `fdiv_variational`, `fdiv_weights` and `fdiv_stress`, each time with three blank lines and then an `import` partway down the file. In `fdiv_weights` and `fdiv_stress` the helper is more than half the displayed lines (checklist item 7).
- *Fix:* show the helper once, then display only each mechanism with a "same helper as `fdiv_support.py`" note. The downloads can stay complete.

**L8 (minor). Wording slips in lab text.**
- D35 (`DivergenceKernelDrawings.jsx:98`) calls section 5 "the earlier support experiment"; it was the early atom experiment.
- D34's controls read "Exact Shared locality bandwidth σ" (odd capitalisation) and add a "Use Gaussian similarity" button that its locality question does not need (`:91`).
- D28 with the quadratic kernel still prints "distance=1" beside a similarity of 6.
- "Remove Q support at A" also renormalises Q's B and C, to .833/.167. The prose (l.88) does not say so.
- D49 says "Each column below", but on a phone the columns are stacked rows.

### Rendering

**R1 (material). The converter duplicates and truncates paragraphs as visible table captions.** `convert-manuscript-r2.py`'s `out_caption` reuses the preceding paragraph as the caption of a `NeuralTable`, and that caption renders as visible text (`DivergenceReadingLesson.jsx:76, 252, 674, 864`). The result:
- Section 2 prints "The following choices answer different questions. They use the same ratio operation…" twice in a row.
- Section 4 repeats the class paragraph, cut off mid-sentence: "…The 1-Lipschitz class permits scores to".
- Section 9's table caption ends "…combines those quantities with the".
- The "Files and setup" table caption ends "…uses NumPy, SciPy and".

This is failure mode 11 created by the converter. The author's text scan looks for joined words and does not catch it. Evidence: `page-text.txt` and the duplicate-sentence scan.
- *Fix:* give each table an explicit short caption in the manuscript, for example `Table: Six generators and their conventions`, and have the converter fail when none is given. At minimum, hide the caption visually and keep it only as the accessible name.

**R2 (minor). Wide-table captions are clipped at 768 px with 200% text.** D40's table caption is clipped mid-word: "Inspected allocation 0; obser…" (`tablet200-D40.png`, `DivergenceSamplingDrawings.jsx:34`). The caption sits inside the horizontally scrolling region, so it scrolls away with the table. The same applies to the other wide-table captions.
- *Fix:* render captions outside the scroll region.

**R3 (minor). D17's endpoint labels collide.** At 390 px and at 768/200%, the "δ₁" and "δ₀" labels overlap the dashed legs and the chord endpoints (`tablet200-D17.png`).
- *Fix:* offset the labels away from the arc.

**R4 (minor). D53's same-sample baseline hides P and rescales the axes.** With "The same setosa rows", Q's squares are painted over P's circles, so P is invisible. The axes also rescale from 5–55 mm to 5–25 mm. Comparable panels should share domains (visual vocabulary).
- *Fix:* keep the domain fixed and draw P under Q with a visible offset ring.

---

## Verified clean

**f-divergence definitions and members.**
- The f-divergence definition: convex f, f(1)=0, perspective q f(p/q), and the three support cases with f∞, including the dominating-measure form and its singular term. A singular term of zero is zero even when f∞=∞.
- Affine freedom.
- Strict convexity at 1 for separation, with the f(t)=t−1 counterexample.
- All six generators and their normalisations, f(0), and f∞ limits: centred forward and reverse KL, χ², ½(√t−1)², ½|t−1|, and JS.

**Inequalities and decision results.**
- Data processing: the proof and the strictness discussion.
- Joint convexity with shared weights.
- TV as an event supremum, the (b−a)TV loss bound, and best accuracy (1+TV)/2.
- Pinsker with natural logs and its derivation through curvature at least 4.
- Bretagnolle–Huber in the form √(1−e^{−KL}).
- Metric status: KL, JS and H² are not metrics; √JS, H and TV are, shown with the counterexample and the Hellinger chord.

**IPMs and transport.**
- The IPM definition, pseudometric versus metric, and negation closure.
- The class table, including the [−1,1] class giving 2TV.
- 1-D W₁ by summation by parts, with Kantorovich–Rubinstein's conditions stated.

**Kernels and MMD.**
- MMD as the RKHS mean-embedding norm, with its existence condition.
- Gaussian kernels are characteristic on ℝᵈ, and this is kept separate from small-sample power.
- MMD scales as √c when the kernel is scaled by c.
- The biased B, the U estimator with all nm cross pairs (Gretton's MMD²_u), and the exact bias term Var_H/n + Var_H/m.
- The sign of U and why √|U| is invalid.

**Tests and APIs.**
- Exact permutation p-values: 2/70 and 2/20. Tie tolerance, the complete-selection rule and the minimum attainable p-value in T10.
- SciPy: `permutation_test` with `n_resamples=np.inf` enumerates the reference exactly; `jensenshannon` returns the root and defaults to natural logs; `rel_entr`.
- scikit-learn: `rbf_kernel` computes exp(−γ‖x−y‖²), with default γ=1/n_features.

**Variational and GAN results.**
- The KL conjugate e^{t−1} and its tangent geometry.
- DV ≥ Fenchel via ln y ≤ y/e, and DV's shift invariance.
- The overfitting counterexample.
- D* = p/(p+q) and −ln4 + 2JS.
- The non-saturating objective is distinguished from the minimax one.
- The WGAN caveat.

**Applications.**
- Var_Q(w) = χ².
- Local ½f''(1)χ², and the ratio table.
- The rare-miss numbers.
- The KID definition, with the cubic kernel and unbiased estimator.
- The marginal-versus-coupling example.

**Consistency with Entropy rev 4.** The KL notation KL(P∥Q) is the same, with P as the reference or true law and Q as the model or simulator. The palette is the same (#e6ad55, #79b8e8, #baa4e8). Entropy links to this lesson and this lesson links back. The nats-versus-bits difference is stated.

**Links.** Every internal link resolves to an existing topic:
- Entropy, Optimal Transport, Hypothesis Testing, Measure Theory, Functional Analysis & RKHS, Mutual Information and Graph Fundamentals. Graph Fundamentals is the correct next topic in math-foundations.
- The GAN Fundamentals target exists as a planned syllabus outline, as the lesson's "a later lesson" says.

**Page structure.**
- The shared opening (summary, prerequisites, route) and the section index cover sections 1–10 plus the endings.
- No headings are empty. "Deeper" branches are labelled where they begin.
- Figures have no border or fill.

**Code panels and rendered text.**
- All 29 programme and output panels are present and lazy-load; each served file is identical to the manuscript.
- No joined words in the rendered text.

**Lab behaviour.**
- Every lab state listed under "What I ran" updates its drawing, numbers and readouts together.
- Invalid input keeps the last valid result with local feedback, and reset works.
- The null cases show what the lesson says:
  - equal laws give 0;
  - h=0 gives 0 for TV, JS and MMD, and W₁=0;
  - an all-zero pool gives p=70/70;
  - the constant critic gives a bound of 0;
  - the same-setosa baseline gives B=0.

---

## Closure (17 October 2026, same reviewer)

I checked the author's corrections, listed in `reading-flow-revision.md` under "Corrections after independent review", against the current source and a new private build. The source SHA-256 sums are in scratch `fdiv-review/closure-source.sha`; they were unchanged before and after the browser checks.

### What I ran

**Programmes.** All 14 output-bearing programmes, rerun with `python -B` after the switch to the shared `fdiv_comparisons.py` helper. Each reproduces its `.stdout.txt` byte for byte. There is no `__pycache__` under `public/`.

**Converter.** I copied `convert-manuscript-r2.py` to scratch with only its target path changed. Its output is byte-identical to `DivergenceReadingLesson.jsx`. The four tables now carry explicit `Table:` captions.

**Build and browser.**
- Built `dist-fdiv-review` and checked hashes: the generated files were unchanged.
- Served it on 127.0.0.1:5846 after confirming the port was free. Edge through Playwright.
- Captured all 56 drawings at 1280, 390 and 768/200%. None were missing, there were no page errors, and page overflow was 0.
- Scanned the rendered text again. No prose sentence repeats; the only repeats are shared figure keys and scale lines. None of the L1 phrases or the L8 slips remain.
- Drove 18 states at both 390 px and 768/200%:
  - D56: default, Q's A support removed (total ∞), JS, invalid text, all P weights zero, match, swap;
  - D18 edits; D40 next×2 and a pool edit;
  - D34, D28 with the quadratic kernel, D53 same-sample and versicolor;
  - D04, D17 and D07 as static figures.

  I looked at the screenshots. D56's readouts are correct: 0.2084729052 by default, 0.2342990508 after swapping, 0.3510862338 for JS with Q's A support removed, and 2.302585093 for the all-zero-P case. The last is correct because the final zero is rejected and P stays δ_C.
- Stopped the server and deleted the build directory.

### Status of each finding

| Finding | Status |
| --- | --- |
| R1 table captions | **Closed.** Explicit captions; no duplicated prose in the rendered text. |
| L1 design-spec sentences | **Closed.** |
| L2 generator/critic terms in section 5 | **Closed.** Now "generative models whose samples lie on a lower-dimensional set", with a pointer to section 8. |
| L3 long labs | **Closed** for layout: D56 is 1,429 px on a phone, with editors directly under the columns; D18 and D40 use compact editors. One new defect in the error state is recorded as N1 below. |
| C1 NWJ, critic domain, α-family | **Closed.** The α-generator checks out: α→1 gives forward KL, α→0 reverse KL, and α=½ gives 2(√t−1)², four times H². One wording issue is recorded as N2. |
| C2 MINE bias | **Closed.** |
| C3 energy distance, FID, KID | **Closed.** |
| C4 version pins | **Closed.** The docstring now names the stack that was run. |
| L4–L8 | **Closed.** OT link and φ note; Hellinger-H note; P≪Q defined in words; Rate–Distortion linked; cyan wording; D04 chord neutral; helper shown once; D34, D35, D28, D49 and renormalisation wording fixed. Adding violet to `visual-vocabulary.md` is correctly left to the coordinator. |
| R2 caption clipping | **Closed.** D40's caption wraps above the table at 768/200%. |
| R3 D17 labels | **Closed.** |
| R4 D53 same-sample view | **Closed.** One domain (sepal 4–7 cm) in both states; Q squares sit inside P circles. |

### New findings

**N1 (material, rendering; failure mode 9). The compact-editor error message breaks words in two.**
- *Where:* `CompactEdits` in `DivergenceReadingElements.jsx:150`, as used by D56, D18 and D40.
- *What happens:* when an entry is invalid, its message renders inside that entry's quarter-width grid cell. At 768/200% the text breaks mid-word ("Weig ht", "visibl e"). At 390 px it wraps one word per line, and the other inputs in that row stretch to about 140 px tall.
- *Evidence:* `states2/tablet200-D56-invalid.png`, `phone-D56-invalid.png` and `phone-D56-zeroP.png`.
- *Fix:* render the `.fd-error` text in the grid's full width below its row, for example with `grid-column: 1 / -1`, and set `align-items: start`. Then recheck the invalid state at 390 px and at 768/200%.

**N2 (minor, correctness). The TV conjugate is stated for the wrong domain.**
- *Where:* manuscript l.969.
- *What it says:* "f*(s)=s when |s|≤½ and +∞ otherwise".
- *Why it is wrong here:* that holds only if f(t)=½|t−1| is extended to all real t, as f-GAN does. This lesson defines generators for t>0, and on t≥0 the conjugate is max(s, −½) for s≤½ and +∞ for s>½.
- *Consequence:* the conclusion still holds. Restricting the critic to [−½,½] loses nothing and gives E_P T − E_Q T = TV.
- *Fix:* either say "extending f to all real t, as f-GAN does", or state the t≥0 form.

### Verdict

Every original finding is closed. N1 was introduced by the L3 correction, and it is a listed failure mode at a required browser layout, so **closure is not accepted until N1 is fixed** and the invalid state is rechecked at 390 px and 768/200%. N2 is a one-sentence repair and does not block acceptance. No other new problems were found.

### Closure of N1 and N2 (17 October 2026, same reviewer)

**N1: closed.** `CompactEdits` (`DivergenceReadingElements.jsx:157`) now shows each field's error as its own full-width line below the grid. The line names the field and is linked to that input through `aria-describedby`.

I rebuilt `dist-fdiv-review`; the hashes of the generated files did not change. I served it on 127.0.0.1:5846 after checking the port was free, then entered an invalid value in each of the three labs at 390 px and at 768 px with 200% text:

| Lab | Field | Value entered |
| --- | --- | --- |
| D56 | P weight B | "abc" |
| D18 | P weight at −3 | "−1" |
| D40 | Pool ID 2 coordinate | "x" |

Results:
- The error line names the field: "P weight B: …", "P weight at −3: …", "Pool ID 2 coordinate: …".
- No word breaks mid-word, and the inputs keep equal widths.
- Each message clears once a valid value is entered.

Evidence is in `states3/`, the sheet `sheets/c3.png` and `interact-{phone,tablet200}.json`.

**N2: closed.** For f(t)=½|t−1| on t≥0, the sup of st−f(t) is reached at t=1 when |s|≤½, giving s. When s<−½ it is reached at t=0, giving −½. When s>½ it is unbounded. So f*(s)=max(s,−½) for s≤½ and +∞ above, as manuscript l.969 now states. Restricting the critic to [−½,½] loses nothing: a value below −½ pays the same penalty as −½ and earns less under P. The bound E_P T−E_Q T over that range equals TV.

The converter rerun in scratch still reproduces `DivergenceReadingLesson.jsx` byte for byte. The reviewed sources were unchanged during the check. The server is stopped and the build directory deleted.

**Verdict: accepted.** All findings from the original review and from closure are resolved.
