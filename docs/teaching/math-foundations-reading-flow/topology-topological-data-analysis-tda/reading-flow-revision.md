# Topology & TDA — reading-flow revision 5 (author record)

Topic `topology-topological-data-analysis-tda`, Mathematics foundations, *Advanced Mathematical Structures*. Mode: **improve**, full delivery, 17 October 2026, under the current lesson-authoring skill. This record covers stages 1–3 (research, complete content, implementation and author checks). Independent review (stage 4) and coordinator integration (stage 6) have not happened yet.

- **Design (the visual and lab specification):** [design-r1.md](design-r1.md) is the base, corrected by [design-r2.md](design-r2.md). Where they conflict, r2 wins.
- **Design review:** [independent design review r1](independent-design-review-r1.md), with its "Closure r2" section.
- **Rollback:** the published revision 4 sources are in `original/revision-4-published/`, with `hashes.txt`. That folder is git-ignored, so it exists only locally.

## What changed, in one paragraph

The September lesson was mathematically careful but did not meet the current reading-flow standard:

- titled lab cards, boxed asides, a Callout and ten checkpoint cards;
- the basic objects described in prose before, or without, any drawing;
- mint green in the palette;
- labs with up to four controls;
- seven overloaded symbols;
- authoring language reaching learners.

Revision 5 keeps all thirteen sections and their anchors, every preserved programme byte-for-byte (code and output), and all twelve original practice tasks. It rebuilds the presentation on `lesson-flow` with 28 drawings, 19 of them new foundational drawings plus T26, and eight reduced labs.

From the deep-dive pass it adds:

- the structure theorem, with the persistence-module vocabulary it needs;
- the elder rule;
- Rips–Čech interleaving via Jung's theorem;
- Gromov–Hausdorff stability;
- the far-outlier failure and the distance-to-measure route;
- named stability results for landscapes and persistence images;
- what production libraries change (clearing, cohomology, Ripser);
- sliding windows, Mapper stability, and bottleneck-bootstrap inference;
- a real dataset, scikit-learn digits under a cubical superlevel filtration, with three new GUDHI programmes.

## Deep-dive research and coverage map

The full pass, including canonical treatments, original papers, library state checked on 17 October 2026, the concept-by-concept table, misconceptions and deliberate exclusions, is [design-r1.md §2](design-r1.md#2-deep-dive-research-and-coverage-map). The corrections are in design-r2. This section records only what implementation added or changed.

| Area | Present and correct | Added in r5 | Deliberately excluded |
| --- | --- | --- | --- |
| Shapes, continuity | Homeomorphism vs homotopy, open sets, compactness (kept) | T01 tracked points, T02 rebuilt, T03 contraction; general continuity definition moved after the open-set definition it uses | Point-set topology beyond what finite complexes need |
| Complexes | Rips (diameter), Čech, nerve theorem conditions, alpha (kept, now "Deeper") | T04 anatomy and face rule; T05 traced construction; Jung chain in the lesson's ε convention (factor 2/√3, 1.224745 in ℝ³) | Alpha-complex algorithms |
| Homology | ∂² = 0 over 𝔽₂, cycles and boundaries, rank–nullity Betti formula, Euler characteristic (kept) | T07 ∂ traced; T08 ∂₁ grid beside Graph Fundamentals' Cᵀ; T09 homologous loops; T10 Betti row drawings; link to Sets §7 for equivalence classes | Singular homology |
| Persistence | Filtration, barcode, diagram, multiset, ties, censoring (kept) | T11 canonical barcode on one ε axis; T11b module drawing; persistence module and induced maps defined for every dimension k before the structure theorem (Zomorodian–Carlsson 2005); Crawley-Boevey 2015 as a Deeper sentence; T12; T13 | Proof of the structure theorem |
| Algorithm | Union-Find, MST link, pivot reduction and termination, complexity, GUDHI bridge (kept) | T14 merge tree with ties; clearing/twist, cohomology and Ripser apparent pairs as a Deeper paragraph; ripser.py parameter mapping | Discrete Morse theory |
| Stability | Interleaving, bottleneck bound, 2δ displacement bound (kept) | T15 matching anatomy; T16 interleaving ladder; T17 far outlier (exact d_B = √101/2, brute force and GUDHI); GH version with correspondence and distortion defined; DTM function stability (CCM 2011), DTM filtration (Anai et al. 2019), executed GUDHI DTM-Rips run | Proof of algebraic stability |
| Cubical | Closed-pixel convention, Euler-based β₁, corner connectivity (kept) | T18 anatomy; elder rule with T18b and the Two-basins preset; real digits T19 with the cutoff choice and its sensitivity stated; `digits_cubical.py` (scratch reducer = GUDHI on all 1,797 images; `top_dimensional_cells` versus `vertices` separated by the corner pattern) | A digits classifier (cutoff chosen on the full data; design r2 m9) |
| Delay | Linear-map mechanism, Takens caveat (kept) | T20 time strip to point; Perea–Harer sliding windows | |
| Features | Landscapes, integrated images, window tails (kept) | T21 tent anatomy; Bubenik's 1-Lipschitz bound; Adams et al. W₁ stability with its weight condition; GUDHI's sampled-image contrast, executed (0.234199 vs 0.227767) | |
| Evaluation | Seeded ring/disk experiment and diagnostics (kept) | T22 drawn from the executed programme's first test ring and disk (`content-fixtures-r5.py`) | |
| Mapper | Lens, cover, nerve, Reeb graph, layout caveat (kept) | T23 pipeline; lab with interval count and θ; T24b overlap 0.65 (4 nodes, 5 edges); Carrière–Oudot 2018 | |
| Limits | Coefficient fields, torsion, π₁, zigzag, multiparameter, inference (kept, now "Deeper") | T25 torus vs S¹∨S¹∨S²; T26 𝔽₂ vs ℝ rank; Fasy et al. 2014 bootstrap | Sheaves, multiparameter algorithms |

**Misconceptions.** All blueprint misconceptions keep their placement. Design r1 added four: Rips as a union of balls, robustness to outliers, the H₀ count as a cluster count at every scale, and library pixel equals integrated pixel. All four are now met in the text, at §2, T17, §5 and §9 respectively.

## Decisions taken during implementation (with reasons)

1. **Mapper interval hues.** Design r2 m6 proposed lavender, salmon, steel and warm sand. Measured in CIE76, steel was ΔE 10 from comparison cyan and warm sand ΔE 17 from the pale neutral, and the 5-interval lab state needs a fifth hue. A search over candidates gave slate `#8fa3e8`, violet `#a78bfa`, mauve `#c48fc4`, coral `#e79584` and ochre `#b58f5a`. Their closest pair is ΔE 25.5, and every hue is at least ΔE 25.6 from amber, neutral and cyan. Labels I₁–I₅ remain the primary cue. This answers design-review note 3.
2. **Digit 18 wording.** Design-review note 1 said image 18's lower loop is open. Running the reducer with the destroyer pixel recorded shows the opposite: image 18's single H₁ bar [10 → 1) is killed by the pixel at row 5, column 3 (0-based), which is the lower loop's hole. The upper loop's interior carries ink 10–12 and never forms a hole. The previous author's data comment was therefore right, and the lesson says so ("the upper loop's interior already carries ink 10–12 … only the lower loop counts"). The word "merged" is gone, as the note asked. The reviewer should confirm.
3. **Module definition.** V_ε = Hₖ(K_ε) is defined for every k, with H₁ as the drawn example (design-review note 2).
4. **Fixture docstring** (note 4) was already correct in the file ("design-fixtures-r2.py"); no change was needed.
5. **Cubical convention check** (note 5) was built and executed. On the corner pattern, `top_dimensional_cells` gives H₀ [1, ∞) and `vertices` gives [1, 3) and [1, ∞), so the two constructions differ. `digits_cubical.py` prints this, and practice 7 uses it.
6. **T26** was added: a drawing of the 𝔽₂ versus ℝ rank example, because design r1 placed that comparison in §12 without a drawing ID.
7. **Labels at 200% text.** Drawings are sized in rem (22rem panels) with `max-width: 100%`. At 768 px with 200% root text the reading column is 411 px wide, so panels shrink to fit. Drawing labels then render at about 1.2× their size at 100% text, not 2×. In exchange no drawing or page scrolls sideways. The lesson's own vocabulary allows this ("State values … in reflowing HTML when geometry cannot carry them legibly"): every value appears in captions or readouts. Display formulas keep full size and scroll inside their own box at 768/200%, as in the Entropy lesson.
8. **Lab controls.** Each lab follows design r1/r2: two choice or slider controls, plus clicking on the drawing; L3 additionally has Back, Next and Reset. Clickable SVG elements have `role="button"`, a label, and respond to Enter and Space.
9. **Example texts.** Two example titles and texts in `topology-tda-examples.js` carried process language or old notation: "Preserve…", "retained exactly", "At t=2" and the "persistence" weight wording. Only their `title`, `question` and `interpretation` strings changed; every `code` and `expected` field is byte-identical to the revision 4 copy, which is checked.

## Notation used (one meaning each)

The tables in design r1 §5 and design r2 M5 are applied throughout: σ simplex; ρ face; ε filtration value; u homotopy parameter; κ coordinate scale; c component count; ℓ lifetime; A, B diagrams; d death; d_B, d_GH, W_p; p Wasserstein order only; N ambient dimension; ν sparse-Rips parameter (not used in text); m DTM mass; V_ε, v_{ε→ε′} module and maps; h image bandwidth; Λ_{b,d} tent; λₖ level; L, I₁…I_m, θ Mapper; t, τ, s(t) time, delay, signal (§8 only).

The example programmes keep their own variable names (for example `sigma`), and the prose maps them.

## Failure-mode check (SKILL.md, 15 items)

1. Every figure sits after a one-line lead and before its walk-through. There are no frames or cards.
2. Terms and symbols are introduced before use, including persistence module, interval module, correspondence, distortion and score; checked by rereading every section.
3. The basic objects are drawn: simplex (T04), construction (T05), ∂ (T07), ∂₁ grid (T08), class (T09), barcode and module (T11, T11b), diagram (T13), merge tree (T14), matching (T15), interleaving (T16), cubical cell (T18), tent (T21) and Mapper pipeline (T23).
4. Lab controls are only those each question needs (see decision 8).
5. Necessary conditions are kept: field coefficients, finite or pointwise finite-dimensional modules, the bijection premise of 2δ, convex sets for the nerve theorem, the W₁ weight condition, and Gaussian data in DTM statements.
6. Colour roles are constant: pale neutral is the complex, amber the selection or result, dashed cyan the comparison, and labelled hues the Mapper intervals. Homology dimension is shown by row group and shape, never by hue.
7. Cautions are stated once, at the first relevant point: censoring in §4, robustness in §6, digits-as-descriptive in §7, layout distance in §11.
8. Every claim in this record has an artifact; see "Checks actually run".
9. No label overlaps or clips at 1280, 390 or 768/200%. This is an automated per-text-box check, and the screenshots were opened as listed below.
10. No frozen receipt was overwritten. The new checks write only to the scratchpad and to the files listed here.
11. Changed section starts were reread; no duplicated lead sentences remain.
12. Process language was rewritten: "preserved program", "retained exactly", "fixture", "independent of publication status" and "full playback was not reviewed".
13. Every number in prose, captions, labels and practice is recomputed by `check-content-r5.mjs` (101 checks) or comes from an executed programme.
14. Browser checks ran against a fresh private build, with the port checked free first and new text confirmed rendering (T26 present, revision 5 labels).
15. Figures are drawings, not boxed sentences. T16 is a commutative diagram, the field's canonical picture for interleaving.

## Checks actually run (17 October 2026)

- **Programmes.** `check-programmes-r5.py` ran under Python 3.12.8 in an isolated venv outside the repo (NumPy 2.3.5, scikit-learn 1.7.2, GUDHI 3.13.0). All 13 displayed programmes reproduce their shown output: the nine standard-library examples, `gudhi_rips.py`, `digits_cubical.py`, `outlier_dtm.py` and `persistence_image_contrast.py`. The text still says the mechanism examples were executed with Python 3.12.14, which is their original record; they also reproduce under 3.12.8. No `__pycache__` was left under `public/`.
- **Recorded outputs.** The three new outputs were written by `record-library-outputs-r5.py` into `src/learn/data/topology-reading-outputs.js`, never by hand. T22's data were written by `content-fixtures-r5.py` from the displayed evaluation programme.
- **Numbers.** `check-content-r5.mjs` passes 101/101, recomputing every stated number and confirming the stated string appears in the source.
- **Build and browser.** The private build `npx vite build --outDir dist-topology` succeeded on the final source. `browser-check-r5.cjs` ran with Edge through Playwright at 1280×900, 390×844 and 768×1024 with 200% root text:
  - no page or console errors;
  - no page-level horizontal overflow;
  - no drawing scrolls sideways;
  - 0 clipped or overlapping SVG text boxes across 28 figures and 8 labs in 18 states;
  - 21/21 scripted interactions per layout, including keyboard Enter on an L1 edge and an L5 pixel, and matching by clicks in L4.
- **Screenshots opened** (author):
  - desktop: all 28 figures; lab states L1 default and square-keyboard, L2 filled, L3 XOR, L4 swapped, L5 basins, L6b h = 1, L7 three intervals;
  - phone: T11;
  - 768/200%: T08 and L7.

  The other phone and 768/200% captures were checked by the automated geometry test only. They should be sampled by the reviewer.
- **Defects found by looking, then fixed:**
  - JSX braces turning {0,1} into "1" in the T04 and T07 captions;
  - literal `V_ε` and `d_B` underscores;
  - T05's diagonal label on the crossing point;
  - T11's H₁ marker reading as an arrowhead;
  - T15's crowded scale, now with zoomed axes;
  - T20's inset plane overlapping the signal strip;
  - T23's cluster stroke forming a chord across the circle;
  - L4's coincident matching lines, now arcs;
  - a missing ε scale on the lab barcodes;
  - label halos added;
  - a 272/834 px page overflow from one display formula, now in two lines with formulas scrolling inside their own box;
  - T18b's labels overflowing the SVG.

## Open findings and limits

- Labels at 768/200% render at about 1.2×, not 2× (decision 7).
- `TopologyTdaLabs.jsx` and `topology-tda-labs.css` are no longer imported. `topology-tda-models.js` and `topology-tda-examples.js` are still used. Whether to delete the two unused files is the coordinator's call.
- The build regenerates `src/learn/data/generated/*` with the new read time. No manifest change is needed.
- Not run: a screen-reader pass, and lazy-load failure and retry.
- Citations taken from bibliographic records rather than full texts, as noted in design r1: the DCG page ranges and Bubenik's JMLR pages. The lesson cites DOIs and pages only where Crossref confirmed them.

## Files

- **New:**
  - `src/learn/components/lesson-labs/TopologyReadingLesson.jsx`, `TopologyReadingDrawings.jsx`, `TopologyApplicationDrawings.jsx`, `TopologyReadingLabs.jsx`, `TopologyReadingKit.jsx` and `topology-reading.css`;
  - `src/learn/data/topology-reading-outputs.js` and `topology-reading-fixtures.js` (both generated);
  - `public/learn-assets/topology-tda/digits_cubical.py`, `outlier_dtm.py` and `persistence_image_contrast.py`;
  - in this folder: `record-library-outputs-r5.py`, `content-fixtures-r5.py`, `check-content-r5.mjs`, `check-programmes-r5.py`, `browser-check-r5.cjs` and this record.
- **Completed from the stopped author's partial work:** `src/learn/data/topology-reading-models.js` (cubical reducer) and `topology-reading-data.js` (digits). Both are verified against GUDHI by `digits_cubical.py` and `check-content-r5.mjs`.
- **Modified:**
  - `src/learn/data/topics/topology-topological-data-analysis-tda.jsx`, the entry, which now imports the reading lesson; ID, URL and title are unchanged;
  - `src/learn/data/topology-tda-examples.js`, text fields only (decision 9).
- **Not touched:** shared reader components or CSS, ledger, registry, handoffs, manifest and generated files (other than by the build).

## Reviewer reading list

1. This record, then design-r2 and design-r1 §4–§9.
2. `TopologyReadingLesson.jsx`, the whole body, especially §4 (module and structure theorem), §5 Deeper, §6 (outlier, GH, DTM), §7 digits, §9 GUDHI contrast, and practice 13–14.
3. The drawing and lab files.
4. The four new programmes and their recorded outputs.
5. Screenshots: rerun `browser-check-r5.cjs` against a private build. The images are written to the output directory you pass.

## Stage-5 corrections (independent review r5, 18 October 2026)

Every finding in [independent-review-r5.md](independent-review-r5.md) is addressed below. The reviewer confirmed the digit-18 reading (decision 2). No H2 heading changed, so all section anchors stay stable, including §3, which holds the Euler characteristic.

| Finding | Resolution | Check |
| --- | --- | --- |
| **C2** (material) T26 called the triangle's unsigned matrix a boundary matrix with real rank 3 | T26 now shows the real projective plane: a disk glued along a loop a twice, and the chain complex C₂ →(×2)→ C₁ →(0)→ C₀. Over 𝔽₂ the Betti numbers are (1, 1, 1); over ℝ they are (1, 0, 0). The §12 lead says the lesson's simplicial complexes have the same Betti numbers over 𝔽₂ and ℝ, because the real matrices are signed. The paragraph explains that the program's 3 × 3 matrix is the unsigned incidence pattern, not the real boundary matrix. | Content check (β strings); T26 screenshots at desktop and 768/200% |
| **L1** (material) Practice tasks repeated worked examples | New numbers and contexts, with every solution recomputed: 5 (A = {(1,9), (3,9)}, B = {(2,9), (0,9)}: greedy 3, optimal 1, W₂ = √2, W₁ = 2; three copies vs one: 1.5 and 3; the hint no longer gives the answer); 7 (raised-corner ring (15,22,7) with a hole that survives through a corner vertex, anti-diagonal (10,12,3), opposite corners (8,8,2)); 9 (bars [0,2) and [1,3.5); pixel 0.010842 + 0.075074 = 0.085916; window holds 1.475899); 10 (point 9 is in nodes 2 and 4 at θ 0.6 and nodes 1 and 2 at θ 1.8; five intervals leave I₃ isolated); 13 (image 8 kept with the complete hole description; image 18 replaced by image 6, whose single bar [13 → 11) the cutoff discards); 14 (outlier at (7, 0): √37/2 ≈ 3.041381, brute-force distortion ≈ 5.23). A scan confirmed none of the new answers appear in the body, drawings or lab defaults. | `check-content-r5.mjs`, 146/146 (45 new checks, including brute-force Gromov–Hausdorff and image 6 computed with the lesson's own reducer) |
| **L2** (material) T12 too small; the arrow read as points → triangle | Redrawn at reading size: triangles about 70 px wide, A, B and "three points" labelled on the drawing, and the inclusion arrow drawn between the K₀ and K₁ labels and captioned "inclusion K₀ ⊆ K₁" | T12 screenshots at desktop and phone |
| C1 | The Gromov–Hausdorff distortion is now √145 − 2√2 ≈ 9.21 (d_GH ≈ 4.61); the bound 2·d_GH ≈ 9.21 allows 5.02 | Brute force in the content check |
| C3 | Practice 13 describes the hole fully: rows 6–7, columns 4–5, ink 8, 10, 1 and 3, filling last at the 1 | Content check |
| C4 | L3 now explains an H₂ birth: "…in H₂, but only because 3-simplices are not built here; in the full Rips filtration the tetrahedron enters at the same value and fills it" | Scripted to the final step at 768/200% |
| C5 | The Mapper cover is written I₁, I₂, … (not m); practice 3 calls the height y (not h); T02's endpoint is r (a keeps the map scale) | Source |
| L3 | "owns" is now "A later topic, Geometric & Topological Deep Learning, covers…" | Source |
| L4 | T04's caption no longer says "bottom", and T03, T07, T20, T21, T22 and T26 captions likewise name drawings by content, not position, because panels wrap at narrow widths | Source |
| L5 | The duplicate forward pointer in the §5 Deeper paragraph is removed; §4 keeps the pointer to §7 | Source |
| R1 | Drawing labels never go below 12 user units, and labels are click-through. At 768 px with 200% text they now render at about 14–19 px against 32 px body text (about 0.45–0.6×). This is the remaining limit, kept so that no drawing scrolls sideways. Every value also appears in captions or readouts. Panels with several small drawings (T23, T19, T26) stack at that width and stay legible. | Screenshots T23 and T26 at 768/200% |
| R2 | T14's "tie" labels sit beside their stems | T14 screenshot |
| R3 | L4 spreads duplicate copies 24 units apart and labels them to the left; the readout says "A0 and A1 are two copies of the same point". In the greedy trap, labels stay above the points. | Copies at 768/200%; swapped greedy at desktop |
| R4 | L3's caption is a wrapping paragraph above the matrix, row labels are sticky, and the current column scrolls into view inside the matrix box on every step. | Scripted check: the current column is visible at step 24 at 768/200% |

**Additional fix found while checking:** after the L4 label move, the label of one point intercepted clicks meant for another point's marker. All SVG labels now have `pointer-events: none`.

**Checks after the corrections:**
- `check-content-r5.mjs`: 146/146.
- Private production build: OK.
- `browser-check-r5.cjs` at 1280, 390 and 768/200%: 0 errors, 0 page overflow, 0 clipped or overlapping labels, 21/21 interactions per layout.
- Extra 768/200% script: L3 final step and L4 copies.
- Screenshots opened: T12 at desktop and phone; T14; T26 at desktop and 768/200%; T23 at 768/200%; L3 final at 768/200%; L4 copies at 768/200% and greedy-swapped at desktop.
- No programme changed, so the programme check was not rerun.
- Port 5837 is free, `dist-topology` is deleted, and no `__pycache__` exists under `public/`.
