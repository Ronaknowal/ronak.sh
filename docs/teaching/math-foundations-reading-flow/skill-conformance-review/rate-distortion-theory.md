# Rate-Distortion Theory — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/rate-distortion-theory.
- All 48 figure/lab blocks were captured at 1280×900 and inspected as contact sheets (scratch `conformance/batch07/rd/`).
- A per-SVG text overlap, out-of-box and internal-scroll scan was run at 1280, 390 and 768 px with `html{font-size:200%}`; it found only one overlap, at 768 px.
- A KaTeX overflow probe, a raw-notation scan of the extracted text and a console check were run. There are no page errors and no page-level overflow.
- Python `-B` recomputed:
  - the binary frontier: R(.1)=.531004, R(.25)=.188722, r=.125, forward errors .015625/.4375, backward MI .252933;
  - the Gaussian results: water-filling .5log₂(9/2)=1.084963, the sign quantizer MSE 9(1−2/π)=3.270422, levels ±2.393654;
  - the high-resolution gap ½log₂(πe/6)=.254614, and the uniform-source gap ½log₂(2πe·3)−log₂6=.254614.

  All match the page.

## Material findings
1. [C] Three "join" figures are placeholders. Each shows two curves merging into one point, labelled with internal layout IDs "L0", "L1", "R0", with the meaning in a key ("L0: X̂ (known reconstruction)", "L1: E = X xor X̂", "R0: X = X̂ xor E") and a column of sentences joined by "↓" (failure modes 12 and 15). They are:
   - SVG 4, section 3 backward XOR construction;
   - SVG 16, section 6 Gaussian X̂+E=X;
   - SVG 30, section 7 two signs sharing one message.

   The first two are the field's canonical picture for the attaining test channel, so the core construction behind both closed-form frontiers is not drawn. Fix: see diagram gaps 1–3. Remove the L0/L1/R0 IDs from learner text in all three.
2. [D] Several practice answers are already on the page (failure mode 16):
   - **P1 (parity codebook 000/011/101/110, p=.3):** the section 1 lab has a checkbox per codeword and a free numeric p (`RateDistortionBinaryDrawings.jsx:13`, `Numeric` with step 'any'). Ticking those four and typing .3 prints the fixed rate, expected wrong fraction and worst block error.
   - **P3 (p=.3, D=.1):** the section 3 joint-table lab accepts p and D and prints the joint table, both forward conditional errors and the backward MI.
   - **P7 (variances 9 and 2, budgets 2.5 and 6):** the allocation lab accepts both variances and the budget and prints component errors, rates and the total.
   - **P2 (curve beyond D=.5):** answered in section 3, "beyond .5 … max(0, 1-H₂(D)) would incorrectly rise … the true rate stays zero".
   - **P4 (p=.1, n=10, exact zero error):** answered in section 4, "There is no contradiction: the limiting boundary R(0)=H₂(.1)…".
   - **P5 (D_new=100D):** answered in section 3, "requires λ_new=λ/100".
   - **P13, second half (sign quantizer at variance 6):** reachable by editing v in the Gaussian lab.

   Fix: either restrict the labs to the body fixtures (codebook toggles limited to the worked 000/111 and 000/001/110/111 cases; p and D as presets) or, preferably, change the tasks:
   - P1 with codebook 000/011/110 under p=.35 and a three-entry code;
   - P3 with p=.35, D=.15 and the labs locked to p ≤ .3;
   - P7 with three components;
   - P2/P4/P5 rephrased as new cases (for example a source with p=.3 evaluated at D=.4; n=12 with p=.2; a millimetre-to-micrometre change applied to an asymmetric cost table).
3. [E] Raw underscore notation in learner text (failure mode 18):
   - section 2 tables and prose: "D_min = 0", "D_zero = min(.4,.9) = .4", "For D≥D_zero";
   - section 3: "D_new=100D requires λ_new=λ/100";
   - section 4: "rate R_A", "rate R_B", "(n/2)R_A + (n/2)R_B", "KL(P_Xq || P_Xr_q)", "ε × d_max", "Each cost ≤ d_max";
   - section 5: "r_q=pq", "J(q)=I_bits(q)+λD(q)", "Actual I_nat+sD";
   - section 6: "D_total";
   - section 8: "E_X KL(q(z|X)||r(z))".

   Fix: render these with `InlineMath`, as the adjacent display equations are.

## Diagram and illustration gaps
1. **Binary backward test channel (section 3), material.** It is currently the placeholder join (SVG 4), a sentence chain and tables. Proposed drawing: the canonical backward binary symmetric channel.
   - Two X̂ nodes on the left (0 with mass .875, 1 with .125, amber/blue).
   - Two X nodes on the right (0 with mass .8, 1 with .2).
   - Straight edges labelled 1−D=.9 and crossed edges labelled D=.1, with each edge's joint mass (.7875, .0875, .1125, .0125) written beside it.
   - The ⊕E construction as a small XOR node on the crossed edges.

   Place it immediately before the joint-table lab and reuse the same edge masses in the table. A second small panel can show the forward conditional view (row-normalised .015625/.4375) for contrast with the symmetric forward candidate.
2. **Gaussian backward channel (section 6), material.** It is currently the placeholder join plus three separate densities (SVG 13–16). Proposed drawing: an adder diagram.
   - X̂∼N(0,6.75) and an independent E∼N(0,2.25) enter a "+" node that outputs X∼N(0,9).
   - Each branch carries a miniature of its density at the shared ±12 scale (reusing the three density plots), with variances annotated on the edges, so that "variances add, widths do not" is visible at the node.
3. **MSE conditional-mean (section 7), minor.** Replace the L0/L1/R0 join with the two source atoms −1 and +1 on a number line, both arrows converging into one message box Z, and an arrow from Z to the reconstruction 0 between them. The existing strip below already shows the mean.
4. **(minor) Section 4 converse.** The two inequalities H(Xⁿ|X̂ⁿ) ≤ ΣH(Xᵢ|X̂ᵢ) and the Jensen step are prose and formula only. A small bar comparison of R(Dᵢ) at several coordinates against R(D̄) on the convex curve would show the Jensen step. A chord over two Dᵢ on the binary frontier would serve.

## Minor findings
1. [E] At 768 px with 200% text, the "6 cells" and "10 cells" labels overlap in the uniform-source bounds figure (SVG 29).
2. [C] The uniform-source bounds caption says "The shaded band between them must contain the true R(D)", but no band fill is visible at desktop. Shade it, or describe it as the region between the curves.
3. [C] Legend text in the test-channel mosaics reads "reconstruction 0: colour", "reconstruction 1: colour". Name the colour or attach a swatch.
4. [C] The dotted lavender error segment for x=1.3 in the quantizer staircase (SVG 27) is too short to see at desktop width.
5. [B] Several sections still end with "↓" sentence chains after a real figure (sections 3, 5, 6 and 8). These are acceptable as summaries but repeat the failure-mode-15 pattern; the fixes in gaps 1–3 remove the worst cases.

## Verified clean
- Coverage: the lesson takes codebooks and indices through to an actual byte format with measured penguin data. Along the way it covers:
  - distortion as a declared cost and the information R(D), with its D_min/D_zero endpoints;
  - the binary bound and construction, and supporting lines with λ;
  - the converse with time-sharing versus channel mixing, and random-coding achievability with its bounded-distortion caveats;
  - Blahut–Arimoto with derivation, locked-start trap, column scores and certificate;
  - Gaussian R(D) with forward channel, sign quantizer, Lloyd, reverse water-filling, eigen-rotation, the high-resolution ½log₂(πe/6) gap and the Shannon lower bound;
  - the MSE-blur and perception distinction, and learned-codec bookkeeping.
- Necessary conditions are kept: the domain restriction of 1−H₂(D), iid and bounded-cost assumptions for the coding theorems, v>0 for the Gaussian infinite-rate endpoint, a positive start for BA, and finite-precision caveats on the certificate.
- Most core objects are real drawings: the bit strips with changed ticks, source-to-index flow, the cost grids, the test-channel mosaic, the candidate D–I scatter, the binary frontier with priced support line, the message-bottleneck block diagram, typical-set covering regions, BA score bars and gap curve, the array-axis grid, densities, conditional-mean lines, water-filling caps, covariance ellipses, the staircase and the byte-level header/payload grids.
- No page-level overflow or console errors at any layout. Labs start live with no prediction gates, and every explanation is visible. Scratch and library routes are taught (scalar BA vs NumPy/logsumexp and SLSQP; scratch water-filling vs brentq/eigh; struct/zlib codec). All 15 practice tasks have hints and solutions.

## Corrections

Made 2026-10-20 by the topic author, on the working tree. They are not an independent re-review. Check scripts are in the local topic folder `docs/teaching/math-foundations-reading-flow/rate-distortion-theory/`:
- `check-conformance-corrections-browser.cjs`: the render, label, notation and lab-sweep check;
- `check-practice-leaks-r5.py`: the practice-leak scan;
- `check-prose-numbers-r5.py`: 95 recomputed claims, extending r4, which is kept unchanged.

Evidence (screenshots, rendered text, lab states, browser report) is in `conformance-corrections-r5/` in that folder. The build went to a private `dist-fix-rd` served on port 5888. It was checked at 1280 px, 390 px and 768 px with 200% root text. The server was then stopped, the port confirmed free and the build deleted.

### Material findings
1. **[C] Placeholder joins. Resolved.** The `Flow` join with its L0/L1/R0 IDs is gone from all three figures, and the browser scan finds no `L0`/`L1`/`R0` tokens in the rendered text at any layout. A new topic file, `RateDistortionChannelDrawings.jsx`, draws the replacements:
   - D10 (section 3): an XOR combiner. X̂ and the lavender dashed error bit E enter a ⊕ node whose output is X. The prose now defines ⊕ as XOR.
   - D29 (section 6): an adder drawing; see gap 2.
   - D38 (section 7): see gap 3.
2. **[D] Practice leaks. Resolved by new tasks plus restricted labs.**
   - **P1:** a soil-moisture logger, codebook 000/011/110, p=.35. Answers: rate 2/3, cardinality rate .528321, wrong fraction .21525 and worst block error 2/3, because 101 is two bits from every entry.
   - **P2:** a source with p=.3. A positive-part helper is evaluated at D=.2, .4 and .8. The value at .2 is right, the value at .4 is right only through clipping, and the value at .8 is wrong because H₂(.8)=H₂(.2).
   - **P3:** a camera flag with p=.4 and D=.1. Answers: r=.375, joint table [[.5625,.0375],[.0625,.3375]], FP .0625, FN .15625, rate .501955.
   - **P4:** a door sensor with n=12 and p=.2. There are 4096 strings, 9 bits give only 512 indices, and 12H₂(.2)≈8.663.
   - **P5:** millimetres to micrometres on an asymmetric cost table [[0,2],[5,0]], λ .5→.0005, with a numerical check: I≈.387873, D=.52 mm, objective ≈.647873.
   - **P7:** three components with variances 9, 4 and 2, at budgets 2.4 and 7.5.
   - **P13, second half:** a variance-9 sign quantizer on a variance-4 source. MSE 2.090141, retuned 1.453521, limit 1.
   - **P9** now names the even-parity codebook directly instead of pointing to task 1.
   - **Labs.** D04 codebooks are a select of the four taught codebooks: 000/111, 000/001/111, 000/001/110/111 and all eight words. D12 p is a select of .1/.2/.5. D14 p is a select of .1/.5. That last restriction also closes a leak that was not listed: D14 at p=.2, λ=3 printed P6's optimum objective .552003.
   - **Programme.** `rd_practice.py` was updated for P1, P2, P5, P7 and P13, and its output was regenerated with `python -B`.
   - **Check.** `check-practice-leaks-r5.py` scans 72 answer and setup fragments across 26 sources: the body text with the practice section removed, every SVG label, every swept lab state, and every programme and output except the practice file. It finds 0 hits. One coincident value is excluded by exact label: the forward branch q=.5625 in D11 is a different quantity from P3's joint cell .5625.
3. **[E] Raw underscore notation. Resolved.** The listed cases now use real `<sub>`/`<sup>`:
   - D<sub>min</sub>, D<sub>zero</sub>, D<sub>new</sub>, λ<sub>new</sub>, KL(P<sub>X</sub>q ‖ P<sub>X</sub>r<sub>q</sub>), R<sub>A</sub>/R<sub>B</sub>, d<sub>max</sub>, r<sub>q</sub>, I<sub>bits</sub>, Iₙₐₜ, D<sub>total</sub> and E<sub>X</sub>.
   - Further cases found by the rendered scan: P6's g<sub>j</sub>, D<sub>λ</sub>, Z<sub>x</sub>, 2<sup>−λd</sup>, r<sub>0</sub>; D18's (1−aₙ)<sup>M</sup> and miss<sub>M</sub>; the BA table header 2<sup>−λd</sup>; and the brentq equation.

   The scan now reports only `{0,1}` and `{4,5}`, which are genuine set braces in the Lloyd example.

### Diagram gaps
1. **Binary backward test channel. Closed.** D11, immediately before the joint-table lab, is now the canonical drawing.
   - Two X̂ nodes (0: .875 amber circle, 1: .125 blue diamond) and two X nodes (.8, .2).
   - Straight branches labelled 1−D=.9 and dashed crossed branches labelled D=.1, with the joint masses .7875, .0875, .0125 and .1125, and a ⊕ marker at the crossing.
   - A second panel reads the same masses forward: q=.984375/.015625 and .4375/.5625.
   - The values are computed from `binaryOptimalChannel(.2,.1)`. The XOR product table and joint table below reuse the same masses.
   - At narrow widths (under 22 root-text units) the branch labels shorten, and every exact probability and joint mass is listed in reflowing HTML below the drawing.
   - New prose after the figure walks through it.
2. **Gaussian backward channel. Closed.** D29 is an adder.
   - X̂∼N(0,6.75) (blue) and E∼N(0,2.25) (lavender, dashed) feed a + node, which outputs X∼N(0,9) (amber).
   - Each branch carries a mini density on the shared ±12 axis and a shared 0–.3 density scale, with sd and ±1 sd baselines. The edges are annotated with their variances (at narrow widths, on the output edge only), and the output edge reads "6.75 + 2.25 = 9".
   - The three separate density panels it replaces are removed.
3. **MSE conditional mean. Closed.** D38 shows atoms −1 (amber) and +1 (blue) on a number line. Both arrows converge into one message box Z, and a dotted arrow runs from Z to the diamond x̂=0=E[X|Z]. The existing ruler and steps are kept.
4. **Jensen step. Closed.** The new D50, in section 4 before the Jensen sentence, draws the fair frontier, D₁=.02 (rate .8586) and D₂=.3 (rate .1187), the dashed chord with its midpoint .4886, and R(D̄=.16)=.3657 with the gap. These values avoid P11's .05/.25.

### Minor findings
1. **"6 cells"/"10 cells" overlap. Resolved.** The 10-cell label now sits on the left. No overlap at 768 px with 200% text.
2. **Band shading. Resolved.** Fill opacity rose from .12 to .3, and the caption says "lavender-shaded band".
3. **Mosaic legend. Resolved.** Each entry has a swatch and names the colour, for example "reconstruction 0: amber width".
4. **Short error segment. Resolved.** The x=1.3 segment is drawn 4 px wide with a 2/2 dash.
5. **"↓" summary chains. Kept by decision.** The worst cases were removed by gaps 1–3. The remaining chains in sections 3, 5, 6 and 8 follow real drawings and summarise derivation steps, which the record already judged acceptable.

### Checks run
- `check-prose-numbers-r5.py`: 95 pass. `rd_practice.py`: runs clean and its output was regenerated.
- Browser check at all three layouts:
  - no page overflow and no console errors;
  - no SVG label overlaps or labels outside drawings;
  - 21 sweep states (every select option, plus both ends of each numeric control in D04, D12 and D14) with finite readouts.
- `npm run check:repository` and `npm run check:content` pass.
- The browser and leak checks were rerun after the last layout fix, on a fresh build whose text was confirmed current.
- Screenshots inspected:
  - D10, D11, D29, D38 and D50 at all three layouts;
  - D49 at 768 px with 200% text;
  - D07 desktop;
  - D04 eight-word and D14 λ=8 sweeps.

### Left open
- The sweep flags "D14: mark outside drawing (path)" at every state. This is the clipped support line. It is clip-pathed in `Plot`, but its unclipped bounding box extends below the axis, so the flag is a measurement artefact. The painted line ends within the plot's clip margin. This predates the change.
- `Math as InlineMath` renders at a fixed 13 px, which is why `<sub>` was used in prose instead. That is a shared component and was not touched.
- No independent re-review yet.

## Closure (independent reviewer, 2026-10-20)

Verdict: **accepted.** All three material findings and both material diagram gaps are closed. No regressions found.

How I checked: the build at http://localhost:4795. Scratch is in `conformance/batch07/rd2/`.
- **Controls:** every range and select was swept to both ends and through every option (8 controls, 29 states). The 14 numeric editors were each given 0, 1, .5, 100, −1, 1e9 and text. There were no page or console errors, no NaN and nothing drawn outside a box.
- **Scans:** an SVG overlap/out-of-box/scroll scan at 1280, 390 and 768 px with 200% text found no problems, and a raw-notation scan of the rendered text found none.
- **Screenshots:** D10, D11, D29, D38 and D50 at all three layouts.

1. **Placeholder joins: closed.** No "L0", "L1" or "R0" text remains.
   - D10 is a real XOR combiner.
   - D11 is the canonical backward binary symmetric channel. Its masses match `binaryOptimalChannel(.2,.1)` and the tables below it: .7875/.0875/.0125/.1125, with forward conditionals .984375/.015625/.4375/.5625.
   - D29 is an adder with matched mini densities (6.75 + 2.25 = 9).
   - D38 draws two atoms converging into one message Z, reconstructed at E[X|Z]=0.
   - D50, the Jensen chord, is correct: 1−H₂(.02)=.858559, 1−H₂(.3)=.118709, chord midpoint .488634, R(.16)=.365690.
2. **Practice leaks: closed.** My own Python (`-B`) recomputes every changed answer:
   - P1: .21525, worst block 2/3, cardinality rate .528321.
   - P2: .159363.
   - P3: r=.375, joint table [[.5625,.0375],[.0625,.3375]], error probabilities .0625/.15625, rate .501955.
   - P4: 12H₂(.2)=8.663.
   - P5: I=.387873, objective .647873.
   - P6: .218670 and .552003.
   - P7: 3.567855 and 1.125531.
   - P11: .390160 against .451162.
   - P13: .792481, 2.090141, 1.453521.

   None of these values or the new setups (soil logger, camera flag, door sensor, micrometres, the three-component allocation, the variance-4 deployment) appears in the rendered body before the practice section. The one coincidence is the different quantity q=.5625 in D11, which is labelled. The restricted selects can no longer reach the old setups: D04's four taught codebooks, D12's p ∈ {.1, .2, .5} and D14's p ∈ {.1, .5}. Practice 6's optimum .552003 is no longer printed by D14.
3. **Raw notation: closed.** D<sub>min</sub>, D<sub>zero</sub>, λ<sub>new</sub>, R<sub>A</sub>, d<sub>max</sub>, I<sub>bits</sub> and the others now render as subscripts.

Minor residuals, not blocking:
- At 768 px with 200% text, D50's "R(D̄)" label sits on its ringed point and next to "mean of rates". At that layout D11's derived joint-law table shows only its first column without horizontal scrolling; a scroll hint is present.
- The pre-existing D14 clip-path bounding-box flag is a measurement artefact, as the author notes; it is not a painted mark outside the plot.
