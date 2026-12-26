# Few-Shot Learning & N-Way K-Shot Setup

## Author record

25 December 2026. Design, sources, answers to the design review and the frozen plan: `research.md`.

### What was built

- Page: `src/learn/data/topics/few-shot.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/few-shot-reading-flow/`
- Lab model: `src/learn/data/few-shot-model.js`; results and lab drawings: `few-shot-results.js`, `few-shot-signs.js`, written by `make_results.py` here
- Programs, output and runs: `public/learn-code/few-shot/`

### Experiments on the page

| Experiment | Runs | Outcome |
|---|---|---|
| 600 cards, raw pixels, 5 ways, 1 shot | world 203 | 44.0% +/- 0.7, spread 8.9; opening cards (30th from each end) 60% and 31% |
| Same cards or separate cards, untrained encoder minus raw pixels | world 203 | +7.7 +/- 0.72 and +7.3 +/- 1.11; correlation .61 |
| Causes of the spread | world 204, encoder trained in world 0 | examples 46, 50, 37% of the variance at 1 shot (pixels, stroke directions, encoder), 12, 11, 7% at 5; the fall lies above 0 for all three |
| Exact mean against dealt cards | world 203, 2 to 20 ways | all four dealt means inside their 99% intervals |
| Boxes | 200, seeds 20000 to 20199 | usual interval holds its own box 190 of 200, the others' average 72 of 200; no drawing twice: 174 of 200 (160 signs), 146 of 200 (640 signs) |
| Writers alone, scripts and signs alone | 100 boxes each | exact mean moves by 1.28 and 0.82 points |
| Six descriptions | worlds 220 to 229, one training each | main comparison, trained encoder minus stroke directions, 5 ways, 1 shot: +6.2 points (5.2 to 7.2) |
| Linear map, added after the plan was fixed | the same worlds and cards | +9.9 points (9.1 to 10.7) over stroke directions, trained encoder minus map -3.7 (-4.4 to -3.0), 5 ways, 1 shot; ahead of the encoder in all ten worlds at all four settings |

### What changed after the design

- **The frozen plan expected "no drawing twice" to hold at 160 signs. It does not:** 87%, interval 82 to 91%. The sentence "looks like a cure" was taken out.
- The reviewer had 36 of 47 for 640 signs; the full 200 boxes give 146 of 200, inside the same range.
- The linear map changed the conclusion of section 9: learning from other signs helps, and here no network is needed for it. The page says that the row was added later and that one small encoder is no verdict on networks.
- Shared program: a family without room is started again (see `research.md`). With the first version 9 of 334 worlds of 30 scripts could not be made; 61 others are byte for byte the same.
- Practice 7: the design expected the nearest example to be the unfair rule on uneven cards. The class mean is worse (8% against 24% for a sign with one example, guessing 20%); task and solution were rewritten.
- The lab on boxes does not deal again for other numbers of cards; it scales each box's error. The page says so.
- Target of the coverage counts: the mean of the 199 other boxes, not a second set of 200.
- Computing was about 2 hours of one thread on a crowded machine, more than the 20 minutes aimed at; no run was dropped to save time.

### Checks

- `test_glyphs.py`, `test_linear_map.py` (shared) and `test_few_shot.py` pass; copies compared by SHA-256.
- `check_claims.py`: deal lab against Python on 300 cards (10,500 answers, 0 differences), plan and boxes labs, results file written again from the saved runs and compared, only planned worlds in `runs/`, no stand-in left, code on the page equal to the files.
- `check_practice.py`: paper answers of tasks 1, 2, 3 and 5, the guessing band and the numbers of section 6.
- `check_page.mjs`: 390, 768 and 1280 px, each with a measured root of 16 and 32 px, late fonts included, opening state and 19 other lab states: no overflow, no label outside its drawing or on another, none under 12 px, no equation that scrolls, no KaTeX or console error, each lab from drawing to result within one window of 844 px. All drawings and lab states were looked at at 390 px, root 16; drawings and four labs also at root 32, part of them at 1280 px.
- All topic links exist in the navigation data. `npm run check:content` passes.

### Limits

- One made-up family of drawings, difficulty set by hand. Nothing here measures how strong the effects are in photographs.
- One training for each world, one size of encoder, learning rate chosen among three values in world 0.
- Numbers from papers are quoted, none was run again: Vinyals Table 1 (read twice, as table text), Snell, Chen, Wang, Lake, Triantafillou, Agarwal, Lafargue. Dhillon and Cao read in part. No pages of the PDFs were looked at as pictures.
- No library for few-shot learning is installed; none was run.

## Closure, round 1 (25 December 2026, independent closure reviewer)

**Verdict: not accepted yet. Three small text defects block; no experiment has to run again.** Build start 20:50:36, all page sources older.

### Blocking

1. **Route line, top of the page.** It leaves out section 6, but section 9 (on the route) scores everything with "the nearest class mean" and uses 5 shots. The class mean is defined only in section 6. Fix: put section 6 on the route (its "Deeper" part can wait).
2. **Section 4, Agarwal and colleagues.** The page says one task and its queries were kept fixed and accuracy "went from 6% to 95%". Figure 1 of the paper (looked at as a picture) shows two tasks: 6.3% to 87.5% in one, 7.8% to 94.6% in the other. The range 6 to 95 belongs to no single task. Fix: give the two ranges, about 6% to 88% and 8% to 95%.
3. **Section 4, deal lab with 15 queries, against the formula and table under it.** After the example, a sign has only 19 drawings left, so 15 queries are nearly all of them and a new deal repeats most. The upper row therefore has a spread of about 2.3 points (150 first cards, lab model), while the table under it says 5.0 for "queries alone" at 15 queries, and the formula (independent queries) gives 5.0 too. At 5 queries: 7.6 against 8.6; at 1: equal. The page credits the calm wholly to asking more and does not explain the factor of two. Fix: say beside the lab or before the table that 15 of the 19 remaining drawings are asked, so this row is calmer than the formula and the table, which were measured with 100 writers for each sign.

### Minor

- Boxes lab: the paragraph above says that other card numbers are scaled, the lab itself does not. With "the mean of its own box" the count is 190 at all 12 slider places, by construction. One short line in the lab would prevent a wrong conclusion.
- Practice 1, first table: the first column has no name; as cards on a phone every row starts with a lone ":".
- Practice 7: the printed output wraps its last column ("all") under the first even at 1280 px, 16 px font.
- Section 2: "on 100 cards it gave the same 7,500 answers": those were 5-shot cards; the section is about 1 shot.
- Ways-and-shots lab: say that the rule is the class mean.
- `tune.stdout.txt` is not what `tune.py` prints: the program loops over C from 0.0001, the file starts at 0.01 and has an extra line with C = 0.00001. Not shown on the page, but the README calls such files printed output.
- README names no versions of Python or the libraries.
- The "Deeper" parts inside sections 5, 6 and 8 have a visible start but no visible end (as in the accepted opening lesson).
- Practice 7 asks for a check that shot numbers come up equally often; the solution program does not make it.

### Checked

- **Statistics, own code on the saved runs:** 190 and 72 of 200 (Wilson 91 to 97%, 30 to 43%); 174 and 146 of 200; standard errors .0153 and .0076 against .0206 and .0144; ten boxes 94.8% with my own random choices (page 94.7%, printed 95%); writers .0128, signs .0082; 44.0 +/- 0.71, spread 8.9; same cards +7.7 +/- 0.72, r .61, separate +7.3 +/- 1.11; guessing 9 to 22; causes table and shares. The lab's scaling is right: counts at 12 card numbers follow the normal calculation (153 against 158 at 50 cards, 26 against 26 at 5,000).
- **Section 9:** every table cell and difference recomputed from the runs. Worlds 223 and 228 rescored with my own dealer, scoring and linear discriminant (five descriptions, four settings, 600 cards): all 40 within 1 point of the saved values, largest z 2.7; my map equals the shared one. Encoder rows only recomputed from the saved scores. The late addition of the linear map is said plainly, the conclusion is fair, nothing elsewhere contradicts it.
- **Definitions** of way, shot, support, query, episode and chance are right. The opening question is answered in unmarked text (section 4 and the end). Required changes of the design review are on the page.
- **Papers, read as text:** Lake 13.7% and 4.0%; Wang 10,000 and 15; Vinyals 41.7%; Chen 600 and 16; Snell 600 and 15; Dhillon on the standard deviation; Triantafillou 5 to 50 ways; Lafargue closed and open. All agree with the page. Agarwal: see 2.
- **Practice:** `check_practice.py` run, all seven solved, no answer leaks. Practices 4 and 7 with my own code and cards: .713/.733 and .620/.650; .07 against .24 at one example.
- **Browser:** 390 and 768 px at root 32, 1280 px at 16 and 32: opening state and 19 lab states each, no overflow, label fault, small label or console error, labs within one window. Drawings and labs looked at, mostly at 390/32 and in part at 768/32, 1280/16 and 1280/32. All 13 topic links exist in the navigation data; several of those lessons are not finished (does not block). 89 hashes agree. Shared files equal the final ones. CSS braces balanced.

### Not checked

No network was trained; `spread.py`, `rules.py` and `boxes.py` were not run again. `check_claims.py` was not run because it rewrites two repository files; its main comparisons were made separately. Cao and colleagues and the scikit-learn pages were not read. 390 px at root 16 was not repeated.

Evidence: scratchpad `closure/fewshot/` (`stats.py`, `table.py`, `lab_queries.mjs`, `look.cjs`, `shots/`, `papers/`).

## Corrections, closing review round 1

No experiment was rerun. Every point of "## Closure" was accepted.

Blocking
1. Route line: sections 1 to 9; only the "Deeper" parts and section 10 can wait. Repeat found: the five-shot rows of the table in section 4 also use the average before section 6 defines it. The sentence below that table now says so and points to section 6; the plan lab says "pixels, mean of 5 shots".
2. Agarwal: two tasks, 6.3% to 87.5% and 7.8% to 94.6%, 5 ways and 1 shot, read from the picture of figure 1 (its caption gives only 6.3 and 94.6). `research.md` corrected too. No other place names these numbers.
3. Deal lab at 15 queries: the paragraph next to the lab says that 19 drawings of each sign are left and 15 are asked, that the row spreads by about 2.3 points, and that fresh drawings (formula, table) give 5.0. Check: variance of one query 0.0381; sqrt(0.0381/15) = 5.0 points; times sqrt(1 - 15/19) = 2.3 points.

Minor
4. Boxes lab: a note inside the lab, below its result line, says that 600 cards were dealt, that other numbers scale error and interval alike, and that the count for "its own box" therefore stays. The same sentence in the text was removed.
5. Practice 1: first column is headed "Rhythms". No other table on the page has an empty heading.
6. Practice 7: output turned, one line for each number of shots, 27 characters wide; it prints how many signs had each number, and the program asserts that each count is within 90 of 500 (one standard deviation is 21). Same random stream, same scores.
7. Section 2 names the cards of the scikit-learn check: 5 ways, 5 shots, 15 queries of each sign.
8. Ways-and-shots lab: result line and description of the drawing name the nearest class mean.
9. `tune.stdout.txt`: written anew by `tune.py` (0.0005, 0.002, 0.008, penalty). The three lines for the learning rate and every score that both files hold are the same digit for digit. The chosen values stand: rate 0.002; penalty 0.01 raw pixels, 0.1 centred pixels, 100 stroke directions, 100 untrained encoder, 10 trained encoder.
10. README: versions of Python, NumPy, SciPy, scikit-learn, PyTorch.
11. "Deeper" parts in sections 5, 6 and 8 have a line above and below and end with "End of the deeper part." There is no shared style; the classes were already in this lesson's own style file, as in other lessons of the two modules. Section 10 is a whole section and ends at the next heading.

Style: printed output and the lab note are limited by the column width at large text, so the columns of practice 7 stay in line.

Checks after the corrections: `check_page.mjs` (its button name follows the new label) at 390, 768 and 1280 px with root 16 and 32: opening state and every lab state without a finding, no console errors; `check_claims.py`, `check_practice.py`, `test_few_shot.py`, `npm run check:content` passed. Seen as pictures: boxes, ways and plan lab, the deeper parts of sections 5 and 8, practice 1 and the output of practice 7. A first version of the boxes note stood above the result line and made the lab higher than the screen at large text; it was moved.

## Closure, round 2 (25 December 2026, same reviewer)

**Verdict: ACCEPT.** Build start 22:13:14, no lesson source newer. The three blockers and all minors of round 1 are closed.

- **Route:** sections 1 to 9. The five-shot rows in section 4 now say that the average of the five drawings is used and point to section 6; section 6 is on the route before section 9 needs it.
- **Agarwal:** 6.3% to 87.5% and 7.8% to 94.6%, as in figure 1.
- **Deal lab paragraph:** the reason is right. 5.04 points for fresh queries; with 15 of 19 drawn, 5.04 x sqrt(4/18) = 2.38 by the exact formula and 2.3 when dealt in the lab's model. (The factor sqrt(1 - 15/19) in the corrections is an approximation; the page's "about 2.3" is right.)
- **Boxes lab:** the note is correct. At root 32, drawing to result takes 692 px at 390 and 750 px at 768; with the note 833 and 945. The note never changes, so the control rule holds.
- **Practice 1 heading, practice 7 output, section 2's cards, the ways lab's rule, ends of the deeper parts:** done, and looked at except the ways lab (its text was checked).
- **Rerun here:** `uneven_cards.py` and all four calls of `tune.py` print the shipped files, line ends aside. The scores of practice 7 and every tuning result that both versions hold are unchanged. README versions equal the installed ones.
- **Deal lab against my own Python,** drawings taken from the generator: 0 differences in 10,500 answers. `check_claims.py` was not run: it still writes the two data files again.
- **Layout:** `check_page.mjs` at 390, 768 and 1280 px, root 16 and 32: six opening states and 114 lab states without a finding, no console errors. 89 hashes agree.

Minor, does not block: section 4 says "In this box", but "box" as a collection of signs and writers is explained in section 8. "In this collection" would do.

After round 2 (coordinator): section 4 "In this box" now reads "In this collection", the reviewer's one remaining minor. Hashes renewed.
