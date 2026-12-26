# Warped Gradient Descent & Task-Specific Parameterization: review record

## Author record (26 December 2026)

**Scope.** Row M17: a fixed correction of the step learned from past tasks (matrix, box, fixed layers); T-net, MT-net, WarpGrad, one row for Meta-Curvature; harm in a valley of another shape. Design, review, frozen plan, deviations and claim ledger: `research.md`. The catalogue title is unchanged; proposal for the owner: "Warped Gradient Descent: Learning the Geometry of Adaptation".

**Files.** `src/learn/data/topics/warpgrad.jsx`; `src/learn/components/lesson-labs/warped-reading-flow/`; `src/learn/data/warped-model.js`, `warped-results.js`; `public/learn-code/warped-steps/`; one line in `lesson-manifest.json`.

**Checks and how to repeat them** (from the repository root, with OMP_NUM_THREADS=1; PLAYWRIGHT = folder of that package)
| Check | Command |
|---|---|
| numbers of the page against saved results | `python -B .../check_claims.py` |
| data of the drawings | `python -B .../make_data.py --check` |
| labs, against the programs | `node .../check_model.mjs <file>`, `python -B .../check_model.py <file>` |
| practice 6 (faulty, repaired, each fault alone), numbers of 1, 2, 3 | `python -B .../practice/check_practice.py` |
| slopes of the network against small moves | `python -B test_curves_net.py` in the public folder |
| programs and outputs as rendered, links, section ids | `node .../check_rendered.mjs <url>` |
| text and formula leftovers | `node .../check_page.mjs <url> <file>` |
| layout, labels, word breaks, lab states | `node .../browser_check.cjs <url> <width> <root font> <folder>` |

**Limits.** Streets and curves are invented, and the shared shape is built in. Rankings of the network hold after ten steps in one small network, five worlds, 400 outer updates. Nothing was measured about bent layers or about networks too large for a full matrix. The test in advance used the true plans of the new houses. The authors' code was not read. Practice 4 was counted by hand and practice 5 has a sample answer.

**Results of the checks on the final files (26 December 2026).**

- `check_claims.py`: 41 statements agree. It found four figures of mine rounded twice (1.385, 0.235, 93.45%), repaired. `make_data.py --check`: agrees.
- `check_model`: 663 states of the box lab, 22 of the two-kinds lab: largest relative gap 7e-15. 102 states of the network lab: largest gap in a house's error 1.8e-05 (weights rounded to five decimals).
- `practice/check_practice.py`: the faulty function fails both tests, the repaired one passes, each single fault fails only its own test.
- `test_curves_net.py`: largest gap to small moves 1.4e-10.
- `check_rendered.mjs`: programs and outputs equal the files, all internal links open a topic or file, section ids agree. External links were listed, not requested.
- `check_page.mjs`: no formula errors or leftovers.
- `browser_check.cjs` at 390, 768 and 1280 pixels with root font 16 and 32: no page overflow, no broken words, no label faults, 282 lab states each, no page errors. Long code lines scroll inside their boxes.
- All ten drawings and three labs were looked at (390 and 1280, font 16; 390, font 32). Repaired: dashed band through labels, plain and turned path hard to tell apart, a caption cut off at large font, a wrong line about where the tanh stands. Tables were checked by the program only.
- `npm run check:repository` and `npm run check:content`: passed; the second reads only articles. The full site build was not run.
- Practice answers were searched for in the text before the practices: none found.

## Closure (26 December 2026, independent closure reviewer, round 1)

**NOT ACCEPTED.** Two blocking points, both small to repair; everything else I checked holds, and the numbers of the page are right.

Server `http://localhost:7665` (dist `dist-review-warpgrad`, build started 2026-12-26 08:33:42). Every topic source is older than that start (`src/learn/data/topics/warpgrad.jsx`, `warped-model.js`, `warped-results.js`, `src/learn/components/lesson-labs/warped-reading-flow/*`, `public/learn-code/warped-steps/*`, `lesson-manifest.json` 08:21). My scripts and evidence: `scratchpad/closure/warpgrad/`.

### Blocking

1. **Section 7, the sentence under the Omniglot table** (`warpgrad.jsx`, "With many past tasks WarpGrad leads. With a single one it does not, and here ordinary training followed by finetuning is the strongest rival."). With one past alphabet the page's own table gives K-FAC, no past **56.0**, above finetuning's 53.8 ± 5.0, so finetuning is not the strongest rival. I read Flennerhag et al. 2020 table 2 as a page image (arXiv 1909.00025v2, page 21): the row is 49.5 ± 7.8 / 37.6 ± 4.8 / 40.4 ± 4.0 / 53.8 ± 5.0 / 40.0 ± 2.6 / 56.0 / 51.0, so the table on the page is right and only the sentence is wrong. **Fix:** say that with one past alphabet K-FAC, which uses no past at all, is the highest at 56.0, and that finetuning is the strongest of the ways that do use the past.

2. **`WarpedFigures.jsx`, `BoxFigure`** (section 3, "The matrix is a box between hand and valves"). The drawing has two rows, each a line from left to right: `dial 1 → +2/3 → downstairs +1°` and `dial 2 → −1/3 → upstairs 0°`. Both numbers are the first column of T, that is what **dial 1** alone does to the two valves; dial 2's column is (−1/3, +2/3) and it warms upstairs. The second row therefore states something false about dial 2, and the caption note ("Dial 2 is the mirror image: −1/3, +2/3, and only upstairs gets warmer") contradicts the drawing. Worse for the lesson: giving each dial its own private channel is exactly the picture section 2 has just argued against — nothing mixes. **Fix:** either let both dials fan into both outgoing lines (a 2 × 2 crossing, dial 1's two weights +2/3 and −1/3 written on its two lines), or show only dial 1 on the left and label the two outgoing lines as the **downstairs valve** and the **upstairs valve** before the house column.

### Minors (not blocking)

1. *Searches at a list edge, houses.* The note states momentum's 0.1 but does not bound it. The list is (.1, .3, .5, .7, .9) and `walk` with momentum 0 is exactly the plain arm, which is the row above at 1.37 / 1.33, so a wider list downwards cannot help; one clause would say so. The same holds in the network (momentum took .3, the smallest, in all five worlds; only `data-provenance.md` says it).
2. *Damping at an edge, settled.* The measured-curvature arm chose damping 1e-5, the bottom of `DAMP`, which `choose` does not extend: 6 of 10 streets with one plan, 4 of 10 when plans vary (8 and 6 of 10 for the exact-plans variant). I reran streets 401–403 in both conditions with the list extended to 0, 1e-9, 1e-8, 1e-7, 1e-6 (`closure/warpgrad/damp_edge.py`, log beside it): where 1e-5 had won, 0 now wins and the mean in new houses is unchanged to four decimals (one plan .1894 / .1783 / .1963; plans vary .3686 / .3611 / .3842, each equal to `streets.json`). So the edge cannot matter and the page needs no text about it. Recorded so that later rounds need not reopen it.
3. *The repeated search.* The note says the rival "one step for each evening" was searched again, but only the one-plan cell (0.55, from `pacing_test.py`) comes from that search; the plans-vary cell (1.09) and the weak-pump cell (4.19) still come from the first, coarser search in `street_test.py`. `data-provenance.md` says a wider search there moved the third decimal only; the page does not. One clause in the note would close it.
4. *Deviation 2, in the shipped file.* `data-provenance.md` says "To stay inside the agreed computing time, the local target with its second-order term was trained in worlds 421 to 423 only. The cut was written down before the runs." The frozen plan made that cut conditional on the first world taking **more than 135 s**; `results/curves-421.json` records `clock` 125.5 s, so the condition was not met. `research.md` says this plainly, the shipped file does not. Add the clause. On the page the branch says "three worlds in which both were trained" and gives no reason; naming the clock there would answer the question honestly (disclosing the count is the material part, and that is already done).
5. *Section 6.* "the first layer's weights got steps 2.5 to 5 times as large" — the five worlds give 5.1, 5.2, 2.5, 5.0, 4.6. Write "2.5 to 5.2", or "about 2.5 to 5".
6. *The guard.* The limit 20 was chosen in nine of the ten streets; one chose 50 (`[20]*8, 50, 20`). In weak-pump houses every house is sent home (100%), in ordinary houses 0.9%. The page gives the limit and the two means only.
7. *Section 6 table, last column* ("What past houses taught"). It names counts for the average curvature (500 houses) and for the no-network rival (5,000 houses) but not for the learned arms (400 updates of 16 houses, after a start trained with 1,500 updates of 16). A reader cannot compare the past information the column promises. Nothing unfair is hidden — I checked `curves_test.py`: the no-network rival sees fewer past houses than the network side and uses the same 20 days of the new house — but the counts should be symmetric.
8. *`CurveLab` readout.* "Mean over 400 new houses" is world 421's mean (`LAB.mean` equals the world-421 entries exactly: plain .0407, fixed .0174, start .0152, both .0128, no network .0049), while the section-6 table is the five-world mean (.0384 / .0186 / .0150 / .0122 / .0048). The caption names world 421 but not that the mean is that world's. Say "the 400 new houses of this world".
9. *Section 4 note.* "The last column comes later in this section" and "the first two columns" name columns. At 390 px the `Table` component falls back to cards, where no columns are visible. (I could not confirm this by eye — see the coverage limit — but no `.wgd-table` ever appeared among the elements that scroll sideways at 390, and a four-column table of this width cannot fit there, so the fallback must be in force.)
10. *Practice 6.* The solution's `test_adapt.py` has neither `import numpy as np` nor an import of `adapt`, so it does not run as the separate file its name promises.
11. *Drawing label.* The "heat demand" label of `FamilyFigure` and of `CurveLab` reaches about 1 px above the top edge of its drawing at 1280/16 and 768/32 (measured against the svg box; not at 1280/32 or at 390). Drop the baseline by a unit.

### What holds

- **Numbers.** I recomputed every house figure from `results/streets.json` and `results/pacing.json` without using `summary.py`: the whole section-4 table (2.99/2.99/3.00, 1.37/1.33/0.94, 1.18/1.38/1.02, 1.52/1.43/1.00, 0.55/1.09/4.19, 0.187/0.371/1.86e13, 0.182/0.371/1.16e13), the ratios 0.33 (0.32–0.34) and 0.34 (0.34–0.35), the draw 0.97 (0.96–0.98) and 1.00 (0.99–1.01), exact plans 0.97 / 0.99, learning on from the nudges 0.97 / 0.98, no noise 0.133 and 0.110 with 1.17 (0.96–1.42), all rooms alike 0.23 / 0.17 / 0.16, the pacing schedule 55 / 16.5 / 4.3 / 1 and 1,881 for a last step 2% too large, the harm (88.3% and 93.5% after the first evening in ordinary houses, 100% on every evening with a weak pump, median 8.93e3 → 1.41e7 → 1.01e10 → 4.35e12), the guard (0.378 against 0.371; 1.554; limit 20 costs ×1.01, limit 5 ×1.91), and the test in advance (0% of ordinary houses, 100% with a weak pump). The network table, its medians, the two capped houses of world 424 and the mean 0.154 there, the average curve 0.483, and all seven ratios including 0.89 (0.84–0.94) and 0.40 (0.35–0.45) agree with `results/curves-42*.json`. `check_claims.py` runs clean on a plain Windows PowerShell console (41 statements, no encoding trouble) and reruns `two_valves.py`, `try_street.py` and `summary.py` against their saved output; `test_curves_net.py` reproduces its saved output byte for byte here (largest gap 1.4e-10).
- **The centre.** The page gives a first reader a plain answer to "should I learn the turn?" — the intro ("learning the turn is only one of three ways to get it"), the section-4 conclusion, and the first row of the closing table (average curvature, 1,000 readings against 75,000). The nudged rival stands in every place the page concludes: intro, the section-4 table and its three conclusions, the weak pump, the guard sentence, the network table and its paragraph, the closing table, and Readiness. The reading counts are right (`learn_box`: 300 visits × 50 houses × 5 readings = 75,000; `curvature_from_nudges`: 200 × 5 = 1,000).
- **Fairness of the searches.** Not equal in kind — the pacing rival got a dedicated, far wider search (an analytic short cut over 100,000 schedules, then continuous refinement) while every other arm is held to the two-number family f/(1 + b·j) — but the extra freedom went to the rival, not to the method, so the stated three-fold lead is conservative. Inside `choose` the box and the curvature share the same size and shrinking machinery and the curvature gets ten damping values besides (810 tried against 81). In the network no dial but momentum's ends at a list edge: the step factor is 1.0 or 0.707 out of nine values from .25 to 4, the curvature's damping is .3 or .1 out of six, and the fade 0 is the natural floor.
- **The weak pump and the guard.** The page recommends the guard where it recommends the method: the prose immediately before the closing table ("before she trusts it in a strange house … or at least watch for a discomfort that explodes") and the table's last row. The closing advice survives the case: the first row's condition is a shared shape, and the last row names cautious plain steps or a guard, with plain steps' 0.94 against the guard's 1.55.
- **Honesty about the harm** (deviation 3). Size and growth are both told — 88% and 93% worse after the first morning in ordinary houses, which recover; median 9,000 then 14 million with a weak pump, every house worse on every evening — together with "a bad first morning is no sign of a wrong box". A reader is not misled.
- **Sources.** I read Flennerhag et al. 2020 (arXiv 1909.00025v2) as rendered page images, page 8 (table 1) and page 21 (tables 2 and 4). Every quoted number matches: miniImageNet 1-shot MAML 48.7 ± 1.8, Warp-MAML 52.3 ± 0.8, (M)T-Net 51.7 ± 1.8; the whole Omniglot table at 1 and 25 past alphabets; table 4's 40.1 ± 6.1 / 58.2 ± 3.2 / 68.0 ± 4.4 / 81.3 ± 4.0; table 3's 84.4 ± 1.7 and 83.1 ± 2.7. The conditions the page states are the paper's own: the caption of table 2 says "test error" while the values are accuracies (table 4's caption does the same over a column headed "Accuracy"), Warp-MAML uses linear warp layers with online meta-training "to make WarpGrad as close to T-Nets as possible" and a MAML-trained start, and K-FAC and SGD have no meta-training. (Not stated on the page: table 2's K-FAC and SGD also got 4× batches and 10× learning rates.) Lee and Choi 2018 (arXiv 1801.05558v3) confirms the cell y = TWx, T shared and meta-learned while W adapts, the per-row binary mask sampled anew for each task from learned logits, training by the slope through the inner step, and proposition 1 (any subspace, thanks to T) — so section 5 and practice 4 are right. No site refused and no mirror was used.
- **Borders.** M13 MAML (start, and "a start carries geometry too", linked not repeated), M15 ANIL/Meta-SGD (the page starts from its limit in one line), M16 Implicit MAML (link only, for the cost of long chains), M32 Learned Optimizers (the step for each evening as a rival, with a link and no theory — and no contradiction with its corrected "first layer faster", which it marks as a habit of its family with factors 1.5 to 2.0, against 2.5 to 5.2 here in another family), and the published Second-Order lesson, whose difference is stated in the first line of section 3. All nine outgoing topic ids resolve in `lesson-manifest.json`.
- **Labs, by my own calculation.** `closure/warpgrad/model_check.mjs` rebuilds the mathematics independently: `box()` over all 13 × 17 slider states (P = TTᵀ, what one dial does to each floor, both eigenvalues of PH by the characteristic polynomial), `walk()`/`discomfort()` against a direct simulation for 3 wishes × 6 boxes × 7 evenings, `bottom()`, and `foreign()` over all 11 shares × 2 houses × 5 evenings against an eigen-decomposition done by hand — every value agrees to 1e-9. `closure/warpgrad/lab_net.mjs` checks the network lab against the saved per-house errors of world 421 for all five learners and the first six houses: largest relative gap 3.2e-4 (weights rounded in the shipped data). The sliders reach the exact box (own 8/12, other −4/12) where the readout says one step is enough, and values outside the frame are marked, not clamped (`cut` plus "The walk leaves the map"; the bar scale of `ForeignLab` ends exactly at the largest reachable sharpness, 9).
- **Practices, solved by me.** 1 (H rows (10,6),(6,10); slope (−24,−8); P = [[10,−6],[−6,10]]/64; step (3,−1), and Gw = (8,0)), 2 (1/16 and 1/4, times 12 → 0.75 and 3; factors 0.25 and −2; safe below 2/3; at 1/3 the eigenvalues become 0.25 and 1), 3 (TTᵀ = [[2,1],[1,1]], move (0.1,0.2), slope·move = −0.5, ‖Tᵀg‖² = 5; the degenerate box cannot walk along (1,−1)), 4 (10 of 20 move, the 16 of T stay, y in the plane of the two matching columns of T), 6 by hand and by `practice/check_practice.py`: the faulty function fails both tests, the repaired one passes both, T-moving-alone fails only the shared-layer test, overwriting-alone fails only the fresh-start test. No practice answer appears in the body, the drawing labels, any lab state, the shown programmes or their output (the only match my scanner raised, "2/3", is the box's own entry in section 3 and is not practice 2's answer).
- **Layout.** At 390, 768 and 1280 px with a real root font of 16 and of 32 (`closure/warpgrad/check.cjs`, log in `closure/warpgrad/out/check.log`): no page overflow at any of the six, nothing scrolls sideways outside code blocks and KaTeX displays, the smallest drawing label is 14.40 px (14.77 px at 390/32), no label sits outside its drawing except the 1 px noted above, no raw TeX, no literal undefined/NaN/null/Infinity, no run-on words, and no console or page errors. Every control-to-target gap is far inside the rule (largest 531 px at 390/32 against 844). All sixteen hints and solutions open and read correctly. `node scripts/find-jsx-comma-text.mjs` is clean on all four .jsx files, `warped-reader.css` has balanced braces (49/49), and no process or revision word appears in any topic file. The twelve programmes, the three result files, the README, the provenance and `summary.stdout.txt` are all served (200) from the build.
- **Hashes.** All 30 raw-byte SHA-256 values in `ledger-row-proposal.json` recomputed and equal. The five short checksums frozen before the finals still match for `curves_net.py`, `radiators.py`, `street_test.py` and `test_curves_net.py`; `curves_test.py` differs, as deviation 2 records. No local path or user name occurs in any shipped source or in the built chunk.

### What I did not check

- The lab states driven through the real DOM, and the tables and drawings photographed at 390 and 768 px: both passes (`closure/warpgrad/labs.cjs`, `narrow.cjs`) sat in the shared browser queue for over half an hour and never got a slot, and I stopped at the time limit rather than take a second browser. The mathematics of every reachable lab state is nevertheless verified above, by my own calculation, and the six-geometry layout pass did run. Minor 9 rests on measurement, not on a photograph.
- The Lee and Choi tables as page images — the page quotes no number from them.
- Full-page screenshots past 16,384 px are repeats of the top of the page (a Chromium limit, not a fault of the lesson); I looked at the house, valley, box and dials drawings inside that range at 1280/16 and at the whole page as a contact sheet.
- The site build, `npm run check:*` and any git state; I ran no build and stopped no server.

## Corrections after closure round 1 (author, 26 December 2026)

No new training or street runs. Blocking points:
1. Section 7: K-FAC, which uses no past, is named as the highest at one past alphabet (56.0); finetuning as the strongest of the ways that use the past.
2. `BoxFigure`: shows dial 1 alone. Two lines fan out in the box to the downstairs valve (+2/3 turn) and the upstairs valve (−1/3 turn); below stands what each floor gets. The note says that dial 2 is at rest and what it would do. The sentence before the drawing says that each dial moves both valves.

Minors: (1) both momentum limits are bounded by the plain row, on the page, houses and network. (2) No text needed; settled by the reviewer. (3) The note says that 1.09 and 4.19 come from the first search. (4) The clock is in `data-provenance.md` and on the page: 125 s against the planned 135 s, cut made all the same. (5) "2.5 to 5.2". (6) Limits 20 in nine streets and 50 in one; 1 house in 100 and every weak-pump house sent back. (7) 24,000 houses for the common start, 6,400 for every learned arm, in text and table. (8) The lab names world 421 in its readout. (9) No column is named by its place. (10) `test_adapt.py` imports numpy and `adapt`; `check_practice.py` runs it with that import. (11) "heat demand" stands 1.5 units lower. Also added: K-FAC and plain steps had larger batches and learning rates in WarpGrad's table 2 (its appendix, before table 2).

`check_claims.py` now makes 46 checks. One of its lines subtracted 0.001 before rounding the guard's 1.554; that was needless and is gone.

Checked after these corrections: `check_claims.py` (46), `check_practice.py`, `check_rendered.mjs`, `check_page.mjs`; `browser_check.cjs` at 390 px (font 16, 32), 768 (32) and 1280 (16): no label faults, overflow or page errors, 282 lab states each. Box drawing, heat-demand drawing and network lab looked at in pictures (390 px); four of the six tables too: at 390 px and font 16 they stay tables and are readable.

## Closure recheck, round 2 (26 December 2026, independent closure reviewer)

**ACCEPT.** Both blocking points are closed, all eleven minors are repaired, the two additions of the author's own are right, and I found no regression. Three small remarks below bind nobody.

Server `http://localhost:7665` (dist `dist-review-warpgrad`, build started 2026-12-26 09:58:20, later than round 1's 08:33:42; the chunk is `warpgrad-DUeCwIen.js`, written 09:58). No topic source is newer than that start. Only four files changed since round 1 — `warpgrad.jsx`, `WarpedFigures.jsx`, `WarpedLabs.jsx` and `data-provenance.md` — and every result file, programme and `summary.stdout.txt` is byte for byte what I checked in round 1, so the numbers verified then still stand. Scripts and pictures: `scratchpad/closure/warpgrad/r2.cjs`, `r2out/`.

### The two blocking points

1. **Closed.** "With a single one it does not. There K-FAC, which uses no past at all, is highest with 56.0, and of the ways that do use the past, ordinary training followed by finetuning is the strongest." That is what the paper's table 2 says, which I read again as a page image in round 1.
2. **Closed.** `BoxFigure` now shows one dial on the left, a single line into the box, and two lines fanning out of it to **the valves**: downstairs +2/3 turn, upstairs −1/3 turn; underneath, "in the house, one night later", downstairs 2 · 2/3 − 1/3 = +1°, upstairs 2/3 − 2 · 1/3 = 0°. Both sums are right for G with rows (2, 1) and (1, 2), and so is the note's mirror image (dial 2 gives valves −1/3 and +2/3, hence 2 · (−1/3) + 2/3 = 0 downstairs and −1/3 + 2 · 2/3 = 1 upstairs). The screen-reader label says the same. The sentence after the drawing now reads "With this box each dial moves *both* valves, and so it warms exactly one floor." I looked at the drawing at 1280 px with font 16 and at 390 px with font 32 (`r2out/fig-box-1280-16.png`, `fig-box-390-32.png`): one input fans to two outputs, nothing reads as a private channel any more, and nothing is clipped at either size.

### The eleven minors

All repaired, each checked at its place: both momentum limits are bounded on the page ("Smaller values lead to no momentum at all, which is the row 'one step, smaller each evening'"; and for the network "Momentum took the smallest value on its list, 0.3; below it lies the row with plain steps"); the note says "The other two numbers of that row, 1.09 and 4.19, come from the first search"; "2.5 to 5.2" (the five worlds give 5.1, 5.2, 2.5, 5.0, 4.6); the guard says "20 in nine streets, 50 in one", "sends 1 house in 100 back" and "it sends every house back" (the saved scores give limits [20 × 9, 50], 0.875% and 100%); the counts 24,000 and 6,400 stand in the prose and on every learned row of the table, whose last column is now headed "Learned from past houses besides the ordinary start"; the lab readout says "Mean over the 400 new houses of this world (421)"; no column is named by its place anywhere in the lesson (I grepped for every such phrase); `test_adapt.py` begins `import numpy as np` and `from adapt import adapt`, and `practice/tests.py` carries the same two lines, which `check_claims.py` pins against the page; the "heat demand" label stands 1.5 units lower and **no label now lies outside its drawing at any of the six geometries**, where round 1 measured a 1 px overhang at two of them. Minor 2 needed no text: settled by my own rerun in round 1.

### The clock, and worlds 424 and 425

The page now carries the whole story itself: "We had planned to leave it out of two worlds if the first world took more than 135 seconds. It took 125, and we left it out all the same, to keep the total computing time within its limit." `data-provenance.md` says the same with the measured 125.5 s and names the file it stands in. `check_claims.py` asserts `125 <= clock < 126` against `results/curves-421.json`. That closes the point completely.

The added sentence "Worlds 424 and 425 were started after the scores of the first three were known" **weakens no sentence of the page.** Five worlds were fixed before any run, the plan said the number of worlds is the one thing never cut, and five were run; every arm of the main table ran in all five, so none of the five-world ratios is touched by the order of the batches. The one claim it bears on is the deeper branch's 0.73 (0.57 to 0.95) for the second-order term, whose three scores (0.02312, 0.02367, 0.02552) were in hand when the arm was dropped from the last two worlds. The page already labels that line "three worlds", gives the interval and says no reason was tested, so a reader can weigh it; I note below the one clause that would make the weighing complete.

### The two additions

- **Batches and learning rates.** The note under the Omniglot table now says "K-FAC and plain steps were allowed larger batches and learning rates than the others." It does stand in the paper where the author says: appendix E, in the paragraph that ends immediately before table 2 — "we allow SGD and KFAC to use 4x larger batch sizes, enabling 10x larger learning rates" — and table 2's own caption repeats it in its second footnote ("No meta-training, but 10x larger learning rates"). The page's wording is accurate and does not overstate the multiples. The addition is an improvement: it is the condition that makes K-FAC's 56.0 readable.
- **The line removed from `check_claims.py`.** The guard's pump mean is 1.55406718; `%.2f` gives 1.55 with the old `− 0.001` (1.55306718) and 1.55 without it. The subtraction could only ever have changed the printed figure for a value in [1.5550, 1.5560), which this is not. The removal changes nothing, and the checker now reads what the page says.

### Regressions

- `check_claims.py` on a plain Windows PowerShell console: **46 statements agree**, no encoding trouble; it reruns `two_valves.py`, `try_street.py` and `summary.py` against their saved output. `practice/check_practice.py` still gives faulty [False, False], repaired [True, True], T-alone [False, True], overwrite-alone [True, False].
- All **30** raw-byte SHA-256 values in `ledger-row-proposal.json` recomputed and equal.
- Six geometries, including the two the author did not repeat — **1280/32 and 768/16** — plus 1280/16, 768/32, 390/32 and 390/16 (`r2out/r2.log`): no page overflow, nothing scrolling sideways outside code and KaTeX, no clipped leaf text, no label outside its drawing, smallest drawing label 14.40 px (14.77 at 390/32, 28.80 at 1280/32), every control-to-target gap far inside the rule (largest 576 px at 390 against 844), and no console or page errors anywhere. The tables stay grids at 1280/32, 1280/16, 768/16 and 390/16, and fall back to labelled cards at 768/32 and 390/32; I looked at the four-column discomfort table as cards at 390/32 and every value is named by its own heading.
- The labs, driven through the page: **663** states of `BoxLab` (three wishes × every slider step of both dials), **22** of `ForeignLab`, **360** of `CurveLab` — 1,045 in all, none showing NaN, undefined, null or a negative zero. Spot values are right: the exact box (own 8/12, other −4/12) gives "4.50 → 0.00 … One step is enough, whatever the wish" with one dial warming its own floor by 1.00 and the other by 0.00, which agrees with the redrawn figure; the half-and-half state of `ForeignLab` gives 4.50, 2.88, 1.84, 1.18, 0.75, exactly the plain-step walk of section 2, which is what "the box is one plain step again" claims; the weak-pump end gives 4.50, 146, 9,217, matching section 4; and `CurveLab` now shows world 421's own means (0.0407, 0.0174, 0.0152, 0.0128, 0.0049).
- No practice answer appears before section 8 (I searched for every answer string of practices 1 to 4), no process or revision word in any topic file, `node scripts/find-jsx-comma-text.mjs` clean on all four .jsx files, and `warped-reader.css` still balanced (49/49).

### Remarks (binding nobody)

1. One clause would finish the clock story: that the three scores of the full local target were already known when the last two worlds were started without it. The direction is conservative — the interval stayed wide rather than narrowing — but the reader should not have to piece it together from the provenance.
2. `BoxLab` at own 0 and other 0 says "One direction never gets better". With the zero box nothing moves at all, so "Neither direction gets better" would be exact. The same state also prints "One new dial warms its own floor by 0.00 degrees", which makes it plain enough.
3. "sends 1 house in 100 back" rounds 0.875% up; "fewer than 1 house in 100" would be exact.


## After round 2 (editor)

All three remarks are done: the page says that the full target had three scores in hand when the last two worlds were started without it, "fewer than 1 house in 100", and the zero-box lab state now reads "Neither direction gets better."

## Re-review on the current model (26 Dec 2026)

**NOT ACCEPTED: two small blocking points.** Everything else holds. Each fix is one sentence or one line. I did this review fresh and did not take earlier conclusions as given.

Server `http://localhost:7707` (dist-review-rewarp, build started 2026-12-26 16:23:58). Every topic source is older than that build: `warpgrad.jsx` and `WarpedLabs.jsx` 10:11, `WarpedFigures.jsx` 09:14, programs and results 07:11 to 09:14.

### Blocking

1. **Deeper branch of section 5, "Training through the whole walk of ten steps was better than either."** This holds against the cheaper local target: 1.69 times its error (1.54 to 1.86), five worlds. Against the full local target, the walk leads in all three shared worlds (0.0174, 0.0212, 0.0196 against 0.0231, 0.0237, 0.0255). But the interval is through/full 0.80 (0.63 to 1.02), which holds 1, so by the shared rules that comparison is not settled. `check_claims.py` does not test this sentence. **Fix:** "Training through the whole walk of ten steps was clearly better than the cheaper target, and ahead of the full one in all three worlds; with three worlds that last comparison is not settled (0.80, 0.63 to 1.02)." Also add a check for it.
2. **Process words in a shipped file, `public/learn-code/warped-steps/data-provenance.md`.** The page links to this file. It contains "A reviewer of the design had found better ones (about .57)" and "The frozen plan allowed this cut". **Fix:** "Searches made while designing, on other streets, had found better ones (about .57)." and "The plan, fixed before the runs, allowed this cut". (`test_curves_net.py` writes "FROZEN place" in the sense of fixed places in the maths. That file is hashed and the word is about the subject, so leave it.)

### Minors (exact replacements)

1. Section 4: the box is ahead by a small settled margin with one plan (0.97, 0.96 to 0.98), inside the draw band fixed beforehand. "Learning the turn is worth nothing extra here." → "Learning the turn is worth little extra here."
2. Deeper branch: "the interval below stayed wide either way" → "the interval above stayed wide either way" (the interval comes earlier in the same paragraph).
3. Practice 2 solution: "The factor 1/3 would bring the second part to 1 and the first to 0.25." → "The factor 1/3 would bring the two sharpnesses to 1 and 0.25: the second part then vanishes in one step, the first keeps 75% each time." (Before this sentence, numbers like 0.25 were multipliers, so a reader can misread it.)
4. Section 6, first rung of the ladder: the strongest rival from the ordinary start is momentum, not plain steps. After "0.48 (0.42 to 0.56)" add "; against momentum, the best plain way here, 0.57 (0.50 to 0.65)."
5. Section 6 table, heading "Middle house (median)": the values are the mean of the five worlds' medians (the pooled median differs in the fourth decimal, e.g. 0.0196 against 0.0194). Heading → "Middle house (median, mean of five worlds)".
6. Section 7: "version" is on the process-word list, though here it means a variant of the method. "in the version called Warp-Leap" → "in the form called Warp-Leap"; "That version was built" → "That form was built".
7. `BoxLab` at own 12, other 8: at 390/32 the readout "82,170,781,731,127,230" breaks inside the number. Show values from a million upwards as "8.2 × 10¹⁶" (as `ForeignLab` does with "m"), or put `<wbr>` after the commas.
8. "sharpness" appears in the `two_valves.py` output and the `ForeignLab` label but is never defined in prose. In section 2, after "9 along (1,1) and 1 along (1,−1)", add "(we also call them sharpnesses)".
9. K-FAC appears in section 7 without a gloss. Add after "But K-FAC knows only the new task": "(K-FAC computes a curvature correction for each layer from the task itself; see Second-Order Methods)". Likewise link "inverse Fisher matrix" in the deeper branch to that lesson.
10. No ordinary library route is named. Add one sentence in section 5 naming a library implementation of T-nets, WarpGrad or Meta-Curvature, checked against its own documentation and labelled "not run here", or link the libraries lesson (meta-learning-libraries) once it exists.

### What I checked

- **Numbers** (my own program, `recompute.py` in my scratch folder; log10 ratios, t intervals with 9, 4 and 2 degrees of freedom), recomputed from `streets.json`, `pacing.json` and `curves-42*.json`. All agree with the page:
  - Section 4 table: every cell.
  - Ratios: 0.33 (0.32–0.34) and 0.34 (0.34–0.35); draws 0.97 (0.96–0.98) and 1.00 (0.99–1.01); exact plans 1–3%, learning on 2–3%.
  - No noise and all rooms alike: 0.133, 0.110, 1.17 (0.96–1.42); 0.23, 0.17, 0.16.
  - Pacing: 55, 16.5, 4.3, 1 and about 1,900.
  - Weak pump: 4.19, 0.94, both boxes about 10¹³. Worse after the first evening: 88% and 93%. Medians: 8,929 then 14.1 million. Every house worse on every evening.
  - Guard: limits 20 × 9 and 50; 0.378, 0.875%, 1.554; costs ×1.01 and ×1.91. Test in advance: 0% and 100%.
  - Momentum at 0.1 in 19 of 20 searches.
  - Network table, means and medians; 0.483; 0.154 and 2 capped houses.
  - Ladder: 0.48, 0.81, 0.81, 0.89, 0.91, 0.40; median 0.58 (0.51–0.67); means not settled (0.43, 0.17–1.11); 0.73 (0.57–0.95); 2.5 to 5.2; clock 125.5 s; 337 weights, 24,000 and 6,400 houses.
  - Hand cases by hand: 0.12 and 39%; the valve walk 0.6, −0.36, 0.02, −0.59; the learning step to (1/9)[[5,−4],[−4,5]]; dial coordinates GT = I.
- **Rivals.** Measured curvature, learned start, start with block steps, and no network are named unsoftened in the opening, sections 4, 6 and 7, the closing table and Readiness. List ends in the network: momentum is bounded below by plain steps (stated); the curvature damping and step factors are inside their lists. In the houses, the damping edge was settled by the round-1 rerun.
- **Sources** (page images of arXiv 1909.00025v2, pp. 8, 21 and 22, rendered from the paper):
  - Table 1: 52.3/48.7/51.7, and Omniglot "20-way 100-shot".
  - Table 2: whole rows at 1 and 25, the "test error" caption and the "10x larger learning rates" footnote.
  - Table 3: 84.4 ± 1.7 / 83.1 ± 2.7.
  - Table 4: 58.2 / 68.0 / 81.3.
  - Text facts, from the extracted paper text: appendix G's Fisher conclusion (WarpGrad's geometry is far from the Fisher matrix's); Meta-Curvature does not force a positive semi-definite matrix (sec. 3.1); Lee and Choi's mask and subspace.
  - No document was refused.
- **Teaching.**
  - Terms are defined before use, apart from minors 8 and 9.
  - The structure follows the skill: opening with prerequisites, route note, story, figure before walk-through, statement box, FlowCheck, six practices with hints and solutions, Further learning, references, Readiness.
  - The closing table uses no term that only the deeper branch explains.
  - The borders with MAML, ANIL/Meta-SGD, iMAML, Learned Optimizers and Second-Order Methods are kept by links, not re-taught.
  - Detailed enough for its row, apart from minor 10.
- **Practices.** 1 to 4 solved by me. `check_practice.py` gives faulty [False, False], repaired [True, True], each single fault failing only its own test. Leak scan of the answer strings against the body, the drawing and lab sources, every reachable lab state, the programs and the public files: no leaks.
- **Labs.**
  - `BoxLab`: P = TTᵀ, near/far and both sharpnesses re-derived.
  - `ForeignLab`: re-derived (4.50, 146, 9,217, 0.6 m, 37.7 m at the default state).
  - `CurveLab`: against the saved per-house errors, largest gap 3.2e-4.
  - All 1,045 states driven at each of the four geometries: no bad tokens, no labels outside their drawing, no clashes, no lines through labels.
- **Layout.** Real browser default font via a persistent Edge profile (root font confirmed 32 px and 16 px), one size per call through `browser.sh`, at 390/32, 768/32, 1280/32 and 1280/16.
  - No page overflow and no sideways scrolling.
  - Smallest drawing label 14.77 px at 390/32.
  - The elementFromPoint test is clean. Its one hit at 768/32 was the sticky site header passing over a tall drawing during scrolling, not a fault.
  - Largest control gap: 613 px against 844.
  - All 13 hints, solutions and FlowCheck open; no console errors.
  - Tables are cards at 390/32 and tables elsewhere.
  - I LOOKED at all 13 drawings and lab extremes on contact sheets at all four geometries. Only minor 7 found.
- **Checker, hashes, paths.** `check_claims.py`: 46 statements agree. Two mutated copies of the page (0.73 → 0.74; 1.55 → 1.56) each make it FAIL on the right statement. All 30 ledger SHA-256 hashes are equal. No local paths or user names in the shipped files. `find-jsx-comma-text.mjs` is clean. `warped-reader.css` has balanced braces (49/49).

### Not checked

- The Lee and Choi and Meta-Curvature tables as page images (the page quotes no number from them).
- `summary.py`'s "98% / 60%" of the box: checked only through the checker's rerun of `summary.py` against its saved output, not recomputed by me.
- Full-site build, `npm run check:*`, git state.

## Corrections (re-review)

Every item of the re-review is done as worded. No new runs; the checks used well under one processor minute.

**Blocking**
- **B1.** The deeper-branch sentence now reads: "Training through the whole walk of ten steps was clearly better than the cheaper target, and ahead of the full one in all three worlds; with three worlds that last comparison is not settled (0.80, 0.63 to 1.02)." `check_claims.py` gains a check for it. The check derives the printed ratio and interval from the saved per-world errors, and asserts four things: three shared worlds; the walk/cheaper interval below 1; the walk/full interval containing 1; the walk lower in each of the three worlds. A mutated copy of the page (1.02 → 1.03) makes it FAIL on "walk / local".
- **B2.** `public/learn-code/warped-steps/data-provenance.md` now reads "Searches made while designing, on other streets, had found better ones (about .57)." and "The plan, fixed before the runs, allowed this cut". A scan of the topic, the labs, the public `.md` and `.txt` files finds no review, coordinator, version, first author, frozen plan, Users or AppData. `test_curves_net.py` is left alone, as ruled.

**Minors**
1. "Learning the turn is worth little extra here."
2. "the interval above stayed wide either way".
3. Practice 2 solution: "The factor 1/3 would bring the two sharpnesses to 1 and 0.25: the second part then vanishes in one step, the first keeps 75% each time."
4. Ladder, first rung: "; against momentum, the best plain way here, 0.57 (0.50 to 0.65)." This line also gets a new check, which derives the ratio and interval from the saved errors and asserts that momentum's mean is below plain steps' and that the interval stays below 1. A mutated copy (0.65 → 0.66) makes it FAIL on "fixed / momentum".
5. Table heading: "Middle house (median, mean of five worlds)". The existing check still matches the row cells.
6. "in the form called Warp-Leap", "That form was built".
7. `BoxLab`: values from a million upwards now show as "8.2 × 10¹⁶", with non-breaking spaces around ×. At own 12, other 8 the readout is "4.50 → 1,298 → 746,497 → 4.3 × 10⁸, after six 8.2 × 10¹⁶". At 390/32 and at 1280/16, no number in the readout breaks across lines (range-rect test). I looked at the 390/32 picture of the lab.
8. Section 2: "9 along (1,1) and 1 along (1,−1) (we also call them sharpnesses)."
9. Section 7: "But K-FAC knows only the new task (K-FAC computes a curvature correction for each layer from the task itself; see Second-Order Methods)." The lesson name is a link. In the deeper branch, "inverse Fisher matrix" now links to the same lesson.
10. The learn2learn documentation for `learn2learn.optim` (https://learn2learn.net/docs/learn2learn.optim/) was opened once. It confirms that `MetaCurvatureTransform` "Implements the Meta-Curvature transform of Park and Oliva, 2019". Section 5 now ends the Meta-Curvature paragraph with: "The library learn2learn offers it ready-made as `MetaCurvatureTransform` in `learn2learn.optim` (its documentation); not run here." That page names neither WarpGrad nor T-nets, so no library is named for those two.

**Checks**
- `check_claims.py`: 48 statements agree (46 plus the two new ones). Both mutations fail as above.
- `check_practice.py`: faulty [False, False], repaired [True, True], each single fault failing only its own test.
- `find-jsx-comma-text.mjs` is clean on `warpgrad.jsx`.
- `npm run check:content` passes.
- The lesson was built with `build-one-lesson.mjs` (dist-warpgrad, port 7720) and rebuilt once after the non-breaking-space fix. `browser_check.cjs` was run, one size per call through `browser.sh`, at 390/32 and 1280/16:
  - root font confirmed 32 px and 16 px, page width equal to the window;
  - 10 figures and 282 lab states driven, page errors 0;
  - largest control gaps 570 px against 844 and 426 px against 900;
  - only code blocks scroll sideways, as before.
  - One console line at 1280/16, "ERR_INTERNET_DISCONNECTED", came from a network outage during that call. It is not a page fault.
- The server was stopped by its pid and `dist-warpgrad` was deleted.
- `ledger-row-proposal.json` was regenerated (30 files).

**Not done:** 768/32 and 1280/32 were not run again (queue length). The changes are one-line text edits and the BoxLab number format.

## Recheck after re-review corrections

**STANDS.** Both blocking points and all ten minors are closed as worded, and I found no regression.

Server `http://localhost:7707` (dist-review-rewarp, build started 2026-12-26 18:23:31; chunk `warpgrad-CMroKEvv.js` written 18:23:57). The chunk contains the corrected text. Every changed source is older than the build: `warpgrad.jsx` 17:28, `WarpedLabs.jsx` 17:39, `data-provenance.md` 17:26, `check_claims.py` 17:27.

- **B1, closed.** The sentence now reads exactly as required. Its numbers (0.80, 0.63 to 1.02; 1.69 against the cheaper target; ahead in all three worlds) agree with my re-review computation. `check_claims.py` gives 48 statements agree. My own mutated copy (1.02 → 1.01) makes it FAIL on "walk / local".
- **B2, closed.** `data-provenance.md` carries the two replacement sentences. A grep for review, frozen, version, coordinator, Users and AppData finds nothing.
- **Minors 1 to 6, 8 and 9, closed.** Each stands at its place with the given text. Minor 4 adds 0.57 (0.50 to 0.65), as I computed. My mutated copy (0.57 → 0.58) makes the checker FAIL on "fixed / momentum".
- **Minor 7, closed.** BoxLab at 390 px with a real 32 px default font (persistent Edge profile, one call through `browser.sh`):
  - all 663 states driven;
  - no number in the readout splits across lines (range-rect test);
  - no bad tokens and no errors;
  - at own 12, other 8 the readout is "4.50 → 1,298 → 746,497 → 4.3 × 10⁸, after six 8.2 × 10¹⁶", which is right for 429,981,697 and 82,170,781,731,127,230;
  - I looked at the picture.

  `ForeignLab` keeps its own "m" format for values from 100,000 upwards, so it is unaffected.
- **Minor 10, closed.** I opened https://learn2learn.net/docs/learn2learn.optim/ once. It documents `MetaCurvatureTransform`, "Implements the Meta-Curvature transform of Park and Oliva, 2019". It names neither WarpGrad, warped gradient descent, T-net nor MT-net. Its transforms are ModuleTransform, KroneckerTransform and MetaCurvatureTransform. So the page's sentence is correct, and no library is named for WarpGrad or T-nets.
- **Hashes and scans.** All 30 raw-byte SHA-256 values in `ledger-row-proposal.json` recomputed and equal. `find-jsx-comma-text.mjs` is clean on `warpgrad.jsx` and `WarpedLabs.jsx`.

One remark, binding nobody: "1 along (1,−1) (we also call them sharpnesses). (Eigenvalues & Eigenvectors …)" puts two brackets side by side. "…and 1 along (1,−1); we also call them sharpnesses." would read more smoothly.

Not rechecked: 768/32, 1280/32 and 1280/16. The changes since my full pass are one-line text edits and the BoxLab number format, which I checked at its narrowest geometry.

## After recheck (editor)
Applied the recheck minor(s) by exact replacement; check_claims.py rerun and passing. Accepted.
