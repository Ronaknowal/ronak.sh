# Differential Geometry: independent design review r1

Reviewed on 18 October 2026: `design-r1.md`, `design-fixtures-r1.py`, its saved output, the published lesson (`src/learn/data/topics/differential-geometry-riemannian-manifolds.jsx`, `DifferentialGeometryLabs.jsx`), and the neighbouring lessons Topology (working-tree `TopologyReadingLesson.jsx`), Second-Order Methods, Tensor Algebra, Multivariate Calculus, Optimal Transport and t-SNE/UMAP. I applied `skills/lesson-authoring/SKILL.md` (decisions, the 15 failure modes, and "Coordinate and close"), `topic-design.md`, `teaching.md`, `visuals-and-labs.md`, the math section of `domain-playbook.md` and `visual-vocabulary.md`. I did not write the design. I edited nothing except this file.

No earlier reviewer scratch existed under `scratchpad/diffgeo-design-review/`, so nothing was reused. My scratch is in `scratchpad/dgreview/`, outside the repository.

**Verdict:** the design is mathematically careful and close to ready. Four material findings need fixing before content is written: M1 (the DG29 overshoot contrast is an artefact of using two different tolerances), M2 (§7 does not connect the same 90° quantity found by four routes, which bears on R1), M3 (L7 needs a hyperbolic drawing before §8 introduces the Poincaré disk) and M4 (a practice leak through the library programme).

## Reproduction

- `python -B design-fixtures-r1.py` under NumPy 2.4.4. Sections A–J (the design's "A–T") are byte-identical to `design-fixtures-r1.stdout.txt`. The only differences are section U, because the repository Python has no pymanopt, geoopt or geomstats, and the final NumPy version line.
- Section U in a scratch venv: see the [Library probe](#library-probe) at the end.
- I hand-checked every number in design §4 and §7 against the fixture output: chart labels, DG03 transition, DG06, DG07 semi-axes, the shear example, practice 3, projections, arcs and chords, bands, DG13 samples, Exp and Log at ‖v‖ = 4, DG16 gaps and slope, polar residuals, transport arrivals, Girard angle sums against the independent van Oosterom–Strackee area, the torus K and its total, the SPD midpoints, determinants and Frobenius gap, the Fisher ticks, the Poincaré distances, tree radii and circle lengths, and practices 11–13. All match, with the exception in M1.

## Material findings

### M1. DG29's step-size contrast compares different tolerances; at equal tolerance it disappears (material, correctness and failure mode 13)

**Evidence.** The fixture runs the "first step 1" case with the default `tol=1e-8` and the "first step 0.25" case with `tol=1e-6`. I reran `minimize_rayleigh(diag(1,2,4), (1,1,1))` with both tolerances:

| first step | tol 1e-6 | tol 1e-8 |
| --- | --- | --- |
| 1.0 | stationary, 23 iterations, ‖grad‖ 5.55e-7 | iteration limit at 500, ‖grad‖ 3.1e-8, value 1.0 |
| 0.5 | stationary, 23 | stationary, 29 |
| 0.25 | stationary, 22, ‖grad‖ 8.49e-7 | stationary, 29 |

The step-1 run reaches value 1.0 within about 10 iterations. It then stalls on floating-point resolution: the Armijo decrease 1e-4·t·‖g‖² is far below the spacing of f near 1. This is the same phenomenon the published §9 already reports as `line-search limit`. Every run, including the 0.25 run (21 flips), crosses z = 0 repeatedly, so "zig-zags across z = 0" does not distinguish the two cases.

The planned caption ("first step 1 zig-zags … hits the 500-iteration limit, while 0.25 converges in 22") would teach a false cause: overshoot. The fixture label "overshoot case" repeats it.

**Fix.** Either:

- drop the step-size contrast and keep a single traced run (0.25 or 1, same tolerance) with its tangent gradients and retraction steps; or
- make the contrast about something real. One option: a fixed step with no backtracking that overshoots for one step size and not for another. Another: the same Armijo run at tol 1e-6 against tol 1e-8, which shows floating-point stalling and links to the existing `line-search limit` paragraph.

In every case, compare at one tolerance, rename the fixture label, and recheck the "first five iterates" values that are printed.

### M2. §7 never says that one 90° quantity appears by four routes; R1 should be answered by that chain (material, concept map)

**Evidence.** Design §3 item 7 orders L6 transport → DG20 path dependence → DG21 angle excess → Rm → … → L7 → DG23 Gauss–Bonnet. The fixtures show:

- the DG20 arrivals differ by 90°;
- the L6 octant loop turns 90°;
- the octant triangle N-P-Q in DG21 has excess π/2;
- K × area = π/2.

The L6 wedge loop *is* the geodesic triangle with angles φ, 90°, 90°, so its turn equals its angle excess for every wedge. Practice 7 (50° wedge) depends on exactly this. Teaching.md requires this: "When the same quantity … appears by two different routes … say so explicitly." The design states each fact separately and never makes the identification. The Gauss–Bonnet step also currently rests only on the torus numerical integral and an asserted 4π. A computed bridge is available: the octahedral triangulation of the sphere is 8 octant triangles. Their excesses sum to 8·π/2 = 4π, and V − E + F = 6 − 12 + 8 = 2 is exactly the Topology §3 alternating sum (checked in `scratchpad/dgreview/extra.py`).

**Fix (also the answer to R1).**

1. Use the order DG20 (one leg, then the two routes, static) → L6 loop → DG21. Each time, name the 90° as the same quantity.
2. Keep the angle excess before the Riemann operator, where §3 item 7 already places it, as the measurement that motivates Rm and K.
3. Place Gauss–Bonnet right after DG22. Derive the closed-surface case by summing the DG21 octant excesses over the triangulation, then show the torus DG23 as the χ = 0 check.
4. Move the L7 Jacobi spread to the end of §7. Its circle length 2πS(s) = 2π sinh s is then the direct bridge into the "room for trees" argument of §8 DG27, which uses the same 2π sinh ρ. Ricci and scalar curvature stay a Deeper block after it.
5. Add a G–B fixture for the triangulation sum.

**Theorem statement to carry.** For a compact, boundaryless, smooth 2-dimensional Riemannian manifold, ∫K dA = 2πχ. Integrating against the Riemannian density, orientation is not needed. With a boundary, add ∫k_g ds and the exterior corner angles. For a geodesic triangle bounding a disk, this reduces to the angle excess equal to ∫K dA. "Excess = K × area" holds only for constant K, as in DG21's caption. Check this against Lee, *Riemannian Manifolds* 2nd ed., chapter 9, as design §2 already requires.

### M3. L7's hyperbolic geodesic fan has no defined drawing and would need the Poincaré disk before §8 introduces it (material, failure mode 2 and the foundational visual)

**Evidence.** The design's L7 is "geodesic fans from one point on flat, sphere and hyperbolic surfaces". The current `CurvatureComparisonLab` is a bar chart. No complete hyperbolic plane embeds in R³, so a hyperbolic fan has to be drawn in a model. The only model the design draws is DG27's Poincaré disk, in §8. L7 also uses R as "a scale" for the hyperbolic surface, although the symbol table reserves R for the sphere radius.

**Fix.** Choose one of these:

- Draw all three fans in their geodesic polar chart, ds² + S(s)²dφ². Show a circle of geodesic radius s as a ring whose labelled circumference is 2πS(s), with the flat 2πs ring as the dashed cyan comparison. No embedding is needed, and the ring then reappears in DG27.
- Introduce the disk briefly at L7 and reuse it in §8.

Write the representation into the visual contract. Call the hyperbolic scale ℓ, or state that R is a curvature length here.

**Related bridge.** The lesson will now show hyperbolic geometry in three charts: the warped chart R e^{u/R} in the curvature table, the upper half-plane in the published §8, and the Poincaré disk. Add one sentence saying these are the same K = −1 geometry in different coordinates, which is §1's "a point is not its coordinates" again. State the disk metric 4|dx|²/(1 − |x|²)² before d(0, r) = 2 artanh r.

### M4. Practice 13's answer is the only geoopt example in the design (material, practice leak)

**Evidence.** The research note and fixture section U use `PoincareBall(c=1).dist((0.6,0),(0,0.8)) = 2.960588`, which is exactly new practice 13 ("verify with geoopt"). §6 says `dg_poincare.py` is "checked against geoopt" without naming its points. The natural implementation copies the only worked call, which would print the practice answer in the main text.

**Fix.** Fix `dg_poincare.py` to use DG27's points (0.5, 0) and (0, 0.5), with d = 1.6807, or the centre-to-r values. Move the fixture's geoopt probe to those points. Keep (0.6, 0) and (0, 0.8) only in the practice solution.

## Minor findings

1. **Practice 4 wording.** "Latitude 20°" contradicts the fixture, which uses sin 20°, so θ is the polar angle (colatitude). At latitude 20°, the R = 3 circle has length 17.712789, not 6.446928. Write "polar angle θ = 20°", matching the band θ ∈ [20°, 50°].

2. **The design's leak claim for the kept tasks is not quite true.** Design §7 says none of tasks 1, 2, 5, 6, 8, 9 and 10 appears in the planned visuals. However:
   - L1's continuous position control shows practice 1's labels at 315° (−45, 315).
   - L5's b control, with the current range 0.25–2 in steps of 0.25, shows practice 6's answer at b = 2, t = 0 (r″ = 0.5, −r θ′² = −0.5).
   - L2's ranges are unspecified; the current shear range of ±1.5 keeps practice 3's shear 2 out of reach.

   Either cap L5 at b ≤ 1.75 and change practice 1 to a value such as 300° that the lab shows only if moved there (labs as self-checks are acceptable), or reword the claim honestly. Record the L2 ranges and keep shear 2 together with cost 3 unreachable.

3. **R4 (θ) and remaining symbol clashes.** θ currently has three jobs: the circle chart labels θ₋/θ₊, the sphere polar angle and the §6 plane polar angle. Recommendation:
   - Keep θ for the sphere polar angle, its most frequent use (§2, §4, DG07, DG12, DG13, Laplace–Beltrami).
   - Rename the circle chart labels φ₋/φ₊. The circle's angle is the sphere's longitude, so L1 links directly to DG04's longitude seam and §2's "longitude interval that avoids its seam".
   - Use ψ for the plane polar angle in DG17/L5.

   Other clashes the table misses:
   - **H.** It also names the map H: M → N in the §2 differential-of-a-map paragraph. Rename the map F or Φ, since F is already the parameterization, so Φ.
   - **U.** It is both the eigenvector matrix and the tangent matrices U, V in tr(Σ⁻¹UΣ⁻¹V) and tr(UV). Use W₁, W₂ or Ẋ, Ẏ for the tangent matrices.
   - **h.** It is both the constraint h(x) = 0 in §2 and the finite-difference step in DG30. Call the step ε.
   - **g.** "Ric = Kg" in the Deeper block still uses g for the metric after g is retired. Write Ric = K⟨·,·⟩ or Ric(X, X) = K‖X‖².
   - **v.** It is both a tangent vector and a warped coordinate (du² + w(u)²dv²). Accept this with a sentence, or use (u, ϕ).
   - **Σ.** It means both covariance and summation. This is conventional; one sentence at §8 suffices.

4. **Colour.** Lavender and rose name both the chart pair (L1) and the basis pair ∂θ/∂φ (DG06, and implicitly DG07/DG12). If the R4 renaming above is adopted, map the hues by coordinate direction throughout §1–4 (lavender for the θ direction, rose for the φ direction) and draw L1's two charts with offset rings or patterns plus labels, rather than reusing the same pair for a different identity.

   The vocabulary currently grants lavender and rose only to Functional Analysis. The coordinator must add a Differential Geometry line with exact hex values: the design gives #baa4e8 for lavender, which the vocabulary calls "violet/lilac", and gives no rose value; existing rose uses are #dc99ad and #e99a95.

   Also state DG20's encoding (direct route amber, solid; route via Q cyan, dashed) and how DG23 shows the sign of K (pattern plus value labels, not a category hue).

5. **R2 (Stiefel).** Keep it as a short Deeper block, but only with fixture-backed numbers. The design has no Stiefel value at all, so as planned it would be pure abstraction (failure mode 13). Bridge from the sphere:
   - St(n, 1) is the unit sphere, so the projection Z − X sym(XᵀZ) reduces to Projₓ = I − xxᵀ.
   - Then give one 3×2 example: the tangent condition XᵀV + VᵀX = 0, one projected gradient, a polar or QR retraction and its residual ‖XᵀX − I‖.
   - Add the Pymanopt `Stiefel(3, 2)` call as the library route.

   No lab is needed. Leave a destination note for longer orthogonality-constrained training under an optimization owner. Check the Boumal section number (7.3) when the content is written.

6. **R3 (geomstats).** Name it with the dated compatibility note and a link, and do not ship `dg_geomstats_check.py` as an executed lesson programme. The examples are built by executing them (`scripts/build-differential-geometry-examples.py`), and the build environment's NumPy 2.4.4 cannot import geomstats 2.8.0 (see the [probe](#library-probe)). A programme that cannot run on the site's toolchain has no verifiable output. Scratch Exp/Log/transport plus Pymanopt and geoopt cover the library route.

7. **R5 (L2 controls).** Two controls are enough, but L2 should keep one invariant readout: df(v) for a *fixed physical* velocity. Shear changes both ω and the coordinate components of v while df(v) stays 4. Without that, the lab shows only changing numbers and never the invariance that DG09 states.

8. **DG08 → DG09 continuity.** Draw DG08's level lines for the running f = 2x − y, spaced at unit intervals, in the unsheared plane. DG09 is then the same picture with the grid sheared and the ellipse added, rather than a new f.

9. **§6 opening.** §5 already defines a geodesic as having zero *tangent* acceleration (the projection view), but the design places DG19, the projection picture, last in §6. Open §6 with a reduced DG19 recalling §5. Then pose the intrinsic problem (no ambient space, only coordinates), then DG17, Christoffel and L5. The section then bridges from what the reader already did.

10. **Vector transport has no drawing.** Misconception 4 ("must preserve length") and the Deeper Riemannian SGD/Adam block rely on vector transport, but only parallel transport is drawn. Add a small static figure: projection transport of an arrow from Tₓ to T_y on the sphere, with the shortened length labelled, beside the parallel transport of the same arrow. For Bécigneul–Ganea, also state that their adaptive methods are defined on products of manifolds, and that coordinate-wise adaptivity has no intrinsic meaning on a single general manifold. For Nickel–Kiela, note that their update rescales the Euclidean gradient by (1 − ‖θ‖²)²/4 and projects back into the ball. That is a retraction, not Exp, which ties to misconception 3.

11. **Continuity links not recorded.**
    - Second-Order Methods §4 computes the same Bernoulli Fisher information, 6.25 at p = 0.2. The design should say §8's ds² = dp²/(p(1 − p)) gives that number again, by name and link.
    - t-SNE/UMAP §2 ("A short route can be long on the surface") is a later lesson making L3's arc-versus-chord point on learned data. Make it a forward link at L3 and in §11.
    - Topology's χ passage is in §3 "Distinguish a cycle from a hole" of the working-tree `TopologyReadingLesson.jsx`. It defines χ = V − E + F = β₀ − β₁ + β₂ but never computes χ for a sphere or torus. The octahedron count in M2 supplies the sphere. For the torus, compute χ = 0 from (β₀, β₁, β₂) = (1, 2, 1); Topology's §12 mentions the torus group Z². Confirm the final anchor ids, because Topology is uncommitted.

12. **Hurdle table and dispositions.** topic-design.md §2 asks for a per-hurdle table (prior idea and where taught, mechanism, complete example, representation, practice, core or deeper) and a before/after disposition for each existing section. Design §2–3 give a coverage table and an arrow-order list instead. The order is sound, but the rows for Hopf–Rinow, Theorema Egregium, Riemannian SGD/Adam and Stiefel have no computed example. Add compact rows for at least the new hurdles before writing.

13. **DG22 wording.** Say that a sphere cap cannot be flattened without *stretching* (changing lengths), not that it "must tear". Egregium is about isometry. Tearing is a separate topological operation.

## Verified clean

- **Charts and atlas.** θ₋ ∈ (−π, π) and θ₊ ∈ (0, 2π), with the overlap having two components and transition maps of identity and +2π. The 225° readout is (−135, 225). Hausdorff and second-countable conditions are kept. The X-crossing counterexample (2 against 4 pieces) is correct.
- **Tangent vectors.** Velocities, the null space of Dh for regular level sets and the parameterization basis are correct. Treating derivations as an alternative only is a reasonable scope.
- **Differential and metric.** The differential is a covector; G = JᵀBJ. The shear example gives ω = (2, 1), ξ = (3, −1), world (2, −1) and df(v) = 4. The world gradient (2, −1/k²) does not depend on shear. The sphere projection gives (0, 2, 0) and practice 2 gives (2, 0, −1).
- **DG07 and DG06.** The unit ellipses for dθ² + sin²θ dφ² are correct, and the basis lengths are R and R sin θ.
- **Levi-Civita and Christoffel.** Existence and uniqueness (metric-compatible and torsion-free) are stated correctly. The polar cancellation is exact: residual 0 at the three fixture points.
- **Geodesics and Exp/Log.** The ‖v‖ = π circle maps to the antipode, so the injectivity radius of the unit sphere is π. Log is defined on S² minus the antipode. DG15 gives (−0.653644, −0.756802, 0), with Log of length 2π − 4. Practice 5 is unchanged and not reachable in L4.
- **Hopf–Rinow.** "Connected, complete ⇒ minimizing geodesic exists, uniqueness not implied" is correct, and Bernoulli Fisher is a valid counterexample to completeness.
- **Retraction.** The projection retraction moves through angle atan t. The Exp–retraction gap is t³/3 to leading order with fitted slope 2.9974, which is the correct evidence that the retraction is second order.
- **Parallel transport.** The closed form, octant holonomy (0, 1, 0), DG20 arrivals and 90° angle are correct. Turn = K·area holds for wedges at any R. Practice 7 gives 7.853982 and 50°, and the 15° steps make 50° unreachable in L6.
- **Curvature.** Girard sums 270° and 181.153560° agree with the independently computed areas to 1e-16. Practice 12 is a valid spherical triangle with excess π/4 and area π. K = −w″/w is correct. The torus K runs from +1/3 to −1, with total 0, and the sphere gives 4π = 2π·2.
- **Applications.** The chord mean 26.565051° and intrinsic mean 30° are correct. The SPD swelling values (6.25 against 4, and 1.421875 against 1, 1) and the log-Euclidean/affine Frobenius gap 0.057956 are correct. Fisher u = 2 arcsin √p with ticks at sin²(kπ/16) is correct, and practice 10's p = 1/4 is avoided. The Poincaré distance formula, d(0, r) = 2 artanh r, the circle length 2π sinh ρ and the Euclidean radius tanh(ρ/2) are all correct.
- **Optimization.** The Rayleigh projected gradient, Hessian curvatures 2(μ − λ), practice 11 (stationary 7 at e₃ with curvatures −12 and −8; 1.0 with ‖grad‖ 5.264e-7) and the gradient-check slope 1.9996 are correct, and the 1e-10 floor is visible.
- **Practice changes.** Tasks 3, 4, 7, 11, 12 and 13 do not appear elsewhere in the design's drawings or programmes, apart from M4 and minor 2. Task 3's cost 3 is absent from the metric programme, which uses cost 1.5. Task 11's matrix does not appear in §9 or DG29.
- **Sources.** Nickel & Kiela arXiv 1705.08039, Bécigneul & Ganea arXiv 1810.00760, Bonnabel IEEE TAC 58(9) 2013 (critical-point convergence) and Kochurov et al. arXiv 2005.02819 are correctly cited.
- **Scope.** The scope against Second-Order Methods (natural gradient and K-FAC), Optimal Transport (Bures; its Gaussian W₂ covariance passage confirms it owns that geometry) and t-SNE/UMAP is correct.
- **Foundational drawings.** The drawing set covers the right basic objects: anatomy (charts, velocity, basis, covector, metric ellipses, area cell) and the traced operations (Exp/Log, retraction, transport legs, excess). Each lab follows its static drawing, except §7, which M2 reorders and M3 completes. The lab control counts (L1 1, L2 2, L3 1, L4 2, L5 2, L6 2, L7 1, L8 1) answer their stated questions.
- **Colour.** The plan follows the vocabulary: amber for selection, pale neutral for references, dashed cyan for comparisons, no green, and pattern carrying sign.

## Library probe

Scratch venv `scratchpad/dgreview/venv`, outside the repository, with pymanopt 2.2.1, geoopt 0.5.1, geomstats 2.8.0 and torch 2.14.1+cpu, running the unmodified fixture script:

- **NumPy 2.4.4.** Pymanopt gives (1.0, 1.0, 1.0): cost 1, |x₁| = 1, eigh minimum 1. geoopt gives `PoincareBall(c=1).dist` = 2.960588, equal to the formula. geomstats fails at import with `ImportError: cannot import name 'trapz' from 'numpy'`. **The incompatibility claim is confirmed.**
- **NumPy 2.3.5**, in the same venv after downgrading NumPy only: geomstats imports and gives Exp (0.696707, 0.717356, 0), Log (0, 0.8, 0) and transport (0, 0, −1). These match the saved output exactly, as do the Pymanopt and geoopt lines.
- **PyPI on 18 October 2026.** The latest versions are geomstats 2.8.0, geoopt 0.5.1 and pymanopt 2.2.1, so there is no newer geomstats release that fixes the import. The API calls the design names exist and behave as stated: `pymanopt.function.numpy`, `Problem(..., euclidean_gradient=...)`, `SteepestDescent(verbosity=0).run(problem, initial_point=...)`, `geoopt.PoincareBall(c=...).dist`, and `Hypersphere(dim=2).metric.exp/log/parallel_transport(..., base_point=..., end_point=...)`.

## Closure r2

Checked on 18 October 2026 against `design-r2.md` and `design-fixtures-r2.py`.

**Fixtures reproduced.**

- `python -B design-fixtures-r2.py` with the repository's NumPy 2.4.4 matches the saved output for sections K–P. Section T is unavailable there, as expected.
- In my scratch venv (pymanopt 2.2.1, geoopt 0.5.1, torch 2.14.1+cpu), the output is identical under both NumPy 2.3.5 and 2.4.4, apart from the version line and a torch `jit` FutureWarning on stderr. Section T matches: Stiefel(3,2) cost 3.0 with residual 2.3e-16, and geoopt 1.6807.
- I hand-checked the following independently:
  - the fixed-step factors 1 − 2t and 1 − 6t (−1.4 at t = 0.4) and the 2-cycle with |z| = 1/(2√3), value 1.25;
  - the wedge identity;
  - the octahedron sum 8·π/2 = 2π(6 − 12 + 8);
  - the ring lengths, and the disk ring equal to 2π sinh ρ;
  - Stiefel f(X) = 7/3 + 13/6 = 4.5, with minimum 3;
  - DG31: projection length cos 1, parallel transport (−sin 1, cos 1, 0);
  - practice 1 at 310°: labels (−50, 310), tangent (0.766044, 0.642788);
  - the L2 invariant df(v) = 4.

| Finding | Status |
| --- | --- |
| M1 | **Closed.** One tolerance (1e-6); the overshoot is computed from the Hessian, not asserted; the 1e-8 stall is attributed to floating-point resolution. |
| M2 | **Closed.** Order is DG20 → L6 → DG21 → Rm → warped family → DG22 → Gauss–Bonnet → L7 → Deeper; the identity is named and checked at four wedges; Gauss–Bonnet is derived by triangulation, the torus checks χ = 0, and the hypotheses are stated. |
| M3 | **Closed.** L7 uses geodesic-polar rings with no embedding; DG27 reuses the hyperbolic ring; three K = −1 charts are each computed at −1; the disk metric is stated before the distance. |
| M4 | **Closed.** The programme and probe use (0.5, 0), (0, 0.5) → 1.6807; the practice 13 pair appears only in its solution. |
| R2–R5, minors 1–13 | **Closed** as tabulated in r2. The hurdle table and section dispositions are present; the leak claim is now true for L1, L2 and L5. |

**Decision: accepted.** r2 adds no ordering, scope or leak problem that blocks writing. Non-blocking notes for the content phase:

1. **ℓ has three meanings.** The published §5 uses ℓ = ‖v‖ in the sphere Exp and sinc, and the Christoffel formula uses ℓ as an index (G^{kℓ}). L7 now also uses ℓ as the curvature length. Either write §5's Exp in terms of ‖v‖ and change the Christoffel index to m, or choose another symbol for the curvature length.
2. **Practice 8 must follow the new warped coordinates.** It currently reads ds² = du² + (1+u²)²dv². Rewrite it as (dq¹)² + (1 + (q¹)²)²(dq²)². The answer (K = −2, scalar −4) is unchanged.
3. **Keep the 50° wedge out of learner text.** It is one of the four wedges in the identity check and is practice 7's turn. Main-text examples should use 30°, 90° and 135°.
4. **Practice 10 versus the Hopf–Rinow example.** The example uses p = 0.5 (π/2) and practice 10 uses p = 1/4 (π/3). They are distinct, but write them so the example doesn't hand over the method's answer verbatim. As planned, it already doesn't.
5. **Coordinator action still open.** The visual-vocabulary line for Differential Geometry's lavender #baa4e8 and rose #dc99ad, and the Topology anchor ids, are awaiting the coordinator.
