# Recommender Systems: Collaborative Filtering & Matrix Factorization — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. The topic's files are unmodified in the working tree:
- `src/learn/data/topics/recommender-systems-collaborative-filtering-matrix-factorization.jsx`;
- the `RecommenderFlow*.jsx` components and the `recommender-flow-*.css` files.

Rendered on the shared production build at http://localhost:4796. The Edge persistent profile was set to a real 32 px default font, and the computed `html` font size was confirmed at 32px. Layouts: 1280×900, 390×844 and 768×1024.

Reviewer: independent.
Verdict: material improvements

## Summary

The written teaching is specialist-grade and correct where checked:
- request-time evidence;
- the observation mask, with the zero-versus-missing distinction;
- baselines and shrinkage;
- raw, adjusted and pair-Pearson neighborhoods, with signed residual aggregation;
- biased MF scoring;
- non-unique completions, rotation and rescaling;
- the old-buffer SGD step;
- penalty incidence and the PMF MAP derivation;
- ALS blocks with positive-definiteness;
- the HKV implicit Gram trick and its signed decomposition;
- package signed CSR;
- SVD++ history;
- EASE with its zero diagonal;
- BPR populations and sampler differences;
- list metrics with candidate ceilings;
- library identity maps;
- cold-item projection;
- two-tower and LightGCN forwards;
- IPS versus entry-risk units;
- a locked Retail study.

Every number spot-checked recomputes.

The weaknesses are visual, practice and presentation:
- Of 56 figure units, only 22 contain SVG drawings. Most "figures" are stacks of HTML tables joined by operand chips ("Σ products 0 → + → Σ|weights| 0 → baseline 3.25 → score 3.25"). Matrices drawn as tables are legitimate, but the canonical picture of factorization is never drawn as shaped blocks.
- All 19 SVG plots and diagrams scroll sideways at every width.
- Raw TeX appears in the prose.
- Revision and provenance language ("retained", "original", "new") runs through the learner text.
- At least eight practice tasks repeat a body example verbatim or are reachable in a lab.

## Material findings

1. **[E/C] Every SVG drawing scrolls sideways at every width.**
   - Location:
     - `recommender-flow-drawing.css:1` (`.rec-flow-drawing{min-width:48rem}`, which is 1536 px at a 32 px root);
     - `recommender-flow-evidence.css:6` (timeline `min-width:48rem`);
     - `recommender-flow-policy.css:1` (`.rec-policy-tree{width:62.5rem;max-width:none}`);
     - `recommender-flow-serving.css:5` (`.rec-serving-graph{width:50rem}`);
     - `recommender-flow-study.css:1` (`.rec-study-timeline{width:68.75rem}`);
     - all inside `.rec-flow-pan{overflow:auto}`.
   - The CSS min-widths are in rem, so they grow with the reader's font: at 32 px, every plot is wider than any column.
   - `scan.cjs` found the same 19 SVG drawings scrolling at 1280 (1536–2200 px in 760), 768 and 390 (1536–2200 in 350). They are:
     - the event axis;
     - the signed neighbor weights;
     - the rotation and transformed-coordinate planes;
     - the residual-plus-penalty objective;
     - the 20−16p+6p² bowl;
     - the cell counts;
     - the implicit contour slice;
     - the I2 contributions;
     - the full-objective epochs;
     - the BPR gap anchors and population objective;
     - the dot/cosine vectors;
     - the LightGCN graph;
     - the policy tree;
     - the 31-tick study timeline;
     - the RMSE and NDCG plots.
   - At 1280, the rotation figure shows only the left half of its plane: the vectors and their rotated copies are off the column (`w1280-rotation-plane-half-off-column.png`).
   - In addition, 118 HTML table and operand-chain panels pan horizontally at 1280.
   - `minfont3` reports a minimum label of 32 px at 390: nothing shrinks, so everything pans.

   Fix:
   - Size the plots in user units with `width:100%` and no rem min-width, and keep labels to a few short words so they stay at least 12 px at 390.
   - Recompose the policy tree, graph and timelines vertically at narrow widths.
   - For the operand-chain panels, wrap the chips instead of extending a single row.
2. **[C] The basic object of matrix factorization is never drawn.**
   - The factor figure ("Genuine factor arrays, transpose, all-pairs product") is four HTML tables (P 5×2, Q 7×2, Qᵀ, PQᵀ) with operand chips, cut off at the right at 1280 (`w1280-factor-product-as-tables.png`).
   - The field's canonical picture never appears: a sparse U×I rating grid approximated by a tall thin P (U×d) times a wide flat Qᵀ (d×I), with the sizes drawn to scale and one selected row and column meeting at a cell.
   - The neighborhood mechanism (co-rater intersection → similarity → signed residual aggregation) is likewise shown as tables and chips rather than as users and items with drawn links.

   See the diagram gaps below. This is failure mode 15: formatted text in place of the object.
3. **[E] Raw TeX in the rendered prose.**
   - "rᵢ−Σ_{l≠k}p_l qᵢl" (ALS coordinate solve);
   - "Σ_{i:nᵢ>0} cᵢ(qᵢᵀv)" (implicit decomposition);
   - "2^{gᵢ}−1" (DCG gain);
   - "X_j", "B_j", "e_jᵀB_j", "γ_j", "P_jj" (EASE derivation);
   - "p_k", "P_j".

   Fix: use `InlineMath`, which is already imported in the topic.
4. **[B] Revision and provenance language throughout the learner text.**
   - The file index labels each file "retained complete program" (14×) or "new complete program" (10×).
   - Each output is introduced with "Recorded output for this exact original program and its original execution context" (15×) and "This file contains the original example's stored output".
   - Other examples: "the declared new-program environment", "The fourteen original downloads retain their physical Windows CRLF line endings", "The older program's recorded outputs remain observations of that older fit, not numbers recomputed from the new history model", "its original costs field described only the edge kernel".

   This is authoring history, not subject matter (failure mode 12). Fix: label outputs by environment and fixture, drop retained/new/original, and move the CRLF note to the file index's technical footnote.
5. **[D] Practice tasks repeat body examples or are reachable in labs.**
   - **B** (baseline 3; neighbors rated 1 and 5 with weights −.5/.25 → 5): this is section 3's worked example word for word.
   - **D** (simultaneous SGD step): the body's factor-structure output paragraph already states "its declared step reduces this local loss from .8873 to about .504838", which is the solution's final numbers.
   - **F** (implicit block with counts (0,3,1), α=1, λ=2): reachable in the implicit lab (count editor, α 0–40, λ .1–10), which prints A, b and p.
   - **H** (list metrics): the same NDCG .386853 and the "recall ceiling 1/2 when a relevant item is not retrieved" argument are worked in section 9.
   - **L** (matrix [[5,1,—],[4,2,3],[1,5,5]] user-centered → 2.350889, positive-only 3): this is section 3's separate worked matrix, verbatim.
   - **M** (A=diag(2,1), p=q=(1,0) → 17/4): this is section 4's deeper example, verbatim.
   - **N** (SVD++ p=0, y0/y1, q=(1,0), μ=3, target 5, η=.1): this is section 7's worked update, verbatim.
   - **O** (EASE X=[[1,1,0],[0,1,1],[1,0,0]], λ=1, column I2 → −1/8, 3/8, score 1/4): this is section 7's worked derivation, verbatim.
   - **P** (losses [[1,4],[2,3]], propensities [[1,.5],[.25,1]] → 37/16 and 5/2): this is section 12's deeper example, verbatim.

   Fix: give each task changed inputs (different matrices, weights or propensities), and keep the body example as the model the learner transfers from. A, C, E, G, I, J, K, Q, R and the two coding transfers already change their inputs.

## Diagram and illustration gaps

1. **Matrix factorization as shaped blocks.** Currently four HTML tables.
   - Proposed drawing: the 5×7 rating grid with observed cells filled and missing cells dashed, then "≈", then a 5×2 P slab (user rows U0–U4, labelled with user hues) times a 2×7 Qᵀ slab (item columns I0–I6), with the widths drawn to scale.
   - Highlight row U0 of P and column I2 of Qᵀ meeting at cell U0/I2, with the dot product written beside it.
   - Below, add the bias broadcast as a column strip (bᵤ) and a row strip (bᵢ) added to the grid.
   - Place it at the start of section 4, before the tables, which become the exact inspection companion.
2. **Neighborhood evidence as a graph.** Currently tables and chips.
   - Proposed drawing: a bipartite sketch with users on the left and items on the right, with rating edges.
   - Highlight the co-rater set S₀₂ as the users linked to both I0 and I2, show the similarity as a labelled arc between the two items, and draw target U0's rated neighbor items feeding signed residual arrows into the I2 prediction.
   - Place it at the start of section 3.
3. **Latent space with users and items as points** (an optional, supporting picture). The rotation plane exists but is cut off.
   - Proposed drawing: once it fits the column, add all five users and seven items as two marker shapes in the same 2-D factor plane, with one user–item dot product shown as a projection.
   - This is the second canonical MF picture.

## Minor findings

1. **[E] Mid-word breaking is enabled.** `recommender-flow-study.css:27` sets `.recommender-flow-lesson p{overflow-wrap:anywhere}`, and lists and file indexes also use `anywhere`. Use `break-word`.
2. **[E] Labels collide with axes and strokes.**
   - On the event-tick axis, the tick labels 0/7.75/15.5/23.25/31 overlap the axis caption "Invented event tick; rows: original train / choice / assessment", which also extends outside its SVG. The ticks at 7.75 and 23.25 are fractional for an integer tick axis.
   - In the objective plots, "1.7578" and "180" sit on "Objective".
   - In the bowl, "Minimum (1.333, 9.333)" overlaps "Selected (0, 20)".
   - In the BPR population plot, "19.319453" sits on "Global objective" and "4.83/9.66" are outside the SVG.
   - In the dot/cosine plot, "B=(1.5,0)" is crossed by its vector.
   - In the RMSE/NDCG plots, the value labels are crossed by gridlines.
3. **[E] Vertical scroll boxes inside figures.** `recommender-flow-policy.css:10`, `recommender-flow-study.css:8` and `recommender-flow-serving.css:1` cap several pans at `max-height:24–26rem` with `overflow:auto`. This nests a second scroll direction inside the reading flow.
4. **Shared item (noted, not counted).** At 390, seven `neural-table-scroll` tables scroll. This is the shared NeuralTable.

## Verified clean

- **Exact recomputation with Python -B:**
  - the signed user prediction 3−4/(√10+3)=2.350889;
  - the implicit block A=[[9,3],[3,5]], b=[8,3] → p=(31/36,1/12), and the omitted-baseline counterexample (23/27,1/9);
  - the I2 decomposition 5/18+2/3=17/18;
  - the SGD derivatives (−.89,−.578), (−.694,.402) and biases (−1.85,−1.87);
  - the updated vectors (.4445,−.1711), (.5347,.2799);
  - the losses 1.7578 → 1.350450, with η=.5 → .330686 and η=1 → 5.698610.
- **Correctness of the conditions:**
  - mask versus value zero;
  - shrinkage with n=s=0 undefined;
  - adjusted cosine versus pair Pearson, with Surprise's KNNWithMeans semantics stated;
  - rank-at-most-d of the factor part only;
  - rotation versus invertible rescaling and the penalty;
  - per-record versus once-entity penalty incidence;
  - the PMF λ=σ²/τ²;
  - positive-definiteness of the ALS block;
  - implicit's signed CSR and its alpha semantics;
  - the BPR sampler's support;
  - the AP denominator min(K,R) and the candidate ceiling;
  - IPS identification and the entry-risk data unit;
  - stored P versus recalculated P.
- **Reading flow:** each section opens with a question, and the bridges are explicit. No console errors. No page-level overflow at any width.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic and its components reported nothing.
- **Code:** scratch and library routes are paired (Surprise SVD/SVD++/KNN, implicit ALS/BPR, NumPy solves), with recorded outputs and a locked real-data study.

## Corrections

Author fix, 2026-11-28. Scope: the topic entry, its `RecommenderFlow*.jsx` components and `recommender-flow-*.css` files. No programme or output file changed. Evidence: `practice_check.py` and `practice_check.json` in this folder (recomputed practice answers and leak scan) and the rendered results listed at the end.

### Material findings

1. **SVG drawings scrolled at every width — fixed.**
   - `RecBars`, `RecPlane` and `RecCurve` (RecommenderFlowDrawing.jsx) were rewritten on a 360-unit viewBox with 14-unit labels, `width:100%`, `max-width:30em`, no rem min-width and no panning wrapper. Titles, axis names, coordinates and legends moved into HTML beside the drawing (title line, note line and a colour key), so they wrap.
   - The event axis (D04), policy tree (D48), LightGCN graph (D47) and 31-tick study timeline (D51) were redrawn for the narrow column. The tree is vertical, with short notes under each leaf. The timeline drops the rotated IDs (the table lists them) and boxes the three roles. The axis uses integer ticks 0/10/20/30.
   - Tables: `RecMatrix` measures its natural width after layout and on every column resize. When the table is wider than the column, it restacks as one block per row, each value preceded by its column name; explicit ARIA table roles keep the semantics. Operand chains already wrapped; their `overflow-wrap:anywhere` became `break-word`.
   - Rendered result (Edge, real 32 px default font, root 32px): no panning region inside the topic's own figures at 1280, 768 or 390 px, and no page overflow. The smallest SVG label is 12.64 px at 390 (the factor-block cell numbers); every other drawing label is at least 13.6 px. The only remaining sideways scrollers are shared `NeuralTable` tables, a known shared follow-up.
2. **Core object never drawn — fixed.**
   - New `FactorBlocksFigure` (D13a) at the start of §4, before the tables. It draws R (5×7, observed cells filled, missing cells dashed), "R ≈ μ + bᵤ + bᵢ + P × Qᵀ", Qᵀ (d×7) above the product, P (5×d) beside it, P×Qᵀ, a bᵤ column strip and a bᵢ row strip, all at one cell size, so the factor slabs are visibly thin.
   - The selected user row of P, the item column of Qᵀ and their meeting cell in R and P×Qᵀ are outlined in amber. The live sentence gives the dot product: .4×.5 + (−.2)×.3 = .14, so the score at U0/I2 is 3.14.
   - Dimension and the selected user/item follow the existing factor state. Numbers are drawn while cells are at least 30 units wide (d ≤ 2); above that, only the shape is drawn. A walkthrough paragraph follows, and the tables are now the exact companion.
   - New `NeighborGraphFigure` (D07a) at the start of §3. It draws the bipartite user–item rating graph, with the missing target U0–I2 as a dashed amber edge. The shared raters of I2 and a selectable neighbor (default I3: U1, U4) are ringed, their edges are drawn in item hue, and the similarity is a labelled arc (−0.205).
   - A second panel draws U0's accepted neighbors I0, I1 and I3 sending residuals +1.75, −0.25 and −2.25 along arrows weighted 1, −1 and −0.205 into I2, giving 4.366. Arrows are blue when positive and rose when negative, with width ∝ |w|. The rule (adjusted cosine, ≥1 shared rater, no shrinkage, signs kept, k=3) is stated under the drawing. The values come from the lesson's own `neighborhoodFlow` and match the prose.
3. **Raw TeX — fixed.**
   - These now render with real `<sub>`/`<sup>`, or `<code>` for identifiers: Σ_{l≠k}p_l qᵢl, p_k, Σ_{i:nᵢ>0}, 2^{gᵢ}−1, ‖P‖²_F, Σ_events, x_new/q_new, p_query/P_query, test_start, and every EASE symbol (X_j, B_j, e_j, γ_j, P_j, P_jj, B_ij).
   - The same conversion was applied to the strings in the EASE, implicit, factor, study and ranking labs (for example "Gain 2^grade−1").
   - Rendered scan: no `_`, `^` or `\` is left in learner text. The remaining braces are set notation such as {I0,I1}. `positive_occurrences` is a JSON key named in the BPR lab's input description.
4. **Revision and provenance language — fixed.**
   - The file index gives each file a computational role.
   - Removed "This file contains the original example's stored output" and "…recorded process output…" (24 times).
   - Changed "Recorded output for this exact original program and its original execution context" to "Recorded output of this program" (14 times).
   - Removed retained/new/original/older from program references in §§1–13 and from lab captions and labels (D07, D17, D41, D44, D49, D51, D53).
   - The environment paragraph now states which programs declare which environment. The CRLF note is a technical footnote after the file table.
   - "Original" remains only for data provenance: the original workbook, stock-code order and customer-ID map.
5. **Practice leaks — fixed.** Every task below has new inputs and recomputed answers (all in `practice_check.json`):
   - B: baseline 4, ratings 2 and 5, weights .5/−.3 → correction −1.625, prediction 2.375.
   - D: p=(.3,−.1), q=(.2,.4), bᵤ=−.1, bᵢ=.2, μ=3.5, r=4, η=.2, and λ=.1 on the factors only. The biases are unpenalized, so the update lab, which always penalizes biases, does not reproduce the task. Result: e=.38, p′=(.3092,−.0676), q′=(.2188,.3844), bᵤ′=−.024, bᵢ′=.276; the loss falls from .0872 to .036077 (central-difference checked).
   - F: q=(2,0),(1,1),(0,1), counts (1,0,2), α=1, λ=1 → A=[[10,1],[1,5]], b=(4,3), p=(17/49,26/49), objective 99/49. The implicit cost lab's free Q editor was removed; the lab needs only the item/width resize to show work counts. The implicit labs can now reach only the default rows or zero-padded rows, never this Q.
   - H: list [I3,I5,I1,I0,I2], relevant {I1,I2,I4}, K=4 → P 1/4, R 1/3, RR 1/3, AP 1/9, NDCG .234639. With I1 first: RR 1, AP 1/3, NDCG .469279. Without I2 and I4 among the candidates, the recall ceiling is 1/3.
   - L: [[4,2,—],[5,1,4],[2,5,3]] → similarities 6/√37 and −9/√82, signed prediction 3.499370, positive-only 3.666667.
   - M: shear A=[[1,1],[0,1]], p=(1,2), q=(1,1) → p′=(3,2), q′=(1,0), dot 3 before and after, norm sum 7 → 14.
   - N: three-item history, p=(.5,0), q=(0,1), rating 4 → score 4.154701, e=−.154701; the updated values are given in the solution.
   - O: X=[[1,0,1],[1,1,0],[0,1,1],[1,1,1]], λ=2, column I1 → weights 2/7 and 2/7, score 4/7, P diagonal 7/27.
   - P: losses [3,1;2,4], propensities [1,.25;.5,1] → naive expectation 37/12, IPS 5/2.
   - Also fixed a broken conversion in A's solution, where "20." had become an `<ol start={20}>` list, and the "retained" wording in K.
   - Leak scan result: no distinctive answer or setup string of the changed tasks appears in the body, in any `RecommenderFlow*.jsx` file or in any programme output, with one coincidence. A per-customer NDCG of 0.23463936 appears inside the downloadable `recommender-retail-study.stdout.txt`. It is a different, customer-level object and is not shown on the page.
   - Limit, recorded honestly: several labs keep general editors (rating matrix, EASE X, ranking order and grades, policy probabilities). A learner who types a whole changed task into them can compute it, but no task is present in any default or preset state.

### Diagram gaps

1. Factorization as shaped blocks — added (D13a, above).
2. Neighborhood evidence as a graph — added (D07a, above).
3. Latent plane with all users and items (optional) — not added.
   - The rotation plane now fits the column: vectors are scaled to their own extent, coincident vectors share one label, and label positions avoid other shafts.
   - The declared factor rows put U3 and I3 at the same point (−.1,.4) and U1 within 0.1 of I6, so twelve labelled points cannot be separated legibly at 390 px.
   - The block figure already shows every user and item row.

### Minor findings

1. `overflow-wrap:anywhere` → `break-word` throughout the topic CSS. The remaining line breaks inside figures fall at hyphens or dashes, or inside long numeric tokens that cannot fit on one line.
2. Label collisions — fixed by the redesigns:
   - Curve values and the minimum/selected states moved to an HTML key, so "1.7578" and "180" no longer sit on "Objective", and "Minimum" no longer overlaps "Selected".
   - Duplicate x ticks were removed, bar values print on their own line, plane vector labels avoid other shafts, and the event axis uses integer ticks.
   - The text-against-stroke, text-against-text and outside-viewBox checks report nothing at the default state at all three widths. They also report nothing across every range control at both ends and the first eight options of every select, in all figures. The sweep found D17 at a=±4; it was fixed and re-checked.
3. Vertical scroll boxes — removed from the policy, study, serving, implicit and ranking CSS. No vertical scroller remains in the topic's figures.
4. Shared NeuralTable scrolling — not touched (shared component; known follow-up).

### Not changed / notes

- The shared lab-wrapper restyle does not apply: this topic uses its own `RecFigure`, which has no visible title, banner or frame.
- In the table-heavy labs, controls still render after all of a figure's tables rather than directly under the drawing. Reordering every lab was outside the findings.
- Rendered evidence in this folder: `fix-render-results.json` (three widths, default state plus the full control sweep, and the re-check after the plane-label fix) and three screenshots: `fix-w390-neighbor-graph.png`, `fix-w390-factor-blocks.png` and `fix-w1280-rotation-plane.png`.

## Closure

Independent closure review, 2026-11-28. Not the author.

**Build checked.** Production build dist-review6 on http://localhost:4797, built 09:16–09:18. The last source edits were at 09:11 (`RecommenderFlowDrawing.jsx`) and 08:30 (topic entry), so the build is current.

**Method.** Edge persistent profile with a real 32 px default font (computed `html` 32px), at 1280×900, 390×844 and 768×1024. Scratch scripts are in `scratchpad/closure/cl4/`; outputs are in `scratchpad/closure/recc/`.

**Verdict: not closed.** One material defect remains. It is a side effect of removing the vertical scroll boxes (old minor finding 3), and it also answers the coordinator's control-placement question.

### Closed

- **Drawings no longer scroll.**
  - `scan.cjs` finds no topic-owned scroller at any width. The only remaining scrollers are the shared `.neural-equation` (KaTeX) and `.neural-table-scroll`.
  - There is no page overflow at 390, 768 or 1280.
  - `minfont3` at 390 reports a minimum label of 12.6 px (factor-block cell numbers); every other figure is at least 13.6 px.
  - I read the 390 contact sheets and opened the policy tree (now vertical), the 31-tick timeline, the neighbor graph and the factor blocks. Labels fit and no stroke crosses them. The capture's "path-box-near-text" hits on the policy tree are edge labels sitting beside their edges, not crossings.
- **New D13a factor blocks.**
  - The drawing shows R 5×7 with dashed missing cells, Qᵀ d×7 above, P 5×d beside it, P×Qᵀ, and the bᵤ and bᵢ strips. All blocks use one cell size, and U0, I2 and their meeting cell are outlined in amber.
  - I recomputed 3 + .1 − .1 + .4×.5 + (−.2)×.3 = **3.14** with Python -B, and it matches the live sentence.
- **New D07a neighbour graph.**
  - The bipartite graph shows the dashed U0–I2 target and ringed shared raters U1 and U4 for I2/I3, with an arc labelled −0.205.
  - The second panel draws residuals +1.75, −0.25 and −2.25 with weights 1, −1 and −0.205.
  - Recomputed: the adjusted cosine I2/I3 is (−1.8×1.2 + .75×1.75)/(‖·‖‖·‖) = −0.204823, and 3.25 + (1.75 + .25 + .460851)/2.204823 = **4.366122**. Both match.
- **Raw TeX.** The rendered text has no `_{` or `^{`. The remaining underscores are JSON keys in recorded programme output.
- **Process language.** The rendered text contains none of "retained complete", "new complete program", "original execution", "original example" or "older program".
- **Practice tasks.** I recomputed all changed answers with Python -B:
  - B: 2.375;
  - D: e=.38, p′=(.3092,−.0676), q′=(.2188,.3844), loss .0872→.036077;
  - F: A=[[10,1],[1,5]], b=(4,3), p=(17,26)/49, objective 99/49;
  - H: P 1/4, R 1/3, RR 1/3, AP 1/9, NDCG .234639; with I1 first, RR 1, AP 1/3, NDCG .469279;
  - L: 6/√37, −9/√82, 3.499370, 3.666667;
  - M: dot 3→3, norms 7→14;
  - O: (2/7, 0, 2/7), P₁₁ = 7/27;
  - P: 37/12 and 5/2.

  `practice_check.py` runs.
- **Lab editors (coordinator question).** A grep of all `RecommenderFlow*.jsx` files finds none of the new task matrices, weights or propensities in any default state, select option or reset value. General editors can be typed into, but no default or preset reproduces a task. I accept this as recorded.
  - H's answer tuple (recall 1/3, RR 1/3, AP 1/9, NDCG .234639) also appears as one customer's row in `recommender-flow-study-state.json`. It is a K=10 customer record with precision 0.1, a different object, and the study lab summarises by cohort rather than printing per-customer rows. I do not count it.
- **Latent plane (coordinator question).** The reason partly holds: U3 and I3 coincide at (−.1,.4) in the declared Q and P. A shared "U3 = I3" label, like the rotation plane's coincident labels, would solve that. The item was proposed as optional, the block figure now shows every user and item row, and the rotation plane fits the column. I accept it as not added, with that note.
- **JSX:** `find-jsx-comma-text.mjs` on the topic and all `RecommenderFlow*.jsx` files reports nothing. No console errors.

### Remaining — material

1. **[C/E] Lab controls sit many screens below the drawing they change, and complete record tables now run for hundreds of screens in the reading flow.** Measured with `ctrlgap.cjs`: the distance from each figure's first picture to its control row.
   - At 1280:
     - **D52** (Retail filters and monthly occurrences): 317,604 px, about 376 viewport heights. The complete month occurrence table is now unbounded.
     - **D54** (fixed final-Q Retail request): 92,726 px (110 screens), including all 100 Q rows and every request term.
     - **D36** (pair population): 27 screens.
     - **D51, D33, D32, D47, D24, D50, D41, D14, D53:** 7–12 screens each.
     - In total, 35 labs have controls more than two screens below their first picture. At 390 it is 39 labs, with D52 at about 890 screens.
   - The old `max-height` boxes are gone (they were minor finding 3). Instead of being summarised, the full record tables now expand into the page.

   Judgement on the coordinator's question: material. The vocabulary requires "one to three already-taught changing quantities, directly below its visual". Here the learner changes a control and cannot see its effect on the drawing. In D52 and D54 the page becomes an unreadable data dump.

   Fix:
   - Render each lab's `controls` directly after its drawing (or after the first, smallest picture), then the live result sentence, then the inspection tables.
   - For the Retail record tables (D52 month occurrences, D54 Q rows and request terms, D36 routes, D53 locks), show a bounded excerpt: the selected row, its neighbours, and counts or summary lines. Link the complete table to the file index, which already ships the full CSV and JSON outputs.
   - Re-measure: controls within one screen of the drawing at 1280 and 390.

   Evidence: `closure-control-gap-1280.txt` and `closure-control-gap-390.txt`.

### Remaining — minor

1. **Mid-word breaks at 390.**
   - The rendered break scan finds "co-rating/normalizatio|n" in the Further-learning list, and "selection/assess|ment" (h3) and "rerun/package/in|stalled-ALS" in prose. These are slash compounds wider than the column; add `<wbr>` after the slashes.
   - Breaks inside formulas fall at operator and bracket joints ("p′=|(.4445,…)"), which is acceptable.
   - The page h1 ("Recommen|der (Collaborati|ve … Factorizatio|n)") and one section heading ("Recommendatio|n") break mid-word at 390 with 32 px text. These are the shared lesson-title and section-heading styles; recorded here as shared.
2. **Display equations (shared).** At 390, 12 KaTeX displays scroll in their own box; 7 do at 1280. This is the shared MathBlock, and the page does not scroll.
3. **Shared NeuralTable.** Six to seven `neural-table-scroll` tables scroll at 390. Shared, not counted.

### Corrections (closure round 2)

Author fix, 2026-11-28, for the material closure finding: lab controls sat many screens below their drawings. The editors, the new figures and the latent-plane decision are unchanged.

1. **Controls now sit directly under the drawing.**
   - `RecFigure` (RecommenderFlowControls.jsx) now renders every lab in this order: its drawing, then its controls and Reset, then the live result sentence, then the exact inspection tables.
   - The drawing is the first part marked as a drawing: `RecBars`, `RecPlane`, `RecCurve`, the event axis, the LightGCN graph, or any `rec-flow-plot`. If a lab has no drawing, its first part is used.
   - The result sentence is now a `<p aria-live>` instead of a mid-figure `figcaption`.
   - Five table-only labs whose first part was a stack of tables now open with a compact summary table:
     - D11: the item and user routes side by side.
     - D12: the scratch rule against the Surprise convention.
     - D14: the selected cell's products.
     - D24: A, b and the solved p.
     - D28: array sizes and work terms.
2. **Long record tables show bounded excerpts.**
   - `RecMatrix` shows at most 8 rows, or 4 once it has restacked for a narrow column. It shows at most 10 columns, centred on the selected row and column.
   - A sentence under the table gives the full count, for example "Showing rows 1–4 of 200 and columns 1–10 of 100, around the selection". A button opens the complete table, and a second press returns to the excerpt.
   - The Retail labs also point to the full files in the file index: D52 to `retail-train.csv`, `retail-validation.csv` and `retail-test.csv`; D54 to `locked-prefix-state.npz` and `study-results.json`.
   - This bounds the D52 month matrix and occurrence list, the D54 Q rows, request terms and score table, the D36 routes, and the D53 lock tables.
3. **Re-measured with the closure script** (`ctrlgap.cjs`, same metric, Edge with a real 32 px default font, 844 px viewport). Measurements are in `fix2-control-gap-1280.txt` and `fix2-control-gap-390.txt`:

   | Width | Largest gap (lab) | Labs over one screen |
   | --- | --- | --- |
   | 1280 | 0.80 screens (D43) | 0 (was 35 over two) |
   | 390 | 0.99 screens (D43) | 0 |

   - Before: D52 was at 376 screens and D54 at 110 at 1280.
   - Regression scan on the same build at 390 and 1280:
     - no console errors;
     - no page overflow;
     - no topic-owned sideways or vertical scroller;
     - no drawing defects;
     - smallest drawing label still 12.64 px at 390;
     - no raw notation.
4. **Minor (mid-word breaks):** zero-width break opportunities were added after the slashes in "co-rating/normalization", "selection/assessment" and "code/data/package/installed-ALS". The h1 and section-heading breaks belong to the shared heading styles and are recorded as shared.
5. **Ledger proposal:** `ledger-row-proposal.json` was regenerated with fresh hashes. It keeps revision 5 and the same previous revisions.

### Closure recheck (2026-11-28)

Independent reviewer. Production build dist-review9 on http://localhost:4797. Edge used a real 32 px default font (computed `html` 32px) at 1280, 390 and 768. Outputs are in `scratchpad/closure/recc2/`. Retained evidence is in this folder:
- `recheck-control-gap-1280.txt`
- `recheck-control-gap-390.txt`
- `recheck-expand-collapse-1280.txt`

**Verdict: ACCEPT.** The material control-placement finding is closed, and nothing regressed. One minor item is noted.

**Control gap — closed.** I reran `ctrlgap.cjs` (same metric, 844 px viewport).
- At 1280 the largest gap is 0.80 screens (D43), then D27 at 0.49. At 390 the largest is 0.99 (D43), then D13a at 0.92.
- No lab, of 54, exceeds one screen at either width. This matches the fixer's figures.
- The five labs that open with a new summary table (D11, D12, D14, D24, D28) now put their controls 0.07–0.37 screens below it.

**Summary tables — checked.**
- I read D11, D24 and D28 at 390.
- D11 shows the item route (no neighbor, baseline 3.25) and the user route (U1, score 4.45).
- D24 shows the A rows (1.58, 0.07) and (0.07, 1.51) with b=(4.8, 2), giving p=(2.9854257, 1.1861061). I recomputed this solve with Python and it agrees to 7 decimals.
- D28 gives stored counts and leading work terms for each storage route.
- Each table stacks cleanly at 390.

**Bounded tables and the expand/collapse button — checked** (`expand.cjs`, every button, 1280).
- All 35 "Show the complete table (N rows)" buttons expand their table: cell counts grow, for example D52's 200-row table goes from 60 to 20,020 cells. The label changes to "Show the excerpt". A second press returns the table to its excerpt.
- After expanding, the page width stays 1280. No page errors.
- Each excerpt is preceded by a count sentence, for example "Showing rows 1–4 of 200 and columns 1–10 of 100, around the selection".

**File-index pointers — present.**
- D52: "The complete monthly occurrences are in retail-train.csv, retail-validation.csv and retail-test.csv in the file index."
- D54: names `locked-prefix-state.npz` and `study-results.json` in the file index.
- Both files are listed in the index.

**No regressions.**
- No topic-owned scroller and no page overflow at any width. `pagescroll.cjs` at 390 and 768, with disclosures open, finds nothing past the column.
- The only scrollers are the shared KaTeX displays (12 at 390) and the shared NeuralTable.
- `minfont3`: the smallest label at 390 is 12.6 px.
- The capture shows no console errors, no SVG text outside its drawing, and no text-over-text or stroke-through-label hits.
- `practice_check.py` runs. `find-jsx-comma-text.mjs` reports nothing.
- The earlier slash compounds no longer break mid-word, apart from those listed in the minor item.

**Remaining — minor.**
1. **Small teaching tables are excerpted at desktop width.** With 32 px text, many tables restack even at 1280, and the restacked limit is 4 rows. So 5- to 8-row teaching tables hide 1–4 rows behind the button even on desktop: 14 tables at 1280 show "Showing rows 1–4 of 5/6/7/8". Examples are the D14 factor arrays (I0–I6) and several 6-row operand tables. Suggest: bound only tables over 12 rows, and always show small teaching tables in full.
2. **Shared and remaining breaks.**
   - The 390 break scan still finds slash compounds in the Further-learning list ("Pearson/adjusted-cosine", "neighborhood/factor", "personalized/content").
   - The shared h1 and section headings break mid-word at 390 (shared styles).
   - Add break opportunities after those slashes. This is minor.

### Corrections (closure minors)

Author fix, 2026-11-28, for the recheck's minor item: at 32 px text, short teaching tables restacked even at 1280 and lost rows to the 4-row excerpt (D14's 7-row Q, for example).

- `RecMatrix` now bounds only tables longer than 12 rows, or wider than 12 columns. Shorter tables show whole in both the table and the stacked card layout. Long record tables keep the earlier bound: 8 rows (4 when stacked) and 10 columns, centred on the selection, with the full count stated and a button to open the complete table.
- Rendered check on the rebuilt page with a real 32 px default font, at 1280 and 390: 14 tables are bounded, and the shortest bounded table has 16 rows. All six D14 tables show in full: 2, 5, 7, 2, 5 and 5 rows.
- Re-measured with `ctrlgap.cjs` (in `fix3-control-gap-1280.txt` and `fix3-control-gap-390.txt`). The largest control gap is 0.80 screens at 1280 and 0.99 screens at 390, both for D43, so every lab's controls are still within one screen of its drawing. The numbers are unchanged from round 2, because the labs' lead parts were already short tables.
- `ledger-row-proposal.json` hashes were refreshed; the revision stays at 5.

### Closure recheck (minor) (2026-11-28)

Independent reviewer. Production build dist-review12 on http://localhost:4797, built 15:21 (the last source edit was at 15:00, in `RecommenderFlowControls.jsx`). Edge used a real 32 px default font (computed `html` 32px) at 1280 and 390. Evidence is in `recheck-minor-bounded-tables-1280.txt` and `recheck-minor-bounded-tables-390.txt`.

**Verdict: ACCEPT.** The minor item is closed.

- **Threshold.** `RecommenderFlowControls.jsx:186` sets `WHOLE = 12`: tables of up to 12 rows and 12 columns show whole, and longer ones keep the 8-row excerpt (4 when stacked) and the 10-column window.
- **Bounded tables.** At both 1280 and 390, exactly 14 tables are bounded, and the shortest has 16 rows (D50). The rest are 20-row (D03, D21, D32, D36, D49, D54), 31-row (D51), 44-row (D52), 100-row (D54, plus the file-index table) and 200 × 100 (D52, "Showing rows 1–4 of 200 and columns 1–10 of 100, around the selection"). Each keeps its count sentence and its "Show the complete table (N rows)" button. No table of 12 rows or fewer is bounded.
- **D14.** All six tables render whole at both widths, with 2, 5, 7, 2, 5 and 5 data rows. There is no count sentence and no expand button in D14.
- **Control gap.** I reran `ctrlgap.cjs`. At 1280 the worst lab is D43 at 0.80 screens, then D27 at 0.49. At 390 the worst is D43 at 0.99, then D13a at 0.92. None of the 54 labs exceeds one screen at either width.
- **Page width.** The page stays at viewport width at both widths.
