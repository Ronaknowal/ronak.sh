## Author record

Lesson: `src/learn/data/topics/speaker-voices.jsx`. Design: `research.md` (section 18 lists how each change asked for by the design review was made). Settings, seeds and the text for each outcome: `experiment-plan.md`, written before any final sound existed.

### What ran, in order
- Five training sets, one development set and one test set of clips, 24 development and 36 test conversations; seeds as in the plan. Four network trainings on the processor, 4 threads.
- `verify.py --set development`, then `--set test`, once. `diarize.py --set development`, then `--set test`, once. `inside_the_vector.py`, once.
- `--again` rebuilds the shown tables from `verify_scores.npz` and `diarize_recordings.csv`; the text is identical to that of the test run.

### Changes after the plan
- **Speech detector grid.** A trial run of the programs on development conversations chose the lowest value of the detector's first setting (0.2). The grid was widened to 0.05 to 0.5 and 100 to 800 ms before the test set was opened. The choice stayed 0.2 and 300 ms.
- **Order of the worst recordings** in the printed report: by rate, not by seconds. Changed before the test.
- **Trial run of the test code.** Copies of `verify.py` and `diarize.py` ran on development data with LDA in the place of the networks, to find program faults. No test sound was opened. `inside_the_vector.py` had no such trial.
- `look_afterwards.py` was written after the test scores were known. It explains three bad recordings and changes no score. The page says "we looked afterwards".
- The networks were trained on the processor, not on the graphics card.
- Sounds play through an `<audio>` element. On this computer `fetch()` of a .wav returns nothing.

### Checks made
- `der.py`: seven hand cases of the design review (the one that defeats matching by the longest shared time included), and 991 random cases against a search over every matching: no difference. Nine broken inputs refused.
- LDA against scikit-learn's eigenvalue solver; average linkage and cut against SciPy on 200 random tables.
- Lab arithmetic (JavaScript) against `der.py` on 652 cases, and all 141 states of the cut lab against `diarize.py`: no difference.
- Test voices are in no training or development set (different seeds, each voice drawn anew).

### Limits
- Every sound is generated. The voices never change, all have one source model, and the training voices come from the same generator as the test voices. The result favours any method trained on that generator. It is no evidence about people.
- Three seeds on one training set of 160 voices. LDA had 12 settings tried, the network one.
- 36 conversations leave a DER uncertain by 3 to 5 points either way.
- `der.py` was not compared with an established scorer. pyannote and Sortformer were not run. Nobody listened to the sounds.

### Results (test sets, scored once; generated voices)
| | Plain | LDA | Network, seeds 0, 1, 2 |
|---|---|---|---|
| Equal error rate, 60 voices | 37.6% | 7.2% | 1.9, 1.5, 1.9% |
| DER, cut from development, 36 conversations | 52.9% | 29.9% | 22.7, 20.2, 20.5% |
| DER, number of voices given | 49.8% | 26.0% | 21.2, 17.2, 17.6% |

- Network (mean of three) minus LDA: equal error rate -7.7 to -3.4 points, 1,000 draws of voices; DER -12.1 to -5.6 points, 1,000 draws of recordings.
- Trivial rules: one voice 54.2%, two voices in turn 52.7%, a new voice after every pause 74.6%.
- One microphone for each training voice: the network has 1.2% in careless trials and 52.4% in hard ones (one seed). LDA has 5.1% and 59.0% (mean of five training sets; the direction is the same in each).
- Removing each band's mean, settings chosen for each input (corrected, see Corrections): LDA hard 17.6 to 20.0% after varied training, 57.8 to 49.5% after one-microphone training. The first version gave 32.9% and 48.3%.
- Added after scoring: pitch alone, DER 39.1% (37.3% with the number of voices given). LDA from five training sets: equal error rate 7.2 to 8.8%, DER 29.9 to 32.6%.
- The verification threshold reused as a cut failed (49.8 to 55.0% for the networks). The page says so.

### Page checks
- 390, 768 and 1280 px wide, each with 16 and 32 px text: no sideways scrolling, no clipped or crossing label, no page error. All 556 lab states at 390 and 1280 px (and 768 px with 16 px); every fourth slider step at 768 and 1280 px with 32 px.
- Sounds: with `Audio` missing, throwing, refused, never starting, and with a missing file, one plain line appears beside the buttons. When it works, one sound plays at a time.
- Shown programs and outputs are identical to the files. `by_hand.py`, `der.py`, `voices.py` and the practice snippet were run again in a clean folder; `train_network.py --steps 20` too.
- `npm run check:content` passed.

### Not checked
- No screen reader, no phone, no other browser than Edge.
- Clip and network steps were not run a second time to compare results. The page's `--again` tables come from the saved answers.

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-diarreview`, port 7382, newer than every source, stopped and deleted afterwards. All 34 ledger hashes match, and no file in the program folder is unlisted. **Verdict: NOT ACCEPTED (7 blocking).** Items 1 and 2 need a small rerun without training; the rest are text or one-line fixes.
Line numbers are those of `src/learn/data/topics/speaker-voices.jsx` unless a file is named. Scripts: `scratchpad/closure/diar/`.

### Blocking

1. **"After good training the repair does harm: it throws away more voice than microphone" comes from our setting, not from the repair (188 to 190; `inside_the_vector.py`).** With the means removed 40 numbers are left, and the program still keeps 40 directions, so LDA drops nothing. That setting was chosen for 80 numbers. LDA with all 80 of 80 directions fails in the same way (hard 29.9%). Chosen on the development voices, as for the main LDA, the setting becomes 20 directions (development EER 6.8% against 9.9%; the other shrinkages are worse). `mean.py`, `mean5.py`:

   | LDA, hard trials, five training sets | Means kept, 40 directions (page) | Means removed, 40 (page) | Means removed, 20 |
   | --- | --- | --- | --- |
   | a new microphone for each clip | 19.1% | 32.9% | **20.0%** (19.6, 19.6, 20.3, 19.5, 21.2) |
   | one microphone for each voice | 59.0% | 48.3% | 51.1% (50.7, 49.1, 52.2, 52.3, 51.1) |

   With 20 directions in both arms the first row is 16.8 against 20.0. So the loss is 1 to 3 points, not 14. Fix: choose directions and shrinkage for the spreads on development voices, rerun these rows, and rewrite 190 (for example "After good training it cost little here; after bad training it helped, and the result was still no better than guessing"). Say that the setting was changed after the first result, with the earlier 32.9%. Correct the output block, the README text if needed, and the result line in this record.
2. **Pitch is a strong clue in the conversations, and the page suggests the opposite (111, 194, 285).** Between clips the generator moves a voice's pitch with a spread of 3 semitones; inside a conversation each stretch moves by only 1 around a fixed value (`voices.py`, `conversation`). The page calls pitch "a weak clue" and "almost useless here", and beside the DER table it prints only rules that do not listen. I grouped the same pieces by measured pitch alone (`pitch.py`, average linkage, cut 3.5 semitones chosen on the 24 development conversations): **DER 39.1%** on the test, 37.3% with the number of voices given. That is far better than the plain vector (52.9 and 49.8%) and the rules (54.2, 52.7%), and 9 points behind LDA. Fix: ship this row, name it as added after scoring, and say that in our conversations a voice keeps its pitch almost constant. Limit 111 and 194 to separate clips.
3. **The intervals are not limited as the design review required (113, 286; required change 7).** The page says what is drawn again, but not that this leaves out other training voices and the choice of settings. It matters: with the other four LDA training sets the test EER is 7.4, 8.5, 8.1 and 8.8% (page: 7.2%, the lowest of five), and the DER 30.5, 31.5, 30.9 and 32.6% (page: 29.9%, also the lowest), each with its own development cut. The network's lead stands and would be larger. Fix: "The interval covers other test voices. It does not cover other training voices, of which we used one set of 160 for both methods, nor other settings." The same in 286 for recordings.
4. **The Sortformer row is wrong about scoring rules (362).** "Most tables with 0.25 s of tolerance". The maker's page: 0.25 s for CALLHOME part 2 and CH109; **0 s** for DIHARD III, AliMeeting, AMI and NOTSOFAR1, so four of six sets have no tolerance. Fix: "0.25 s of tolerance on the two telephone sets, none on the other four; overlap counted". The sentence after the table still holds for the telephone set.
5. **Half of practice 5 is answered in the body (177, 185, 397 to 400).** Section 6 opens with members who always use their own phone, asks "Ada, or Ada's phone?" and gives the remedy "same person, other phone" against "other person, same phone". Report 1 is the same story with headsets, and its solution is the same sentence. Fix: give report 1 another hidden cause that needs the same reasoning, for example a threshold and EER read from the same scores, or all wrong-person trials between people of different sex and language.
6. **Bullets are cut in half at 390 px with 32 px text (`speaker-voices-reader.css`, last rule).** Every plain `ul` has no left padding, so the left half of each dot lies outside the screen (`shots/ul0.png`). Fix: `.spkv-lesson ul:not(.spkv-key) { padding-left: 1.2em; }`, without touching the lists inside `.spkv-table`.
7. **In the cut lab only hue says which true voice a group is, or that it has none (`SdLabs.jsx`, `CutLab`, row labels `String(k + 1)`).** The readout speaks of "coral groups". Fix: print the match in the label, for example "1 B" and "3 –", and write "Groups marked – match no voice of their own".

### Minor

- Threshold lab (163): the page does not say whose scores these are: the network with seed 0, the first 12 of the 60 voices. The lab counts voices from 1, `verify.py` from 0.
- 113: "12 settings for it and one for the network" is said. Add that both learned from the same 1,920 clips, LDA from two fixed halves of each, the network from random 1.5 s cuts.
- LDA's chosen shrinkage (0.01) is the lowest of its grid. I tried 0, 0.001 and 0.003: development 6.0 to 6.1%, test 6.7 to 7.4%. No change of the story.
- 283: "the two voices are alike, so one group took nearly everything". Right on the facts (55 s against 1 s; cosine 0.53), but recording 21 has a more alike pair (0.56) and a DER of 23%. Write "one likely reason".
- 173: the ASVspoof abstract also says that the entries to the challenge improved much on those systems. Add half a sentence.
- Order of work: the detector grid was widened on development data before the test and the choice did not change; the scoring code was tried on development data. Neither needs to stand on the page. "We looked afterwards" is said.
- Table "what differs" (193): LDA is from one training set there. Say so.
- Route note (26): it does not say that all seven practices can be done on the shorter route. They can.
- Rules lab with 0.25 s: the grey band at 0 s begins 5 px left of the drawing at 1280 px.
- For the coordinator: Source Separation (349) and Spatial Audio (366) still call this lesson "(planned)".

### Checked and sound

- **Verification, own code from `verify_scores.npz`:** all EERs at four lengths, both thresholds, giveaways 47.9, 51.7, 34.1, 49.4%, refusals by voice (26 of 420, 46 voices never; 9 and 53). My own draws of voices: -7.4 to -3.5 (page -7.7 to -3.4); each seed alone is ahead of LDA.
- **DER, own scorer, SciPy linkage, from the cached sound tables:** networks 22.7, 20.2, 20.5; count given 21.2, 17.2, 17.6; threshold reused 55.0, 49.8, 51.7. LDA (29.9 and 26.0) and the other arms were summed again from the saved seconds. My draws of recordings: -12.2 to -5.6. The network mean is better in 26 of 36 recordings.
- **DER rules:** second scorer with exact intervals and a search over every matching: 300 random cases, no difference from `der.py`. All hand cases, greedy matching 61.5%, 21.1, 17.6, 14.3%, JER 27.6 and 36.7%. DER of 800% reached with false speech. Denominator, tolerance and overlap rule stand beside the numbers.
- **Microphones:** both networks and all LDA rows of the page recomputed: same values. "One seed" and "five training sets" are named, and the wording fits.
- **Hand numbers:** pooling, cosine, six neighbours, margin, tree, costs, search, order loss, seven classes. Formulas and shapes agree with the programs. LDA is explained enough for its use.
- **Programs:** `by_hand.py`, `der.py`, `verify.py --again`, `diarize.py --again`: same text as shown. The six rendered outputs keep their line breaks and match the files.
- **Practices:** all seven solved. One answer where one is asked; the third voice of practice 7 gives 28.6% and 51.7% at every place where the output misses it. Apart from item 5 nothing is given away.
- **Labs with my own rules:** 346 states at 390/32 (every state of the rules and cut labs, every threshold with 10 impostors) and 104 at 1280/16: no wrong value, no touching labels, no overflow, no console error. Largest gap from a control to anything it changes: 719 px of 844 (rules lab, to its key); 595 threshold lab, 220 cut lab. Smallest label 14.4 px. No green.
- **Drawings and tables** looked at in both sizes. The opening story is plain visible text before section 1.
- **Sound:** nothing before a click, one at a time, Stop works, loaded as media and never by `fetch`. The plain line appears at all four buttons with `Audio` missing, throwing, refused, never starting, and with a missing file. No claim about how anything sounds; no real voice.
- **Sources opened:** pyannote card (licence, access, rule, telephone set), collar code, GDPR Articles 4 and 9, AI Act Article 3 and Annex III, Vice, abstracts of 2310.13025 and 2408.08739. In the author's text copies: EEND (12.28, 28.77, 23.07, 11.53, 27.3%, 5.8 and 11.8%, 250 ms), Hutiri and Ding table 5, ECAPA, x-vector 4.3, SRE24, DIHARD III. Apart from item 4 the page says what they say. The law text is short, neutral and dated.
- **Overlap:** clustering, thresholds, best order and frames are recalled and linked. Links to lessons under construction have no anchor; Voice Cloning is not in the manifest, so "(planned)" is true.

### Not checked

- No network was trained again, and the sounds were not generated again except for the pitch check. `inside_the_vector.py`, `train_network.py`, `voices.py` and `look_afterwards.py` were not rerun whole; the settings table (14.9 to 50.0%) and the 41% and 9% of pieces were not recomputed.
- Labs at 390/16, 768 and 1280/32; the threshold lab with 1 and 100 impostors only at every eighth step.
- The web pages were read through a tool that paraphrases; the pyannote loop over turns was not seen on the card. Park's review and the diarization chapter were not opened.
- No listening, phone, screen reader, Firefox or Safari.

## Corrections (after round 1)

By the author, 24 December 2026. Plan written and hashed before the new runs: `correction-plan.md`, SHA-256 `7ccc7911232dfd10a9b62f69e40fb53fe0898dd1e98d5bb5ff86c2031ee4b33c`. The author had already seen the first results and the reviewer's numbers; the plan says so. Each new program ran once on the test sets. No network was trained.

### Blocking
1. **Band means removed.** `band_means.py` chooses directions and shrinkage for each of the four arms on development voices, mean of five training sets. Chosen: 30 (80 numbers) and 20 (40 numbers) directions after varied training, 60 and 30 after one-microphone training, shrinkage 0.01 in all. Hard trials, means kept to removed: 17.6 to 20.0% and 57.8 to 49.5%; each direction holds in all five sets. The page gives ranges, says that the table is a correction, and gives 32.9% and 48.3%. "Throws away more voice than microphone" and the noise explanation for the plain vector are gone. The rows left `inside_the_vector.py`; its other numbers came out unchanged.
2. **Pitch.** `pitch_only.py`, cut 3.5 semitones from development: DER 39.1%, 37.3% with the count given. In the DER table beside the two rules, marked as added after scoring. The page says 1 semitone inside a conversation against 3 between clips. Intervals over recordings: plain 9.8 to 17.9 points worse, LDA 3.2 to 15.5 better, networks 13.1 to 23.2 better. "Of almost no use" is gone; sections 4 and 6 now speak of separate clips.
3. **Intervals.** Both say what they leave out. `other_training_sets.py` gives the ranges; the page says that its set is LDA's best of five and that the networks were not trained on the others.
4. **Sortformer.** Maker's page opened again: 0.25 s on the two telephone sets, 0 s on the other four, overlap counted. Row corrected.
5. **Practice 5, report 1.** New hidden cause: 30 of 230 volunteers without a card, and repeated unclear calls that are not counted. The report rules out a threshold from the same scores, the same phone, and easy wrong callers.
6. **Bullets.** Plain lists have 1.2em; key and table lists are untouched.
7. **Cut lab.** Row labels read "1 B" or "3 –"; the readout says “Groups marked “–” match no voice of their own”.

### Minor
Threshold lab names the network's seed and the first 12 of 60 voices, and lab, page and program all count from 0. The page also has: same 1,920 clips for both methods; "one likely reason"; the improvement by ASVspoof entries; LDA from one training set in the settings table; all seven practices on the shorter route. The grey band starts at 0 s. The page says that LDA chose the smallest shrinkage offered, and gives the reviewer's 6.7 to 7.4% for smaller ones as the reviewer's (not rerun by the author). The "(planned)" marks elsewhere are the coordinator's.

### Also changed
The paragraph on the reused threshold now gives cosines instead of an untested cause. The threshold lab names the voice hit hardest, or how many share that place.

### Checks after the changes
- 390/16, 390/32, 768/16, 1280/16 and 1280/32: no sideways scrolling, no clipped or crossing label, no page error. Labs: 145 states at each size, every fourth step of each slider. After that sweep two sentences were added; the page without lab sweep was checked again at 390/16, 390/32 and 1280/16.
- Largest distance from a control to the drawing or readout it changes: 416 px (rules lab, 390/32). The keys do not change with the controls.
- Shown programs and outputs equal the files. Lab arithmetic against `der.py` (652 cases) and the cut lab against `diarize.py` (141 states): no difference.
- Sounds: six modes, plain line at all four buttons, one sound at a time. `npm run check:content` passed.
- Not repeated: 768/32, and the full sweep of every slider step.

## Closure (round 2)

By the round 1 reviewer, 24 December 2026, on a fresh build. **ACCEPT.** All seven blocking defects are repaired; no new one was found. Line numbers are those of `speaker-voices.jsx`.

### Blocking items of round 1
1. **Band means: repaired.** The plan's hash is right; the plan is dated 09:09, the results 10:42 to 10:43. My own LDA and equal error rate, from the cached tables, choose the same settings by the same rule (30, 20, 60 and 30 directions, shrinkage 0.01) and give 17.6, 20.0, 57.8 and 49.5%, the same rate for each training set, and 19.1, 32.9, 59.0 and 48.3% for the first version. The page (201) calls the table a correction, gives the earlier figures and says what had been seen before the new rule. No untested cause is stated.
2. **Pitch: repaired.** Cut of 3.5 semitones is the best on development (32.8%). 39.1 and 37.3% agree with my round 1 run for every recording. My intervals: 9.9 to 18.2, -15.2 to -3.1, -22.8 to -12.9. The row is marked as added after scoring. Lines 53, 111, 205, 312 to 314 and 484 do not contradict each other.
3. **Intervals: repaired (113, 315).** The equal error rates of all five LDA sets agree with my own code; the DERs agree with my round 1 run. The comparison is fair as worded: one shared training set, LDA's best of five, and the page says that the networks were not trained on the others.
4. **Sortformer: repaired (404).** Maker's page opened again: 0.25 s for CALLHOME part 2 and CH109, 0 s for DIHARD III, AliMeeting, AMI and NOTSOFAR1, overlap included.
5. **Practice 5: repaired (440 to 442).** Solved fresh: 30 of 230 is 13%; repeated calls are not counted. The text rules out the other usual causes. No heading, lab or earlier section gives it away.
6. **Bullets: repaired.** Whole at 390/16 and 390/32; table and key lists unchanged.
7. **Cut lab: repaired.** Letters and dashes agree with my own matching.

All minor items of round 1 are done, apart from the coordinator's "(planned)" marks.

### Minor
- **198:** "a still smaller one might help each of them a little" is a guess, and it fails for one row. With 0.001 also offered, development chooses it in all four rows; the hard rates become 16.7, 22.0, 57.9 and 48.8%. So the cost of the repair is 5 points instead of 2.4. The directions stay the same in all five sets. Suggested: "Every row chose the smallest shrinkage we offered. In a reviewer's check with smaller values the cost after good training was about 5 points instead of 2.4; the directions stayed the same."
- **113:** the 6.7 to 7.4% are my round 1 figures and correctly quoted, but the number of directions was chosen again for them. Suggested: "smaller values, with the number of directions chosen again, ...". A reader cannot rerun this from the published files.
- **315:** "for all five" was written before the pitch row, which also has a figure with the number given (1.8 points lower). Suggested: "for all six".
- **At 1280/16** the long rows of the `diarize.py` output wrap, so the last two columns stand on a second line. All values are there.
- The Corrections say that keys do not change with the controls. The rules lab's key does: it gains "not scored". The distance is within the limit.

### Checked
- Labs with my own rules: 346 states at 390/32, 104 each at 390/16, 768/32 and 1280/16. No wrong value, crossing label, overflow or page error. Largest distance to something that changes: 719 of 844 px at 390/32, 846 of 1,024 px at 768/32 (both rules lab, its key).
- Nine rendered outputs equal their files; `verify.py --again` and `diarize.py --again` print the shown text. All 41 hashes agree; no program file is unlisted. Ten tables show all their rows.
- Changed passages, tables, labs and lists looked at in 390/32 and 1280/16, lists also in 390/16.
- Sounds: one at a time, Stop works, loaded as media, plain line at all four buttons in five failure modes. No claim about how anything sounds.

### Not checked
- The new programs were not rerun whole; I used my own code and the author's cached tables. No network was trained.
- 390/32 threshold lab with 1 and 100 impostors: every eighth step. Other sizes: a sample of steps. 768/16 and 1280/32 not opened.
- NVIDIA's page was read through a paraphrasing tool. Other sources were not opened again.
- No listening, phone, screen reader, Firefox or Safari.


**Coordinator, 24 December:** minors 1 to 3 of round 2 applied (lines 113, 198 and 315).
