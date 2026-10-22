# Eigenvalues & Eigenvectors — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/eigenvalues-eigenvectors, desktop 1280×900 (61 tiles; sections 1–3, the repeated-map, PCA, units/ties, Jacobi-trace and power-iteration regions inspected), 390×844 and 768×1024 with `html{font-size:200%}` per-SVG captures (96 drawings at each layout) plus a text-box overlap/overflow scan (scratch `conformance/batch01/eig/`). Python `-B` checks of hand values, practice answers and all Iris numbers against `public/learn-code/eigenvalues-eigenvectors/iris-corrected.csv`.

## Material findings
1. [C] `EigenvalueDrawings.jsx:43` (`EigenPlane`, used by about 30 drawings including `MapAnatomyFigure`, `SignedEigenlineFigure`, `ShiftedNullSpaceFigure`, `MatchedEigenpairsFigure`, `EigenbasisFlow`, `TransientCouplingFigure`, `RayleighWeightsFigure`, `PcaUnitsTiesFigure`, `NormalizedPowerFigure` and the `EigenDirectionLab`) — every vector label is moved to a fixed text slot in the top-left corner and joined to its arrow tip by a dotted leader that runs diagonally across the plot. The leaders cross each other, pass through the "y" axis label (the second slot sits at y≈48, the axis label at y=52), and use the same dotted style the module vocabulary reserves for residuals and auxiliary constructions. In the direction lab the dotted remainder sits next to two dotted leaders. A novice cannot tell which arrow is the input, the output or a contribution, so the opening anatomy picture (`MapAnatomyFigure`) does not do its job. Evidence: `eig/desk-fig01.png`, `eig/phone-fig01.png`, `eig/tiles/desk-t01.png`, `desk-t02.png`, `desk-t03.png`, `desk-t05.png`, `desk-t08.png`, `desk-t19.png`. Fix: label each arrow at its tip with an offset chosen from the arrow direction (as `VectorTensorLabs`' `CoordinatePlane` does), with a small collision pass for coincident tips that stacks names ("v, Av=3v") rather than moving them away; remove leaders. If a leader is unavoidable, draw it as a short solid hairline in label colour, never dotted.
2. [C] `EigenbasisFlow` (section 3, the canonical "change to the eigenbasis, scale, change back" picture) — the original-coordinate and basis-amount panels share range ±32 so that [28,26] fits, which makes the starting vector x₀=[2,0] and amounts c₀=[1,1] about 8 px long. Panels 1 and 3 look empty (`eig/tiles/desk-t08.png`). The figure's purpose, following one vector through S⁻¹, Λᵏ and S, is lost at its first step. Fix: show the initial stage on ±3 (as the decomposition inset already does) and the three-step result on ±32, labelling the change of range between them, or use one step (k=1: c=[3,1], x=[4,2]) on a shared ±5 scale and give k=3 in the table.
3. [B] Author and process language reaches learners (skill failure mode 12): `eigenvalues-eigenvectors.jsx:19` "Run the original small NumPy examples… The complete new source files are…"; code titles "Check the original symmetric transformation without relying on vector signs" and "Complete the original PCA idea with data, projections and an SVD check"; `…jsx:253` "recorded in this topic's research receipt"; `…jsx:254` "The original NumPy programs and new comparisons were run…". Fix: describe the subject ("Each section's NumPy example runs on its own; the larger programs are…"; "Check the symmetric transformation…"; "Compute PCA for the four-point dataset…"), and remove the research-receipt sentence or replace it with the plain source list.

## Diagram and illustration gaps
1. Label placement, see material finding 1 (a repair to roughly 30 existing drawings, no new figure).
2. (minor) The field's canonical picture of "eigenvectors stay on their span": a ring of about 16 unit inputs and their images under A=[[2,1],[1,2]], with the two eigenlines drawn through the origin and the inputs on them highlighted. Every other image visibly leaves its input's line. The lab shows one direction at a time; this one static view gives the whole map at a glance. Place it before `EigenDirectionLab`.
3. (minor) `PowerIterationLab` planes draw qₖ and Aqₖ without the two eigenlines, so convergence "to the dominant line" is read only from the λ̂ plot. Draw both eigenlines faintly (dominant amber-outlined, minor cyan dashed) in every power-iteration plane.

## Minor findings
1. [E] The estimate symbol renders as "λˆ" (detached hat) in the power-iteration estimate plot heading (`eig/tiles/desk-t51.png`); label "q12" uses ASCII where other labels use subscripts (q₁₂).
2. [B] Spacing/glyph typos in prose: `…jsx:82` "roots i and−i", `:145` "is(n−1)×1", `:168` "and√3", `:199` "ratio is(1/3)ᵏ", `:212` "equation to(1−λ)²", `:225` "length√(4k²+1)", `:46` "λ=1 or3".
3. [C] `RayleighWeightsFigure` combines a 30° weight construction with a separate 45° residual triangle for point A; its caption has to say "it uses a different direction". Split into two drawings or use one direction for both.
4. [C] `JacobiBasisTraceFigure` renders nine Q-column stem plots plus B/Q grids per rotation (`eig/tiles/desk-t44.png`): a long run of near-identical panels. Show one compact 3×3 Q heat grid per rotation, with the changed columns outlined.
5. [B] `…jsx:19` places a paragraph listing five downloadable files, a CSV and provenance before section 1; move it into the shared opening's "Using the examples" disclosure so the lesson opens on the question.
6. [C] `PcaUnitsTiesFigure` mixes the tie/near-tie story and the unit-rescaling story in one figure, while the paragraph before it introduces only rescaling; the tie panels are interpreted two paragraphs later. Split it and place the tie panels beside `…jsx:133`.

## Verified clean
- Coverage: all six blueprint outcomes are taught with traced cases: shifted null space, signed/zero/defective/complex cases, SΛS⁻¹ with the non-orthogonal inverse warning, spectral radius vs transient nonnormal growth, variance-maximising direction with reconstruction error, routine choice/residual/gap/failed start.
- Numbers recompute: characteristic roots 1, 3; [28,26]; Jᵏ; [2,0.6]→[2.4,0.36]; PCA C=[[10/3,8/3],[8/3,10/3]], eigenvalues 6 and 2/3, SSE 2/18/10, fraction 0.9; Iris means, spectrum [4.228242, 0.242671, 0.078210, 0.023835], 97.7685%, SSE 15.204644, standardized 95.8132% and 24.953285; generalized modes (3±√3)/2 and practice (4±√7)/3; mixing [425,75]; graph Laplacian modes 0, 1, 3; [[4.8,2.4],[2.4,1.2]]; ε=10⁻⁸ split 1±10⁻⁴.
- Necessary conditions kept: eigenvectors nonzero; a symmetric matrix is PD iff all eigenvalues are positive; diagonalisable iff a full eigenbasis exists (distinct values sufficient, not necessary); ρ(A)<1 iff Aᵏ→0, including defective matrices; power iteration needs a unique dominant magnitude and a nonzero start component; generalized problems need SPD M.
- Most core ideas are drawn as objects: shifted-diagonal grids, null-line geometry, oblique coordinates, symmetry dot argument, quadratic-form sign panels, repeated-root identity vs shear, complex quarter-turn, mode powers, stability regions, centering, covariance products, Iris spectrum and scores, mixing compartments, path-graph modes, spring anatomy, residual-gap and Schur sensitivity. Labs show live results with no prediction gate.
- No page-level overflow at 390/768/1280; no console errors; no text-box overlaps flagged; no green/olive marks; scratch Jacobi and NumPy/SciPy routes both explained; practice has hints and solutions.

## Corrections (author, 2026-10-19)

Files changed: `src/learn/components/lesson-labs/EigenvalueDrawings.jsx`, `EigenvalueFigures.jsx`, `EigenvalueFlowLabs.jsx`, `eigenvalue-flow.css`; `src/learn/data/topics/eigenvalues-eigenvectors.jsx`, `eigenvalue-examples.js`, `eigenvalue-models.js`. Check script (topic folder, local): `docs/teaching/math-foundations-reading-flow/eigenvalues-eigenvectors/check-conformance-fixes.cjs`; its report is `conformance-fixes-report.json` beside it. Run against a production build of the current tree at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`: stale-build guard (new text present) 0 missing; SVG audit of all 90 drawings per layout (text inside viewBox, no plane label overlapping another label or other text, no leader paths) 0 problems; rendered-text scan (code and KaTeX MathML excluded, file names excluded) for raw `_ ^ { } \`, glued word+digit and `sqrt` 0 hits; lab sweeps 438 + 234 + 111 + 481 states (every select option × full slider ranges) 0 problems, no NaN/Infinity/undefined readouts; no page errors; no horizontal page overflow. 38 figure screenshots per layout plus power/direction extremes inspected.

Material
1. Leaders → `EigenPlane` now labels each arrow beside its own tip (or the midpoint of a contribution arrow via `labelAt: 'mid'`), choosing among directions relative to the arrow with a scored greedy pass that avoids other labels, axis/tick text, tips, arrow shafts, the axes and eigenlines, and stays inside the drawing. Coincident tips share one name ("q₁, Aq₁=q₁"). Labels take their arrow's colour with a dark halo. Leaders and the `.ev-leader` style are removed. All ~30 users of `EigenPlane` re-checked in screenshots (map anatomy, signed eigenlines, null lines, matched pairs, eigenbasis, oblique, independent, symmetry, quadratic, repeated root, transient, stability, centering, Rayleigh, projection loss, PCA units/ties, Iris, Jacobi pair, normalized power, direction/repeated/PCA/power labs).
2. `EigenbasisFlow` restructured: S grid; row 1 on ±3 (x₀=[2,0] as s₁ + s₂, and c₀=[1,1]); Λ³ grid; row 2 on ±32 (c₃=[27,1], x₃=27s₁+s₂=[28,26]). Caption and table state the range change and that lengths compare within a row only.
3. Process language removed: opening paragraph rewritten ("Each section's NumPy example runs on its own…"), both code titles changed, research-receipt sentence replaced by "The drawings in this lesson are original.", "original NumPy programs and new comparisons" → "The NumPy programs".

Diagram gaps
1. See material 1.
2. New `EigenRingFigure` before the direction lab: 16 unit inputs, their images under [[2,1],[1,2]], amber λ=3 line and dashed cyan λ=1 line, plus a walk-through paragraph. Values checked: 45° → length 3 on its line; 135° → itself.
3. Power-iteration lab planes now draw both eigenlines (amber dominant [1,1], dashed cyan minor [1,−1]); caption names them.

Minor
1. Estimate plot unit is "Rayleigh estimate"; residual plot unit "‖Aq − estimate·q‖"; residual-gap stems "(λⱼ − estimate)·cⱼ"; step labels use subscripts (q₁₂, xₖ via `eigenSub`).
2. All listed glued typos fixed, plus others found: "is 1.2 and another 0.5", "eigenvalues 9, 4, 1", "error 1?", lab texts ("eigenvalue is 0", "range ±3", "length 1", "eigenvalues 3", "45° and 135°", "exactly [−r,r]", "update 12"), figure captions/labels ("by 3", "stays 1", "sum to 8", "entry 8/3", "root 1", "multiplicity 2", "of 150", "CC BY 4.0", "1000-unit", units "kg", "m", "metres", "node 1", "mode 1", "mass 1"), aria labels with "sqrt" → √. Raw `^`/`_` fixed: e<sup>λt</sup>, e<sup>−2t</sup>, old<sub>p</sub>/old<sub>q</sub>, model conclusion k·0.6ᵏ⁻¹.
3. `RayleighWeightsFigure` now only the 30° weight construction; new `ProjectionLossFigure` (A onto the 45° line, Pythagoras table) placed before the rank-one reconstruction paragraph.
4. Jacobi trace: per rotation, the B grid plus one compact 3×3 Q heat grid (shade = |entry|, signed value printed, amber outline on the two mixed columns); the nine stem plots per rotation are gone.
5. File list/provenance paragraph moved into the shared "Using the examples and labs" disclosure via `LessonOpeningNote kind="exploration"`; the lesson opens on section 1.
6. Split into `PcaUnitsFigure` (after the rescaling paragraph; caption gives the new best line 4.59°, recomputed as ½·atan2(160/3, 990/3)) and `PcaTiesFigure` placed with a lead sentence immediately before the ties paragraph, which now walks through both panels (eigenvalues 1.01 and 1; entry change 0.005; axis 0° → 45°).

Practice-leak scan (desktop body outside the practice section) for ten answer/setup strings: 0 occurrences each. Open: at 768 px with 200% text SVG labels stay at 14 drawing units in a ~411 px column (shared sidebar width, recorded at the coordinator level), so they are smaller than the body text but legible; no shared files were changed.

## Closure

Reviewer: independent, 2026-10-19. Source: working tree on 189457cd (uncommitted fix pass). The rendered page is the fresh production build at http://localhost:4795.

Evidence is in scratch `conformance/batch01/closure/eig/`:
- 60 desktop tiles. I inspected sections 1–3, the eigenbasis flow, the PCA projection, units, ties and Jacobi-trace regions.
- Lab captures at 1280, 390 and 768@200%. The direction lab ran every transformation preset at 0°, 135° and 360°. The power lab ran μ=0 at 135°, μ=1 at 135°, μ=2.95 at 0° and μ=2.95 at 140°.
- A rendered-text scan at all three layouts for raw notation, empty headings, duplicate paragraphs and sentences, SVG text overlap or out-of-box text, page overflow, page errors and 16 practice-answer strings.
- Numbers recomputed: the PCA rescaled best line, ½·atan2(160/3, 990/3) = 4.59°; the tie matrices, which both have eigenvalues 1.01 and 1 and differ by an entry change of 0.005; the ring endpoints (45°/225° move to length 3, 135°/315° stay fixed); the projection-loss Pythagoras check, 5 = 4.5 + 0.5, with total SSE 2; the first Jacobi rotation's Q columns (0.707, −0.707, 0) and (0.707, 0.707, 0) with B = diag(1, 3) on the selected pair; and the diagonal sum of B after rotation 2 (0.633975 + 3 + 2.366025 = 6).

| Finding | Status | Evidence |
| --- | --- | --- |
| M1 leader-line labels | Closed | Labels now sit at the arrow tips, coloured to match their arrows, with no leaders. I checked map anatomy, signed eigenlines, null lines, eigenbasis, ring, Rayleigh, projection loss, PCA units and ties, the power planes and the direction lab (`tiles/desk-t01.png`, `desk-t02.png`, `desk-t09.png`, `desk-t26.png`, `desk-t28.png`, `labs/*`). The scan found 0 text overlaps and 0 out-of-box text at all three layouts. |
| M2 eigenbasis ranges | Closed | Row 1 is drawn at ±3, where x₀=[2,0] = s₁+s₂ and c₀=[1,1] are visible. Λ³ is shown as a grid. Row 2 is at ±32, and the table states each range (`desk-t09.png`). |
| M3 process language | Closed | The file list now sits in the opening "Using the examples" disclosure. Both code titles and the closing paragraph are rewritten. Every remaining "original" means mathematical "original coordinates or equations". |
| Gap 1 | Closed | Same fix as M1. |
| Gap 2 ring of unit inputs | Closed | `EigenRingFigure` shows 16 inputs and images, an amber λ=3 line and a dashed cyan λ=1 line. Its values are correct (`desk-t03.png`). |
| Gap 3 power-lab eigenlines | Closed | Every plane draws both eigenlines. The μ=0, 135° state shows the zero-product ring and stops normalising (`labs/desk-power-mu0-a135.png`). |
| m1 estimate glyph / subscripts | Closed | The plot heading now reads "Rayleigh estimate". Labels use q₀, Aq₀ and subscripts. |
| m2 glued typos | Closed | A source grep finds no glued word-digit or word-parenthesis cases outside function calls. I checked the cited lines 46, 82, 145, 168, 199, 212 and 225. |
| m3 Rayleigh figure split | Closed | `RayleighWeightsFigure` now covers 30° only, and `ProjectionLossFigure` handles A on the 45° line (`desk-t26.png`). |
| m4 Jacobi trace | Closed | Each rotation shows one B grid and one compact Q heat grid, with the mixed columns outlined (`desk-t44.png`). |
| m5 opening file list | Closed | Moved into the shared disclosure; the page opens on section 1. |
| m6 units/ties split | Closed | `PcaUnitsFigure` follows the rescaling paragraph. `PcaTiesFigure` follows its own lead sentence, and the paragraph after it walks through both panels (`desk-t28.png`). |

Practice-leak scan: 15 of the 16 strings have 0 occurrences in the page body outside practice. The one hit, "[2,1]/√5", is the power-iteration figure's normalised q₁ for A=[[2,1],[1,2]] starting from [1,0]. It is a different matrix and a different question from the practice's eigenvector of [[5,2],[2,2]], so it is not a leak.

Regression scan:
- 0 empty headings.
- Raw-notation hits are only the plain-text download file names in the opening disclosure.
- Duplicate sentences are limited to repeated axis-label text in two figures and a shared table-scroll hint.
- No page overflow and no page errors at 1280, 390 or 768@200%.

New minor findings (none material):
1. [B] The ring figure's caption and the paragraph after it say the same thing twice ("Every other image leaves its input's line"). The eigenbasis caption likewise duplicates the following paragraph's [1,1]→[27,1]→[28,26] trace. Keep the narration in one place. The ring paragraph could instead note why every connector is parallel to [1,1]: Ax−x = (x₁+x₂)[1,1].
2. [C] The Jacobi heat grids label rows and columns 1–3, while the rotation captions and prose use zero-based pairs ([0,1], [0,2], B₀₁). Use one index base in the figure, or label the grid 0–2.
3. [B] The closing Sources line "The drawings in this lesson are original." serves no learner purpose. Remove it, or say what it means (for example, "no source figure was copied").
4. [E] On a 390 px screen the direction lab's quantity table scrolls horizontally inside its own container (the Value column is clipped until scrolled). This was there before, and the page itself does not overflow.

Verdict after corrections: accepted. All three material findings, three diagram gaps and six minor findings are closed. The four new findings are minor.
