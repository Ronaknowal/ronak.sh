# Differential Geometry: independent review of revision 3

Reviewed on 18 October 2026. This is stage 4: the independent review of the finished content and runtime. I did not write the lesson or its design, and I made no edits to lesson source, shared files, the ledger or the registry.

**Read:**

- `skills/lesson-authoring/SKILL.md`, including the 15 failure modes
- `references/review.md`, including the learning-experience checklist
- `visuals-and-labs.md`, `teaching.md` and `visual-vocabulary.md`
- design r1 and r2, `independent-design-review-r1.md` (with Closure r2) and `reading-flow-revision.md`

**Reviewed source (working tree):**

- `src/learn/data/topics/differential-geometry-riemannian-manifolds.jsx`
- `DifferentialGeometry{Foundation,Curvature}Drawings.jsx`, `DifferentialGeometryReadingLabs.jsx`, `DifferentialGeometryReadingPrimitives.jsx`, `differential-geometry-reading.css`
- `differential-geometry-reading-models.js` and `differential-geometry-reading-examples.js` (generated)
- `scripts/build-differential-geometry-reading-examples.py`

There are no separate `public/learn-assets` files for this topic. The 18 programmes are embedded in the generated examples module, and the downloadable file is the same `CodeBlock` text by construction.

Scratch is in `scratchpad/diffgeo-review/` (outside the repository): the venv, the extracted programmes, `indep.py`, `review.cjs`, 184 screenshots and contact sheets.

**Verdict:** the mathematics and the accepted-design corrections are almost all in place. The programmes, checks and anchors pass. Not ready: five material findings need focused fixes. Two are lab drawings escaping into the controls, one is a wrong caption number, one is an edge-on Exp drawing and one is raw subscript notation. None needs restructuring.

## Checks run

- **Author verifiers.** `python -B check-numbers-r3.py` reports 36 numbers and no leak. `node check-models-r3.mjs` reports 100 model values. Both pass.
- **Programmes.** All 18 were executed in my scratch venv (Python 3.12.8, NumPy 2.4.4, SymPy 1.13.1, torch 2.6.0, pymanopt 2.2.1, geoopt 0.5.1). Every stdout is identical to the displayed output, apart from the trailing newline the build strips.
  - The Pymanopt calls run as the lesson describes them: `pymanopt.function.numpy`, `Problem(..., euclidean_gradient=)`, `SteepestDescent(verbosity=0).run(problem, initial_point=)`, `Sphere(3)` and `Stiefel(3, 2)`.
  - geoopt `PoincareBall(c=1.0).dist` runs as described.
- **Independent recomputation (`indep.py`):**
  - Armijo on diag(1, 2, 4) from (1,1,1)/√3 at tolerance 10⁻⁶ is stationary at iteration 23.
  - The fixed step 0.4 ends in a 2-cycle with |z| = 0.288675 = 1/(2√3) and value 1.25.
  - Ring lengths at s = 0.5, 1 and 1.5 match design M3. The disk ring at ρ = 1.5 is 13.378657.
  - K = −1.0000 in the warped chart (0.3, 0.2), the half-plane (0.4, 1.7) and the disk (u = 0.7), computed with Brioschi finite differences.
  - The pair (0.5, 0), (0, 0.5) gives d = 1.680700.
  - The arithmetic-midpoint determinant is 1.421875, and cos 1 = 0.540302.
  - DG19 and DG27 are covered in findings 3 and 8.
- **Hand checks.** I worked through these by hand:
  - every prose and practice value (practices 1–13);
  - the derivations: warped K = −w″/w, polar Christoffel symbols and the line's accelerations, sphere Laplace–Beltrami, Hess = Proj(∇²f̄ v) − (x·∇f̄)v, the curvature 2(μ − λ), L² ≤ 2TE, the transport closed form and the projection-transport length;
  - the sectional, Ricci and scalar curvature conventions (Lee's sign; the sphere comes out positive).
- **Leak scan.** I searched for 33 practice phrases and values outside §10, across the prose, drawings, labs and programmes: 310, −50, 0.766, (2, 0, −1), 2.222, 13]], 6.4469, 0.1484, 3π/2, (t, 2), 50°, 5π/18, 7.85, 1 + (q, diag(1, 9), diag(2, 3), 2.598, π/3, 1/4, diag(1, 3, 7), 5.264, −12, 75°, 45°, (0.6, 0), 2.9605 and others. The only hits were coincidental: (0, −1, 0) as a transport arrival, π/3 as DG12's θ and 225° for L1.
  - The labs cannot reach a practice answer: L1 moves in 15° steps; L2 has shear ≤ 1.5 and k ≤ 2.5; L5 has b ≤ 1.75; L6 moves in 15° steps.
- **Browser.** I built to `dist-diffgeo-review` with a scratch Vite config containing only the React plugin, so no shared generated files were rewritten. I served it on 127.0.0.1:5852 after confirming the port was free on IPv4 and IPv6, and drove it with Playwright on Edge.
  - **Layouts:** 1280; 390; 768 at 200% root text. All 37 figures and labs rendered, with no page or console errors and no page overflow.
  - **Screenshots:** every figure and lab at all three layouts (111), plus 23 non-default lab states per layout (69). I looked at contact sheets of all 60 phone captures, the first two 768/200% sheets and the desktop overflow states.
  - **Links:** all 8 `/learn` links resolve to an element with the target id. The Topology anchor `3-distinguish-a-cycle-from-a-hole` resolves to "3. Distinguish a cycle from a hole", and it is the same href at all three uses.
  - **Cleanup:** the server was stopped, port 5852 shows no listener in netstat, and the dist folder is deleted.

## Findings

### Material

1. **Rendering, L2 (`DifferentialGeometryReadingLabs.jsx:76`, `:78`).**
   - **Problem:** at k = 0.5 the physical gradient is (2, −4), and its arrow and "gradient" label leave the SVG. The SVG has `overflow: visible` and the arrow is drawn outside the clip group. The arrow runs across both sliders and through the readout, at desktop and at phone (`desktop-lab-lab-metric-gradient-0.png`, `phone-lab-lab-metric-gradient-0.png`).
   - **Fix:** clip the arrow to the plot, or scale the plot to the gradient's range (it reaches (2, −4) at k = 0.5). Recheck k = 0.5 and k = 2.5 at both shear extremes.
2. **Rendering, L4 (`DifferentialGeometryReadingLabs.jsx:138`).**
   - **Problem:** the tangent-step arrow is drawn at 92 px per unit. Its length is step × ‖grad‖, which reaches 1.5 × √5 ≈ 3.35, or about 308 px, in a 256 px drawing. At start 180° and step 1 (length 2), the arrow runs out of the drawing through the "Starting direction" slider (`desktop-lab-lab-sphere-step-2.png`, `phone-lab-lab-sphere-step-2.png`).
   - Also, at start 90° and step 0.05, the labels "Exp", "normalized" and "start" stack on top of each other.
   - **Fix:** clip or rescale the arrow, or draw it in a separate tangent-line inset. Offset the labels when the points coincide.
3. **Correctness, DG19 caption (`DifferentialGeometryCurvatureDrawings.jsx:25`).**
   - **Problem:** the caption says "Two unit-speed circles" but then gives the latitude circle's tangent acceleration as sin θ cos θ = 0.433013. That value belongs to the longitude-angle parametrization, whose speed is sin θ. At unit speed the tangent (geodesic-curvature) part is cot θ = 0.577350; the normal part is 1 (both checked).
   - This is failure mode 13: a typed premise and a computed value that disagree. The drawn arrow length inherits the same inconsistency.
   - **Fix:** either describe the curves as "parametrized by longitude, speed sin θ" or switch to unit speed and state cot θ = 0.577350.
4. **Rendering and teaching, DG14 (`DifferentialGeometryFoundationDrawings.jsx:296–299`).**
   - **Problem:** the view azimuth is 30°, and the Exp ray runs along the meridian at longitude 30°. That meridian is seen exactly edge-on, so the geodesic from x to the antipode draws as a straight vertical diameter through the sphere's interior (`desktop-15-DG14.png`). The canonical exp-map picture, a tangent ray wrapping along a great circle, becomes a chord, which contradicts L3's "the chord leaves the surface".
   - **Fix:** choose a ray longitude about 60–90° away from the view azimuth so the meridian draws as a curve, and add the matching tangent-plane direction.
5. **Learning experience, raw subscript and superscript notation in learner text.** The brief's subscript check fails in §2, §3 and §6, including the core Christoffel derivation.
   - Raw underscores: `.jsx:67` (T_Φ(x)N), `:134` (∇_X Y, ∇_∂ᵢ ∂ⱼ), `:139` (∇_X Y − ∇_Y X), `:143` (∂_r G_ψψ, Γʳ_ψψ, Γ^ψ_rψ = Γ^ψ_ψr) and `:149` (∇_v). They also appear in the DG09 caption (`Foundation…:208`) and the L2 readout (`Labs.jsx:88`): ⟨ξ, v⟩_G.
   - Raw carets: `:187` (e^s), `:202` (Σ^t), `:213` (ℓe^(q¹/ℓ)) and `:274` (Σ₁^(±1/2)).
   - These render literally on the page; I confirmed this in the page text.
   - **Fix:** use `<sub>`/`<sup>` or inline math, as the other reading-flow lessons do.

### Minor

6. **Armijo fix asserted, not shown.**
   - The DG29 caption (`Curvature…:322`) and §9 (`.jsx:227`) say backtracking fixes the overshoot. Design r2 M1 required the computed evidence: "from step 1 it is stationary in 23 iterations at 10⁻⁶", which I confirmed.
   - Neither the caption nor `dg_step_size.py` prints it. `dg_rayleigh.py` runs on diag(1, 3, 6) instead.
   - **Fix:** add the Armijo line to `dg_step_size.py`, or the "23 iterations" to the caption.
7. **DG29 wording (`:322`, and the steps explanation).** "The objective curves 6 times as fast along z" has no stated comparison. The curvatures along y and z are 2 and 6, and the factor 1 − 6t uses the curvature 6 itself. Write "its curvature along z is 6 (along y, 2)".
8. **DG27 aria-label (`Curvature…:299`) is false.** It reads "a depth-three binary tree whose edges all have hyperbolic length 1.5". Only the first-level edges have length 1.5; the others are 2.8415 and 4.2949, because the levels are 1.5 apart radially, not along the edges. The caption is correct. Change the aria-label to "levels at hyperbolic distance 1.5, 3, 4.5".
9. **Fisher wording (`.jsx:205`).** "so its squared expectation is 1/[p(1 − p)]" literally means (E score)², which is 0. Write "the expected squared score".
10. **Missing conditions (failure mode 5).**
    - `.jsx:238`: Bonnabel's convergence holds under step-size conditions (Σγₖ = ∞, Σγₖ² < ∞) and bounded iterates.
    - `.jsx:242`: the Stiefel gradient Z − X sym(XᵀZ) is for the embedded (Euclidean) metric; the canonical metric gives a different gradient.
    - **Fix:** add one clause to each.
11. **Symbol reuse.**
    - **C** (`.jsx:198–199`) is the feature transform in Σ ↦ CΣCᵀ and, one line later, Σ₁^(−1/2)Σ₂Σ₁^(−1/2).
    - **ds²** (`.jsx:185`): "ds² + S(s)²dφ²" uses s for the geodesic radius inside the line-element symbol ds².
    - **(x·a)x** (DG10 caption, `Foundation…:225`): "a" is never defined; the prose uses ∇f̄.
    - **V** (DG32 caption, `Curvature…:408`) names the gradient without saying so.
    - **Fix:** rename C to A, write dr² or explain s, and define a and V where they appear.
12. **Drawing claims that contradict their labels.**
    - DG12 (`Foundation…:249–251`) draws the sphere patch as a slanted parallelogram. The sphere basis is orthogonal, and the slanted rose side is not R sin θ dφ long.
    - DG17 (`Curvature…:54`) draws ∂ψ at 0.6·r while the caption says its length is r.
    - The vocabulary says a drawn length is a claim. Draw a rectangle, and fix DG17's scale or its caption.
13. **Route note (`.jsx:32`).** It says "the last one also uses Pymanopt, PyTorch and geoopt", but the last programme is `dg_stiefel.py`, which uses NumPy only. The library programme is the second to last.
14. **Colour roles.**
    - L7 (`Labs.jsx:218`) draws the hyperbolic ring lavender and the sphere ring amber. Lavender is defined as the θ direction in §1–4, amber means the selected result, and the readout does not name this mapping.
    - DG23 shows K < 0 with cyan dotted rings. Design r2 specified hatching and value labels on a neutral fill; cyan means "comparison".
    - Neither is wrong for a reader with the labels, but both bend the stated vocabulary. Use neutral or patterns, or name the hues in the caption.
15. **Date mismatch (`.jsx:235`).** The prose says "Versions were checked on 17 October 2026", but the design and both library probes are dated 18 October.
16. **Small label collisions.**
    - L1 at 0°: the "0°" label sits on the φ₊ gap marker.
    - L5 at t = 2: the "∂r solid, ∂ψ dashed" legend sits on the point.
    - L3 at 0°: x and y overlap. This is expected, but the readout could say so.

## Verified clean

- **Design corrections, all present:**
  - The step-size contrast: 0.1 is stationary after 66 steps, 0.4 enters the 2-cycle at 1.25, and the factor 1 − 6t is computed (Armijo's number is missing; finding 6).
  - §7 order: route dependence → L6 → excess → Rm → warped family → Egregium → Gauss–Bonnet → rings → Ricci. "The same 90°" is named with its four routes. The 50° wedge appears only in practice 7.
  - Gauss–Bonnet: the octahedron (8·π/2 = 4π, V − E + F = 2) with compact, boundaryless, smooth, density and no-orientation conditions, the boundary term and the torus χ = 0 check.
  - L7 uses geodesic-polar rings with ℓ = 1, and DG27 reuses 2π sinh ρ.
  - K = −1 is named in three charts, with the disk metric stated before 2 artanh r.
  - The library programme uses (0.5, 0), (0, 0.5) → 1.6807. The pair (0.6, 0), (0, 0.8) appears only in practice 13.
  - Symbols: φ±, θ, ψ, Φ, W₁/W₂, ε, q¹/q² and ℓ (curvature length only) follow the scheme.
  - L2 shows df(v) = 4 as a fixed readout; I verified it in the shear and cost states.
  - geomstats is only named, with a dated note.
- **Theorems with their conditions:**
  - charts and atlas, with Hausdorff and second countability;
  - regular level sets and tangent spaces;
  - Levi-Civita existence and uniqueness, and its coefficient derivation;
  - Hopf–Rinow (connected, complete, no uniqueness);
  - injectivity radius π and the Log domain;
  - retraction definition and second-order agreement;
  - vector transport against parallel transport (DG31);
  - Theorema Egregium phrased as isometry ("stretching");
  - the Poincaré metric and distance;
  - the Riemannian gradient as projection, stated for the induced metric;
  - Fisher in scope, with the link to Second-Order Methods (6.25);
  - the SPD swelling effect (1.421875 against 1).
- **Practice:** all 13 solutions are correct and are not answered anywhere else on the page, in phrases or in examples.
- **Programmes:** the displayed code equals the downloaded code and the executed output.
- **Reading flow:**
  - Every figure comes before its walkthrough.
  - There are no card frames or banners, and no duplicated sentences.
  - There are no empty headings and no joined words outside code.
  - There is no author or process language in learner text; the only near case is "chart fixture" in a ValueError message.
  - There is no green.
  - The labs have one or two controls plus reset, and each control acts on the stated question.
  - The deeper subsections are marked "Deeper:".
  - The prerequisites note links four prior lessons by section, and every link resolves.
- **The real drawings exist:** tangent vector as velocity (DG05), metric as unit ellipses (DG07), Exp map (DG14, see finding 4), transport (DG20, L6, DG31) and angle excess (DG21).

## Closure needed

The material findings are 1–5. Rerun L2 and L4 at their extreme states and inspect them at all three layouts. Recompute or reword DG19. Recapture DG14. Rescan the page text for `_` and `^`.

The minor findings 6–16 are text or attribute edits. Rerun `check-numbers-r3.py` if any prose number changes.

## Closure

Checked on 18 October 2026 against the working-tree source and the corrections table in `reading-flow-revision.md`. I edited only this file.

**Checks rerun.**

- `check-numbers-r3.py`: 37 numbers, no leak. `check-models-r3.mjs`: 104 values. Both pass.
- **Programmes.** I re-extracted and executed all 18 in my scratch venv. Every stdout is identical to the displayed output. `dg_step_size.py` now prints "backtracking from first step 1: stationary after 23 iterations", which matches my earlier independent value.
- **Rendering.**
  - **Server.** The full `vite build` currently fails on another topic's in-progress source: `decision-theory-risk-cost-sensitive-decisions.jsx` imports `ConditionalLossLab`, which is not exported. This topic is not involved. I therefore served the working tree through a private Vite dev server (React plugin only, no HMR, no file watching, no generators) on 127.0.0.1:5852, after confirming the port was free on IPv4 and IPv6.
  - **Author's sweep.** I ran the author's `browser-check-r3.cjs` myself. At 1280, 390 and 768/200% it found 37 figures, 0 errors, 0 page overflow, 453 lab states swept and 0 issues at each layout.
  - **Captures.** My own run (`review2.cjs`) captured 190 images, including L2 at shear ±1.5 with k = 0.5 and 2.5, and L4 at (−90°, 1.5), (90°, 0.05), (180°, 1) and (−120°, 1.5). It found no page errors.
  - **Links.** All 8 links resolve, including Topology `#3-distinguish-a-cycle-from-a-hole`.
  - **Text scan.** The rendered learner text has no raw `_` or `^`. The only hits are inside code blocks.

| Finding | Status | Evidence |
| --- | --- | --- |
| 1 L2 overflow | **Closed** | The gradient (2, −4) and its label stay inside the plot at both shear extremes with k = 0.5, at desktop and phone. The readout shows ⟨ξ, v⟩ with a real subscript G. |
| 2 L4 overflow and labels | **Closed** | The arrow is capped and the label says "drawn shortened; true length 2" (or 1.5). The start, Exp and normalized labels separate at (90°, 0.05) and (−120°, 1.5). |
| 3 DG19 | **Closed** | `latitudeAcceleration` divides by sin θ. The caption gives acceleration 1/sin θ, normal part 1 and tangent part cot θ = 0.57735, and the drawing label reads 0.5774. 1² + 0.57735² = (1/sin 60°)² checks. |
| 4 DG14 | **Closed** | The ray longitude is 100°. The geodesic now arcs along the visible surface from x to the antipode, at desktop and phone. |
| 5 raw notation | **Closed** | Source and rendered-text scan: the only remaining `_` and `^` are in MathBlock TeX and code. |
| 6–16 minors | **Closed** | Spot-checked in source: the Armijo 23 in the caption and §9; the DG27 aria-label; "expected squared score"; the Bonnabel and Stiefel conditions; AΣAᵀ; (x·∇f̄)x; the route note naming `dg_library_routes.py`; the 18 October date; DG23's neutral dotted pattern. DG12 and DG17 are drawn to scale per the author's inspection; the sweep covers their geometry. |

**Nothing new broke** in the figures and states I inspected. One trivial note: at shear −1.5 the "unit ellipse" label touches the ellipse's stroke. It is legible, and the sweep's label-overlap test does not count strokes.

**Decision: accepted.** Server stopped (netstat shows no LISTENING socket on 5852, only TIME_WAIT). No dist folder exists: the dev server writes none, and the failed build left none.
