# Matrix Decompositions (SVD, QR, Cholesky, LU) — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/matrix-decompositions-svd-qr-cholesky-lu, desktop 1280×900 (38 tiles, all inspected), 390×844 and 768×1024 with `html{font-size:200%}` per-figure captures (36 SVGs each) plus a text-box overlap/overflow scan (scratch `conformance/batch01/dec/`). Python `-B` recomputation (`conformance/batch01/d1.py`).

## Material findings
1. [B] `matrix-decomposition-examples.js:2-14` (`squareSolve`, shown at `matrix-decompositions-svd-qr-cholesky-lu.jsx:48`) — the first program in the LU section is titled "Solve the original two-equation system" but solves a different system, A=[[3,1],[1,2]], b=[9,8] → [2,3], immediately after the reader traced 2x₁+x₂=5, 4x₁+3x₂=11 → (2,1) by hand and in the lab. The adjacent sentence "does not … choose Cholesky because A happens to be symmetric" only makes sense for the hidden different A; the running A=[[2,1],[4,3]] is not symmetric. A reader is told this is the same system and sees a different answer. Fix: change the program to A=[[2,1],[4,3]], b=[5,11] (output [2,1]), retitle "Solve the running two-equation system and inspect the residual", and drop or rephrase the symmetry sentence ("solve uses a general LU-based LAPACK routine; it does not detect structure such as symmetry").
2. [B] Author/process language reaches learners (skill failure mode 12): `…jsx:190` "The existing pivotedLu program remains the complete scratch LU owner"; `…jsx:115` "This preserves the original correlation-0.8 example"; `…jsx:153` "This retains the original dense ratings fixture" and the code title "Retain two directions of the original dense ratings fixture"; qrFit title "Fit the original noisy line". Fix: describe the subject ("The pivoted LU program in section 2 is the scratch LU route"; "This example uses correlation 0.8"; "Retain two directions of a small dense ratings matrix"; "Fit the four-point noisy line").
3. [C] `QrColumnGeometryFigure` and `QrProjectionLab` (section 3, the first picture of Gram–Schmidt) — on [-3,3] axes the unit-scale vectors a₁, a₂, p and r occupy about 50 px; labels a₁/p/r/a₂ crowd at the origin, and the outputs of the construction, q₁ and q₂, are never drawn, so the figure shows the subtraction but not the orthonormal pair QR produces. Evidence: `dec/tiles/desk-t07.png`, `desk-t08.png`. Fix: zoom to [-0.5,1.5]×[-1,1.5] (equal scale), draw a₁ and a₂ pale, the parallel piece p cyan dashed on the a₁ line, the remainder r dotted, then q₁ and q₂ as amber unit arrows with a right-angle mark and labels "q₁=[1,1]/√2", "q₂=[1,−1]/√2"; beside it, colour R's cells so column 2 [1/√2, 1/√2] visibly reads "along q₁" and "along q₂".
4. [C] Section 1 "structures that make a factor useful" (`…jsx:29-30`) — the blueprint's first sequence step ("Read triangular, orthogonal and diagonal factors as operations") is drawn only for triangular (dependency figure); orthonormal, diagonal and permutation factors and the QᵀQ=I versus QQᵀ≠I distinction ("central to least squares") are prose/table only. Fix: see diagram gap 1.

## Diagram and illustration gaps
1. Factor anatomy as operations — currently a table. Proposed drawing: one row of four small 3×3 cell grids (zero cells blank, nonzero cells filled): lower-triangular, orthonormal Q, diagonal D, permutation P (one 1 per row). Under each, its action on the unit square at equal scale: dependency arrows (triangular), a rotated square with the same side lengths (Q), an axis-aligned rectangle with σ labels (D), two swapped labelled rows "eq 1 ↔ eq 2" (P). Then a second small panel: a tall 3×2 Q drawn as two orthonormal columns spanning a tinted plane in 3-D perspective, with b above the plane and QQᵀb its foot, labelled "QᵀQ=I (2×2), QQᵀ projects (3×3)". Place right after the table at line 29.
2. Gram–Schmidt outputs q₁, q₂ — see material finding 3.
3. (minor) Conditioning geometry, section 6: the weak-direction figure is a log bar chart plus tables. Add the 2-D picture: unit circle → very flat ellipse under diag(1,10⁻⁸) (drawn with a visible stand-in ratio such as 1:0.1 and a stated exaggeration), and the inverse map stretching a small target change along the flat axis into a large solution change.
4. (minor) Elimination lab: no drawing of the two equations as lines meeting at (2,1) (the geometric meaning of a unique solve versus the singular presets: parallel lines / coincident lines). Add a small equal-scale line plot under the lab driven by the selected preset.

## Minor findings
1. [E] `WeakDirectionFigure` axis labels render as raw "10^0", "10^-4", "10^-8" (`dec/tiles/desk-t28.png`); use 10⁰, 10⁻⁴, 10⁻⁸ as the prose does.
2. [E] `SingularOuterActionFigure` term-2 panel: labels "x", "term2" and "v2" collide (scan: "x | term2"); the figure also uses ASCII "v1", "term1", "σ1u1v1ᵀ" while prose uses v₁, σ₁u₁v₁ᵀ. Offset labels and use subscripts.
3. [E] `CholeskyEntriesFigure`: the operand labels ("L row", "2×2", "sum = 4") render at about 10 px on desktop and do not scale with 200% text (`dec/z768-fig13.png`); both operand rows are labelled "L row" although the second is an Lᵀ column. Label "L row i" / "Lᵀ column j", raise SVG label size, and show only the already-solved L entries in each step (step 1 currently displays b and c before they are derived).
4. [A] `…jsx:148` "loses every output along v₂" — true here only because u₂=v₂; in general it is u₂. Write "loses every output along u₂ (here equal to v₂)".
5. [B] Identifiers in prose are not code-formatted (`…jsx:191-192, 195, 243`: matrix_decomposition_scratch.py, svd_action, svd_minimum_norm, two_column_svd), and `…jsx:168` lacks spaces ("is+1", "are(√2,−√2) and(2√2,2√2)"); alpha/beta/gamma/tau are spelled out in prose where Greek is used elsewhere.
6. [C] `EliminationLab` offers both an "Elimination operation" step slider and Previous/Next buttons for the same state (duplicate controls); keep one.
7. [C] `…jsx:74` says the fitted-data plot shows "vertical residual segments"; at rendered size the residuals (≤0.17 on a 3.3 axis) are not visible as segments on the fit plot (the residual strip shows points). Reword, or draw the segments on the residual strip.
8. [D] The "add a constant to every measurement" idea is answered in the in-body checkpoint (`…jsx:90-91`) and then asked again in practice twice (calibration "+2", NIST "+1"); one of these practice items should test a different perturbation (for example scaling the inputs, which changes slope and intercept).
9. [catalogue] The blueprint lists Eigenvalues & Eigenvectors as a prerequisite although it is the next topic; the lesson handles this locally ("explained locally"), so only the inventory entry is inconsistent.

## Verified clean
- Coverage: all five blueprint outcomes taught with traced examples (PA=LU two-solve proof and lab, Gram–Schmidt and Householder QR with the Pythagorean optimality argument, Cholesky entry matching and covariance, SVD anatomy/truncation with Eckart–Young–Mirsky proof sketch, reconstruction vs residual vs conditioning table).
- Numbers recompute: lu_factor packed [[4,3],[.5,−.5]], piv [1,1], solutions [2,1], [1,−1], [1,1]; four-point fit 0.96t+0.11, SSE 0.042; log det 0.36 = −1.021651; L=[[2,0],[1,1]], whitened y=[1,1]; SVD [4,2]; constructed lab A=[[2.27,1.706],[−1.358,0.301]], c=(0.966,0.259), Ax=(2.812,−0.748); truncation lab outputs; Jacobi rotations and practice (alpha=beta=10, gamma=−6); storage counts 14, 1,005, 62, 93; NIST Norris coefficients/SSE/residual SD match the certified values.
- Necessary conditions kept: unique QR solve needs independent columns; Cholesky needs strict PD and does not check symmetry; SVD sign/tie non-uniqueness; normal equations square the condition number; lstsq residual field emptiness; SciPy A=PₛLU convention.
- Strong drawings: successive factor maps with intermediate vector, triangular dependency, row elimination with target column, least-squares 2-D analogue with the explicit 4-D caveat, Householder mirror, NIST scatter plus separate residual strip, shared-variation branch graph, covariance-ellipse lab, whitening before/after, four-panel SVD anatomy, full/reduced shape grids, minimum-norm circle-touches-line.
- Labs show live results with no prediction gate; no page-level overflow at 390/768/1280; no console errors; no green/olive marks; no card chrome; scratch and NumPy/SciPy routes both explained; practice has hints and solutions.

## Corrections

Author: topic author (skill-conformance fix pass), 2026-10-19. Uncommitted working tree; awaiting the reviewer's closure check. Files changed: `src/learn/data/topics/matrix-decompositions-svd-qr-cholesky-lu.jsx`, `src/learn/components/lesson-labs/MatrixDecompositionFigures.jsx`, `src/learn/components/lesson-labs/MatrixDecompositionLabs.jsx`, `src/learn/components/lesson-labs/matrix-decomposition-labs.css`, `src/learn/data/matrix-decomposition-examples.js`, `src/learn/data/matrix-decomposition-models.js`.

Check scripts (topic folder, local): `conformance-leak-check.py` (practice answer and setup phrases against the body, figure/lab source, every program output including both public programs, and reachable lab states); `conformance-browser.cjs` (desktop 1280, phone 390, 768 with 200% root text: page overflow, rendered-text scan for raw underscore/caret/braces/backslash, SVG label overlap and out-of-box scan on every changed figure, QR-lab sweep over 81 column states across the full [−2, 2]² range, elimination sweep over 4 systems × offsets −2…2 × every operation; screenshots and `conformance-browser.json` in `conformance-paint/`); `conformance-verify-examples.mjs` (copy of `scripts/verify-matrix-decomposition-examples.mjs` with its preset-map bug fixed, see Open). Final run: 0 leaks; 0 overflow, 0 raw notation, 0 label overlaps or out-of-box text, 0 sweep issues at all three widths; no page or console errors; 11 programs match their displayed output (Python 3.12.8, NumPy 2.4.4) and the native LU/QR/covariance/SVD oracle passes.

| Finding | Resolution | Check |
| --- | --- | --- |
| M1 squareSolve solved a different system | Program now solves A=[[2,1],[4,3]], b=[5,11] → [2,1]; titled "Solve the running two-equation system and inspect the residual"; symmetry sentence replaced by "a general LU-based LAPACK routine; it does not detect structure such as symmetry". | Program verifier (exact output). |
| M2 author/process language | "pivotedLu … scratch LU owner" → "The pivoted LU program in section 2 is the scratch LU route"; "preserves the original correlation-0.8 example" → "This example uses correlation 0.8"; ratings sentence and program title → "a small dense ratings matrix"; qrFit title → "Fit the four-point noisy line"; Sources "original NumPy examples" → "earlier NumPy-only examples". | Source grep for owner/original/retain/preserve in learner text. |
| M3 QR figure crowded, q₁/q₂ not drawn | Static figure zoomed to [−0.5,1.5]×[−1,1.5] at equal scale; a₁, a₂ pale (thick), p dashed cyan on top of the a₁ line, r dotted, q₁ and q₂ amber unit arrows with a right-angle mark; R drawn beside it with rows "along q₁/along q₂", columns a₁/a₂, column a₂ selected, plus a reading of its cells; exact q₁=(1,1)/√2, q₂=(1,−1)/√2 in the reflowing text (long labels on the drawing collided with ticks and arrows). The lab uses the same drawing on fixed [−2.2,2.2] axes with q₁/q₂ and the labelled R. | `*-qr.png`, `*-qrlab-{default,corner,dependent,opposite,short}.png`; sweep 81 states, 0 overlaps. |
| M4 / gap 1 factor anatomy only in prose | New `FactorAnatomyFigure` before the structures table: four 3×3 cell grids (lower-triangular, orthonormal, diagonal, permutation; blank = zero), each with its action (dependency arrows x₁→x₂→x₃, rotated unit square with sides 1, 2×0.5 rectangle with σ₁/σ₂, eq 1↔eq 2 swap) and a walk-through paragraph. New `TallQProjectionFigure` before the QᵀQ paragraph: tinted plane of q₁, q₂ in 3-D, b above it, QQᵀb as the foot, dotted r with right-angle mark; QᵀQ=I (2×2) versus QQᵀ projection (3×3) stated beside it; paragraph rewritten to walk the drawing. 4 → 2 → 1 columns by container width. | `*-anatomy.png`, `*-tallq.png` (one column at 390 and 768/200%). |
| Gap 2 | As M3. | — |
| Gap 3 conditioning geometry | New `ConditioningGeometryFigure` in section 6 before the log bar chart: unit circle of δx → flat ellipse under the stated stand-in diag(1, 0.1); equal-length δb (flat axis, amber) and δb′ (long axis, dashed cyan) map back to δx of length 1 and δx′ of length 0.1; caption states the 1 : 0.1 stand-in versus the actual 1 : 10⁻⁸. Lead and walk-through prose added. | `*-conditioning.png`. |
| Gap 4 elimination lines | `EquationLinesDrawing` in the elimination lab: the current two equations as lines on equal-scale [−2,4]² axes, meeting point marked; follows the selected system, target offset and operation (the swap, then row 2 becoming horizontal, keep the meeting point; singular presets show parallel lines or one line, with a note for a 0 = c row). Equations repeated in text below. | Elimination sweep, `desktop-elim-*-final.png`, `*-elimination-default.png`. |
| m1 raw 10^0 axis labels | `powerOfTen` renders 10⁰, 10⁻⁴, 10⁻⁸; aria label likewise. | Rendered SVG text scan; `*-weak.png`. |
| m2 outer-product labels collide, ASCII names | Labels x, vᵢ, σᵢuᵢvᵢᵀx with subscripts and separated positions; matrix captions σ₁u₁v₁ᵀ / σ₂u₂v₂ᵀ; colour key in caption. Planes now also move a label to the nearest free position when its requested spot would hit another label or tick value. | `*-outer.png`; overlap scan 0. |
| m3 Cholesky labels tiny/mislabelled, unsolved entries shown | Operand rows labelled "L row i" and "Lᵀ col j"; SVG 220 wide with 16 px labels capped at 15rem (legible at 768/200%); only solved entries shown, unknowns as letters (a; b, c; c), "L so far" grid per step; equations in reflowing text. | `*-cholesky.png`. |
| m4 u₂ vs v₂ | "loses every output along u₂ (here equal to v₂)". | — |
| m5 identifiers, spaces, Greek | `svd_action`, `svd_minimum_norm`, `ValueError`, `lstsq`, `two_column_svd`, `copysign`, `abs`, `hypot`, `lu_factor`, `lu_solve` and run commands code-formatted; α, β, γ, τ in prose and practice; spaces restored ("is +1", "are (√2, −√2) and (2√2, 2√2)"); τ formula written mathematically. Missing spaces in figure aria labels fixed. | Rendered-text scan, 0 raw underscores outside code. |
| m6 duplicate step controls | Step slider removed; Previous/Next/Reset remain. Model messages now use a true minus sign, and a terminal status is no longer printed twice. | Browser run. |
| m7 invisible residual segments | Residual strip draws each residual as a dotted stem from zero; prose and caption say so. | `*-fourpoint.png`. |
| m8 repeated "+constant" perturbation | Calibration task now changes input units (−0.5, 0, 0.5: slope 3, intercept 2, same fit; program extended and checked). NIST task now shifts the NIST readings by −500 (slope 1.00211681802045, intercept ≈ 500.796085936, fit and residuals unchanged; recomputed by QR in Python). | Leak check; program verifier. |
| m9 catalogue prerequisite | Not changed: the blueprint inventory is coordinator-owned. Proposed: drop Eigenvalues & Eigenvectors from this topic's blueprint prerequisites. | — |

Practice leaks found and fixed beyond the record (failure mode 16): the pivot-history target (3,7) → (1,1) was printed in the body and by the library program, now (2,5) → (1/2, 1) with the substitution shown; the elimination repair reused the running system, now mixtures 3x₁+2x₂=12, 6x₁+5x₂=27 (x=(2,3); the mistaken route gives −14 and 51); the Jacobi task mirrored the body's (√2,−√2), (2√2,2√2), now p=(3,2), q=(−2,−3), α=β=13, γ=−12, singular values 5 and 1 (det −5, unreachable in the rotation-only SVD labs); the rank-budget task shared √10 with the checkpoint, now a 30×12 matrix with values 9, 4, 1.2 (√17.44 ≈ 4.18; 86 and 129 scalars). All recomputed in Python.

Topic note (`docs/teaching/topic-notes/matrix-decompositions-svd-qr-cholesky-lu.md`, backward stability): implemented as "Deeper: why least squares uses QR rather than the normal equations" at the end of section 6 (after the checks table; section 3 points to it). It defines unit roundoff and backward stability locally and links Conditioning for exact backward error; states κu + κ²u·tan θ (QR) and κ²u (normal equations) as orders of magnitude; uses a changed fixture (200 seeded 6×2 matrices with σ = 1, 10⁻⁶ and the residual set to tan θ = 0, 10⁻³, 1) with a new program `backwardStability` and a log-scale `BackwardStabilityFigure` of its printed medians (QR 3×10⁻¹¹, 7×10⁻⁹, 7×10⁻⁶; normal equations 2×10⁻⁵ throughout). The note file was not edited because the Conditioning ledger proposal hashes it; the coordinator should set its Resolution to "implemented in Matrix Decompositions §6 Deeper (2026-10-19), pending review".

Open: (1) The κ + κ²·tan θ estimate and its Trefethen & Bau Lectures 18–19 attribution were not re-read from the book in this pass; the run confirms the predicted orders of magnitude only. (2) `scripts/verify-matrix-decomposition-examples.mjs` line 28 calls `Object.keys(eliminationPresets).map(eliminationTrace)`, which passes the array index as the target offset and throws at index 3 before the native oracle runs; fix with `.map(name => eliminationTrace(name))` (shared script, not edited). (3) Plane labels scale with the drawing: in the elimination lab at 768/200% they render at about 18 px against 32 px prose, legible but not proportional. (4) The other programs' "checked with NumPy 2.3.5" statement predates this pass; all still match under NumPy 2.4.4.

## Closure

Reviewer: independent, 2026-10-19. Source: working tree on 189457cd (uncommitted fix pass), rendered from the fresh production build at http://localhost:4795. Evidence (scratch `conformance/batch01/closure/dec/`):
- desktop tiles (43), with every changed region inspected;
- 768/200% tiles (92), sampled on the new anatomy, triangular and QR regions;
- per-figure captures at 1280/390/768@200% for the conditioning, backward-stability, outer-product and weak-direction drawings;
- elimination-lab sweeps of all four presets at offsets −2/+2, run to the final operation;
- QR-lab captures at (−2,−2), (2,2), (−2,2) and the dependent (1,1);
- a rendered-text scan at all three layouts for raw notation, empty headings, duplicate paragraphs or sentences, SVG text overlap or out-of-box text, practice-answer leaks (16 strings) and overflow;
- the `backwardStability`, `squareSolve` and `independentFit` programs re-run under `python -B`; output matches the displayed text exactly.

| Finding | Status | Evidence |
| --- | --- | --- |
| M1 squareSolve system | Closed | The program solves [[2,1],[4,3]]x=[5,11] → [2,1]; the title and the symmetry sentence are corrected (`tiles/desk-t06.png`). |
| M2 process language | Closed | No owner/original/retain/preserve wording remains in learner text in the authoring sense. Remaining "original" uses are mathematical ("original equations", "original transformation") or historical (Householder's original paper). |
| M3 QR geometry | Closed | The static figure is zoomed and draws q₁, q₂, r, p and the labelled R (`desk-t08.png`, `desk-t09.png`). The lab draws q₁, q₂ and R, and handles the dependent states with "no q₂" text (`labs/desk-qr-*`). Residue noted as m-new-2. |
| M4 / gap 1 factor anatomy and tall Q | Closed | Four grids with their actions, plus a 3-D tall-Q projection with QᵀQ vs QQᵀ (`desk-t02.png`, `desk-t03.png`). Single column at 768/200% (`ztiles/z768-t05.png`). |
| Gap 3 conditioning geometry | Closed | Stand-in diag(1,0.1). δb=(0,0.1) on the flat axis maps back to δx of length 1 and δb′ to δx′ of length 0.1. Checked against A: correct (`figs/*Unit_circle*`). |
| Gap 4 elimination lines | Closed | Lines follow preset, offset and operation. The meeting points are verified: (2,1), (−1,2) at offset −2, (1,3) at offset +2. Singular rows show the "0 = c" note (`labs/desk-elim-*`). |
| m1 10⁰ labels | Closed | Superscript labels at all layouts. |
| m2 outer-product labels | Closed | Subscripted labels with no collisions (`figs/*Term*`). |
| m3 Cholesky labels | Closed | "L row i / Lᵀ col j"; unknowns shown as letters; "L so far" grid. Step products checked (a·a=4, 2b=2, 1+c²=2) (`desk-t16.png`). |
| m4 u₂ | Closed | — |
| m5 identifiers and typography | Closed | Code formatting, Greek letters and spacing fixed; the rendered scan found 0 raw underscores or carets outside code. |
| m6 duplicate step control | Closed | The slider is gone; Previous, Next and Reset remain. |
| m7 residual stems | Closed | Dotted stems from zero appear on the residual strip (`desk-t11.png`). |
| m8 repeated perturbation | Closed | The calibration practice now halves the input unit (slope 3, intercept 2). NIST shifts x by −500, giving intercept −0.262323073774 + 500×1.00211681802045 = 500.796085936. Both recomputed. |
| m9 catalogue prerequisite | Not closed | Coordinator-owned (blueprint lists Eigenvalues as a prerequisite). This is not a lesson defect. |

Further practice changes, recomputed:
- Mixtures: x=(2,3); the mistaken route gives x₁=−14 and a left side of 51.
- Pivot target (2,5): y=(5,−1/2), x=(1/2,1).
- Jacobi p=(3,2), q=(−2,−3): α=β=13, γ=−12; p′=(5,5)/√2, q′=(1,−1)/√2; singular values of [[3,−2],[2,−3]] are 5 and 1.
- Rank budget 9, 4, 1.2: √17.44≈4.18; 86 and 129 scalars versus 360.

The leak scan found 0 body occurrences at all layouts for: 500.796, (1/2, 1), √17.44, 4.18, 86/129 scalars, −14, (5,5)/√2, [[3,−2],[2,−3]], "slope 3", the mixture equations, (2,5), "1.2 and nine", p=(3,2), q=(−2,−3), "Subtract 500".

New Deeper subsection (QR vs normal equations), checked:
- The program output matches the text and figure: medians QR 3×10⁻¹¹, 7×10⁻⁹, 7×10⁻⁶; normal equations 2×10⁻⁵ (×3).
- κu≈1.1×10⁻¹⁰ and κ²u≈1.1×10⁻⁴ for κ=10⁶, u=2⁻⁵³.
- tan θ=‖r‖/‖Ax‖ is consistent with the section-3 example (b=(2,0), p=(1,1), r=(1,−1), tan θ=1).
- The ~230× growth claim (3e-11 → 7e-9) and the "within a factor of three" claim at tan θ=1 hold.
- The backward-stability definition is correct, and the LU claim is properly hedged ("in practice", element growth).
- The "κ²u even with zero residual" statement for normal equations is correct.

New minor findings (none material):
1. [A, precision] In Trefethen & Bau Lecture 18, the A-perturbation term is κ²·tanθ/η with 1≤η≤κ (η=‖A‖‖x‖/‖Ax‖). The lesson's κu + κ²u·tanθ drops η, so it is an upper order. The caption ("worst-case orders of magnitude") makes it non-misleading, and the fixture medians sit about 15× below the estimate. Suggested wording: "at most about κu + κ²u·tanθ (Trefethen & Bau divide the second term by η between 1 and κ)". The author also flagged that the book was not re-read.
2. [C] QR lab on fixed ±2.2 axes: at the default and at (−2,−2), the q₁/p/r labels and the large a₁/a₂ arrowheads crowd, and p is partly covered by q₁ (`labs/desk-qr--2_-2.png`, `tiles/desk-t10.png`). This is legible, and the zoomed static figure carries the teaching. Thinner a₁/a₂ arrowheads would help.
3. [B] "Read the four grids from left to right" describes a 2×2 grid (desktop) or a single column (phone, 768/200%). Use "in reading order".
4. [B] The elimination note "every operation keeps the lines' meeting point" is shown for the singular and inconsistent presets too, which have no single meeting point. Add "when there is one".
5. [E] The backward-stability SVG axis labels render at about 9 px on a 390 px screen (`figs/phone-Log_scale_median.png`). This is legible but small. The values are repeated in the caption text.
6. [C] Triangular dependency diagram in the anatomy figure: the x₁–x₂ edge has no arrowhead while x₂→x₃ and x₁→x₃ do.

Regression scan: 0 empty headings and 0 raw notation. Duplicate texts are only the intended same-state captions (SVD anatomy vs lab default, QR static vs lab default). 0 SVG text overlaps or out-of-box text, no page overflow and no page errors at 1280/390/768@200%.

Verdict after corrections: accepted. All material findings and diagram gaps are closed. The six new findings are minor. m9 stays with the coordinator.
