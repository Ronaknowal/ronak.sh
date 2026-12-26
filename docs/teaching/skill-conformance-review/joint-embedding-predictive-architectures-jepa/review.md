# Joint Embedding Predictive Architectures (JEPA)

## Author record

26 December 2026. Design, sources, answers to the twelve points of the design review, the frozen plan and the results: `research.md`.

### What was built

- Page: `src/learn/data/topics/jepa.jsx` (eight sections, eight kinds of drawing, three labs, six practices)
- Drawings and labs: `src/learn/components/lesson-labs/jepa-reading-flow/`
- Lab model and results: `src/learn/data/jepa-model.js`, `jepa-results.js` (from `make_results.py`)
- Programs, output and runs: `public/learn-code/jepa/`

### Experiments on the page (seeds 2001 to 2010, 2 labels of each cloth unless said, 95% t intervals)

| Experiment | Written beforehand | Outcome |
|---|---|---|
| Strengths of waves without minus with their place, 500 steps | above .20 | +.821 [.813, .828] |
| Slow copy minus brightness, blocks, 2,500 steps | above .10 | +.632 [.553, .712] |
| The same, scattered holes | open | -.004 [-.117, .110]; 10 labels -.031 [-.066, .004] |
| Slow copy, blocks minus scattered | open | -.009 [-.114, .095] |
| Never-moving target minus slow copy, blocks | open | -.206 [-.314, -.097]; +.473 [.427, .519] above its own start |
| Change from uncut cloth to quilts, slow copy minus brightness | above 0, only if no arm averages over .95 | +.542 [.456, .629]; highest arm .864 |
| Share of cloth in the target at 2,500 steps | slow copy above .5 in 9 of 10; never-moving below .1 in all | 10 of 10; 10 of 10 |
| Both sides corrected, 1,500 steps | spread below .05 in 9 of 10; score below untrained | spread .004, 10 of 10; score lower by .005 [-.008, .018] with 2 labels, by .344 [.315, .372] with 10 |
| Not told where | below its start in 9 of 10 | 9 of 10 |
| No slow copy | open | spread .147; below its start in 10 of 10 |
| Hand-made rule minus slow copy, quilts | open | -.015 [-.109, .078]; on uncut cloth, best of nine forms, +.100 [.077, .123] |

### Rivals that win or keep up, and where the page says so

Brightness with scattered holes and the hand-made rule: opening, sections 3, 5, 7 and 8, closing table, Readiness.

### Limits

- Toy pictures built from waves; one size of network; scores at one step. The higher learning rate was the edge of the search in all six arms. The speed of the slow copy was not searched.
- Whether blocks help on photographs rests on I-JEPA's table 6 alone. Our slow copy showed no difference between blocks and scattered holes.
- Why a target that never moves teaches something is not known; the page says so.
- The improved form of the hand-made rule was chosen after the first results, on validation pictures; the page says "improvement", the provenance file has all nine forms.
- LeCun's position paper (2022) could not be opened. The energy view is taken from section 2 of I-JEPA. Proofs of the theory papers were not checked.
- Released I-JEPA code was read, not run. No weights or data sets were downloaded.

### Checked by the author

- `test_jepa.py` and `test_ssl_eval.py` pass; `check_claims.py` with the text of the page and `--slow`: labs equal the Python programs, five saved outputs equal new runs, `jepa-results.js` equals the runs, 45 entries of measured numbers found, none missing; `check_practice.py`.
- `npm run check:content` and `npm run check:repository` pass.
- `check_page.mjs` at 390, 768 and 1280 px, root 16 and 32 px, opening and 13 lab states: no overflow, no overlaps, no console errors. One limit: at 390 px with 32 px letters the log lab is 1,032 px high and the blocks lab 889 px, more than the 844 px of the window. The figures and the opening state of the labs were looked at by eye, at 1280 px and 390 px (16 px) in full, at 32 px in part.

### Card time

Stage 1: 31 min 8 s. Stage 2: 32 min 25 s of the 40 approved. Together 63 min 33 s of 71.

## Closure (independent reviewer, 26 December 2026, round 1)

**Verdict: NOT ACCEPTED.** Three blocking points, all small edits to the page; everything I could recompute, rerun or look up came out right.

Served build: `dist-review-jepa` on port 7668, build started 2026-12-26 08:44:23. Every file in `ledger-row-proposal.json`, plus `review.md` and `research.md`, is older than that (newest 08:43:37). All 28 raw-byte SHA-256 hashes in the ledger row recomputed: 28 of 28 equal.

### Blocking

1. **`src/learn/data/topics/jepa.jsx`, section 7** — "We gave it one improvement, because uncut stripes make very narrow waves: neighbouring waves are added up." The improved form of the hand-made rule was chosen **after** the first results, as the best of nine forms on the validation pictures of seeds 201 and 202 (`data-provenance.md`, "Added after seeing results"; `research.md`, "Hand-made rule"). The page gives a mechanical reason instead, so it reads as a choice made beforehand — and this rival carries one of the three headline comparisons (+0.100 over the slow copy on uncut cloth). *Fix:* one sentence where the improvement is introduced, saying that the plain rule came out weak on uncut cloth, that nine forms were then compared on the validation pictures of two other seeds, and that the best was taken. The figure already prints the plain rule's 0.72 beside the improved 0.94, so nothing else is needed.

2. **Section 3** — "Each target and each kind of hole got its own small search for the step size." Only 0.001 and 0.002 were tried, and **0.002 won in all six arms**, so the chosen rate is the edge of the search and every trained arm may be under-tuned. Nothing on the page says so (`data-provenance.md` and the Limits above do). It matters for the page's own conclusions about the rivals: in the search the slow copy with blocks went 0.793 → 0.875 when the rate doubled and with scattered holes 0.829 → 0.928, while the hand-made rule is fixed at 0.848 — so "level with the slow copy" (−0.015) and "0.10 more than the slow copy" on uncut cloth could turn on a rate above the edge. The main claims do not: brightness with blocks moved only 0.186 → 0.200, so E1 (+0.821) and E2 (+0.632) are safe at any rate in reach. No card time is left, so the fix is a sentence, not a run. *Fix:* say on the page that the larger of the two rates searched won in all six arms, so the trained networks sit at the edge of the search and may be under-tuned, and that this bears on the comparison with the untrained rule.

3. **Section 7, "Deeper" table, Littwin row** — "Filling in the input learns the parts with the largest spread first." That is not the paper's result. In arXiv 2407.03475 the order for MAE is set by λ, the **input–target covariance**, not by the input variance σ²: figure 5's caption says the order "is dictated by ρ for the JEPA objective, and λ for the MAE objective", section 8 says "MAE focuses on highly co-varying features early in training", and ρ = λ/σ² is the regression coefficient. The row's second sentence is right (section 5: "components with larger ρ are learned first"; the ρ term grows with depth, corollary 4.8). *Fix:* replace the first sentence with the covariance reading, e.g. "Filling in learns first the parts whose hidden side moves most with the visible one. Foretelling features learns first those that are best foretold for their own size, and depth strengthens that."

### Minor

- Section 3: "it is level with the slow copy and with brightness on scattered holes, give or take 0.03". The rule minus brightness-with-scattered-holes is −0.028 (−0.049 to −0.008); that interval excludes 0, so by the page's own rule two paragraphs earlier the difference **is** settled and the rule is slightly behind. Say so.
- Section 4: "The exam in the lab uses ten labels of each cloth, because damage shows better there." The count was settled after the runs (the written-beforehand wording only said "score below the untrained"; with two labels the both-sides-corrected arm is 0.005 below its own start, −0.018 to +0.008). The page gives the reason and prints both columns, and the guard conclusion rests on the spread (0.004 against 0.782), which does not depend on labels — so one clause saying the count was chosen afterwards closes it.
- Energy drawing: each row's name sits about 15 units below the previous row's numbers and about 58 units above its own baseline, so "count of changes" and "one word for all" read as captions for the row above. Put each name just above its own baseline, or add space above it.
- Practice 3, network A still repeats section 4's guards table (loss ≈ 0, spread 0.004, the same spread as "both sides corrected"), which design-review change 11 asked to replace; only the "which two further measurements" half was added. The answers table above records change 11 as done without that reservation.
- Section 3, "Why a target that never moves teaches anything here, we do not know" — no link to Self-Distillation, although that lesson has the same finding (a student of a fixed random teacher reaching 0.860). `research.md` §13.3 says the page links it.
- The drawing of the four kinds of holes calls the quadrant case "one quarter shown" while the table beside it calls the same row "three quarters of the picture".
- References: the clause "The slow copy changes the pace, not the outcome" comes from the mechanism section of De Melo Costa and others ("it cannot decide whether a mode escapes; it acts as a timescale separator"), not from section 3, which the reference names. That paper's own abstract reads the other way; the body and introduction agree with the page.
- Code blocks scroll sideways (1,634 px against a 348 px column at 390 px with 32 px letters; 1,108 px against 758 px at 1280/16). Known shared follow-up; not blocked here. Programme outputs wrap correctly.
- `.jepa-deeper` and `.jepa-branch*` are in the stylesheet but unused; `jepa-deeper-part` and the three lab ids carry no rules. Harmless.

### What holds

- **Numbers.** Every measured number of the page recomputed from `runs/results.json` with my own script (95% t intervals over the ten seeds, t(9) = 2.2622), independently of `report.py`: E1 +0.8208 (+0.8134, +0.8281); E2 +0.6324 (+0.5530, +0.7119), with 10 labels +0.3173; E3 −0.0036 (−0.1170, +0.1099) and with 10 labels −0.0310 (−0.0658, +0.0037); blocks minus scattered for the slow copy −0.0094 (−0.1139, +0.0950); the scattered gap at 1,500 steps +0.2442 (+0.0813, +0.4071); never-updated minus slow copy −0.2056 (−0.3140, −0.0972); rule minus slow copy −0.0154 (−0.1088, +0.0781); the waves network minus the rule +0.1479 (+0.1440, +0.1519); seams costing brightness 0.5193 (0.4640, 0.5746) and the slow copy −0.0232; difference of gains +0.5425 (+0.4563, +0.6286), highest arm 0.8638; blurred rule minus slow copy on cloth +0.0996 (+0.0766, +0.1226). Every table cell, every bracket and every rounded figure in the prose matches. The range 0.68 to 1.00 of the slow copy's ten networks is right (0.682, 0.998).
- **The centre and the rivals.** The plain answer to "is it worth it?" is given three times — before section 1, in the closing table's paragraph and in Readiness — and the two rivals that keep up stand in the opening, the section 3 figure and table, section 5, the section 7 figure, the closing table and Readiness. Both score figures carry the untrained encoder and the rule; the uncut-cloth figure carries the plain rule (0.72) beside the improved one (0.94), so a reader can see what the improvement did.
- **The target that never moves.** Honest. The page states the measurement (0.002 cloth throughout, loss 0.249 against a plain answer costing 0.247, score 0.19 → 0.66), names it as a warning against the obvious explanation, adds the hand-made target (0.10 cloth, best of all), concludes "what a target holds and how well it teaches are two things", and says it does not know why. I traced every other claim: nothing rests on the withdrawn explanation. Section 6 reports the authors' own "conjecture" as their word and says only that the share of cloth "measured something like it"; the five questions at the end ask for the spread and the exam, not for the share of cloth; the centre rests on the waves experiment, which is a clean one-change comparison.
- **The guards.** Recomputed from `results.json`: both sides corrected, loss 0.0000, spread 0.0043 (0.004 to 0.005), below 0.05 in 10 of 10, score 0.181/0.246, below its start in 7 of 10 with two labels and 10 of 10 with ten; no slow copy, loss 0.0228, spread 0.1470 (0.101 to 0.192), 10 of 10 below start; not told where, loss 0.5337, spread 0.1350 (0.113 to 0.237), score 0.162/0.173, below start in 9 of 10. The one climbing seed **is** told, with its number: "One of the ten networks had begun to climb by the end (0.40 with two labels)". Its spread, 0.237, is the top of the printed range.
- **Table 6 and the other papers.** I-JEPA v3 read at the source (arXiv HTML of the same version). Table 6: multi-block 4 × Block(0.15,0.2), avg ratio 0.25, 54.2; rasterized quadrant 0.25, 15.5; block 0.4, 20.2; random 0.4, 17.6 — ViT-B/16, 300 epochs, 1% of the labels. Every page row matches, the share-shown column matches, and 54.2 − 15.5 = 38.7, the page's "39 points". The page does not claim blocks help: it says our quilts showed no difference and sends the reader to the paper's one table ("a much larger experiment has to say; its table stands in the next section"), with the unequal share shown named beside it. Table 7 (66.9 at 500 passes, 40.7 at 800, ViT-L/16, 1%), tables 1 and 4 (79.3/86.7/72.4, 77.2/90.5/72.4, 77.3/85.3/71.3, 81.0/85.7/62.8), table 15 (87.8 and 87.1 at 448) and table 11 (67.3 and 56.1, ViT-H/16, 300 passes, 1%) all match. "Essential" and "conjecture" are the authors' words in sections 3 and 9. The four differences of the released program check out in the repository's own files: `F.layer_norm` on the target-encoder output before the masks are applied, `F.smooth_l1_loss`, block sizes drawn once in `__call__` before the loop over images, and `cm[:min_keep_enc]` cutting every context to the shortest of the batch and keeping the first indices in reading order. C-JEPA table 1 gives 72.9 and 73.7 for ViT-B/16 after 600 epochs. Sobal 2022 is a NeurIPS 2022 workshop paper with a moving dot; changing noise harmless, fixed noise defeats it. Van Assel's corollary 4.5 proof gives both directions the page states. De Melo Costa's body says what the page says about the slow copy. **No sentence of the page needs LeCun 2022:** the energy picture is attributed to I-JEPA's section 2 throughout, and the paper does indeed put it there (high energy for incompatible inputs, "the energy landscape is flat" with "the encoder produces a constant output") and computes no energies, as the page says.
- **Programmes.** `check_claims.py` with the 1280/16 page text and `--slow`, run on a plain Windows console with no encoding override: 12 lab states equal `under_the_cat.py`, 30 energy costs equal, the blocks lab within 0.027 of `holes.py`, and `under_the_cat`, `quilts`, `holes`, `report` and `context_share` stdout files all equal to fresh runs; `jepa-results.js` equals the saved runs; 45 measured numbers, none missing. `jepa.py` rerun here is byte-identical to `jepa.stdout.txt`. `test_jepa.py` 10 passed; `test_ssl_eval.py` all checks passed. `check_practice.py` gives 0.6 / 0.64, 16 of 16, 4 of 16, 0 of 18, and 256 / 51 / 306 / 280.5 — I rederived all six practices by hand and they agree, including the impossible arrangement of practice 5 and the three cases of practice 2.
- **Labs.** Every reachable state swept and read: the first lab in all 16 (4 asked × 2 cloths × 2 sewings), the blocks lab in all 96 (2 kinds × 5 counts × 9 sizes) plus redraws, the log lab in all 24 (4 arms × 6 steps). Every answer, cost and readout agrees with my own calculation from `jepa-model.js` and with the saved runs; the "all four offsets" case gives 1.5 and 0.25 for the wide cloth and 3 and 0 for the narrow one; the shortfall message appears exactly when fewer than 20 patches are free. The averages behind the page's 70 / 31 / 59 per cent reproduce (71.4, 31.4, 59.4 over 400 draws; `holes.py` gives 0.703 and 0.311 over its own draws).
- **No leaks.** Every practice answer checked against the body, the drawing labels, every lab state, every table, the programmes and their outputs: none present. (The blocks lab can print "16 of 16" for an 8 × 8 grid; practice 2's "16 of 16" is a different, hand-counted 6 × 6 case.) Tables 11, 67.3 and 56.1 appear only in practice 6's solution. No raw TeX, no stray `_`/`^`, no literal undefined/NaN/null, no internal ids, no `-example-NN` names, no local paths or user names in any shipped file, no green or olive, no process words in learner-facing text ("freeze the encoder" is the plain technical sense). `find-jsx-comma-text.mjs` clean; `jepa-reader.css` braces balanced (46/46).
- **Layout.** Direct loads at 390, 768 and 1280 px with a real 16 px and a real 32 px default font, opening state, every `<details>` open, and every lab state above. No console error and no failed request anywhere. No drawing, table, figure or lab scrolls sideways at any size; the only sideways scroll is the python code block, and the only other width report is the hidden KaTeX MathML copy. Every drawing label is at least 12.1 CSS px; no label leaves its drawing, overlaps another, or sits under a line or fill; tables fall back to cards at 390 px. Control gaps measured per control to the nearest edge of each thing it changes, at 390/32, 768/32, 1280/32 and 1280/16: the largest is 212 px against a limit of 844. At 390 px with 32 px letters the log lab is 1,045 px and the blocks lab 969 px tall, more than the window, but every control still sits within about 200 px of the drawing and readout it changes, so a change and its effect are always on screen together. I looked at all eight drawings and all three labs by eye at 390/32 and at 1280/16, and at 768/32 and 1280/32 for the figures; the only thing I would change by eye is the energy drawing's row names.
- **Borders.** The lamp sentences match the masked-autoencoder lesson exactly (0.13 at 1,000 steps under the lamp against an untrained 0.14; 0.90 without it; ten labels of each weave), and so does "evening out cured the lamp". "A slow copy alone only delays the end" matches Self-Distillation's "The slow copy alone does not save her; it only makes the end come later." Symbols agree (c, s, ŝ, m = 0.996; m is also the slow copy's share in Self-Distillation). The two unwritten lessons, S8 and S9, are `planned` in the catalogue and are linked plainly in the Readiness paragraph, exactly as the already-published masked-autoencoder lesson links them; nothing here departs from the house style. Nothing is taught twice: S6 ideas are one line each with a link, S5b's reasons are referred to, not repeated.
- `npm run check:content` and `npm run check:repository` both pass here (`verify-articles.mjs`; `verify-repository-files.mjs`: 3,885 dependencies, 25,671 files).

### Not checked

- Page **images** of the papers' PDFs. I verified every quoted table against arXiv's HTML rendering of the same versions (`arxiv.org/html/2301.08243v3`, `/2410.19560v1`, `/2505.12477v2`, `/2610.02344v1`) and the released code against `raw.githubusercontent.com`; producing rendered PDF pages would mean downloading the PDFs, which needs the user's own go-ahead, so I did not.
- LeCun 2022 (not opened, as before) and the proofs of Littwin, Van Assel and De Melo Costa beyond the statements quoted above; for Van Assel I read the proof of corollary 4.5, not the corollary itself, which the HTML does not carry.
- The card runs. `study.py` and `score.py` were not re-run (no card time); `report.stdout.txt` and `jepa-results.js` were instead reproduced from `runs/results.json`.
- One browser engine only (Edge through Playwright).

Housekeeping: running `test_jepa.py` from the bundle folder left a `public/learn-code/jepa/.pytest_cache/` behind, which `verify-repository-files.mjs` rightly refused. I removed that folder (mine, created 09:12) and re-ran the check: it passes, and the 28 ledger hashes still match. Anyone rerunning those tests should run pytest from elsewhere, or add `-p no:cacheprovider`.

Evidence: `<scratchpad>/closure/jepa/` — `recompute2.py` and `g2.py` (the intervals above), `model.mjs` (lab maths), `look.cjs` with `out/look-<width>-<root>.json` (six passes, every lab state), `ctrl.cjs` with `shots/ctrl-*.json` (control gaps) and `shots/*.png` (drawings and labs), `words.cjs` (mid-word splits), `prog3.cjs` (the four programmes loading).

## Corrections after round 1 (author)

Blocking:

1. Section 7 now says that the plain rule came out weak on uncut cloth (0.72), that nine forms were compared only after that, on validation pictures of two other sets, and that the choice was made with knowledge of the first results.
2. Section 3 has a paragraph on the edge of the search: two step sizes, the larger won for all three targets and both kinds of holes, the slow copy's gain from doubling (0.79 to 0.87, 0.83 to 0.93; the .875 of the provenance table is .8749 rounded once to three digits), the rule has nothing to tune, so "level with the rule" may change. Closing table text and Readiness say "at the step sizes we tried". Section 7 adds that no step size was searched on uncut cloth. **Worded more carefully than asked:** the slow copy's lead over brightness on whole blocks "looks safer" (brightness moved only from 0.19 to 0.20), not "safe at any rate"; for the two wave targets the page says that neither was searched (both at 0.001), since no run shows what a higher rate would do.
3. Littwin row reworded after the paper's order (covariance for filling in, regression coefficient for features, stronger with depth).

Minor: the rule is 0.03 (0.01 to 0.05) behind brightness on scattered holes, said in section 3, closing text and Readiness; ten labels in the guard lab settled after the runs; row names of the energy drawing stand above their own row; practice 3 has new logs (a rising loss with rising spread, a falling loss with falling spread, pixels) and no longer repeats section 4; link to Self-Distillation, with its finding (the fixed random copy there gives 0.830; 0.860 is the student of a second round) and the note that its reason was not tested here; masks drawing says "three quarters" like the table; De Melo Costa reference names section 5, mechanism 3; unused CSS removed.

Also: `jepa-results.js` keeps five digits, so that lab readouts are rounded once; `check_claims.py` writes UTF-8 itself and checks the new numbers.

Checked again: `check_claims.py` with the page text and `--slow` (51 entries of measured numbers, none missing; labs and five outputs equal); `check_page.mjs` at 390, 768 and 1280 px with 16 and 32 px letters, opening and 13 lab states, no fault except the two known tall labs at 390 px with 32 px letters; changed drawings looked at at 390 px. No new runs, no card time.

## Closure recheck (round 2, independent reviewer, 26 December 2026)

**Verdict: ACCEPT.** All three blocking points of round 1 are closed, every minor is closed, the three deliberate departures from my instruction are right and I would keep them, and I found no regression.

Served build: `dist-review-jepa` on port 7668, started 2026-12-26 10:06:50 — later than my first round (08:44:23). Newest topic source 10:05:40, so nothing is newer than the build. All 28 raw-byte SHA-256 hashes recomputed: 28 of 28 equal.

### The three blocking points

1. **Late choice of the improved rule — closed.** Section 7 now reads "The plain rule came out weak on uncut cloth, with 0.72. Only after seeing that did we compare nine forms of it, on validation pictures of two other sets, and take the best … So this choice was made late, with knowledge of the first results." 0.72 is right (the plain rule on uncut cloth is 0.7178), and the figure above it still carries both rows, 0.72 and 0.94, so the reader sees what the search bought. +0.10 (0.08 to 0.12) over the slow copy still checks out.
2. **Edge of the search — closed.** The new paragraph in section 3 has every part: two step sizes, 0.001 and 0.002; the larger winning for all three targets and both kinds of holes; the slow copy going 0.79 → 0.87 with blocks and 0.83 → 0.93 with scattered holes; the rule having nothing to tune that way, so "level with the rule" may change. I recomputed the six search means from `runs/results.json` at full precision: 0.1865/0.2004, 0.4048/0.7100, 0.5137/0.6220, 0.7926/**0.874925**, 0.8289/0.9277, 0.5334/0.6397. Every printed figure is the right single rounding, the larger rate does win in all six, and the two wave targets really were not searched. "At the step sizes we tried" is in the closing paragraph and in Readiness; section 7 adds "We searched it on quilts only, and it was the largest we tried."
3. **Littwin row — closed and checked against the paper.** The row now reads "Filling in the input learns first the parts whose hidden side moves most together with the visible one. Foretelling features learns first the parts that can be foretold best for their own size, and depth strengthens that." That is the paper: figure 5's caption, "The order of feature learning is dictated by ρ for the JEPA objective, and λ for the MAE objective"; λ is the input–target covariance and ρ = λ/σ² the regression coefficient; section 5, "components with larger ρ are learned first"; the ρ term grows with depth (corollary 4.8). "Learns first … instead" also replaces the earlier "also favours", which was the second half of the same mistake.

### The three places where the author did not follow the instruction — all three right

- **"Looks safer" instead of "safe at any rate".** The author is right and I was wrong to ask for more. No run says anything about a rate above 0.002; what the runs do say is that doubling moved brightness with blocks only from 0.19 to 0.20 (0.18649 → 0.20039), and that is exactly what the page now claims. The added note that the two wave targets were never searched (both at 0.001) is also right, and it is the honest limit on E1, which my wording would have papered over.
- **0.87 rather than 0.875.** The raw search mean is **0.874925**, so two digits give 0.87 and three give the 0.875 of the provenance table. Printing 0.88 would have been a double rounding. Right.
- **0.830, not 0.860.** Self-Distillation's own text: "the student still gets 0.830 … a network trained for 2,400 steps on the fixed random copy becomes the fixed teacher of a new student … This student has 0.860." 0.860 is the second round; I passed on the wrong one. The page itself prints no number there and instead says "There a check found the reason: the answers were about another photograph of the same house. Whether hiding patches does something similar here, we did not test." That matches Self-Distillation exactly, including its own control (0.622 when the random network answers about the same photograph, against 0.598 untrained), and the added "we did not test" keeps the page's own ignorance intact.

### The minors

All closed. Section 3 now says "It is slightly behind brightness on scattered holes, by 0.03 (0.01 to 0.05)" (recomputed: −0.0283, −0.0491 to −0.0076) and keeps "level with the slow copy … −0.02 (−0.11 to 0.08)" (−0.0154, −0.1088 to +0.0781); the closing paragraph and Readiness carry the same. Section 4 adds "We settled on that number after the runs. The verdict on the guards rests on the spread, which needs no labels." The energy drawing's rows moved to 92-unit pitch with the name 45 units above its own baseline instead of 58, so each name now sits about 7 units above its own tallest bar and 34 below the numbers of the row before — I looked at it at 390/32 and 1280/16 and it reads correctly now. Practice 3 has genuinely new logs (A: loss 0.05 → 0.16 with spread 0.12 → 0.71; B: 0.31 → 0.02 with 0.52 → 0.03; C pixels, spread unchanged) and teaches something section 4 does not — that a rising loss with a rising spread is not a reason to stop — with none of the guards table's numbers. The masks drawing says "three quarters" like the table. The reference names "section 3, and section 5 (mechanism 3) for the slow copy", which is where the paper's "it acts as a timescale separator" is. The unused CSS is gone and the file is still balanced (42/42).

### The five-digit results file

`jepa-results.js` now keeps five digits, and **nine displayed or announced numbers moved, not one** — all of them to the correct single rounding of the saved runs, and none in the wrong direction:

| Where | Round 1 | Round 2 | True mean |
|---|---|---|---|
| log lab readout and drawing, not told where, 1,500 steps, spread | 0.14 | 0.13 | 0.134986 |
| log lab readout and drawing, no slow copy, 750 steps, loss | 0.017 | 0.018 | 0.017558 |
| log lab spoken label, all parts, 1,500, spread | 0.783 | 0.782 | 0.782489 |
| log lab spoken label, both sides corrected, 1,500, ten labels | 0.245 | 0.246 | 0.245544 |
| log lab spoken label, no slow copy, 750, ten labels | 0.463 | 0.462 | 0.462435 |
| log lab spoken label, not told where, 750, spread | 0.306 | 0.307 | 0.306601 |
| quilts figure spoken label, brightness scattered, seed 7 | 0.90 | 0.89 | 0.89458 |
| quilts figure spoken label, untrained, seed 3 | 0.17 | 0.18 | 0.17538 |
| cloth figure spoken label, brightness, seed 6 | 0.64 | 0.63 | 0.63497 |

The second row is a second **visible** readout, which the hand-over named only one of; it is a correction, not a regression. The guards table's own 0.782, 0.25 and 0.135 were already the right roundings and did not move. The first and second labs are unchanged in all 112 states. The table still prints 0.135 for a spread the lab now reads as 0.13; both are correct at their own precision.

### Regressions and checks

- `check_claims.py` with a fresh 1280/16 page text and `--slow`, on a plain Windows console with no encoding override: 12 lab states equal `under_the_cat.py`, 30 energy costs equal, blocks lab within 0.027 of `holes.py`, all five stdout files equal to fresh runs, `jepa-results.js` equals the saved runs, **51 entries of measured numbers, none missing**. It sets its own UTF-8 output and no longer depends on the console's code page. `check_practice.py` unchanged and right.
- Full state sweep again at 390/32 and 1280/16: all 16 states of the first lab, all 96 of the second, all 24 of the third, opening state and every `<details>` open. No console error, no failed request. No drawing, table, figure or lab scrolls sideways; the only width reports are the hidden KaTeX MathML copy and the python code blocks (the known shared follow-up). All eight tables fall back to cards at 390 px, the new six-column practice table included. Every drawing label still at least 12.1 CSS px; no label outside its drawing, no overlap, none on a line or fill. No mid-word split: every break is at a hyphen or a slash.
- Control gaps measured again per control at 390/32: identical to round 1, largest 212 px against a limit of 844.
- Drawings looked at by eye at 390/32 and 1280/16: energy, masks, the "Deeper" table, the new reservation paragraph and the new practice table.
- No cache folder left anywhere under `public/`; `verify-repository-files.mjs` passes (3,885 dependencies, 25,678 files).
- No leaks: every practice answer checked again against the body, drawing labels, every lab state, every table and the programmes. The two numeric coincidences are harmless — the blocks lab can print "16 of 16" for an 8 × 8 grid where practice 2 counts a 6 × 6 one, and "0.64" appears once as a per-seed score inside a spoken label.


## After round 2 (editor)

Accepted with no further edits. The reviewer upheld all three places where the author declined my instruction, and corrected my own note on the five-digit results file: nine displayed numbers moved, not one, each to the correct single rounding of the saved runs.

## Re-review on Opus 5.5 (round 1)

26 December 2026, a fresh full closure review, done as if it were round 1. Served build: `dist-rr-jepa` on port 7739, build started 19:40. The newest topic source is 09:29:10, so nothing is newer than the build. All 28 raw-byte SHA-256 hashes in the ledger row (`content.files`) match the files, and so does `ledger-row-proposal.json`. `implementation.reviewedFiles` also hashes this `review.md`, so this section changes that one hash.

**Verdict: NOT ACCEPTED.** Every number on the page is right. Three items block, and each one is an edit that needs no new runs.

### Blocking

1. **The hand-made rule is not in its best form on quilts. Section 3, the paragraph after the closing table in section 8, and Readiness.** The page says the rule "is slightly behind brightness on scattered holes, by 0.03 (0.01 to 0.05)". That uses the plain form. The blurred form won the nine-form search on quilts as well (validation .853 against .846, `data-provenance.md`). On the final seeds it beats the plain form by +0.011 (+0.006 to +0.017), which is settled. Against brightness with scattered holes, the blurred form is −0.017 (−0.037 to +0.003): **not settled**. Against the slow copy it is −0.004 (−0.095 to +0.087) with blocks and −0.013 (−0.119 to +0.092) with scattered holes. So the one verdict that puts the simple rival behind exists only because the weaker form was used. The provenance sentence "On quilts it is as good as the plain form" is also false on the final seeds. *Fix:* in all three places, give both forms. Suggested section 3 text: "It is slightly behind brightness on scattered holes in its plain form, by 0.03 (0.01 to 0.05). In the improved form of section 7 the gap is 0.02 (0.00 to 0.04), not settled." In the closing paragraph and in Readiness, replace "only slightly behind those pixels" and "0.03 behind Ana with scattered holes" with "level with Ana's scattered holes in its improved form (behind by 0.03 in the plain form we planned)". In provenance, write "On the final quilts it is 0.01 better than the plain form (0.006 to 0.017)."
2. **`check_claims.py` does not tie numbers to their sentences.** It can FAIL: a mutation test with 12 edited figures caught 8, among them every interval, `0.68`, `from 0.79 to 0.87` and `with 0.72`. But 25 of its 46 single entries are bare two-digit values that are only searched for somewhere on the page, and they occur 2 to 19 times. Changing "it reached 0.86 with blocks", "from 0.19 to 0.66", "loss stays high, at 0.53" or "0.40 with two labels" is not caught. Several printed numbers are not checked at all: 0.40, 0.43 / 0.91 / 0.08 in the first FlowCheck, 70 / 31 / 59 %, and "practically 0 after 500 steps". *Fix:* key each value with the words around it (for example `reached 0.86 with blocks`, `goes from 0.19 to 0.66`, `at 0.53`, `(0.40 with two labels)`) and add the missing ones. No page change. I recomputed all of these figures myself and they are correct.
3. **A process word in a shipped file.** `public/learn-code/jepa/data-provenance.md`, under Seeds: "205: a check by the reviewer of the design." *Fix:* "205: one extra check before the final runs." Then rehash.

### Minor

- The two step sizes leave the best value at the end of the list for all six arms, including the beaten arm (brightness with blocks, .186 → .200). The page discloses this in section 3 and adds "at the step sizes we tried" in the answer and Readiness. With no card time left, I accept the disclosure. Note that the wave targets ran at 0.001 without a search.
- First lab, "changes; first thread": the answers print a hyphen-minus ("1; -1"). The rest of the page uses "−".
- `jepa.py` was not rerun here. The earlier closure found it byte-identical.
- The S9 terms block (written after this lesson) asks for "forecast" and not "foretell" beside it. This page uses "foretell" 13 times. That is a note for consistency across the module, not a fault of this page.

### What holds

- **Numbers.** I recomputed every comparison from `runs/results.json` with my own program (paired 95% t intervals, t(9) = 2.2622), independently of `report.py` and `page_numbers.py`: E1 +0.8208 (+0.8134, +0.8281); E2 +0.6324 (+0.5530, +0.7119), and with 10 labels +0.3173; E3 −0.0036 (−0.1170, +0.1099), and with 10 labels −0.0310 (−0.0658, +0.0037); at 1,500 steps +0.2442 (+0.0813, +0.4071); blocks minus scattered for the slow copy −0.0094; never moving minus slow copy −0.2056 (−0.3140, −0.0972), and above its own start +0.4728; plain rule minus slow copy −0.0154; plain rule minus scattered brightness −0.0283 (−0.0491, −0.0076); waves minus rule +0.1479; seams −0.5193 and +0.0232; difference of gains +0.5425 (+0.4563, +0.6286), highest arm 0.8638; slow copy minus brightness on uncut cloth +0.0900 (+0.0144, +0.1655); blurred rule minus slow copy on uncut cloth +0.0996 (+0.0766, +0.1226); brightness ahead at 500 steps on uncut cloth +0.14, settled. The six search means are 0.1865/0.2004, 0.4048/0.7100, 0.7926/0.8749, 0.8289/0.9277, 0.5137/0.6220 and 0.5334/0.6397. The share of cloth is 0.0036 at 750 steps and 0.934 at 2,500; never moving stays at 0.002; the waves target holds 0.105. The guard table matches, along with the counts below start (7 and 10 of 10, 10 of 10, 9 of 10), the climbing seed at 0.400, and spreads 0.0043, 0.147 and 0.135 (0.113 to 0.237). Every cell of the three quilt tables matches, and so does every rounded figure in the prose. "Settled" and "not settled" are used correctly throughout.
- **Sources, checked against page images.** I took screenshots of the arXiv HTML pages: I-JEPA v3 tables 1, 4, 6, 7, 11 and 15, and C-JEPA table 1 (72.9 against 73.7, ViT-B/16, 600 epochs). Every figure and condition on the page matches. "Essential", "conjecture", the unit-aspect context of 0.85 to 1.0, the 4 blocks of (0.15, 0.2) × (0.75, 1.5), the slow copy at 0.996 → 1.0 and "the energy landscape is flat" are all in the paper's text. Littwin's figure 5 caption ("dictated by ρ for the JEPA objective, and λ for the MAE objective"), theorems 4.2, 4.5 and 4.7, corollary 4.8 and the balanced start all match. Sobal's abstract matches: changing noise on par or better, fixed noise fails, a NeurIPS 2022 workshop.
- **Practices.** Recomputed: 0.6 and 0.64; 16 of 16, 4 of 16, 0; 256, about 51, 306, about 26, about 280, and the impossible arrangement; table 11 (67.3, 56.1) appears only in solution 6. Leak check against the body, figure labels, all 136 lab states at two sizes, and the bundle outputs, README and programmes found only unrelated coincidences: the blocks lab can show "16 of 16" and "4 of 16" on its 8 × 8 grid; "a quarter" is I-JEPA's share shown; "256" is a batch size in the context-share output.
- **Labs.** Every reachable state was swept at 390/32, 768/32 and 1280/16: the first lab in all 16 states, the blocks lab in all 90 (2 × 5 × 9), and the log lab in all 24. At each I recorded readouts and spoken labels and checked geometry: no label outside its drawing, overlapping another or crossed by a stroke (stroke samples every 1.5 px, plus `elementFromPoint` at each label centre), and no sideways scroll. I looked at the extreme states: cat lab wide, all four, changes plus first thread (0.63); blocks lab 5 × 20 % (36 of 51, "Only 13 patches are left to show"); log lab, all four arms at 250 and 1,500. Control gaps at 768/32 are at most 252 px against 1,024. The earlier 212 px at 390/32 is within 844.
- **Drawings.** I looked at all nine at 390/32 and at 1280/16, and at 768/32 for the network and share-of-cloth figures. Labels are clear and readable. The row names of the energy drawing sit above their own bars. The masks drawing's shown shares agree with table 6 (0.25, 0.38, 0.25, about 0.4). No green or olive. The only width reports are the hidden KaTeX MathML copy and the python code block (a known shared issue). All eight tables become cards at 390 px. There are no console errors, failed requests or mid-word splits.
- **Programmes and checks.** `check_claims.py` with the 1280/16 page text: 12 lab states equal `under_the_cat.py`, 30 energy costs equal, the blocks lab is within 0.027 of `holes.py`, four stdout files equal fresh runs, `jepa-results.js` equals the runs, and 51 entries are found. The code excerpt in section 8 equals `jepa.py`. `find-jsx-comma-text.mjs` is clean, the CSS braces balance (42/42), and no shipped file contains a local path or user name.
- **Borders.** V-JEPA Extensions and SSL for Video both list as prerequisites what this page teaches: description as target, told where, energy, guards, context and target blocks, and the slow copy. Readiness describes both correctly. Nothing is taught twice.

### Not checked

- Van Assel's corollary 4.5 and the De Melo Costa wording. I did not reopen them; the earlier closure read them.
- `context_share.py --slow`, `test_jepa.py` and `test_ssl_eval.py`. I did not rerun them; the earlier closure ran them.
- The card runs `study.py` and `score.py`.

Evidence: `<scratchpad>/` — `rr_jepa.py` (intervals), `rr_mut.py` and `rr_tie.py` (the checker test), `rr_leak.py`, `rrlook.cjs`, with `rr/` (390/32), `rr768/` and `rrj/` (1280/16) holding screenshots, reports and page text.

## Corrections (re-review round 1)

26 December 2026, author. No new runs; every number below recomputed from `runs/results.json` (paired 95% t intervals, ten seeds) before it was written. The reviewer's figures were all right.

### Blocking

1. **Hand-made rule in both forms on quilts.** Recomputed: improved (blurred) form minus plain +0.0114 (+0.0056 to +0.0172), settled; scattered brightness minus improved +0.0169 (−0.0027 to +0.0366), not settled; improved minus slow copy −0.0040 (−0.0946 to +0.0867) with blocks, −0.0134 (−0.1186 to +0.0918) scattered. Changes, in the reviewer's wording:
   - Section 3: "It is slightly behind brightness on scattered holes in its plain form, by 0.03 (0.01 to 0.05). In the improved form of section 7 the gap is 0.02 (0.00 to 0.04), not settled."
   - Paragraph after the closing table and Readiness: "level with Ana's scattered holes in its improved form (behind by 0.03 in the plain form we planned)", replacing "0.03 behind Ana with scattered holes" and "only slightly behind those pixels".
   - `data-provenance.md`: "On the final quilts, with two labels, it is .01 better than the plain form (.006 to .017)", replacing "as good as"; the next sentence now says the page gives the blurred form beside the plain one wherever the rule is compared with the networks.
   - Checked for the same weaker-form comparison elsewhere. The opening compares the rule only with the slow copy ("as good as"), and that holds for both forms, so it is unchanged. **Closing table:** a row "the same rule, improved form (section 7) | 0 | 0.86 | 0.99" was added under the plain one, so the table shows both forms. **Section 7:** "(On cut quilts the improvement hardly matters: 0.86 instead of 0.85.)" became "the improvement is small but settled: 0.86 instead of 0.85, a gain of 0.01 (0.01 to 0.02)". It said the same thing as the false provenance sentence.
2. **`check_claims.py` keys every number with the words around it.** `page_numbers.py` was rewritten: all 42 entries are now whole phrases (for example `it reached 0.86 with blocks and 0.87 with scattered holes, a difference of −0.01 (−0.11 to 0.10).`), plus the three table-row entries. The unchecked numbers were added, all worked out from saved data: 0.40 (the climbing seed, max over seeds), 0.08 / 0.43 / 0.43 / 0.91 in the first FlowCheck (losses and plain answers at 2,500 steps), 70 / 31 / 59 % (parsed from `holes.stdout.txt`, which the checker compares with a fresh run), "practically 0 after 500 steps" (unrounded max 0.0007 < 0.001), the step count 750 (worked out from the share of cloth), the guard table caption and the second sentences of the guards section. The verdict words are also asserted against the unrounded intervals: settled leads, level, behind, not settled, the improvement on quilts, the plain-answer loss for brightness, and "below the start". **Mutation test** on a copy of the page text: the reviewer's twelve edits are caught 12 of 12, and 20 more edits to the added and changed numbers are caught 20 of 20. The unchanged copy has none missing.
3. **Process word.** Seeds: "205: one extra check before the final runs."

### Minor

- **"changes; first thread" hyphen-minus: no change needed; the reviewer's reading was wrong.** The drawing marks are "1; −1" and "2; −1" with U+2212 (`num()` in `JepaShared.jsx` replaces the sign). I checked the rendered SVG text at 390/32: no hyphen-minus, U+2212 present. The reviewer's 1280/16 text dump already shows `\u22121`. In the monospace drawing font the minus only looks short.
- "Foretell" left as is, as instructed. Step-size disclosure, `jepa.py` not rerun: nothing to do.

### Other changes

- Section 4: "The spread falls to 0.004 in all ten runs" became "below 0.005 in all ten runs". One run is 0.00479, which rounds to 0.005, so the old sentence was false for that run. It is now keyed and asserted unrounded (max < 0.005).

### Checks

- `check_claims.py` with the new page text: 12 lab states, 30 energy costs, blocks lab within 0.027, four stdout files equal fresh runs, `jepa-results.js` equals the runs, 42 entries, none missing, all verdict assertions pass. The text is from 390/32 with the card headings (`dt`) removed. Card cells then come out in the same order as table cells; the docstring says so. `--slow` was not run (context_share unchanged).
- Built `dist-jepa-fix` on 7742. One browser call at 390/32: opening state and 13 lab states, no overflow, no label outside its drawing or on another label, no console error. The smallest drawing label is 14.8 px by my measure (drawings unchanged). I looked at the closing table with its new row (cards). Server stopped by its pid, port free, dist deleted.
- `find-jsx-comma-text.mjs` is clean. `npm run check:content` passes. Edited files have LF endings and no control bytes. No process words in the bundle or the page.
- `ledger-row-proposal.json` regenerated as revision 2, with the current row in `previousRevisions`. Two hashes changed: `jepa.jsx` and `data-provenance.md`.

## Re-review recheck (round 2)

26 December 2026. Served build: `dist` on port 7750, build started 20:10:51. The newest sources are `jepa.jsx` (20:00:59), `data-provenance.md` (19:57:48) and `page_numbers.py` (20:06:48), all older than the build. Revision 2 of `ledger-row-proposal.json`: all 28 content hashes match, and so do its reviewed-file hashes. This section changes `review.md` again.

**Verdict: ACCEPT.** All three blocking items are closed, there is no regression, and I found nothing that is plainly wrong for a learner.

### The round 1 items

1. **Both forms of the rule: closed.** Each new figure checks against my round 1 recomputation:
   - Section 3, improved form: "0.02 (0.00 to 0.04), not settled". Brightness on scattered holes minus the blurred rule is +0.0169 (−0.0027, +0.0366).
   - The paragraph after the closing table and Readiness now read "level with Ana's scattered holes in its improved form (behind by 0.03 in the plain form we planned)". That is correct.
   - The new closing-table row "the same rule, improved form (section 7) | 0 | 0.86 | 0.99" is correct (0.8599 and 0.9917). It is right to have it, because the paragraph below the table now names the improved form.
   - Section 7's "small but settled: 0.86 instead of 0.85, a gain of 0.01 (0.01 to 0.02)" is correct: +0.0114 (+0.0056, +0.0172). It also removes the old "hardly matters", which contradicted provenance.
   - I agree with leaving the opening unchanged. It compares the rule only with the slow copy ("as good as"), and both forms are not settled there: −0.015 for the plain form and −0.004 for the improved one.
2. **The checker is keyed by phrases: closed.** With my own mutations on the fresh 390/32 page text (card headings removed, as the docstring says), 33 of 34 edits are caught:
   - my twelve from round 1;
   - twenty new ones: the improved-form interval, the gain, "below 0.005", 70 %, 31 %, "practically 0 after 500 steps", 0.43, 0.91, 0.08, 750, 0.93, 0.10, 0.15, "level with Ana's…" (caught in both places), 0.17, 0.19 → 0.20, 0.41 / 0.27, 0.25, and the new closing row.
   
   The real `check_claims.py` on the same text finds 42 entries with none missing; labs and outputs are equal.
3. **Process word: closed.** Provenance says "205: one extra check before the final runs." No process words, paths or user names in the bundle or on the page.

### The author's other points

- **Hyphen-minus: the author is right, and my minor was wrong.** The spoken label of the drawing carries U+2212 ("1; −1"). In the monospace drawing font the minus only looks short.
- **Section 4, "below 0.005 in all ten runs": right and needed.** The largest spread is 0.0048, so "0.004 in all ten" was false for one run.

### Regressions

None. One browser call at 390/32 swept every reachable state: 16, 90 and 24 lab states, plus the opening with every `<details>` open.
- No label outside its drawing, overlapping another or crossed by a stroke.
- No sideways scroll beyond the known KaTeX copy and code block.
- All eight tables become cards.
- No mid-word split, no console error.
- Control gaps are at most 212 px against 844.

### Minor (does not block)

- Provenance overstates where the improved form appears. It says the blurred form is given "beside it wherever the rule is compared with the networks". The section 3 table, the quilt seeds figure and section 3's slow-copy sentence give the plain form only. Replace that clause with: "and the blurred one beside it where the rule is compared with brightness on scattered holes, in the closing table and in Readiness".
- The verdict words "small but settled" are not part of a checked phrase: changing them to "small and not settled" goes unnoticed. The numbers beside them are checked. If you key them, use the phrase `the improvement is small but settled: 0.86 instead of 0.85, a gain of 0.01 (0.01 to 0.02)`.

Evidence: `<scratchpad>/` — `rr2/` (390/32 report, screenshots, page text), `rr_mut2.py` and `rr_mut3.py`.

## After re-review round 2 (editor)
Both round-2 minors applied: data-provenance.md now says where the blurred form is shown; page_numbers.py keys "the improvement is small but settled: ..." (checker passes, 42 entries; fails when the verdict words are changed). Accepted (revision 2).
