# Topology & TDA — independent review of revision 5 (stage 4)

Reviewer: an independent agent that wrote neither the design nor revision 5. Date: 18 October 2026. Mode: review, read-only on lesson source. This file is the only repository change. Scratch evidence (scripts, screenshots, contact sheets) is outside the repo in the session scratchpad under `topology-review/`. No earlier review scratch existed, so nothing was reused.

## Source reviewed

SHA-256 at the start of the review. The files were not changed during it.

| File | SHA-256 (first 16) |
| --- | --- |
| `src/learn/components/lesson-labs/TopologyReadingLesson.jsx` | 854c74eea06dcd70 |
| `src/learn/components/lesson-labs/TopologyReadingDrawings.jsx` | 4fd99b6d5b024655 |
| `src/learn/components/lesson-labs/TopologyApplicationDrawings.jsx` | 2983c454fb12a855 |
| `src/learn/components/lesson-labs/TopologyReadingLabs.jsx` | 20a53247538d3552 |
| `src/learn/components/lesson-labs/TopologyReadingKit.jsx` | c9b381bdc9495d2a |
| `src/learn/components/lesson-labs/topology-reading.css` | 24b3773026bba98c |
| `src/learn/data/topology-reading-models.js` / `-data.js` / `-fixtures.js` / `-outputs.js` | 0f8b8ff9e306e8f2 / 18f9572cf2eb41d5 / 38fa7817dc751745 / 8ee389b0966f9cf5 |
| `src/learn/data/topology-tda-examples.js` / `topology-tda-models.js` | cb3cc5019fea2059 / 874a5c2412f47006 |
| `src/learn/data/topics/topology-topological-data-analysis-tda.jsx` | 0ffc970b587f6c08 |
| `public/learn-assets/topology-tda/digits_cubical.py` / `outlier_dtm.py` / `persistence_image_contrast.py` / `gudhi_rips.py` | 8e2582e65ba59e34 / 67c9b81c46a60221 / d6a1f2e5a315bb77 / 9d03ac67cceaa55e |

I read the whole lesson body, the drawing, lab and kit files, the CSS, the four public programmes and their recorded outputs, the author record, design r1/r2, and the design review with its closure. I also read the skill (SKILL.md and its 15 failure modes), review.md (including the learning-experience checklist), visuals-and-labs.md, the teaching deep-dive section and `visual-vocabulary.md`.

## Checks I ran

1. **Author content check.** `node …/check-content-r5.mjs` gave 101/101.
2. **Programmes in a different environment.** `check-programmes-r5.py` ran with `python -B` in the design reviewer's scratch venv: Python 3.12.8, NumPy 2.5.4, scikit-learn 1.9.1, GUDHI 3.13.0. The author used NumPy 2.3.5 and scikit-learn 1.7.2. All 13 displayed programmes reproduced their shown output byte-for-byte, and no `__pycache__` appeared under `public/`.
3. **Independent recomputation** (scratch `recompute_values.py`, `digits18.py`):
   - Jung factors: 1.1547005 for N = 2 and 1.2247449 for N = 3.
   - √101 = 10.049876 and √101/2 = 5.024938.
   - W₂ = √5.
   - Integrated pixel 0.2277674, pair 0.4555349, captured mass 1.4436422 and omitted 0.5563578.
   - GUDHI-style sampled density 0.2341993.
   - DTM with k = 2: 2·DTM is 2.828427 at the corners and 14.212670 at the outlier, matching the recorded output.
   - Delay map at π/6.
   - Rectangle endpoints.
   - A brute-force Gromov–Hausdorff distortion over every minimal correspondence: see C1.
4. **Digit 18.** Threshold sweep, plus GUDHI `CubicalComplex(top_dimensional_cells=-image)` over 𝔽₂.
5. **GUDHI source read in the venv:**
   - `DTMRipsComplex(points, distance_matrix, k=1, q=2, max_filtration)`: values are doubled for consistency with `RipsComplex`, and k = 1 equals ordinary Rips.
   - `PersistenceImage`: `np.linspace` grids include their endpoints; the image is the Gaussian density times the weight, not integrated; NaN `im_range` values are fitted from the data.
6. **Preserved examples.** Every `code` and `expected` field in `topology-tda-examples.js` is identical to `original/revision-4-published/`. Only the `original` example's title changed, and the git diff touches 4 lines.
7. **Build and browser:**
   - Private build: `npx vite build --outDir dist-topology-review`. The build's regeneration left `src/learn/data/generated/*` byte-identical; I diffed it against a backup taken before the build.
   - Port 5850 was free on all addresses before I started `vite preview --host 127.0.0.1 --strictPort`.
   - I confirmed the served bundle was fresh: it contains "Two basins", and T26 rendered.
   - The author's `browser-check-r5.cjs` (Edge through `PLAYWRIGHT_PACKAGE=…career-ops/node_modules/playwright`) passed in all three layouts:
     - desktop: 0 errors, 0 overflow, 21/21 interactions, 0 drawing issues;
     - phone: the same;
     - 768/200%: the same.
   - My own `extra.cjs` captured 11 further non-default lab states per layout and measured SVG label sizes.
   - Afterwards I stopped the server and checked `netstat`: nothing is listening on 5850. `dist-topology-review` is deleted.
8. **Screenshots I looked at:**
   - all 28 figures at desktop, phone and 768/200% (contact sheets, plus single images where detail mattered);
   - lab states:
     - L1 filled, keyboard and edge-removed;
     - L2 filled, grid and eight-point ring at ε = 1;
     - L3 XOR and final step;
     - L4 swapped, greedy and two copies;
     - L5 basins at 2 and 3, and the corner pair;
     - L6a at ε = 1.5;
     - L6b at h = 1, near-diagonal, and a clicked pixel;
     - L7 at 3 intervals, at 4 intervals with θ = 1.8 tracing point 3, and at 5 intervals with θ = 0.6.

## Digit 18: who is right

The author is right and the design reviewer's closure note 1 is wrong.

Image 18's rows, 0-based, with ink 0–16:

```
 0  0 10  7 13  9  0  0
 0  0  9 10 12 15  2  0
 0  0  4 11 10 11  0  0
 0  0  1 16 10  1  0  0
 0  0 12 13  4  0  0  0
 0  0 12  1 12  0  0  0
 0  1 10  2 14  0  0  0
 0  0 11 14  5  0  0  0
```

GUDHI and the threshold sweep agree:

- The only H₁ bar is (10 → 1).
- From ink ≥ 10 down to ink ≥ 3, the enclosed hole is pixels (5,3) and (6,3), with ink 1 and 2, in the **lower** loop. It shrinks to (5,3) at ink 2 and is gone at ink 1.
- The upper loop's interior, pixels (1,3), (1,4), (2,3) and (2,4), carries ink 10, 12, 11 and 10, so it never encloses a hole.

The prose (§7, T19 caption, practice 13) says "lower loop closes, upper loop's interior already carries ink 10 to 12". That matches the computation.

## Findings

### Correctness

**C1 (minor). Gromov–Hausdorff distortion stated as "at least about 10"** (`TopologyReadingLesson.jsx:211`).

- Brute force over all minimal correspondences between the square and the square plus (11, 0) gives a minimum distortion of 9.213167. That is √145 − 2√2, so d_GH = 4.606584.
- A correspondence therefore exists with distortion about 9.21, below 10. The bound 2·d_GH ≈ 9.21 ≥ d_B ≈ 5.02 is still consistent. The stated number is wrong and is not computed by any check (failure mode 13).
- *Fix:* say "so every correspondence has distortion at least about 9.2 (d_GH ≈ 4.61), and the bound 2·d_GH ≈ 9.21 allows the change of 5.02", and add the brute-force value to the content check.

**C2 (material). T26 presents the triangle's unsigned incidence matrix as a boundary matrix whose rank differs over ℝ** (`TopologyApplicationDrawings.jsx:350–366`, lead sentence at `TopologyReadingLesson.jsx:301`).

- The matrix [[1,1,0],[1,0,1],[0,1,1]] is exactly ∂₁ of the triangle over 𝔽₂: rows are vertices 0–2, and columns are edges 01, 02 and 12.
- The lead says "The same boundary matrix can have different rank over different fields", and the caption ends "A boundary matrix's rank … belongs to a stated coefficient field".
- Over ℝ, the triangle's boundary matrix is the *signed* one. Its rank is 2, not 3, and §3 itself says that over other fields "consistent orientations and alternating signs give the same cancellation".
- A learner who recognises the matrix from T08 will conclude that the triangle's Betti numbers change over ℝ, which is false.
- The correct field-dependence example is the RP² paragraph that follows: ∂₂ = multiplication by 2.
- *Fix:* either relabel T26 as a plain linear-algebra rank example and drop the "boundary matrix" wording, or replace it with the RP² chain complex 𝔽 →(×2)→ 𝔽 →(0)→ 𝔽, drawn over 𝔽₂ and over ℚ/ℝ.

**C3 (minor). Practice 13's hole description is incomplete** (`TopologyReadingLesson.jsx:325`).

- "its hole (the 1 and 3 in row 7, columns 4 and 5) fills at ink 1": when the lower ring closes at ink 13, the hole is four pixels, namely row 6 (ink 8 and 10) and row 7 (ink 1 and 3), counting from 1. The 1 is the last to fill.
- *Fix:* "its hole (rows 6–7, columns 4–5; ink 8, 10, 1, 3) fills last at the 1, at ink 1".

**C4 (minor). L3's final state on the Square reports an H₂ birth that is a truncation artefact** (`TopologyReadingLabs.jsx:196`). Step 24 reads "{1,2,3} … reduced to zero, so this cell creates a class" with a chain of all four triangles. The Rips filtration is capped at dimension 2. In the full filtration the tetrahedron enters at 2√2 and kills this class with zero length. §5 already warns about the analogous graph-only H₁ case, but the lab does not say so here.

- *Fix:* add one readout clause when the created class is in the top built dimension: "an H₂ class only because 3-simplices are not built".

**C5 (minor). Symbol reuse against the notation contract** (design r2 M5):

- **m:** §11 writes the cover as "I₁, …, I<sub>m</sub>" (`:291`), but m is the DTM mass and the design said "number of intervals, not m".
- **h:** practice 3 uses h for rectangle height (`:315`), but h is the image bandwidth.
- **a:** in §1, a is the map's scale factor (`:51`) and also the endpoint of T02's interval (−a, a), one paragraph apart.
- *Fix:* write I₁, …, I_n or "the intervals I₁, I₂, …"; write "height y" in practice 3; rename T02's endpoint.

**Verified clean (correctness):**

- **Elder rule.** It is in §7 with the Two-basins preset. Bars [1, ∞) and [2, 3) appear in the lab at both threshold 2 and threshold 3. T14 labels its merges as ties, and the §4/§5 forward links agree.
- **Rips–Čech chain.** Čech_ε ⊆ Rips_ε ⊆ Čech_{ε√(2N/(N+1))}. The Jung radius form is right, the equilateral triangle attains the planar factor, and the radius-convention translation is stated once.
- **Mapper.** The lab controls are interval count and θ, with overlap fixed at 0.4 and stated. Every count in the prose matches the live lab: 6/6, 4/3, 8/4, 6/2, 4/0 and T24b 4/5. Point 3 is in nodes 1 and 3.
- **Persistence module.** V_ε = Hₖ(K_ε) is defined for each k, with the induced maps, before the structure theorem. The theorem states its field and finite-filtration hypotheses, and Crawley-Boevey is a Deeper sentence with the pointwise finite-dimensional condition.
- **∂∂ = 0.** Over 𝔽₂, with the two-removal argument.
- **Homology.** Zₖ/Bₖ, the rank–nullity Betti formula, and Euler with the H₂ = 0 premise.
- **Stability.**
  - The interleaving gives d_B ≤ η.
  - The 2δ bound has its bijection premise.
  - The GH bound is d_B ≤ 2·d_GH, with correspondence and distortion defined.
  - DTM: the ‖·‖∞ ≤ m^{−1/2}W₂ bound is cited to Chazal, Cohen-Steiner & Mérigot 2011, and the filtration to Anai et al. 2019. GUDHI's doubled convention and k-includes-self are confirmed in the source.
  - Bubenik's ‖λₖ − λ′ₖ‖∞ ≤ d_B.
  - Adams et al.: W₁, with the weight condition.
- **Outlier.** d_B = √101/2. Both the brute-force and GUDHI routes are executed.
- **GUDHI persistence image.** Sampling versus integration (0.234199 vs 0.227767), the endpoints of the `linspace` grid, and `im_range` fitted to the data.
- **Digits.** The cutoff is stated wherever a share is printed, and its sensitivity is given.
- **Notation elsewhere.**
  - ρ for faces, with τ only for delay;
  - cost_i(M), never cᵢ;
  - N for ambient dimension;
  - p for Wasserstein order only;
  - "Z/2" and `coeff=2` for coefficients;
  - no ν in the text.
- **API statements:**
  - `create_simplex_tree` defaults to max_dimension 1;
  - `persistence_dim_max`;
  - `ripser(X, maxdim, coeff, thresh)`, with `thresh` in the diameter convention;
  - `CubicalComplex` with `top_dimensional_cells` vs `vertices`, including the corner pattern [1, ∞) vs [1, 3), [1, ∞);
  - `CoverComplex` exists in 3.13.
- **Displayed code.** Every displayed MechanismProgram is the public file it downloads, and its output is the recorded stdout.
- **Practice 1–14.** Every number re-derived: √5, the costs of 3, 1.5, 0.06, (16,24,8)/(16,22,7)/(7,8,2), π/6 → det ½, 0.227767/0.455535/1.443642/0.556358, 97.8/90.1/76.7%, 62.1→42.5%, and √101/2.
- **Comparison with revision 4.** I spot-checked the nerve theorem, Euler, compactness, censoring and stability: no necessary condition was dropped.

### Learning experience

**L1 (material). Several practice tasks repeat a worked example whose answers are already on the page.** This fails checklist item 8: "change the numbers and the context".

- **Practice 5** uses the lab's "Greedy trap" diagrams. §6 prose already gives "1 and 4 … 2 and 1", and the hint repeats "Swapping partners gives costs 2 and 1". W₂ is also a lab button.
- **Practice 7** is the three §7 prose cases, with the same (V, E, F).
- **Practice 9** is the §9 lab default; the prose gives 1.5/0.5/1, 0.227767 and 1.443642.
- **Practice 10** repeats the §11 lab narrative.
- **Practice 14** is T17 and its caption, almost verbatim. That task is new in r5.
- **Practice 13**'s image-18 question is answered in the §7 paragraph and the T19 caption.
- *Fix:* change the numbers in each case, for example:
  - practice 5: A = {(1, 9), (3, 9)}, B = {(2, 9), (0, 9)};
  - practice 9: bars [0, 2) and [1, 3.5), or pixel [1, 2]×[2, 3];
  - practice 14: outlier at (7, 0);
  - practice 10: trace point 9, or use 5 intervals.

  Remove the answer from the practice 5 hint, and keep the worked text as the model solution route.

**L2 (material). T12, the figure that motivates the persistence module, is too small to read and its arrow suggests the wrong map** (`TopologyReadingDrawings.jsx:400–428`).

- Each complex is drawn in a 140-unit frame inside a 352-wide viewBox, so the triangles are about 30 px wide at desktop and phone, with 3.8-unit dots.
- The arrow sits between K₀'s isolated points and K₁'s filled triangle, so it reads as "three points → filled triangle", not as the inclusion K₀ → K₁.
- A and B are not labelled on the shapes.
- *Fix:* enlarge to two panels of about 160 units each, label A and B on the loops, and draw the inclusion arrow between the panel labels, captioned "inclusion K₀ ⊆ K₁".

**L3 (minor). Process language reaches the learner.** "The planned Geometric & Topological Deep Learning topic owns those mechanisms" (`:308`) is the "owner" phrasing from failure mode 12. *Fix:* "A later topic, Geometric & Topological Deep Learning, covers those mechanisms."

**L4 (minor). T04's caption says "Bottom left / Bottom right"** (`TopologyReadingDrawings.jsx:109`), but at desktop width all six panels sit in one row, so nothing is at the bottom. *Fix:* "The valid three-edge loop … the invalid face without edges".

**L5 (minor). Forward pointers duplicated.** §4 (`:140`) and the §5 Deeper paragraph (`:172`) both announce that section 7 decides survivors. Keep one.

**Learning experience verified clean:**

- **Route.** The opening has prerequisites and a first-pass route, and Deeper passages are labelled where they begin.
- **Cautions** are stated once: censoring in §4, robustness in §6, the descriptive digits in §7, Mapper layout in §11.
- **Real question and real data.** The opening asks whether a loop is real; the digits use real data.
- **Picture before walk-through** in every section I traced.
- **No cards, banners or prediction gates.**
- **Real drawings.** Simplex anatomy, the traced ∂, the ∂₁ grid beside Cᵀ (sign convention matches Graph Fundamentals §5, and every anchor I checked exists), the traced reduction (L3), the barcode on a single ε axis, the module, the diagram, the merge tree, the matching, the interleaving ladder, cubical anatomy and the four-stage Mapper pipeline are all drawn.
- **Colour.** No mint or green. Amber marks the selection, pale neutral the complex, and dashed cyan the comparison. The Mapper hues (slate, violet, mauve, coral, ochre) are labelled I₁–I₅ and distinguishable from cyan and amber in the L7 five-interval state, and a traced point keeps its amber fill against an ochre outline.
- **Lab controls.** Each lab has at most two controls plus direct clicking (L3 adds Back/Next/Reset). No control appears before its idea.
- **Deep-dive ladder** is present for every concept in the coverage map.
- **Text hygiene.** No empty headings, missing spaces or duplicated lead sentences found.

### Rendering

**R1 (minor; a known limit, recorded in author decision 7). At 768 px with 200% text, SVG labels are about 0.45× the body text.**

- Measured text-box heights are 14–19 px against 32 px body text. The smallest labels are in L2, L5, L6b and T22, at about 11 px font.
- Judged at about 1.2×, as instructed, most are legible.
- Several are hard to read at 768/200%: T23's I₁–I₄ band labels, T15's "(1.2, 3.8)" label beside a B marker almost hidden under A's, T22's "15/17" and "13/21" tick labels, and T19's bar labels.
- Their values are given in captions or prose, except T23's band hues.
- *Fix:* raise label size in those panels, or recompose T22 and T23 into successive panels, as the visual vocabulary prescribes.

**R2 (minor). T14 merge-tree labels are crossed by their own stems.** The root stem runs through "survivor" in "tie: either survivor is valid", and the 0.6 stems through each "tie" (`TopologyReadingDrawings.jsx:474, 477`). This happens at every width. *Fix:* offset the labels to the side of the stem.

**R3 (minor). L4 "Two copies vs one" stacks the A0 and A1 labels on one point.** They partly overlap, and only the top copy can be picked with the mouse; keyboard Tab still reaches both. *Fix:* fan the duplicate labels, and say in the readout that the two copies share a location.

**R4 (minor). L3 at 768/200%.** The matrix caption is cut ("…in filtratio"), and on the final steps the highlighted column (13) is outside the scroll view while the visible columns are all zero. *Fix:* let the caption wrap, and scroll the current column into view on each step.

**Rendering verified clean:**

- no page errors;
- no page-level horizontal overflow at 1280, 390 or 768/200%;
- no drawing scrolls sideways;
- no clipped SVG text in the automated check;
- all 21 scripted interactions in each layout, plus 11 extra states per layout, behave, and their readouts match the prose;
- the T08, T11, T18b, T19, T20 and T22 data agree with their captions.

## Readiness

The design corrections are all implemented correctly. The programmes reproduce in an independent environment, and the build, browser and interaction checks pass.

Before stage 6, fix two material learning-experience findings, L1 (practice tasks that repeat worked numbers) and L2 (T12 illegible and misleading), and the material correctness finding C2 (T26's "boundary matrix" rank claim). C1 and C3–C5, L3–L5 and R1–R4 are small, targeted edits. After the fixes, rerun the content check (extended with the d_GH value) and a focused browser pass of T12, T26, T14, L3 and L4.

## Closure

Reviewed 18 October 2026 against the "Stage-5 corrections" section of [reading-flow-revision.md](reading-flow-revision.md).

**Source identity.** The six presentation files changed. Their SHA-256 prefixes, which did not change during the closure checks:

- `TopologyReadingLesson.jsx` a44d01b90e1f962e
- `TopologyReadingDrawings.jsx` 588c88d43b06d602
- `TopologyApplicationDrawings.jsx` 3f5e8fa6c9d46a84
- `TopologyReadingLabs.jsx` ac6b132d71ab1d9a
- `TopologyReadingKit.jsx` 68043b2be7cd1dee
- `topology-reading.css` 57e2e41a9530c25d

The data, models, outputs and public programmes are byte-identical to the hashes at the top of this review, so the earlier programme reproduction still applies.

**How I checked:**

- **Content check:** `check-content-r5.mjs` gives 146/146.
- **Recomputed independently** (scratch `closure_values.py`, GUDHI 3.13.0 venv outside the repo, `python -B`):
  - **Practice 5:** greedy 3, optimal 1, W₂ = √2 and W₁ = 2. Every diagonal cost is at least 3. Three copies against one give bottleneck 1.5 and W₁ 3.
  - **Practice 7:** (15, 22, 7), χ 0 and (1, 1); (10, 12, 3), χ 1 and (1, 0); (8, 8, 2), χ 2 and (2, 0). The Betti numbers come from a GUDHI cubical complex.
  - **Practice 9:** λ values (1, 0), (0.5, 0.5) and (1.25, 0); pixel 0.010842 + 0.075074 = 0.085916; window 1.475899, with 0.524101 outside.
  - **Practice 10:** checked with `mapperGraph`. Point 9 is in nodes 2 and 4 at θ 0.6, and in nodes 1 and 2 at θ 1.8. The five-interval cover gives I₃ = [−0.294, 0.294], I₂ ending at −0.0588 and I₄ starting at 0.0588. The graph is two three-node pieces plus isolated nodes 3 and 4.
  - **Practice 13:** image 6 is a 6, and its only H₁ bar is (13 → 11). The hole is the ink-11 pixel at row 7, column 5 (counting from 1).
  - **Practice 14:** √37/2 = 3.041381, and GUDHI's bottleneck distance agrees. H₁ stays [2, 2√2). Brute force over every correspondence gives a minimum distortion of 5.233831, so d_GH ≈ 2.62.
  - **§6:** √145 − 2√2 = 9.213167.
  - **RP²:** Betti numbers (1, 1, 1) over 𝔽₂ and (1, 0, 0) over ℝ.
  - **§12:** the section 3 program prints "F2 rank 2 and real determinant −2", as the new sentence says.
- **Leak search.** I searched the body text, all drawing and lab files, the digits data and the models for every new answer value and for the new phrasings: "three copies", "anti-diagonal", "raised", "image 6", "[13 → 11)", "point 9", "nodes 2 and 4", "isolated", "(7, 0)", "√37", "1.25", "where the hole sits" and others. None appear outside the practice section.

  One coincidence, which is not a leak: clicking L6b's pixel [1, 2] × [1, 2] shows 0.010842 for the bar [1, 4). Practice 9's bar (0, 2) gives the same value by symmetry. Only one of the practice's two terms matches, and the practice's own method does not appear.

- **Browser:**
  - Fresh private build `dist-topology-review` on port 5850. The port was free on all addresses beforehand, and the served bundle contained "√145". `src/learn/data/generated/*` was unchanged by the build.
  - `browser-check-r5.cjs`: 0 errors, 0 page overflow, 0 clipped or overlapping labels and 21/21 interactions, in each of desktop, phone and 768/200%.
  - My `extra.cjs` captured 11 more states per layout and measured label heights.
  - Afterwards I stopped the server, `netstat` showed nothing on 5850, and I deleted `dist-topology-review`. There is no `__pycache__` under `public/`.

**Findings:**

| Finding | Status | Evidence |
| --- | --- | --- |
| C1 | Closed | §6 states √145 − 2√2 ≈ 9.21 and d_GH ≈ 4.61, matching brute force. |
| C2 | Closed | T26 now draws RP²: a disk whose boundary is a traversed twice in the same rotational direction, glued to one vertex v. The chain complexes over 𝔽₂ and ℝ are labelled ×2 = 0 and ×2 invertible, with β (1,1,1) and (1,0,0). The §12 lead correctly limits field independence to this lesson's complexes, which have no torsion, and says the 3 × 3 matrix is only the unsigned incidence pattern. Checked at desktop and 768/200%. |
| C3 | Closed | Practice 13 now gives the full four-pixel hole. |
| C4 | Closed | L3's final readout at 768/200% names H₂ as a truncation artefact. |
| C5 | Closed | The cover is I₁, I₂, …; the rectangle height is y; T02's endpoint is renamed. |
| L1 | Closed | Practices 5, 7, 9, 10, 13 and 14 have new numbers and contexts, recomputed as above. Practice 5's hint now describes a method, not the answer. No answer leaks were found. Practice 10 can be explored in the L7 lab, which is legitimate tool use. |
| L2 | Closed | T12 is at reading size, with A, B and "three points" labelled and an "inclusion K₀ ⊆ K₁" arrow between the complex labels. Checked at desktop, phone and 768/200%. Small leftover: the "A filled" label sits across the filled triangle's left edge. It is legible because of its halo. |
| L3–L5 | Closed | The "owns" wording is gone. Captions name drawings by content (T04 checked). §5 no longer repeats the §7 pointer. |
| R2 | Closed | T14's tie labels sit beside their stems. |
| R3 | Closed | L4's copies are 24 units apart, labelled, and explained in the readout. Click targets work in both presets. The vertical offset puts the drawn copies off their exact coordinates, but the readout says so. |
| R4 | Closed | At 768/200% the L3 caption wraps, row labels are sticky, and column 13 is in view at step 24. |
| R1 | Accepted as a recorded limit | Measured text-box minimums are 18 px at 768/200%, against 32 px body text (about 15 px font, roughly 0.5×). At 390 px they are 15 px against 16, and at desktop 16 against 16. No label is now smaller than at 100% text. Judged at about 1.2×, every label I inspected is legible: T12, T14, T15, T23, T26 and the L3, L4 and L7 states. Every value also appears in a caption or readout. Remaining residue: T15's B marker partly sits under A's cost square, and T26's chain-complex box labels are the smallest text at that width. Neither carries information unavailable in the caption. |

**Regression.** I found nothing new broken. The checks above cover page errors, overflow, label geometry, the 21 scripted interactions, and the 11 extra states (L1 edge removal, L2 eight-point ring, L3 final, L4 presets, L5 corner and basins, L6a, L6b pixel, L7 four- and five-interval states). Their readouts agree with the prose.

**Decision: accepted.** Every material finding (C2, L1, L2) and every minor finding is resolved; R1 is accepted as a recorded limit.
