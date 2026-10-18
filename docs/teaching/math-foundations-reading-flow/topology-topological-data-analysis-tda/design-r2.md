# Topology & TDA — design r2 (corrections to r1)

This revision resolves [independent design review r1](independent-design-review-r1.md). It is a correction layer: [design-r1.md](design-r1.md) remains the complete base, and **where they conflict, r2 wins**. Every new value is computed by [design-fixtures-r2.py](design-fixtures-r2.py); its stdout is in `design-fixtures-r2.stdout.txt`. Sections A–F of that stdout are byte-identical to r1's apart from line endings.

## Material findings

**M1. Elder rule.** T14 no longer mentions the elder rule. Its merge labels say "tie: either survivor is a valid choice", which matches §4's basis-choice sentence. The elder rule moves to §7, where cells enter at different values:

- Add a new L5 preset, "Two basins": the top row is 1, 3, 2 and the other six pixels are 3.
- Under the sublevel filtration (fixture J) the H₀ bars are [1, ∞) and [2, 3). At ε = 3 the two components merge, and the younger one, born at 2, dies.
- A short paragraph and a small drawing (T18b, beside T18) name the rule: when two classes merge, the one born later dies, and the older survives. Ties remain a free choice.
- The §5 deeper paragraph links forward to that place instead of stating the rule.

**M2. Rips–Čech interleaving in the lesson's ε convention.** Here Čech_ε uses balls of radius ε/2. The lesson states:

> Čech_ε ⊆ Rips_ε ⊆ Čech_{ε·√(2N/(N+1))} for points in ℝᴺ (Jung's theorem). In the plane the factor is 2/√3 ≈ 1.154701.

The equilateral fixture attains the right inclusion: Rips fills the face at ε = 2 and Čech at 4/√3 = 2·(2/√3) (fixture H; ℝ³ factor 1.224745). The deeper paragraph says once that sources indexing Čech by ball radius r write this with r = ε/2. The ambient dimension is N, never d (see M5).

**M3. Mapper lab.** L7's controls are now **interval count (3 / 4 / 5) and within-band threshold θ**, with overlap fixed at 0.4 and stated in the prose lead. Clicking a point still traces it. I re-executed the current `mapperGraph` model (scratch script, 17 October 2026). At overlap 0.4 it gives these nodes / edges:

| Intervals | θ = 0.6 | θ = 1.8 |
| --- | --- | --- |
| 3 | 4 / 0 | 4 / 0 |
| 4 | 6 / 6 | 4 / 3 |
| 5 | 8 / 4 | 6 / 2 |

Both controls therefore change the result. T24 becomes the live 3-interval state. A static companion drawing T24b sits beside the lead sentence on overlap: 3 intervals at overlap 0.65 give 4 nodes / 5 edges at θ = 0.6. Overlap is still taught, without a dead control.

The content phase reruns `mapperGraph` from its check script for every count printed in prose (failure mode 13). Practice 10 is unchanged.

**M4. Persistence-module vocabulary.** §4 now builds the vocabulary before the theorem:

1. **Definition.** A *persistence module* is the row of vector spaces V_ε = H₁(K_ε) together with the linear maps v_{ε→ε′}: V_ε → V_{ε′} that the inclusions K_ε ⊆ K_{ε′} induce.
2. **Drawing T11b.** It sits directly under the T11 barcode and shows the square's H₁ module: 0 → 𝔽₂ → 𝔽₂ → 0. The one basis vector is drawn surviving from ε = 2 up to √8, where the map sends it to 0.
3. **Naming.** "This is an *interval module*: one copy of 𝔽₂ on [2, √8) and zero elsewhere."
4. **The theorem.** Over a field, the module of a finite filtration is a direct sum of interval modules, and the multiset of intervals is unique. That multiset is the barcode. Every V_ε here is finite-dimensional, which holds automatically for finite complexes.
5. **Deeper sentence.** Crawley-Boevey (2015) extends the decomposition to *pointwise finite-dimensional* modules over ℝ, meaning every V_ε is finite-dimensional, with no finiteness of the filtration needed.

V_ε and v_{ε→ε′} are added to the notation table.

**M5. Notation overloads.** The r1 table is amended:

| Symbol | Meaning (only) | Change |
| --- | --- | --- |
| ρ ⊆ σ, "a face of σ" | face | τ is no longer used for faces |
| τ | delay (§8 only) | — |
| cost(xᵢ, yⱼ), costᵢ(M) | matching costs in the bottleneck formula | replaces `cᵢ(M)`; c stays the component count |
| N, ℝᴺ | ambient dimension (Jung only) | never d |
| d | death value only; d_B and d_GH are fixed two-letter names | — |
| p | Wasserstein order only | — |
| "coefficients Z/2" | the ripser prime | written `coeff=2` in code and "Z/2" in prose, with no symbol |
| ν | GUDHI sparse-Rips parameter (1/(1−ν) interleaving, ν < 1) | never ε |
| V_ε, v_{ε→ε′} | persistence module and its induced maps | new (M4) |
| m | DTM mass parameter (§6 deeper only, m = k/n) | Mapper's interval count is written "number of intervals", not m |

## Minor findings

- **m1. Digits cutoff and selection.** Every printed share says "lifetime ≥ 4 of 16 intensity units". The cutoff is a fixed choice, and the lesson says so. Sensitivity (fixture L):
  - 8s with two loops: 61.5% at a cutoff of 2, 62.1% at 3, 55.7% at 4, 51.1% at 5, 42.5% at 6.
  - 0s with one loop: 94.4–97.8% across those cutoffs.

  Practice 13 uses this sensitivity. The T19 images are the first index matching each description (fixture K), with long H₁ bars written as (ink birth → ink death):
  - **Index 0**, a 0 with one loop: (8 → 0).
  - **Index 1**, a 1 with no loop.
  - **Index 8**, an 8 with two loops: (13 → 1) and (10 → 0).
  - **Index 18**, an 8 with one loop: (10 → 1).

  Their 8×8 intensity rows are printed in the stdout for the drawing.
- **m2. 8-connectivity.** T18 says once that closed pixels touching only at a corner share a vertex, so ink is 8-connected under this construction and a diagonal stroke can close a loop. T19 refers back to it, and the existing "two diagonal low pixels" preset is the in-lesson example.
- **m3. Outlier.** T17 uses the square plus the point (11, 0), whose nearest vertex (1, −1) is √101 ≈ 10.049876 away (fixture I).
  - **H₀ changes:** a new bar [0, √101) appears.
  - **H₁ is unchanged:** [2, √8).
  - **Bottleneck distance:** exactly √101 / 2 ≈ 5.024938, from brute-force matching; sending the new bar to the diagonal is cheapest.
  - **Which theorems apply:** the 2δ displacement theorem needs a bijection between point sets, and 4 vs 5 points have none, so it does not apply. The Gromov–Hausdorff theorem does apply and is consistent: d_B ≤ 2·d_GH with d_GH large.
  - **Definitions in the text:** one sentence defines a *correspondence* (a relation in which every point of each set is related to some point of the other) and its *distortion* (the largest change in pairwise distance across related pairs), with d_GH as half the smallest distortion. The 2δ argument is then the special case of a bijection.
- **m4. DTM.** The deeper paragraph cites two sources:
  - Chazal–Cohen-Steiner–Mérigot (2011) for the distance-to-measure *function* and its stability, ‖d_{μ,m} − d_{ν,m}‖∞ ≤ m^{−1/2} W₂(μ, ν).
  - Anai, Chazal, Glisse, Ike, Inakoshi, Tinarrage & Umeda, "DTM-based filtrations" (SoCG 2019, LIPIcs 129), for the filtration.

  It names `gudhi.dtm_rips_complex.DTMRipsComplex(points, k, q=2)` with its doubled convention: vertex value 2·DTM(xᵢ), and k counts the point itself, so k = 1 is ordinary Rips. It does not promise outlier removal. Any number shown (for example the reviewer's k = 2 run, where the outlier's H₀ lifetime shrinks from 10.05 to 4.36) must come from an executed run in the content phase with n and k stated.
- **m5. Rectangles.** Fixture G computes the 3×1 rectangle used by the L2 sample and the GUDHI bridge:
  - H₀: 2×[0, 1), [0, 3) and [0, ∞).
  - H₁: [3, √10).

  The 4×3 rectangle (H₁ [4, 5)) belongs only to practice 3.
- **m6. Colour.**
  - (a) The boundary result ∂c in L1 and T07 is muted cyan, dashed or with hollow markers, against the amber selected chain. Rose is removed.
  - (b) Mapper interval identities become lavender `#d4aff0`, salmon `#e4a998`, steel `#a9b4c2` and warm sand `#c9b48a`. All are labelled I₁–I₄ and checked side by side, and none is close to comparison cyan. Warm sand is a muted neutral-warm, not amber; it is checked beside amber `#edc267` at implementation, and swapped for a pale rose-grey if it cannot be told apart.
  - (c) Shape keeps meaning *dimension* (● H₀, ▲ H₁). Diagrams A and B are distinguished by filled amber vs hollow dashed cyan outlines of those same shapes.
- **m7. Continuity.**
  - T14 links **K-Means & Hierarchical Clustering** and reuses its single-linkage dendrogram convention: merge heights on a vertical axis, leaves along the bottom. The implementer reads that lesson's figure before drawing.
  - The homologous-cycles paragraph links **Sets, Logic, Relations §7** (`7-decide-when-two-objects-count-as-equivalent`) for equivalence classes and quotient sets. Zₖ/Bₖ is still built locally. Abstract Algebra §3 becomes an optional deeper link.
  - The §4 square filtration notes that the t-SNE/UMAP lesson's unit-square Rips picture uses the same diameter convention.
- **m8. Image stability.** Adams et al. (2017), Theorems 4–5, bound the persistence image's change by a constant times the 1-Wasserstein distance between diagrams. This requires a Lipschitz weight with bounded gradient, and min(ℓ, 1) qualifies. The statement is about W₁, not bottleneck.
- **m9 / R3. Digits placement.** Digits stays in **§7 only**: T19, the class-share chart and practice 13, described honestly as a descriptive look rather than a classifier. There is no §10 digits experiment, because the cutoff was chosen by looking at the full dataset. §10 keeps the seeded synthetic evaluation unchanged.

## Answers adopted from R1–R5

- **R1 (§9).** The lesson gets a contrast sentence, not a library program. GUDHI 3.13.0's `PersistenceImage` works in (birth, persistence) coordinates and *samples* the weighted Gaussian density at `linspace` grid points, endpoints included. The lesson's pixel follows Adams et al. and *integrates*. For bar [0, 3) with h = 0.5, the sampled density at (0.5, 2.5) is 0.234199, while the lesson's integrated pixel [0, 1]×[2, 3] is 0.227767. The reviewer executed the GUDHI value; the content phase re-executes it before printing. Mention that the default `im_range` is fitted to the data.
- **R2 (§7 library route).** `digits_cubical.py` uses `gudhi.CubicalComplex(top_dimensional_cells=-image)` with `homology_coeff_field=2`. The reviewer reproduced fixture D for all classes. Fixture C cannot distinguish the top-cell and vertex constructions, so the program's convention check is the digits comparison, plus an asymmetric pattern with a different result under `vertices=`, which the content phase must construct and execute.
- **R4.** As in m4.
- **R5.** L6b keeps a **bar-set choice** (two bars / single bar / near-diagonal) plus bandwidth h; the "none" case moves to prose. That makes 2 controls plus pixel picking. L1–L5 are adequate as proposed (with the M1 preset added). L7 is as in M3.

## Unchanged

Everything else in r1 stands, including the concept map, the foundational drawings T01–T25 and their placement, the colour contract apart from m6, the code ownership apart from R1 and R2, practice tasks 1–14, the implementation contract and the first-pass route.

The `.gitignore` note in r1 §9 is superseded: the reviewer confirmed this folder is tracked in the current tree and `original/` is ignored.
