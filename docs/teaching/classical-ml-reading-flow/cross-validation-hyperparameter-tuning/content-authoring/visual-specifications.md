# Cross-validation & hyperparameter tuning: drawing specifications

These are the drawing contracts for implementation. The IDs D01–D41 name distinct learning jobs (D38 is retired); the investigations L01–L14 in `investigation-specifications.md` own the interactive operations. Place each drawing at its `<!-- Drawing Dnn -->` marker in `lesson.md`, after its question or lead sentence and before the walk-through of its labelled parts. IDs need not be in numeric order: D08 precedes D07 because aggregation motivates nonlinear counts before fitted preparation. A row of explanatory text boxes joined by arrows never replaces the arrays, rulers, masks, matrices or fitted-state cells specified here.

Programmes are named by file. Values quoted below are printed by those programmes or recomputed in `checks/`.

## Shared drawing grammar

**Colour and role.** Use charcoal and neutral surfaces with restrained semantic colour. Training rows (T) are blue with a T label; selection-held rows (V) are rose with a V label; protected assessment rows (A) are violet with an A label. A role belongs to one operation, never permanently to a row. Keep source IDs visible across views. An amber outline marks inspection or a chosen configuration without replacing the role colour. Candidate recipes carry k/scaler text and distinct point shapes or dash patterns where lines overlap. Missing or unobserved cells use hatching plus the word "absent"; they are never drawn as zero. Fill operations keep an original-mask column next to the filled values. Every learned state carries a "fit on IDs …" label. Every connector has an arrowhead and names the quantity it carries (rows, median and scale cells, predictions, score, k). Protected targets connect to scoring only. Colour never carries class, role, eligibility, failure or selection on its own.

**Geometry.** Use real geometry: row-indexed arrays for lineage, shared-axis points for distance, boundaries drawn around the permitted rows, cell tables for score operations, mass bars for probabilities, covariance matrices for dependence and paid-cell matrices for resource. Candidate cards are legitimate recipe records, not substitutes for the model picture. Units and axis transforms are written on the axes. Rounded values say "rounded" and offer the exact value on inspection; rounded ties never imply an ordering.

**Data labels.** Each quantitative drawing names its source in learner terms, once, near the drawing: "measured on Penguins" (values from `nested-experiment.json` or `cv_penguins.py`), "exact calculation" (fractions or analytic results), "assumed beliefs" (probability tables chosen by hand) or "constructed example" (small made-up data). Do not use words such as retained, historical, supplied or new.

**Labels and strokes.** Labels on a track or ruler sit above it (for marks) or below it (for values); arrows run in a clear channel between tracks and never cross a label. At 390 px, check that no label overlaps a stroke or another label.

**Folds** are labelled from 1 (outer fold 1, inner fold 2) in every learner-facing drawing, even where the data files index from 0.

**Phone layout (390 px) and enlarged text (768 px at 200%).** Nothing scrolls sideways. Stack stages vertically with downward arrowheads, keeping ID and column labels and a minimum readable type size rather than shrinking a whole SVG. A wide matrix uses one of three fitted forms, named in each contract: **stacked bands** (one band per row or entity, each band fitting the column width); **excerpt** (a few rows plus a count such as "+ 12 more" and a "Show all" button that expands the full set as a vertical list); or **summary** (counts or class-level cells with the exact values in the readout). Prose, maths and multi-line readouts reflow in HTML outside the SVG. Graph axes keep their ticks and units; distances use one shared scale. Keyboard focus gives the same inspection as pointing. Each drawing's text equivalent walks through its operation and result, not just its subject.

## D01

**§1 — what enters the prediction and what is unknown?** A horizontal row of labelled cells for source row 0: bill length 39.1 mm, bill depth 18.7 mm, flipper length 181 mm, body mass 3750 g, sex male, species Adelie. Source position 0 sits in a separate audit gutter. A bracket gathers the first five cells into the predictor; the species cell goes only to a score lane. Below it, a schematic future row has input cells and a hatched "unknown" target, with no invented prediction. Island and year sit outside the bracket, marked "not inputs". Units are written in the cells. **Phone:** stacked bands, one per cell, as "column — value — role (input / target / trace)"; the input bracket becomes a left rule spanning the five input bands. **Text equivalent:** that three-column list. Data: measured on Penguins.

## D02

**§1 — what is learned twice?** Draw six real Penguins rows as table rows, each with its five input cells and species cell, coloured by role: T = source IDs 0, 1, 152, 276 (Adelie, Adelie, Gentoo, Chinstrap); V = 153, 277 (Gentoo, Chinstrap); A = 2 (Adelie). Values come from `penguins.csv`; `checks/d02-anatomy-values.txt` records them.

1. An arrow labelled "T rows" runs from the four T rows to a **fitted-state block** drawn as cells: for bill length, median 42.8, mean 42.8, scale 3.51 (mm); a ghosted cell row indicates "same three cells for each numeric column" and a vocabulary cell lists the observed sex values.
2. Two candidate cards, k = 1 and k = 3, feed the fitted object.
3. An arrow labelled "V inputs" carries the two V rows through the frozen state into a prediction cell per candidate: k = 1 predicts Gentoo, Chinstrap; k = 3 predicts Adelie, Adelie.
4. The V targets meet those predictions only in a correct-count cell: k = 1 scores 2/2, k = 3 scores 0/2. An arrow labelled "score" returns to the choice; the chosen card k = 1 gets an amber outline.
5. An arrow labelled "k = 1" and a second labelled "T + V rows" enter a **fresh refit** block with new cells: bill-length median 46.3, mean 45.2, scale 4.44.
6. An arrow labelled "A inputs" carries row 2 through the refit; its prediction cell says Adelie; its target meets it in a final score cell, 1/1.

No arrow leaves the A target except into that last score cell. Write "configuration" on the k arrows and "fitted state" on the state blocks. **Phone:** stacked bands in the order rows → state → V predictions → scores → choice → refit state → A prediction, each band one table or cell group, with the arrow labels between bands. **Text equivalent:** the six numbered steps above. Data: measured on Penguins, exact calculation with the lesson's recipe.

## D03

**§1 — which target does an error name?** Three side-by-side panels, each drawn with small table glyphs (a grid of row stripes, not a text box). Panel 1: one training table → one fitted-state block → arrows to several fresh-row glyphs → loss marks; caption "fixed fitted object". Panel 2: three training-table glyphs of the same height (labelled "size m") each enter the same recipe card, each producing its own fitted-state block and fresh-row loss marks; caption "fixed recipe, new training tables". Panel 3: as panel 2, but each table passes through a small inner-split glyph and a selector before its refit; caption "select and refit, new training tables". A training-size ruler sits beside panels 2 and 3. No error bars, no curves, and no independence drawn between a CV estimate and a fitted-object error. **Phone:** stacked bands, one panel per band, captions repeated. **Text equivalent:** names what stays fixed and what is redrawn in each panel.

## D04

**§2 — does every source receive a held turn?** A role matrix with source columns 0–6 and fold rows 1–3. Held cells: fold 1 {0, 1, 2}; fold 2 {3, 4}; fold 3 {5, 6}; all other cells T. Each row ends in a separate "fresh fit" node and a count label (3, 2, 2). Inspect fold 1/source 0 and connect its V cell to the corresponding prediction in D05. Beneath, a small strip labelled "wrong: truncating splitter" shows held {0, 1}, {2, 3}, {4, 5} and source 6 with coverage 0. **Phone:** the matrix fits as drawn (seven 36 px columns plus a 56 px fold-label column); no scroll. **Text equivalent:** fold, held IDs and training IDs for each of the three folds. Data: constructed example; masks match `cv_tiny.py` and `fold_fitted_pipeline.py`.

## D05

**§2 — where did this particular prediction come from?** One shared x ruler from 0 to 6 with two tracks: training references (above) and held queries (below), class shown by label and marker shape. Fold 1 permits IDs 3, 4, 5, 6. Query 0 connects by an arrow to its nearest source, 3 (label 1), then to a prediction cell "1" and a correctness cell "false" against target 0. Source-ID labels sit above the training track, query IDs below the query track, and the arrows run in the channel between them. An inspected query shows its distance table, with source-ID tie-breaking marked. The other paths give predictions [1, 1, 1], [0, 1], [1, 1] and counts 0/3, 1/2, 2/2. Held targets never connect to a distance or vote. **Phone:** one inspected fold on the ruler at a time (fold buttons 1–3), plus the prediction list below. **Text equivalent:** fold, held IDs, nearest source IDs, predictions and count. L01 edits rows with this fold plan fixed.

## D06

**§2 — which unit has equal weight?** Reuse D05's correctness cells. Upper strip: three equal-width fold tiles with values 0, 1/2, 1, mean 1/2. Lower strip: seven equal-width row tiles, three correct, pooled 3/7. Connectors label each fold's row weight 3/7, 2/7, 2/7. Both summary bars share one 0–1 axis. A small note says the two agree when folds are equal-sized and the loss adds over rows. **Phone:** the two strips stacked, tiles keeping their labels. Changing L01 updates both.

## D07

**§2 — what was fitted and what is merely transformed?** Training column [0, 2, NA, 4] with its original-mask column, the filled column [0, 2, 2, 4] and a saved-state block: median 2, mean 2, variance 2, scale √2, labelled "fit on training IDs 0–3". Beneath it, held values H1 = 10 and H2 = NA (with their mask) enter the frozen state and exit as [4√2, 0]. Each state cell connects to the operation it controls. A side note shows held 10 → 100 changing only H1's output to 49√2. A separately labelled comparison shows the illegal all-row fit. After the numeric operation, an aligned inset shows the categorical vocabulary [__missing__, a, b] and an unknown held category mapping to all zeros. Labels sit above the columns and the arrows run below them. **Phone:** stacked bands (raw → state → held), masks kept beside their cells. Data: constructed example; `fold_fitted_pipeline.py` prints the state and transforms.

## D08

**§2 — can equal fold sizes justify every pooling rule?** Two 2×2 confusion matrices (axes: actual 0/1, predicted 0/1) with TP/FN/FP/TN labels in their cells. Matrix 1: TP 1, FN 1, FP 0, TN 0. Matrix 2: TP 0, FN 0, FP 1, TN 1. One path applies F1 to each, giving 2/3 and 0, then averages to 1/3. A second path adds matching cells to (1, 1, 1, 1) and applies F1 once, giving 1/2. Denominators 3, 1 and 4 are labelled. The zero-denominator rule sits beside the formula. **Phone:** the matrices stacked, then the two paths stacked. Data: exact calculation.

## D09

**§3 — what does stratification preserve?** A 12-row source/label strip with positives at IDs 1, 5, 9 allocated to held masks {0, 1, 2, 3}, {4, 5, 6, 7}, {8, 9, 10, 11}, one positive in each. Beside it, a five-fold schematic with only two positives marks at least three held folds without a positive (a counting argument, not an API warning). Subject marks stay attached to repeated-person rows to show that class balance does not remove dependence. **Phone:** the two scenarios stacked. Data: constructed example.

## D10

**§3 — new person, or another record from someone known?** Six records, subjects A, B, A, A, B, C, events on a day axis at 0, 1, 2, 5, 8, 9, drawn in subject lanes. Panel 1 encloses all of A's records as held for a new-person request. Panel 2 draws a decision line at day 5, holds the event at day 5 and lets A's earlier records train for a later-record request. Source IDs connect to the table rows. Subject identity uses lane plus shape, independent of the T/V role colours. **Phone:** the two panels stacked, each with its own heading. L03 owns the controls.

## D11

**§3 — is an earlier event's label available?** On a day axis, event circles at 0, 1, 2, 5, 8, 9 connect by arrows to label-arrival squares at 3, 4, 5, 8, 11, 12. Event labels sit above the axis, arrival labels below it, and the event-to-arrival arrows run in the band between, clear of both. A decision line at 5 permits event < 5 and arrival ≤ 5; IDs 0, 1, 2 are highlighted with their two inequalities. A second state (delay 4) moves arrivals to 4, 5, 6, 9, 12, 13 and drops ID 2. Arrival exactly at 5 is allowed. A separate row-position ruler below shows that a row gap is not a calendar delay. **Phone:** the timeline at full width (six events fit), with a per-ID list of event, arrival and pass/fail below. Data: constructed example; `split_information_contracts.py` prints the masks.

## D12

**§3 — what if both group and time matter?** For the six records, three Boolean masks (subject not held A; event < 5; arrival ≤ 5) and their intersection, which permits only ID 1 at delay 3. Every excluded row shows all its reasons (IDs 0 and 2: held subject; ID 3: held, event not earlier, label not arrived, held subject; IDs 4 and 5: event not earlier, label not arrived). Group-only and forward-only masks appear as incomplete comparisons. An empty intersection shows "no legal training rows". **Desktop:** a six-row table with three mask columns and a result column. **Phone:** stacked bands, one per source ID, each listing its three mask ticks and reasons, ending in "trains" or "excluded". Data: constructed example; `split_information_contracts.py` prints the same reasons.

## D13

**§3 — what coverage does a split plan create?** An incidence matrix with source columns 0–7 and one row per split; each held cell adds one to a coverage vector along the bottom. Show a partition (coverage 1), a repeated partition (coverage 2), a forward plan (uncovered prefix) and a predefined split that excludes rows. An inset for n = 5, leave-two-out has 10 splits and coverage 4 per row. **Phone:** each plan as a stacked band (eight 36 px cells fit), with its coverage vector under it; the leave-two-out inset as a summary (10 splits, each row held 4 times) with an excerpt of three split rows and "Show all 10". Data: exact calculation.

## D14

**§3 — can those predictions form one full held-out table?** Columns ID, x, y, prediction, coverage, fit IDs for eight rows. The forward plan (train 0–3, hold 4–5; train 0–5, hold 6–7) leaves rows 0–3 hatched "absent" with coverage 0. The prediction values [0, 1, 1, 1] on IDs 4–7 are labelled "constructed example" and illustrate alignment only. An arrow selects the same covered IDs in features, targets and predictions. An inset shows a full partition with one prediction per row. **Phone:** stacked bands, one per ID, listing x, y, prediction and coverage. L04 recomputes coverage when splits change; it never relabels the example predictions as model output.

## D15

**§3 — what does a local index index?** Two aligned eight-position rulers: local 0–7 above, source IDs 1, 3, 5, 7, 9, 11, 13, 15 below. Inner-held local positions 0, 2, 4, 6 have arrows to sources 1, 5, 9, 13. A third aligned strip shows targets and groups subset in the same order. A local position 8 points off the ruler and is marked "out of range". **Phone:** the rulers fit at 390 px (eight 40 px slots); if text is enlarged, switch to stacked pairs "local → source". Data: constructed example.

## D16

**§4 — how did choosing learn finite validation answers?** The sixteen four-bit label patterns as rows; columns: pattern, 0000 correct count, 1111 correct count, winner, selected count. The selected counts sum to give a mean of 11/16. Beside it, a fresh fair-label branch shows expected accuracy 1/2 for any fixed rule. Adding a duplicate 0000 column changes no winner; adding all sixteen patterns gives a selected score of 1. **Desktop:** the full table (five narrow columns). **Phone:** excerpt: the current case row (from L05) plus the three-row summary by number of ones (0 or 4: 2 patterns, best 4; 1 or 3: 8, best 3; 2: 6, best 2), with "Show all 16 outcomes" expanding the full list as stacked rows. Data: exact calculation; `finite_selection_optimism.py` prints all sixteen rows.

## D17

**§4 — what surrounds every adaptive choice?** A reserved-test boundary beside a nested boundary, drawn on row strips. Within outer training rows: inner T/V masks, fresh preparation and prediction, the selector, and the chosen configuration entering an outer-training refit. Protected outer inputs enter inference; outer targets enter scoring only. Threshold, epoch and feature-choice tokens sit inside the selection boundary when adaptive. The final all-development search is a separate operation after assessment. Arrows name configuration, state and predictions. **Phone:** stacked bands following the arrows downward, inner V and outer A kept distinct.

## D18

**§4 — trace one complete nested operation.** Rows x = 0–15 on a shared ruler, y = 0 for 0–7 and 1 for 8–15. Outer fold 1: T = odd IDs, A = even IDs. Inner held sets alternate local positions of the odd list ({1, 5, 9, 13} and {3, 7, 11, 15}). Candidates k = 1 and k = 3 both score 7/8 pooled; k = 1 wins by order. The fresh refit on all odd rows (mean 8, variance 21) predicts [0, 0, 0, 0, 0, 1, 1, 1] on the even rows, 7/8 correct. ID labels sit above the ruler, class labels below it, and nearest-source arrows run between tracks. Each stage carries its permitted-ID header. The outer prediction never uses an inner fit. **Phone:** stacked bands, one per stage, with a candidate/fold selector for the inner traces. Data: constructed example; `nested_procedure_from_indices.py` prints every value.

## D19

**§4 — which edit changes the choice, and which only the score?** Three aligned cases: default; training source 3's target 0 → 1 (inner scores 0.5 and 0.625, k = 3 chosen, protected predictions unchanged, 7/8); protected source 2's target 0 → 1 (choice and predictions unchanged, 6/8). Dependency arrows stop the protected edit at the score cell. A note says source 2 can train the other outer fold. **Phone:** the three cases stacked, each with its role and ID header. Data: constructed example; `nested_procedure_from_indices.py`.

## D20

**§4 — what survives selection?** Inner fitted states drawn with their fit-ID sets and a lifetime line that ends after scoring. Only the winning configuration's identity continues into a new outer-training fit; the inner medians and reference rows do not. A separate final all-development selector and refit has its own state identity. Arrows are typed "configuration" or "fitted object". **Phone:** lifetimes listed vertically, with only the configuration connectors continuing.

## D21

**§4 — why is stopping a selection?** A constructed epoch/loss trajectory: epochs 1–4, validation losses 0.8, 0.5, 0.4, 0.45; a minimum marker at epoch 3 with an arrow to the chosen stopping policy. An inner stopping subset and an inner validation set carry distinct labels. The outer assessment sits outside; a dashed, crossed return arrow marks the invalid use of its loss to choose the epoch. **Phone:** the curve with readable ticks, then the repair paths stacked below. Data: constructed example.

## D22

**§5 — what is one complete recipe?** The parameter tree `prepare → numeric → scale` and `classify → n_neighbors`, with leaves pointing to six recipe cards (k = 3, 5, 11 × Standard, Robust), each with an empty fitted-state slot. A second tree: linear with C ∈ {1, 10} and RBF with C ∈ {1, 10} and gamma ∈ {0.1, 1}, enumerating 2 + 4 = 6 cards with gamma absent for linear. **Phone:** trees stacked; full parameter paths in the text equivalent. Data: `cv_penguins.py` and `parameter_spaces_and_sampling.py`.

## D23

**§5 — how many influential coordinate values received trials?** Two equal unit-square scatterplots: the 3×3 grid and the nine seeded random points printed by `parameter_spaces_and_sampling.py`, on shared axes, with constructed vertical loss stripes. Each set is projected onto an x ruler beneath its plot: the grid has three positions of multiplicity three, the random set nine distinct values. **Phone:** plots stacked with equal scales and repeated axes. Data: constructed example (seed 19).

## D24

**§5 — how does probability move through a log transform?** Three aligned rulers: U from 0 to 1; log C from log 0.001 to log 1000; ordinary C with ticks 0.001, 0.01, 0.1, 1, 10, 100, 1000. Tick labels sit below each ruler and the mapping arrows (labelled Z = log a + U log(b/a) and C = exp Z) run between rulers, clear of the labels. Six equal-probability bins map to unequal ordinary widths, each of mass 1/6. A linear-uniform comparison shows proportional widths. L07 edits the endpoints. **Phone:** rulers stacked, with endpoint and mass labels. Data: exact calculation.

## D25

**§5 — what is a hit probability rather than a score?** Trial count T against the probability of at least one hit, with curves for p = 0.05 and p = 0.01; T = 60 marked at 0.9539302010 and 0.4528433576; a separate p = 0.02, q = 0.95 annotation at T = 149. Legends say "sampling mass", never accuracy. **Phone:** the plot with readable ticks and a small table of the marked values. Data: exact calculation.

## D26

**§5 — what changes with replacement?** Six named cards, acceptable IDs 0 and 1, feeding two draw paths: without replacement (a drawn card leaves the deck) and with replacement (it returns). The seed-19 draws from `parameter_spaces_and_sampling.py` ([5, 0, 4] with replacement; [0, 4, 1] without) sit in a "this draw" lane, separate from the probability lane: 4/20 misses → 4/5; (4/6)³ → 19/27. **Phone:** the two paths stacked with card identities repeated. L07 edits membership, budget and seed.

## D27

**§6 — what role does each row play in one outer operation?** A 344-cell role strip, one cell per source row in ID order, coloured by role in outer fold 1: 229 T cells and 115 A cells. An overlay marks the rows held in the inspected inner fold (77 in inner fold 1; 76 in inner folds 2 and 3). Inspecting a cell shows its source ID, outer role and inner role in each inner split. Below the strip, the 6 × 3 inner-score matrix (rows: candidates in enumeration order; columns: inner folds 1–3; plus a mean column), with k = 11 Standard highlighted: 0.9740, 1.0000, 0.9868, mean 0.9870 (exact values 0.9740259740, 1, 0.9868421053, 0.9869560264 on inspection). An arrow carries that configuration into a fresh 229-row refit, whose prediction cell reads 114/115. The data file has no fitted medians or neighbour IDs, so the drawing shows none. **Phone:** the strip wraps into rows of 43 cells (8 rows), with a role key and the inspected cell's readout below; the score matrix shows four decimals in five narrow columns. A download offers the full ID lists. Data: measured on Penguins (`nested-experiment.json`).

## D28

**§6 — which result belongs to which protected rows?** Three aligned count bars: denominators 115, 115, 114; correct 114, 114, 112; selected recipes 11 Standard, 3 Standard, 3 Robust; baselines 51, 51, 50 on the same denominators. One path sums counts to 340/344; another averages fold accuracies to 0.9883549453. Bars share a 0–1 axis with count labels. No confidence bars. **Phone:** stacked bands per outer fold, then the two aggregation paths. Data: measured on Penguins.

## D29

**§6 — why does final selection not vote among outer winners?** The final six-row score table (recipe, mean), with the tie between 3 Standard and 3 Robust at 0.9913043478 and an amber outline on 3 Standard (first in enumeration). Its refit header names all 344 rows. Two small tie tables: outer fold 2's three-way tie at 0.9825700615 (3 Standard, 3 Robust, 5 Robust; winner 3 Standard) and outer fold 3's five-way tie at 0.9870129870 (winner 3 Robust). The final selection score has no arrow into the outer aggregation; outer winners end at their own scoring. **Phone:** each table is two columns (recipe, mean) and fits; tie labels sit beside the means. Data: measured on Penguins.

## D30

**§7 — which expectation repeats which object?** Left: a fixed training table D and its saved fitted object, with fresh-row branches into a loss and Err(D). Right: training-table branches, each producing a new fitted object and fresh-row loss, then an outer expectation giving Err_n. Draw the tables and fitted objects with the same glyphs as D03. Training-size rulers for n and m are distinct. A conditioning bracket fixes D on the left. **Phone:** the two sides stacked. The text equivalent names each fixed and random entity.

## D31

**§7 — why can a legal smaller fit have another risk?** Integer training size against expected squared loss; curves 4(1 − 1/m), 4(1 + 1/m) and the irreducible line 4. Marks at m = 8 (7/2, 9/2) and m = 12 (11/3, 13/3); a bracket labels the fresh-risk difference 1/6 as a training-size effect. **Phone:** the plot with y units and a small table of the marked values. Data: exact calculation (`risk_and_covariance_exact.py`).

## D32

**§7 — what does averaging fail to remove?** A shared sign S feeds all K score positions; separate signs E_k feed only their own, Z_k = aS + bE_k. Below, the K × K covariance matrix: diagonal a² + b², off-diagonal a². A decomposition bar shows common a² plus individual b²/K, beside the independence value (a² + b²)/K. Default a² = b² = 1/2, K = 4: diagonal 1, off-diagonal 1/2, totals 5/8 versus 1/4. **Phone:** for K ≤ 6 the matrix fits as a cell grid; for larger K use the summary form: two labelled swatches "K diagonal cells = a² + b²" and "K² − K off-diagonal cells = a²" with their counts, plus a 3 × 3 corner excerpt. L09 edits a² and K. The shocks are centred, so values can be negative. Data: exact calculation.

## D33

**§7 — does overlap force dependence?** Heavily overlapping leave-one-out training masks behind a constant "predict 0" node. Training connectors end as unused; each held fair label alone sets its correctness indicator. Independent indicators enter an average with variance 1/(4n); marks at n = 2, 4, 8 show 1/8, 1/16, 1/32. The Bengio–Grandvalet question is labelled separately. **Phone:** two example masks and the general pattern. Data: exact calculation.

## D34

**§7 — what does the whole bootstrap statistic repeat?** Source rows x = 0–3, y = [0, 0, 1, 1]; the draw [0, 0, 2, 2] with copy ordinals 0/1, weights [2, 0, 2, 0] and out-of-bag IDs 1, 3; source-to-copy arrows. Two held source groups {0} and {2} move every copy together. Candidates k = 1 and k = 2 each score 0 pooled; k = 1 wins by order. The fresh refit (mean 1, variance 1) takes query 1.5 to standardized 0.5, nearest source 2, class 1, T = 1. Resubstitution accuracy 1 has its own label. The changed draw [0, 1, 2, 3] shows k = 1 correct 1/2 + 2/2, k = 2 correct 1/2 + 1/2, k = 1 selected, refit mean 1.5 and variance 1.25, and a query tie between IDs 1 and 2 broken to ID 1, class 0, T = 0. A note gives the undefined mass 4/256 and the defined denominator 252. **Phone:** stacked bands source → copies → inner folds → refit → query, with a summary readout (selected k, refit mean and variance, T) pinned above the bands and directly under L10's editor. Data: constructed example; `bootstrap_the_whole_statistic.py` and `bootstrap_audit.json`.

## D35

**§7 — what does the identity subtract?** A probability tree for two fair zero-one losses merging into held means 0, 0.5, 1 with masses 1/4, 1/2, 1/4. A = 0.25 and μ = 0.5 sit outside the randomness. Squared-discrepancy contributions sum to 3/16; variance around μ sums to 1/8; the difference is 1/16. The vanished cross-term is labelled. An observed H̄ = 0 cell shows −1/16 without clipping. A perfect-dependence note gives variance 1/4. **Phone:** the tree, then the probability table. Data: exact calculation (`holdout_mse_identity.py`).

## D36

**§8 — does a better mean imply a better EI?** One loss axis with the incumbent at 0.2; A: mass 1 at 0.18; B: masses 0.5 at 0.05 and 0.45. Improvement lengths 0.02 and 0.15 are shaded and multiplied by their masses, giving EI 0.02 and 0.075; means 0.18 and 0.25 are labelled separately. Moving B's bad branch to 0.9 changes its mean to 0.475, not its EI. Mass labels sit above the axis, loss values below it. **Phone:** A and B on stacked copies of the same axis, with the probability table and the multiply-and-add arrows. Data: assumed beliefs.

## D37

**§8 — which way is conditioning?** A hand-chosen worked table on settings A, B, C: l = (0.4, 0.2, 0.4), g = (0.1, 0.4, 0.5), γ = 1/4. Aligned l, g and p mass bars, each summing to one, with p = (7/40, 7/20, 19/40). Arrows multiply by γ and 1 − γ and add; dividing l by p gives 16/7, 4/7, 16/19, and A is outlined. The acquisition values have their own axis and are not called probabilities. **Phone:** bars stacked by quantity, all three settings kept. Data: assumed beliefs; `discrete_adaptive_search.py` prints the table. L12 fits l and g to a history separately.

## D38

Retired. The Optuna result is stated in two prose sentences after `cv_optuna.py`'s output; its trial-by-trial history is not available, so no drawing is specified.

## D39

**§8 — what did elimination pay to know?** A candidate-by-resource matrix, rows A–I, columns 10, 30, 90. Paid cells: all nine at 10; A, C, B at 30; B at 90, with the losses from `resource_tournaments.py`. Unpaid cells are hatched "absent". Survivor arrows 9 → 3 → 1 follow input-order ties. Ledgers: fresh 90 + 90 + 90 = 270; continuation with real saved state 90 + 60 + 60 = 210; all nine at 90: 810. A separate two-candidate table (A 0.30/0.25/0.24; B 0.40/0.20/0.10) marks B's later cells "never paid" in the elimination path. A running-mean sum/count strip shows a real continuation. **Phone:** the matrix fits (three resource columns); ledgers below. Data: constructed example.

## D40

**§8 — why several brackets?** Separate candidate pools for R = 9, η = 3: bracket s = 2 rounds (9,1), (3,3), (1,9); s = 1: (5,3), (1,9); s = 0: (3,9). Pool labels show the brackets do not share candidates. Label the initial ceiling and the round floor. Fresh totals 27, 24, 27 sum to 78; continuation totals 21, 21, 27 sum to 69; the nominal B = 27 per bracket is not forced after rounding. A note lists the R = 27 starts (27,1), (12,3), (6,9), (4,27) printed by `resource_tournaments.py`. No time axis. **Phone:** brackets as stacked bands with count/resource headers and every paid term. Data: exact calculation.

## D41

**§9 — what identifies one reproducible result?** A job tree: O outer × [M candidates × I inner fits + one outer refit], then a separate final [MI + 1] and O baseline fits. Default O = 3, M = 6, I = 3 gives 57 + 19 + 3 = 79; changed O = 5, M = 8, I = 4 gives 165 + 33 + 5 = 203. Leaves name training size, metric and failure policy. Beside it, a result-row anatomy: selected index, named metrics, callable refit without `best_score_`, fitted state and the protected-score link. L14's schedule view uses six ready jobs, two memory units each, one coordinator and capacity seven: at most three run at once; waves 6, 3, 2 at one, two, three workers if jobs take equal time. **Phone:** levels stacked with every count term. Data: exact calculation; `search_results_and_refit.py` and `ordinary_halving_audit.py` illustrate the result-row fields.
