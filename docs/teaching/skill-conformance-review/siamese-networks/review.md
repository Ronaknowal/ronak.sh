# Siamese Networks

## Author record

26 December 2026. Design, sources, answers to the ten points of the design review and the frozen plan: `research.md`.

### What was built

- Page: `src/learn/data/topics/siamese.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/siamese-reading-flow/`
- Lab model and results: `src/learn/data/siamese-model.js`; `src/learn/data/siamese-results.js`, written by `make_results.py` here
- Programs, output, runs and tests: `public/learn-code/siamese/`

The numbers below are those after the corrections of closure round 1.

### Final experiments (equal error rate on 200 new newts, six runs, 95% t interval of the mean paired difference)

| Plan | Outcome | Rule written beforehand |
|---|---|---|
| E1, 100 / 400 / 1,600 newts | 20.4 / 8.2 / 3.1%; 100 minus 1,600: 17.3 (16.3 to 18.3) | above 5: met |
| E1, own newts' new photos at 100 | 12.4%; new newts are 8.0 (7.3 to 8.6) worse | above 0: met. The network also learned photos by heart, and the page says so |
| E2, separate / all / pushing / nearest | 10.9 / 9.1 / 8.3 / 3.1%; all minus nearest 6.0 (5.3 to 6.7) | above 2: met |
| E2, all minus pushing | 0.8 (0.4 to 1.3) | reported: dilution is a small part |
| E3, 400 x 8 / couples / 1,600 x 2 | 7.7 / 14.0 / 13.0%; couples minus 400 x 8: 6.3 (5.6 to 6.9) | above 3: met. Couples minus 1,600 x 2: 0.99 (-0.04 to 2.01), not settled |
| E4, triplet / names / two networks | 4.9 / 17.6 / 33.0% | table only. Two of the six two-network runs stayed at every distance 1/2 |
| E5, E6 | see `verify.stdout.txt`, `report.stdout.txt` and the page | printed whatever happened |

### Expectations that failed

- We expected 1,600 newts with two photos to beat 400 with eight. They lost.
- We expected dilution to explain the gain of the nearest strangers. It explains little.
- We expected bent photos to defeat a network that never saw them. It lost far less than the hand rule.
- We expected double names in the album to do damage. One pilot saw almost none.

### What changed after the plan

- `compare.py` saves after every training, because the queue allows ten minutes a call. One call was stopped by the author after three trainings of run 2 and before anything was saved; run 2 was then made from the start with the same seeds.
- The hand rule and the linear map were scored on the test newts before the networks were. No setting moved afterwards.
- The bend drawing also shows the networks that were never shown the bend. They were in the plan as numbers.
- Run 0 at 4,500 steps was added after runs 0 and 4 were seen (`runs/longer.json`), on the module's rule for comparisons. Nearest / pushing / separate / all: 2.7 / 8.4 / 9.1 / 10.9%. 400 x 8 / couples / 1,600 x 2, each at its own step size: 14.1 / 15.6 / 16.0%. Eight photos stay ahead; the lead over the couples shrinks from 5.2 to 1.4 points in this run. The two networks were not repeated at 4,500 steps.

### The linear map asked for in round 6

This lesson has no glyphs, so `sm-shared/glyphs/linear_map.py` does not apply. `linear_rival.py` carries the same idea to newts: linear discriminant analysis on cleaned photos, learned from each run's album. It was in the plan before the freeze. Equal error rate 17.6%, against 29.5% for the same pictures without learning and 3.1% for the network. The page therefore never says that only a network can learn from the album.

### Sources

Read as text: Bromley, Koch, Hermans table 1, Matthé, Rotella; in stage 2 also Wu table 1 (30.1 and 49.4), Musgrave (one cut-off for all pairs, class-disjoint cross-validation, "most methods perform similarly"), FaceNet (semi-hard, collapse, cut-off from other splits) and the documentation page of `ContrastiveLoss` (margin 1, no squares, average over non-zero terms). The study of 2016 behind "21.3%" and "200%" was read only as cited by Matthé; the page says so. Chopra 2005 has no link on the page.

### Checks

- `test_siamese.py`: 9 tests pass (one network is symmetric, the loss by hand, slopes from both photos, error rates, the S-bend changes nothing else, the count, the right card among N against listing all boxes, the hand rule, the linear map).
- `check_claims.py`: the three labs against Python over their whole grid (2,528 states, none wrong); the printed results found on the page.
- `check_practice.py`: every hand calculation of the practice. Task 7 was run once on a processor (`fading.py`).
- `check_page.mjs`: 390, 768 and 1280 px, each with a measured root of 16 and 32 px, late fonts, opening state and twelve other lab states. All drawings and lab states were looked at at 390 px with root 16, the drawings and opening labs also with root 32.
- All topic links exist in the navigation data. `npm run check:content` passes.

### Limits

- Invented newts, one network size, one search seed for the settings. The five smaller albums took the largest step size their search allowed (.03).
- The two-network trainings are fragile at the chosen step size (.001): two of six stayed at the start, and .003 did so in the search.
- 4,500 steps: one run only.
- `pytorch-metric-learning` was not installed or run; the page says so.
- `npm run build` was not run, only the build of this one lesson.

## Closure (round 1, 26 December 2026, independent reviewer)

**Verdict: NOT YET ACCEPTED.** The measurements, the hand calculations and the labs are right. Seven points must change: one needs a small search and probably new runs, one is drawing code, five are text.

### Blocking

1. **Practice 4, solution (wrong arithmetic).** E costs 84 and C costs 120, a lead of 36. The text says that one wrong umbrella a day "adds 40 and takes most of the lead over C away". 40 is more than 36: it takes all of it (84 + 40 = 124, or 121 if the clerk is spared three umbrellas). Say that E then costs more than C.
2. **Section 4, one album with two scores.** The first drawing shows 400 newts x 8 photos at 9.0 to 10.5% (mean 9.7), the second shows the same album at 7.4 to 8.4% (mean 8.0). The page never says why. The cause is the batch: 32 newts x 4 photos in the first, 64 newts x 2 photos in all three rows of the second. The difference is 1.7 points (1.2 to 2.1). State the batch where the second drawing stands.
3. **Section 4, the lead of 8.7 points rests on a setting that was never searched for the small albums.** They used step size .003, found for 1,600 newts x 8, and the page does not say so. I trained run 0 again with the lesson's own program on the processor. The couples album has 12.8% errors on the test newts at step .01 (13.2% on the development newts), against 17.0% at .003 in the lesson's run and 20.9% at .001. The album 400 x 8 has 8.9% at .001 and 8.3% at .003. So with the better of the steps tried, the gap in this run is 4.5 points, not 8.7. The order stays, the size does not. I did not get results for 400 x 8 or 1,600 x 2 at .01, so "about equally well" for the two albums with 1,600 same pairs is open too. Required: the same small search (three step sizes, development newts) for all three albums, then the six runs at each one's best step, and the numbers, interval, drawing and longer run made to agree. If this is not done, the page must say beside 8.7 that the setting was not searched, that the one check here cut the gap to about half, and must drop "about equally well".
4. **Section 4, "a small album is a reason to stop early".** The page's own numbers contradict it: the smallest album (100 newts) did not get worse with 4,500 steps (run 0: 22.5 to 21.9%). Only the three albums of 3,200 photos did, in one run. Limit the sentence to them and to one run. Say beside "8.7 points" that this is the gap at 1,500 steps; at present the reader learns it one paragraph later.
5. **Section 8, table and section 2, two networks.** "Two separate networks, separate pairs, 33.0%" stands beside one network with *nearest* strangers, 3.1%. The like-for-like partner is one network with separate pairs, 10.9% (section 5). Add that row or name the number in the paragraph below, and give the mean of the four runs that started (24.9%) beside "two of six never started". Also say that triplets, names and two networks were not repeated with longer training, as was done for the ways in section 5.
6. **Opening and final answer.** A simple rival won: hand rule 1.7%, network 3.5% on the same questions. The opening says nothing about it, and section 10 says only that a hand-made rule "may beat the network". The module's rule asks for both. One plain sentence in the opening, and in section 10 that in our pond the rule *did* win until newts bent in a way it did not know, and that a rule told about the bend caught up for nine times the work.
7. **Lines and marks over labels.**
   - `Runs` (three scores, albums, strangers) and `BendsFigure`: the vertical grid lines run through the row names at every width.
   - `BendsFigure` at 1280 px, root 16: the blue circles of the row "up to 1.6" lie on the name "S-bend up to 3.2".
   - `TrapFigure` at 390 px (root 16 and 32) and 768 px (root 32): the dashed cut-off runs along "0.6" and "0.7", and "newt A" touches "0.2".
   - `EstimateFigure`: the 750 line runs through "equal errors"; "0" and "0.4" touch at the corner.
   - `PondLab`: the diamond touches the tick number below it (100, 200 or 400) in many states, the opening one included.
   - `CardsFigure`: the vertical axis has no name. Write what the per cent are.

### Minor

- Section 9: "With 200 cards the right one is nearest in 84%" stands below a drawing that shows 79% for one photo. Both are right (other questions: the sixth photo of each newt, 200 questions; photos 2 and 3, 400 questions). Say so in half a sentence.
- The 95% t interval at first use (section 4): one clause on what it covers, or a link to Few-Shot Learning, which explains it.
- `data-provenance.md`: the settings of the linear map were fixed after the hand rule had met the test newts (so the coordinator's brief; the provenance says only that the map was added before the test newts were made). No harm, because development newts chose them, but one sentence belongs there. "On the advice of a reviewer", "our first version", "the published version" and "an earlier version" are process words.
- "Run 0" in the caption of section 6 is not explained: "the first of the six runs".
- Readiness: the comparison with a simple rule, an outcome of the lesson, is missing.
- `runs/vectors-*.npz` (4.3 MB) are needed by `verify.py` and `report.py`. Stored as float16 they would take about half. Nothing in the folder is superfluous.
- Length: a first reader is most likely to stop in the three number paragraphs after the second drawing of section 4, and at the nine-row table of section 9. The linear map and "guessing" rows could go below the table in one sentence.

### Checked

- **By my own program:** hand trace (1, 1.41, 7.21, 5, 5.83, 4.47, 2.83), pair and batch counts, loss at 1/2, all t intervals from the raw runs, equal error rates from the saved vectors (2.9 to 3.4%), both cut-offs of all runs, the pond (104.2 to 107.1; short list 249.5 to 251.1; own card in the first ten 99.0%; perfect matcher 216 to 290), the count table, 1 in 1,759.
- **S-bend intervals:** redrawing test newts and one run, 500 times: 0.3 to 3.3, -3.5 to -0.4, -15.7 to -10.2 (page 0.4 to 3.4, 0.5 to 3.5, 10.3 to 15.6). Redrawing six runs instead of one gives 0.3 to 2.8, -3.2 to -0.8, -15.7 to -9.9. The sentence on the page says correctly what is redrawn, and each claim survives.
- **Own search for the small albums, run 0, my trainings on the processor:** see blocking point 3. One run, four or fewer settings an album; the lesson's .003 results come from its graphics card.
- **Programs:** `verify.py`, `report.py`, `newts.py` and `library_loss.py` print exactly the saved output; 9 tests pass. The trainings, the hand rule, the linear map and `fading.py` were not rerun.
- **Labs:** 392 states each at 1280 px (root 16 and 32), 390 and 768 px (root 32) against my own calculation: none wrong (one printed 0.30 is 0.295 rounded). Opening states match their controls. No gap from a control to what it changes is over 280 px.
- **Layout:** 390, 768 and 1280 px, each with a measured root of 16 and 32 px; drawings looked at in all of them except 1280 px with root 32, which was checked by script only. No sideways scroll of page, tables or equations, also with fonts delayed by 3.5 seconds; no console errors.
- **Practice:** all seven solved; only task 4 is wrong. No answer found in the body, labels, outputs or lab states.
- **Papers seen as pictures:** Hermans table 1, Koch table 2, Wu table 1: all numbers agree. Matthé read as text: "a 200% positively biased population size with a FRR of 21.3%" is cited there from Morrison 2016, and the page marks it as second hand. Bromley and Musgrave read only in the author's text copies.
- **Design review:** all ten changes are on the page. The failed expectation about bent photos is given without an untested reason. The early trials (double names, 4,000 steps) are marked, and no conclusion rests on them.
- **Borders:** no contradiction with M9's and M10's designs, S3 or the loss lesson; Matching Networks already links here for "none of these".
- **Freshness and hashes:** all topic sources are older than the build start (02:19:44); all 43 hashes agree. All links exist.

### Not checked

The step .01 for 400 x 8 and 1,600 x 2 (two jobs still waited in the queue when the time was up; I stopped them); Rotella, FaceNet, Bromley and Musgrave as pictures; the lesson's own trainings, the hand rule and `fading.py` by rerun; whether triplets, names or two networks catch up with longer training.

Evidence: scratchpad `closure/siamese/` (calc.py, lab.py, exp.py, br.mjs, shots).

## Corrections (26 December 2026, author)

### Blocking

1. Practice 4 now says that E then costs more than C. `check_practice.py` asserts 124 and 121 against 120.
2. The batch is named below the second drawing: 64 newts x 2 photos there, 32 x 4 in the first. With the new settings the 400 newts have 8.2 and 7.7%; the difference is 0.5 (-0.4 to 1.3), not settled.
3. Own step size for each small album. The rule was written in `research.md` before the search. The two smaller albums of the first drawing (100 and 400 newts) had the same fault, so they were searched and trained again too. Everything is in `runs/search-small.json`; the old scores stay under `step .003: ...`. All five took .03, the edge of the rule; the page says that a larger step might do better. The gap is now 6.3 points (5.6 to 6.9), not 8.7. "About equally well" is gone: the lead of 1,600 x 2 is 0.99 (-0.04 to 2.01), not settled. Numbers, intervals, both drawings and the longer run follow. The opening, closing table and Readiness held none of the changed numbers.
   Card time: 28.5 minutes, 3.5 over the 25 allowed. The two extra albums cost about 9 of them.
4. "A small album is a reason to stop early" is gone. The page now speaks of the three albums of 3,200 photos in one long run; the 6.3 points carry "after 1,500 steps".
5. Section 8: new row "one network, separate pairs, 10.9%", the mean 24.9% of the four runs that started, and the sentence that this table was not repeated with longer training. Section 2 says "on the same kind of pairs".
6. The hand rule's win stands in the opening and, with 1.7 against 3.5%, in section 10.
7. Drawings: grid lines are now short ticks on each row's own axis; rows of the bend drawing have a fixed distance; the trap, estimate, pond and card drawings have more room, and the card drawing names its axis. `check_page.mjs` now also reports a line or mark over a label, with a control that must be reported.

### Minor

- Section 9: the 84% use another photo as the question than the 79% of the drawing; said there.
- Section 4: one sentence on what the interval covers, and a link to Few-Shot Learning.
- Section 6 caption: "the first of the six runs". Readiness: comparison with a simple rule added.
- Provenance: order of the linear map's settings and the hand rule's test; process words removed; the second search described.
- Section 9 table: linear map and guessing now stand below it. Section 4: the longer-run paragraph is shorter, but the batch and step-size notes needed a paragraph of their own.
- Not done: `vectors-*.npz` as float16. It would save 2.2 MB, but five printed values of `verify.py` moved in their last digit, so float32 stays.

### Checked again

9 tests, `check_practice.py`, `check_claims.py` (2,528 lab states, none wrong; no number missing) and `check:content` pass. `check_page.mjs` finds nothing at 390, 768 and 1280 px, each with root 16 and 32. The changed drawings were looked at at 390 px (both roots), 768 px (root 32) and 1280 px (root 16). After that one sentence of section 4 was reworded and the lesson built again; the layout checks were not repeated for it.

## Closure recheck (round 2, 26 December 2026, independent reviewer)

**ACCEPT.** All seven points of round 1 are closed. No regression found.

- **Section 4 from the raw runs:** 7.7 / 14.0 / 13.0%; couples minus 400 x 8 6.28 (5.60 to 6.95); couples minus 1,600 x 2 0.99 (-0.04 to 2.01); 20.4 / 8.2 / 3.1%; 17.3 (16.3 to 18.3); own newts to new newts 8.0 (7.3 to 8.6); 400 newts minus 400 x 8 0.46 (-0.42 to 1.34). Longer run 14.1 / 15.6 / 16.0%, lead 5.2 to 1.4, 21.7 against 2.7%. All as on the page. Old values stand only in `report.stdout.txt` and `runs/`, under `step .003`.
- **Search:** the rule was written to `research.md` at 03:48:50; `search-small.json` was finished at 04:01. It was followed.
- **Open edge (.03):** it cannot plausibly turn a conclusion. From .01 to .03 the development errors fell by 0.7 (400 x 8), 1.4 (couples), 1.5 (1,600 x 2) and 0.9 points (100 newts). The lead of eight photos went from 7.3 to 6.6 over the couples and from 6.4 to 5.6 over 1,600 x 2; 100 newts stay 16 points behind the 1,600. Only the sizes can move. Couples against 1,600 x 2 could be decided by it, but the page calls that not settled. The page states the open edge in the same section, two paragraphs below the comparison. No further run is needed. If one is wanted: one development run at .1 for 400 x 8 and one for the couples.
- **Card time:** 28.5 of 25 minutes. The two added albums followed the same rule and the same choice; they changed no choice for the other three.
- **Other text:** "stop early" is gone; the claim is limited to the three albums in one run. Section 8 has 10.9%, 24.9% (24.86) and the sentence on longer training. The hand rule stands in the opening and section 10. Practice 4: 84 + 40 = 124, or 121, against 120; correct. The reworded closing sentence of section 4 is true for all three albums. No practice answer leaks.
- **Browser:** 768/16, 1280/32, 1280/16, 390/32 and 390/16 with late fonts: no sideways scroll, no console error, no line through a label. The changed drawings were looked at in all of these but 390/32. 392 lab states at 390/16 agree with my own calculation (one harmless rounding, .295 shown as 0.30).
- **Files:** 44 hashes good; no page or program source is newer than the build start (06:22:21).

### Minor

- Section 5 says "three step sizes and three margins". `search.json` holds four margins for each way (.5, .7, 1, 1.3). Write "four margins".
- Section 4 is the longest of the short route after section 9 (about 630 words). It still carries a first reader, because the question and the answer come first. To shorten it, put "Two notes for a fair reading" and "Would longer training change this?" into one closed part, and keep one open sentence: "In one run with 4,500 steps the lead shrank to 1.4 points, and a larger step might lower the small albums' errors further." The explanation of the interval may stay open.

### Not checked

No training was repeated; the new scores are taken from the stored runs. 768/32 was not run again.


## After round 2 (editor)

Section 5 now says "four margins", as in search.json. Section 4 keeps its length: the reviewer finds that it carries a first reader. No other change.
