# Review record: Graph Neural Network-Based Meta-Learning

## Author record

**Question and answer.** Does it help to let all unnamed things on a card talk before naming any, and when is that a fair exam? Yes with one named example of each kind and helpers of the same kinds; little with five; and only if the use looks like the exam. The plan, its success lines and the limit on computing time stand in `research.md`, written before the final runs.

**Success lines.**

| Line | Result | Met |
|---|---|---|
| F1 renewed minus average at 1 named, 15 of each: above 6; at 5 named below 3 | +11.5 ± 0.7; +1.7 ± 0.4 | yes |
| F2 equal totals only at 1 of each: above 6, larger than at 15 of each; one name each within 2 points | +10.3 ± 2.4; larger by 7.3 ± 2.5; 0.1 ± 0.2 apart | yes |
| F3 told equal below the average by more than 10 on uneven, very uneven, one kind; careful never more than 2 below; tied settings more than 10 apart on one kind | −15.1, −22.3, −65.4; lowest −0.7; 31.9 to 91.0 | yes |
| F4 other drawings bring at least half of the gain; strangers push below the average | 7.9 and 6.9 against 7.4 and 6.8; −20.5 and −6.2 | yes |
| F5 batch average below 40% on one kind | 25.4 | yes |
| F6 open ears minus deaf copy at 20 of each: mean above 5, interval above 0 | +10.6 ± 2.6 (10: +6.9 ± 2.0; 5: +2.6 ± 2.9; 1: −6.0 ± 4.5) | yes |

**The 13 changes of the design review.** All applied: two reasons for piece 5 in text and lab; "equal totals only" with the columns "Sees" and "Told"; network only on puzzles, searched rates for both copies, "deaf copy"; "side by side" as printed rival; both settings printed where nine tie; paper and program of Kim et al. as dated facts; exams with one and six of each for the batch average; nine sections and one deeper part; "counted" in one table; practice 4 replaced.

**Where simple rivals win.** Opening, sections 4 to 6 and 8, answer, closing table and Readiness name them: renewed averages, careful, label spreading on signs; elimination with one of each; "side by side" on the puzzles.

**Changed after the plan, with reasons.** (1) The vote with five named examples used tau .1 without a search in the first final runs. Its six settings were then searched on worlds 1290 and 1291 and only the vote was scored again; the unsearched scores were removed from the final files (94.7 to 95.2 became 95.5 to 96.3). With one named example the vote gives the same answers as the average. (2) The page prints both settings of the rule that is told equal numbers.

**Sources.** Read on 26 December 2026 through a tool that extracts web pages, not in print. Printed numbers opened a second time at the start of stage 2: Garcia and Bruna table 2; Liu et al. table 1; Kim et al. table 1a, section 4.2 and the program at commit 205fa80; Nichol et al. table 1; Bronskill et al. table 1; Veilleux et al. table 1 and the quoted sentence; Dhillon et al. table 1. How the descriptions under the plain label spreading of Liu et al. were trained was not found, and the page says so.

**Computing time.** About 32 of 34 allowed minutes; the raise from 30 was asked for before the network runs. Step sizes .001, .003, .01 for both copies; .01 was best and at the edge, .03 was added for both and was worse; .01 used. Split and reasons in `data-provenance.md`.

**Checks.** `test_rules.py`, `check_claims.py`, `check_practice.py`, `check:content` and `check:repository` were run; `check_claims.py` compares all 728 states of the mixture lab and 369 of the lamp lab with the shipped rules. `check_page.mjs` at 390, 768 and 1280 px with 16 and 32 px: no overflow, overlap, scrolling equation or console error in any lab state; every drawing looked at. After these runs the mixture lab got a lower drawing and shorter button names, because at 768 px with 32 px its drawing and reading did not fit in 844 px; 390/32 was run again after the first of these changes, 768/32 and 390/16 after both. With reduced motion the labs stand still; the arrow keys move the sliders. All link ids are published lessons.

---

## Closure (26 December 2026, round 1, independent closure reviewer)

**ACCEPT.** No blocking defect. Minors below; one cross-lesson item for the coordinator.

**Build and freshness.** Reviewed on `http://localhost:7667` (dist-review-graphmeta, build started 2026-12-26 08:39:57). No topic source is newer than the build start (newest: `graph-meta.jsx` and `GmLabs.jsx`, 08:31:55). Programmes are served (`/learn-code/graph-meta/table.py` 200).

**Hashes.** All 46 files in `ledger-row-proposal.json` match their raw-byte SHA-256. No file in `public/learn-code/graph-meta/` is missing from the ledger.

**Numbers, recomputed from the saved runs by my own scripts (not `make_results.py`).** Every entry of `right`, `gain`, `extra`, `tied`, `whose`, `whose gain`, `floors`, `puzzle`, `puzzle gain`, `ears`, `ears gain`, `ears − spreading / − side by side / − piece by piece`, `side by side − spreading` reproduces from `runs/*.json` with 95% t intervals of paired differences: 0 mismatches. The six success lines hold as printed: F1 +11.5 ± 0.7 and +1.7 ± 0.4; F2 +10.3 ± 2.4, larger by 7.3 ± 2.5, one-to-one within 0.1 ± 0.2; F3 −15.1 / −22.3 / −65.4, careful lowest −0.7, nine tied settings 31.9 % to 91.0 % on one kind (96.2 to 96.7 on the usual exam); F4 7.9 / 6.9 against 7.4 / 6.8, strangers −20.5 / −6.2; F5 25.4 %; F6 +10.6 ± 2.6, +6.9 ± 2.0, +2.6 ± 2.9, −6.0 ± 4.5.

**The three sentences I was asked to test.**
1. *The centre.* One plain answer is given in the opening paragraph (visible prose, not a deeper part) and again in section 9, and the condition "only if arrival, mixture and strangers look like the exam" is carried in section 5 (strangers), section 6 and 8 (mixture), section 9 (the four-point list and the Beware column of the closing table) and the Readiness line.
2. *Told "equal numbers" collapses, and tied settings scatter.* Confirmed, and stronger than the page claims: over the WHOLE 20-setting grid in `runs/tuning.json`, "renewed, told equal" beats the plain average on 0 of 20 settings for *very uneven* and *one kind* and 1 of 20 for *uneven*; "equal totals only" on 0 of 5 for all three. So the collapse is not one bad setting. The page does not use that knowledge in its own recommendation: the rule it recommends ("careful", tau 0.1, weight 0.3) is the setting chosen on the mean of six mixtures, its *Told* column correctly reads "nothing", and section 6 states the quieter-way-to-be-told point before recommending it.
3. *The network loses.* `ears − spreading` is −8.1 ± 3.6 at 20 of each and −2.1 ± 1.7 at 10 (both intervals exclude 0), and "side by side" has the best mean at every size (77.6, 87.8, 88.3, 88.5 against the network's 60.9, 70.2, 74.9, 78.1), significantly so at each (`ears − side by side` −16.7 ± 4.9, −17.7 ± 3.9, −13.4 ± 2.2, −10.4 ± 3.7). Said plainly in the opening ("the small graph network that we trained did not beat the best of them"), in section 4 at every size, in the answer, in the closing table (rows 6 and 7) and in the Readiness line. Not softened.

**Equal treatment of the arms.** `ears.py` builds one stack whose second half starts as a copy of the first (`w.repeat(2,1,1)`), with the same practice cards and steps; only `silent[deaf,:,:,N:]` differs; each copy carries its own step size. The step-size search covered .001/.003/.01/.03 for both copies (means open 66.9, 68.7, 70.7, 67.0; deaf 63.7, 66.4, 67.8, 65.5), so .01 is not at an edge. The network and the untrained rules are scored on identical exam cards (`default_rng([seed,7,j])` in both `ears.py` and `puzzles.py final`). The late vote search chose tau 0.4, inside its list, and it restores parity rather than breaking it (the vote was the one rival that had been left unsearched). Best values still at a list edge: renewed best-on-usual (tau 0.025, weight 3) sits in a corner of its grid, the puzzle renewed setting at the weakest weight (.03) and tau 10, "renewed, told equal" and "counted" at the smallest value of one dial. All are recorded in `data-provenance.md`, and in each case the search direction leads towards a rule already printed in the table (the plain average) or towards the exam on which that rule is already best, so no conclusion rests on the edge.

**Labs.** `check_claims.py` runs on a plain Windows console (PowerShell) and passes: 728 mixture-lab tables and 369 lamp states agree with the shipped rules to 3.3e-16, and `make_results.build() == graph-meta-results.js`. I confirmed the state counts independently (9·9·9 − 1 = 728; 9 × 41 = 369). `table.py` rerun here is byte-identical to `table.stdout.txt`. `test_rules.py` and `test_linear_map.py` pass.

**Practice.** All eight solved independently (by hand and with `check_practice.py`): 1 (B; 12 / 20.5 then 13 / 22; 12 / 18, stays B), 2 (both Ada; 13 against 6, so p is Ben's; 0 and 1 errors), 3 (0.595, 0.269), 4 (border 5, all right; mean 6.5, the 6 flips; between 3 and 6), 7 (2,450; 4,400; level at 90, dearer above). 5, 6, 8 are judgement and their solutions are sound. The D1 edge table (0.40/0.727, 0.10/0.222, 0.766; 0.15/0.273, 0.35/0.778, 0.260) recomputes exactly. No leak: searching the body, every drawing label, every lab readout and caption, the programmes and their outputs for each practice answer found nothing; no "Practice N" preset, no graded gate.

**Sources, opened again at the papers (ar5iv HTML of the authors' own LaTeX, and the GitHub API for the commit).** Garcia and Bruna: 46.61/65.77 and 50.33/66.41 (table 2), "We will focus in the case t=1" (section 3), node = embedding with one-hot or uniform label, edge = MLP on the absolute difference with a row softmax — all confirmed. Liu et al.: label propagation 52.31/68.18 and TPN 53.75/69.43 (table 1), Proto 46.14/65.77 and 49.42/68.20, query number 15 — confirmed; **and the paper does not say how the plain label-propagation row's embedding was trained, so the page's "we did not find in the paper" is true.** Kim et al.: "15 queries for each of 5 classes" (section 4.2) and 66.85 / 76.37 in **table 1a** — confirmed, and the page cites table 1a. The released code at commit 205fa80 sets `num_queries = tt.arg.num_ways_train * 1` in training and `num_ways_test * 1` in evaluation — confirmed; the commit is dated 2019-06-24, so "commit 205fa80 of June 2019" is right, and the page draws no conclusion from the disagreement. Nichol et al.: 62.74 is Reptile, 65.99 Reptile + Transduction, 63.11 MAML + Transduction (second order) — the page's "seen" column labels each correctly. Bronskill et al.: 98.4 / 21.6 / 21.6 and 45.5 / 26.9 / 26.9 are the **TBN** column, which is what the page describes ("MAML and batch statistics"). Veilleux et al.: 60.1 (↓16.8), 67.3 (↓4.5), SimpleShot 63.0, 75 queries, and the quoted sentence — confirmed. Dhillon et al.: 59.62 → 68.11 and 79.93 → 80.36, WRN-28-10 (train + val), table 1 — confirmed.

**Borders.** Message passing, label spreading's formula, k-means, GMM/EM, Sinkhorn and batch normalisation are each one sentence plus a link, nothing re-derived. M9 keeps the vote, M10 the class averages, M11 the learned score, M2 that peeking exists, M4 how the leak is prevented in training. All 12 topic links resolve to lessons whose navigation status is `published`; all nine external links are correct.

**Rendering.** My own tool, direct load of the topic URL, at 390 / 768 / 1280 px with a real 32 px default font and at 390 / 768 / 1280 with 16 px, after `document.fonts.ready` plus a wait for late fonts, with every `details` opened. Checked: page overflow; sideways scrolling of figures, tables and labs; equation scrolling; KaTeX errors; clipped and over-wide text; drawing labels measured in *rendered* pixels (style size × the scale that `max-width: 100%` applies), labels outside their drawing, label-on-label, lines and filled shapes through labels; and the control-distance gap rule (control to the nearest edge of every drawing, readout, key and table it changes, against 844 / 1024 / 900). Swept: the rounds lab over both ways × both "9 and 10" settings × every round 0–5 × the middle piece from 2 to 8 in steps of 0.5; the mixture lab over all three rules × every integer of each slider with the others at both ends; the lamp lab over all nine Harbour counts × the light from 0 to 4. **Result: no finding at any size, every gap 0, no console error.** Drawings looked at as images at all four combinations. The one detector hit was at 1280/16 only — the paragraph "The class average takes two rounds…" reports `scrollWidth` one or two pixels over `clientWidth`, the usual inline-KaTeX strut; nothing crosses the column edge and there is no page overflow, so it is cosmetic. `gm-reader.css` has balanced braces (46/46) and no `@container`/`@media` block; `scripts/find-jsx-comma-text.mjs` is clean; a scan for JSX line-break run-ons (closing inline tag then a word, or a word then an inline tag) found none.

**Reduced motion and keys.** Verified in the source rather than in a second browser run (the queue was long): `useStart` does not observe when `prefers-reduced-motion: reduce` matches, and every control handler sets `playing` to `!calm()`, so no lab moves by itself; the Play button remains available on demand. All sliders are native `input[type=range]`, so the arrow keys move them.

**Words and shipped files.** No practice leak, no "recorded / retained / original / revised / supplied / fixture / witness / canonical / historical" in learner-facing text (the only hit is an assertion message inside the shared `test_glyphs.py`), no internal ids or `<lesson-id>-example-NN` names, no green or olive (the palette is blue, amber, rose, violet, pink on charcoal), no raw TeX outside `<Math>`/`<Equation>`, no literal undefined/NaN/Infinity in the rendered text, and no local path or user name in any shipped topic file.

### Minors (none blocks)

1. `src/learn/data/topics/relation.jsx` line 211 still reads "A lesson on Graph Neural Network-Based Meta-Learning **is planned**", while this lesson is registered `published` and that very sentence links to it. Not this lesson's file; it belongs to the M11 repair. The other two neighbours (`few-shot.jsx` line 191, `matching.jsx` line 239) read correctly.
2. Short route. The route line sends a first reader through 1, 2, 3, 5, 6, 9, but section 9 uses "piece by piece" and "the shaded puzzles", both defined only in section 4, and the Readiness line uses "a statistic of the batch", explained only in section 7 — `research.md` section 4 promised that one would be "said in words" in section 9. A clause each would close it.
3. Section 5's table heading "Counting fully (tau 0.025, weight 3)". Section 3 teaches that the weight is how much a loose thing counts against a known one (0.3 against 1), so weight 3 counts it three times as much, not "fully". The setting is printed, but the name misleads.
4. The mixture lab's table says on the page only "This table is made up". `data-provenance.md` adds that it was "drawn at random until the table showed what the measured tables show". A reader who does not open the provenance file cannot tell that the demonstration was selected to show the effect; half a clause on the page would fix it.
5. `data-provenance.md` says the shaded-puzzle drawing "shows one card of a tuning seed". `make_results.card()` draws it with `np.random.default_rng([500, 20])`, which is neither tuning seed 1 or 2 nor a final seed; it is a separate seed used only for the drawing, and the card is the one whose three scores lie nearest to their means over those 200 cards.
6. `data-provenance.md` says "'Side by side' and 'piece by piece' have no setting". `side_by_side` has no numeric dial, but its normalisation (dividing by the spread of the loose pieces rather than of all pieces) was chosen after seeing scores (80.8 against 72.5, `research.md` frozen plan). The choice favours the rival that beats our own network, so it is the conservative direction, but "no setting" overstates it.
7. The frozen plan said the page would state that the puzzle renewed setting sat at the weakest weight ("which is nearly the plain average"); that sentence is in `data-provenance.md` only.
8. Section 8: "SimpleShot … stood at 63.0% in both" is one printed value in Veilleux et al.'s table, not two measurements; the parenthetical explains the derivation for the two pairs but not for this row.
9. The program link points at `github.com/khy0809/fewshot-egnn`; the repository has since been renamed to `jmkim0309/fewshot-egnn`. GitHub redirects, so the link works.

### Not checked

- The papers were read as ar5iv HTML (the authors' own LaTeX rendered), not as PDF page images; the tables quoted were read there.
- `signs.py` and `puzzles.py` were not rerun to reproduce the saved scores (about a minute per world to describe); `test_rules.py` validating the rules against slow versions, plus the exact agreement of `graph-meta-results.js` with `runs/*.json`, was taken as sufficient.
- Reduced motion was verified in the source, not in a browser (see above).
- `check:content`, `check:repository`, the full site build and the aggregate Learn pages were left to the coordinator.


## After round 1 (editor)

Minors 2, 3, 4, 8 and 9 are done: Readiness now explains "a statistic of the batch" and "the shaded puzzles" in words, the section 5 heading says "counting ten times as much", the mixture lab says on the page that tables were drawn until one showed the effect, SimpleShot is given as one printed value, and the program link uses the current owner name. Minors 5, 6 and 7 stay in data-provenance.md; minor 1 belongs to relation.jsx and goes to that lesson.


## Re-review on Opus 5.5 (round 1)

26 December 2026. A full fresh closure review, as if round 1. I did not rely on the earlier closure. Review copy `http://localhost:7737` (dist-rr-gnnmeta, build started 2026-12-26 19:38:35). All topic sources are older than that build (newest is `graph-meta.jsx`, 09:40:10).

**Verdict: NOT ACCEPTED. Four blocking items. Each one is a small text change or a source check; no new run is needed.**

### Blocking

**B1. Readiness gets a fact wrong.** It says the shaded puzzles are "where pieces of two pictures are mixed in one box (section 4)". Section 4 has **three** pictures, each a long band with no centre. This text came in with the editor's fix of minor 2. Replace it with: "on the shaded puzzles, where three pictures lie as long bands without a centre (section 4), a rule that only knew how the pictures lie; it beat our trained graph network at every size".

**B2. The simple rivals are softened in the opening and in the closing table.** The network lost to "side by side" at every size, and the interval excludes 0 each time: −16.7 ± 4.9, −17.7 ± 3.9, −13.4 ± 2.2, −10.4 ± 3.7. It also lost to label spreading at 10 and 20 pieces (−2.1 ± 1.7, −8.1 ± 3.6), and to piece by piece at 20 (−7.1 ± 3.2).
- Opening: "the small graph network that we trained did not beat the best of them" becomes "the small graph network that we trained lost to the best of them at every size, and to plain label spreading when there were many pieces".
- Closing table, row 6, Beware column: "a rule told only that may win" becomes "on our puzzles a rule told only that won at every equal size (but fell to 37% on one kind)".
- Closing table, row 7, Beware column: append "; on our puzzles it lost to side by side at every size and to label spreading with 10 and 20 pieces".

**B3. Table figures were never checked on a page image.** The author read the papers through a page-reading tool, and the earlier closure read ar5iv HTML. The rule in sm-terms, META round 34 addition, says numbers quoted from a table are checked on the page image or left out. I opened arXiv PDF 1711.04043v3 in the browser pane. It went to page 7 only by URL, its viewer could neither scroll nor change page, and on a fresh load at `#page=8` it drew no page. So I read no table. The figures affected:
- Section 8 table: all nine rows. These come from Garcia and Bruna table 2, Kim et al. table 1a, Nichol et al. table 1 and Liu et al. table 1. The derived 0.64 and 1.25 depend on them.
- Section 7: Bronskill et al. 98.4, 21.6, 45.5 and 26.9.
- Section 8: Veilleux et al. 76.9 to 60.1, 71.8 to 67.3, and 63.0.
- Section 8: Dhillon et al. 59.62 to 68.11 and 79.93 to 80.36.

Fix: check each figure on a page image. Otherwise follow the M30 branch: drop the table-only numbers, keep running text that was read, and say on the page why they were dropped.

**B4. Ties are worded as equalities.** The rule is "not settled", never "no difference". Three places break it:
- Section 6: "gives 94.6%, the same as equal totals (94.5%)". The difference is +0.1 ± 0.2. Replace with "gives 94.6%, level with equal totals (94.5%; the difference, 0.1 ± 0.2 points, is not settled)".
- Section 5: "Other drawings of the same signs serve as well as the questions." The differences are +0.5 ± 0.7 and +0.1 ± 0.4, neither settled. Replace with "Other drawings of the same signs did at least about as well as the questions (0.5 ± 0.7 and 0.1 ± 0.4 points more, not settled)."
- Section 4: "with 5 and with 1 the two cannot be told apart" becomes "with 5 and with 1 the difference is not settled (+1.4 ± 2.4 and −2.5 ± 3.4)".

### Minors (with replacement text)

1. **Section 9, "elimination beats them all".** Elimination ties equal totals (+0.1 ± 0.2) and the renewed rule that is told equal numbers (+0.0 ± 0.1). It beats every rule that is told nothing: +8.5 over renewed, +11.0 over careful, +12.4 over spreading, all settled. Replace with "elimination beats every rule that was told nothing; equal totals, told the same, is level with it".
2. **Label spreading on signs: search edges that `data-provenance.md` does not mention.** The printed "mixed" setting has 10 neighbours, the end of a two-value list. That value was tried only at alpha .8. On the 1-of-each tuning exam the best alpha is .5, also the end of its list (86.4 against 82.1 for the printed setting). The page's comparison "renewed ahead of spreading with equal numbers" still holds with spreading's "usual" setting, so no conclusion changes. Add to the provenance list of choices at the end of a list: "label spreading (10 neighbours, the larger of two values and tried only at alpha .8; with one unnamed drawing of each, alpha .5, the smallest, was best on the tuning worlds)".
3. **Section 5 heading "Counting ten times as much (tau 0.025, weight 3)".** It means ten times as much as careful. Section 3 defines weight against a named example. Replace with "Loose drawings count three times a named one (tau 0.025, weight 3)".
4. **Process word "version".** It appears at page lines 152 and 158 ("the version trained through it", "the careful version") and in `data-provenance.md` ("in the new version", "an earlier version of the program", "*An earlier version* of these puzzles"). Replace with "the rule trained through it", "the careful rule", "in the changed puzzles", "an earlier form of the program", and "*At first* these puzzles were…".
5. **Mixture figure, marks hidden by other marks.** In the 15-of-each row the told-equal diamond (97.6) covers the renewed dot (96.7). At 390/32 the spreading triangle in the one-kind row touches the "100%" tick label. Stagger the marks vertically, or move the tick labels down a few pixels.
6. **Earlier minors 5, 6 and 7 still stand.** These are the drawing's seed, "no setting" for side by side, and the weakest-weight sentence in provenance only. Earlier minor 1 is fixed: relation.jsx line 211 now reads correctly.

### What holds (checked independently)

- **Ledger.** All 46 files in the ledger row match their raw-byte SHA-256. The proposal equals the ledger row, and no bundle file is unlisted.
- **Numbers.** I recomputed them with my own programs from `runs/*.json`, using 95% t intervals of paired differences over 5 worlds or seeds. Every success line holds as printed: F1 +11.5 ± 0.7 and +1.7 ± 0.4; F2 +10.3 ± 2.4, larger by 7.3 ± 2.5, and 0.1 ± 0.2; F3 −15.1, −22.3 and −65.4, careful lowest −0.7, tied settings 31.9 to 91.0; F4 7.9 and 6.9 against 7.4 and 6.8, strangers −20.5 and −6.2; F5 25.4; F6 +10.6 ± 2.6. Every table value and inline number on the page matches, and so do the ranges (45.5 to 83.4, 96.2 to 96.7) and the ordering claims: told equal best with equal numbers (+0.9 ± 0.3); renewed ahead of spreading at every equal size (all settled); careful, spreading and counting above the average on all four exams (all settled); counting best on one kind (+3.1 and +2.1, settled); side by side the best mean at every size (settled). Told-equal settings beat the average in 1, 0 and 0 of 20 on the three uneven exams. The nine tied settings lie within 0.46 points on tuning. The network's step size .01 is inside .001 to .03 for both copies, and the vote's .4 is inside its list.
- **Programs.** `check_claims.py` passes. It can fail: a copy with one changed interval stopped with an AssertionError. `table.py` output equals `table.stdout.txt`.
- **Practice.** I solved all eight by hand: 1 (B; 20.5 and 20.25, then 13 and 22; 18, stays B), 2 (13 against 6), 3 (0.595 and 0.269), 4 (6.5; the 6 changes name; bounds 3 to 6), 7 (2,450, 4,400, level at 90), and the edge table. A grep of page, labs, model, outputs and provenance for each answer found no leak.
- **Labs.** Every state was swept at 390/32 and 1280/16, and at depth 1 at 768/32. Initial readouts match their controls. Control gaps are under one viewport (worst 909 against 1024 at 768/32). There were no console errors, no overflow, no sideways scrolling and no KaTeX errors. `find-jsx-comma-text` is clean.
- **Drawings.** I looked at them as images at 390/32 and 1280/16. The smallest drawing label is 14.8 px at 390/32. elementFromPoint found no label covered anywhere. The line-crossing check reported only each piece's own outline around its letter, and the images show the letter on top.
- **Links and files.** All 12 topic links are in navigation. No local path or user name appears in any shipped file.

### Not checked

- No source figure was read on a page image (see B3). I did not reopen running-text quotations either.
- I did not run the drawings at 1280/32 or 390/16, and the 768/32 sweep was coarse.
- `signs.py`, `puzzles.py` and `ears.py` were not rerun.
- My own processor time was well under 5 minutes. The three browser runs were under 3 minutes of wall time each.


## Corrections (re-review round 1)

26 December 2026, repair author. Every number below was recomputed from `public/learn-code/graph-meta/runs/*.json` with my own script (95% t intervals of paired differences over the five worlds or seeds), not taken from the re-review. All reviewer numbers were right; none had to be corrected. No new run; processor time well under one minute (two `small.sh` calls for the results file and the checker, a few for checks).

### Blocking

- **B1 Readiness.** Now: "on the shaded puzzles, where three pictures lie as long bands without a centre (section 4), a rule that only knew how the pictures lie; it beat our trained graph network at every size, and label spreading beat that network with 10 and 20 pieces of each." (`ears − side by side` −16.7 ± 4.9, −17.7 ± 3.9, −13.4 ± 2.2, −10.4 ± 3.7; `ears − spreading` −2.1 ± 1.7 at 10, −8.1 ± 3.6 at 20.)
- **B2 Opening and closing table.** Opening: "lost to the best of them at every size, and to plain label spreading when there were many pieces". Row 6, Beware: "… on our puzzles a rule told only that won at every equal size (but fell to 37% on one kind)", with 37% computed on the page from `puzzle['one kind']['side by side']` (37.1). Row 7, Beware: "; on our puzzles it lost to side by side at every size and to label spreading with 10 and 20 pieces" appended. Section 9 likewise now says "label spreading did better with 10 and 20 pieces of each … a rule that knew how the pictures lie beat that network at every size" (it said "with 20" and "had the best mean").
- **B3 Table figures on page images.** Each of the seven arXiv PDFs was fetched once from `arxiv.org/pdf/<id>` (all answered 200 with a PDF; nothing refused, no mirror) and the table page rendered with PyMuPDF 1.28.2, already installed, then read as an image (table areas also at 300 dpi). Versions: 1711.04043v3, 1905.01436v1, 1803.02999v3, 1805.10002v5, 2003.03284v2, 2204.11181v1, 1909.02729v5. **Every figure was seen on a page image; none was removed.**
  - Section 8 table, all nine rows: Garcia and Bruna table 2 (page 9): Prototypical Networks 65.77, GNN 66.41 — seen. Kim et al. table 1a (page 6): EGNN 66.85 ("No"), EGNN+Transduction 76.37 — seen; "15 queries for each of 5 classes" in section 4.2 on the same page. Nichol et al. table 1 (page 9): Reptile 62.74, Reptile + Transduction 65.99, MAML + Transduction 63.11 — seen. Liu et al. table 1 (page 8): Label Propagation 68.18, TPN 69.43 — seen. Derived 0.64 (66.41 − 65.77) and 1.25 (69.43 − 68.18) hold.
  - Section 7, Bronskill et al. table 1 (page 8): Omniglot-5-1 TBN 98.4, example 21.6; miniImageNet-5-1 TBN 45.5, example 26.9 — seen. "First-order MAML" (references) is in the running text of section 5.1 / appendix B on page 7.
  - Section 8, Veilleux et al. table 1 (page 8), mini-ImageNet, RN-18, 1-shot: PT-MAP 60.1 (↓16.8), TIM 67.3 (↓4.5), Simpleshot 63.0 — seen, so 76.9 and 71.8 hold. Running text: |Q| fixed to 75 (page 7) and the quoted sentence (page 9).
  - Section 8, Dhillon et al. table 1 (page 6), WRN-28-10 (train + val): fine-tuning 59.62 / 79.93, transductive fine-tuning 68.11 / 80.36 — seen.
  - `data-provenance.md` no longer says the papers were read through a text tool; it says table numbers were checked on images of the arXiv PDF pages.
- **B4 Ties.** Section 6: "gives 94.6%, level with equal totals (94.5%; the difference, 0.1 ± 0.2 points, is not settled)". Section 5: "Other drawings of the same signs did at least about as well as the questions (0.1 ± 0.4 points more for the careful rule and 0.5 ± 0.7 for the other, not settled)"; the reviewer's order (0.5 then 0.1) was usual then mixed, while the table's columns are careful (mixed) then the other (usual), so the page names each. Section 4: "with 5 and with 1 the difference is not settled (network minus label spreading: +1.4 ± 2.4 and −2.5 ± 3.4)". All figures are computed on the page from `graph-meta-results.js`; `make_results.py` now also writes `other drawings - questions | usual / mixed` and `one to one − told / renewed / careful / spread / counted`.

### Minors

1. Section 9: "elimination beats every rule that was told nothing; the rules told “equal numbers” are level with it" (one to one minus renewed +8.5 ± 1.7, careful +11.0 ± 2.4, spreading +12.4 ± 2.0, counting +10.6 ± 2.1, class average +10.4 ± 2.4; minus equal totals +0.1 ± 0.2, minus renewed told equal +0.0 ± 0.1).
2. `data-provenance.md`, choices at the end of a list, adds "label spreading (10 neighbours, the larger of two values and tried only at alpha .8; with one unnamed drawing of each, alpha .5, the smallest, was best on the tuning worlds)". Checked in `runs/tuning.json`: best on 1 of each is tau .2, alpha .5, 5 neighbours at 86.4; the printed "mixed" setting (tau .2, alpha .8, 10 neighbours) 82.1.
3. Section 5 heading: "Loose drawings count three times a named one (tau 0.025, weight 3)".
4. "version": page "the network trained through it" (Liu et al.'s trained row is a network, so "network" rather than "rule") and "the careful rule"; provenance "in the changed puzzles", "an earlier form of the program", "*At first* these puzzles were…". Also the README's "rules against slow versions" became "slow, plain forms of themselves". No "version" left in any shipped topic file.
5. Mixture figure: each rule now has its own lane, 9 units apart (marks 3.4 units), the axis lowered inside each row and the tick labels moved down (figure 236 → 308 units tall). At 390/32: 20 marks, no mark on a mark, no label on a mark, smallest label 14.8 px, no page overflow, no console error; looked at as an image.
6. Earlier minors 5, 6, 7. (5) Provenance and `make_results.card()` now say the drawing's card comes from a seed of its own (500, 20), neither a tuning seed nor a seed of the page, the card of 200 whose three scores lie nearest to their means. (6) "no numeric setting", plus: the one detail of "side by side" (dividing by the spread of the loose pieces, not of all pieces) was chosen after seeing the scores of both forms. (7) The page now says, under the puzzle table: "Renewed averages use the setting that did best on the tuning cards. It counts a loose piece only 0.03 as much as a known one, the weakest weight in its list, so here it is nearly the plain class average." (`runs/puzzle-tuning.json`: chosen tau 10, weight .03, the smallest weight.)

### Checks

- `check_claims.py` passes. New: claims for every changed sentence (not settled / settled in the stated direction, 37% below 40, weight .03 the smallest, tau .025 weight 3, spreading's list ends, the drawing's seed), and a section that requires each changed sentence, with the expression that prints its number, to stand on the page, and the replaced wordings to be gone (page and provenance). It takes an optional page path. It fails on changed copies: opening reverted to "did not beat the best of them", "is not settled" removed from section 6, and "0.03" changed to "0.1" each stopped with an AssertionError naming the sentence.
- `make_results.py` rerun; the only change to `graph-meta-results.js` is the seven added intervals.
- `node scripts/find-jsx-comma-text.mjs` on the page and `GmFigures.jsx`: clean. Process-word scan of the page, labs, README and provenance: only subject uses ("new card", "an earlier form").
- Build `node scripts/build-one-lesson.mjs dist-gnnmeta-fix 7743 …` (peak 455 MB), one browser call at 390/32: every changed sentence renders with its numbers, no overflow, no sideways scrolling, no KaTeX error, no undefined/NaN. Server stopped by its pid, port free, dist deleted. `npm run check:content` passes.
- `ledger-row-proposal.json` regenerated by `make_ledger_row.py`: revision 2, the current ledger row unchanged in `previousRevisions`, 46 files hashed from raw bytes (changed: `graph-meta.jsx`, `GmFigures.jsx`, `graph-meta-results.js`, `README.md`, `data-provenance.md`).

### Not done

- The browser check was one call at 390/32 only. 768 and 1280 and the lab sweeps were not run again; the labs and every figure except the mixture figure are unchanged.
- The page images stay in the author's scratchpad and are not in the repository.


## Re-review recheck (round 2)

26 December 2026. Review copy: `http://localhost:7753`, build started 20:19:04. All changed sources are older than the build: the page 20:08:58, `GmFigures.jsx` 20:06:50, `data-provenance.md` 20:09:29.

**Verdict: ACCEPT.** All four round-1 blocking items are closed. I found no regression and nothing plainly wrong for a learner.

- **B1: closed.** Readiness now renders "where three pictures lie as long bands without a centre (section 4) … it beat our trained graph network at every size, and label spreading beat that network with 10 and 20 pieces of each". This matches the paired intervals: −16.7, −17.7, −13.4 and −10.4 for side by side; −2.1 and −8.1 for spreading.
- **B2: closed.** The opening now says "lost to the best of them at every size, and to plain label spreading when there were many pieces". Closing-table row 6 says "won at every equal size (but fell to 37% on one kind)" (37.1). Row 7 has the appended clause. Section 9 now reads "with 10 and 20 pieces" and "beat that network at every size". Side by side beats every other rule, including the network, at each equal size, and each interval excludes 0.
- **B3: closed.** I looked at the author's rendered page images myself.
  - Garcia and Bruna table 2 (p. 9): 65.77 and 66.41.
  - Kim et al. table 1a (p. 6): EGNN "No" 66.85, EGNN+Transduction 76.37. Section 4.2 on the same page reads "15 queries for each of 5 classes".
  - Nichol et al. table 1 (p. 9): Reptile 62.74, Reptile + Transduction 65.99, MAML + Transduction 63.11.
  - Liu et al. table 1 (p. 8): Label Propagation 68.18, TPN 69.43.
  - The derived 0.64 and 1.25 hold.
  - Bronskill table 1, TBN column: 98.4 and 21.6 (Omniglot-5-1), 45.5 and 26.9 (miniImageNet-5-1).
  - Veilleux table 1: PT-MAP 60.1 (↓16.8), TIM 67.3 (↓4.5), SimpleShot 63.0 (an inductive row).
  - Dhillon table 1: 59.62 → 68.11 and 79.93 → 80.36 (WRN-28-10, train + val).
- **B4: closed.**
  - Section 4 renders "the difference is not settled (network minus label spreading: +1.4 ± 2.4 and −2.5 ± 3.4)".
  - Section 6 renders "level with equal totals (94.5%; the difference, 0.1 ± 0.2 points, is not settled)".
  - Section 5 pairing is right: the careful column uses the "mixed" setting, +0.08 ± 0.40, printed 0.1 ± 0.4. The other column uses "usual", +0.46 ± 0.72, printed 0.5 ± 0.7.
- **Minor 1: closed.** One to one − told-equal (printed setting) +0.04 ± 0.11; − equal totals +0.10 ± 0.18. Against the rules that were told nothing it is ahead by +8.5 to +12.4, all settled.
- **Minor 2: closed.** The provenance sentence is there, and it is checked in `check_claims.py`.
- **Minor 3: closed.** The heading now reads "Loose drawings count three times a named one (tau 0.025, weight 3)".
- **Minor 4: closed.** "version" no longer appears in the page or provenance.
- **Minor 5: closed.** The mixture figure now has one lane per rule. I looked at it at 390/32 and 1280/16: no mark covers another mark or a label, and the tick labels are clear.
- **Minor 6: closed.** The drawing's own seed, "no numeric setting", and the sentence about the weakest weight now stand under the puzzle table.
- **check_claims.py: passes, and can still fail.** "11 changed sentences of the page and 3 of data-provenance.md tied to their claims." My mutated copy, with one interval changed, stopped with an AssertionError.
- **Ledger proposal: correct.** It is revision 2, with revision 1 under `previousRevisions`. All 46 raw-byte hashes match.
- **Browser runs:** 390/32 and 1280/16, one call each, direct load. No overflow, no sideways scrolling, no console error, no undefined or NaN. Smallest drawing label: 14.8 px at 390/32. Lab initial states are unchanged and control gaps are within one viewport.

**Minors (none blocks)**
1. In the mixture figure, the axis line runs through the hollow "careful" mark in every row. The careful lane sits exactly on the axis. Optional fix: move the careful lane one lane up or down, so that no mark sits on the axis.
2. Section 9 says "the rules told 'equal numbers' are level with it". That holds for both rules in their printed settings. Equal totals in its cautious "mixed" setting is 3.1 ± 1.6 behind, but that setting is not printed on the page, so the sentence stands. Optional tightening: "the two rules told 'equal numbers', in the settings of the table, are level with it".

**Not checked in this round:** the lab sweeps; 768 px; the running-text quotations on their page images, beyond those visible on the images I opened. Processor time was under 1 minute.

## After re-review round 2 (editor)
Minor 2 applied (section 9: "the two rules told “equal numbers”, in the settings of the table, are level with it"; checker key updated, passes). Minor 1 (careful lane touching the axis line) left as a known small drawing issue. Accepted (revision 2).
