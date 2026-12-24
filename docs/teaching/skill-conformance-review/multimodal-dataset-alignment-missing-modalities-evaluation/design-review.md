# Multimodal Dataset Alignment, Missing Modalities & Evaluation: design review record

## Design review (24 December 2026)

Independent review of `research.md`, revision 1. **Verdict: CHANGES REQUIRED** (14 items). The order is right (do the inputs belong together, are they in step, is the split fair, what does the score prove, what happens when an input breaks). The kitchen is a good small world, and the pilot numbers all reproduce. What needs work: results built in by us are not separated from results found, the shuffle section stops one step short of a test the learner can trust, and the page is too long.

**Opened.** `research.md`; the four pilot scripts; the author's saved paper texts for VQA, EMAP, missing inputs, HowTo100M, blind faith, MMStar and ITU-R BT.1359-1 (searched for the cited figures); VGGSounder v4 and v5; 2509.17901 v1, v2 and v3; 2204.02968; 2509.23499v2; the MMMU-Pro card and its log; through a page reader 2010.06572, 1905.03151 and 1705.09406 (canonical survey); the published Audio Classification, Question Answering, Multimodal Pre-Training and Data Annotation lessons, by headings and searched passages only.

**Run.** All four pilot scripts again (same numbers). New small tests on fresh development seeds 300 to 799: what a shuffle is made of, filling with a constant, estimated noise, repeated late-sound counts, split controls, and sliding on a steady beat. Final seeds 7000 to 7019 were not touched.

**Not checked.** 2511.04655: my search for its figures found nothing in the page text, so they stay unconfirmed. 2209.03430, 1803.09010 and the VGGSound licence page were not opened. The published lessons were not read in full. Real recordings were not tried. The averaging test was reproduced, not derived again.

### Points decided

1. **"A drop shows reading, not need": keep the idea, change the words.** "Need" has two meanings here. Use three sentences, one per test:
   - *Cover and retrain:* how well can the task be done **without** this input?
   - *Shuffle:* does **this finished model** use this input? If any answer changes, it does.
   - *Averaging test:* do this model's right answers depend on the inputs **together**?

   This agrees with Hessel and Lee, who speak about the model, not about the task or data. Never write "needs" without "to do the task" or "together".
2. **"Cover" against "shuffle".** The names do not show that one retrains. Call the first **leave out and retrain**. Keep **shuffle** for the finished model, and **missing** for an input that fails in use. Drop "cover".
3. **Section 7 holds two subjects: split it.** Missing input, then conflicting inputs. To stay at nine numbered sections, merge sections 5 and 6 into "What produces the score?" (item 9).
4. **Noise levels: estimate them.** It costs one line: in each condition, take 50 clips checked by a person and average the squared error of each reading. Over 40 draws the estimated rule scored 0.979, 0.936 and 0.936, against 0.980, 0.938 and 0.937 with the true values (day; dark; fan). Fixed trust scored 0.980, 0.828 and 0.832. The worst single loss was 1.5 points. The hand trace may use given values, if it says so. The program and results table use estimated ones.
5. **Vision-Language Models: remove it as a prerequisite.** Nothing here needs it and it is unpublished. Name it in the ending. CLIP, Audio Classification, Spatial Audio and Audio Sampling are now in the manifest: link them without "(planned)".

### REQUIRED

1. **Mark every result "built in" or "found".** Built in, with the sum that predicts it:
   - one input alone: 0.923 for its own question and 0.906 for the other at 2% faults;
   - neither input alone tells a fault (faults are drawn independently of handle and, at half faults, of water);
   - question-only falls to 0.50 once answers are balanced: that is the definition of balancing;
   - the averaging test leaves the "added" model exactly unchanged, because that model is a sum. It is a check of the program, not a finding;
   - late sound: about one flagged window per change of state (176 changes an hour, 167 flags at 1 s).

   Found: the damage from zero-filling, the joint model losing to the picture alone after balancing, and the split gap. Say that no size here transfers to real kitchens.
2. **Open up the shuffle.** This is the main gap. On 20 new draws the added water model falls from 0.969 to 0.647 with the sound shuffled (drop 28 to 36 points). Half the made pairs (50%) contradict each other and almost never occur in the data:

   | Made pairs | Accuracy |
   | --- | --- |
   | sound agrees with the handle | 0.954 |
   | sound contradicts the handle | 0.345 |
   | shuffled only among clips with the same handle state | 0.941 |

   So nearly all of the drop comes from impossible pairs, where "the right answer" is itself in doubt. Print this split.
3. **Leave the learner with a test to trust.** Give an order of use: (a) leave out and retrain, compared with all inputs, to learn what the input adds; (b) count **changed answers** after a shuffle, not only lost accuracy, since a model that never reads an input changes none; (c) shuffle inside groups that keep pairs possible, and report both drops; (d) the averaging test for joint use, as a deeper branch. Say what each cannot show. A small drop inside groups does not prove that an input is unread: here 7% of answers still change.
4. **Define how an input is removed, each time.** Show that the choice changes the answer. Constant in place of the sound, 20 draws: 0 gives 0.61, 0.25 gives 0.80, 0.5 gives 0.91, 1 gives 0.61. The training mean gives 0.91, and a model trained for a missing input gives 0.91. The harm comes from 0 meaning "quiet" in this coding, not from zero as such. The fall from 0.972 to 0.627 may be printed only beside that sentence.
5. **Chance, simple rule and spread beside every score.** The conditions, missing-input and split tables lack the commonest answer. Add it, and use the 20 final draws with paired differences. For the 5% fault row print recall and false alarms (20 of 49 faults found, 7 false alarms per 1,000 clips).
6. **Late sound: report many draws.** 163 is one draw. Over 20 draws: 167 (143 to 194) at 1 s, 41 (26 to 57) at 0.25 s and 588 (510 to 664) at 4 s. Give the rule of thumb: false faults are roughly the changes of state times the delay in windows, while the delay is shorter than a state.
7. **Split by recording: add the control, and make the claim true.** The gap is real: 0.765 by window against 0.574 by recording, in 20 of 20 draws. Two controls show the cause. With the useful reading only the gap is 0.007; with a room that is not tied to the answer it is -0.001. Print both. But the design promises a leak "through the other input", and this experiment has one row per window and no second input. Either build that case (picture of a clip in training, its sound in the test) or drop the claim and teach it by drawing only. Audio Classification section 9 already owns splitting by recording: recall it in two sentences.
8. **Clocks.**
   - The sign is fixed and agrees with Spatial Audio (positive: the second signal is late). Say once in words "positive means the sound is late", state that ITU uses the opposite sign, and add units (steps, then seconds).
   - Resample both event rows to one step before sliding, and say so: the text never states what to do with different rates. A step of 0.5 s cannot show 0.30 s.
   - Sliding **can** find a wrong match on a beat. With a beat every 10 steps, 20% missed events and a few extra ones, the true shift of 4 was found in 32 of 100 draws; the rest were off by whole beats. With irregular events it was found in 100 of 100. Print this, and the remedy: limit the search by what is physically possible, or use a one-off event such as a clap.
   - Correct the drift and count false faults again (the author's option c). It closes the section.
9. **Shorten: nine numbered sections, nine drawings, two labs, six tasks.**
   - Sections: 1 one score, three ways; 2 pairs; 3 times; 4 split (short); 5 what produces the score (leave out, shuffle, averaging as deeper); 6 missing; 7 conflict; 8 the plan and dated cases; 9 practice.
   - Drop drawings 4 (audit squares: the sum is enough), 9 (table), 11 (one sentence and the item 4 table) and 13 (table).
   - Drop the "Cover or shuffle" lab: 12 clips and three rules are a hand trace, so print it as a small table. Keep Slide and Whom to trust. In the second, name the two controls for conditions and keep the readings as steps.
   - Keep practice 1, 2, 3, 4, 6 and 8. Fold 5 into 8, and 7 into the program's notes.
   - Of the 18 dated claims keep at most eight. Each must support a sentence in the body.
10. **VGGSounder: the author's reading of the versions is wrong.** v4 and v5 both contain both wordings. Section 3 says 48.43% "have misaligned modalities". Appendix A.1, which describes the count, says "either incorrect target labels or misaligned modalities", from one expert's check of all test clips. If the figure is used, use the wider wording and say that the paper gives it in two ways. Add that "misaligned" there means that a named sound is not both visible and audible (wind is one of its examples). It is not a clock shift and not a wrong file. Otherwise drop it: HowTo100M's 51% of 400 makes the point more cleanly.
11. **Music-AVQA: do not print 4,986 of 9,185 as current.** That count is in v1 of 2509.17901. v2, v3 and the current page (the paper now has a v4) say 45%, without the count; the current page describes two runs, both of which must be right. Use the newest version with its own rule for counting, or drop the case.
12. **Report benchmark faults fairly.** MMMU-Pro's 2026 log entries name five questions in all, two of them with wrong answers. Give those counts out of 1,730 or leave the log out. For "Gemini Pro 42.9%" and "54% from one frame", say that one named model at one date was tested. For VQA's "87%", keep the author's note that it is VQA accuracy.
13. **Audit of pairs.** The sums are right (5.6% to 23.8%; 0 of 50 allows 7.1%; 4.0% to 23.1%). Add the unit: if one text serves many clips, or errors come by recording, draw recordings and count recordings. Print the pilot's 37% coverage as the reason. Decide before counting whether "near" pairs count as wrong, and report them as their own number.
14. **Say what the person sees and when.** For each of the four cases (missing, late, broken, conflict) give one plain message and one action. "Ask" needs a limit on how many clips a person can take: at 90% sure, 79% of dark-fan clips would be passed on. Show the fault reading beside the conflict rule: the trace gives 14% for a fault, seven times its usual share, so a conflict may be the news and not noise. With known rates the four-state table is the full rule. The two-reading sum is its shortcut when T = W.

### Overlap

- Question Answering section 9 and Multimodal Pre-Training own partial-input and shuffled-image controls. Pre-Training already warns that a shuffle within a class hardly changes a classification score and is a weak test. Our item 3(c) must agree with that: a shuffle inside groups keeps pairs possible but may hide reading, so both are reported.
- Audio Classification owns tolerance for events and splits by home. Audio Sampling owns label times. Data Annotation owns agreement: one sentence here is right.
- Evaluation Metrics owns recall and precision: use the words with a link and no formula.
- CLIP owns contrastive matching. The sentence that separates the three meanings of "alignment" is needed; keep it in section 1.

### Checked and sound

- All pilot numbers reproduce, including the sums at each lag, the SciPy sign and the audit coverage of 97%.
- 0.853 is the best any rule can do on the half-fault question (0.859 with perfect knowledge). The page may say so.
- Conflict trace: 31% and 5%; four states 60%, 26% and 14%.
- No giveaway found: neither input alone predicts a fault, and clip order carries nothing.
- VQA table 1, 22% and 9%; EMAP 70.3 to 40.5 and "six of seven"; ViLT rows; ITU limits and sign; HowTo100M 51% of 400; HTM-Align 30% and 15%; MMStar 42.9%; 16.8 to 14.2%: as in the ledger.
- Generated data only, no voice or person, and the note on consent is right.

### Suggestions

- Add one short case of shared noise (a power cut stops both). Independence is what makes adding evidence correct, so one line should say what breaks without it.
- Open with the unplugged microphone and return to it in section 6 with three answers: 0.61, 0.91, and "no sound arrived".
