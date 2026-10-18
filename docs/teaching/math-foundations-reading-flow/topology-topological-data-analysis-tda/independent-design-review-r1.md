# Topology & TDA — independent design review r1

Reviewer: an independent agent that did not write `design-r1.md`. Date: 17 October 2026. Mode: design review, read-only apart from this file. Scratch evidence is outside the repo (session scratchpad `topology-design-review/`).

What I reviewed:

- `design-r1.md`, `design-fixtures-r1.py` and its saved stdout;
- the published lesson `src/learn/data/topics/topology-topological-data-analysis-tda.jsx`, plus `TopologyTdaLabs.jsx`, `topology-tda-models.js` and `topology-tda-examples.js`;
- the blueprint, whose prerequisites are Vectors/Matrices and Graph Fundamentals;
- prerequisite and sibling lessons: Graph Fundamentals, Vectors/Matrices, Union-Find, Shortest Paths, Functional Analysis, Sets/Logic, Abstract Algebra, K-Means & Hierarchical, t-SNE/UMAP and Category Theory;
- the skill (SKILL.md, topic-design, teaching, visuals-and-labs, domain-playbook math) and `visual-vocabulary.md`.

How I checked:

- I reran the fixtures and confirmed the digits numbers independently with GUDHI 3.13.0, installed in a scratch venv outside the repo.
- I read the GUDHI 3.13.0 source for `PersistenceImage`, `DTMRipsComplex`, `WeightedRipsComplex` and `CubicalComplex`.
- I read Adams et al. (JMLR 18, 2017) for the persistence-image definition and Theorems 4–5.
- I executed the existing Mapper model across its parameter grid.

## Material findings

**M1. Elder rule placed on a filtration where it cannot act (T14, §5).** The design labels "the elder rule at each merge" on the four-point-line Rips example. In a Rips filtration every vertex is born at 0. Every merge is then a tie, and the lesson already says correctly, in §4, that "which tied vertex is called the survivor is a basis choice." A merge-tree drawing that says "younger dies" there teaches a rule with nothing to decide, and it contradicts §4.

*Fix:* in T14, label the merges as tie-broken (any consistent choice). Introduce the elder rule where births differ: §7's cubical sublevel filtration, where pixels enter at different values. For example, use two low basins joining at a ridge pixel in the PixelFiltrationLab presets, or add a small vertex-weighted graph. Then place the deeper "elder rule" sentence there and its drawing beside T18 or the L5 lead.

**M2. Rips–Čech interleaving is stated in a parameter the lesson does not use.** The design's §2 table gives "Čech(r) ⊆ Rips(2r)" and "Rips(ε) ⊆ Čech(radius ε·√(d/(2(d+1))))". Both are correct when Čech is indexed by ball **radius**. The published lesson indexes Čech by ε with balls of radius ε/2. That is why the face enters at ε = 4/√3, and fixture B prints exactly this value. In the lesson's own convention the statement is

  Čech_ε ⊆ Rips_ε ⊆ Čech_{ε·√(2d/(d+1))} (ℝᵈ, Jung), so in the plane Rips_ε ⊆ Čech_{(2/√3)ε}.

The equilateral fixture attains the right inclusion: Rips at 2, Čech at 4/√3 = (2/√3)·2. Writing the radius form into the lesson would silently switch conventions (failure mode 6). Read with the lesson's ε, "Čech ⊆ Rips_{2ε}" is a needlessly weak statement.

*Fix:* state the ε-indexed chain above, say once that the radius form is r = ε/2, and add the √(2d/(d+1)) value to fixture B (in the plane 2/√3 ≈ 1.154701, which is already printed as the "radius for diameter 2"). The ambient dimension must not be called d, because d is the death value (see m3).

**M3. Mapper lab reduction keeps an inert control and removes the effective one (R5).** I executed `mapperGraph` from `topology-tda-models.js`. With the interval count fixed at 4, overlap 0.1, 0.4 and 0.65 give **identical** nodes, members and edges:

- threshold 0.6: 6 nodes / 6 edges;
- threshold 1.8: 4 nodes / 3 edges.

The edge members are the same {4}, {8}, {3}, {9}, {2}, {10} in every case. So L7's proposed "threshold + overlap" pair has one control that changes nothing on the twelve-point fixture, a dead control (failure mode 4). Parameter dependence appears only when the interval count changes:

- 3 intervals: 0 edges at overlap 0.1 and 0.4, 5 edges at 0.65;
- 5 intervals: 0, 4 or 10 edges at threshold 0.6.

*Fix:* make L7 "interval count (3/4/5) + threshold θ", with overlap fixed at 0.4 and stated in prose. Point clicks still do the tracing. T24, the static three-interval/no-shared-sample drawing, then becomes a live state, and the lab answers "how do cover and clustering choices change the graph?" If the overlap must be explorable, a second static drawing at 3 intervals, overlap 0.65, 5 edges, can sit beside T24. Practice 10's three-interval question keeps working either way.

**M4. Persistence-module vocabulary used before it is taught (structure theorem, §4).** The design places the structure theorem in core §4. It names a field, "pointwise finite-dimensional" modules and "interval modules". None of these terms has a definition, a drawing or a notation entry. The §5 table has no symbol for the induced map Hₖ(K_ε) → Hₖ(K_ε′). A learner new to topology meets three new nouns in one sentence (failure mode 2).

*Fix:*

1. Before the theorem, define the persistence module as the row of homology vector spaces with their induced linear maps. Add a symbol such as V_ε = H₁(K_ε) and maps v_{ε→ε′} to the notation table.
2. Draw it under T11 for the square's H₁: 0 → 𝔽₂ → 𝔽₂ → 0, with the basis vector surviving across [2, √8). Say that an interval module is exactly this "one copy of 𝔽₂ on an interval".
3. Say what pointwise finite-dimensional means here: every V_ε is finite-dimensional, which holds automatically for finite complexes.
4. Keep Crawley-Boevey to a deeper sentence.

**M5. Notation table reintroduces overloads it set out to remove.** The §5 table promises "one meaning per symbol", but:

- **τ** is listed as both "face" (σ, τ) and "delay" (§8).
- **c** is "number of components", yet the lesson's bottleneck formula uses cᵢ(M) for matching costs, and the design keeps that formula.
- **d** remains the death value but becomes the ambient dimension in the planned Jung statement (ℝᵈ). It also appears in d_GH and d_B.
- **p** is reserved for Wasserstein order, while the design's library sentence makes ripser's `coeff` "the prime p".
- **ε** also appears in the planned GUDHI sentence as `sparse=ε`, the 1/(1−ε) interleaving.

*Fix:*

- Write faces as ρ ⊆ σ, or as "a face of σ", and keep τ for delay only.
- Rename the matching costs, e.g. costᵢ(M) or "cost(xᵢ, yⱼ)" (κ is already the coordinate scale).
- Write the ambient dimension as ℝᴺ, or use only the planar value.
- Write the coefficient prime as q, or just "Z/2".
- Write the sparse parameter as ν, or give it only in code form.

Add each rename to the table.

## Minor findings

**m1. Digits statistics are computed, and they depend on the lifetime cutoff.**

- Fixture D reproduces byte-for-byte: 97.8% of 0s with one loop, 55.7% of 8s with two.
- An independent run of GUDHI `CubicalComplex(top_dimensional_cells=-image)` over F₂ gives **identical** shares for all ten classes.
- The cutoff L = 4 is a choice. The 8's two-loop share moves from 61.5% (L=2) to 62.1% (L=3), 55.7% (L=4), 51.1% (L=5) and 42.5% (L=6). The 0's one-loop share stays at 94.4–97.8%.
- T19 should say "with lifetime ≥ 4 of 16" wherever a share is printed, and practice 13 can use the sensitivity.
- T19's four example images ("a 0, a 1, an 8, an 8 whose loops merged") are not selected by any fixture yet. Their indices and barcodes must be computed and printed before content is written (failure mode 13).

**m2. The cubical convention is 8-connected for ink; state it at T18/T19.** The closed-pixel (top-cell) construction connects ink pixels that touch only at a corner, so diagonal strokes can close digit loops. The existing "Two diagonal low pixels" preset shows this. Name it once at T18 and refer to it in T19.

**m3. Outlier fixture T17 needs coordinates and a correct theorem framing.**

- "One point at distance 10" must say *nearest-vertex* distance and give coordinates. For an outlier at (11, 0) the bar is [0, √101 ≈ 10.05), and d_B to the square's diagram is then exactly half that bar (matching to the diagonal is cheapest), not merely "≥ 5".
- Practice 14's "the 2δ theorem does not apply" is right, because there is no bijection between 4 and 5 points.
- The Gromov–Hausdorff theorem does apply. It is consistent: d_B ≤ 2·d_GH, with d_GH large. Say so, so the learner does not conclude stability "fails".
- The design's phrase "drops the labelled correspondence" is loose. d_GH takes an infimum over all correspondences (relations, not bijections) without a common ambient space. Define correspondence and distortion in one sentence, generalizing the existing 2δ argument.

**m4. DTM attribution and GUDHI semantics (R4).** Chazal–Cohen-Steiner–Mérigot (2011) introduce the distance-to-measure **function** and its stability: ‖d_{μ,m} − d_{ν,m}‖∞ ≤ m^{-1/2} W₂(μ, ν). DTM-**Rips filtrations** are Anai, Chazal, Glisse, Ike, Inakoshi, Tinarrage & Umeda, "DTM-based filtrations" (SoCG 2019, LIPIcs 129). GUDHI cites that paper as `dtmfiltrations`. The design must cite it for the filtration. See R4 for the API.

**m5. The rectangle fixture does not match the kept rectangle.** Fixture A computes a 4×3 rectangle (H₁ [4, 5)). The kept lab fixture and the GUDHI bridge use width 3, height 1 (H₁ [3, √10)). Either compute the 3×1 rectangle or name where 4×3 will appear.

**m6. Colour contract gaps.**

- (a) L1/T07 currently paints the boundary result **rose**, which the vocabulary does not have, and the contract does not assign the ∂-output a colour. Make the boundary result muted cyan dashed (or hollow markers) against the amber selected chain, and state it.
- (b) Mapper I₁ "soft blue `#9dc4ee`" is close to the reserved comparison cyan `#97bfca`. Since the Mapper intervals never use comparison cyan, this is tolerable, but prefer another distinct identity hue, keep the direct labels, and check the four interval hues side by side.
- (c) Shape meaning collides: T13 and the diagrams use ● = H₀ and ▲ = H₁, while T15 uses disc vs ring for diagrams A/B. Keep shape for dimension and use filled vs hollow (plus dashed) for A vs B, or explain the switch locally.
- Removing mint and "Green dashed" is correct and complete in the plan. Grep confirms `#8fd9bb` in `tones[1]`, which colours H₀ bars, diagram B and λ₂.

**m7. Continuity links missing.**

- **K-Means & Hierarchical Clustering** teaches single linkage via MST/Union-Find, with a chain fixture and a dendrogram (exercise 13). T14's merge tree is that dendrogram, so link it and reuse its drawing convention. Today the design links only Union-Find and Kruskal.
- **Sets, Logic, Relations §7** (`7-decide-when-two-objects-count-as-equivalent`) teaches equivalence classes, representatives and the quotient set ℤ/~. It is a closer bridge for "homologous cycles" and Zₖ/Bₖ than Abstract Algebra §3, though the quotient should still be taught locally.
- **t-SNE/UMAP** already draws a unit-square Rips filtration in the same diameter convention (side 1, loop at 1 ≤ ε < √2). Note the consistency, or link it as an onward echo.
- No ownership conflict was found: the manifold-learning and clustering lessons do not teach homology or persistence.

**m8. Persistence-image stability needs its conditions.** Adams et al. Theorems 4–5 bound the image in terms of W₁ with the constant √10·(‖f‖∞|∇φ| + ‖φ‖∞|∇f|) (times the pixel or total area for the image). This needs a weighting f with bounded gradient. min(ℓ, 1) is Lipschitz, which suffices for their Lemma 3, so say "Lipschitz weight". The bound concerns W₁, not bottleneck, and the design states that correctly.

**m9. Digits placement (R3).** See R3 below.

## Answers to R1–R5

**R1: persistence-image pixels.** GUDHI 3.13.0 `gudhi.representations.PersistenceImage` does **not** integrate over pixels. It works in birth–persistence coordinates (`BirthPersistenceTransform`). It evaluates `w · exp(−‖·‖²/(2h²)) / (2πh²)` at grid points `np.linspace(min, max, resolution)`. Those grid points include the range endpoints, so they are not pixel centres. `bandwidth` is the Gaussian standard deviation. `weight` is a function of the transformed point [birth, persistence], with a default of 1.

Executed check: for the bar [0, 3), h = 0.5, grid point (0.5, 2.5), GUDHI gives 0.234199. That equals the density there; the lesson's integrated pixel [0,1]×[2,3] is 0.227767. Adams et al. define the image as the **integral** over pixels, so the lesson's convention follows the paper.

*Recommendation:* give §9 a contrast sentence, not a library program claiming equality. Optionally show GUDHI with `im_range` chosen so grid points sit at the lesson's pixel centres, labelled "centre-sampled density, not the integral". Also note that the default `im_range` is fitted to the data.

**R2: cubical complex.** `CubicalComplex(top_dimensional_cells=...)` is the lesson's closed-pixel construction, with faces entering at the minimum incident value. With `-image` it reproduced fixture D for every class. `vertices=...` is the dual (vertex-valued, max-rule) construction. On fixture C both inputs give H₁ [1, 3), so **fixture C cannot tell the two conventions apart**; the digits run or an asymmetric pattern must be the convention check. Use `top_dimensional_cells` explicitly and `homology_coeff_field=2`.

**R3: digits placement.** Use §7 only: T19, the class-share chart and practice 13. That stays descriptive. A §10 second experiment is valuable only with a split-disciplined design, where L and any feature threshold are fitted on training images, because the L = 4 cutoff was chosen by looking at the full dataset. It would also lengthen an already long applications section. Defer it unless the content phase can execute it with train/validation/test and a pixel baseline. If it does go in, keep its numbers out of §7.

**R4: DTM-Rips.** `gudhi.dtm_rips_complex.DTMRipsComplex(points=None, distance_matrix=None, k=1, q=2, max_filtration=inf)` is present in 3.13.0. It is a `WeightedRipsComplex` with p = 1:

- each vertex enters at 2·DTM(xᵢ);
- each edge enters at dist + DTMᵢ + DTMⱼ, or the larger vertex value if that is bigger;
- the documentation says values are doubled relative to the paper, for consistency with `RipsComplex`.

`k` counts neighbours including the point itself, so k = 1 is ordinary Rips; the mass is m = k/n. Executed: square plus (11, 0), with k = 2.

- The outlier's H₀ bar becomes [14.21, 18.57), lifetime 4.36, against 10.05 for plain Rips.
- The square's own bars shift, with H₁ [4.83, 5.66).

So at tiny n DTM shrinks but does not remove the outlier bar. T17's deeper paragraph should cite Anai et al. for the filtration and CCM 2011 for the function stability, name the GUDHI class with its doubled convention, and not promise outlier removal. Any number shown must come from an executed run with a stated n and k.

**R5: reduced labs.**

- **L1** (fixture choice + face toggle, with edges clicked): adequate.
- **L2** (sample + ε): adequate. Moving the scale control to prose and practice 3 is fine.
- **L3**: unchanged.
- **L4** (pair + aggregation, with matching by clicks): adequate. Aggregation is the bottleneck-vs-Wasserstein question.
- **L5** (pattern + threshold, with pixels flipped by clicks): adequate. Add an elder-rule preset (M1).
- **L6a/L6b split:** correct. L6b should keep the bar-set choice or a fixed default stated in prose; the plan lists only the bandwidth, so confirm that the "single bar / near diagonal / none" cases move to prose or practice.
- **L7:** not adequate as proposed (M3).

## Verified clean

- **Fixture rerun.** `python -B design-fixtures-r1.py` output is identical to `design-fixtures-r1.stdout.txt` (diff empty), and no `__pycache__` was left behind.
- **Rips barcodes.** Square H₀ 3×[0,2) + [0,∞) and H₁ [2, √8) are confirmed by the fixture and by GUDHI `DTMRipsComplex(k=1)`, which equals Rips.
- **Fixture E.** Pixel 0.227767437 and the landscape values (1.5, 0.5) and (1.0, 1.0) are correct.
- **Fixture F.** The greedy-matching trap (max 4 vs swap 2, W₂ = √5) is correct.
- **Jung.** The constant √(d/(2(d+1))) and the planar 1/√3 ratio are correct, and the regular simplex attains them (convention issue in M2).
- **Structure theorem.** The citations are correct: Zomorodian–Carlsson for finite type over a field; Crawley-Boevey 2015 for pointwise finite-dimensional modules over ℝ. Uniqueness of the barcode holds.
- **Algebra.** ∂∂ = 0 over 𝔽₂ by double occurrence, Betti numbers via rank–nullity, the torus vs S¹∨S¹∨S² counterexample (Betti numbers (1,2,1), π₁ differs) and the T08 numbers (4×5 grid, rank 3 + nullity 2) are correct.
- **Stability.** The fixed-complex statement d_B ≤ ‖f − g‖∞ (Cohen-Steiner–Edelsbrunner–Harer for tame functions; Chazal et al. 2016) is correct. So is the GH statement d_B(Rips X, Rips Y) ≤ 2·d_GH(X, Y) in the diameter convention (Chazal–de Silva–Oudot 2014), which is consistent with the existing 2δ bound.
- **Landscapes.** The 1-Lipschitz statement (Bubenik 2015) is correct.
- **Cubical entry rule** (minimum incident pixel value) is correct.
- **Concept-map order.** Shape → open sets/continuity → simplices → chains/∂ → homology/Betti → filtration → barcode/diagram → reduction → matching/stability → cubical → delay → features → evaluation → Mapper → limits is sound. Apart from M1 and M4, no idea is used before it is taught.
- **Foundational visuals.** The 19 new drawings cover anatomy, operation and contrast for each basic object: simplex, Rips construction, ∂, incidence grid, homologous cycles, barcode, diagram, merge tree, matching, interleaving, cubical cell, tent and Mapper pipeline. Each is placed before its walk-through and before the corresponding lab.
- **Colour.** Removing mint is complete in the plan. Amber, pale neutral and dashed cyan follow the vocabulary.
- **Prerequisite anchors.** All the cited anchors exist in the published sources: Graph Fundamentals §3 and §5, Vectors/Matrices §6, Shortest Paths §5 and Functional Analysis §1.
- **Gitignore.** The design's §9 note is already resolved in the working tree. `git status --ignored` shows this folder untracked (not ignored) and `original/` ignored.

## Closure r2

Reviewed `design-r2.md` and `design-fixtures-r2.py` on 17 October 2026.

- I reran `python -B design-fixtures-r2.py`. Its output is byte-identical to `design-fixtures-r2.stdout.txt`, and no `__pycache__` was written.
- I confirmed the following again in the scratch GUDHI 3.13.0 venv:
  - the elder preset, using `top_dimensional_cells`;
  - the H₁ bars of digits 0, 8 and 18;
  - the Mapper counts. These match my earlier execution of `mapperGraph`: 3 intervals give 4/0 and 4/0; 4 give 6/6 and 4/3; 5 give 8/4 and 6/2; the T24b case of 3 intervals at overlap 0.65 gives 4/5.

**Decision: accepted.** M1–M5, m1–m9 and R1–R5 are resolved as follows.

- **M1.** T14 now labels its merges as ties. Preset J gives H₀ [1, ∞) and [2, 3), and the younger class, born at 2, dies at 3. GUDHI gives the same.
- **M2.** The chain is Čech_ε ⊆ Rips_ε ⊆ Čech_{ε√(2N/(N+1))}. The factors are 1.154701 for N = 2 and 1.224745 for N = 3, and the equilateral case attains the planar factor.
- **M3.** The controls are interval count and θ. Both change the result, and overlap is taught through static T24b.
- **M4.** V_ε and the induced maps are defined, T11b is drawn, the interval module is named, and only then is the theorem stated. The Crawley-Boevey sentence is correct.
- **M5.** The overloads are removed, and the new symbols ρ, cost, N, ν, m, V_ε and v_{ε→ε′} do not collide with existing meanings.
- **m3.** √101/2 = 5.024938 is confirmed by brute-force matching. The correspondence, distortion and d_GH definitions are correct.

I found no new ordering, notation or scope problem.

Non-blocking notes:

1. **Digit 18 caption.** Index 18 has a single H₁ bar in total, not just a single long one: (10 → 1). Its lower loop is open in the 8×8 image; it was not merged with the upper one. So r1's T19 wording ("8×8 resolution merged them into one") and practice 13's "merge" phrasing must become "the lower loop is not closed at this resolution".
2. **Module dimension.** Define V_ε = Hₖ(K_ε) for each k. H₀ also has a barcode; the H₁ case can remain the drawn example.
3. **Warm sand Mapper hue.** `#c9b48a` sits between amber `#edc267` and pale neutral `#ded5bf`. Check it against both at implementation, as r2 already plans.
4. **Fixture docstring.** The r2 fixture docstring still says "Run: python -B design-fixtures-r1.py".
5. **R2 check.** The asymmetric `vertices=` versus `top_dimensional_cells` convention check is still to be built and executed in the content phase.
