# Mutual Information & Information Bottleneck — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/mutual-information-information-bottleneck. All 53 figure/lab blocks were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` and inspected as contact sheets. The flagged SVGs were re-captured individually (scratch `conformance/batch07/mi/o-*.png`). A text overlap/out-of-box scan, a raw-notation scan, a KaTeX overflow probe and a console check were run. Python `-B` recomputed:
- MI .278072;
- the processed information .173254 of .531004;
- the three-label H(Y|Z)=1.365957;
- penguin MI .750428 and .616057;
- the G statistic 20.929926;
- the Gaussian ½log₂5 and .99⁵⁰=.605006.

All match the page.

## Material findings
1. [D] Most practice tasks repeat a worked body example or a reachable lab state, so their answers are already on the page (failure mode 16; checklist item 8 asks for changed numbers and context):
   - P1 second part (rows (.675,.075)/(.125,.125), context masses (.5,.5) and (1,0)) is section 1's own worked continuation (.601747, MI .120181). The first part (.45,.15)/(.10,.30) can be reached with the section 1 lab sliders (step .01: P(X=1)=.4, P(Y=1|X=0)=.25, P(Y=1|X=1)=.75), which print H(Y|X) and MI.
   - P2 (A OR B, the always-wrong decoder) is worked in section 1, including I(A;Y)=.311278 and the inverting decoder.
   - P4 (preimage groups for Y=X²) is fully worked in section 3: Z₁ sufficient, Z₂ MI .251629, loss 2/3 bit.
   - P6 (flips .1 and .2, appending the label) is the section 4 lab's default and its prose (.173254 kept, .357751 lost), plus the "Changed: the true label is appended" figure.
   - P7 uses the section 4 Fano rows (.30,.10,.10)/(.05,.25,.20) verbatim (Pₑ .45, H(Y|Z) 1.365957, bound 1.442774). Only the swapped second row is new.
   - P8: the section 5 lab's encoder selector and β slider (step .25) reach constant, keep S and keep both at β=.5 and β=4, and the table prints each J.
   - P9 (r=(.25,.75), β=2, d=(0, ln 2)) is section 6's worked Gibbs row, with the SciPy answer (4/7, 3/7) printed.
   - P13 (Z=X+.5E, Z′=10Z, event [0,1], XOR sensitive attribute) repeats section 8's figures and numbers and section 7's XOR example.
   - P15 (penguin coarsening and year-weighted conditional MI) is printed in section 9: .750428, .616057, .134371 and .744684.

   Fix: give every task a new table, rate or dataset slice, and keep the body example as the hint's starting point. For example:
   - P1 rows (.36,.24)/(.08,.32);
   - P2 with Y = A AND B;
   - P4 with Y = X³ mod 2 or X uniform on {−2,…,2};
   - P6 with flips .05 and .3, outside the lab grid or with the lab defaults moved;
   - P7 with three new rows;
   - P8 at β=1.5 with the target changed first;
   - P9 with r=(.4,.6), β=1.5;
   - P13 with σ=2 and a ×1000 rescale;
   - P15 with species by year.
2. [E] At 768 px with 200% text, the bottleneck's core R–T plane figures are unreadable. In the section 5 encoder plane ("Five encoders as points…") and the data-processing region figure ("Shaded region 0 ≤ T ≤ R…"), the point labels print over each other ("keep S" on "keep both" reads "keepSboth"; "constant" on "keep N" reads "constkeep N"), and "noisy S" sits on the "0" tick (`mi/o-z768-s45.png`, `-s46.png`; also "constant | noisy S" at 390 px). Three other figures collide at 768 px too:
   - the capacity curve: the "capacity .278072" label is clipped into the axis title (`-s15`);
   - the J-versus-update plot: "informative start" sits on the "−0.681"/"0" ticks (`-s55`);
   - the variational bound plane: "bounds (U, L)" sits on the "0" tick (`-s65`).

   Desktop is clean. Fix: at narrow widths, move the encoder names into a wrapping key beside the marker shapes (the table below already pairs names with shapes) or offset labels by a collision pass, and move curve labels off the tick columns.
3. [E] Raw underscore notation appears in learner prose (failure mode 18):
   - section 6: "d(x, z) = D_KL(p(y|x) ‖ p(y|z))";
   - section 6: "I(X;Z) + D_KL(p(z) ‖ r(z))";
   - section 6, the row-minimization paragraph: "Σ_z q_z [log q_z − log r_z + β D_w(x,z)] subject to Σ_z q_z = 1";
   - section 7: "G_s = E_z D_KL…", "G_r = D_KL…";
   - section 9: "log K − L_K".

   Fix: render with `InlineMath`, as the adjacent display equations are.

## Diagram and illustration gaps
No core object is missing. Every main idea has a picture before it is used:
- the joint-law mosaic, the row-selection/stretch step, the weighted remaining-entropy bars with lavender gap and coral excess;
- channel edges and decoders, the product-law comparison, pointwise-information bars and the information diagram;
- the Y=X² points with preimage fans, XOR reveal outlines and the conditional chain bars;
- the Markov fans and data-processing chain, Bayes-decoder outlines with the Fano trees;
- the S/N grid with five encoder fans, R/T bars and the R–T plane;
- input-to-codeword mass edges, regrouping bars, distortion bars, the Gibbs row update, the free-energy bar and the array-shape grids;
- the VIB computation graph with gradients, Gaussian contours with conditional segments, rescaled events and the singular diagonal;
- shuffled count tables, the bias-ratio figure, the penguin table, InfoNCE candidates and the rare-event MINE bar.

Minor:
1. The field's canonical bottleneck picture, the optimal information curve, is not drawn. The R–T plane shows five fixed encoders, an equal-objective line and the noisy-S family. The curve would show the best achievable relevance T at each rate R, traced by the converged finite bottleneck across β, with the five encoders lying on or below it. Draw it in section 6 after the 40-update run: the converged (R,T) for β from 0 to 12 (informative start) as a solid amber curve on the same axes as the section 5 plane, the five encoder markers reused, and the β=3 point outlined. It would connect section 5's comparison of candidates to section 6's construction.
2. Section 9's k-nearest-neighbour estimator (scikit-learn's continuous route) is prose only. A small scatter would show, for one sample point, its k=3 neighbour radius in the joint space and the counts that radius captures in each marginal strip.

## Minor findings
1. [C] The "noisy S" encoder fan (section 5) and the four-input codeword fan (section 6) at desktop width stack their .8/.2 edge labels at the crossing ("·2 ·2" overlap). At 768 px, the X=11 node of the section 4 Markov fan drops onto the edges' path. Place edge labels near the source end and keep inputs in one column.
2. [C] Lavender and coral mean "MI gap / excess" in section 1, then "codeword Z0 / Z1" in section 6, and the section 5 encoder hues are separate again. Each change is stated locally, as the visual vocabulary requires, but the gap/excess hues reappear as codeword identities two sections later. Consider neutral codeword hues with shape cues (circle/diamond are already used).
3. [B] P5 and P10 change some numbers but still reuse the XOR and common-bit constructions. They are acceptable as transfer only because their B-probability (.1) and label flip (.2) differ.

## Verified clean
- Coverage: MI's three forms, PMI, symmetry and bounds, channel capacity, conditional MI with synergy/redundancy and the co-information sign warning, DPI with its equality condition and sufficiency, Fano, the IB objective with block-coordinate updates and non-convexity, variational bounds with gap identities, VIB gradients, Gaussian/singular MI, plug-in bias, shuffles, G-test calibration, InfoNCE's log K ceiling and MINE's rare-event sensitivity.
- Necessary conditions are retained: finite differential entropies before subtracting, absolute continuity, the Markov factorization for DPI, β in nats for exp(−βd), and that a zero estimate is not independence.
- No page-level overflow or console errors. Labs start live with no prediction gates and all explanations are visible. Scratch and library routes are taught (finite helpers vs NumPy/SciPy/scikit-learn/PyTorch, with unit and flag pitfalls), and every practice task has a hint and solution.

## Corrections

Author: 2026-10-20. I changed only this topic's own files: `InformationReadingLesson.jsx`, `InformationReadingDrawings.jsx`, `InformationBottleneckDrawings.jsx`, `InformationEstimationDrawings.jsx`, `InformationVariationalDrawings.jsx`, `InformationDrawingKit.jsx`, `InformationGeometry.jsx` and `src/learn/data/mutual-information-models.js`. No programme under `public/learn-assets/mutual-information/` changed. No shared reader component, ledger, registry or vocabulary file was edited.

The checks are local, in the topic folder:
- `conformance-practice-numbers.py` recomputes every number in the rewritten tasks and writes `conformance-practice-numbers.json`.
- `conformance-practice-leaks.py` searches each rewritten task's answers (four or more decimals) and its setup phrases in the body, every drawing and lab source string, and every programme and its printed output. It also checks each task against the labs' fixed values and full control grids.
- `conformance-notation-scan.py` scans the source strings for raw sub/superscript notation.
- `conformance-information-curve.py` and `conformance-knn-figure.py` independently check the two new drawings.
- `conformance-rendered-check.cjs` runs in the browser. At each layout it confirms that the new text has rendered, scans the rendered learner text for raw `_`, `^`, braces and TeX, and checks every plot's SVG text for overlaps or text outside the drawing. It also sweeps the §5 plane lab (5 encoders × 6 values of β, plus noisy-S flips 0, .25 and .5) and the §7 bounds lab (5 reference × 4 decoder values). Results are in `conformance-rendered-r1/`.

Final run against a fresh production build (`dist-fix-mi`, port 5887, since removed):
- 0 page overflow and 0 console errors at 1280 px, 390 px and 768 px with 200% text;
- no SVG label overlaps or out-of-box text, including every swept state;
- no raw notation. The 17 remaining scan hits are set braces such as {−2, −1, 0, 1, 2} and library or file names.

I looked at all 55 figure captures at each layout (scratch `mi-conf/final/`), with particular attention to M23, M25, M26, M33, M35, M54, M56 and M57.

| Finding | Resolution | Check |
| --- | --- | --- |
| 1 P1 leak | A new three-mode sensor law with rows (.35, .15), (.045, .255), (.09, .11). A three-row law cannot be set in the 2×2 lab. Uniform-helper test with equal masses and with masses (0, .5, .5). | numbers, leaks |
| 1 P2 leak | Machine with Y = A AND B, P(A=1) = .6, P(B=1) = 1/8 (off the lab's .01 grid). Adds I(B;Y), I((A,B);Y) and I(A;Y\|B). The decoder part now shows a Bayes decoder that ignores A (error .075) despite positive MI. The inverting decoder is no longer reused. | numbers, leaks |
| 1 P4 leak | X uniform on {−2,…,2}, Y = X². H(Y) 1.521928, I(Y;Z₂) .170951, loss 1.350978. | numbers, leaks |
| 1 P6 leak | A one-sided encoder (X=0 always kept, X=1 → Z=0 with probability .3) under a label flip of .05. The section 4 lab offers only symmetric flips. The label-append case is replaced by a second noisy reading of Y (I = .769686 > .713603). | numbers, leaks |
| 1 P7 leak | New rows (.06, .26, .08) and (.33, .09, .18), Pₑ .41. The changed row (.24, .12, .24) exercises the lowest-index tie. | numbers, leaks |
| 1 P8 leak | The target changes first, to a flip of .05 (the §5 lab's label flip is fixed at .1). β = 1 and 1.5, crossover β ≈ 1.401339. The noisy keep-S encoder at flip .15 beats every deterministic candidate at β = 1.5. | numbers, leaks |
| 1 P9 leak | r = (.4, .6), β = 1.5, d = (.2, .9) nats, row (.655778, .344222). The base-2 misuse gives (.579894, .420106). | numbers, leaks |
| 1 P13 leak | Z = 3X + E (noise 1/3, off the σ slider's .05 grid), a ×1/1000 rescale (the lab offers 1 and 10), a standard-normal quartile quantizer (2 bits), and XOR with P(B=1) = .3 (I(Z;A) .118709). | numbers, leaks |
| 1 P15 leak | Species by year (not a penguin-lab view): MI .006822, G 3.253108 with p ≈ .516, the 2008+2009 merge, and I(species; year \| island) .001078 against the unweighted .000788. | numbers, leaks |
| 2 R–T label collisions | `Plot` now places point labels after all marks are known. Each label tries its requested offset and then eight neighbours. A placement is rejected if it overlaps another label or a mark, leaves the plot area (so tick and axis-title columns stay clear), or sits nearer another mark than its own. A label that fits nowhere moves to a wrapping key under the drawing, beside its marker shape. This fixes M25, M26, M54 ("capacity .278072" moved to the key at 768 px with 200% text), M33 and M35 at every layout. | rendered check + sweeps; screenshots |
| 3 raw underscores | All flagged expressions now use `InlineMath`: D_KL, Σ_z q_z, G_s, G_r, v_j, P_XZ, L_K, E_joint, 2^(−βd), the P10 identity and the P12 hint's g_μ. The free-energy bar labels in the drawings now read Gᵣ and βGₛ. | notation scan (source + rendered) |
| Gap 1 information curve | New M56 in §6, after the 40-update run. It runs the update to convergence from the informative start for β from 1.6 to 12 and draws the result as a solid amber curve on the §5 axes, with the five encoder markers, the β = 3 run outlined (.948951, .516595) and a dotted flat part at .531004. In the prose: runs collapse below about β = 1.56; the switch lies between 1.56 and 1.57 (slope .64 at the origin, 1/.64 = 1.5625); converged encoders lie on the noisy-S family. | `conformance-information-curve.py` (Python mirror) and `conformance-information-curve-critical.py` (switch point; noisy-S family check) |
| Gap 2 k-NN estimator | New M57 in §9, before the continuous-route paragraph. A 24-point standardized sample (seed 20261020, ρ = .8), point i with its k = 3 max-norm square (ε = .203993), the X strip (nₓ = 4) and the Y strip (n_y = 7), with the per-point term ψ(24)+ψ(3)−ψ(5)−ψ(8) = .558101. The sample mean of these terms, .446409 nats, equals `mutual_info_regression` for five seeds. The view is cropped to the neighbourhood. | `conformance-knn-figure.py` (scikit-learn 1.7.2) |
| Minor 1 edge labels / X=11 node | Graph edge labels now slide along their edge until they clear other labels. The noisy-S fan writes each input's split under the input and dashes the .2 edges. Where a panel is under 17 rem, the M23 encoders are drawn as one strip per input, so the four inputs stay in one column and no edge runs behind a node. | screenshots (M23, M15, M16) |
| Minor 2 codeword hues | Codewords are now light and dark warm greys, always with a circle or diamond and their names. §6 states this mapping. Lavender and coral in §§6–7 now mean only the rate and decoder gaps, as in §1. | screenshots |
| Minor 3 P5/P10 reuse | Kept, with this reason: the reviewer judged both acceptable transfer, since B-probability .1 and label flip .2 differ from the body. | — |

Left open:
- At 768 px with 200% text, M57's equal-axis view is small (about 190 px of plot), because the fixed axis margin takes a third of the column. Its counts are restated in the key and prose.
- M25 and M48 (phone and tablet) and M38 and M45 (768 px with 200% text) each still contain an element that scrolls inside its own region, with the scroll cue. These are the tables and graphs this round did not change, and I did not inspect them further.
- `ledger-row-proposal.json` (revision 6) binds the corrected files, with implementation in progress.

## Closure (independent reviewer, 2026-10-20)

Verdict: **accepted.** All three of my material findings are closed. Four minor residuals remain, listed below; they do not block.

How I checked: the build at http://localhost:4795. Scratch is in `conformance/batch07/mi2/`.
- I swept every range and select to both ends and every option (20 controls, 47 states): no page or console errors and no NaN.
- I ran the SVG overlap/out-of-box/scroll scan at 1280, 390 and 768 px with 200% text, and a raw-notation scan of the rendered text.
- I screenshotted M15, M25, M26, M45, M56 and M57.

1. **Practice leaks: closed.** My own Python (`-B`) recomputes every changed answer:
   - P1: MI .177198, PMI −1.693022 with contribution −.076186, uniform helper .827969.
   - P2: .384312, .326139, .058173, .262943, .121369.
   - P4: 1.521928 and 1.350978.
   - P6: .713603, .364652, and .769686 for the second reading.
   - P7: 1.355164 against the bound 1.386500; the changed row gives 1.424716.
   - P8: crossover 1.401339, −.070405, the corrupted encoder at .390160/.309106/−.073499, and −1.854412 against −.846265 at β=4.
   - P9: rows (.655778, .344222) and (.579894, .420106).
   - P13: ½log₂10 and .118709.
   - P15: MI .006822, G 3.253108, merged .005165.

   None of the answers or new setup phrases appears in the rendered body before the practice section. None appears in any lesson programme either. The one programme output that contains a practice answer, `mi_changed_task.stdout.txt` (P10's .174466), is P10's own solution file, linked inside its solution disclosure. The new laws (three-row, AND, one-sided channel, ×1/1000, species by year) cannot be set in any lab.
2. **R–T label collisions: closed.** At 768 px with 200% text, M25 and M26 are legible; names that do not fit move into a key beside their marker. No text-on-text overlap was flagged at 390 or 768 px.
3. **Raw notation: closed.** No raw `_` or `^` appears in the rendered learner text outside library and file names.
4. **New figures: correct.** M56 shows the converged information curve, with the β=3 point (.948951, .516595) and the flat part at .531004. M57 shows a k-NN square with ε=.203993 and strips with nₓ=4 and n_y=7, matching its prose.

Minor residuals:
- At 1280 px, the section 4 Markov fan (M15/M16) still has its ".9/.1" and ".8/.2" edge labels touching at the crossing; the scan flags four pairs in each.
- At 1280 px, M56's "β = 3" label runs into the outlined marker and the "keep S" label.
- At 768 px with 200% text, M25's "keep N" label sits about 35 px above its square, next to the noisy-S cross. Pull it down to the marker.
- In the shuffle lab (M45), a "0.0248" tick label reports outside its SVG box at both slider ends.
