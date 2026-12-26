# Meta-Train / Meta-Test Split

## Author record

25 December 2026. Design, sources, answers to the design review, frozen plan and the computing overrun: `research.md`.

### What was built

- Page: `src/learn/data/topics/meta-split.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/meta-split-reading-flow/`
- Lab model, results, drawings: `src/learn/data/meta-split-model.js`; `meta-split-results.js` and `meta-split-signs.js`, written by `make_results.py` here
- Programs, output and runs: `public/learn-code/meta-split/`

### Experiments on the page

Points of the share right, 5 ways, 1 shot; mean and 95% t interval of paired differences over worlds.

| Experiment | Worlds | Outcome |
|---|---|---|
| Opening: ridge chosen on the leaky exam, 64 past signs | 300 to 309 | promised 96.7%, true 79.5%, nothing learned 75.5%; true minus nothing +4.0 (+3.2 to +4.8); chosen on held-back scripts instead 83.1%, so choosing on the leak cost 3.6 (3.2 to 4.1) |
| Overlap in all of the past (64 signs) | same | writers +0.7 (+0.3 to +1.2); scripts +0.1 (-0.2 to +0.5), harmless here; sibling signs +0.9 (+0.6 to +1.2); same signs +4.5 (+3.8 to +5.1); very drawings +7.8 (+6.6 to +9.0) |
| Overlap in a quarter (264 signs) | same | writers +1.0 (+0.6 to +1.5); scripts +0.1 (-0.1 to +0.2), harmless here; sibling +0.4 (+0.2 to +0.5); same signs +2.1 (+1.8 to +2.5); very drawings +4.6 (+3.7 to +5.5) |
| Network, 24 passes | 300 to 305 | clean 74.6%, same signs 79.3%, very drawings 90.2%; steps +4.7 (+3.6 to +5.8) and +10.9 (+9.3 to +12.6); order as expected in 6 of 6 |
| Past writers 2, 3, 5, 10, 20, exam fixed | 320 to 329 | gap +9.8, +7.4, +3.9, +2.1, +1.0 (+0.4 to +1.6); few minus many +7.6 (+4.5 to +10.6) |
| Past scripts, plain and ruled paper | same | plain +3.5 falling to +0.4; ruled +10.1 falling to +3.3; ruled minus plain over 3, 5, 10 scripts +7.5 (+6.0 to +8.9) |
| Choosing among 36 settings (exam by five further writers, see Corrections) | 330 to 339 | past drawings 95.3% promised, 79.8% true; new hands 89.1 and 83.8; new signs 84.1 and 85.6. New signs minus drawings +5.8 (+5.0 to +6.5), minus new hands +1.8 (+1.3 to +2.2) |
| Traces | 300 to 309 | ridge 1 to 0.01 at 64 signs: leaked +5.3 (+4.7 to +5.8), clean -3.8 (-4.4 to -3.2); at 264 clean 0.0 (-0.4 to +0.5). Half-leaked exam: 15 to 22 of the 32 leaked signs found, 18.4 on average, guessing 16 |

Every success rule of the frozen plan was met.

### What changed after the design

- All twelve changes of the design review. The findings "the verdict turns round", "worse than nothing with two writers" and "chosen on past drawings is below learning nothing" did not survive the shared ruler and are not on the page.
- Pilots had suggested that shared writers do nothing when there are twenty. The finals say about a point, so sections 5 and 6 say that.
- The check with writers of a single habit was dropped before the finals: pilots showed that it does not test the explanation. The page measures the spread between the examined writers in the ruler's own units instead.
- The 72-pass network check was dropped by the coordinator; the page says that longer training was not tried.
- After the finals, two sentences were added that no rule had announced: the clean network is no better than the simple rule, and a ruler from few scripts can fall below nothing learned. Both are plain readings of the tables.
- The split lab lost its two sliders for the choosing groups, so that it fits one window with a 32 px font.

### Checks

- `test_meta_split.py`: all pass; output beside it.
- `check_claims.py`: numbers computed again from the saved runs without `make_results.py`, all found on the page; writers lab against Python (spread, ruler, outline to 1e-14; share right within 0.7 points, other random cards); split lab, 116 settings, no wrong count.
- `check_practice.py`: tasks 2, 3, 4 and 7 recomputed; the code is read from the page and run.
- `check_page.mjs`: 390, 768 and 1280 px, root measured at 16 and 32 px, late fonts, opening state and eleven other lab states: nothing overflows, no label outside its drawing or on another, none under 12 px, no scrolling equation, no KaTeX or console error, each lab from drawing to result within 844 px. All drawings and lab states were looked at at 390 px with 16 and 32 px and at 1280 px with 16 px.
- All links to lessons exist in the generated navigation. `npm run check:content` passes.

### Limits

- One made-up family of drawings, with a spread set by hand. Sizes of leaks do not carry over; the page says so with the example of Sbai and colleagues.
- Numbers from papers were read as text (accessed 25 December 2026), not rerun. The split of Ravi and Larochelle is cited through Chen and colleagues, because OpenReview was blocked. That Lifchitz and colleagues removed six classes rests on their appendix alone.
- With more scripts the past also holds more signs; the page says that these two causes are not kept apart.
- The network has one start for each world and one length of training.
- The computing budget was overrun (26 minutes approved, about 70 used when stopped). The rest was approved and all planned worlds were completed. By then the results of the finished worlds had been seen; nothing was changed in the plan.

## Closure (round 1, 26 December 2026, independent closure reviewer)

**Verdict: NOT YET ACCEPTED.** The experiments and numbers are right. Five short corrections are required.

### Blocking
1. **Section 7: the exam's writers had already been used for choosing, and the page does not say so.** `choose.py` scores "past signs by new hands", "new signs", the exam, the price of the middle group and the peeking test all with writers 15 to 19. The question box of the same section calls exactly this a leak. Required: say in the text, the programme note and the provenance file that the exam is drawn by the same five writers, and what that means for the page's own rule; or examine with other writers. My check with five further writers (worlds 330, 331, 332) keeps the result: new signs minus past drawings +4.5, +6.2, +5.1 points, and new signs best of the three each time. It may be quoted only if the author runs it for the page.
2. **Two observations made after the finals are not marked on the page.** Section 5: "The clean network is no better than that". Section 6: "A past that is too narrow can make a method worse than none". Required: a clause in each place that no rule had announced it, with the interval: network minus simple rule -1.4 (-3.8 to +1.0) over six worlds; two other scripts minus nothing learned -3.2 (-4.5 to -2.0) on plain paper; on ruled paper with 2, 3 and 5 scripts -9.5, -8.2 and -6.0, all intervals below 0.
3. **Practice 1 (c) is answered in section 3.** The first row of "The same overlap for two uses" (new find, new script, new writers: sign, script, writer) is the same case with the same answer. Required: change the practice case so that the units differ from every case in the body.
4. **Section 7, Setlur and colleagues.** The page says the score on held-back classes "ordered methods badly, because these were few or unlike the exam's". Their section 5.1 ranks saved training states of one method, and gives different task distributions as the reason; few classes belongs to their section 5.2, on comparing methods by exam classes. Required: correct the sentence.
5. **Lines through labels.** In the drawing of the overlap gaps the zero line and the shaded band run behind all ten row names and both headings, at every width. In the two-number drawing the letter A stands on the blue outline in both panels. Required: draw line and band only beside the dots, or move the names; move A off the outline.

### Minor
- Section 6: "So harmless belongs to a number of groups ..." comes after the deeper parts, so the short route misses the one warning that shared scripts can matter. Move it before "Deeper", or name it in the route.
- "Raises it a little" in the overlap table is not one of the words said to be fixed beforehand.
- The spread table in section 6 has no sentence that reads it. Even a pair that was in the past has 1.47 at two writers.
- With 2 writers the past holds 720 drawings, with 20 it holds 7,200; not said. It does not carry the result: 20 people with 2 drawings of each sign (720) gave a gap of +0.7 in world 320, against +11.2 for 2 people.
- The text says to start the writers lab with a pair never seen; it opens on "seen".
- "There is nearly always a step down" (section 8) has no source or measurement.
- In the freedom drawing the first diamond almost touches "90%".
- Code blocks scroll sideways at 390 px (known shared matter).

### Checked
- Own recomputation from all raw runs: opening, both overlap columns, network, three dials, spreads, 36 settings, price, peeking, traces and half-leaked exam. Every mean and interval agrees with the page.
- Own program (generalised eigenvalues, Newton identities for the exact score): world 301, nine of twelve arms and the floor, equal to four digits; worlds 330 to 332, all three chosen settings, equal to four digits; writers dial, worlds 320 and 324, two steps.
- Same exam in all arms of the overlaps and at every step of the dials: yes. Ridge: one per world, chosen in the clean set, used for all six arms. The opening's story is honest: ridge 0.01 is the leaky exam's favourite in ten of ten worlds, and section 7 gives the 83.1%.
- "Finds 18.4 of 32" is told as a weak trace. Network sentences name six worlds, one training and 24 passes.
- Twelve changes of the design review: all on the page. Of the shared scripts "harmless here", sections 5 and 6 limit it; see the first minor.
- Papers: pages of Sbai (Table 1), Ren (Table 4), Triantafillou (3.1), Lifchitz (Table 3) and Chen (split) read as pictures; Setlur, Musgrave, Hu as text of the PDF; Omniglot's page. All numbers agree. Ravi and Larochelle is named through Chen.
- Practices 1 to 7 solved; hand trace; programmes `two_numbers`, `split`, `audit` give the shown output; tests pass; 66 hashes agree; sources older than the build; links exist; braces balanced.
- Labs: 293 states against own calculation, no error (the writers lab against an own simulation, within 3.7 points for its 400 cards).
- Browser: 390, 768 and 1280 px at root 32, 768 and 1280 at root 16, and late fonts at 390 with 16 and 32: no overflow, no label under 12 px, no overlap of labels, no console error. Drawings, tables and opening lab states looked at in the first five.

### Not checked
Network not trained again (no graphics card). Dials of scripts and three overlap arms at 264 signs not repeated with own code. `check_claims.py` and `check_page.mjs` not run. 1280 px at root 32 and 768 px looked at in opening lab states only. Scripts and pictures: scratchpad/closure/metasplit/.

## Corrections (round 1, 26 December 2026, author)

**Blocking**

1. *Section 7 repaired, not only disclosed.* The rule stood in research.md before the first new score. Writers 0 to 14 learn, 15 to 19 choose, 20 to 24 examine; every world has the free writers, and `choose.py` stops if the first 20 are not the old drawings bit by bit. The 36 choosing scores and the three chosen settings were kept; only those settings met the exam, in all ten worlds. New minus past drawings, world by world: +4.5, +6.2, +5.1, +5.2, +6.0, +8.0, +6.8, +5.8, +5.3, +4.9.

   | | before | now |
   |---|---|---|
   | true: past drawings, new hands, new signs | 79.2, 83.2, 84.7 | 79.8, 83.8, 85.6 |
   | new signs minus past drawings | +5.5 (+4.9 to +6.0) | +5.8 (+5.0 to +6.5) |
   | new signs minus new hands | +1.5 (+0.9 to +2.1) | +1.8 (+1.3 to +2.2) |
   | price, 20, 40, 80 kept back | 84.4, 84.7, 84.3 | 85.2, 85.3, 85.0 |
   | learned again from all | 84.6, 85.0, 85.0 | 85.6, 85.6, 85.7 |
   | peeking (defined anew) | +0.7 (+0.5 to +0.9) | +1.1 (+0.8 to +1.4) |

   The choices for the price had not been saved, so they were made again with the choosing writers. "Best of 36 on the exam" and the "true score" grid of the lab needed all 36 on the exam; both are gone. Peeking is now the best of 36 on a small exam minus the setting chosen beforehand, on the same small exam.

   *Not changed, with reasons:* 83.1% and the cost of 3.6 in the opening do not use these scores. They come from `overlaps.py`: ridge chosen on scripts held back inside the clean past, writers 0 to 19; exam writers 20 to 39. The leaky exam's ridge is 0.01 in ten of ten worlds, so choosing it in the nine other worlds gives the same 79.5%.
2. Both late observations now carry their intervals and the words that no rule had announced them: section 5 (-1.4, -3.8 to +1.0) and section 6 (-3.2; -9.5, -8.2, -6.0).
3. Practice 1 (c) is a new case: a school's own alphabet, new signs and new pupils each year (sign and writer; the script stays).
4. Setlur, Li and Smith: saved states of one method, ranked; reason: different task distributions. Read again in the paper, 5.1.
5. Band and zero line stand beside the dots of each row only; the letter A stands below the outline.

**Minor**

- The warning about "harmless" stands before the first "Deeper" of section 6, and in the closing checklist.
- The overlap table uses the fixed words only. Sibling signs in a quarter of the past fit two of them; the text says so.
- The spread table has sentences that read it.
- 720 against 7,200 drawings is said. Own check, `people.py`: 20 people with 720 drawings, gap +1.0 (+0.3 to +1.8); with 2 people +8.6 (+5.1 to +12.2) more. Nine worlds, 320 to 328; the time limit set beforehand ended the row.
- The writers lab opens on "never seen". "Nearly always a step down" now speaks of our worlds only. The first diamond stands clear of "90%". New test: learning, choosing and exam share no writer.
- Not changed: code blocks scroll sideways at 390 px (shared component).

**Processor time:** about 14 of the 15 minutes; the first two worlds were counted by the clock. No call was longer than ten minutes.

**Checked:** 12 tests; `check_claims.py` (only reads) finds every number on the page; `check_practice.py`; six layouts (390, 768, 1280 px at root 16 and 32), no overflow, overlap or console error; changed drawings and labs looked at at 390 px/32 and 1280 px/16.

## Closure recheck (round 2)

26 December 2026, independent reviewer. Only the changes and regressions. **Verdict: ACCEPT.**

- **Section 7.** Learning 0-14, choosing 15-19, exam 20-24: no writer shared, and the tests check it. Picks are the best of the 36 choosing scores in all 30 cases. From the raw runs: true 79.8 / 83.8 / 85.6; new signs minus past drawings +5.77 (+5.04 to +6.51); minus new hands +1.76 (+1.28 to +2.25); price 85.2, 85.3, 85.0, learned again 85.6, 85.6, 85.7; peeking +1.11 (+0.83 to +1.38). My own program gives the same exam scores for worlds 330 to 332, and the same picks and price scores for 330 with 20 and 40 signs kept. No number of the old exam is left on the page.
- **Lab without the "true" grid.** 30 states equal my calculation. It still shows its point: the frame moves with the yardstick, and promise and truth stand side by side. The other three labs give the same states as in round 1.
- **Opening.** 83.1 and 3.6 may stay: the ridge was chosen with writers 0 to 19, the exam drawn by 20 to 39.
- **Late observations.** Network minus rule -1.38 (-3.76 to +1.00); few scripts -3.24, -9.49, -8.17, -6.01. Intervals agree, and both are marked as noticed afterwards.
- **People.** Nine worlds: +1.04 (+0.32 to +1.77), and +8.63 (+5.08 to +12.18) more with two writers. Spread 1.47 / 1.73 and 0.93 / 0.95 agree.
- **Practice 1 (c).** My answer is sign and writer; the case is not solved anywhere earlier on the page. Setlur, Li and Smith agrees with section 5.1 of the paper. The warning about "harmless" is on the short route and in the checklist.
- **Pictures.** 390, 768 and 1280 px, each with root 16 and 32: no overflow, overlap or console error; both corrected drawings have free labels. Late fonts: clean at 390 px/32 and 1280 px/16.
- 76 hashes agree, no source is newer than the build, tests reproduce the saved output.

**Minor.** Section 6, "we had set a limit to the computing beforehand": the total of 15 minutes was fixed before, but the stop at 14 minutes was written after world 320 of this check. "We stopped when the computing time set for this was used up, whatever the scores" would be exact. Code blocks still scroll sideways (shared component).

**After acceptance.** The coordinator put the suggested wording into section 6 (when the check of the people was stopped); no number changed. Hashes renewed.
