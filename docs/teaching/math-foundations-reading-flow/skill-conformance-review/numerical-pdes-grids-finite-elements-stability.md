# Numerical PDEs, Grids, Finite Elements & Stability — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/numerical-pdes-grids-finite-elements-stability.
- The page has 70 `.npde-mechanism` blocks (each holds the plotted `figure` plus node strips, matrix cards and tables; 50 `figure` elements in all) and 11 investigations (`.npde-investigation`).
- The 50 figures and 11 investigations were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. The 70 mechanism blocks were captured at desktop and phone width. The contact sheets were inspected (`sheets/np*`, `npl*`, `npm*`).
- No document-level overflow and no console errors. Investigation tables scroll internally at phone width.
- Every investigation range, select and button was driven to both ends at desktop and phone width (136 states).
  - No SVG text outside its drawing or overlapping, and no page errors.
  - The only flags are the deliberate "Observed order: undefined" entries of the refinement table for exactly reproduced targets.
  - Results are in `nps.log`.
- The full rendered text (161 kB) was read in page order.
- Python `-B` recomputed the following, and all agree with the page:
  - quartic nodal errors h²/4 (1/256 at N=8);
  - 2D row centre 44.5 with neighbours −6.25 and −16;
  - interface at 1/3: R=2/5, q=5/2, T=1/6;
  - CN/BE/explicit factors at μ=8: −3/5, 1/9, −7;
  - N=3, r=.6 eigenvalues .4 and −.8;
  - CN k=7 μ≈12.3128 and spectral threshold .5198;
  - P1 errors h²/4, h²/√30, h/√3;
  - banded FE values 1.19, 1.5775, 1.91 and point-load weights 6/7, 1/7;
  - triangle stiffness row [13/12, −3/4, −1/3].
- Scratch is in `conformance/batch14/`: `np-text.txt`, `np.py`, `numerical-pdes-…/`, `…-labs/`, `…-mech/` and `sheets/np*`.

## Material findings
1. [D] Ten of the fourteen practice tasks reproduce worked body examples (failure mode 16). Several say so in their wording ("Recheck…", "Move the interface to x=1/3…").
   - **D** (`…jsx:375`, u=x(1−x), N=8: nodal, max, L2 and energy errors): F07's caption gives "1/256, 1/(64√30), 1/(8√3)".
   - **E** (`:378`, N=3, r=.6): the section 7 paragraph gives the matrix, the eigenvalues .4/−.8 and the (1,0)→(−.2,.6) update.
   - **F** (`:381`, μ=8 factors): section 8 gives "e⁻⁸, −7, 1/9, −3/5".
   - **G** (`:384`, interface at 1/3): the section 9 lab note gives "resistance 2/5, flux 5/2, interface temperature 1/6". The interface lab has a "Place interface exactly at 1/3" button.
   - **I** (`:390`, v=−1, c=1): the transport investigation offers velocity −1 and c=1.
   - **K** (`:396`, nodes 0,.2,.6,1): section 11 prints the reduced matrix [[7.5,−2.5],[−2.5,5]], the loads 10.6/−1.7 and the solution 1.56/.44.
   - **L** (`:399`, P1 rates): F42 derives h²/4, h²/√30 and h/√3.
   - **M** (`:402`, index (4,2) on the 2×1 grid): the index investigation's text says "Move to (4,2), address 7: the right neighbor is prescribed".
   - **N** (`:405`, triangle (1,2),(3,2),(1,5)): the triangle investigation is preset to these vertices and prints the stiffness row.
   - **B** (`:369`): the quadratic-plus-lift conclusion and the quartic changed target with defect +2h² are both stated in section 2.

   Fix: give each task a new instance.
   - D: u=x²(1−x) with N=6.
   - E: N=4, r=.7.
   - F: μ=3.
   - G: k=1/k=4 with the interface at 0.6.
   - I: v=−1, c=.5, three steps on a different pulse.
   - K: nodes 0,.3,.5,1 with source 1.
   - L: P1 for x³.
   - M: (1,3) on Nx=4, Ny=5.
   - N: vertices (0,0),(2,1),(1,3).
   - B: a cubic target.
   - Remove the 1/3 button, or change task G as above.
2. [C] The finite-difference anatomy, which the lesson's basic objects depend on, is drawn as near-empty dot strips with all values moved into tables and text cards.
   - The node "pictured list" (26 instances) is a grey line with small dots and index numbers. The values it is meant to show sit in a table below, and each instance repeats the caption "Cyan: interior entries of this pictured list. Violet: its two ends. Amber: selected entry. Horizontal position follows…" (26 times).
   - The central-difference stencil (section 2, "Actual centered curvature row at j=1"; "Quartic stencil at x=1/2") is three dots on a nearly flat curve, with the weights −16, 32, −16 given only as a text list ("Operand 0: −16 × 0 = 0 …").
   - The Taylor-pairing figure ("Paired expansions at x−h and x+h") is five horizontal dotted lines with no terms written on them.
   - Matrices T, A and L appear first as "Row 0 / c0 c1 c2" boxes, then again as tables ("c0,c1,… preserve the original column addresses…", 14 times).

   The canonical pictures are missing:
   - weights −1, 2, −1 (÷h²) drawn on three nodes under a sampled curve, with the row of the tridiagonal matrix highlighted beside it;
   - the two Taylor expansions as aligned columns whose odd terms visibly cancel.

   Fix:
   - Draw each node strip with its value as a bar or point height and the value labelled at the node.
   - Draw the stencil as three nodes with coefficient labels ("−1/h²", "2/h²", "−1/h²") and arrows into the row's single output cell.
   - Draw each matrix once as a cell grid with the active row outlined. The section 11 assembled-stiffness heat map already does this well and can be reused.
   - Replace the Taylor figure with a two-column term table drawn as aligned cells, with cancelling terms struck through in pink and doubled terms in cyan.
3. [C] The convergence and quantitative plots have no axis tick values and no data markers, so the claimed features cannot be read from them.
   - F10/F11 ("Nested physical grids", "Actual computed nodal errors on logarithmic coordinates") and F24 ("Halve only Δt…") are plain lines on unlabelled axes. Their ranges appear only as text ("log₂ N: 3 to 6, log₂ exact error: −14.48 to −7.52").
   - The slope-2 claim, the individual N=8…64 measurements and the first- versus second-order separation in F24 cannot be read off the drawing.
   - Most other plots likewise have only "Position x: 0 to 1 / Field value: …" text in place of ticks. Examples: F25/F26, where the interface temperature 1/11 is not marked, and F17, where the stability regions are not shaded and −μ is not marked.

   Fix:
   - Add tick labels.
   - Mark each refinement level as a point with its value.
   - Draw a reference slope-2 (and slope-1) triangle on the log–log plots.
   - In F17, shade the explicit-stable disk and the backward-stable exterior, and mark z=−αΔtλₖ for the lab's current mode.
4. [B] Process and implementation language reaches learners, and cautions are repeated after nearly every result:
   - "The browser investigations execute bounded JavaScript…";
   - "This specialized one-dimensional bridge complements the existing sparse multidimensional workflow";
   - "The certificate evaluates the exact rational values represented by the stored floating-point vector…" (repeated);
   - "Python 3 standard library. factor_spd computes…" paragraphs before every program;
   - "This is a declared two-grid calculation, not a claim about a full multigrid…";
   - "no universal linear-work two-dimensional factorization claim is implied";
   - "This is an exact scalar Riemann-face calculation, not an animation or a complete nonlinear PDE time solver".

   Fix: state the scope once in the opening ("small exact examples; general theory where stated"), delete the per-figure disclaimers, and reduce the program preambles to one sentence on what each checks.

## Diagram and illustration gaps
1. **The finite-element basis and reconstruction (core, section 11).** Only single hats are drawn ("Complete physical support of the middle hat", "Complete hat 1"). The canonical FE picture is never shown: every hat φ₀…φ₄ on the quarter mesh, then the same hats scaled by the solved coefficients Uᵢ and summed into the piecewise-linear Uₕ(x).
   - Proposed drawing, two stacked panels on the same x axis, placed before the local stiffness derivation:
     - Top: five hats in distinct identity hues, with their peaks labelled φᵢ(xᵢ)=1.
     - Bottom: the scaled hats Uᵢφᵢ (dashed) and their sum Uₕ (amber), with the exact x(1−x) in pale grey.
2. **The stencil-to-matrix-row correspondence (core, sections 2–3).** See material finding 2.
3. **Taylor cancellation (section 2).** See material finding 2.
4. **The method of lines (section 7, minor).** "One entire vector update" shows two curves. An x–t grid drawing, with the spatial stencil horizontally and the time step vertically, explicit (old-row arrows) beside backward Euler (new-row arrows), would show which values each scheme couples. This is the field's standard stencil-in-space–time picture.

## Minor findings
1. [E] Floating noise is printed for exact quantities: "Computed nodal discrepancy 2.776e-17", "Algebraic contribution 4.441e−16", "Physical residual upper bound: 3.553e-15". Report these as "0 (exact)" or "below 1e−12".
2. [E] Code identifiers and ASCII forms appear in prose: "position/k_left and (1−position)/k_right", "sqrt(h Σⱼ …)", "exact_field_budget", "jacobi_report". Use √ and plain words outside code.
3. [C] The diffusion investigation (`sheets/npl-desk-01.png`) opens at t=0, where all five fields coincide, so its default state shows no difference. Open at a later step with mode 7 and a coarse Δt, where the sign alternation is visible.
4. [C] "Cell averages at t=0" draws the cell averages as a continuous trapezoid line, while the transport investigation directly above draws them as cell bars. Use bars in both.

## Verified clean
- Coverage: all blueprint areas are taught:
  - restriction and reconstruction;
  - the FD row and its consistency proof;
  - assembly with boundary lift, SPD energy identity and LDLᵀ;
  - interpolation remainder, defect/residual algebra, maximum-principle inverse bound and a full error budget with exact certification;
  - refinement order, manufactured solutions, method of lines, explicit stability (positivity versus spectral) and the convergence proof;
  - BE/CN, the stiff-mode sign and the CN energy identity;
  - FV conservation, harmonic interface and Neumann compatibility;
  - upwind/centred, CFL and modified equation, Godunov face flux;
  - FE weak form, hats, assembly, point load and Galerkin orthogonality with norms;
  - 2D indexing, CSR, triangle mapping, Jacobi smoothing and two-grid correction;
  - the banded solver.
- Hypotheses are stated where needed. No false statement was found.
- A first-pass route is present in the opening. The canonical CFL dependency triangle and the Fourier-multiplier circle are drawn, as is the assembled-stiffness sparsity heat map.
- Investigations open with live results and have no prediction UI. The labs' controls act on mesh, scheme, velocity, interface, vertices and mode.
- Colour follows the declared mapping (cyan interior, violet ends, amber selected or positive, pink negative, and the declared method hues). No green or olive.
- Every practice task has a hint and an explained solution.

## Corrections

Author corrections, 2026-10-21 (not an independent review). Source: working tree on `main` after 189457cd. Changed lesson files: the topic entry, `NumericalPdeReadingPrimitives.jsx`, `NumericalPdeFoundationFigures.jsx`, `NumericalPdeEvolutionFigures.jsx`, `NumericalPdeElementFigures.jsx`, `NumericalPdeGeometry.jsx`, `NumericalPdeReadingLabs.jsx`, `NumericalPdeReadingFigures.jsx`, `numerical-pde-reading.css` and the new `NumericalPdeDrawings.jsx`. The models, programmes and their recorded outputs are unchanged. Check scripts and evidence are in the local topic folder under `conformance-fix/`; pre-edit copies are in `conformance-fix/before/`.

### Material findings
1. **Practice leaks.** Each of the ten tasks has a new object, new numbers and new wording, and its answers were recomputed with `practice_answers.py` (SymPy and exact fractions):
   - B: the cubic 2x³−3x+1 is reproduced exactly, and the quintic x⁵−x has τⱼ=10xⱼh² and eⱼ=(5/3)h²xⱼ(1−xⱼ²).
   - D: x²(1−x) with N=6.
   - E: N=4 and r=0.55. This r is spectrally stable but breaks positivity. The suggested r=.7 is spectrally unstable, so it would not test the same contrast.
   - F: μ=3, plus the crossover μ=1+√5 between backward Euler and Crank–Nicolson.
   - G: a three-layer wall. The two-material lab cannot represent it. The "Place interface exactly at 1/3" button is removed, and the slider steps by 1/30, so 1/3 can still be reached.
   - I: a single-cell spike on 8 cells with v=−1 and c=1/2, compared with the modified-equation diffusion.
   - K: nodes 0, .3, .5, 1 with source 1 and endpoints 1 and 0.
   - L: P1 for x³ on N=2, 4, 8, giving ratios 1.96 and 1.99.
   - M: (1,3) with Nx=4 and Ny=5.
   - N: vertices (0,0), (2,1), (1,3). Its zero coupling is explained by the right angle and the cotangent formula. The coarse-correction half of the old task was answered by the body, so it is removed.

   Two more leaks are fixed. The implementation practice now uses strength 5 on node .7, because the body already gave the old .35 case. Task O's worked figures (N68–N70), their prose and the changed-report programme now sit inside O's solution, because they used to be printed directly above the task. Checks:
   - `leak_check.py` searches every answer and setup phrase in the rendered body with practice removed (dumped by `dump-body.cjs`) and in every programme's output. It reports all clean (`leak-final.log`).
   - `lab-reach.mjs` enumerates 1112 reachable lab states and finds that none reproduces a revised setup.
2. **Finite-difference anatomy.** These changes are in the primitives, so they apply to every instance:
   - The node strip (`Mesh`) now draws each value as a stem and point at its physical position, with the value written above it and the address below. When neighbouring labels would collide, they alternate between two rows or are rotated. The 26 repeated captions are replaced by one convention sentence before N01.
   - `Stencil` now draws the operands as nodes, writes each coefficient under its node (N04: "−1/h² = −16", "2/h² = 32"), and draws arrows into a single output cell. N04 adds row 1 of A as a cell grid with the active row outlined.
   - `Matrix` is now an SVG cell grid with row and column addresses and optional outlined row or cells. The "Row 0 / c0…" boxes, the 14 duplicate tables and the "c0,c1,…" caption are gone. N07 shows T with its load column, N09 shows L and D, and N30 outlines the active row.
   - N05 (Taylor) is now an aligned table of each term's coefficient in u(x−h) and u(x+h), with odd terms struck through in pink and doubled sums in cyan.
   - N24 adds the explicit space–time stencil.
3. **Quantitative plots.**
   - `Plot` now has tick values on both axes, optional point marks and labelled markers, and underlay/overlay layers. The axis keys name each axis instead of giving a range.
   - N19 and the refinement lab use `LogErrorPlot`. It marks N=8…64 and labels each error (1/256…1/16384), with tick values N and 2⁻ᵏ and a slope-2 triangle.
   - N32 is now an error plot against the spatial ODE, with slope-1 and slope-2 triangles. A grey line shows Crank–Nicolson measured against the PDE flattening at the spatial floor 0.00052. Its prose is updated.
   - N29 shades the explicit disk amber and the backward-stable exterior violet. The diffusion lab adds the z plane with this mode's z=−μ marked, or an off-scale arrow and a sentence when μ is too large.
   - N34 and the interface lab label the interface temperature (u=1/11).
   - N47 and N50 label their point values. N25 and N24 mark their samples.
4. **Process language and repeated cautions.**
   - The scope is stated once in the opening.
   - The "browser investigations execute bounded JavaScript", "specialized bridge", repeated exact-certificate, two-grid, CSR "no universal…" and Riemann-face disclaimers are deleted.
   - Every "Python 3 standard library. identifier…" preamble is now one sentence on what the programme checks.
   - Lab lesson-notes and figure captions are trimmed: "not measured convergence data", "retained actual stdout", "not a fresh iteration campaign" and similar are removed. N23 no longer reprints the certificate programme's stdout.

### Diagram gaps
1. **FE basis and reconstruction.** New figure N45b, after the shape-function paragraph and before the local stiffness. It has two stacked panels on one x axis: the five hats in identity hues labelled φ₀…φ₄, then the dashed Uᵢφᵢ summing to the amber Uₕ over the pale x(1−x), with U₀…U₄ labelled. The walk-through follows it.
2. **Stencil-to-row.** See material finding 2 (N04).
3. **Taylor cancellation.** See material finding 2 (N05).
4. **Method of lines.** New `SpaceTimeStencil` drawings: explicit Euler in N24 (three old values with weights r, 1−2r, r feeding one new value) and backward Euler in N30 (new-row links −r, centre 1+2r, the old value with weight 1, the whole row outlined as one solve).

### Minor findings
1. **Floating noise.** `tiny()` prints "0 (below 10⁻¹²)" for magnitudes below 10⁻¹². It is used for the algebraic contribution, the residual bounds, the scaled residual, the nodal discrepancy, N22's float residuals and the refinement errors. "undefined" is no longer rendered. The order cell reads "— (no previous nonzero error)", and `number(null)` renders "—".
2. **Identifiers and ASCII forms.** The preambles have no identifiers. "sqrt" is replaced by √ and "||·||" by ‖·‖. kL/kR, uL/uR, qL/qR, q_out, u_bath, ν_num, K_II…, k_max, h_max and the L2 subscripts now use real subscripts.
3. **Diffusion opening state.** The lab opens with N=8, mode 7, two steps and the first update at t=.05, where all five fields differ. The z-plane marker shows z=−12.313. Reset returns to this state, and the opening prose is updated.
4. **Transport line plot.** "Cell averages at t=…" is removed, and the lab draws bars only. In `CellBars` the exact translated averages are now dashed cyan cell tops rather than a joined line, and the label carries the time and step.

### Verification
- Esbuild parses every changed file, and `scripts/find-jsx-comma-text.mjs` passes on them.
- Production build in a private `dist-fix-npde`, served on 127.0.0.1:5920.
- `check-rendered.cjs` checks every drawing at 1280×900, 390×844 and 768×1024 with 200% text, with all practice disclosures open. Per drawing it reports SVG text clipped by the drawing, text–text overlaps, and text crossed by any drawn line, axis, curve, arrow or dot; grid lines and the deliberate Taylor strike-throughs are excluded. It also reports document overflow and console errors, and scans the rendered text for raw `_ ^ { }`, TeX and the words undefined, NaN, null and Infinity.
- The same script in sweep mode drives every investigation range to both ends and every select through all of its options, at all three layouts, and repeats the label and stroke tests.
- Final results (`check-final.log`, `sweep-final.log`): zero issues at every layout. Earlier rounds found and fixed the following:
  - stencil coefficient collisions at 768/200% (labels now wrap onto two lines);
  - the Taylor table width (it now lists coefficients of shared terms);
  - the explicit space–time weights crossing arrows (the weights now sit under the old nodes);
  - log-plot end labels and slope triangles crossing the data (the triangles now sit beside the data);
  - z-plane labels on the circle and the off-scale text (those labels are now drawn only when they fit, and the off-scale note moved to prose);
  - CellBars tick labels stacking (ticks that would sit too close are now dropped);
  - hat band labels crowding (they now alternate rows);
  - the interface-lab label hitting the axis at position .9 (the axis now has more room below zero).
- The author looked at contact sheets of N04, N05, N07, N09, N19, N24, N29–N32, N34, N45b and the diffusion and transport labs at desktop, 390 and 768/200% (`shots-final/`).
- Prose names stacked panels "upper/lower". No left/right references to panels remain.

### Open
- At 768 px with 200% text the shared reader keeps a 280 px sidebar, so drawings get about 205 SVG units. Dense node strips (nine nodes) then rotate their value labels. This is a shared presentation item, not changed here.
- `NumericalPdeLabs.jsx` and `numerical-pde-labs.css` are unreachable legacy files and were left untouched.

## Closure

Closure review, 2026-10-21, independent of the fixer. Source: working tree above 189457cd (sha1 prefixes: topic `a85225752f34`, `NumericalPdeReadingPrimitives.jsx` `bbf70f498931`, `NumericalPdeFoundationFigures.jsx` `7b3441edc207`, `NumericalPdeEvolutionFigures.jsx` `178756688153`, `NumericalPdeElementFigures.jsx` `04172fee03ed`, `NumericalPdeGeometry.jsx` `9b4fa2eafdbd`, `NumericalPdeReadingLabs.jsx` `9be9a22f879f`, `NumericalPdeReadingFigures.jsx` `22af58b79a0e`, `NumericalPdeDrawings.jsx` `213c7d8e6d18`, `numerical-pde-reading.css` `6415e3bf717e`), served as a production build on http://localhost:4795.

Verdict: **ACCEPT**. Every material finding, diagram gap and minor finding is closed. Five minor items remain; none blocks closure.

What was checked:
- The author's `check-rendered.cjs` was rerun against the shared server, in static mode with screenshots of all 71 mechanisms per layout and in sweep mode with a screenshot of every lab state. At 1280, 390 and 768 px with 200% text:
  - 0 overflow and 0 console errors;
  - 0 raw markup and 0 bad words in learner text;
  - 0 figures with clipped, overlapping or stroke-crossed labels;
  - 0 sweep issues over every range end and every select option of all 11 investigations.
- I looked at the desktop contact sheets for all 71 mechanisms and at selected phone and 768@200% views (N04–N07, N24–N29, N05, N19, N32, N45b, and the N27 and N49 sweep states).
  - N04: nodes with coefficients "−1/h² = −16", "2/h² = 32" and arrows into (A₀U)₁=2, with row 1 outlined in the cell grid.
  - N05: aligned Taylor coefficient table, with odd terms struck through in pink and sums 2/0/2/0/2.
  - N07: T with its load column (17/8, 1/8, −7/8) and nodal values 23/16, 3/4, −1/16.
  - N09: L and D, with pivots 2, 3/2, 4/3.
  - N19/N20: log plots with labelled 1/256…1/16384 and a slope-2 triangle.
  - N24/N30: space–time stencils. Backward Euler with r=1/4 gives the new vector (2/17, 12/17, 2/17).
  - N29: amber explicit disk with a violet-shaded exterior. The z-plane in the diffusion lab marks z=−12.313 off-scale.
  - N32: error plot with slope-1 and slope-2 triangles and the CN-versus-PDE floor.
  - N34/N35: u=1/11 is labelled.
  - N45b: five hats, then the dashed Uᵢφᵢ summing to Uₕ over x(1−x).
  - The diffusion lab opens at N=8, mode 7, t=.05, where explicit Euler alternates sign with amplitude 11.3.
  - Transport: bars with dashed cyan exact tops only.
- Practice: every hint and solution was read in the rendered page with all disclosures open (`practice.txt`, `practice.png`). Task O's N68–N70 and its programme sit inside its solution. The implementation practice uses strength 5 on node .7.
- Leaks: `leak_check.py` on a fresh rendered-body dump (`body.txt`) is clean for B, D, E, F, G, I, K, L, M, N and the implementation practice. `lab-reach.mjs` checked 1112 states, none reproducing a task. By hand: the diffusion lab's r=1.6/steps at N=4 never equals .55, and the triangle lab is preset-only.
- `find-jsx-comma-text` is clean on the topic and all NumericalPde*.jsx files.
- Python -B recomputed (`nums.py`):
  - A: 29/16, 5/4, 5/16.
  - B: f=−20x³, and A applied to (5/3)h²x(1−x²) gives 10xh².
  - D: L2² = 247/9797760 (0.005021), energy² = 59/6480 (0.09542), max 0.01216 at x≈0.919.
  - **E: eigenvalues 0.678, −0.1 and −0.878, so the matrix is spectrally stable. The threshold 1/(2cos²(π/8)) = 0.5858 exceeds .55, and r=.7 would be unstable, so the fixer's change from the suggested .7 is correct. (0,1,0) maps to (.55, −.1, .55).**
  - F: e⁻³ = 0.0498, −2, 1/4, −1/5, crossover 1+√5.
  - G: q = 80/9, interface temperatures 20/9 and 4/3, weighted-average flux 13.2.
  - I: 1/8, 3/8, 3/8, 1/8; centre moves 1.5 cells; variance 3/256, equal to 2νt.
  - K: [[25/3, −5], [−5, 7]] with right side 43/12 and 7/20, solution 161/200 and 5/8, which are exact.
  - L: 19/80, 79/1280, 319/20480, ratios 1.962 and 1.991.
  - M: index 6, centre coefficient 58, neighbours 7, 3 and 9.
  - N: det 5, the stated gradients and stiffness, and a right angle at vertex 1.
  - Implementation practice: (.15, .525, 1.05).
  - O: 45/65536 and 2567/2304000.
  - N32: amplitudes 0.82087 and 0.82139, so the floor is 0.00052.

Evidence: scratchpad `conformance/closure/npde/` (`static/`, `sweep/` with `sweep.json`, `static.log`, `sweep.log`, `body.txt`, `practice.txt`/`.png`, `sheets/`, `nums.py`, and the copied check scripts).

Remaining items (all minor):
1. N22 "Whole-field bound" prints the bare rational 21990232555521/2251799813685248, and this round deleted the sentence that explained it. The same table shows the exact residual upper bound, a positive certified quantity, as "0 (below 10⁻¹²)". Fix: print "≈0.0097656 (exact rational …)" and "below 10⁻¹²" without the leading 0.
2. The `poisson_refinement_orders` programme output still prints "order=undefined" six times, and the programme is unchanged. Fix: print "order=—" or "n/a" in the code and regenerate the recorded output.
3. In the refinement lab (N20) the "Exact mesh error" column reads 0.0039, 0.001, 0.0002 and 6.104e−5. The computed column reads 0.00391, 0.00098, 0.00024 and 0.00006, and "0.0002" understates 1/4096=0.000244. Fix: use the fractions 1/256…1/16384 or the same five decimals.
4. In the transport lab, the centred scheme with c=1.5 at step 16 labels its y ticks as fractions (133/25, −108/25), while the readout says 5.3226 and −4.3226. Fix: use decimal ticks.
5. The hat lab prose prints "gradient -2.5" with an ASCII hyphen, and its axis label reads "φ1(x)" rather than φ₁(x). Optional, and it predates this round: label the N17 budget-bar segments on the bar.

Open item carried over from the fixer: the 280 px sidebar at 768@200% rotates the value labels on dense node strips. These were inspected; they are legible, and the sidebar is a shared presentation item.

### Closure follow-up (author, 2026-10-21)
1. N22 now shows the whole-field bound as ≈0.0097656, with one sentence saying it is evaluated as an exact fraction and shown rounded. The positive exact residual bound reads "below 10⁻¹²".
2. The `poisson_refinement_orders.py` programme now prints "not assigned (no previous error)" or "not assigned (exact error 0)" instead of "undefined". It was re-run (Python 3.12, `-I`) and its stored expected output in `numerical-pde-examples.js` was replaced with the new stdout.
3. In the N20 refinement table, the computed and exact columns now share one four-significant-figure format (0.003906, 0.0009766, 0.0002441, 0.00006104).
4. `CellBars` y ticks are decimals. With the centred scheme at c=1.5 and step 16 the ticks are 0, −1420 and 1240, matching the decimal readout.
5. The lab's displayed numbers use a true minus sign (for example "gradient −2.5"), and the hat axis label renders as φ₁(x).

Checks: parse and comma-text checks pass; private build on 127.0.0.1:5920. `check-closure.cjs` checks each changed item (`conformance-fix/closure.log` and `closure/`). `check-rendered.cjs` gave zero issues at all three layouts, both in the default states and in the full sweep (`check-closure-render.log`, `sweep-closure.log`). The server was stopped and the dist directory deleted.

### Closure recheck, 2026-10-22

Independent recheck of the closure follow-up on the shared production build (http://localhost:4795) at 1280 px, 390 px and 768 px with 200% text. Verdict: **confirmed, with one minor residue on item 5**. Items 1–4 are closed and nothing regressed.

Checked (evidence: scratchpad `conformance/closure/npde2/`, `items.cjs`, `items.json`, screenshots, `sweep/`, `sweep.log` and `body.txt`):
- **N22.** The whole-field bound reads "≈0.0097656", followed by the sentence that says it is evaluated as an exact fraction and shown rounded. The exact residual upper bound reads "below 10⁻¹²". Recomputed with Python -B: 21990232555521/2251799813685248 = 0.0097656250000004. Closed.
- **Refinement programme.** The rendered output has no "undefined". The order lines read "order=not assigned (no previous error)" or "order=not assigned (exact error 0)". Closed.
- **N20.** The computed and exact columns share one format: 0.003906, 0.0009766, 0.0002441 and 0.00006104. These match 1/256…1/16384, and the first-row order cell is "—". Closed.
- **Transport lab.** Both schemes were driven at both Courant ends and both step ends. All ticks are decimals, for example centred, c=1.5, step 16: 0, −1420 and 1240, against a readout minimum of −1423.9025 and maximum of 1239.132. No fractions appear. Closed.
- **Hat lab, axis label and prose.** The axis label renders as "φ₁(x)", and the prose uses a true minus, for example "falls with gradient −4". Closed.
- **Regression.** `check-rendered.cjs` in sweep mode on the shared server gave 0 overflow, 0 errors, 0 raw notation, 0 bad words, 0 figures with issues and 0 sweep issues at all three layouts. `leak_check.py` on a fresh rendered body is clean for every task. `find-jsx-comma-text.mjs` is clean on the topic and the NumericalPde*.jsx files.

Remaining (minor):
1. **Hat lab ledger, ASCII hyphen.** The "Both adjacent contributions to global hat row …" table still prints its "Hat gradient" cell with an ASCII hyphen ("1: 1, 2 | -4"), while the stiffness cell next to it uses "−4". This happens in every hat and element state. Source: `NumericalPdeReadingLabs.jsx` line 324, where the second row entry `(side === 0 ? 1 : -1) / element.width` is passed raw. Fix: wrap it in `number(...)` like the neighbouring cells.

### Closure recheck 2, 2026-10-22

This recheck covers the coordinator change: the "Hat gradient" cell should print a true minus. It ran against the production build at http://localhost:4795 at 1280, 390 and 768 px with 200% text. Scratch files are in `conformance/closure/npde3/`: `hat.cjs`, `hat.json` and `*-N49-last.png`.

Verdict: **confirmed.**
- **Sweep:** 42 hat-lab states per layout, covering both meshes, both loads, every selected interior hat (1–3) and every selected element (0–3).
- **Hat gradient cell:** it now shows only true minus signs. The values are 4, −4, 12, −12, 6, −6, 5, −2.5 and 2.5. These match ±1/width for the uniform quarters and the refined mesh.
- **Other checks:** no ASCII-hyphen negatives anywhere in the lab text, and no undefined, NaN, Infinity or null. No console errors.
- `find-jsx-comma-text.mjs` on NumericalPde*.jsx: clean.
