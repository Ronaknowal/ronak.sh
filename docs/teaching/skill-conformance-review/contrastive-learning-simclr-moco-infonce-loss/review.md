# Contrastive Learning (SimCLR, MoCo, InfoNCE Loss)

## Author record

25 December 2026. Design, sources, design review, tuning and the frozen plan: `research.md`.

### What was built

- Page: `src/learn/data/topics/contrastive.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/contrastive-reading-flow/`
- Lab model and results: `src/learn/data/contrastive-model.js`, `src/learn/data/contrastive-results.js`
- Programs, tests and results: `public/learn-code/contrastive/`. `ssl_eval.py` and its test are the shared ruler, byte for byte (sha256 57a18bcb...d4c7a4)
- Topic note of 10 September 2026: adapted and resolved

### Predictions fixed before the final drawers, and what came out (ten drawers, 95% t intervals)

| Prediction | Result |
|---|---|
| 254 minus 1 stranger, 50 labels: design, lower end > .10 | held: .224 (.200 to .249) |
| the same, pattern > .15 | held: .287 (.263 to .311) |
| the same, colour: whole interval inside -.05 to .05 | held: -.006 (-.028 to .016) |
| one stranger is slow, not unable | pattern .590 at step 1,500, .763 at 6,000 |
| tau .1 minus tau 1 > .05 | held: .203 (.155 to .251). After 6,000 steps tau 1 reaches .672, tau .1 .826 |
| look-alikes out minus as many out at random, 5 labels > .05 | held: .193 (.169 to .217); 50 labels .128 (.106 to .150); one setting for both .149 (.102 to .197) |
| hidden layer minus no head > .05 | **failed**: -.007 (-.040 to .027) with 5 labels, -.023 (-.053 to .008) with 50. The linear head is best |
| list 1,024 minus list 32 > .05 | direction held: .050 (.026 to .074) with 5 labels, .065 (.038 to .092) with 50. The size is not secured |
| m = 0 ends within .01 of ln 1,025 in at least 8 of 10 | at the setting of m = .99: 10 of 10. At its own best, lower rate: 4 of 10 (6.26 to 6.93). The page shows the first and quotes the scores of the second |
| renewing all keys repairs m = 0 | held: .721 instead of .181, gain .540 (.513 to .567); against m = .99: -.004 (-.033 to .024) |
| digits, tau .5 against .1 | settled for .5: .113 (.095 to .131) with 1 label |

Rivals, 5 labels: labels alone .704, hand-made rule .729, SimCLR .556 (.685 after 6,000 steps), look-alikes out .773. The page says that SimCLR loses here with few labels. On the digits it wins.

### What changed after a result was seen

- The first version of `study.py` saved the head's outputs for the labelled pairs without scaling them to length 1, but those for validation and test scaled. Every probe on z was therefore wrong; h was not touched. Found because the arm without look-alikes read .85 from h and .17 from z. Repaired, a test added (`test_every_saved_output_the_loss_sees_has_length_one`), and the three calls behind the heads table run again. Their scores from h agree with the first run in every drawer to the fifth decimal.
- "How much of the lamp is in z" is now measured before z is scaled to length 1, because scaling alone can remove it.
- The row "SimCLR, four times as long" in the last table was added after the finals; the runs belong to the plan (slow curve), the row does not.
- Section 6 quotes two scores from the tuning drawers (.63 and .47 without a head), named as such, against the plan's rule that tuning scores never appear. They show why the result differs from a comparison at one temperature.

### Checks

- `test_contrastive.py` (13) and `test_ssl_eval.py` pass. The bound, the gap and the effective strangers are added up exactly over all line-ups; the correction of practice 5 was compared with a separate slow version; the published `study.py` gives the same arrays as the one used (44 arrays, difference 0); `contrast.py` was run twice with the same output, 164 s on one processor core.
- `check_claims.py`: 72 states of the bound lab and 196 of the push lab against separate Python; all means and all differences with intervals on the page against `results.json`.
- `browser_check.cjs`, `check_page.mjs`: 390, 768 and 1280 px, root measured at 16 and 32 px (390/32, 768/32 and 1280/32, 390/16, 768/16, 1280/16); 112 lab states each time; no page overflow, label outside or overlapping, KaTeX or page error. Three code blocks scroll inside their own box. `late_and_far.cjs`: fonts 2.5 s late at 390 and 1280 px, lab states far from the opening one.
- All drawings looked at at 390 (16 and 32), 768 and 1280 px, two labs also far from their opening state (that found a wrong explanation in the readout of the first lab, now corrected).
- All lesson links compared with `navigation.js`
- Practice 4: all three checks fail before the repair and pass after it.
- Paper numbers compared with the papers' text on 25 December 2026, partly through a page reader that answers questions about the page: SimCLR (tables 3, 5, section 4.2, cores), MoCo v1 to v3, Chuang, Yeh, Yuan, Jing, CPC, Poole, Tschannen, Wang and Isola (theorem 1), Wang and Liu, Bordes, the lightly documentation.

### Limits

- One drawn world, one small encoder, 1,500 or 8,000 steps, and 397 test digits that are the same in all ten repetitions. No claim about photographs beyond the quoted papers.
- Reasons that were not tested apart are called so on the page (why a high temperature is slow).
- Labels of the tuning drawers were used to choose settings, as papers do with validation pictures.
- Why look-alikes out reads the design badly from z at a high learning rate was not studied; the first z scores were faulty and this arm's z was not measured again. No z score of it is on the page.
- Practice 5 rests on three tuning drawers and says so.
- Card: more than agreed (20 to 25 minutes). Tuning took 34 minutes, the final runs 35 minutes. One call, `runs.py socks`, held the card for 12 minutes instead of at most 10. `runs.py lists` was stopped by its author after 9 minutes for that reason, and its last two parts ran in other turns.

## Closure (round 1, 25 December 2026, independent reviewer)

**NOT YET ACCEPTED.** The calculations, programs, labs and layout are sound. Six blocking defects remain, all of them about what the page says of its results; none strictly needs a new training.

### Blocking

1. **Opening, final answer: the simple rivals are missing.** The introduction, the opening and "Back to the pile" never say that with 5 labels a network trained on those labels alone and a hand-written rule both beat SimCLR on the socks, while it wins on the digits. Fix: one plain sentence near the start and one in the closing paragraph.
2. **The final answer contradicts the page's own results.** "Learns whatever tells the partner from the strangers, and nothing more": h still holds the lamp (R² .618; untrained .516), as section 9 itself says. "Two pairs in the pile teach colour" needs "first" or "mostly": after 6,000 steps one stranger reads the pattern at .763. "Teach it to look for the worn heel" was never measured. Fix: weaken the first two, and mark the third as a guess or replace it by the measured cost of look-alikes. The one-line summary under Readiness has the same fault.
3. **Section 9, socks: uneven comparison, in both directions.** (a) "With 50 labels the rule still leads" and "four times as much training changes the picture" hold for the hidden-layer head only. SimCLR with the linear head, 1,500 steps, has .801 in section 6 and leads the rule by .069 (.039 to .100). With 5 labels it has .639 and still loses. (b) The network trained on labels ran 8,000 steps, SimCLR 1,500; the page does not say so. Against SimCLR with 6,000 steps its lead is .019 (-.010 to .049), not settled. Fix: a row for the linear head, the number of steps, and both differences.
4. **Section 6, head: the paper's gain is told as if one temperature might explain it.** After "had we kept 0.1 for everybody, we would now report a great success", the reader suspects the published gain. MoCo v2 (page 2, looked at as a picture) searched the temperature for both heads on ImageNet: 60.7% at best without a hidden layer, 66.2% with one. The gain stays 5.5 points. SimCLR also found h more than 10 points better than z, against our "z as well as h", and the page leaves that out. Fix: say both, and name the conditions of both sides (ResNet-50 on ImageNet; two layers, 64 numbers, 1,500 steps, drawn socks).
5. **Section 7 and data-provenance.md: the search was not the same for all rows.** The provenance says that every kind of training searched rate and temperature, except m = 0 and .9. The tuning files show that m = .999 and both 31-stranger batch rows were also tried at tau .1 only, and that the batch rows chose .0003, the lowest rate they were given, while the list was also tried at .0001. So "list ahead of the small batch by .022 (-.002 to .046)" compares a searched temperature with an unsearched one. Fix: correct the provenance and say it below the table, or search the two batch rows. Also say on the page that at its own lower rate m = 0 stops at ln 1,025 in only 4 of 10 drawers (loss 6.26 to 6.93).
6. **SlowFigure has no visible name for its vertical axis.** "Pattern read correctly" stands only in the hidden label, and the text below does not say "pattern" either. Fix: a label or caption, with the number of labelled pairs.

### Minor

- PileFigure's hidden label says "orange with narrow stripes"; the drawn sock and its printed name have wide stripes.
- 254 strangers at tau .1 appear as .692 / pattern .860 (section 3) and .688 / .839 (section 4), and one stranger after 1,500 steps as .573 and .590. Say why: other random draws, and a longer rate schedule. One drawer moved from .697 to .570 between two runs of the same setting.
- The temperature table keeps the learning rate at .003; the page does not say so. (The tuning grid supports the order from .05 to .5; tau 1 was not in it.)
- "Colour is read as well" claims sameness: print the interval (-.028 to .016). Design review, point 12.
- Digits: that one writer may be on both sides stands only in the provenance file. Design review, point 11.
- Robinson and colleagues do not leave out the very hardest strangers. They weight hard ones more, by an adjustable amount, and correct for look-alikes.
- "No method can promise large values from few" samples: the theorem is for bounds that assume nothing about the distribution.
- In a list of 1,024 out of 3,000 pairs, about 29% of the queries meet an older photograph of their own pair as a stranger. Worth a sentence.
- The renewed list also replaces the random starting keys with real photographs. The m = .99 arm starts from the same random keys and learns, so the conclusion on age stands.
- "The first half of 7" has no visible border. Readiness asks for the sign of complete collapse, a term defined only in section 8, which may be skipped.
- "95% interval" is not explained or linked at first use (S1 has the paragraph).
- Practice 2: the first share at tau .1 is .6145, so .615 rather than .614.
- Practice 5: I counted the floor (own code, one drawer, rate .001, share 1/24). At tau .1 it was active in 88% of the rows on average and in 98% near the end; at tau .5 never. This supports the reason given and may replace "we did not count".

### Checked

- **Own code:** line-up trace, shares, effective strangers, 3.664 bits, ratio 207, all quoted values of the bound, 10.8 bits, batches of 64 (mean 3.445, 2.96 to 3.88, 22% above the truth). With look-alikes out the number passes the truth from 32 candidates on. The conditions of the bound stand in the text.
- **Results:** every table row and every difference with its interval recomputed from `results.json`; apart from the points above all agree. Settings compared with the author's tuning files. m = 0: 10 of 10 at the shared setting, 4 of 10 at its own.
- **Labelled-pairs fault:** first and second run compared over 80 networks. Every h score, loss, agreement and evenness is identical; only the probe scores from z changed. Recorded honestly. The two departures from the plan favour no conclusion: the added row helps SimCLR, and the tuning scores are named as such.
- **Programs:** `contrast.py` and `broken_list.py` rerun with exactly the shown output; `lineup.py` and `test_contrastive.py` (13 tests) run; the code scales z, blocks the slope into keys, renews and discards the head as the text says. All 26 hashes agree; sources are older than the build.
- **Practices:** all five solved; repair of practice 4 run (three times ok); share 0 in practice 5 gives the plain loss. No leaked answer found.
- **Browser:** 390/32, 768/32, 1280/32, 1280/16, and fonts 3 s late at 390/16 and 1280/16: no overflow, no label outside or overlapping, no error, lab sweeps clean. Three code blocks scroll in their own box (known). Far lab states agree with my calculation. Drawings looked at at 390/32 and 1280/16.
- **Papers as pictures:** SimCLR table 5, MoCo's momentum table, MoCo v2's temperature table, Chuang equation 7. As extracted text: SimCLR 4.2, batch size and cores, MoCo v2's 93 GB, Robinson section 3.
- **Design review:** thirteen of the fifteen points are on the page; 11 and 12 are partly missing (above).
- **Borders:** no contradiction found with S1, Mutual Information, Loss Functions, the vision overview or the theory lesson.

### Not checked

- The trainings on the graphics card were not repeated; `study.py` was read, not run.
- Papers by Yeh, Yuan, Jing, Bordes, Tschannen, Poole, Wang and Liu, and MoCo v3. The external links.
- Control distances were seen in the pictures, not measured by a script. Drawings at 768 and 1280/32 were checked by script only.
- CLIP was searched for its words, not read in full.

Scripts and pictures: scratchpad/closure/sslc1/.

## Corrections

26 December 2026, by the author, after closing review round 1. No training for any table; words were corrected from the results at hand. Only a count for practice 5 was run, on the processor.

### Blocking

1. **Simple rivals.** The opening has a paragraph, and "Back to the pile" one, that say it: with 5 labels, training on the labels alone and the hand-written rule beat SimCLR (1,500 steps) on the socks; SimCLR wins on the digits. The closing also says that the lead of the labels alone is not settled after 6,000 steps.
2. **Final answer.** "Learns first what tells the partner from the strangers ... a tendency, not a law", with the lamp as counterexample; one stranger: "mostly colour, and the stripes come late". Look-alikes: the measured cost, .193 (.169 to .217); the worn heel is called a guess. The summary under Readiness and the title of section 3 ("mostly one clue") say the same.
3. **Section 9.** New row for the linear head, a column with the steps, and the text separates 5 from 50 labels. All leads with intervals: rule and labels alone against both heads and against 6,000 steps; linear head over the rule .069 (.039 to .100); labels alone over 6,000 steps .019 (-.010 to .049), "not settled". That 8,000 steps was the most the labels were offered is said.
4. **Section 6.** The published gain is no longer explained away: MoCo v2 with six temperatures for both heads, 60.7% against 66.2%; SimCLR's h over z by more than 10 points, against no difference seen here (z minus h .006, -.028 to .041). Conditions of both sides; the cause is called not studied.
5. **Search.** `data-provenance.md` has a table with the rates and temperatures of every row, from the tuning files. The page says which rows were searched over what, that the small batch may be undersold, and that it does not rank the two. m = 0 at its own rate: 4 of 10 at ln 1,025, the others 6.26 to 6.91. (The 6.93 of the review is the end of the range that includes the four.) Also said: the row with keys computed anew had no search of its own at its final setting.
6. **SlowFigure.** Printed name of the axis, and a caption with the probe, the 50 labelled pairs, the ten drawers and the start of the scale at 0.4.

### Minor

- PileFigure's hidden label: wide stripes.
- Two numbers for one setting: section 3 gives the longer rate schedule as reason for .590 against .573; section 4 gives other random choices for .692 against .688, with the drawer that moved from .697 to .570.
- Temperature table: rate .003 in every row is said, with what the tuning drawers support and that tau 1 was not in it.
- Colour: difference with interval, worded as "no help as far as we can see".
- Digits: one writer may stand on both sides, on the page.
- Robinson and colleagues: more weight for hard strangers, adjustable, with a correction for look-alikes.
- The theorem is limited to bounds that assume nothing about the probabilities.
- 29% of the queries meet an older photograph of their own pair: section 7.
- Keys computed anew also replace the random starting keys; m = .99 starts from the same ones and learns: section 7.
- Section 7 now ends with a bordered part "Deeper: is it really the age of the keys?" (age test, keys computed anew, batch normalisation). The route is sections 1 to 7 and 9 without the deeper parts. Complete collapse is defined at the row m = 0.
- "95% interval" is explained and linked at first use.
- Practice 2: .615.
- Practice 5: own count with separate code on drawers 110, 111 and 112, right share, 1,500 steps, rate .001. At tau .1 the floor was active in .880, .875 and .880 of the rows, over the last hundred steps in .960, .962 and .964 (the review's 98% is from its own drawer and window). At tau .5 never. The page gives 88%, 96% and never.

### Corrected in the author record

"6.26 to 6.93" there is the range of all ten drawers. The rivals there leave out the linear head (.639 with 5 labels, .801 with 50). The statement that all kinds were searched alike was wrong; see point 5.

### Checked again

- `results.json`: the scores of all arms are identical to before; only the rows of the last table changed.
- `check_claims.py` compares 32 differences (five more), z against h, the 4 of 10, the 29% and the moved drawer; nothing missing, and no repository file written.
- `test_contrastive.py`: 13 pass. `test_ssl_eval.py` passes; ruler and its test unchanged (sha256 57a18bcb..., 0f729d3a...). `npm run check:content` passes.
- `browser_check.cjs` on the last build at 390, 768 (32 px) and 1280 with root 16 and 32 px, 768/16 one build earlier: no overflow, no overlap, no error, 112 lab states each. `late_and_far.cjs` at 390 px: no fault. SlowFigure, the last table and the new deeper part looked at as pictures.
- Opening, closing, last table and summary read together: they agree.

Not checked: late fonts at 1280 px after these changes; external links were not opened again, except MoCo v2.

## Closure recheck (round 2, 26 December 2026)

**Verdict: ACCEPT.** All six blockers of round 1 are closed. No regression found.

Copy checked: build start 26 Dec 00:50:23; the newest file of the lesson is from 00:16:51. The served page contains the new sentences. All 26 hashes of the ledger proposal agree.

1. **Simple rivals.** Opening, section 9 and "Back to the pile" agree: with 5 labels the labels alone and the rule beat SimCLR of 1,500 steps on the socks; SimCLR wins on the digits. Readiness asks for the simple rivals. Closed.
2. **Final answer.** Title of section 3, closing and Readiness say "mostly one clue"; the closing calls it a tendency, not a law, with the lamp as counterexample. The worn heel is marked as a guess. Closed.
3. **Section 9.** Recomputed from the ten saved runs: linear head .639 / .801, and every lead and interval, among them rule minus linear head .090 (.065 to .116) and labels alone minus 6,000 steps .019 (-.010 to .049, called not settled). Steps stand in every row. Closed.
4. **Section 6.** z minus h .006 (-.028 to .041) recomputed. 60.7 and 66.2 are the best of six temperatures in the MoCo v2 table (seen as a picture in round 1); the SimCLR sentences agree with its section 4.2 (extracted text). The .63 and .47 without a head agree with the saved search. The published gain is not explained away. Closed.
5. **Search.** Page and data-provenance.md agree with the saved searches. m = 0 at its own rate: 4 of 10 within .01 of ln 1,025, the others 6.26 to 6.91. Closed.
6. **SlowFigure.** Axis name, ticks and caption readable at 390 px with root 16 and 32, and at 1280 px with root 32. Closed.

**Other points.** The short route (1 to 7 and 9 without the deeper parts) defines what it uses; complete collapse is now defined in the main part of section 7. Practice 5: the author's logs give 88% on average and 96% over the last hundred steps on three tuning drawers. The 98% of round 1 was one single step (1,400) on another drawer. With 256 rows a single step scatters by about one point, so the two are compatible. A run to confirm this on the round 1 drawer gave no result within 15 minutes in the shared queue, so I stopped it. The answer holds either way.

**Browser.** 390 and 1280 px with root 16 and 32, 768 px with root 32: no page overflow, no overlapping or cut labels, no console error, all lab states swept. Fonts three seconds late at 1280 px with root 16 and 32: clean. All 27 links with an anchor were read; none within the page is dead, and the old name of section 3 is not used. The 13 tests pass.

**Minor.** None new.

**Not checked in round 2:** parts that did not change; external links; the graphics card runs were not repeated; practice 5's run, as said above; 768 px with root 16.
