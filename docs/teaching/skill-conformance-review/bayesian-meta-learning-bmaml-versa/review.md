# Bayesian Meta-Learning (BMAML, VERSA)

## Author record

26 December 2026. Design, sources, the design review, the author's answer to its 15 points and the frozen final plan: `research.md`.

### What was built

- Page: `src/learn/data/topics/meta-bayes.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/meta-bayes-reading-flow/`
- Lab model and results: `src/learn/data/meta-bayes-model.js`; `src/learn/data/meta-bayes-results.js`, written by `make_results.py` here
- Programs, output and runs: `public/learn-code/meta-bayes/`

### Results on the page

| Matter | Runs | Outcome |
|---|---|---|
| One maker, one adapted answer | exact | 92.0, 76.3, 49.9% over 1, 7, 30 days |
| Two makers | exact | belief 95.0 / 95.0 / -4.508; one bell 95.1 / 83.1 / -4.883; one answer 49.4 / 12.9 / -7.563; best curve with one width 93.8 / 74.0 / -4.749 (all / unclear / score) |
| a. Unclear clocks, two-bell network minus bell | ten books a size | 1,000: +11.8 points [10.9, 12.8], own coverage 95.0% [94.3, 95.8]: passed. 100: +8.6 [5.7, 11.5], own coverage 92.1% [89.95, 94.2]: second half missed by .05 points; the page says so |
| b. Two-bell minus one-bell network, score | same | 1,000: +.150 [.119, .182], 10 of 10. 100: +.184 [.078, .290], 9 of 10 |
| c. Two-bell network minus the book itself, score | same | 1,000: -.008 [-.024, +.008]. 100: -.146 [-.197, -.095], behind in 10 of 10 |
| d. Particles, push minus none, total coverage | same, 100 and 300 steps | 1,000: +8.6 points [8.4, 8.9]; 100: +8.2 [7.4, 9.0]; the same at 300 steps |
| Learned starts, push minus none, score | ten books of 1,000 | -.10 [-.31, +.11], better in 4 of 10; one book went astray with the push (-5.79) |
| Small books, one maker | 300 books up to 20 clocks, 100 above | 5 clocks: bell 86.9%, averaged over spreads 93.0%, the book itself 69.0% |
| Longer training, stronger pull | three books; ten books | nothing changes (`longer.stdout.txt`, `wider.stdout.txt`; the second was added after the finals and the page says so) |

### What changed after the design review

- All 15 points. Every method reads the whole book; the book itself is a method; exact values without intervals; three horizons together; days slider in lab 1.
- Fallen from the design: "plain moments are safest at 100 past clocks", the collapse of two fitted bells, networks that fail at 100 clocks.
- Practice 2 asks for the group in which a colleague with one width fails (one and eight readings). Practice 5 gives five answers for two clocks and asks which doubt they show. The mixed-K numbers are not on the page.
- New on the page, seen in the lab: particles left on the wrong side keep their full shares. At mean 2.5 two of five stay there (-1.46 and -0.69, after 100 and after 200 steps) and count two fifths; the exact belief gives that maker 0.3%.

### Checks

- `test_meta_bayes.py`: 7 tests pass.
- `check_claims.py` (writes nothing): labs against Python, 3,840 states of lab 1 within 5e-10 minutes, lab 2 rules within .007 minutes, particles within 2e-7; exact tables against the programs; practice 1, 2, 6 recomputed, 7 run. Of the answers searched for, only 97.9% (coverage of 20 particles) and 83.5 (other rows) occur in outputs, with another meaning.
- `browser_check.cjs`: 390, 768, 1280 px at 16 and measured 32 px root; 295 lab states each; last build. No page overflow, no page error, no label problem. The code listing scrolls in its own box at 390/32. Lab 1 is close to the window at 1280/32 (871 of 900) and 768/32 (933 of 1,024).
- `check_page.mjs`: text, 28 links (all ids in the navigation, all files present), 35 lab states. Drawings and labs were looked at.
- `npm run check:content` passes; it covers articles, not lessons.

### Limits

- One invented world with one number per task and a formula that is known. Nothing here tests BMAML or VERSA on networks or images; the page says so.
- Learned starts: one setting only. The chaser loss was not run in the finals.
- Hoff (2022) and Waghmare and Ziegel (2025) were read with a page-reading tool, not line by line. Santos (1996) was not read ("cited there"). Two pages on empirical Bayes ranges refused reading (403) and were left out.
- The networks are handed mean, spread and the wobble. This is said on the page.
- The first drawing of twenty clocks (seed 12, the first tried) shows 7 and 17 hits where 10 and 19 are expected; the page says that twenty are few.

## Closure (round 1, 26 December 2026, independent reviewer)

**Verdict: NOT YET ACCEPTED.** Two small blocking defects. The numbers, the comparison and the conclusions hold.

### Blocking
1. **Practice 5 is answered by lab 1.** Practice 5 asks for the honest spread after a single reading of 3 (both spreads 2, centre 0): 1.41. Move "Days of readings" in lab 1 from 3 to 1, and the drawing's label for screen readers says "After: middle 1.50, spread 1.41". `check_claims.py` searched the text and the program outputs, not the lab states. Fix: give practice 5 spreads that the lab cannot be set to (its grid is 0.25 to 4 in steps of 0.25) and recompute the five answers, the solution and the "five spreads out"; or take the spread out of that label.
2. **Section 6, "Now set the mean to 2.5 with the push on".** The page says that *a* particle stays behind and counts one fifth. The lab shows **two** of five on the wrong side, at -1.46 and -0.69 after 100 steps and the same after 200. Together they count two fifths; the exact belief gives the losing maker 0.3%. Fix the sentence, and the same remark in the author record above.

### Minor
1. Section 6: "SVGD is plain climbing to the best single answer", and "on one best answer" in the solution of practice 4. In section 5 the best single answer for mean 0 is 0; one particle in lab 3 ends at -1.55. Say "to a top of the belief".
2. The rule for h is given nowhere in the text, but the spreads 0.71 and 0.93, the particle table and lab 3 rest on it (median gap squared over ln(P + 1)). With h = 1 five particles settle at 0.86. One sentence.
3. Section 8, "Five particles are honest there": 92.1% of the unclear clocks and 91.9% of all. The network at 100 clocks also has 92.1% and is said to miss. Say "nearly". In "their coverage falls from 91.9% to 83.3%" say "over all clocks".
4. Section 8, stronger pulls: with the longer list the network's coverage of unclear clocks at 100 is 91.3%, interval 88.3 to 94.3%. The success line is missed there too, by more than "a hair". One half-sentence.
5. Two fitted bells are the best rule in the table: ahead of the two-bell network in all ten books at both sizes (by .018 [.003, .033] and .150 [.104, .195]). The text never says so, nor that this rule and the two-bell network are given room for two bells, while the book itself is not.
6. The paragraph that answers the opening question does not name the look-up; only the table below it and Readiness do. That it fails with a handful of past clocks is in section 8 and, indirectly, in row 2 of that table. One sentence in the answer would do.
7. Section 6, main text: learned starts climbed the slope of *one* bell; this stands only in the deeper part.
8. Section 5: "This is what the module calls" is module wording. Labels of lab 1 say "1 readings", "1 days".
9. Step drawing: the arrow of the first particle under "climb and push" is hidden behind the dot at large text.

### Checked
- *Exact numbers, own integration:* one maker 92.0 / 76.3 / 49.9; two makers 95.0 / 95.0 / -4.508, bell 95.1 / 83.1 / -4.883, one answer 49.4 / 12.9 / -7.563, best curve 93.8 / 74.0 / -4.749; horizons; Student row 277 and -5.264; book alone 239 and -5.530; coverage by habit; moved makers. All as printed.
- *Four success lines from the raw runs, paired by book:* a .118 [.109, .128], own 95.0 [94.3, 95.8]; at 100 .086 [.057, .115], own 92.09 [89.95, 94.23]. b .150 [.119, .182], 10 of 10; .184 [.078, .290], 9 of 10. c -.008 [-.024, .008]; -.146 [-.197, -.095], 0 of 10. d .086 [.084, .089] and .082 [.074, .090], the same at 300 steps. Learned starts -.099 [-.307, .109], 4 of 10. Every interval in the prose of sections 6 to 8 agrees. The missed half of line a is told plainly and nowhere claimed as passed.
- *Even comparison:* same whole book, same search, pulls and stopping for both networks. Pull 3 was taken in 5 of 20 choices. The later run is marked on the page; the book itself stays ahead in all ten (.122 [.082, .162]).
- *MAML as the middle:* conditions and what fails without each agree with Grant and colleagues, sections 3.1 and 3.2. Particle update: sign, kernel, hand step 1.101, many steps (0.71, 0.93, without push 0.00), twins stay together.
- *Papers:* VERSA table 1, PLATIPUS table 1 and Rothfuss table 3 compared as pictures; BMAML's chaser loss, n = s = 1, overfitting remark and absence of a calibration measure in its text. All agree.
- *Design review:* all fifteen changes are on the page. Borders with neural processes, PAC-Bayes, MAML and the problem formulation hold; prior and posterior are introduced once.
- *Practices:* 1 to 6 solved, 7 by its program. All solutions right; only practice 5 leaks.
- *Page:* 390, 768, 1280 at 32 px and 1280 at 16 px, 295 lab states each, no page error, no label problem. Own script with fonts held back five seconds: tables and page never too wide, also with all solutions open. Drawings, practice, references and Readiness looked at. Lab 1 at 1280/32 (871 of 900) and 768/32 (933 of 1,024): largest gap from control to drawing 391; usable, though the fixed header covers the top of the hill when the last slider is in view. Lab states far from the opening ones agree with own sums. Files of the topic older than the build; all hashes of the ledger proposal agree.

### Not checked
Networks, learned starts and small books were not trained again, and `test_meta_bayes.py` was not run (raw runs only). Hoff, Waghmare and Ziegel, Liu and Wang and Santos were not opened. Lab 2's clocks were compared through the author's script only. No screen reader was used.

Evidence: scratchpad `closure/mbay/`.

## Corrections (author, after closing review round 1)

All eleven points accepted; no disagreement.

### Blocking
1. **Practice 5.** New shop: habits with a spread of 6, wobble 8, centre 0, a book of 1,000 clocks. The readings are 4 and 50. The five answers (1.50, 1.52, 1.48, 1.39, .97 and 18.3, 17.7, 17.8, 18.0, 16.6) are now real fits to five redrawn books (seed 5, the first tried; `check_claims.py` repeats them). Trust .36, honest spread 4.8, spread of single readings 10, so 50 is five spreads out. Over its whole grid lab 1 can state 1,717 beliefs with spreads up to 2.83; 4.80 is not among them. The spread stays in the label. `check_labs.mjs` lists these beliefs, `check_page.mjs` saves every label it meets (`labels.txt`), and `check_claims.py page.txt labels.txt` searches both.
2. **Mean 2.5 with the push.** The page now says that two of five particles stay on the wrong side however many steps are allowed, count two fifths together, and that the exact belief gives that maker .3%. Checked at 100, 200 and 20,000 steps: -1.46 and -.69. The remark in the author record is corrected.

### Minor
1. "A top of the belief" in section 6 and in the solution of practice 4.
2. The rule for h is in the text: median gap (gaps of 0 to itself counted), squared, over ln(P + 1). The hand step says that it fixes h = 1 to keep the sums short.
3. "Nearly honest", with 92.1%; "coverage over all clocks" for 91.9 and 83.3%.
4. The longer list: "The line was missed again: 91.3%, interval 88.3 to 94.3%."
5. Two fitted bells: own paragraph in section 8 with both gaps, ten of ten books, and the remark that both rules were given room for two bells, that the clocks do come from two, and that the book itself was told no shape. Also in the opening, the answer, the closing table and Readiness. `run_books.py report` prints the gap; the saved output has two new lines and is otherwise the same.
6. The answer names the fitted shape and the look-up, the failure of the look-up at five past clocks (69%), and the network for the case without a formula.
7. "They climbed the slope of one bell fitted to the book, not of two" in the main text.
8. Module wording removed; "1 reading", "1 day", "1 particle", "1 step" in the labels. "The stated range" for "Their range" in the label of lab 3.
9. Step drawing: the way of each particle stands below its dot, from a tick at the start. The short way 1 to 1.10 is visible at 390 px and 32 px root.

### Order of the answers
Opening, section 8, answer, closing table and Readiness now agree: with a formula and a good guess of the shape, fit the shape (best at both sizes); without a guess, the book itself (level with the network at 1,000, ahead at 100); with few past tasks, a simple shape; a network where nobody can write the formula for the examples.

### Checks after the corrections
- `test_meta_bayes.py`: 7 tests pass.
- `check_claims.py`: labs as before, no number missing. Search for practice answers: in labels only "0.36", in the body only "0.36" (part of 0.368, the closeness in the hand step), in outputs "4.8", "4.80", "0.36", "83.5" and "97.9%", all with another meaning.
- `check_page.mjs`: no formula error, 28 links, 36 lab states.
- `browser_check.cjs` on the last build: 390, 768, 1280 px at 16 and 32 px root, 295 lab states each: no page overflow, no page error, no label problem. Only code listings scroll, in their own boxes. The step drawing was looked at in five of the six sizes.

## Closure recheck (round 2, 26 December 2026)

**Verdict: ACCEPT.** Both blocking defects and all nine minors of round 1 are closed. Nothing blocks.

### Checked
- *Practice 5:* own solution: trust .36, middles 1.44 and 18, spread 4.8, reading 50 five spreads out. The five fits are real: own code with seed 5 gives the printed ten numbers, and seeds 1 to 7 disagree by similar amounts. Lab 1 cannot state 4.8 (largest spread 2.83, own list of its grid); "4.8" in the outputs belongs to other figures. The solution shows where .36 comes from.
- *Mean 2.5 with push:* two of five on the wrong side in lab and text, two fifths against .3%.
- *Order of the answers:* opening, section 8, answer, closing table and Readiness agree and follow from the runs. Two fitted bells against the network: .018 [.003, .033] and .150 [.104, .195], ten of ten each. The book itself is called level at 1,000 (interval holds 0) and ahead at 100 (it does not). With five clocks 69% against 87% for one bell. Longer list 91.3 [88.3, 94.3].
- *Report:* a rerun of `run_books.py report` equals the saved output; the two new lines are the gap above, the other figures are those of round 1.
- *Text:* rule for h, "nearly honest", "a top of the belief", slope of one bell.
- *Page:* 390, 768, 1280 px at 16 and 32 px root, fonts held back four seconds, solutions open: no overflow, no error. The step drawing was looked at in all six; the short way 1 to 1.10 is visible in each.
- All 53 hashes agree; no source of the topic is newer than the build start (03:18:02).

### Minor, not blocking
1. "The best rule in the table" (section 8): against the book itself that holds at 1,000 (+.010 [.007, .013]); at 100 the two are level (+.004 [-.008, .015]). A half-sentence would say it.
2. Practice 5 does not say that the MAMLs were trained with one reading for each clock. The fits were.
3. "There a simple fitted shape is safer" (answer): measured in the shop with one maker, where the bell is the right shape. Section 8 says so, the answer does not.

### Not checked
The full sweep of lab states was not repeated; three changed labels were read. Nothing was trained again. The author's 20,000-step check was not repeated (own runs went to 200).

**After acceptance.** The coordinator put the three minor wordings of round 2 into the page: the book itself against the two bells at both sizes (section 8), 87% and its condition in the answer, one reading per clock in practice 5. Numbers are those of the round 2 record. Hashes renewed.
