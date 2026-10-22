# Dynamical Systems Theory & Chaos — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (fixes are narrow; the drawings and teaching are close to reference quality)

Evidence:
- Rendered page: http://localhost:4795/learn/topic/dynamical-systems-theory-chaos.
- All 56 `section.flow-lab, main figure` elements (F00–F55) were captured at 1280×900 and at 768×1024 with `html{font-size:200%}`, and inspected as contact sheets. The 390 px layout was covered by the automated scans only.
- The rendered-text, SVG-bounds/overlap, scroll-container and console scans ran at all three layouts. The full rendered text was read in page order.
- Python `-B` recomputed:
  - the Euler/exact cooling 4.852245 and the tube exit ln 2.5;
  - the cubic values .204124 and .353553;
  - the two-cycle .513045/.799455, the multiplier .16 and the forecast horizons 19.0023/18.42/13.8;
  - the fold 2/(3√3), e^(−π) and the phase-gap limit .382683;
  - Euler oscillator energy 25.252474 at h=.2 and the Lorenz Hopf threshold 24.7368;
  - the h=2 kick–drift states.

  All agree with the page.
- Scratch is in `conformance/batch09/` (`d-scan.txt`, `d-text.txt`, `d/`).

## Material findings
1. [D] Nine of the 15 practice tasks are answered on the page or by a reachable lab state (failure mode 16).
   - **Task 3 (x′=0, ±x³):** section 2 classifies all three and explains the equal zero derivative (F05 and "Linearize, then check the correct boundary").
   - **Task 5 (q′=−q+6p, (1,0) vs (0,1) at ln 2):** F18/F19 and the prose compare exactly these starts. The np.exp-versus-expm bug is explained in the paragraph before `dynamics_transient.py`.
   - **Task 6 (r′=r/4−r³; radii 0, .3, 1; phase π/4):** this is the section 5 default (a=.25, r₀=.3; "one starting at radius 1 spirals inward"). The F23 lab default φ=π/4 prints the limiting gap .382683.
   - **Task 7 (logistic 2.5/3.2/3.5/3.9/3.83 from .217, 1,000 discards):** this is exactly the F29 atlas lab's construction and jump buttons.
   - **Task 8 (r=4, x₀=.75; zero derivative replaced by 10⁻¹²):** F33 and "What does a positive rate establish?" answer both parts.
   - **Task 9 (rate .4, error 10⁻⁵, tolerance .02):** the F34 caption gives n=ln(2000)/0.4≈19.0023 for exactly these values.
   - **Task 10 (itinerary RL; P(.25≤x≤.75)):** the F36/F37 itinerary lab's Append buttons build RL and print its interval and repeating point. The F41 lab default and the body give 1/3.
   - **Task 11 (kick–drift, h=2, three steps):** the F51 right panel draws the three states (−3,−2), (5,4), (−7,−6) and states that they grow.
   - **Task 14 ([0.2,0.6] preimages):** this is exactly F40 and its caption ([0.1,0.3] via L, [0.7,0.9] via R, total .4).

   Fix:
   - task 3: x′=−x⁵, x′=x²;
   - task 5: q′=−q+4p, p′=−3p;
   - task 6: r′=r/9−r³, φ=2π/3;
   - task 7: r=3.74 and 3.63;
   - task 8: r=3.7 at its nonzero fixed point;
   - task 9: λ=.3, δ₀=10⁻⁷, ε=.05;
   - task 10: RRL and P(x≤.1);
   - task 11: h=2.5;
   - task 14: [0.1,0.3].

   Remove the h=2 iterates from F51, or keep only the line pair there.
2. [E] Raw exponent notation is printed in learner text, captions, legends and readouts (failure mode 18). Examples:
   - F01 caption "x(t)=8e^(−2t)… 8e^(−0.5)";
   - section 2 "the linear flow repeatedly applies e^(Jt)";
   - section 4 "radius decays as e^(−0.4t)";
   - F18 legend "p = p₀e^(−2t)", "direct q₀e^(−t)", "transferred 6p₀e^(−t)(1 − e^(−t))";
   - F24 readout and section 5 "e^(−4πa)", "e^(−π)";
   - F34 "10⁻⁵ e^(0.4n)";
   - F44 SVG "volume × e^(−41t/3)" and its prose;
   - F47 legend "exact 8e^(−2t)" and readout "e^(−2h)".

   They come from the topic file (3 occurrences) and from `DynamicalSystems{LaterSections,NumericsDrawings,PlaneDrawings,StateDrawings}.jsx`. Other prose on the same page already uses superscripts (e⁻ᵏᵗ). Fix: use superscript glyphs or `InlineMath` throughout, with `exp(…)` only where a superscript cannot render (SVG).
3. [E] At 768 px with 200% text, most drawings do not recompose; they scroll, and half of each drawing is hidden (failure mode 9).
   - The scan finds 120 scrolling containers, with 34 `div.dyn-scroll` regions overflowing by 229 px.
   - In `d/sheet-z768-02.png`, the pitchfork (F12) shows only a<0 and the left half of the branches, the hysteresis loop (F14) loses its right fold, and the radial-decomposition figure (F20) loses the radial and tangential labels. Every drawing is preceded by "Scroll sideways to see the complete drawing…".
   - At this layout the scan also reports 15 SVG label overlaps and 12 labels outside their SVG.

   Fix: give the `dyn-scroll` drawings a narrow-layout composition. Stack the paired panels (F05, F06, F07, F09, F13, F15, F19, F21, F23, F27, F43, F51), and let the single plots scale to the column with labels sized for the zoom. Drop the per-figure scroll instruction once a drawing fits.

## Diagram and illustration gaps
None material. The basic objects and the field's canonical pictures are all drawn before they are used:
- state versus position (F00), rate as a slope (F01), flow composition versus Euler (F02) and finite-time blow-up (F03);
- the ε–δ stability tube (F04), linearization as a disturbance-to-rate map (F06) and the flow/map stability regions (F07);
- the phase line and potential with basins (F08–F11), the pitchfork and fold/hysteresis diagrams (F12–F14);
- phase portraits with nullclines, centre/spiral/saddle (F15–F17) and nonnormal transfer (F18–F19);
- the radial/tangential decomposition, Hopf cycle, phase gap and Poincaré return map (F20–F24), and the trapping annulus (F25);
- cobweb, zoom and the two-cycle (F26–F28), the logistic bifurcation atlas (F29), tangent chains and pair separation (F30–F34);
- the tent stretch-and-fold, itinerary intervals and covering, conjugacy square, preimage probability and invariant density (F35–F42);
- Lorenz projections, equilibria and volume contraction (F43–F44), RK4 probes and the solver mesh (F45–F46);
- Euler instability and symplectic kick–drift, area and modified energy (F47–F52), and the ML transfer pictures (F53–F55).

Minor, optional additions:
1. Section 9 states sensitive dependence for the Lorenz flow but draws it only for maps. Two Lorenz trajectories from starts 10⁻⁸ apart, in the x–z projection with a log-separation strip beneath them (the flow analogue of F31), would show that the butterfly is chaotic and not merely complicated.
2. Section 8's "folding" for invertible flows (a horseshoe or baker's-map square cut, stretched and stacked) would connect the tent map's 1-D fold to how a 3-D attractor folds without crossing itself.

## Minor findings
1. [E] Desktop label collisions:
   - F07: "−1+i" overlaps "Re λ < 0";
   - F24: "section: p = 0, q > 0, upward" sits on the orbit rings;
   - F41: the H(x) annotation "probabili…" is cut at the plot edge, and "rises without bound at 0 and 1" crosses the density axis;
   - F45: "y (span 0.15)" overlaps "accepted endpoint";
   - F36: the axis "0" collides with "apply R⁻¹: [1/2, 1]" and "apply L⁻¹".
2. [C] Two consecutive labs (F08 and F09) each carry their own copy of the same "parameter a / initial x₀" controls, kept in sync. Keep one control row under the pair, or state that the second view reuses the first's controls and omit the duplicate.
3. [B] The programme `dynamics_original.py` is named after the authoring history. Rename it to `dynamics_pair_separation.py`.
4. [E] The sticky site header overlays the tops of F21, F24 and F50 mid-scroll. This is a site-shell matter.

## Verified clean
- Coverage and correctness:
  - state/flow/map;
  - existence and blow-up;
  - the four stability notions with counterexamples;
  - Hartman–Grobman scope;
  - phase lines, basins and Lyapunov/LaSalle;
  - pitchfork, saddle-node and hysteresis;
  - nonnormal transient growth;
  - Hopf and Poincaré maps, with Poincaré–Bendixson stated with its hypotheses;
  - logistic period doubling, Feigenbaum, Li–Yorke and Lanford;
  - finite-window Lyapunov exponents with a zero-derivative caveat and a positive-exponent-on-a-fixed-point counterexample;
  - tent-map proofs of mixing, dense periodic points and sensitivity (Devaney/Banks), conjugacy, invariant density and ergodic qualifications;
  - Lorenz equilibria, divergence and the Tucker proof;
  - RK4 from scratch versus DOP853, tolerances, events and shadowing;
  - Euler instability and symplectic modified energy;
  - edge of stability, RNN Jacobian products and rollout error.

  Every recomputed number matches. Necessary conditions are stated (C¹, hyperbolicity, compact positively invariant region, "almost every").
- No document-level overflow at any layout and no console errors. Desktop has only the minor collisions listed above.
- Colour follows the module vocabulary (amber selected/attracting, lavender comparison curves, cyan second operand dashed, coral for the Euler error). There is no green or olive, and roles are labelled in legends and on the marks.
- Labs are live with one to three controls each. There are no prediction gates, and explanations are visible. Scratch (standard library, Fraction, RK4) and library (expm, solve_ivp) routes are taught. All 15 tasks have hints and solutions, plus a complete implementation-solutions file.

## Corrections (author, 2026-10-20)

Applied by the topic author; this is not an independent review. Source: working tree on 189457cd.

Files changed:
- `src/learn/data/topics/dynamical-systems-theory-chaos.jsx`;
- `src/learn/components/lesson-labs/DynamicalSystems{LaterSections,ReadingFlow,ReadingPrimitives,StateDrawings,LandscapeDrawings,PlaneDrawings,MapDrawings,TentDrawings,NumericsDrawings}.jsx` and `dynamical-systems-reading.css`;
- `src/learn/data/dynamical-systems-reading-examples.js`, regenerated by `build-reading-examples-r3.py` from `content-prepared/programmes-r3/`. The earlier `programmes/` folder and `build-reading-examples-r2.py` are kept unchanged as the earlier receipt.

No shared reader component, ledger, registry, manifest or generated metadata was edited. Stable figure IDs D01–D56, URLs and section anchors are unchanged; one figure, D57, was added.

Check scripts, in the topic folder `docs/teaching/math-foundations-reading-flow/dynamical-systems-theory-chaos/`:
- `check-conformance-corrections.py` recomputes every new or changed number and re-runs the practice programme against its recorded output. It also checks that the task 7 parameters are off the atlas grid and that the Hopf and energy labs cannot reach the task 6 and task 11 setups, and it scans the sources for raw exponent notation. Result: no failures.
- `check-conformance-corrections-browser.cjs` runs against a production build at 1280 px, 390 px and 768 px with 200% root text. Its last run is saved as `conformance-corrections-browser-report.json`:
  - stale-build guard: all new text is present;
  - page overflow 0, console errors 0;
  - scrolling regions 0 (drawings, equations, tables, figures, labs), and 0 "Scroll sideways" notes;
  - SVG labels outside their drawing or overlapping another label: 0 at all three layouts;
  - `undefined`, `null`, `NaN` or `Infinity` in learner text, table cells, captions, keys, readouts and SVG text: 0;
  - 116 lab states swept at 1280 px and again at 768 px with 200% text (every choice, each slider at both ends, and a ten-letter itinerary word): 0 label problems, 0 bad words, 0 practice strings;
  - practice answer and setup strings (54) in the body, captions, figure marks and programme output outside the practice section: 0;
  - raw-notation hits: only the API names `t_eval` and `solve_ivp`.
- `write-ledger-row-proposal-conformance.py` writes `ledger-row-proposal.json`.

The build went to a private `dist-fix-dynamical`, served on port 5896. I looked at every figure and lab at 768 px with 200% text (contact sheets of all 57), and at the changed figures at 1280 px and 390 px. The server was then stopped, the port confirmed free and the directory deleted.

### Material findings
1. **Practice leaks. Resolved.** Each leaked task has new numbers and a new context or object. Hints, solutions and the implementation programme were recomputed (`dynamics_practice.py`, recorded output regenerated).
   - Task 3: x′ = −x⁵ and x′ = x² (one-sided attraction, pole at 1/x₀). The repair is now `quadratic_solution` at x₀ = 0.4, t = 2, 2.5, 3 (2, pole, unchecked −2). Section 1 still uses x′ = x² from x(0) = 1 to show blow-up; it does not classify the origin, so the task answer is not there.
   - Task 5: sensor/actuator errors q′ = −q + 8p, p′ = −3p. Starts (0.5, 0) and (0, 0.5) at the peak time ln(3)/2 ≈ 0.549306 give norms 0.288675 and 0.775791. The bug is now "each coordinate decays at its diagonal rate" instead of np.exp versus expm. The transient lab is fixed to the coupling 6 and rate 2, so it cannot reach this system.
   - Task 6: r′ = r/9 − r³ with radii 0, 0.2, 0.6 and φ = 2π/3. The limit gap is 1/√3 ≈ 0.577350 and the return multiplier e<sup>−4π/9</sup> ≈ 0.247520. The labs offer a ∈ {−0.25, 0, 0.25, 1} and φ ∈ {0, π/8, π/4, π/2, π}, so neither setup is reachable.
   - Task 7: insect model from x₀ = 0.3 with 600 discards, at r = 2.875, 3.345, 3.6275, 3.739 and 3.935. All five are off the atlas's 0.01 grid, which the check script confirms. The residual test is now the r = 3.345 two-cycle (2.78 × 10⁻¹⁶ analytic, 1.03637 × 10⁻⁶ rounded).
   - Task 8: r = 3.7 at its fixed point 1 − 1/3.7 (exponent ln 1.7 ≈ 0.530628). The second question is now a five-update burn-in that hides the zero derivative at x₀ = 0.5 (finite average 0.347804). The diagnostic returns a fixed-point residual instead of exact equality.
   - Task 9: reactor forecast with λ = 0.3, δ₀ = 10⁻⁷, ε = 0.05, giving ln(500000)/0.3 ≈ 43.7412 updates.
   - Task 10: a new object, the doubling map. The itinerary lab reaches every tent word up to length 10, so a tent word could not be used. RRL gives [3/4, 7/8] and the repeating point 6/7; the repair test uses RRL and LLR. The probability asked is now P(x ≤ 0.1) = H(0.1) ≈ 0.204833; the lab offers only [0, 0.25], [0.25, 0.75] and [0, 1].
   - Task 11: h = 2.5, beyond the boundary. States (−5.25, −2.5), (21.3125, 10.625), (−85.328125, −42.65625); step eigenvalues −0.25 and −4; hyperbolic level set. D52's right panel now draws only the line pair q − p = ±1 through (1, 0); the h = 2 iterates are removed. The body sentence now says task 11 "steps beyond" the range.
   - Task 14: target [0.3, 0.5], with preimages [0.15, 0.25] and [0.75, 0.85] and total 0.2. D41 stays at [0.2, 0.6] and has no controls.
2. **Raw exponent notation. Resolved.**
   - Prose, captions, keys and readouts now use `<sup>`: e<sup>Jt</sup>, e<sup>−0.4t</sup>, e<sup>−4πa</sup>, e<sup>−π</sup>, e<sup>−41t/3</sup>, 8e<sup>−2t</sup>, 8e<sup>−0.5</sup>, e<sup>0.4n</sup>, the D19 key terms and the D48 readout e<sup>−2h</sup>.
   - The D45 SVG uses a raised `tspan` for exp(−41t/3).
   - `DynKey` now wraps its text in a span, so a superscript stays inline instead of becoming a separate flex item.
   - The source scan finds no `e^(`, `10^` or `^{` outside TeX. The rendered scan finds only `t_eval` and `solve_ivp`.
3. **Drawings scrolled at 768 px with 200% text. Resolved.**
   - `DynScene` no longer has a rem minimum width or a scroll region. Every drawing scales to the column, and paired panels stack through `.dyn-pair`. The D55 grids now use `minmax(min(100%, …), 1fr)`.
   - When zoomed text makes labels small relative to the prose, labels are enlarged by up to 1.2 (measured with a 1rem probe, so a live text-size change re-measures). `DynPlot` widens its margins and tick and axis-label offsets by the same factor.
   - Equations shrink in two stages (0.84em, then 0.7em) before they would scroll; none scroll now. Tables wrap, and the D46 table puts one coordinate per line.
   - The "Scroll sideways" note is removed.
   - Labels that collided at the zoom were repositioned: D01, D02, D03 (strip moved down), D04, D11, D13 (the a = 0 note moved to the key), D19, D21 (the arrow names are short and the values stay in the caption), D30, D31, D38, D39, D42, D47, D54, D56, and the phase-line height.
   - Limit: at 768 px with 200% text, SVG labels render at about 0.55–0.6 of the body text. They are legible but smaller than prose, because the shared 280 px sidebar leaves a column of about 411 px. That sidebar is a shared presentation item that is not edited here.

### Diagram gaps (optional additions)
1. **Lorenz sensitive dependence. Drawn as D57**, placed in section 9 with a lead sentence before it and a walk-through after.
   - It shows two RK4 paths (h = 0.005) from the D44 path's state at t = 24, (2.1651, 0.9259, 22.3764), and a partner 10⁻⁸ away in x.
   - The x–z projection draws the last five time units thicker, with the two endpoints as a circle and a square. Below it, a log₁₀-separation strip has a dashed slope line for λ ≈ 0.906.
   - The separation first exceeds 1 at t ≈ 20.105 and is about 12 at t = 25. Both values are computed live in the caption and cross-checked in Python (20.105, 12).
2. **Horseshoe or baker's-map folding. Not added.** The reviewer marked it optional. Section 8's tent stretch-and-fold already carries the mechanism, and a correct invertible folding picture is a new drawing beyond this correction scope. It is left for a later content revision.

### Minor findings
1. **Desktop label collisions. Resolved.**
   - D08: the "Re λ < 0" label moved to the middle-left.
   - D25: the section description moved into a key with the ring and filled markers.
   - D42: "probability" is anchored inside the plot. The "rises without bound" text moved into a new caption.
   - D46: "accepted endpoint" moved below its marker.
   - D37: rows are 76 units apart, so the axis "0" clears the "apply R⁻¹/L⁻¹" labels.
   - The scan reports 0 overlaps at all layouts.
2. **Duplicate D09/D10 controls. Resolved.** The controls sit only under D09. The lead before D10 and its readout say that D10 uses the a and x₀ set there.
3. **Programme name. Resolved.** `dynamics_original.py` became `dynamics_pair_separation.py` (examples key `pairSeparation`), and the file list in Sources now uses code formatting.
4. **Sticky header over F21, F24 and F50. Not changed.** This is the site shell, outside lesson scope.

Coordinator addition, also resolved:
- `dynNumber` prints "—" for a missing value instead of "undefined".
- The prose words "undefined" and "null case" were rephrased ("has no value", "trivial case"), and so was the D22 readout.
- The D30 readout now agrees in number ("1 distinct value").

## Closure

Checked: 2026-10-20 against the fixer's working-tree changes on commit 189457cd (fresh build at http://localhost:4795). Evidence (in `conformance/batch09/`):
- scans at 1280, 390 and 768@200% (`d2-scan.txt`), with no document overflow and no console errors;
- the rendered text re-read (`d2-text.txt`);
- a full-range sweep of all 17 sliders (`d2-probe.txt`). Its "mark outside" flags occur identically at every control value, on clip-pathed curves (blow-up, steep cubic ends, branches). A visual check (`d2-svgs.png`) shows those marks are clipped at the plot edge, and no readout is NaN or Infinity;
- targeted 768@200% crops of the flagged labels (`d2z-svgs.png`).

Verdict: **ACCEPT**. All three material findings are closed; the residuals below are minor.

1. Material finding 1 (practice leaks): **closed.** The nine leaked tasks have new numbers or contexts, and none is reachable in a lab; I checked each against the live controls:
   - task 3: −x⁵ and x²;
   - task 5: q′=−q+8p, p′=−3p; the transient lab's coefficient is fixed at 6;
   - task 6: r′=r/9−r³ with phase 2π/3; the Hopf lab offers a∈{−.25,0,.25,1} and φ only in {0,π/8,π/4,π/2,π};
   - task 7: start .3 and r=2.875/3.345/3.6275/3.739/3.935; the atlas grid steps by .01 from 2.5 and starts at .217;
   - task 8: r=3.7; the sensitivity lab offers only r∈{3.9,2.5};
   - task 9: rate .3, error 10⁻⁷, tolerance .05;
   - task 10: moved to the doubling map, word RRL and P(x≤.1);
   - task 11: h=2.5; the body shows only h=2;
   - task 14: [0.3,0.5].
2. Material finding 2 (raw exponent notation): **closed.** No "^(" remains in the rendered text. The SVG shows "volume × e^(−41t/3)" with a real superscript.
3. Material finding 3 (scrolling at 768@200%): **closed.** Only code blocks scroll; no drawing scrolls.
- The F08/F09 duplicate control row is merged into one. D57 (the Lorenz pair from a 10⁻⁸ offset at t=24, with the same RK4 step and a separation strip) is added. Both minor diagram suggestions are therefore satisfied except the optional horseshoe.
- Desktop and 390 px: no SVG text overlap and no text outside its box. The F07, F24, F36, F41 and F45 collisions from the review are gone.

Remaining minor items (not blocking):
1. At 768@200% the scan reports 6 labels slightly outside their SVG and 3 touching pairs. All stay readable in the crops:
   - the phase-line strips' "state x" and "x₀" (svg 17, 26) and the basin-strip end labels (svg 20);
   - "× F′(x₀) = 1.5" against "x₁ = 0.4" (F30 tangent chain);
   - "ψ(y) = 0.095492" sitting on the arrow above "x ↦ 4x(1 − x)" (F39 conjugacy square);
   - "volume × e⁻⁴¹ᵗᐟ³" against "schematic, not to scale" (F44).

   Add a few px of padding, or a second row for these.
2. Label size: at 768@200%, labels are about 0.55–0.6 of body size. The fixer lists this as open; it is the shared 280 px sidebar follow-up.
3. Practice 14's second part, P(x ≤ 0.5)=½, follows directly from the symmetry stated in the body. It is acceptable as a check, but a non-symmetric threshold (for example x ≤ 0.2) would make it transfer.
4. The sticky site header overlaps tall figures mid-scroll. This is a site-shell matter.

### Follow-up after acceptance (author, 2026-10-20)
1. **Labels at 768 px with 200% text.**
   - The phase-line strips have more height: the "state x" baseline moved up, and the x₀ label is clamped inside the strip. The radial line is 94 units high, and the basin-strip labels moved down.
   - F30 (D31): rows are 92 units apart, so "× F′(xₙ)" no longer touches the next "xₙ₊₁" label.
   - F39 (D40): the ψ labels moved off their arrows, and the map label moved below the arrow (scene height 264).
   - F44 (D45): the scene height is 176, with the volume and "schematic" labels spaced apart.
   - Also fixed: D01 cart names, the D05 ε label, the D07 remainder label, D10 y ticks (0 and 1), D46 x ticks, D51 y ticks, wider left margins on D15 and D35, and the x-axis title offset in every plot (45 units).
   - The browser check is now strict: a label may protrude at most 0.5 px, and any bounding-box contact counts as an overlap. It reports 0 at 1280 px, 390 px and 768 px with 200% text, and 0 across both 116-state sweeps.
2. **Practice 14.** The second part now asks for the tent interval that maps onto x ≤ 0.2 and its probability: y ≤ ψ⁻¹(0.2) = (2/π) arcsin √0.2 ≈ 0.295167. This is checked in `check-conformance-corrections.py`. The D42 lab offers only [0, 0.25], [0.25, 0.75] and [0, 1], so it cannot reach this event; the sweep finds no "0.295167".

Rebuilt in `dist-fix-dynamical` on port 5896. The report and contact sheets were refreshed. The server is stopped and the directory deleted.

### Closure follow-up (2026-10-20)
- Remaining item 1 (labels at 768@200%): **closed.** The scan at 1280, 390 and 768@200% reports 0 SVG labels outside their drawing and 0 overlaps (`d3-scan.txt`). That covers the phase-line strips, F30, the F39 ψ labels and F44.
- Remaining item 3 (practice 14): **closed.** The task now asks for the tent interval mapping onto x ≤ 0.2 and its invariant probability, 2/π·arcsin√0.2 ≈ 0.295167 (recomputed). Neither value is printed on the page. The F41 lab offers only the intervals [0,.25], [.25,.75] and [0,1], so it cannot reach the event.
