## Author record

New lesson, 24 December 2026. Nine sections, six practice tasks, nine drawings, two labs, five programmes and a shared module.
Decisions, claim ledger and the answer to each of the 14 design-review items are in `research.md`.

**Runs**
- `plan.json` was written before any final draw. Final seeds 7000 to 7019 were run once, in one queue entry of 78 seconds, on the processor. The same
  questions had been scored before on development seeds: 100 to 250 (author) and 300 to 799 (design reviewer). Settings were chosen there. The README's
  data note says so.
- A trial of the shipped programmes on seeds 100 to 103 came first. After it, and before the final run, three things changed: the audit draws from 1,000
  recordings instead of 100 (with 100 the sample was half of all recordings, which made the interval look too good), and two printed lines were added (the
  best any rule can do on the fault question; the four conditions mixed 85/5/5/5).
- After the final run one import line in `what_produces_the_score.py` moved from inside a loop to the top. Nothing else changed. That programme was
  imported again, not run again in full.
- Every single answer is in the `.npz` files. The shuffle table, the guessing table and the missing-input table were computed again from them.

**Checks on the lesson's own production build**
- 390, 768 and 1280 px, each with a 16 px and a real 32 px default font (Edge): no page overflow, no scrolling equation, no KaTeX error, no console
  message, no broken word, no label that touches another or the edge. Smallest label 14.4 px. The lesson has no ordered lists.
- Both labs in all 534 states (50 and 484) at all six sizes: no overlap, no NaN, no overflow. Furthest control from its drawing or result: 415 px, less
  than one screen.
- After those sweeps one sentence in section 1, one table cell in section 6 and 8 units of height in the pairs drawing changed. The last build was then
  swept again in full at 768/32 and checked at 390/16 without a lab sweep.
- All drawings were looked at at 390/16, 390/32 and 1280/16.
- JavaScript against Python: 2,116 evidence and four-state cases to 2e-16, all 50 sums of the slide lab.
- `state_of` was given 13 bad or odd inputs, `interval` 5 and `slide` 4: refused or named, no crash.
- Lab sums, SciPy's lag sign, SciPy's Wilson interval and scikit-learn's permutation importance agree with the hand-written versions.
- Practice answers were searched for in body, outputs, programmes and lab readouts.
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs` pass.

**Found and fixed while checking:** the trust lab printed "90%" beside "less than 90% sure" (one decimal near the limit now); the averaging equation
scrolled at 390 px; near pairs had the colour of the sound; the border in the shuffle drawing is now the fitted one, not the line picture + sound = 1.

**Limits**
- Everything measured is generated. No real recording was tried, and the page says that no size transfers.
- The leak through the other input (picture in training, its sound in the test) is drawn and explained, not measured.
- The models are logistic regressions and one nearest neighbour. What a filled-in value does to a large network is not claimed.
- Published cases were read in the papers' text (see the ledger for the few read through a page reader). No model was tested by us.
- MMMU-Pro's page logs corrections; the lesson says to name the version and gives no count of them.
- Only Edge was tried. No screen reader was run.

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-mmreview`, port 7356, newer than every source. All 27 ledger hashes match. **Verdict: NOT ACCEPTED (5 blocking, all text).** Line numbers are those of `multimodal-alignment.jsx`.

### Blocking

1. **Line 230: the Qwen2-VL-7B figures are misreported.** The page says that the instruction to look at the picture moved the share of answers following a contradicting text "only from 16.8% to 14.2%". In the paper (2503.02199, figure 5 left, and its text) 16.8% is the share under the instruction "Focus on **Text**". With no instruction it is 14.6%, with "Focus on Image" 14.2%. These are also averages over texts that match, contradict or have nothing to do with the picture. For contradicting text alone the figure gives 32.8% (focus on text), 29.2% (none), 27.0% (focus on image).
   Fix: "For Qwen2-VL-7B, answers followed a contradicting text in 29.2% of cases without an instruction and still in 27.0% when told to look at the picture." Correct the ledger row in `research.md` too.
2. **Practice answers stand in the body.**
   - Practice 4 (248 to 252; both 90, without sound 89, sound shuffled 71) is the check at line 147 with one number changed: 20 points when shuffled, 1 point when trained without, and the same conclusion in the same words.
   - Practice 1 (236 to 239), last question: the check at line 62 has the same product photos with descriptions, errors by supplier, and prints the answer "draw suppliers first".
   - Practice 5 (254 to 257): "what bothers you about it" is answered at line 205 ("may become more certain, because the reading that objected now counts less"). The solution repeats it.
   Fix: change the two checks to another setting and another question (147, for example: no answer changes after a shuffle, or a small drop inside groups; 62: errors by recording day in the kitchen), and let practice 5 ask something the page does not say, or say "the page named one worry; name another".
3. **Line 112: "it finds 19 of 50 faults and raises 7 false alarms" does not say at which cut-off.** It is the 50% border. The counts depend on that choice more than on the model. The best rule for this generator, by numerical integration, per 1,000 clips with 50 faults:

   | Report a fault from a chance of | found | false alarms | accuracy |
   | --- | --- | --- | --- |
   | 50% | 20 | 7 | 96.3% |
   | 20% | 32 | 33 | 94.9% |
   | 10% | 38 | 70 | 91.8% |

   A reader now concludes that the inputs allow only 19 of 50. The table also shows better than anything on the page why accuracy misleads: finding twice as many faults scores below "always fine".
   Fix: name the cut-off, give one lower one computed by the program on the same draws, and say that the choice follows from the cost of a missed fault and of a false alarm.
4. **Line 197: the gain of 10 points is over the wrong rule only.** The same 50 checked clips also tell which single input is less noisy. Using that one input alone gives, on the saved final clips:

   | Condition | same trust | better single input, chosen on the 50 | trust from the 50 | trust ahead of the single input |
   | --- | --- | --- | --- | --- |
   | light, quiet | 97.9 | 92.3 | 97.8 | 20 of 20 |
   | dark, quiet | 83.0 | 92.4 | 93.4 | 19 of 20 |
   | light, fan | 83.1 | 92.4 | 93.4 | 18 of 20 |
   | dark, fan | 75.9 | 68.8 | 75.8 | 20 of 20 |

   So in the dark or beside the fan 9 of the 10 points come from knowing which input to believe, and 1 from weighing both. A logistic regression trained on the 50 clips gets 97.4, 92.1, 92.4 and 74.4. Weighing wins because it is good in all four conditions.
   Fix: add the column or two sentences, computed by the program.
5. **Lines 126 and 137: "If any answer changes, the model uses the sound. That much is certain", "One changed answer is proof".** True only for a model that gives the same answer to the same input every time. A chat model that draws its words at random changes answers without any shuffle, and the last section sends readers to such models with these tests.
   Fix: "for a model that always answers the same input alike; otherwise ask twice without a shuffle and compare the two rates". Add to the third column of row 2 that no changed answer is no proof of the opposite: scores can move without crossing the border.

### Minor

- Lines 152 to 155: five rows tie near 90.9 by construction. With the sound gone, 0.5, the training mean, the picture model and the flag model are each one cut-off on the picture reading; their single answers differ from the picture model's in 0.4 to 0.7% of clips. Say that this tie is built in (the page promises to say which results are). Say also that the flag model receives a 0 as well, harmless there because it was trained with it.
- Lines 145 and 275: VQA is not one of the seven tasks. The seventh, which did lose, is another one (T-VIS); 70.3 to 40.5 comes from a separate check on VQA2. Reword both lines.
- Line 37: "fixed on earlier trial draws" should add that those draws had scored the same questions. The audit's change from 100 to 1,000 recordings after a trial is told only in this file; add it to `data-provenance.md`.
- Line 136, row 1: leaving out tells how well *this kind of model* does without the input. The page's own added model shows why (52% on faults with both inputs).
- Section 4 table: the commonest answer is given for one split only; by window it is 49.4, 49.4 and 49.3.
- Line 24 gives no practice for the first sitting; tasks 1, 3 and 4 fit it apart from the section 4 part of task 3.
- `state_of` calls a clip "broken" if its age is a NumPy integer. It refuses, does not crash.

### Checked and sound

- **Programs.** All five run again in full, the edited `what_produces_the_score.py` included: every output file is byte for byte the same and all 138 arrays in the five answer files are equal. A comparison with the trial versions confirms the author's list of changes before the final run.
- **Main table, own code from the saved answers:** 97.0, 90.5, 92.4; handle 97.0, 92.3, 90.7; faults 86.2, 50.1, 50.1, added 51.8. Best possible: a hard decision per reading gives 0.9234² + 0.0766² = 85.9%, which is also the exact optimum, since at equal shares the sign of the product decides. The draws' 86.2 is within sampling error, and "86%" is right. For water the optimum is 97.1%.
- **Shuffle:** 67.1, 32.6 changed, 95.4, 38.0, 94.7, 6.2. Contradicting pairs make 29.1 of the 29.9 points lost. 19.3 of 50.3 faults, 7.3 false alarms.
- **Missing sound:** the damage comes from the value under this coding, as the page says, not from zero. The constants, the mean and the foreign sound go into the same finished model; the picture and flag models use the same 2,000 clips.
- **Split** 76.9 and 54.8 with both controls; **clocks** 346, 290, 2 (own simulation: 345, 286), 42 of 100, the rest off by whole beats; all lag sums; 3.6 s an hour; the Wilson sums; 36% follows by hand from one bad recording among five.
- **Conflict:** 31%, 5%, the four states, 95.3% for the mixture, −8.16.
- **Practice:** all six solved, numbers right. No second fair answer that a solution rules out.
- **Sources opened:** VQA table 1 and 87%; EMAP tables 2 and 4; ViLT table 1; HowTo100M 51% of 400; Gemini Pro 42.9% against 22.1%; MMMU-Pro (three of four models, ten options, 1,730, Apache 2.0, log to 4 October 2026); VQA terms; ITU version and signs; NIST; scikit-learn; Hooker. All agree except item 1.
- **Reading date.** The author's saved paper texts date from 00:26 to 00:30 on 24 December, local time: the date is true.
- **Labs.** All 534 states at 390/32 against my own rules: no wrong number, sentence, decision, overlap or overflow. 114 states each at 768/32, 1280/32 and 1280/16: the same. Largest gap from a control to its drawing or result 415 px at 32 px font, 137 px at 16 px.
- **Page** at 390/32, 768/32, 1280/32, 1280/16: no overflow, no scrolling equation or table, no console message, smallest label 14.4 px. Every drawing and table looked at in 1280/16, every drawing in 390/32. The shuffle drawing's 180 points and its border are the saved first draw. No green; every hue has a name, shape or line pattern beside it.
- **Shorter route** (1, 2, 5, 6 without the deeper part): every term it uses is explained in it.
- **Links.** Every internal link clicked in a build that held the target lessons: each opens the right lesson, the five section links land on their headings, all seven files download. Overlap: the QA, Audio Classification, Image Classification and Multimodal Pre-Training parts are linked and recalled in a sentence or two, not taught again.

### Not checked

- CLIP's content behind its link: another agent was changing its data files, and it did not build at that moment. The link reaches the lesson's page.
- The limits and sign of BT.1359-1 were read in the author's saved text of the standard; the ITU page itself gave only version, date and status.
- The two surveys and the datasheets paper were not opened. Overlap with ML Problem Formulation was judged from the design record, not by reading that lesson.
- 390/16 and 768/16 were not opened; at three of four sizes the labs were sampled, not swept. Only Edge; no screen reader.

Scripts: `scratchpad/closure/mm/` (`own.py`, `clocks.py`, `b.cjs`, `links.cjs`).

## Corrections

24 December 2026, author, after closure round 1.

**Blocking**
1. Figure 5 (left) of 2503.02199 was opened again as a picture, with its text. The line for contradicting text ("Corruption") reads 32.8 / 29.2 / 27.0; 16.8 / 14.6 / 14.2 is the average over the three kinds of text. The page now gives 29.2% and 27.0%, and says which cases are counted. The ledger row in `research.md` is corrected. The other published figures were compared again with the saved paper texts for condition, denominator and setting: VQA, Hessel and Lee, Ma, HowTo100M, Gemini Pro on MMMU, ITU. No number changed. Three conditions were added: both VQA models had learned from the old questions; Ma's transformer from complete pairs; the 400 pairs were drawn at random. MMMU-Pro and the VQA terms have no saved text and were not opened again in this round; the reviewer had just opened both.
2. The check in section 2 now asks for which clips two intervals hold (one day against fifty days). The check in section 5 is about birds: no answer changes after a shuffle. Practice 5 names the worry of section 7 and asks for another; its solution takes every fair answer and gives four examples.
3. A table with the cut-offs 50%, 20%, 10% and "never" stands in section 5, from `what_produces_the_score.py` on the same draws: 19/7/96.2, 29/27/95.2, 36/59/92.7, 0/0/95.0. The text says that the choice follows from the two costs. The trained model finds a little less than the reviewer's best rule. The two lower cut-offs were chosen after the 50% result was known; `data-provenance.md` says so.
4. The conditions table has the column for the better single input chosen on the 50 clips: 92.3, 92.4, 92.4, 68.8; trust ahead in 20, 19, 18, 20 of 20. The text says that about 9 of 10 points come from knowing which input to believe.
5. The text after the six clips and row 2 of the table limit the certainty to models that answer the same input alike, and say what to do with others. Row 2 also says that no changed answer is no proof that the input is unused.

**Opening.** The story is an ordinary paragraph after the route note, visible at all four sizes.

**Minor**
- Missing sound: the text says that the tie at 90.9 is built in. It names four rows, not five: 0.5, the training mean, the picture model and the flag model are the rows at 90.9. It also says that the flag model gets a harmless 0.
- VQA is kept apart from the seven tasks in section 5 and in the references.
- Section 1 says that the trial draws had scored the same questions. The audit's change to 1,000 recordings is in `data-provenance.md`.
- Row 1 of the table says "this kind of model", with the page's own example.
- Section 4 has the commonest answer for both splits.
- Route: practice 1 and 4 for the first sitting. Practice 3 is left to the second, against the reviewer's proposal, because most of it is about splitting, which section 4 teaches.
- `state_of` accepts NumPy numbers; the page shows the same code; one printed line shows the case.

**Runs.** `missing_and_conflict.py` and `what_produces_the_score.py` were run again in full on the processor. Both outputs differ from before only by added lines (13 and 8), and all 115 arrays in their two answer files are equal to the earlier ones. The other three programmes were not changed and not run again.

**Checks.** New build on port 7349: 390/32, 390/16, 768/32, 1280/16, both labs in all 534 states at each size: no overflow, overlap, scrolling equation, broken word or console message. The four changed tables were looked at at 1280/16 and 390/32. The page was built before the queued run of `what_produces_the_score.py` ended, with cut-off numbers from a short script on the same draws; the full output then gave the same numbers. `npm run check:content` and `find-jsx-comma-text` pass.

**Not checked in this round:** 1280/32 and 768/16; links (none changed); JavaScript against Python (neither changed); a screen reader or a browser other than Edge.

## Closure (round 2)

**Verdict: ACCEPT.** All five blockers and the hidden opening are fixed. No regression was found.

**Checked with own eyes and code**
- **Conflict case.** 29.2% and 27.0% are the "corruption" values in figure 5 (left) of arXiv 2503.02199. The paper counts only questions where picture alone and text alone gave different answers, and divides the text answers by text plus picture answers. The page says the same. The added conditions also agree with the papers: both VQA models learned from the old questions, the transformer of Ma and others learned from complete pairs, and the 400 HowTo100M pairs were drawn at random.
- **Checks and practice 5.** Each check in sections 2 and 5 has one answer, and the text before it does not give it. Practice 5 leaves out the worry that it names, rules out those of section 7, and says which answers are fair.
- **Cut-offs.** Fitted again with own code on the same 20 draws: 19.3 / 7.3 / 96.2, 29.3 / 26.8 / 95.2, 36.4 / 59.5 / 92.7, never 0 / 0 / 95.0. The table agrees. With 10% the share of right answers is below "always fine" in 19 of 20 draws.
- **Better single input.** Again from the saved answers: 92.3, 92.4, 92.4, 68.8. In the dark 83.0 to 92.4 to 93.4, so 9.4 of 10.4 points come from the choice and 1.0 from weighing. Weighing is ahead in 19 of 20 draws in the dark and 18 beside the fan. "5 to 7 points" is 5.5 and 7.0.
- **Shuffle.** The limits are right: proof only for a model that always answers alike, no proof of "unused" when no answer changes, and a comparison of two rates for models that draw words at random.
- **The two departures hold.** Four rows stand at 90.9; "five" in round 1 was the reviewer's miscount. Practice 3 needs section 4, so it belongs in the second sitting.
- **Opening.** It stands in the open text, outside any closed panel, directly before section 1, at 390 and 1280 pixels.
- **Regression.** 27 of 27 ledger hashes match. At 390/32, 390/16, 768/32 and 1280/16: no overflow, no scrolling table or equation, no overlap, no KaTeX error, empty console; 114 lab states at each size against own rules, 0 wrong. The changed tables were looked at. All 115 arrays equal those of round 1. `missing_and_conflict.py` run again: same output. The shorter route reads on its own.

**Minor, none blocking**
1. Section 5, cut-off table. Section 1 says that the settings were fixed on trial draws; the 20% and 10% rows were chosen after the 50% result, and only `data-provenance.md` says so. No best cut-off is claimed, so the result stands. Better: add "We added the 20% and 10% rows after we had seen the first."
2. Section 6: "Their answers differ in fewer than 1 of 100 clips" is true for the mean (0.4 to 0.9). In single draws it reaches 2.2. Add "on average".

**Not checked:** `what_produces_the_score.py` was not run again after its edit, because the queue was too long; its new rows were computed with own code instead, its saved arrays compared, and its changes read. Also not checked: all 534 lab states (114 were), 1280/32 and 768/16, outside links again, a screen reader, a browser other than Chromium.


**Coordinator, 24 December:** both minors of round 2 are applied (the 20% and 10% rows are named as added later; "on average" added in section 6). Vision-Language Models is no longer a prerequisite in the catalogue, because the lesson does not need it.
