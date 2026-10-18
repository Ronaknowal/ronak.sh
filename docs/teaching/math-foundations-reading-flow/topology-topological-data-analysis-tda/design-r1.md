# Topology & Topological Data Analysis — reading-flow design r1

Topic `topology-topological-data-analysis-tda`, Mathematics foundations, section *Advanced Mathematical Structures*, position after Functional Analysis & RKHS and before Category Theory. Mode: **improve** under the current lesson-authoring skill (17 October 2026). This design comes before content and implementation and goes to independent design review first.

The current published body is ledger revision 4 (the September rewrite, its September implementation-depth remediation and GUDHI bridge). Its record is [the lesson design](../../TOPOLOGY-TDA-LESSON-DESIGN.md), with [verification](../../TOPOLOGY-TDA-VERIFICATION.md) and [independent review](../../TOPOLOGY-TDA-INDEPENDENT-REVIEW.md). A rollback copy with hashes is in `original/revision-4-published/`.

The topic is absent from the deep-research registry, so this revision does the full deep-dive pass. Fixtures for every new value proposed here are in [design-fixtures-r1.py](design-fixtures-r1.py), with output in `design-fixtures-r1.stdout.txt`. Run it with `python -B`; it needs NumPy and scikit-learn, not a TDA library.

## 1. What this revision keeps, repairs and adds

**Keep.** The September body is mathematically careful, and the earlier independent review closed its one finding. Keep:

- All thirteen sections, their order and fragment anchors.
- The square, rectangle, equilateral Čech/Rips, ring-image, cosine-delay, two-tent and twelve-point Mapper fixtures.
- The F₂ boundary reducer.
- The preserved original Union-Find connectivity program and its exact output.
- The GUDHI 3.13.0 Rips bridge and its multiset comparison.
- The seeded synthetic ring/disk evaluation, including its honest negative diagnostics.
- All twelve practice tasks, and the readiness and next-topic bridge.

Retain the title. The scope still delivers a complete finite-data TDA pipeline plus Mapper, and nothing proposed here changes the promise.

**Repair: presentation against the current reading-flow standard.**

| Current source (revision 4) | Problem against the current skill | Disposition |
| --- | --- | --- |
| Every lab is a `section.tda-lab` with its own `<h3>` title and lead paragraph inside the frame. | Card chrome, and a separate heading per lab. | Labs become `FlowLab` drawings inside a `lesson-flow` root. The question moves into the prose lead; there is no heading. |
| Five titled `lesson-teaching-section` blocks (alpha complex; coefficient fields; π₁/cohomology; beyond one parameter; inference). Callout "Infinite versus not yet dead". Ten `Checkpoint` cards. | Boxed asides break the flow. Deeper material is fine, but it must be marked in prose, not boxed. | Deeper blocks become prose paragraphs opened by a one-line "Deeper:" lead after the core of their section. The Callout becomes a paragraph at its point of use. Checkpoints become a plain question sentence plus the shared answer disclosure. |
| Prose describes simplices, the boundary operator, homologous cycles, the barcode and the Mapper pipeline in several paragraphs before (or without) any drawing. | Failure modes 1 and 3: there is no anatomy drawing of the basic objects, and figures come after their walk-through. | New foundational drawings T04, T05, T07–T12, T14–T16, T18, T21 and T23 (§4 below) come before their walk-throughs. |
| `tones` includes mint `#8fd9bb`, and the landscape note says "Green dashed: λ₂". | Green is rejected by the user, and hue meanings conflict with the math visual vocabulary. | New colour contract (§6). |
| Rips lab: 3 controls. Persistence-representation lab: 3 controls plus pixel buttons, combining two questions. Mapper lab: 4 controls. | Too many controls, or controls for two questions at once (failure mode 4). | Rips: sample choice + ε. The representation lab splits into a landscape lab (ε inspector) and an image lab (bandwidth plus a pixel picked directly). Mapper: threshold + overlap, with tracing done by clicking a point. The interval count is fixed at 4, and the 3-interval no-shared-sample case becomes a static drawing. |
| Learner text: "The preserved program" (§5), "sampled filled-region fixture" (§4), "These are the actual next module topics, independent of publication status" (§13), "The official recording identities and direct links were checked; full playback was not reviewed" (Sources), "This is an additional cellular example, not the three-by-three…" (§12). | Author/process language reaches learners (failure mode 12). | Rewrite these to describe the subject. A truthful resource note stays ("graduate-level talks; we link them as companions"). |
| "Run the examples" setup paragraph closes §1, before any program exists. | A setup note far from its first use. | Move it to just before the first program (the §3 boundary example). |

**Repair: notation (failure modes 2 and 6).** The current body overloads several symbols:

- `σ` means both a simplex (§2, §6) and the Gaussian bandwidth (§9).
- `t` means the homotopy parameter, the filtration value (§4, §6 `K_t`), time (§8) and the landscape coordinate (§9).
- `c` means a coordinate scale factor (§2) and the component count (§3).
- `p` means the persistence lifetime (§9), the Wasserstein order (§6) and the points `pᵢ` (§6).
- `d` means a metric `d(x,y)` and a death value.
- `D` means a diameter `D(σ)` and a diagram `d_B(D,E)`.
- `h` means the tent function `h_{b,d}` (and is my proposed bandwidth).

The table in §5 fixes one meaning per symbol.

**Add from the deep-dive pass.** Each item is placed in §2 below. In outline:

- the structure theorem, named with its field condition;
- the elder rule;
- Rips–Čech interleaving via Jung's theorem;
- Gromov–Hausdorff Rips stability;
- a far outlier creating a long H₀ bar, with distance-to-measure filtrations as the robust route;
- named stability statements for landscapes and persistence images;
- clearing/cohomology and current library versions;
- sliding-window persistence, Mapper stability, and a named statistical method (bottleneck bootstrap);
- **a real dataset** (handwritten digits under a cubical superlevel filtration) with a library cubical route.

## 2. Deep-dive research and coverage map

Canonical treatments read for this pass:

- Edelsbrunner & Harer, *Computational Topology* (AMS 2010), chapters III–VII. Its chapter structure is used through the ETH TDA25 notes it underlies (chapters 4, 5, 7, linked from the lesson).
- Hatcher, *Algebraic Topology*, ch. 0 and §2.1.
- Ghrist, *Elementary Applied Topology* (2014), chapters on complexes, homology and persistence, together with Ghrist, "Barcodes", *Bull. AMS* 45 (2008).
- Carlsson, "Topology and data", *Bull. AMS* 46 (2009) 255–308.
- Chazal & Michel, *Frontiers in AI* (2021).

Original papers:

- Edelsbrunner–Letscher–Zomorodian (FOCS 2000; DCG 28, 2002).
- Zomorodian–Carlsson, "Computing persistent homology" (SoCG 2004; DCG 33, 2005).
- Cohen-Steiner–Edelsbrunner–Harer, "Stability of persistence diagrams" (SoCG 2005, doi 10.1145/1064092.1064133; DCG 37, 2007).
- Chazal–de Silva–Oudot, "Persistence stability for geometric complexes", *Geom. Dedicata* 173 (2014) 193–214, doi 10.1007/s10711-013-9937-z.
- Bubenik, "Statistical topological data analysis using persistence landscapes", JMLR 16 (2015).
- Adams et al., "Persistence images", JMLR 18 (2017).
- Bauer, "Ripser", *J. Appl. Comput. Topol.* 5 (2021) 391–423, doi 10.1007/s41468-021-00071-5.
- Perea–Harer, "Sliding windows and persistence", FoCM 15 (2015) 799–838, doi 10.1007/s10208-014-9206-z.
- Singh–Mémoli–Carlsson (SPBG 2007), and Carrière–Oudot, "Structure and stability of the one-dimensional Mapper", FoCM 18 (2018) 1333–1396, doi 10.1007/s10208-017-9370-z.
- Fasy et al., "Confidence sets for persistence diagrams", *Ann. Statist.* 42 (2014) 2301–2339, doi 10.1214/14-aos1252.
- Chazal–Cohen-Steiner–Mérigot, "Geometric inference for probability measures", FoCM 11 (2011) 733–751, doi 10.1007/s10208-011-9098-0.

DOIs, volumes and pages above were confirmed through Crossref on 17 October 2026. The DCG journal page ranges (28:511–533, 33:249–274, 37:103–120) and Bubenik's JMLR pages (16:77–102) are from bibliographic memory; confirm them before citing pages.

Library state, checked 17 October 2026:

- **GUDHI.** 3.13.0 is the latest stable release (PyPI, 2 July 2026); 3.14.0a2 is a prerelease. The Rips user manual states that filtration value = diameter, that some authors use 2α, that `create_simplex_tree(max_dimension)` defaults to 1 (graph only), and that `sparse=ε` gives a 1/(1−ε) interleaving for ε<1.
- **ripser.py 0.6.15** (27 May 2026): `ripser(X, maxdim=1, thresh=inf, coeff=2, distance_matrix=False, do_cocycles=False, metric='euclidean', n_perm=None)`. `coeff` is the prime p for Z/p.
- **giotto-tda 0.6.2** (30 May 2024): wheels go only to Python 3.12. Mention it, but don't build on it.

### Concept-by-concept answers (condensed; the full lesson writes them out)

| Concept | Why it exists / what came before | Mechanism on the running example | Why it works (argument + assumptions) | When it fails / counterexample | Alternatives, real implementations, current direction | Placement |
| --- | --- | --- | --- | --- | --- | --- |
| Homeomorphism vs homotopy equivalence | "Rubber sheet" intuition hides the inverse requirement | Circle → ellipse (invertible) → segment (collapse) | A continuous inverse preserves open sets; homotopy only needs maps whose compositions deform to the identities | Disk ≃ point but not homeomorphic; the collapse map is continuous but not injective | Metric distortion vs topology; persistence is metric-dependent | Core §1 (kept); new drawing T03 |
| Simplicial complex / Rips / Čech | Need a combinatorial object from finite points | Square points at ε=2 and 2√2; equilateral side 2 | Face-closure keeps ∂ defined; Rips is determined by pairwise tests (a flag complex) | Pairwise ≠ common intersection (Čech face only at ε=4/√3) | **Interleaving:** Čech(r) ⊆ Rips(2r) and, in ℝᵈ, Rips(ε) ⊆ Čech(radius ε·√(d/(2(d+1)))) by Jung's theorem (fixture B: 1/√3 in the plane, attained by the equilateral case). Alpha complexes are deeper; GUDHI uses the diameter convention | Core §2; Jung as a deeper paragraph |
| Chains, ∂, ∂²=0 over F₂ | Graph cycle counting cannot see faces | ∂{0,1,2} and the vertex tallies | Each codimension-2 face appears twice | Real-rank vs F₂-rank (3×3 example, §12) | Signed boundaries over ℤ; torsion (ℝP²) | Core §3; T07, T08 |
| Homology, Betti, rank–nullity | Count independent unfilled cycles, not walks | Square with diagonal: β₁ 2 → 1 → 0 | Bₖ ⊆ Zₖ by ∂²=0; rank–nullity | Equal Betti ≠ homotopy equivalent (torus vs S¹∨S¹∨S²) | π₁, cohomology | Core §3; deeper §12; T09, T25 |
| Filtration & persistence | A single ε is arbitrary | Square barcode H₀ 3×[0,2), [0,∞); H₁ [2,√8) (fixture A) | Inclusions induce maps; **structure theorem** (Zomorodian–Carlsson 2005; Crawley-Boevey 2015 for pointwise finite-dimensional modules): over a field, a finite filtration's persistence module splits into interval modules, so a barcode exists and is unique | Same counts at two scales, different classes (T12); a cutoff gives censored, not essential, bars | Zigzag, extended, multiparameter (deeper §12) | Core §4; T11 canonical barcode drawing, T12 |
| Pairing algorithm | Need survival, not snapshot ranks | Triangle (7 cells) and square (14 cells) reduction | Column operations respect each filtration prefix; low-pivot pairing is invariant | Wrong face order → invalid; ties change representatives, not positive bars | **Elder rule** for H₀: the younger component dies. **Implementations:** clearing/twist (Chen & Kerber 2011), cohomology (de Silva–Morozov–Vejdemo-Johansson 2011), and implicit apparent pairs in Ripser (Bauer 2021). Worst case is O(S³), and the complex size explodes | Core §5; implementation differences as a deeper paragraph |
| H₀ = single linkage / MST | Familiar from DSA | Four points on a line (preserved program) | Kruskal adds an edge exactly when it merges components | Sparse graphs give a forest and several essential bars | Link the Union-Find lesson and the spanning-tree section | Core §5; T14 |
| Diagram distances | Diagrams have different sizes | (1,4) vs (1.2,3.8): 0.2; diagonal cost (d−b)/2 | Partial matchings with diagonal copies | Greedy matching (practice 5); removing duplicates | W_p vs bottleneck; Hera/GUDHI implementations | Core §6; T15 |
| Stability | Is the summary robust? | Finite complex, \|f−g\|∞ ≤ η ⇒ d_B ≤ η; paired points within δ ⇒ 2δ | Interleaving + algebraic stability (Cohen-Steiner et al. 2007; Chazal et al. 2016) | **One far outlier** at distance D adds an H₀ bar [0, ≥D): there is no small displacement premise | **Gromov–Hausdorff version:** d_B(Rips X, Rips Y) ≤ 2·d_GH(X,Y) (Chazal–de Silva–Oudot 2014), which drops the labelled correspondence. **Robust route:** distance-to-measure filtrations (Chazal–Cohen-Steiner–Mérigot 2011), with GUDHI's DTM-Rips (verify the API, R4) | Core §6 + deeper; T16 interleaving ladder, T17 outlier |
| Cubical complexes | Images have their own grid | 3×3 ring: H₁ [1,3) (fixture C); χ calculation | Closed-pixel construction: cells enter at the minimum incident pixel value | 4- vs 8-connectivity disagreement; periodic boundaries | **Real data:** scikit-learn digits under a superlevel ink filtration (fixture D). GUDHI `CubicalComplex` is the library route (R2) | Core §7; T18, T19 |
| Delay embedding | A signal is one-dimensional | cos t at τ = 0, π/6, π/2 | Linear map with det = sin τ | τ=0 or π collapses the loop | Takens' assumptions; **sliding-window persistence for periodicity** (Perea–Harer 2015) | Core §8; deeper citation |
| Landscapes & images | ML needs fixed-length vectors | [0,3), [1,4): λ₁, λ₂ at 1.5 and 2 (fixture E) | **Stability:** landscapes are 1-Lipschitz in sup norm w.r.t. bottleneck (Bubenik 2015); persistence images are stable w.r.t. 1-Wasserstein (Adams et al. 2017) | Center sampling ≠ integrated pixel; a finite window loses mass | `gudhi.representations` Landscape/PersistenceImage. Check its pixel convention against ours (R1) | Core §9; T21 |
| Evaluation | Long bar ≠ useful | Synthetic 24/24, diagnostics 15/24, 17/24, 12/24, 13/24, 21/24 (kept, executed) | Train/validation/test discipline | Anisotropic squeeze shrinks metric lifetimes | **Real-data second experiment:** topology features added to a pixel baseline on digits (computed in content phase; no result claimed now) | Core §10 |
| Mapper | Exploratory branching summary | Twelve-point circle: 6 nodes / 6 edges → 4 / 3 at θ=1.8 | Nerve of pulled-back clusters | Overlap without a shared sample (3 intervals, 0.4) | **Mapper stability and structure:** Carrière–Oudot 2018. Reeb graph. KeplerMapper / GUDHI `cover_complex` | Core §11; T23, T24 |
| Inference & learning | Long bar ≠ significant | — | Bottleneck bootstrap confidence band (Fasy et al. 2014) needs a sampling model | — | Differentiable persistence and topological losses belong to the [Geometric & Topological Deep Learning note](../../topic-notes/geometric-topological-deep-learning.md) (open) | Deeper §12 |

**Misconceptions.** All eleven blueprint misconceptions keep their current placement. Added:

- "Rips at ε is the union of radius-ε balls": met at the §2 convention sentence and the Čech drawing.
- "TDA is robust to outliers": T17 in §6.
- "The H₀ bar count is the cluster count at every scale": T14 in §5.
- "A library's persistence-image pixel equals our integrated pixel": §9 bridge, once R1 is resolved.

**Deliberately excluded, with reasons.** These go beyond the declared finite-data finish line and need tools the prerequisites don't supply. §12 gives pointers.

- Proofs of the nerve theorem, the structure theorem and algebraic stability.
- Singular homology.
- Discrete Morse theory.
- Alpha-complex and zigzag algorithms.
- Sheaves.
- Multiparameter algorithms.

Euler-characteristic curves are omitted because they add a summary without a new mechanism that this lesson needs.

## 3. Prerequisites, continuity and onward links

Each link is checked against the actual published sources.

- **Graph Fundamentals §5, "Move from nodes to edges and back"** (anchor `5-move-from-nodes-to-edges-and-back`), teaches the incidence matrix. §3 here says that ∂₁ over F₂ is that incidence matrix with signs dropped mod 2, and draws it (T08).
- **Graph Fundamentals §3** (`3-connectivity-has-an-algebraic-footprint`) teaches components algebraically. Link it at β₀.
- **Vectors, Matrices & Tensor Operations §6**, "Compose maps and recognize lost information", teaches rank as output-span dimension and null space. It does not state rank–nullity. Keep the local one-line derivation (column count = rank + nullity), drawn as a bar split under T08.
- **Disjoint Sets (Union-Find)** §1–§2 and **Shortest Paths & Spanning Trees §5**, "Connect a network at minimum total cost", are where Union-Find and Kruskal are taught. They're cross-module DSA lessons: link them, don't assume them.
- **Functional Analysis & RKHS** is the immediately preceding lesson and is being revised in parallel. Its function-norm material grounds the §9 sentence on landscapes in a function norm. Link its anchor after it lands; the current anchor is `1-measure-distance-between-functions`.
- **Abstract Algebra §3 (cosets and quotients)** is an optional link for the quotient Zₖ/Bₖ. It belongs to another module and is not a prerequisite, so the quotient is still taught locally.
- **Real Analysis** teaches sequences and convergence, not general open sets. §1's open-set paragraph stays local.
- **Onward:** Category Theory (homology as a functor; topic note open); Differential Geometry; Geometric & Topological Deep Learning (note open); t-SNE/UMAP (note open).

## 4. Foundational-visual decisions and reading order

The order in each section is: question → one-line lead → drawing → walk-through → equation → code → changed case. "New" means a drawing absent from revision 4. All drawings are SVG on the page background. Labels sit on the parts and every value is visible.

**§1 Shapes and continuity**
- **T01 (redraw of ShapeEquivalenceFigure).** Circle, ellipse and segment. Four labelled points are tracked through the maps, and the pair p, p′ that collapses under a=0 is drawn amber. Anatomy: the map's action on points, not just three outlines.
- **T02 (kept).** Relative openness of [0,a) in [0,1].
- **T03 (new).** Disk contraction H(x,u)=(1−u)x drawn at u = 0, ½, 1 with radial arrows. Beside it, a circle whose missing interior is drawn as the region a contraction would have to cross.

**§2 Cells, Rips and Čech**
- **T04 (new): simplex anatomy.** A 0-, 1-, 2- and 3-simplex with every face labelled by its vertex set. A contrast pair: "three edges, no face (valid)" vs "face without edges (not a complex)".
- **T05 (new): Rips construction traced.** The square at ε = 2: each edge is tested by its diameter, and one triangle is admitted only after all three of its edges qualify. Shown at ε = 2√2.
- **T06 (kept): Čech vs Rips** equilateral pair. Add a Jung's-theorem deeper paragraph after it.

**§3 Chains, boundaries and homology**
- **T07 (new): ∂ traced.** The triangle → its three edges → vertex tallies 2,2,2 → 0. Also the open path {0,1}+{1,2} → endpoints {0},{2}.
- **T08 (new): ∂₁ as a cell grid.** The square-with-diagonal graph (V=4, E=5) as a 4×5 F₂ grid, side by side with Graph Fundamentals' signed incidence grid. A bar splits the 5 columns into rank 3 + nullity 2 = β₁.
- **L1 (ComplexBoundaryLab, reduced).** Click edges in the drawing to build a chain, toggle a face, choose triangle or square-with-diagonal. Readout: boundary, is-cycle, is-boundary, β₁.
- **T09 (new): homologous cycles.** A triangulated annulus with the inner loop (amber) and outer loop (cyan, dashed). The strip of triangles between them is shaded, and its boundary is their sum.
- **T10 (new).** Miniature drawings in the Betti table rows: edge triangle, filled triangle, tetrahedral shell, filled tetrahedron.

**§4 Filtrations and persistence**
- **T11 (new): the canonical barcode picture.** The square at ε = 0, 1, 2, 2.5, 2√2 in five aligned snapshots over one ε axis. H₀ and H₁ bars are drawn under the same axis, so each bar's ends line up with the snapshot where its class is born or dies. This is Ghrist's figure in our own geometry.
- **T12 (new): same count, different class.** K₀ (one loop and three isolated vertices) → K₁ (old loop filled, new loop formed). β₁ is 1 at both, and the induced map sends the old class to 0.
- **L2 (RipsFiltrationLab, reduced).** Sample choice (square, rectangle, sampled region, circle sample) and an ε slider. The uniform-scale control moves into a prose sentence and practice 3.
- **T13 (new): diagram anatomy, static before the lab's live diagram.** The diagonal, the point (2, 2√2), its vertical persistence segment, the H₀ multiplicity label "×3", and the essential line.

**§5 A complete finite algorithm**
- **T14 (new): H₀ as single linkage.** The four-point line from the original program. A merge tree is drawn above the points, with H₀ bars aligned and the elder rule labelled at each merge.
- **L3 (BoundaryReductionLab, kept).** Fixture choice plus step/back/reset. The matrix stays a cell grid. Remove its in-frame title.
- GUDHI bridge table and complete program kept. ripser.py gets a parameter-mapping sentence (`coeff=2`, `maxdim=1`, `thresh`).

**§6 Matching and stability**
- **T15 (new): matching anatomy.** Diagram A (amber discs) and diagram B (cyan dashed rings). One matched pair shows its L∞ square of side 0.2; one unmatched point has its perpendicular to the diagonal midpoint, labelled (d−b)/2.
- **L4 (DiagramMatchingLab).** Pair choice plus cost aggregation, with matching done by clicking points directly.
- **T16 (new): interleaving ladder.** Rows K^f_ε and K^g_ε drawn as nested snapshots, with slanted η-shift arrows between rows.
- **T17 (new): one far outlier.** The square plus one point at distance 10 adds an H₀ bar [0, ≥10), so the bottleneck distance is ≥ 5. The deeper paragraph names DTM filtrations.

**§7 Cubical image filtrations**
- **T18 (new): cubical anatomy.** A 2×2 pixel block with shared edges and vertices. Each shared cell is labelled with its entry value = min of its incident pixel values.
- **L5 (PixelFiltrationLab).** Pattern choice and threshold, with pixels flipped by direct clicks.
- **T19 (new): real digits.** Four actual scikit-learn digit images, each a pixel grid beside its superlevel H₁ barcode: a 0 with one loop; a 1 with none; an 8 with two; an 8 whose 8×8 resolution merged them into one. Then a per-class bar chart of the share of images with 0, 1 or 2 long loops (lifetime ≥ 4 of 16 intensity units), from fixture D. For example, 0: 97.8% one loop; 1: 100% none; 8: 55.7% two, 36.2% one; 4: 49.2% one.

**§8 Delay embedding**
- **T20 (extended).** Add a time strip marking s(t) and s(t−τ), with an arrow to their point in the plane, before the existing three-panel figure.

**§9 Landscapes and images**
- **T21 (new): tent anatomy.** The bar [0,3) → tent with slopes ±1 and a peak of 1.5 at ε = 1.5. Then two tents with λ₁ and λ₂ coloured by rank.
- **L6a landscape lab.** ε inspector only.
- **L6b persistence image lab.** Bandwidth h slider; click a pixel to read its integrated value.

**§10 A reproducible evaluation**
- **T22 (new).** One ring cloud and one disk cloud with their H₁ bars. Then a dot plot of test and diagnostic accuracies for the topology feature vs the radial baseline, using the executed counts.

**§11 Mapper**
- **T23 (new): Mapper pipeline.** Points → lens bands I₁..I₄ → pulled-back clusters → nerve graph, with point 3 traced through all four panels.
- **L7 (MapperLab, reduced).** Threshold θ and overlap, with tracing done by clicking a point.
- **T24 (new, static).** Three intervals, overlap 0.4, and no shared sample, so there are no edges.

**§12 Deeper branches**
- **T25 (new).** Torus vs S¹∨S¹∨S², each with Betti (1,2,1).
- The 3×3 coefficient-field matrix drawn as an F₂ grid vs a real grid.

**First-pass route.** §1–§5 make the core. Then §6 up to the stability statement, then §7 and §11. §8–§10 and §12 are applications and deeper branches, marked as such in the shared opening.

## 5. Notation (one meaning per symbol)

| Symbol | Meaning (only) | Replaces |
| --- | --- | --- |
| x, y; P = {x₁,…,xₙ} | points and the point set | `pᵢ, qᵢ` in §6 become `xᵢ, yᵢ` |
| dist(x,y), ‖x−y‖ | metric (general / Euclidean) | `d(x,y)` |
| diam σ | diameter of a simplex | `D(σ)` |
| σ, τ | simplex, face | — (σ is no longer a bandwidth) |
| ε | filtration value everywhere: Rips threshold, cubical threshold, landscape coordinate | `t` in §4, §6 and §9 |
| K_ε, K_ε^f | complex at value ε (of the entry function f) | `K_t` |
| u ∈ [0,1] | homotopy parameter | `t` in §1 |
| a | §1 vertical map scale only | — |
| κ > 0 | uniform coordinate scale (§2) | `c` |
| c | number of components | — |
| ∂ₖ, Zₖ, Bₖ, Hₖ, βₖ, nₖ | boundary, cycles, boundaries, homology, Betti number, k-cell count | `rₖ` is dropped; write rank ∂ₖ |
| [b, d), ℓ = d − b | bar: birth, death, lifetime | lifetime `p` |
| A, B | two diagrams | `D, E` |
| d_B, W_p | bottleneck and p-Wasserstein distances (p only here) | — |
| η, δ | filtration perturbation; point displacement | — |
| Λ_{b,d}(ε), λₖ(ε) | tent, k-th landscape level | `h_{b,d}(t)` |
| h, w(ℓ) = min(ℓ,1) | image bandwidth, weight | bandwidth `σ` |
| s(t), τ, t | signal, delay, time (§8 only) | — |
| L(x), I₁…I_m, θ | Mapper lens, cover intervals, clustering threshold | — |

Practice solutions 5, 6 and 9 and the programs' printed labels change accordingly. Programs keep their variable names where renaming would change preserved output; the prose maps them.

## 6. Colour contract (topic-specific extension of the math visual vocabulary)

- **Complex structure.** Vertices and edges are pale neutral `#ded5bf`; filled faces are pale neutral at about 18% fill. A face's presence is also shown by its fill, never by hue alone.
- **Selected.** The selected chain, cycle, simplex, current matrix column or traced observation is amber `#edc267`, plus a heavier stroke.
- **Comparison.** The second cycle (T09), diagram B (T15), the g-filtration (T16) and the baseline (T22) are muted cyan `#97bfca` and dashed.
- **Homology dimension.** Bars and diagram points show dimension by row group and label (H₀ / H₁) and by marker shape (H₀ ●, H₁ ▲), not by hue. Bars are neutral, and a selected bar is amber.
- **Mapper cover intervals.** These are identities, so each gets its own hue and its label I₁–I₄: soft blue `#9dc4ee`, lavender `#d4aff0`, salmon `#e4a998` and steel `#a9b4c2`. Amber stays reserved for the traced point. Mint `#8fd9bb` is removed everywhere.
- **Landscape levels.** λ₁ is solid and λ₂ dashed, with direct labels. The hues are neutral and cyan, not green.
- **Persistence-image pixels.** A labelled sequential lightness ramp from charcoal to pale sand, with the numeric value printed. The selected pixel gets an amber outline.

## 7. Code: scratch and library routes

| Outcome | Scratch route (kept or new) | Library route | Bridge |
| --- | --- | --- | --- |
| Boundaries and Betti numbers | `examples.boundaries` (kept) | none needed | — |
| Persistence of Rips | `examples.persistence` reducer (kept) | `gudhi_rips.py`: GUDHI 3.13.0 `RipsComplex` + `SimplexTree.persistence` (kept); ripser.py mapping sentence | Same metric, diameter convention, F₂, max dimension 2 and cutoff; multiset comparison |
| H₀ / single linkage | original Union-Find program (kept byte-for-byte) | — | Kruskal link |
| Matching | `examples.matching` (kept) | `gudhi.bottleneck_distance` mention | — |
| Cubical persistence | `examples.pixels` (kept) | **new `digits_cubical.py`**: scratch closed-pixel reducer vs GUDHI `CubicalComplex` on four digits, plus the class-share table | Superlevel via negation; the top-cell convention must match (R2) |
| Landscapes and images | `examples.features` (kept) | `gudhi.representations` Landscape/PersistenceImage, if its pixel semantics can be stated exactly (R1); otherwise a sentence explaining the difference | Same bars, window and bandwidth |
| Evaluation | `examples.validation` (kept) | — | — |
| Mapper | `examples.mapper` (kept) | GUDHI `CoverComplex` / KeplerMapper mention only | Same lens and cover |

New programs need a pinned install line (`numpy`, `scikit-learn`, `gudhi==3.13.0`) and recorded output. They are executed in the content phase in an isolated scratch environment, because GUDHI is not installed locally (checked 17 October 2026).

## 8. Practice changes

- Keep tasks 1–12 and update the notation in 5, 6 and 9.
- **New task 13 (digits).** Given an 8×8 intensity grid of an "8", predict its superlevel H₁ bars at a stated threshold. Explain why low resolution can merge the two loops into one. Say why "has one long loop" cannot separate 0, 6 and 9 alone (fixture D: 6 and 9 also mostly show one loop). The hint and the solution's numbers are computed by the new program.
- **New task 14 (outlier).** Using the T17 fixture, compute the bottleneck lower bound caused by one far point. Explain why the 2δ displacement theorem does not apply.

## 9. Implementation contract (after design closure)

- The lesson root gets class `lesson-flow` and imports `lesson-flow.css`.
- New topic-owned files: `TopologyReadingLesson.jsx` (body), `TopologyReadingDrawings.jsx` (T-drawings), `TopologyReadingLabs.jsx` (L1–L7 on `FlowLab`/`FlowControls`/`FlowSlider`/`FlowChoice`/`FlowReadout`), `topology-reading.css` and `topology-reading-models.js`.
- The topic entry keeps its ID, URL and anchors. `TopologyTdaLabs.jsx` and `topology-tda-labs.css` leave the import graph; the coordinator decides on deletion.
- Shared reader files are untouched. `MechanismProgram` stays only for the GUDHI programs.
- Verification:
  - every numeric string in prose, captions and labels is recomputed by a check script;
  - all programs are executed;
  - browser checks at 1280, 390 and 768@200%, with screenshots opened for every drawing and every non-default lab state;
  - keyboard checks on the labs;
  - an honest record of internal horizontal scroll.

**Needed shared change (coordinator).** `.gitignore` line 43 ignores everything under `docs/teaching/math-foundations-reading-flow/` except the listed topic folders. This topic folder, including this design, is therefore untracked-and-ignored until `!/docs/teaching/math-foundations-reading-flow/topology-topological-data-analysis-tda/` is added. The `functional-analysis-rkhs/` folder has the same problem. Keep `original/` ignored.

## 10. Open questions for the design reviewer

- **R1.** Does `gudhi.representations.PersistenceImage` (3.13) integrate over pixels or evaluate the Gaussian at grid points? What are its weight and bandwidth semantics? The answer decides whether §9 gets a library program or a contrast sentence.
- **R2.** GUDHI 3.13 `CubicalComplex`: `top_dimensional_cells` vs `vertices` input. Does it reproduce the lesson's closed-pixel convention, and fixture C's [1,3) bar?
- **R3.** Is digits better placed as a §7 application plus a §10 second experiment (as proposed), or §7 only?
- **R4.** Is DTM-Rips (`gudhi.dtm_rips_complex.DTMRipsComplex`) available in 3.13, and with which filtration convention? Should T17's deeper paragraph name it, or only cite Chazal–Cohen-Steiner–Mérigot?
- **R5.** Is the reduced lab set (L1–L7) enough for each lab's question, especially Mapper without an interval-count control?
