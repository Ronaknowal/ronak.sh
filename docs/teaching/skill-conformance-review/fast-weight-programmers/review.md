## Author record

Topic `fast-weight-programmers`, "Fast-Weight Programmers", 25 December 2026. Design, its review and the plan frozen before the runs: `research.md` (section 17 is the plan and the settings runs).

### What was built
- Page `src/learn/data/topics/fast-weights.jsx`: eight sections, eight practices. Drawings and three labs in `src/learn/components/lesson-labs/fast-weights-reading-flow/`; model `src/learn/data/fast-weights-model.js`; saved results `src/learn/data/fast-weights-results.js` (made by `make_results.py`).
- Programs, tests, printed output and raw runs in `public/learn-code/fast-weights/`.

### The review's 17 changes
All applied, none objected to; each was first checked with other seeds (table in `research.md`, section 17). In short: adding is divided by the squared length (law 1 - K/(K+d-1)); the notebook uses sign, loudness, sharpness and volume; both dials are shown best for the free evenings; whitening is a named rival; the trained writers' own numbers stand on the moved microphones; bits beside numbers; crosstalk, bleed, never leak; practice 5 replaced; the names Kaczmarz, Widrow-Hoff and recursive least squares do not appear.
Differences from the plan: training length 1,000 and 3,000 steps instead of 1,500 and 4,500 (time budget, written down before the runs); the errors by age for any strength are now exact, not simulated.

### Final runs (ten writers for each way, seeds 200 to 209, 16 pairs, bleed .6)
| Way | mean | 95% t interval | law | same evenings, exact map |
| --- | --- | --- | --- | --- |
| adding | .3039 | .3037 to .3041 | .3043 | .3032 |
| correcting | .1178 | .1178 to .1178 | .1181 | .1177 |
| notebook by likeness | .2772 | .2771 to .2774 | none | none |

All five success lines were met: (1), (2) above; (3) largest entry off the identity .029; (4) at bleed 0 every trained writer is worse than raw voices (.66 against .12); (5) writers trained without bleed .1194, raw .1193. The interval covers training luck only; the test evenings were the same for all.
Seen before the final runs: the laws, my pilots, the reviewer's runs. The page says that the results are a check.
Rates by the frozen rule: adding .3 (after .1 and .3 were added because .03 was an edge), notebook .01, correcting .003.

### Checks
- `check_claims.py`: numbers on the page against the programs, the page's model against `club.py` and drawn evenings. `check_practice.py`: every answer and hint. `test_fast_weights.py`: nine tests.
- `check_page.mjs` at several widths and text sizes; see the last lines of this record.

### Open points for a reviewer
- The published table (WikiText-103) and the 2016 and 2024 papers were read in text extracted from the PDFs, not against the picture of the page. The 1992 paper and the priority statement were read in the author's own web version.
- The notebook with raw voices under bleed was not run; the page does not mention it.
- Lab curves for the notebook and the best fit are averages over 1,500 evenings.

### Last browser round
390, 768 and 1280 px, each with a root text size of 16 and 32 px (measured), late fonts awaited, all details open: no sideways scrolling, no label outside or on another, no scrolling equation, no console error, in 127 lab states. At 32 px text a lab with its result sentence is taller than one screen (up to 1,233 of 844 px); its controls stand directly below the drawing. All drawings and lab states far from the opening one were looked at.

## Closure (round 1, 25 December 2026, independent closure reviewer)

**Verdict: NOT YET ACCEPTED. Two blocking defects, both in the text; no new training is needed.** Sources (newest 22:15) are older than the build start (22:28). All 29 hashes in the ledger proposal match.

### Blocking
1. **Section 7, table of trained writers: the notebook is compared unevenly away from 16 pairs, and the page does not say so.** In `train_writer.py` adding has the volume d/(K + a), so it is told the number of pairs K and turns itself down to suit; the notebook has one fixed volume, learned at 16 pairs. The page calls both simply "volume". The table then shows the notebook at 0.803 against 0.643 for adding at 4 pairs, the reverse of section 6 (0.617 against 0.636). Measured on the page's test evenings with the retrained writer of seed 200: notebook with its dials picked for each length on other evenings 0.630, 0.443, 0.277, 0.161; adding with one fixed volume 0.750, 0.535, 0.304, 0.569. So the dial makes the gap, not the way of reading.
   *Fix:* either give the notebook dials picked for each length (state how) or keep the numbers and say beside the table that adding's volume follows a formula in the number of pairs while the notebook's stays as learned for 16, so its rows at 4, 8 and 32 pairs are not an even comparison, and that with suitable dials it is slightly ahead of adding, as in section 6. Where the dials are introduced, say that adding learns the number a in d/(K + a).
2. **Section 6, after the last lab: "A strength of 0.2 or 0.3 is slower but far better in the end."** With noise 1, which the paragraph is about, it is not slower. After 1, 2, 4 and 8 pairs strength 0.3 misses 0.95, 0.90, 0.82, 0.68, strength 0.2 misses 0.97, 0.93, 0.86, 0.74, full strength 1.06, 1.08, 1.15, 1.23. The reader can see this in the lab. *Fix:* "is better from the first pair on"; "slower" is true only without noise, or of 0.2 against 0.3.

### Minor
- Section 7, similarity picture: text and key say "1 on the diagonal". The program scales the *mean* of the diagonal to 1; before training the diagonal runs from 0.82 to 1.10, and the corners are visibly darker. Say "1 on average".
- Section 4: "On the right stands a list ... On the left" follows a drawing whose two halves stand one above the other. Say "on the right of the equation".
- Section 7: "with the same search for every way": adding was also tried at rates 0.1 and 0.3, and 0.3 was used. Say that the search was extended where the best rate lay at its edge.
- Section 7: that this is a small check and no evidence about large models stands only in the last skippable part. Half a sentence in section 7 would reach every reader.
- Section 5 gives Ines's squared error summed over three loudspeakers (3.8); a few lines later errors are per loudspeaker with silence 1. One clause would prevent a wrong comparison.
- Section 6 says adding is one gradient step on the whole soundcheck; with pairs divided by their squared length this holds for voices of length 1, or with a step for each pair.
- Lab 3: the curve of adding is almost covered by that of the notebook; the key prints both values, so it can be read.

### Checked
- *Own code, own seeds:* hand trace; dials table for free evenings (6,000 evenings, 2,000 at 64 singers) within .006, errors by age; crossings at 32 and between 256 and 257 singers ("near 255" is right); laws for adding and correcting at 4 to 32 pairs within .008; notebook in its best form .624, .435, .280, .160; whitening .324, .131, .120, own voices .065; raw and exact map after a move. Softmax argument, table of conditions and gradient reading checked by hand.
- *Training:* all three ways retrained for seed 200 and one seed of my own (777). Seed 200 repeats the saved values to four digits; seed 777 agrees to .002.
- *Programs:* `desk.py`, `how_many.py`, `rule_evening.py` run from a copy give the saved output. `check_claims.py`: 71 claims, 0 wrong. The code shown in practice 8 prints the table shown.
- *Even comparisons elsewhere:* length, sign, loudness and both dials are treated alike in sections 5 and 6; "worse from 12 singers" appears only under "full strength, best volume". Nothing on the page rests on the notebook with raw voices under bleed.
- *Honesty:* the page says that the interval covers training luck only, and that the results are a check of known laws.
- *Design review:* all 17 changes are on the page; number 2 is weakened by blocking defect 1.
- *Sources:* WikiText-103 numbers compared with the picture of Table 2 in the PDF: all six correct, test columns. Dates, priority and the 1981 and 1982 names agree with the author's page, read through a page reader.
- *Overlap:* RWKV, Titans and Sparse & Linear: same rule, no contradiction; the turned matrix is mentioned. The single write is a short reminder.
- *As a learner:* one story; the answer stands plain and unmarked in section 8; the three deeper parts can be skipped. I stopped at the 0.803 (blocking defect 1).
- *Practices:* all eight solved, all answers right, no leak found.
- *Browser:* 1280 at 16 px; 390, 768 and 1280 at 32 px, fonts held back 2.5 s. No overflow, clipped equation, split word or console error. Lab states far from the opening ones agree with my calculation. Largest gap from a control to anything it changes: 588 of 1,024 px. At 32 px a lab with its sentence is up to 1,295 px tall, but the controls stand between drawing and sentence: usable.

### Not checked
The parked-car details in the 1992 paper, the 2016, 2023 and 2024 papers; `lab_curves.py` was not rerun (its curves were compared at four states for the best fit, not for the notebook); `test_fast_weights.py` was not run; 390 and 768 px at 16 px; keyboard use of the labs; the other trained seeds.

## Corrections (author, after closure round 1)

No point is disputed.

**Blocking**
1. *Table of trained writers.* `train_writer.py dials` trains the 30 writers again from the same seeds, stops unless they repeat the saved scores, saves their key maps (`runs/dials.json`), and picks the dials for each number of pairs on 2,000 other evenings (generators 3104 to 3132), by one rule for all three ways: strength or sharpness off a grid, volume by its formula. The rule stands in `research.md`, written before the run. Means at 4 / 8 / 16 / 32 pairs: adding .642 / .467 / .304 / .182, correcting .593 / .345 / .118 / .014, notebook .630 / .443 / .278 / .162. The order of section 6 is back at every length. Correcting: strength 1 and a volume between .99 and 1.01 are picked, and nothing changes. The page says how the dials were picked, that adding learns a in d/(K + a), and that the notebook would miss .803 at 4 pairs with its volume for 16.
   Places that rest on the old rows: the paragraph after the table (changed). Training curves and the moved microphones are at 16 pairs, the practised length, and stay; the page shows only correcting after the move. No practice, lab key or drawing used the old rows.
2. *Noise.* The sentence in section 6 now says: full strength 1.04 after one pair and 1.22 after eight; .2 and .3 are better from the first pair on, .3 misses .69 after eight; without noise a small strength is only slower. (Exact law; the reviewer's drawn values are 1.06 and 1.23.)

**Minor**
- Diagonal "1 on average", in text and key.
- "On the right of the equation", "on its left".
- Section 7: larger rates were tried for adding, because its best rate lay at the edge.
- Section 7: 65 slow weights and linear rules are no evidence about large models.
- Section 5: Ines's errors are named as sums over three loudspeakers.
- Section 6: one gradient step as it stands for length 1; otherwise each pair has a step size of its own.
- Lab 3: adding is dashed and drawn over a thicker notebook line, so both show; the key has the same marks.

**Checks.** `check_claims.py` 77 claims, 0 wrong; it writes nothing (hashes before and after are equal). Nine tests pass.

Layout after the corrections, on the rebuilt page at 390, 768 and 1280 px, each with root text of 16 and 32 px: no overflow, no label collision, no scrolling equation, no console error in any lab state. At 32 px the rule lab with its sentence is taller than the window (up to 1,233 of 844 px), because the controls stand between the drawing and the sentence.

## Closure recheck (round 2, 25 December 2026, independent closure reviewer)

**Verdict: ACCEPT.** Nothing blocks. All 30 hashes match; the newest source (23:03) is older than the build start (23:16).

### Blocking points of round 1
1. **Table of trained writers: closed.** With my own arithmetic on the key maps and dials in `runs/dials.json`, all 120 saved scores repeat to rounding error, with means .6422 / .4673 / .3039 / .1822, .5926 / .3452 / .1178 / .0142 and .6303 / .4433 / .2778 / .1620. The same key maps with the dials as trained give the 120 scores in `final.json` to rounding error, so they are the same writers. The dials come from other generators (3104 to 3132) than the test evenings (4244 to 4272), by one rule: strength or sharpness off a grid, volume by its formula. For seed 200 my own search on those evenings finds the same dials. On fresh evenings of my own the order is the same at every length. The new mode does what the text says. The letter a is explained where the dials are introduced, with its best value 7. The .803 stands as a warning about a badly set dial. "Within 0.001" for the other two ways is right.
   Nothing else rests on the old rows: the training curves and the moved microphones are at 16 pairs, and only correcting is shown after the move.
2. **Noise: closed.** Exact law at full strength: 1.042 after one pair, 1.219 after eight. Strength .3: .951 and .687; strength .2: .962 and .738. Both are ahead from the first pair on.

### Minor points of round 1
All closed on the rendered page: 1 on average (text and key), right and left of the equation, the longer search for adding, no evidence about large models in section 7, sums over three loudspeakers, the condition for one gradient step, the dashed curve of adding with the same mark in the key.

### Regressions
`check_claims.py`: 77 claims, 0 wrong. Page seen at 390, 768 and 1280 px, each at root 16 and 32 px, with fonts held back: no overflow, clipped equation, split word or console error. The largest gap from a control to anything it changes is 588 of 1,024 px. Lab readouts are unchanged.

### Left as minor, not blocking
- `data-provenance.md` says the ten writers were "tested once". The table was scored a second time on the same test evenings after the dials were picked anew. "Tested on 4,000 new evenings" would be exact.
- "Left with its volume for 16 pairs, would miss 0.803": the sharpness was left as trained too. "Left with its dials for 16 pairs" is exact.

### Not checked
The writers were not trained again in this round; round 1 repeated seed 200 of each way. The open points of round 1 on the 1992, 2016, 2023 and 2024 papers, `lab_curves.py`, the nine tests and keyboard use remain.

After round 2 (coordinator): the two wording minors are done ("with its dials for 16 pairs"; "tested on 4,000 new evenings"). Hashes renewed.
