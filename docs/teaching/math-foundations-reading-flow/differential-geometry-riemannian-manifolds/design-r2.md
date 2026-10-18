# Differential Geometry & Riemannian Manifolds — design revision 2

This revision corrects [design-r1.md](design-r1.md) for every finding in [independent-design-review-r1.md](independent-design-review-r1.md). r1 remains the base. Where the two differ, r2 wins.

**Fixtures.** New and changed numbers come from [design-fixtures-r2.py](design-fixtures-r2.py); its saved output is [design-fixtures-r2.stdout.txt](design-fixtures-r2.stdout.txt). Its sections K–P are identical under NumPy 2.3.5 and 2.4.4. Section T is the library probe, run in a scratch venv outside the repository. Unchanged values stay in [design-fixtures-r1.py](design-fixtures-r1.py).

r1's research-note geoopt value, 2.960588 for (0.6,0) and (0,0.8), is now practice 13's answer only (see M4). It must not appear in any lesson programme.

## Material findings

### M1 — DG29 contrast redesigned at one tolerance

**r1's claim is withdrawn.** It said that first step 1 zig-zags and stalls while 0.25 converges. At equal tolerance 10⁻⁶ the two Armijo runs take 23 and 22 iterations. The 10⁻⁸ stall is floating-point resolution (|grad| 3.119×10⁻⁸ at the 500-iteration limit), the phenomenon §9 already reports as `line-search limit`. It is not overshoot. Every run crosses z = 0.

**New DG29: fixed step without backtracking, one tolerance (10⁻⁶).** The cost is the Rayleigh quotient of H = diag(1,2,4), starting from (1,1,1)/√3. Two panels on a sphere projection, with tangent gradients and retraction steps:

- **Step 0.1 (amber).** Stationary after 66 steps at value 1.0. Its z-components are 0.57735, 0.373457, 0.203234, 0.09809, … and shrink monotonically.
- **Step 0.4 (cyan dashed).** Never stationary. Its z-components are 0.57735, −0.136234, 0.141239, −0.174123, 0.213127, …. They alternate in sign and grow, then lock into a 2-cycle with |z| = 0.288675 and value 1.25, still there after 200 steps.

The cause is computed, not asserted. At the minimum e₁ the objective's sphere curvatures are 2(μ − 1) = 2 and 6. The linearized fixed-step factor along e₃ is 1 − 6t: 0.4 at t = 0.1 and −1.4 at t = 0.4, so the steep direction is overshot.

Caption: Armijo backtracking, the §9 algorithm, removes the overshoot. From step 1 it is stationary in 23 iterations at 10⁻⁶. The tighter 10⁻⁸ case is not drawn. It is linked to the existing `line-search limit` paragraph as a floating-point resolution limit.

The r1 fixture label "overshoot case" is superseded; r1 is kept as the historical record.

### M2 — one quantity by four routes, Gauss–Bonnet by triangulation (answers R1)

**New §7 order:**

1. DG20, one leg then the two routes, static.
2. L6, the wedge loop.
3. DG21, the angle excess.
4. Rm and sectional/Gaussian curvature.
5. The warped family.
6. DG22, Theorema Egregium.
7. Gauss–Bonnet.
8. L7, the Jacobi rings, last.
9. Deeper: Ricci and scalar curvature.

Angle excess stays before the curvature operator, as the measurement that motivates it.

**Named identity.** For the wedge loop N → P → Q → N on the unit sphere, the loop turn, the geodesic triangle's angle excess and K × area are the same number. The fixture checks this for wedges of 30°, 50°, 90° and 135° (all equal). The octant case is the 90° that DG20's two arrivals differ by. The prose says "the same 90°" each time it appears.

**Gauss–Bonnet derivation.**

- **Sphere.** Triangulate it as the octahedron: 8 octant triangles, each with excess π/2, summing to 4π. Its V − E + F = 6 − 12 + 8 = 2, which is Topology §3's alternating sum. So ∫K dA = 4π = 2π·2.
- **Torus.** DG23 is the χ = 0 check. χ = 1 − 2 + 1 = 0 from Betti numbers (1, 2, 1), and the numerical total is 0 (r1 fixture), with K running from +1/3 to −1.
- **Statement.** For a compact, boundaryless, smooth 2-dimensional Riemannian manifold, ∫K dA = 2πχ, integrated against the Riemannian density; orientation is not needed. With a boundary, add ∫k_g ds and the exterior corner angles. For a geodesic triangle bounding a disk, this gives angle excess = ∫K dA. "Excess = K × area" is the constant-K case only, and DG21's caption says so. Check against Lee, *Introduction to Riemannian Manifolds* (2nd ed.), ch. 9, when writing.

**L7 last.** Its ring length 2π sinh s is the bridge into §8's DG27, which uses the same 2π sinh ρ.

### M3 — L7 drawn in the geodesic polar chart, one hyperbolic geometry named

**L7 representation.** Three panels of concentric rings in the geodesic polar chart ds² + S(s)²dφ², which needs no embedding:

- flat, S = s, dashed cyan comparison ring;
- sphere, S = ℓ sin(s/ℓ);
- hyperbolic, S = ℓ sinh(s/ℓ).

Each ring is labelled with its length 2πS(s). With the curvature length ℓ = 1:

| s | flat | sphere | hyperbolic |
| --- | --- | --- | --- |
| 0.5 | 3.141593 | 3.012320 | 3.274138 |
| 1 | 6.283185 | 5.287118 | 7.384007 |
| 1.5 | 9.424778 | 6.267446 | 13.378657 |

One control: s/ℓ. The symbol ℓ replaces r1's "R as a scale", since R is reserved for sphere radius.

**DG27 reuses the hyperbolic ring.** A disk ring of hyperbolic radius ρ has Euclidean radius tanh(ρ/2) and length 2π·r·2/(1 − r²) = 2π sinh ρ. The fixture checks ρ = 1.5 → 13.378657, which equals L7's s = 1.5 hyperbolic ring, and ρ = 3 → 62.944165.

**One K = −1 geometry, three charts.** §8 states the disk metric 4|dx|²/(1 − |x|²)² before d(0, r) = 2 artanh r. It then names the warped chart w(q¹) = e^{q¹}, the upper half-plane dx²+dy²/y² and the Poincaré disk as the same K = −1 geometry in different coordinates, which is §1's "a point is not its coordinates" again. The fixture computes K = −1.0 in each chart numerically, at (0.3, 0.2), (0.4, 1.7) and u = 0.7.

### M4 — library programme uses the main-text pair

`dg_poincare.py` uses DG27's points (0.5, 0) and (0, 0.5), with d = 1.6807, and the centre distances 2 artanh r (1.098612 at 0.5, 2.944439 at 0.9). The fixture's geoopt probe now uses that pair: `PoincareBall(c=1).dist` = 1.6807, equal to the formula. The pair (0.6, 0), (0, 0.8) appears only in practice 13's solution.

## Reviewer's questions R2–R5

- **R2, Stiefel: kept as a short Deeper block after §9's sphere workflow, now with fixture numbers.**
  - Bridge: St(n, 1) is the unit sphere, and the projection Z − X sym(XᵀZ) reduces to Projₓ = I − xxᵀ (checked).
  - Example: X = QR of [[1,0],[1,1],[1,0]], f(X) = tr(XᵀHX) = 4.5. The Riemannian gradient is [[−1.732051, 1.224745], [0, 0], [1.732051, −1.224745]], with tangent check ‖XᵀV + VᵀX‖ = 0.
  - One step t = 0.1: the QR and polar retractions both give f = 3.674312, with residual ‖XᵀX − I‖ ≈ 5×10⁻¹⁶ and 7×10⁻¹⁶.
  - The minimum is 1 + 2 = 3.
  - Library route: Pymanopt `Stiefel(3, 2)` with `SteepestDescent` reaches cost 3.0 with residual 2.3×10⁻¹⁶.
  - No lab. Boumal §7.3 is to be confirmed when writing.
  - Destination note: proposed to the coordinator for longer orthogonality-constrained training, under an optimization owner.
- **R3, geomstats is named only.** The lesson gives a dated note and a link: geomstats 2.8.0 (latest on 18 October 2026) fails to import under NumPy 2.4 because `numpy.trapz` was removed. It runs under NumPy < 2.4. `dg_geomstats_check.py` is dropped; the site build executes programmes under NumPy 2.4.4. Scratch Exp, Log and transport, Pymanopt and geoopt carry the library route.
- **R4, θ and symbols.** The full table is in "Symbols" below.
- **R5, L2.** Two controls stay: shear (−1.5…1.5, step 0.1) and y-cost k (0.5…2.5, step 0.1). They add a fixed physical-velocity readout. The world velocity (3, 2) has coordinates (6, 2), (3, 2), (1, 2) and (0, 2) at shears −1.5, 0, 1 and 1.5, and ω = (2, −4), (2, −1), (2, 1), (2, 2). Throughout, df(v) = ⟨ξ, v⟩_G = 4, for both costs. Shear 2 and cost 3 (practice 3) are unreachable.

## Minor findings

| # | Finding | Resolution |
| --- | --- | --- |
| 1 | Practice 4 wording | "Polar angle θ = 20°" and band θ ∈ [20°, 50°]: circle length 6.446928, equator 18.849556, fraction 0.148453 (r1). |
| 2 | Leaks through labs | L1 positions are multiples of 15°, and practice 1 moves to 310°: labels (−50, 310), unit tangent (0.766044, 0.642788), not reachable in L1. L5's b range is 0.25…1.75, so practice 6's b = 2 is unreachable. L2 ranges as in R5. The leak claim is reworded: no practice answer is reachable or printed in the main text, programmes or labs. |
| 3 | Symbols | See the "Symbols" table below. |
| 4 | Colour | Lavender (#baa4e8) = θ direction and rose (#dc99ad) = φ direction, throughout §1–4 (DG06, DG07, DG12). L1's two charts both label the φ direction. They are drawn as an inner ring (φ₋) and an outer ring (φ₊), both rose, distinguished by position, labels and their excluded-point open circles, not by a second hue. DG20: direct route amber solid, route via Q cyan dashed. DG23: the sign of K is shown by hatching (negative) and value labels, on a neutral fill. **Coordinator request:** add a Differential Geometry line to visual-vocabulary.md with these two hexes and roles. |
| 5 | Stiefel | See R2. |
| 6 | geomstats | See R3. |
| 7 | L2 invariant | See R5. |
| 8 | DG08 → DG09 continuity | DG08 draws the level lines of the running f = 2x − y at unit spacing in the unsheared plane, with velocity (3, 2) crossing 4 lines. DG09 is the same picture with the grid sheared and the unit ellipse added. |
| 9 | §6 opening | §6 opens with a reduced DG19 recalling §5's projection view (tangent part of the ambient derivative). It then poses the intrinsic problem (only coordinates, no ambient space), then DG17, Christoffel and L5. The full DG19 is no longer last. |
| 10 | Vector transport drawing | New DG31, in the Deeper Riemannian SGD/Adam block: unit sphere, x = (1,0,0), arrow (0,1,0), moved to y = Exp(x, (0,1,0)) = (0.540302, 0.841471, 0). Projection transport gives (−0.454649, 0.291927, 0), length cos 1 = 0.540302 (cyan dashed). Parallel transport gives (−0.841471, 0.540302, 0), length 1 (amber). Text: Bécigneul–Ganea define adaptivity on products of manifolds, and coordinate-wise adaptivity has no intrinsic meaning on a single general manifold. Nickel–Kiela rescale the Euclidean gradient by (1 − ‖θ‖²)²/4 and project back into the ball, which is a retraction-type update, not Exp (ties to misconception 3). Seeded Riemannian SGD example (noise sd 0.5, step 0.2/√k, seed 20261018) on the §9 objective: values 1.035768, 1.001694, 1.001617 at k = 10, 100, 400; mean 1.001328 over k = 301–400. It sits near the minimum without reaching it, as Bonnabel's critical-point result allows. |
| 11 | Continuity links | §8 states that ds² = dp²/(p(1 − p)) gives Second-Order Methods §4's Bernoulli Fisher value 6.25 at p = 0.2, linked by name. L3 links forward to t-SNE/UMAP §2 "A short route can be long on the surface", also listed in §11. Gauss–Bonnet links Topology §3 "Distinguish a cycle from a hole" (χ = V − E + F = β₀ − β₁ + β₂). The sphere's χ = 2 is computed here by the octahedron and the torus's χ = 0 from (1, 2, 1). Topology's anchor ids must be confirmed against its final source, because it is uncommitted. |
| 12 | Hurdle table and dispositions | Added below. |
| 13 | DG22 wording | "A sphere cap cannot be flattened without stretching, which changes lengths." The Theorema Egregium concerns isometry. |

## Symbols (replaces r1 §5's table where it differs)

| Symbol | Meaning |
| --- | --- |
| θ | sphere polar angle only (§2, §4, DG07, DG12, DG13, Laplace–Beltrami) |
| φ | sphere longitude |
| φ₋ ∈ (−π, π), φ₊ ∈ (0, 2π) | the circle chart labels, since the circle's angle is the sphere's longitude, which links L1 to DG04's seam and §2's longitude interval |
| ψ | plane polar angle in §6 (DG17, L5) |
| Φ: M → N | map in §2's differential-of-a-map paragraph (was H) |
| H | Rayleigh matrix only |
| W₁, W₂ | SPD tangent matrices, in tr(Σ⁻¹W₁Σ⁻¹W₂) and tr(W₁W₂) |
| U | eigenvector matrix only |
| ε | finite-difference step in DG30 (h stays the constraint function) |
| Ric(X, X) = K‖X‖² | surface Ricci statement, replacing "Ric = Kg" |
| q¹, q² | warped coordinates, ds² = (dq¹)² + w(q¹)²(dq²)², K = −w″(q¹)/w(q¹), consistent with §2's general coordinates; v stays a tangent vector |
| Σ | one sentence at §8 notes that Σ is a covariance matrix in that section, while summation keeps its usual role |

## Hurdle table (new or changed hurdles)

| Hurdle | Prior idea and where taught | Mechanism | Complete computed example | Representation | Practice | Layer |
| --- | --- | --- | --- | --- | --- | --- |
| Covector vs gradient | Tensor Algebra §8 | ξ = G⁻¹ω | shear: ω = (2,1), ξ = (3,−1); df(v) = 4 for every shear | DG08, DG09, L2 | 3 | core |
| Exp domain and cut locus | §4 distance | Exp along great circles; injectivity radius π | ‖v‖ = 4: Log length 2π − 4 = 2.283185 | DG14, DG15 | 5 | core |
| Hopf–Rinow | §4 distance | completeness ⇒ minimizing geodesics exist | Bernoulli Fisher: p = 0.5 is π/2 from the missing boundary, so not complete | DG26 | 10 | core (statement), example in §8 |
| Retraction order | §5 Exp | the gap is O(t³) | t − atan t ≈ t³/3, slope 2.9974 | DG16 | — | core |
| Angle excess = holonomy | §7 transport | turn = excess = K × area (constant K) | wedges 30°/50°/90°/135° all equal | DG20, L6, DG21 | 7, 12 | core |
| Theorema Egregium | §2 induced metric | K is computed from the metric alone | cylinder w = R: K = 0; sphere cap must stretch | DG22 | 8 | core |
| Gauss–Bonnet | Topology §3, χ | sum of excesses over a triangulation | octahedron: 8·π/2 = 4π = 2π·2; torus 0 | DG21, DG23 | — | core |
| Hyperbolic room | L7 rings | circle length 2π sinh ρ | ρ = 1.5: 13.378657; disk d(0,0.9) = 2.944439 | L7, DG27, L8 | 13 | core |
| Step size on a manifold | §9 workflow | the fixed-step factor 1 − 6t overshoots the steep direction | t = 0.4 2-cycle at 1.25; t = 0.1 stationary in 66 steps | DG29 | 11 | core |
| Vector transport, SGD/Adam | §7 transport | projection transport shortens; noise floor | length cos 1 = 0.540302; SGD mean 1.001328 | DG31 | — | deeper |
| Stiefel | §9 sphere workflow | projection Z − X sym(XᵀZ); QR/polar retraction | f 4.5 → 3.674312 in one step; minimum 3 | static equations and grid of X | — | deeper |

## Section dispositions (published revision 2 → design r2)

| Published section | Disposition |
| --- | --- |
| §1 Points and charts | **Kept and extended.** Add DG01–DG04; the Callout becomes DG02; renamed charts φ±. |
| §2 Tangent, differential, metric | **Kept and extended.** Add DG05, DG08, DG07; Φ renaming; lavender/rose by direction. |
| §3 Gradients | **Kept.** DG09 static plus L2 with an invariant readout. Programme print changes from cost 2 to cost 1.5 (r1). |
| §4 Length, distance, area | **Kept.** L3 reduced to one control; DG12 and DG13 added; forward link to t-SNE/UMAP. |
| §5 Geodesics, Exp, Log, retraction | **Kept.** DG14, DG15, DG16 added; the Callout becomes prose; L4 unchanged. |
| §6 Connections | **Reordered.** Reduced DG19 first, then DG17, Christoffel, L5 (b ≤ 1.75); ψ for the plane angle. |
| §7 Transport and curvature | **Reordered** per M2. DG20, DG21, DG22, DG23 added; Gauss–Bonnet derived; L7 redrawn as rings, last. |
| §8 Applications | **Kept and extended.** DG24, DG25 (swelling), DG26 with link to Second-Order Methods, DG27 + L8 with the disk metric and one K = −1 geometry; Σ notation sentence. |
| §9 Optimization | **Kept.** New DG29 (fixed-step contrast), DG30 (ε), library route (Pymanopt, geoopt; geomstats named). Deeper: SGD/Adam with DG31, and Stiefel. |
| §10 Practice | **Changed tasks:** 1, 3, 4, 7, 11. **New tasks:** 12, 13. The rest is kept. |
| §11 Continue | **Kept.** Add the t-SNE/UMAP and Second-Order links and the dated library note. |

Everything in r1 not mentioned here stands.
