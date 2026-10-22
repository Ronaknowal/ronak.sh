# Measure Theory & Probability Spaces — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (narrow: answer leaks; diagrams largely conform)

**Evidence.**
- Production build at http://localhost:4795/learn/topic/measure-theory-probability-spaces.
- All 64 figures captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. Contact sheets are `sd-01…06.png`. Phone and zoomed views are in `mix.png`.
- Rendered text is in `text.txt`, geometry in `capture.json`.
- No console errors. No page-level overflow. No `<del>`. Only 2 tables scroll at 390 px.
- All files are in the scratch folder `conformance/batch06/measure-theory-probability-spaces/`. Source: `src/learn/components/lesson-labs/MeasureReadingLesson.jsx` and the files it imports.

## Material findings
1. **[D] Two practice tasks are fully worked in the body.**
   - **The tower-property task is answered at F52.** The task: "For fair-die losses (0,2,4,4,8,12), compute the pair prediction, its parity prediction and the direct parity prediction. Does the tower identity hold?"
     - The F52 table "Nonnested operations on the actual losses" prints "Direct parity means 4 | 6" and "Pairs, then parity 5 | 5".
     - The prose after F52 states the pair projection (1,1,4,4,10,10), its constant parity average and the non-nesting conclusion.
     - The task uses the same losses, the same partitions and the same question.
   - **The missing-six task is answered in the F63 caption.** The task: "why does weighted indicator least-squares choose 0 for the face 6 coefficient? May the version be 7 instead?" The F63 caption says "NumPy's chosen 0 may be replaced by 7 without changing source-weighted risk".
   - **Partly reachable: the coordinate-change task.** It uses 4xy with u=3x, v=2y. The F40 lab's horizontal/vertical scale sliders reach a=3 and b=2 and print each selected cell's mass, area and density, so the four-cell answer can be assembled from the lab.
   - Fix:
     - Change the tower task to losses (1,3,3,5,6,10) or to a pair/thirds partition chain.
     - In the missing-six task, ask about a missing-face-2 law, or remove "may be replaced by 7" from F63.
     - For the coordinate-change task, use a non-axis scaling such as u=x+y, or limit the lab's scale range to ≤2.
2. **[B/C] Captions defend the drawing instead of explaining it.** The review checklist flags this ("Does the caption ever apologize for the figure?").
   - F17: "no finite drawing pretends to decide an arbitrary subset's Borel status".
   - F55/F62: "This drawing assigns neither independence to repeated measurements nor an invented accuracy score."
   - F61: "The graph begins at ε=.01 and does not clip a claimed finite value at ε=0."
   - F40: "The area-times-centre-density equality is exact for this bilinear fixture."
   - "Fixture" is author or process vocabulary. Each such sentence is a disclaimer the learner must parse before the mathematics.
   - Fix: state what to notice (for example, "the covers shrink to total length (2/3)ⁿ→0"), and move scope limits to one sentence in the prose where they matter.

## Diagram and illustration gaps
1. **Minor: Tonelli order (F42).** It renders as an empty 4×4 grid with dashed lines and no density, strip or label. The two orders are only in the table.
   - Draw the 4xy heat grid from F37 twice. On the left, a vertical strip at x with the inner integral ∫2y·2x dy=2x labelled. On the right, a horizontal strip at y with the inner integral 2y labelled. Both arrive at 1.
   - Next to it, show the 1/(xy) corner as "+∞ in both orders".
2. **Minor: infinite coin cylinders (F15).** Bars of shrinking length stand in for a binary tree.
   - The canonical picture is a depth-4 binary tree of prefixes with each node labelled by its mass (1, 1/2, 1/4 …), the selected path H,T,H,H highlighted in amber, and the unselected sibling subtrees greyed.
   - That makes "cylinder", "decreasing to a singleton" and the mass 2⁻ⁿ one picture.
3. **Minor: the measurability failure (F10).** The pair partition and the preimage are drawn in separate stacked panels.
   - Overlay the preimage Z⁻¹({0})={1,2,3} as an amber outline on the same pair-cell drawing, so the cut through cell {3,4} is visible in one place.

## Minor findings
1. **[C] Heavy repetition of identical drawings.**
   - Static-then-lab pairs or triples at the same state: F20/F21; F22/F23/F24 (Cantor cover plus the same 8-row table three times); F33/F35; F37/F38/F41; F48/F49/F56 (the same three cell-averaging fans); F55/F62; F58/F59.
   - The pair partition appears in F02, F06, F10, F14 and F52. The six-face preimage fan appears six times (F07–F12).
   - Each repeat adds 700–2,000 px. Keep the lab, delete the static twin, and refer back.
2. **[E] Raw notation in drawings and learner text.**
   - F17 labels "(2/3)^0", "(2/3)^1" and "(2/3)^2". F48/F49/F56 labels "p1Y1=0" and "p2Y2=0.333" (subscripts flattened).
   - Prose and solutions: "P_X(B)", "∫_S H dP_X", "D_n=A_n∖A_{n−1}", "1_A", "g_n=inf_{k≥n}f_k", "n^{a−b}", "δ_{−1}", "E_Q [Y]".
   - These are the raw `_`, `^` and `{…}` forms. Use sub- and superscripts.
3. **[C] Labs with too many controls.**
   - F06 has an information select, six face toggles, Empty event, Every outcome and Reset (10 controls).
   - F50 has two selects, a free-text loss field with Apply, and Reset.
   - The skill asks for one to three controls. In F06, the six face toggles could be the drawn faces themselves (click a face).
4. **[C] F61's amber "exact target expectation 1/2" line is invisible.** It sits at 0.5 on a 0–25 axis, flush with the baseline. Use a log axis or a second small panel.

## Verified clean
- The basic objects are drawn before the theory, and each is a real drawing:
  - outcomes and events as face glyphs inside report-cell outlines (F01–F06);
  - a random variable as arrows from faces to values, with fibres (F07–F12);
  - mixed atom-plus-density with its CDF jump (F20/F21);
  - the Cantor cover and its staircase CDF (F22/F23);
  - simple functions as height×width bands (F25/F26), the x² lower staircase (F27/F30) and the layer-cake sections (F29);
  - MCT, Fatou and DCT sequences with a fixed observation (F31–F35);
  - the 4×4 joint-mass grid with coordinate scaling (F37–F40) and the triangle support (F41);
  - the signed infinite array (F44);
  - information cells with Y, Z and residuals (F50);
  - the L² projection right angle (F53);
  - P→Q reweighting rows (F57–F59).
- Numbers recomputed by hand or `python -B`:
  - lower integral .231717 and n=1 integral .146447;
  - cell masses (2c+1)(2r+1)/256 with the a=2, b=3 transform giving area .375 and density .15625 (mass preserved);
  - 4×5 window sums;
  - loss decomposition 47/3=5/3+14;
  - mixed law F(.5)=5/8;
  - Cantor level-3 length 8/27.
- Phone layout is good: only two tables scroll at 390 px. Colour follows the vocabulary: amber is the selection or atom, cyan the comparison or continuous part, pink the negative part or residual.
- The opening sensor question returns in §§9–10. The route note gives a first pass. All practice tasks have hints and worked solutions, and most change both context and numbers (five-outcome space, sensor atom at −1, n^a spikes).

## Corrections (author, 2026-10-20)

Checks live in the local topic folder `docs/teaching/math-foundations-reading-flow/measure-theory-probability-spaces/skill-conformance-fix/`: `check_practice.py` (recomputes every changed answer, scans answer/setup phrases against the body, drawings, programme outputs and the rendered page, and records lab reach), `capture.mjs` (Edge at 1280, 390 and 768 px with 200% root text; 25 changed figures captured to `shots/`, rendered text, `<del>`/`<sub>`/`<sup>` counts, raw-notation scan outside code, SVG text/mark containment and label overlap, and full-range sweeps of every lab control), `overflow.mjs` (page-overflow locator) and `manuscript_io.py` (manuscript extract/insert and notation conversion). Final run: no console errors, no `<del>`, no page overflow, no raw `_`/`^`/TeX outside code, no containment/overlap findings in figures or sweeps, practice check clean. `scripts/verify-measure-theory.mjs` passes with `LESSON_PYTHON=python` (models unchanged).

**Material 1 — answer leaks.**
- Tower task (10): new four-sector spinner, weights (1/8,3/8,1/4,1/4), payouts (2,6,0,4), colour vs size observers; answers 3, 19/5 vs 2/3, 26/5, both means 7/2. Not reachable from F52, the conditional lab or any programme output (all six-face die).
- Missing-six task (12): new four-product-type factory, p=(1/2,0,1/4,1/4), Y=(3,9,1,7); line information gives unique (3,4) with a zero row, exact information gives (3,0,1,7) with a zero column; cost change 9→90 changes neither. F63 caption no longer says "may be replaced by 7".
- Coordinate task (5): shear u=x+y, v=y on density x+y (determinant 1, parallelogram support, mass 1/4 both ways). The coordinate lab only scales 4xy along the axes.
- Further leaks found in the same scan and fixed: task 2 (rational-singletons answer stated after F16) → bus arrivals at times 10/k with a δ₅ mixture; task 8 (1/(xy) Tonelli and x^(−1/2) answered in F42/F34) → x^(−1/3), x^(−3/2), 1/(x+y)², and the classic (x²−y²)/(x²+y²)² ±π/4 example; task 9 (solution copied the F62 prose) → card-fraud scoring with account-level dependence.
- The conditional lab's free-text loss field was removed (minor 3), so no six-loss variant is reachable.

**Material 2 — defensive captions.** F17, F40 ("fixture"), F55, F61 and F63 now say what to notice; F28/F30 "fixture" removed; repeated per-figure disclaimers trimmed in the F14, F46, F55 and F56 prose and the prefix-programme note. The F62 static timeline was removed with its caption.

**Diagram gaps.** F42: 4xy heat grid drawn twice with dashed cyan y-first and x-first strips plus a 1/(xy) panel saturating at the corner, "+∞" in both orders; panels stack at narrow widths. F15: depth-4 prefix tree with column masses 1…1/16, the path H,T,H,H in amber and grey sibling cylinders. F10: one drawing with the pair cells in pale outlines and the preimage {1,2,3} as an amber outline cutting cell {3,4}.

**Minor 1 — repetition.** Removed static twins F20 (lab F21 now carries the lead), F58 (lab F59), F62; F23 shows only the CDF, F24 only the comparison table; F41 drops the repeated grid; F49/F56 drop the repeated weighted-cell fans; F11 drops the repeated preimage fan; F33 is now a distinct overlay of n=2,4,8 with the fixed observation; the F12 lab starts at t=0 instead of the F08 state.

**Minor 2 — notation.** The manuscript uses explicit ⌄{…}/⌃{…} markers rendered as `<sub>`/`<sup>` by a local remark plugin (155 sub, 18 sup); F17 superscripts, F48 subscripts, RN/conditional table subscripts fixed; "E [" spacing and missing spaces (F61, F16, Tonelli) fixed; MT14 drawing renamed shells D to match the prose.

**Minor 3 — controls.** F06: faces in the drawing are the toggle buttons (aria-pressed); controls are the information menu and Reset. F50: information and law menus, the conditional null-cell slider and Reset.

**Minor 4 — F61.** Split into two panels on a shared ε axis: expectation on 0–1, second moment on 0–25.

**Extra — strikethrough.** `remark-gfm` runs with `{ singleTilde: false }`; zero `<del>`/`<s>` at all three views.

Open: none known. Shared CSS/components untouched.

## Closure

Reviewer: independent, 2026-10-20.

**Verdict: accepted.** Both material findings are closed, including the extra leaks the author found. All three diagram gaps and all four minors are closed. One wording slip remains, listed under "Open".

**Evidence.**
- Fresh production build at http://localhost:4795.
- All 61 figures re-captured at 1280 px, at 390 px, and at 768 px with 200% text (`conformance/batch06/closure/measure-theory-probability-spaces/`).
- Every lab slider driven to both ends at all three layouts (`closure/ext2.cjs`, `closure/m2/`).
- Results: 0 console errors, 0 page overflow, 0 `<del>` (single-tilde strikethrough disabled), no text outside a drawing, no NaN.

**M1 (answer leaks): closed.** Every new solution was recomputed by hand.
- **Tower (spinner).**
  - E[Y|𝒢]=(5,5,2,2). Averaged over the size cells it gives 3 and 19/5. The direct size predictions are 2/3 and 26/5. Both have mean 7/2.
- **Missing type (factory).**
  - The line fit gives (3,4) with risk 9/2. The exact-type fit gives (3,0,1,7) with risk 0. Changing the cost 9→90 changes neither.
- **Shear.**
  - u=x+y, v=y has determinant 1, and the transformed density is q=u on the parallelogram. The event has mass 1/16+3/16=1/4 in both coordinate systems.
- **The author's extra leaks.**
  - Bus times S={10/k}: probability 0 under the uniform law and 1/2 under the δ₅ mixture.
  - Tonelli: ∫(x+y)⁻²dy=1/x−1/(1+x), so the total is +∞. ∫x^−1/3=3/2. The signed example gives ±π/4.
  - The card-fraud modelling task.
- **Leak scan.** None of these phrases or answers appears in the body. The removed sentence "may be replaced by 7" is gone. The old losses (0,2,4,4,8,12) now appear only in the body's own §10 example and no longer match a practice task.
- **Lab reach.** No lab can reach these setups: the coordinate lab only scales 4xy, the conditional lab has no free loss field, and every die lab uses six faces.

**M2 (defensive captions): closed.** "Fixture" and the per-figure disclaimers are gone. F61 now reads "Notice that the amber expectation is flat at 1/2…".

**Diagram gaps: closed.**
- **Prefix tree (F15).** Depth 4, with column masses 1…1/16 and the amber path H,T,H,H. The headers wrap into two staggered rows at 768 px with 200% text but remain readable.
- **Tonelli (F41).** The 4xy grid is drawn twice, with a y-first and an x-first strip whose integrals are 2x and 2y. A third panel shows 1/(xy) with "+∞" in both orders. The panels stack on narrow screens.
- **Preimage (F10).** The amber Z⁻¹({0}) outline cuts the pale {3,4} cell.

**Minors: closed.** Repetition is removed. Sub- and superscripts render. F06 now has the faces as toggles plus an information menu and Reset. F61 is split into two panels.

**Open (minor).** The F41 lead says "Amber shading is the density, darker where it is larger". The rendered grid is brighter, more saturated amber where 4xy is larger (top right) and near the axes for 1/(xy). Change "darker" to "brighter".

**Follow-up (2026-10-20, after review).** The Tonelli-orders lead in `MeasureProductDrawings.jsx` (the F42 drawing; the reviewer cited it as F41) said the shading was "darker" where the density is larger. On the charcoal page a larger density is drawn as brighter, more opaque amber, so the lead now says "brighter, more saturated amber where it is larger". No other sentence describes the shading direction, and the panel captions do not mention shading. Source edit only, with a parse check and no rebuild. The `ledger-row-proposal.json` hashes are refreshed.
