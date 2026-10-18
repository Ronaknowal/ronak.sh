# Differential Geometry & Riemannian Manifolds — design revision 1

Topic: `differential-geometry-riemannian-manifolds` (Mathematics foundations, Advanced Mathematical Structures). Mode: improve, full delivery under the lesson-authoring skill as updated 10 October 2026. This design waits for independent design review before content is written. Every number below is printed by [design-fixtures-r1.py](design-fixtures-r1.py); its saved output is [design-fixtures-r1.stdout.txt](design-fixtures-r1.stdout.txt). Sections A–T of that output are byte-identical under NumPy 2.3.5 and 2.4.4. Section U ran in a scratch environment outside the repository.

The published lesson, revision 2 from September 2026, is copied with hashes in `original/revision-2-published/`. That folder is git-ignored and serves as a local rollback copy only.

## 1. Assessment of the current lesson

The September lesson is mathematically careful, and most of it should stay. Its 11 sections already separate:

- points from charts;
- the differential from its metric gradient;
- induced from chosen metrics;
- local from global geodesic claims;
- connection coefficients from curvature;
- stationarity from optimality.

Its 14 executed programmes, its 11 practice tasks and the sphere-transport fixture are verified and kept, apart from the practice changes in section 7 below. The topic note's covector/metric bridge from Tensor Algebra is implemented and stays closed.

What falls short of the current skill:

| Area | Finding |
| --- | --- |
| Presentation | Card frames: three `Callout` boxes, a "Before running:" prompt card per programme and `dg-practice` boxes. It uses `LessonIntro`/`RunnableExample`, not the `lesson-flow` reading-flow components. |
| Foundational drawings | No drawing of a tangent vector as a curve's velocity, of the differential as stacked level lines acting on an arrow, of the metric as a field of unit ellipses, of the exponential map from a tangent plane, of a moving polar frame, of path-dependent transport with equal endpoints, of a geodesic triangle's angle excess, of a hyperbolic (Poincaré) disk, or of an optimization trace on the sphere. Plots and labs stand in for these basic objects (failure mode 3). |
| Lab controls | `SphereTransportLab` has four controls, though the turn is independent of the initial arrow and the radius. `SphereArcLab` and `MetricDifferentialLab` have three each. `CircleAtlasLab` has one and is fine. |
| Symbols | R means sphere radius, the Riemann curvature operator and the retraction. a means differential coefficients, the warping function a(u) and the ambient gradient. g means gradient components and det G. A means a Rayleigh matrix, an SPD matrix and a sphere point. S means shear and the Jacobi separation. α means a chart label and a central angle. c means a curve and a cost. |
| Practice leaks | Practice 3's answer (2, −0.25) is printed by the §3 programme ("cost 2"). Practice 11's matrix and outcome are described in §9 prose. Practice 4's band fraction would appear in any 30°-band drawing. |
| Missing deep-dive coverage | No Gauss–Bonnet or angle excess, and no Theorema Egregium by name. No hyperbolic disk or Poincaré-ball geometry, which the hyperbolic-embedding sentence relies on. No library route: Pymanopt, geoopt and geomstats are absent, and every programme is from scratch. No retraction-order evidence. No Riemannian SGD or adaptive-method sources. No Stiefel or orthogonality constraint, which is the commonest ML manifold after the sphere. No swelling effect explaining why SPD metrics matter. |

## 2. Deep-dive research and coverage map

**Treatments used.**

- Lee, *Introduction to Smooth Manifolds* (2nd ed.) and *Introduction to Riemannian Manifolds* (2nd ed.): charts, atlases, tangent spaces as derivations and velocities, Levi-Civita uniqueness, Gauss–Bonnet, Hopf–Rinow.
- do Carmo, *Riemannian Geometry*: geodesics, the exponential map, Jacobi fields, the cut locus.
- Tu, *An Introduction to Manifolds*: an accessible differential and covector treatment.
- Absil–Mahony–Sepulchre, *Optimization Algorithms on Matrix Manifolds* (2008).
- Boumal, *An Introduction to Optimization on Smooth Manifolds* (CUP 2023), sections 3.7–3.8, 4.5, 7.2, 10.2–10.3 and 11.7. These were inspected for the September revision and are kept: retractions, the Riemannian gradient and Hessian, vector transport, the sphere, Stiefel, SPD and hyperbolic manifolds.
- Tong's GR notes, sections 2–3, as the written alternative.

The textbook statements in this section come from those standard treatments. I did not reopen the books in this session. The content phase must check each theorem statement used against Lee or Boumal by section number: Hopf–Rinow, Gauss–Bonnet, the second-order projection retraction, Levi-Civita uniqueness and the Theorema Egregium.

**Primary and current sources checked on 17 October 2026.**

- Nickel & Kiela, "Poincaré Embeddings for Learning Hierarchical Representations", arXiv 1705.08039 (NeurIPS 2017).
- Bécigneul & Ganea, "Riemannian Adaptive Optimization Methods", ICLR 2019 (arXiv 1810.00760).
- Bonnabel, "Stochastic gradient descent on Riemannian manifolds", IEEE TAC 58(9):2217–2229 (2013). It proves convergence to a critical point, not a global optimum.
- Kochurov, Karimov & Kozlukov, "Geoopt", arXiv 2005.02819 (2020).

**Libraries checked on PyPI on 17 October 2026 and executed in a scratch venv (output section U).**

- **geoopt 0.5.1** (19 June 2025). `PoincareBall(c=1).dist((0.6,0),(0,0.8))` = 2.960588, equal to the arcosh formula.
- **Pymanopt 2.2.1** (20 September 2024). `Sphere(3)` with `@pymanopt.function.numpy`, `Problem` and `SteepestDescent` minimizes the Rayleigh cost for diag(1,2,4) to 1.0 at ±e₁.
- **geomstats 2.8.0** (9 September 2024). `Hypersphere(dim=2).metric.exp`, `.log` and `.parallel_transport` reproduce the lesson's scratch Exp (0.696707, 0.717356, 0), Log (0, 0.8, 0) and N→A transport (0, 0, −1). It fails to import with NumPy 2.4.4 (`numpy.trapz` removed); it ran with NumPy 2.3.5. The lesson must state this dated compatibility limit. I recommend the scratch code plus Pymanopt as the default route, and geomstats as an optional cross-check pinned to `numpy<2.4`.

**Seven questions for each concept**, condensed:

| Concept | Present and correct | Missing or outdated | Deliberately excluded |
| --- | --- | --- | --- |
| Charts, atlas, smooth structure | yes, circle atlas, Hausdorff/second countable, X-crossing counterexample | transition-map picture; pole seam drawing | abstract derivations of tangent vectors (stated as an alternative only) |
| Tangent space, differential, metric | yes, including the induced metric and level-set tangent spaces | velocity drawing; covector as level lines; metric unit-ellipse field | tensor bundles |
| Metric gradient vs differential | yes, shear example | drawing in which the gradient is metric-perpendicular to level lines | — |
| Length, distance, area | yes, sphere arcs and bands, uniform sampling | sampling drawing with computed points | general coarea formula |
| Geodesic, Exp, Log, retraction | yes, sphere formulas, antipodal nonuniqueness, Hopf–Rinow | tangent-plane Exp picture; cut locus = antipode with injectivity radius π; measured retraction order (gap t − atan t ≈ t³/3, slope 2.9974) | general cut-locus theory |
| Connection, Christoffel | yes, Levi-Civita derivation and polar straight line | moving-frame drawing; projection picture on an embedded sphere | torsionful connections |
| Transport, holonomy | yes, octant loop and closed form | path dependence with equal endpoints (two routes N→A arrive 90° apart) | general holonomy groups |
| Curvature | yes, warped family K = −w″/w, Jacobi spread, Ricci/scalar | angle excess (Girard: octant 270°, small 0.2-rad right triangle 181.1536°); Gauss–Bonnet ∫K dA = 2πχ with sphere 4π and torus 0 (K from +1/3 to −1), bridged to Topology's χ; Theorema Egregium named via the cylinder unroll | Bianchi identities; comparison theorems beyond the Jacobi example |
| Means, SPD, Fisher | yes, chord vs intrinsic means, three SPD metrics, Bernoulli Fisher incompleteness | swelling effect (arithmetic midpoint det 6.25 vs endpoints 4; non-commuting pair: arithmetic 1.421875 vs log-E and affine 1); a non-commuting example where log-E and affine midpoints differ (Frobenius gap 0.057956) | Wasserstein/Bures metric (Optimal Transport owns it) |
| Hyperbolic geometry | one sentence | Poincaré disk: d(0,r) = 2 artanh r (0.5→1.098612, 0.9→2.944439, 0.99→5.293305); circles of hyperbolic radius ρ have length 2π sinh ρ, which leaves room for trees; Nickel–Kiela embeddings with honest claims; geoopt route | Lorentz-model numerics (mentioned only) |
| Optimization | yes, Rayleigh with Armijo, Hessian, gradient check | trace drawing; overshoot case (first step 1 zig-zags and hits the 500-iteration limit, while 0.25 converges in 22); Riemannian SGD (Bonnabel) and Adam (Bécigneul–Ganea) with vector-transport caveat; Stiefel constraint X^T X = I with QR or polar retraction (Boumal 7.3); Pymanopt route | convergence-rate theory |

**Misconceptions to place.** The blueprint's ten are kept and placed in the reading order below. Five are added:

1. "A triangle's angles always sum to π."
2. "Points crowded near the Poincaré disk edge are close together."
3. "Any normalization step is the exponential map."
4. "A vector transport must preserve length."
5. "A library's manifold call proves the model's geometry is right."

## 3. Concept map and reading order

The core thread is: valid states → local coordinates → velocities → measurement → steepest change → paths → steps → comparing tangent spaces → curvature → applications → a checked workflow. Deeper material follows the core idea of its section, marked "Deeper", and stays visible.

1. **A point is not its coordinates.** The problem of valid states (DG01) → manifold dimension → charts → the X-crossing counterexample (DG02) → atlas and transition map (L1, DG03) → pole seam (DG04).
2. **Allowed velocities and local measurement.** Curve and velocity (DG05) → tangent space as the null space of the constraint derivative → parameterization basis (DG06) → differential as a covector, the stacked level lines picture (DG08) → metric as a local ruler (DG07) → induced metric.
3. **Steepest depends on the metric.** Gradient defined by the pairing → shear example (DG09 pairing figure, then L2) → coordinate change versus metric change → sphere projection (DG10).
4. **Measure paths and surface area.** Length and energy → distance as an infimum → arc versus chord with antipodal families (L3, DG11) → area element (DG12) → bands and uniform sampling (DG13).
5. **Follow a geodesic or take a valid step.** Zero tangent acceleration → Exp from the tangent plane (DG14) → Log and its domain, with injectivity radius π (DG15) → Hopf–Rinow with its hypotheses → retraction (L4) → retraction order (DG16).
6. **Differentiate a moving basis.** Moving polar frame (DG17) → covariant derivative → Levi-Civita uniqueness and Christoffel formula → polar line cancellation (L5) → projection view on the sphere (DG19). Deeper: the Riemannian Hessian.
7. **Carry an arrow and detect curvature.** Transport (L6) → path dependence (DG20) → angle excess (DG21) → Riemann operator and sectional/Gaussian curvature → warped family → Theorema Egregium via cylinder versus sphere (DG22) → Jacobi spread (L7) → Gauss–Bonnet bridged to Topology's χ (DG23). Deeper: Ricci and scalar curvature.
8. **Choose geometry for an application.** Direction means (DG24) → SPD metrics and swelling (DG25) → Fisher with a finite boundary distance (DG26) → hyperbolic disk and embeddings (DG27, L8). Deeper: Laplace–Beltrami.
9. **Complete a constrained optimization.** Rayleigh workflow → trace with overshoot contrast (DG29) → Hessian classification → gradient check (DG30) → library route (Pymanopt, geoopt, geomstats with a dated caveat). Deeper: Riemannian SGD and Adam with vector transport, and Stiefel.
10. **Practise.**
11. **Continue.**

Prerequisite links, by anchor, are recalled where used, not re-taught:

- Tensor Algebra §8 "Separate an object from its coordinates" (covector and metric).
- Multivariate Calculus §2 and §5 (local linear model; follow a curve and respect a constraint).
- Matrix Calculus §4 (chain rule).
- Topology §1 and the Euler-characteristic passage (χ = V − E + F). Topology is being revised in parallel, so the content phase must confirm the final anchor ids.
- Measure Theory, change of variables, for the area element.
- Second-Order Methods §4 "Measure how the distribution changes" (Fisher and natural gradient), linked rather than re-taught.

## 4. Foundational visual decisions

Each item below is a drawing, not boxed sentences. Labels sit on the object. Every drawing gets an HTML text equivalent with exact values. Numbers come from the fixtures.

| ID | Place | Drawing (entities, values) | Why it is foundational |
| --- | --- | --- | --- |
| DG01 | §1 open | A sphere with point x; an ambient step x+v leaves the surface (cyan dashed); the valid point back on the sphere (amber) | states the problem |
| DG02 | §1 | Two neighbourhoods: interval minus a point gives 2 pieces; X-crossing minus its centre gives 4 arms | the locally-Euclidean condition |
| L1 | §1 | Circle with chart arcs θ₋ ∈ (−π,π) (lavender) and θ₊ ∈ (0,2π) (rose), open circles at the excluded points, two number lines beneath. Control: circle position only. Readout at 225°: (−135, 225) | charts and atlas |
| DG03 | §1 | Transition map θ₊ against θ₋ on the overlap: segment θ₊ = θ₋ on (0,π) and θ₊ = θ₋ + 2π on (−π,0) | smooth on each overlap component |
| DG04 | §1 | Meridians converging at the north pole; one pole point with several longitude labels | coordinate failure is not a singular point |
| DG05 | §2 | Curve c(t) on the sphere with time ticks; amber velocity c′(t₀) in the drawn tangent plane; the radius x perpendicular to it | a tangent vector is a velocity |
| DG06 | §2 | Coordinate basis ∂θF (lavender, length R) and ∂φF (rose, length R sin θ) on a sphere patch; R=2, θ=60° gives 2 and √3 | the parameterization Jacobian |
| DG08 | §2 | Covector picture: evenly spaced level lines of f, a velocity arrow crossing them; df(v) = count of lines crossed per unit | a differential is not a direction |
| DG07 | §2 | (θ,φ) rectangle with a field of unit-metric ellipses: semi-axes (1, 1/sin θ), i.e. 3.863703 at 15°, 2.0 at 30°, 1.154701 at 60°, 1.0 at 90° | metric as a local ruler |
| DG09 | §3 | Shear example: sheared grid, fixed level lines of f, the metric unit ellipse, the gradient metric-perpendicular to the level line; v = (1,2) with df(v) = ⟨ξ,v⟩_G = 4 | pairing equals change |
| L2 | §3 | Same drawing, live. Controls: coordinate shear and y-motion cost k. The differential components move with shear, the world gradient (2, −1/k²) moves only with cost | coordinate change versus metric change |
| DG10 | §3 | At x = (1,0,0), ambient gradient (1,2,0) split into radial (1,0,0) and tangent (0,2,0) parts | projection needs the induced metric |
| L3 | §4 | Two points on a unit great circle. The arc is amber, the chord cyan dashed. Readouts: arc and chord (90°: 1.570796 and 1.414214). One control: separation; at 180° a family of semicircles appears (DG11 state). Radius scaling is stated, not a control | distance means permitted travel |
| DG12 | §4 | Coordinate cell dθ × dφ mapped to a tangent parallelogram with sides R dθ and R sin θ dφ | area element √det G |
| DG13 | §4 | Ten 18° bands with area fractions (0.024472 … 0.154508), plus two computed point clouds (seed 20261017, n = 2000): θ-uniform gives 0.1555 in the 30° polar cap, z-uniform gives 0.074, against the exact 0.066987 | the volume element in action |
| DG14 | §5 | Tangent plane at x with v; Exp maps its rays to great circles and its concentric circles to latitude circles; the ‖v‖ = π circle maps to the single antipode | the exponential map |
| DG15 | §5 | ‖v‖ = 4: Exp lands at (−0.653644, −0.756802, 0); the shortest Log is (0, −2.283185, 0), length 2π − 4 | Log is a local inverse |
| L4 | §5 | 2-D cross-section of the sphere with Exp (amber) and retraction (cyan dashed) endpoints and objective values. Controls: starting direction and step size (2). At step 0.8: angles 0.8 and 0.674741 | a valid step can still raise the objective |
| DG16 | §5 | Log–log plot of t − atan t against t: 0.000331 at t = 0.1, fitted slope 2.9974, with t³/3 as reference | second-order retraction |
| DG17 | §6 | Points along the straight line (t,1) with polar frames ∂r and ∂θ drawn rotating and rescaling while the velocity arrow stays fixed | why a connection is needed |
| L5 | §6 | Existing polar connection lab with readouts r″, −r(θ′)² and residual 0 (t = 0, b = 1: 1 and −1). Controls: position and b (2) | coordinate acceleration ≠ curvature |
| DG19 | §6 | Field along a sphere curve; its ambient derivative split into normal and tangent parts | the induced Levi-Civita derivative |
| L6 | §7 | Octant-wedge loop with the transported arrow. Controls: wedge longitude (15° steps, so practice 7's 50° is unreachable) and progress (2). The initial-angle and radius controls are removed; the prose states both invariances. Readout turn = wedge angle | holonomy |
| DG20 | §7 | Two routes N→A and N→B→A carrying (1,0,0): arrivals (0,0,−1) and (0,−1,0), 90° apart | transport depends on the path |
| DG21 | §7 | Octant geodesic triangle with three 90° angles (sum 270°, excess π/2 = area); a small right triangle with legs 0.2 rad (sum 181.1536°, excess 0.020133 = area) | angle excess = K × area |
| DG22 | §7 | A cylinder patch unrolled flat with a triangle's angles preserved; a sphere cap that must tear when flattened | Theorema Egregium |
| L7 | §7 | Geodesic fans from one point on flat, sphere and hyperbolic surfaces, with circle length 2πS(s). One control: s/R. At s/R = 1: S/R = 1, 0.841471, 1.175201. R is stated as a scale | Jacobi spread |
| DG23 | §7 | Sphere (total curvature 4π = 2π·2) and torus R = 2, r = 1 coloured by sign of K (+1/3 outer, −1 inner, numerical total 0 = 2π·0) | Gauss–Bonnet bridge to χ |
| DG24 | §8 | Circle data at 0°, 0°, 90°: chord mean 26.565051°, intrinsic mean 30°; data 0°/180° with two minimizers ±90° | the loss defines the mean |
| DG25 | §8 | Covariance ellipses along the arithmetic, log-Euclidean and affine paths for diag(2, 0.5) → its 60° rotation. Midpoint determinants 1.421875 / 1 / 1; log-E and affine midpoints differ by 0.057956 | swelling and metric choice |
| DG26 | §8 | p-axis against u = 2 arcsin √p with equal-u ticks at kπ/8 (p = 0.03806 … 0.96194); finite distance to p → 0 | finite-distance boundary |
| DG27 | §8 | Poincaré disk: geodesic arcs orthogonal to the boundary, equal-hyperbolic-length segments shrinking outward, a depth-3 binary tree at hyperbolic radii 1.5, 3.0, 4.5 (Euclidean 0.635149, 0.905148, 0.978026; circle lengths 13.378657, 62.944165, 282.762258); d((0.5,0),(0,0.5)) = 1.6807 | hyperbolic room for trees |
| L8 | §8 | One control: move a point radially; readouts Euclidean r and hyperbolic 2 artanh r | crowding near the edge is distance |
| DG29 | §9 | Rayleigh descent on diag(1,2,4) from (1,1,1)/√3, drawn on a sphere projection with tangent gradients and retraction steps. Two panels: first step 1 zig-zags across z = 0 and hits the 500-iteration limit; first step 0.25 is stationary at 1.0 in 22 iterations (‖grad‖ 8.489×10⁻⁷). Eigenvectors marked as minimum, saddle and maximum | the workflow, and why step rules matter |
| DG30 | §9 | Central-difference gradient-check errors against h, log–log: slope 2 from 5.43×10⁻³ (h = 10⁻¹) to 5.44×10⁻⁹ (10⁻⁴), then a rounding floor near 10⁻¹⁰ | evidence for a correct gradient |

**Labs:** L1–L8, each with at most 2 controls directly under the drawing, an immediate readout and a reset. There are no prediction gates.

**The current Callouts become prose:**

- the X-crossing becomes DG02;
- the Log local-inverse caution becomes a sentence beside DG15;
- the complete-result checklist becomes a closing paragraph in §9.

## 5. Colour and notation

**Colour, following the math visual vocabulary:**

- Amber marks the selected point, vector or result: the current point x, Exp endpoints, the gradient, the transported arrow and the intrinsic mean.
- Pale neutral marks the fixed reference: the sphere wireframe, coordinate grids, level lines and metric ellipses.
- Muted cyan with a dashed line marks a comparison: chords, retraction endpoints, chord means, the arithmetic SPD path and the first-step-1 trace.
- Lavender and rose are local identity hues for the two charts θ₋/θ₊ and the two basis vectors ∂θ/∂φ, stated in captions. Lavender is (#baa4e8 as in Entropy). Rose is the RKHS rose, so the vocabulary line needs a coordinator note.
- The torus curvature sign uses pattern and labels as well as colour: hatched for negative.
- No green.

**One meaning per symbol:**

| Symbol | Meaning | Replaces |
| --- | --- | --- |
| R | sphere radius only | — |
| Rm(X,Y)Z | Riemann curvature operator | R(X,Y)Z |
| Retrₓ(v) | retraction | Rₓ(v) |
| ω, ωᵢ | differential (covector) and its components | a |
| ξ | metric-gradient components, ξ = G⁻¹ω | g |
| det G | metric determinant | g |
| ∇f̄ | ambient gradient | a |
| w(u) | warping function in ds² = du² + w(u)²dv² | a(u) |
| J | Jacobian of the current map into physical coordinates (both the parameterization and the shear) | S for shear |
| S(s) | Jacobi separation | — |
| k | physical y-motion cost | c |
| c(t) | curve | — |
| θ₋, θ₊ | the two circle chart labels | α, β |
| α | central angle | — |
| N, P, Q | sphere points | N, A, B |
| Σ₁, Σ₂, Σ(t) | covariance matrices and their paths; eigendecomposition U diag Uᵀ | A, B, Q |
| H | Rayleigh matrix | A |
| Projₓ = I − xxᵀ | tangent projector | Pₓ |

The point names N, P, Q replace N, A, B. Note for the content phase: the existing transport programme's variables N, A, B must be renamed to match, and its printed output is unchanged.

## 6. Code: from scratch and library routes

**Keep all 14 executed programmes**, renaming variables to the notation above. Their stdout is unchanged except where noted below.

**Changes:**

- **Metric programme:** its "cost 2" print, which leaked the old practice 3, becomes a cost-1.5 print with world gradient (2, −0.444444). Cost 3 is avoided, because the new practice 3 uses it.
- **Optimization programme:** adds the step-size contrast from DG29.

**New programmes:**

1. `dg_triangle_excess.py`: Girard angle sum against the van Oosterom–Strackee area, scratch NumPy.
2. `dg_poincare.py`: hyperbolic distance from scratch, checked against `geoopt.PoincareBall(c=1).dist`. geoopt needs PyTorch.
3. `dg_pymanopt_rayleigh.py`: the §9 objective solved with Pymanopt 2.2.1 `SteepestDescent`, checked against `np.linalg.eigh`, with the stated abstraction (the library supplies projection, retraction and line search) and limits.
4. Optional `dg_geomstats_check.py`: geomstats 2.8.0 exp/log/transport against the scratch formulas, with the dated `numpy<2.4` requirement stated.

Library versions are stated with their check date (17 October 2026).

## 7. Practice changes, so answers do not appear in the text

| Task | Change | New answer (fixture) |
| --- | --- | --- |
| 3 | shear 2, metric dx² + 9dy² | G = [[1,2],[2,13]], ω = (2,3), ξ = (2.222222, −0.111111), world (2, −1/9) |
| 4 | R = 3, latitude 20° and band θ ∈ [20°, 50°] | 6.446928 vs equator 18.849556; band fraction 0.148453 |
| 7 | wedge 50° on R = 3 | area 7.853982, K = 1/9, turn 50° (not reachable in L6) |
| 11 | H = U diag(1,3,7) Uᵀ, U = 30° rotation about z, tolerance 10⁻⁶ | start e₃: stationary 7 (Hessian curvatures −12, −8, a maximum); start (1,2,3): stationary 1.0 with ‖grad‖ 5.264×10⁻⁷ |
| 12 (new) | geodesic triangle with angles 90°, 75°, 60° on R = 2 | excess π/4 (45°), area π |
| 13 (new) | Poincaré distance between (0.6, 0) and (0, 0.8); verify with geoopt | ‖u − v‖² = 1, d = 2.960588 |

Tasks 1, 2, 5, 6, 8, 9 and 10 are kept with their verified answers. None of those values appears in the planned drawings: DG15 uses ‖v‖ = 4, not 3π/2, and DG26's ticks avoid p = 1/4.

## 8. Scope relative to neighbouring lessons

- **Multivariate Calculus** owns Jacobians, directional derivatives and constrained curves on flat space. This lesson recalls them by link.
- **Matrix Calculus** owns the chain rule for matrix programs.
- **Second-Order Methods** owns natural gradient and K-FAC. This lesson keeps only the Bernoulli Fisher metric and its incompleteness.
- **Optimal Transport** owns the Wasserstein and Bures geometry of covariances.
- **t-SNE/UMAP** owns learned-map validation.
- **Topology** owns χ and homotopy; Gauss–Bonnet only uses χ.
- **Category Theory / geometric deep learning** owns equivariant architecture design.

## 9. Open questions for the design reviewer

- **R1.** Is the Gauss–Bonnet placement (end of §7, after the Jacobi spread) right, or should the angle excess (DG21) come before the Riemann operator as the motivating measurement?
- **R2.** Is the Stiefel deeper block worth its length in this lesson, or should it be a destination note for an optimization lesson?
- **R3.** Is geomstats worth showing given its NumPy 2.4 incompatibility, or should it be named only?
- **R4.** Is the symbol scheme above complete? In particular, θ is used for both the sphere polar angle and the plane polar angle in §6.
- **R5.** Are L2's two controls (shear, cost) enough after the direction control becomes the static DG09?
