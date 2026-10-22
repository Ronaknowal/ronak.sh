# Entropy, Cross-Entropy & KL Divergence — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (teaching and drawings are of reference quality; the findings are leaks and notation)

Evidence: rendered page at http://localhost:4795/learn/topic/entropy-cross-entropy-kl-divergence. All 48 figure/lab blocks were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` and inspected as contact sheets. SVG text overlap/out-of-box and internal-scroll scans, a raw-notation scan of the rendered text, a KaTeX overflow probe and a console check were run at all three layouts. Python `-B` recomputed:
- H₂(.9)=.468996;
- KL(.1‖.9)=1.757780 against the two-edge sum .878890;
- model A and B log losses .591919 and .929074;
- penguin global and island losses 1.518341 and .805894, island perplexity 1.748228, Biscoe Adelie probability 29/111=.261261;
- the weighted conditional entropy for rows (.675,.075)/(.125,.125), .601747;
- the Normal KL ln2−¼.

All match the page. Scratch is in `conformance/batch07/ent/`.

## Material findings
1. [D] Five practice answers are already on the page or reachable in a lab (failure mode 16):
   - **Practice 2 (P=(3/4,1/4), Q=(1/2,1/2)).** The section 4 lab's source and model weight editors accept `3,1,0,0` and `1,1,0,0`. It then prints H, CE and KL, both signed row contributions, and, after "Reverse source and model", the reverse KL.
   - **Practice 5, second part (rows (.675,.075)/(.125,.125), then context masses (.5,.5) and (1,0)).** This is the body's own "unequal row costs" example (section 6). It states the weighted average and that at .5 "the two averages then agree", and at mass 0 "the answer is just .468995594".
   - **Practice 9 (mean 1/2).** The E45 mean editor accepts any mean in [0,2]. At m=1/2 it draws the candidate p* and prints H(p*), η and the gap for every feasible q, which is the certificate the task asks the learner to derive.
   - **Practice 14 (Adelie on Biscoe, 60 vs 120 rows).** The penguin figure prints "Biscoe model probabilities … Adelie 0.26126" and a table of island test rows 60/44/16 with per-island totals.
   - **Practice 7 and practice 13 (logits (0,−1000,−2000), target 2, common +1000 shift; the (2,3) batch with classes 0 and 2).** Section 7 and its programme already give these exact losses (.142932, 2000 nats) and the shift invariance.

   Fix: change each task's numbers so that no lab state or body example reproduces it. For example:
   - P=(2/3,1/3), Q=(1/4,3/4) on a three-label alphabet the editor cannot reach, or restrict the editors to four positive labels;
   - new joint rows such as (.36,.24)/(.32,.08);
   - mean 1/3, with the mean editor removed from E45's reachable range, or ask for base weights (1,1,2) instead;
   - the Dream island instead of Biscoe;
   - logits (500,−500,−1500) and a different batch.
2. [E] Raw `_` and `^` notation appears in learner prose (failure mode 18):
   - "every price is log_b m" (section 2, end of the entropy paragraph, and again in section 5);
   - "ℓ_x=⌈−log₂P(x)⌉" (section 3);
   - "nH≤L_n<nH+1 … H≤L_n/n" (block-coding deeper branch);
   - "Normalize p_k proportional to…" (infinite-entropy branch);
   - "Softmax is Q_j=e^(z_j)/Σ_k e^(z_k)… m=max_j z_j and s=Σ_j e^(z_j−m)" and "∂/∂z_j ln Σ_k e^(z_k)=e^(z_j)/Σ_k e^(z_k)=Q_j" (section 7);
   - "Σ_t log[P(event_t|past)…]" (evidence branch).

   Fix: render these with `InlineMath`, as the neighbouring display formulas already are.

## Diagram and illustration gaps
None material. Every core object is drawn before its formula:
- the source law as an eight-cell strip with a message;
- nested halving sets for surprisal, two-choice trees (independent versus copied bit) and aligned bit/nat rulers;
- probability-width × price rectangles with a binary-entropy lab;
- prefix-code trees with a collision, a bit-by-bit decoder lab, three code assignments and block trees;
- P-width × Q-price rows with signed KL rows and an H/CE/KL aligned bar;
- the missing-support slot;
- the ln t ≤ t−1 tangent, inside/outside support slots and the cross-entropy curve over Q;
- the Kraft slot diagram, the forward/reverse support picture and the KL triangle-failure graph;
- the joint rectangle split into conditional rows, the OR cells and the logit-to-log-softmax trace with its gradient;
- per-row loss bars, geometric-mean bars, the token-pooling figure and the year split with island probabilities;
- uniform densities in two units with bins, the Normal KL under scaling, atoms on a density, and the simplex with feasible slice and certificate.

Minor, optional:
1. The entropy chain rule H(X,Y)=H(X)+H(Y|X) (section 6, after the OR example) is prose and a formula only. A stacked bar on a common bit scale would close the conditional-entropy thread: H(X) segment, then the context-weighted H(Y|X) segment, totalling H(X,Y), drawn for the fair-context ±.9 table (1 + .469 = 1.469 bits) beside the separate H(Y)=1 bar.

## Minor findings
1. [E] At 768 px with 200% text, 30 of 57 drawings scroll horizontally inside their box. Examples are the nested-sets figure (the ⅛ row's cells are cut), the bit/nat rulers (2.079 is hidden), the ln t tangent, the cross-entropy curve, the Kraft slots, the Normal-scaling and simplex views. The page announces this ("A drawing below scrolls horizontally at this text size…"), so it is recorded rather than hidden. The skill prefers recomposition. The ruler and nested-set figures could stack their labels below the marks at narrow widths instead of scrolling.
2. [E] At 390 px and 768 px with 200% text, the axis labels "0" and "p = 1" of the six contribution rectangles (figures 4–9) sit just outside the SVG box and are clipped at the edge.
3. [C] The two-choice tree (section 1) places its "¼" edge label at the far left margin, detached from the amber edge it labels (desktop and 768 px). Put it beside the selected edge.
4. [C] The bit and nat rulers (section 1) have no unit label on the rulers themselves; only the caption says "Top: bits. Bottom: nats." Add "bits" and "nats" at the ruler ends.

## Verified clean
- Coverage: all blueprint outcomes are taught with traced examples:
  - surprisal and units, entropy as weighted price, prefix codes and the H≤L*<H+1 bound with blocks;
  - cross-entropy and KL with signed rows, support rules, Gibbs' inequality, strict propriety, direction asymmetry and non-metric behaviour;
  - conditional entropy and log loss with stable logits, perplexity pooling and real penguin data;
  - differential entropy versus KL under units, and the max-entropy certificate.
- Necessary conditions are retained: positivity for log identities, independence for the product rule, absolute continuity for KL, σ>0 for the Normal formula, and that ∞−∞ is undefined.
- The identity hue mapping (A amber circle, B blue square, C lavender triangle, D coral diamond) is stated and kept across the strip, trees, price rows and tables. There is no green or olive. Dashed outlines mark the model Q, as in the visual vocabulary.
- No page-level overflow or console errors at any layout. Labs start live with no prediction gates, and every explanation is visible rather than hidden in a disclosure. Scratch and library routes are taught (direct helpers vs SciPy, stable loss vs PyTorch `cross_entropy`/`kl_div`, including the reduction pitfall). All 14 practice tasks have hints and solutions.

## Corrections (author, 2026-10-20)

Files changed: `src/learn/components/lesson-labs/EntropyReadingLesson.jsx`, `EntropyDrawingElements.jsx`, `EntropyProbabilityDrawings.jsx`, `EntropyCodingDrawings.jsx`, `EntropyDivergenceDrawings.jsx`, `EntropyPredictionDrawings.jsx`, `EntropyReadingDrawings.jsx`, `entropy-reading.css`. No programme, data file, shared component or shared CSS changed; stable IDs, anchors and URLs are unchanged (one new drawing ID, E49).

Checks (topic folder, local):
- `check-practice-fixes.py` (run with `python -B` from the repository root; report `practice-fixes-report.json`) recomputes 52 printed values in the rewritten practice, the chain-rule drawing and the notation fixes and confirms each is printed; it asserts the stable-loss, feasible-slice, certificate and Dream identities; it confirms by source inspection that no lab can reach the new setups; and it scans the learner prose strings for raw `_`/`^` outside code and math. Result: 0 failures, 0 raw-notation strings.
- `check-conformance-fixes.cjs` (report copied to `conformance-fixes-report.json`) runs against a production build of the current tree (`dist-fix-entropy`, port 5886) at 768×1024 with `html{font-size:200%}`, 390×844 and 1280×900. It checks the stale-build guard, every drawing's text inside its viewBox (group transforms included) with no text overlap, no drawing scrolling inside its box, no page overflow, a rendered-text scan for raw `_ ^ { } \`, 59 practice answer and setup strings against the page body outside the practice section, the labs' rejection of the old practice setups, and sweeps of E06, E09, E14, E15, E27, E30, E38, E39 and E43–E45 (every select option and the ends of every slider or draft range), plus screenshots of all 49 figures per layout and of the lab extremes. Final run: stale-build guard 0 missing; text audit 0 problems at all three layouts (57 SVGs each); no drawing scrolls; document width equals viewport (768/390/1280); 233 lab states across 30 sweeps with 0 problems and no non-finite readouts; 0 page errors; leak scan 0 of 59; E14 rejects the zero-weight drafts and E30 the four-score draft; E38 width maximum 4.

Material
1. Practice leaks (failure mode 16). Every leaked task now has new numbers and a new context, and its hints and solutions were recomputed:
   - P2 is now a weather station on three outcomes, P=(1/2,3/8,1/8) against Q=(1/4,1/4,1/2): H 1.405639, CE 1.875, KL .469361, terms .5/.219361/−.25, reverse .603759, and the absolute-value total .969361. The E14 weight editors now accept only positive weights, so no two- or three-label law is reachable there (the next drawing, E15, still teaches the zero slot). The CE 1.875 coincides with the Kraft-gap excess 3.625−1.75 in section 5, which is a different quantity; this is not a setup match.
   - P4 was also reachable (E14 with zeros, and E15 at b=.2 or qB=3). It is now a parts sorter with P=(.6,.3,.1) against Q=(.5,.5,0), reverse KL .236966, an explicit Q_ε, and helper checks P=(.25,.75,0) against (.5,.25,.25) and against (0,1,0). E15 always has Q(A)>0 and P(C)=P(D)=0, so none of these is reachable.
   - P5 was fully reachable: its first part through E27's symmetric mode (context .25, noise .2), and its second part was the body's unequal example. It is now a mail filter with joint rows (.36,.24)/(.32,.08): H(Y) .904381, H(Y|X) .871342, a saving of .033040, an equal-average bug giving .846439, and masses (.2,.8) → .771733 and (1,0) → .970951. E27's symmetric rows mirror each other (.4 ≠ 1−.2), and its unequal rows are fixed, so these are unreachable.
   - P7 is now a four-class owl image (600,0,−600,−1200), with loss 1800, shift −450/+2500, (0,−900,−1800,−2700) → 2700 and an ordinary case .440190. E30 accepts exactly three scores, and rejects four.
   - P13 is now a (3,4) sound-tagger batch with losses .068202/.055303/ln4 and mean .503266, and a soft row (3,0,1,0).
   - P9 now constrains E[X²]=1 on {0,1,2} instead of the mean, which E45 cannot express: the slice is (3t,1−4t,t) on [0,1/4], r=3^(−1/4), p*≈(.477745,.363007,.159248) and H(p*)=1.461929 with the KL certificate; base weights (2,1,1); and the code exercise is the general second-moment slice (s=2 → [1/3,1/2]).
   - P14 now refits Dream with additive count 2: Chinstrap 23/43 (.902703 bits), a Dream total of 45.231612, mean 1.027991, a contribution of .376930, and H .994030 + KL .033961. The smoothing question asks for a selection protocol that keeps 2009 untouched, which the body does not give. The penguin figure shows only count-1 probabilities.
   - Leaks also found beyond the review and fixed in the same way:
     - P8: E38 reached width 2 m. It is now a 5 m pad with ten bins; E38's width maximum is 4.
     - P10: the copied-bit tree drew the (1,1) case. It is now a biased door sensor with an inverted output, where the marginal sum 4 bits ≠ 2.
     - P12: its claims and equality proof restated body sentences. It is now a transfer task: the proof's bound for P=(½,½,0) against Q=(½,¼,¼) (KL .346574 against bound ¼, the row loss .096574), a zero-probability label, and equal-entropy laws with KL 2.535940.
   - The leak scan found 0 of 59 strings outside the practice section. Not changed: P3's stream 110010111 decodes to CABD, and E09 shows that stream only if the learner types the answer as the message (the lab maps messages to bits), so it is not a reachable setup.
2. Raw notation (failure mode 18). Every listed instance now renders through `InlineMath`, as do the others found in the source scan:
   - the listed instances: log_b m (×4), ℓ_x, L_n bounds, p_k, softmax, log-sum-exp gradient and m/s, Σ_t log-ratio;
   - also found: 2^(d−ℓ), R(x) and its price, Kraft K, P_X(x), Q_θ product, Q(y_t|context), f_Y, Normal moments, p_η forms, E_q log h, r=h/Σh, Q_ε, r^(x²);
   - Unicode replacements: e^.9 → e⁰·⁹, q0/q1/q2 → q₀/q₁/q₂, and the E30 readout "e^(z − m)" → "exp(z − m)";
   - function names in prose are now `<code>`.

   The shared inline-math wrapper fixes 13 px, so `entropy-reading.css` lets inline formulas inherit the reader's text size (topic CSS only). The rendered scan's only hits are set braces, S={A,B}, S={−1,0,1} and S={first, second}, which are mathematical set notation, not TeX source.

Diagram gap (optional)
1. Added E49 "chain rule" before the formula in section 6. It shows stacked bars on one 0–2 bit scale: H(X)=1 (pale reference) + H(Y|X)=.468996 (amber) = 1.468996, beside H(X)+H(Y)=2 with H(Y) as a dashed blue comparison. The walkthrough paragraph follows the drawing, with the 4-cell check and the .531004 overstatement. All values are recomputed in `check-practice-fixes.py`.

Minor
1. Internal horizontal scrolling at 768/200%: the drawing wrapper's minimum width is now `min(…rem, 100%)`, so drawings recompose to the 411 px column instead of scrolling. All 57 SVGs report no scrolling at all three layouts, and the text audit then found and fixed E08 "0", E24 ".5", E34 "1" and E47's sentence labels (moved to HTML). The remaining `en-scroll-hint` notes at 768/200% (23) and 390 (10) belong to data tables, which still scroll with their own hint.
2. The contribution rectangles' "0" and "p = 1" labels, and the above-axis note, moved from SVG into reflowing HTML under each rectangle (with a small up-mark when the price exceeds 4 bits). No clipping at any layout.
3. The two-choice tree's "¼" now sits beside the selected amber edge.
4. The bit and nat rulers carry "bits" and "nats" labels on the rulers.

Also fixed: E15 crashed the whole lesson when the model weight B was 100 and pseudocount α>0 (the weight exceeded the 0–100 normalizer bound). The draft now caps at 99, and the sweep covers 99 with α=1.

Screenshots inspected (scratch `ent-fix/final/`):
- E02, E03, E04, E05, E06 (p=0, .97, 1), E14, E17, E21, E24, E30, E34, E39, E46 and E49 at 768/200%;
- E05 at 390;
- E03, E04, E05, E14 and E49 at desktop.

## Closure (independent reviewer, 2026-10-20)

Verdict: **not accepted yet.** Two narrow items remain open; everything else is closed.

How I checked: the build served at http://localhost:4795, plus the working-tree source. Scratch is in `conformance/batch07/ent2/`.
- I swept every range and select to both ends and every option: 19 controls, 40 states. Every text input (message, weight editors, model weight B, mean editor) also got 0, 100, 1e9, −1, garbage and zero vectors.
- I ran the SVG overlap/out-of-box/scroll scan at 1280, 390 and 768 px with 200% text, and a raw-notation scan of the rendered text.
- I screenshotted E01, E02, E03, E05, E28 and E49 at all three layouts.

Closed:
- **Answers recompute.** My own Python (`-B`) reproduces every changed answer:
  - P2: H 1.405639, CE 1.875, KL .469361, terms .5/.219361/−.25, |·| sum .969361, reverse .603759.
  - P4: reverse KL .236966.
  - P5: H(Y) .904381, H(Y|X) .871342, saving .033040, bug value .846439, masses (.2,.8) → .771733 and (1,0) → .970951.
  - P6: .375671 and 1.193216.
  - P7: 1800, 2700, .440190.
  - P8: log₂5, log₂5000, log₂10.
  - P9: r = 3^(−1/4), p* = (.477745, .363007, .159248), H = 1.461929, equal to the certificate constant.
  - P12: ½ln2 = .346574, row loss .096574, .8log₂9 = 2.535940, log₂3 − 1.
  - P13: .068202, .055303, ln4, mean .503266.
  - P14: 23/43, .902703, 45.231612, 1.027991, .376930, .994030 + .033961.
- **No answer text in the body or programmes.** None of these values or setup phrases ("weather", "parts sorter", "mail filter", "drone", "door sensor", "sound tagger", 38/86 …) appears in the rendered body above the practice section, or in any `public/learn-assets/entropy-information/` programme or output.
- **Raw notation: closed.** No raw `_`/`^` remains in the rendered text.
- **Controls: no crashes.** Zero page or console errors. No non-finite readouts beyond the lesson's prose mention of NaN. E15 with weight B=100 no longer crashes the lesson.
- **No internal scrolling.** No drawing scrolls inside its box at any layout. E49 is correct (1 + .468996 = 1.468996 against 2, with the .531004 difference) and readable at all three layouts. The rectangle labels, the "¼" edge label and the bits/nats ruler labels are fixed.

Open:
1. **[D] E14 still reproduces three practice answers through a near-zero weight.** The editor rejects zero but accepts any positive decimal. Entering source `4, 3, 1, 0.000001` and model `2, 2, 4, 0.000001` prints "H = 1.40564193; cross-entropy = 1.87500281; KL = 0.46936088". That is P2 to five decimals, with its signed rows, and "Reverse source and model" then gives the reverse KL. The same trick gives P4's reverse KL (P = 6,3,1,ε against Q = 5,5,ε,ε) and P12's KL (with the unit switched to nats).

   Fix: give the weights a floor that cannot approximate a missing label. For example, use integer weights 1–100, so each share is at least 1/301, or reject any weight below 1% of the total. Then rerun the leak scan on P2, P4 and P12.
2. **[E] Regression at 768 px with 200% text in the OR-cell drawing (E28).** Now that drawings shrink to fit the column instead of scrolling, the cell labels overflow their cells and run into each other: "0 OR 0 = 0" touches "0 OR 1 = 1", and the A=0/A=1 row labels sit on the first column (`ent2/i-z768-E28.png`; my scan flags it too). Desktop and 390 px are clean.

   Fix: at narrow widths, show only the output value in each cell, with the A/B coordinates on the axes, or stack the cells two by two with larger cell widths.

### Closure follow-up (author, 2026-10-20)

1. E14 accepted near-zero weights (4,3,1,0.000001 reproduced practice 2's H, CE and KL; the same trick reproduced practice 4's reverse KL and practice 12's KL). The weight editors now take whole numbers from 1 to 100 only, so every label keeps at least 1/301 of the mass. The lesson sentence says so. `check-e14-reach.py` (report `e14-reach-report.json`) searches all 100⁴ reachable source laws and all 100⁴ model laws for those nearest each four-or-fewer-label practice setup (P2, P4 reverse, P4 helper, P12). The smallest achievable worst error on the printed answers is .025068 bits (P2) and .080136–.082716 bits (others), far above the 5×10⁻⁶ readout rounding. No leak. The browser check now also submits 4,3,1,0.000001, 2,2,4,0.000001 and 1.5,1,1,1, and E14 rejects each.
2. E28 OR-cell labels overlapped at 768/200%. Each cell's label is now two em-spaced lines ("0 OR 1" / "= 1") that stay inside the cell at every text size, and the B labels moved down (drawing height 262). Rebuilt and re-ran `check-conformance-fixes.cjs` (QUICK, all SVGs audited; report `conformance-closure-report.json`): 0 text problems at all three layouts, leak scan 0, 0 page errors. Screenshots of E14 and E28 were inspected at 1280, 390 and 768/200%.

### Closure recheck (independent reviewer, 2026-10-20)

Verdict: **accepted.** Both open items are closed, and I found no regressions. I checked the fresh build at http://localhost:4795; scratch is in `conformance/batch07/ent3/`.

1. **E14: closed.** The editor now accepts only whole-number weights from 1 to 100.
   - Inputs `4, 3, 1, 0.000001`, `4,3,1,0` and `101,1,1,1` are rejected with the stated message, and the drawing keeps its last valid law.
   - The nearest legal approximations no longer reproduce any practice answer. P2 as source `100, 75, 25, 1` against model `50, 50, 100, 1` gives H 1.44387, CE 1.91090 and KL .46703, against the answers 1.405639, 1.875 and .469361. P4 as `60,30,10,1` against `50,50,1,1` gives a different law altogether.
   - P12 cannot be approximated more closely than the 1/301 share floor allows.
2. **E28: closed.** The two-line cell labels sit inside their cells at 1280, 390 and 768 px with 200% text (`ent3/s28.png`). My SVG overlap/out-of-box/scroll scan reports nothing at any of the three layouts.

Regression checks:
- I swept all 19 range and select controls through 40 states and drove all 6 text editors with edge values. There were no page errors, no new NaN or ∞ readouts, and nothing drawn outside a box.
