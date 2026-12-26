# Matching Networks: record

## Author record (26 December 2026)

**Files.** Page `src/learn/data/topics/matching.jsx`; drawings, labs and style in `src/learn/components/lesson-labs/matching-reading-flow/`; `matching-model.js`, `matching-results.js`, `matching-signs.js` in `src/learn/data/`; programs and saved runs in `public/learn-code/matching/`; one new line in `lesson-manifest.json`. Design, its review and the frozen plan: `research.md`.

**Story.** Nine labelled leaves vote on a loose one; one dial decides how loudly near leaves speak; votes against averages for classes with one, two and four forms; uneven albums (sum against mean of votes); one leaf read in the light of the others; cost and choice. Deeper: corrected votes; the dial while the encoder learns.

**Design review.** All 14 changes applied; own checks at the end of `research.md`.

**Final results against the success lines fixed beforehand** (twelve worlds, test signs, scored once; linear map unless named):
| Line | Result |
|---|---|
| two forms: votes minus average above 6 points, whole interval | 11.0 ± 0.4: met |
| votes within 3 points of the rule told the forms | 1.4 and 1.9: met |
| one form: votes not above the average | −0.2 ± 0.2: met for the map; with the other descriptions votes lead or are level, said on the page |
| votes above the nearest example and above the quiet end, even exams | met |
| averaged minus added-up votes, 1 or 2 examples, above 10 points | 14.2 ± 0.8 and 23.0 ± 1.0: met |
| asked as often as they have examples: gap within 2 points or reversed | 0.3 ± 0.1 and 0.1 ± 0.2: met |
| built world: card minus alone above 2 points | 4.0 ± 0.2 (four seeds): met |
| signs: card minus alone not settled or under 1 point | −0.03 ± 0.07 and −0.01 ± 0.04 (eight worlds): as expected |
| dial 0.1 minus dial 1 in training above 3 points | 8.0 ± 0.7 and 11.9 ± 0.7: met |

**Departures from the plan.**
- The computing budget of about 30 processor minutes was passed: about 15 minutes for the search of the exams, 28 for the twelve finals, and roughly 50 for the networks and the dial with tuning and checks. The glyph arms were cut to 8 worlds (910 to 917) before any of them was run.
- Two smaller learning rates (.0003, .0001) were added for the card network, for both arms, because .001 was best at the end of the list; .0003 was chosen for all four cells. The longer check (2,400 steps) covers one example only.
- M4's trained encoders are not used (reason in `research.md`).

**Seen after scoring, marked as description and not as explanation:** votes lead with a single form in the weaker descriptions; the card network hardly uses its summary (another card's summary gives the same answers).

**Checks.** `check_claims.py` (labs against the shipped rules, results file rebuilt from the saved runs and compared, code excerpts and printed output equal to their files, no stand-ins, no private paths; writes nothing), `check_practice.py` (all numbers of practice and hand examples), `test_matching.py`, `check_page.mjs` at 390, 768 and 1280 px with 16 and 32 px default font.

**Sources.** Opened again on 26 December: Vinyals 2016, Snell 2017 (tables 2 and 5), Chen 2019, Vinyals 2015, Tip-Adapter, Dive into Deep Learning, Wikipedia (kernel regression, ivy). Most were read through a reading tool that returns summaries, not page by page; the quoted words and the table numbers should be compared once more by the reviewer. Nadaraya 1964 and Watson 1964 were not read; the page says so.

## Closure (round 1, 26 December 2026, independent reviewer)

**Verdict: NOT YET ACCEPTED. Seven blocking defects. All are repairs of words, except number 7 (one drawing); no new runs are needed.** The arithmetic, the programs, the runs and the labs are sound.

### Blocking

1. **Section 4, "That is a lot for one division."** The 14.2 points are not the effect of the division alone. Added-up votes use tau 1/12, averaged votes 1/8 (`settings.json`), and the page never says so. From the saved finals, classes with 1 or 2 examples, 5 classes, linear map: at the same dial the gain is +20.3 ± 1.0 (1/8) and +12.7 ± 0.7 (1/12). *Fix:* say that each rule has its own dial, give both, print a same-dial figure, and drop or correct the sentence.
2. **Simple rivals that win are missing from the opening, the answer, the closing table and Readiness.** With one look and stroke directions, 20 classes, the fitted line beats votes by 4.0 ± 0.5 and corrected votes beat them by 5.1 ± 0.5; section 3 says so, the other four places do not. The answer paragraph of section 6 names no rival at all, not even the average. Readiness says the reader can tell "from the look of the classes" whether votes or averages do better, but section 3 shows that with one look it depends on the description. *Fix:* name the average, the fitted line and the corrected votes, with the condition, in all four places.
3. **The results of sections 3 and 4 are not those of a trained Matching Network, and the short route never says so.** Section 1 defines the method by an encoder trained with this vote. The exams use a linear map fitted in one step. Only a "Deeper" part reveals that a likeness trained with the vote just ties with that map (+0.2 ± 0.3 with 5 classes, −0.5 ± 0.4 with 20). Likewise the finding on reading the card (no gain on signs, −0.02 ± 0.07 and −0.01 ± 0.04; +4.0 only in the built world) is absent from the answer, the closing table ("a rule that reads the card first") and Readiness. *Fix:* one sentence in section 3, one in the answer of section 6, a condition in the table row, a clause in Readiness.
4. **Section 6, "On things that look nothing like the past, a trained encoder has no such advantage."** The source does not show this. Table 3 of the 2016 paper, dogs: pixels 41.4, plain Inception classifier 59.8, matching with context 58.8. Both trained encoders are far ahead of pixels. What brought nothing is the further training by the vote. *Fix:* say that, and add the 41.4.
5. **Section 5, an untested reason stated as fact:** "our signs, where the same strokes matter on every card". Nobody measured that. *Fix:* delete it or mark it as a guess, and make the next paragraph ("If the same things count everywhere …") conditional in the same way.
6. **Practice 7 is given away in the second deeper part.** "Squared distances can grow without limit and so have no such ceiling. Task 7 asks how much that explains." is nearly word for word the reason in the solution. *Fix:* remove both sentences.
7. **Drawing of one, two and four forms: the 50% grid line runs through "2 forms" and "4 forms"** at 390 px (16 and 32 px font), 768 px (32) and 1280 px (32); the 40% line touches the first letter at every width. *Fix:* begin the grid lines below the row names, or put the names in a column of their own.

### Minor

- Practice 7 uses the only one of four pairs in Snell's table 5 that ties at one example. The other pairs: 38.82 / 46.61, 43.63 / 49.17, 46.46 / 47.99. The solution's "the two are level here" should add that squared distances lead in the other settings.
- `research.md` says that no setting lies at the end of its list. The corrected vote with stroke directions does: tau 1 is the first of its eleven values, and the tuning score still rises towards it (75.5, 76.0, 77.0, 78.1, 78.6). `exams.py choose` misses it because it tests for place 0. The rival may be undertuned; say so in the provenance. The built world's rate .012 is also the end of a list of two.
- Practice 4: section 2 states its reason (agreed in the design review), but the second deeper part ("in which the dial plays no part") also states the consequence that change 12 wanted left to the reader.
- Nearest example beats votes with "tilt undone" and four forms (+0.4 ± 0.2). The page limits its sentence to the linear map; add this exception.
- With five examples neither network beats the plain vote (−0.1 ± 0.1), and corrected votes beat the card network by 0.4 ± 0.1. The prose mentions only the one-example gain.
- M10 measures several found averages ahead of the vote for two forms on the linear map (0.8 ± 0.3). "The vote is the lazy answer" could say so.
- The tau axis runs loud to quiet in section 2 and quiet to loud in the lab of section 3.
- Third-leaf lab: when C is moved close to A, B or the loose leaf, marks cover the letters. The two percentages can add to 101 (C at 10, 4).
- "The dial on real exams": the signs are made up; "on many exams" is safer.
- Hardest places for a learner who knows M2: the paragraph with 2x·c − |c|², and the long paragraph after the two tables of section 3.

### Checked

- **Own code.** All means and 95% t intervals recomputed from `runs/`: the page agrees. World 916 dealt again and scored with my own rules (four exams, linear map; average, both votes, nearest, corrected): equal to the last printed digit. One dial training (915, 0.1) and one card training (913, five examples) rerun: identical. Settings chosen again from the tuning runs: identical. `check_claims.py`, `check_practice.py`, `test_matching.py` pass; 46 of 46 hashes agree; `glyphs.py` equals the shared copy.
- **Raw scores.** Everything printed as our result, tuning and longer checks included, lies in `runs/`. Nothing missing.
- **Fairness.** File times: the smaller rates for the card networks ended at 02:35, the lists for the eight-world finals were written at 02:36 with 910 to 917 only. Both arms had the same five rates at one and at five examples. Eight worlds and the widened list are told in the provenance. The passed computing budget stands only in this record.
- **Design review.** Thirteen of the fourteen changes are on the page; change 12 is kept in part (blocking 6 and the note on practice 4).
- **Sources.** Vinyals tables 2 and 3 and Snell table 5 read as pictures; the quoted words, Snell section 2.5 and table 2, and Chen section 4 read in the text of the PDFs. All printed numbers agree. Wikipedia was read through a summarising tool. Nothing rests on Nadaraya or Watson beyond the name and the year, and the page says so.
- **Labs.** 74 states far from the opening (leaf, crowd, third leaf) against my own calculation: none wrong. All 25 states of the dial lab against the runs.
- **Browser.** 390 and 1280 px with 16 and 32 px, 768 px with 32 px: no overflow, no scrolling equation or table, no console error, control gaps at most 333 px. Drawings and labs looked at for 390/32, 768/32 and 1280/16.
- **Practices.** All eight solved. **Links:** ids exist. `graph-neural-network-based-meta-learning` and `in-context-learning-as-meta-learning` are still planned; their sentences are in the present tense and hold once those lessons are published. **M2, M4, M10:** no contradiction; numbers for one, two and four forms agree with M10 within a point, on other worlds.

### Not checked

768 px with 16 px font; late fonts as a separate test; keyboard and reduced motion; pointer dragging; Vinyals 2015, Tip-Adapter and Dive into Deep Learning not opened; the other training runs not rerun.

## Corrections (author, 26 December 2026, after closing review round 1)

No new runs. Every added number is worked out from the saved runs by `make_results.py`.

### Blocking

1. **Two dials.** Section 4 names both (1/12 for adding up, 1/8 for averaging) next to the 14.2 points and prints the gain at one dial: +20.3 ± 1.0 at 1/8, +12.7 ± 0.7 at 1/12. "That is a lot for one division" is gone. The sentence under the table for all descriptions says that each rule has its own dial and that averaging also wins at the same dial (checked for all five descriptions, 5 and 20 classes; smallest gain 12.7). The line "14.2 ± 0.8 and 23.0 ± 1.0" in the author record above has the same two dials in it; for 20 classes the same-dial gains are 31.3 ± 1.1 (1/8) and 20.3 ± 0.9 (1/12).
2. **Rivals that win** stand, with their condition, in the opening, the answer of section 6 (now with +4.0 ± 0.5 and +5.1 ± 0.5), the closing table and Readiness.
3. **Not a trained Matching Network:** said in section 3 with the two differences, in the answer of section 6 and in Readiness. With 20 classes the interval (−0.5 ± 0.4) just excludes 0, so the page says "level with the map or just below it", not "ties". The result of reading the card is in the answer, the closing table and Readiness.
4. **Dogs:** all three numbers of table 3 (41.4, 59.8, 58.8). Both trained networks are far ahead of pixels; the further training by the vote brought nothing.
5. **Untested reason** removed; "Perhaps our signs are such a case. That is a guess." The paragraph is conditional.
6. **Practice 7:** both sentences removed from the second deeper part. **Practice 4:** the consequence is no longer stated there.
7. **Drawing of the forms:** grid lines are drawn only beside the dots, never beside a row name.

### Minor

- Practice 7 names the setting as one of four, and the solution gives the other three pairs.
- The corrected votes' tau 1 at the end of the list, the possible undertuning, and the rate .012 of the built world: `data-provenance.md`. The wrong sentence in `research.md` is corrected. `exams.py choose` now reports this end; run in a copy it gives the same `settings.json`.
- "Tilt undone" with four forms: nearest example ahead by 0.4 ± 0.2, in section 3. Five examples: neither network beats the plain vote, corrected votes 0.4 ± 0.1 ahead of the card network, in section 5.
- Several averages against the vote (0.8 ± 0.3, and the other way round with stroke directions): section 3; `check_claims.py` compares this with the results file of Prototypical Networks.
- The dial runs from loud to quiet in both drawings. The lab is called "The dial on many exams".
- Third-leaf lab: letters move to a free side of their mark; the two percentages add to 100.
- The paragraph on the quiet end is split, with the idea before the formula. The long paragraph after the two tables is four short ones.

### Computing time

About 90 processor minutes were used of 30 agreed, and this was told only at hand-in. It now stands in `data-provenance.md`.

### Checks after the corrections

- `check_claims.py`, `check_practice.py`, `test_matching.py`, `check:content` and `check:repository` pass. `check_claims.py` writes nothing.
- `check_page.mjs` at 390, 768 and 1280 px with 16 and 32 px: no overflow, no overlap, no scrolling equation, no console error, in all lab states, with pointer dragging in the leaf lab. After the 1280, 768 and 390/16 runs one number got a second decimal (0.32 ± 0.04); 390/32 ran on the final build.
- Fonts held back by 3.5 seconds (390/16, 390/32, 1280/16): no overlap before or after they arrive. In the same three sizes: no grid line meets a row name; with reduced motion the labs stand still; the arrow keys move the sliders; leaf C at 148 places, near A, B and the loose leaf included: no letter covered, percentages always 100 together.

## Closure recheck (round 2, 26 December 2026)

**Verdict: ACCEPT.** All seven blocking points are closed and nothing regressed. Two last digits should be corrected at the next edit (first minor).

### The seven points

1. **Two dials.** The page names 1/12 and 1/8. From the raw runs: +20.3 ± 1.0 at 1/8 and +12.7 ± 0.7 at 1/12. At both of these dials averaging wins for all five descriptions, with 5 and 20 classes; the smallest gain is 12.7. It also wins at the ten other dials, but by less towards the loud end (1.2 at 1/128), so "12.7" belongs to these two dials only.
2. **Rivals that win** stand with their conditions in the opening, the answer (4.0 ± 0.5 and 5.1 ± 0.5), the closing table and Readiness.
3. **Not a trained Matching Network:** said in section 3, in the answer and in Readiness. Trained minus map: +0.2 ± 0.3 and −0.5 ± 0.4 (raw −0.49 ± 0.43). "Level with the map or just below it" is right, since the second interval excludes 0. The card-reading result is in the answer, the table and Readiness.
4. **Dogs:** 41.4, 59.8 and 58.8 agree with table 3 of the paper, and the conclusion now follows from it.
5. **Reason** marked as a guess, and the paragraph is conditional.
6. **Practices 4 and 7:** the giving sentences are gone. The other three pairs in the solution of 7 agree with Snell's table 5 and appear nowhere else on the page. Section 2 still says that with one example the dial never changes the answer, as the design review agreed.
7. **Drawing of the forms:** no line meets a row name at 390, 768 or 1280 px with the 32 px font.

### Minor

- **Rounded twice.** `make_results.py` keeps five decimals and the page rounds again. Corrected minus plain votes with five examples is 0.3145 ± 0.0452 in the raw runs, so 0.31 ± 0.05, not 0.32 ± 0.04. Card minus alone with one example is −0.0245, so −0.02, not −0.03. Keep more decimals in the results file. The other differences printed on the page agree with the raw runs; the built world's 4.05 is a tie between 4.0 and 4.1.

### Also checked

- **Percentages of the third-leaf lab:** depth is rounded and width is 100 minus that. Only when both end in exactly .5 does width differ from its own rounding, and then by one unit. 147 places near A, B and the loose leaf: always 100, no letter covered.
- **Dial drawings:** both now run from loud to quiet; the lab's points and labels agree.
- **Browser**, with the fonts held back 3.5 s: 390/32, 768/32 and 1280/32: no overflow, no line or label on another, no console error, control gaps at most 333 px. The paragraph with 0.32 ± 0.04 was looked at in all three. 74 lab states at 1280/32 agree with my own calculation.
- **Provenance:** 30 agreed and about 90 used minutes, the setting at the end of the list and the rate .012 are told. The only change in `exams.py` is the report of list ends; the programs that train are unchanged.
- `check_claims.py` passes, 46 of 46 hashes agree, and the newest source (06:12:50) is older than the build start (06:46:03).

### Not checked in this round

390, 768 and 1280 px with the 16 px font: the runs were still queued and were withdrawn. The author ran them before the last change of one number. My late-font runs looked at the state after the fonts had arrived, not before.


## After round 2 (editor)

make_results.py now keeps nine decimals for the differences, so they are rounded once only, on the page. Section 5 therefore prints 0.31 ± 0.05 (corrected minus plain votes, five examples) and -0.02 ± 0.07 (card minus alone, one example). All other parts of matching-results.js are unchanged. No text was edited.
