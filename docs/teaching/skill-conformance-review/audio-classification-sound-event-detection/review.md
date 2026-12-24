## Author record

New lesson, 23 December 2026. Eleven sections, seven practice tasks, 11 drawings, 3 labs, 7 generated sound files, 10 programmes on the page (14 files).
Design decisions, claim ledger and the answer to each design-review finding are in `research.md`; the plan of the experiment, with the rule for training length and its outcome, in `experiment-plan.md`.

**Checks run on the lesson's own production build (`dist-audiocls`, port 7321)**
- 390, 768 and 1280 px, each with a 16 px and a real 32 px default font: no page overflow, no scrolling equation, no KaTeX or console error, no word broken inside, no overlapping or cut label, no line through a label. Smallest label 14.4 px.
- Labs: every combination of every control (PoolLab 126, EventsLab 8,892, ScorersLab 710 states) at 390/32 and 768/32: no bad value, no overlap, no overflow. Largest distance from a control to drawing or result 631 px of an 844 px screen.
- EventsLab and ScorersLab against `rules.py` in every state (8,892 and 710): no difference.
- Every drawing and lab looked at in screenshots at 390/16, 390/32 and 1280/16; EventsLab also in its four telling states.
- No sound plays by itself. All lesson files, 25 outside links and the published topic ids answer; three planned lessons are marked "(planned)".
- Practice numbers were recomputed by script and searched for in body, outputs and programmes: none found.
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs` pass.

**What the runs showed** (39 trainings of 600 steps, processor, about 35 s each; outputs verbatim in `*.stdout.txt`)
- Clip labels only: max and attention name best and find worst (step AP 0.44 to 0.53), average marks four false steps in five, linear softmax comes close to timed labels. Same in both sets of homes.
- New homes cost 0.07 event F1; subtracting each row's median gives more than that back.
- Half an hour in each of 12 homes: 142 false motors per hour, 665 of 1,041 false alarms from one home.
- **Expected and not found:** training with alarms in kitchens only did not make kitchens mean "alarm". The page says so.
- **Against the drawing's story:** the network calls a backwards knock a knock every time. The page says so and why.

**Found and fixed while building:** echo that wrapped round and motors that faded before their labelled end (before any result was kept); clipped axis ends, a dashed line through numbers, a legend mark unlike its square, list numbers without room.

**Limits**
- Generated sounds only; no score is an estimate for a real home. Nobody has listened to the files. Level, bands and ends were measured.
- Training length was chosen on clip loss. In the pilot the step AP with timed labels still rose from 0.84 to 0.89 at 1,500 steps, so that network is not the best this design can do.
- `sed_eval` was not installed and not run; the page says so. No pretrained model was run. The AST listing was checked against the installed library's source and documentation only.
- The programmes were run in full in a working folder with the same files, not again from `public/`.
- The intervals cover the choice of homes, not of training runs or of other kinds of sound. EventsLab's three rows were picked from the test clips because they conflict; the page says so.

## Closure (round 1), 24 December 2026

Independent reviewer; no lesson file was edited. Own build `dist-audioclsreview`, started 23 December 23:52, from sources that are all older and match the ledger hashes. **Verdict: NOT ACCEPTED (6 blocking).**
The numbers, rules and labs are right. What must change is what the page says about some of them, one colour and the players. No retraining is needed. T = `audio-classification.jsx`.

### Blocking

1. **T 240 to 241 (and 178): training length is described wrongly, and a known limit is left out.** "Two and a half times as much training left the order of the rules the same" is not what the pilot shows:

   | Pilot, step AP | timed labels | linear softmax | average | attention | max |
   | --- | --- | --- | --- | --- | --- |
   | 600 steps | 0.837 | 0.780 | 0.703 | 0.534 | 0.528 |
   | 1,500 steps | 0.887 | 0.762 | 0.721 | 0.493 | 0.499 |

   Attention and max change places, and the gap from linear softmax to timed labels grows from 0.06 to 0.13. The page says that linear softmax "comes close" to timed labels, and never says that the timed-label network was still improving. The author's own records do.
   Fix: beside the comparison, say that 600 steps were chosen on clip loss; that in one run per rule on other homes 1,500 steps raised the step AP of timed labels from 0.84 to 0.89 and did not raise linear softmax (0.78, 0.76); so the distance shown is probably too small. Replace the sentence on the order: the top three kept their order, max and attention stayed together at the bottom.
2. **T 337 to 338: the reason given for the false alarms is wrong.** The page says most alarms come in silence because "a faint hum was worth reporting" and "now quiet hours are the rule", then names the bad home as a second matter. Recount from the saved days:

   | | all alarms | in silence | motor alarms |
   | --- | --- | --- | --- |
   | home 5 of 12 (`day-4.json`) | 665 | **612** | 650 |
   | the other eleven | 376 | 21 (6%) | 200, or 36 per hour |

   Seven of the eleven have none in silence; there, most alarms fall while someone hums or the tap runs. The bad home is a bedroom **without** a hum. On its bare background all three networks call 29 to 46% of steps a motor; the other homes give 0, but for one network in one home (9%).
   Fix: tell it as one finding. 612 of the 633 silent alarms and 650 of the 850 motors are one home; elsewhere the unlabelled humming and tap are the main cause; the 142 per hour is mostly that home. Remove the hum and the quiet-hours reason.
3. **T 355, 397 to 398 (and section 8): the median remedy reads ahead.** `own_median_removed` uses the median of the whole ten-second clip, so for a sound at second 1 it uses nine seconds that have not happened yet. The lesson is about a detector that is always on, and does not say so. The comparison itself is fair for finished clips: planned beforehand, retrained, with new thresholds from validation.
   Fix: say that the network was retrained; that live use needs a wait of up to a clip or a median over past sound only; that neither was tested; and that the all-day test ran without the remedy.
   (Reviewer's check, not a page result: with the remedy, 10-second pieces of bare background gave no motor step in any of the 12 homes, three networks.)
4. **T 64 against T 233 to 240: a promised comparison is never made.** Section 1 says a high knock score is weak evidence and "whatever we build has to beat these numbers" (0.72 for knocks from level and peak). Section 5 gives only the mean clip AP over kinds, and no baseline beside it. In section 2, averages alone reach 0.87 for knocks and a mean of 0.77.
   Fix: put the baselines beside the networks (averages with spread, 0.77 mean clip AP, set A) and give clip AP by kind for at least the timed-label and linear softmax networks, from the saved networks. If knocks barely beat 0.87, say so. In the pilot, on other homes, the networks gave 0.86 to 0.90.
5. **AcShared.jsx 16: the motor is green (`#93cf9b`).** The house rule allows no green. It fills the largest marks of eight drawings and labs; no other lesson uses it. Fix: another hue, distinct from the five others, for instance a warm terracotta or a light neutral with its printed name.
6. **AcLabs.jsx 15 to 17: two sounds can play at once.** Pressing play on the clip and then on the motor leaves both running (measured with real clicks). The brief for this review asks that two never overlap. Fix: on `play`, pause every other player of the lesson. (No other lesson has such a rule yet, so the coordinator may prefer one shared fix.)

### Minor (same round)

- T 178, plan heading: "before the test homes were opened". The averaging baseline and giveaway check were scored on set A's test homes at 21:42; the training length was fixed at 22:47. No network was scored before 23:31. Say "before any network was scored on the test homes". The plan gives 22:50; the file was last saved at 22:47.
- T 302: cutting the motor "costs the event score a false event". From the lab's opening state it costs two false events and one miss (F1 1.00 to 0.57), because the first piece then ends too early. Only with an end at 6.3 s or later is it one false event. No square ever changes.
- T 243: the error rates are right, but the same table's F1 for finding tells more: max 35.4, linear softmax 43.7. In the paper attention marks too much; here it mostly misses. Say both, and that these are percentages on one-second segments.
- T 257: "the same thing" is only half. With the clip-label threshold, 40 to 53% of attention's false steps do lie in clips it correctly answers "no", as in the hand trace. But in the network opened in detail (set A, seed 0) it misses 10,623 true steps and adds 4,810 false ones, with 0.72 of its share on one step: it also behaves like max.
- T 146 and 399: "so the network was never forced to learn the difference" and "here the beep itself is easy to hear" are untested reasons. Write "probably".
- T 353: ESC-50's page speaks of processing, mostly band-limiting, not of compression.
- T 40: the timer file measures 1,690 Hz. "Near 1,700".
- T 233: "step AP" is never explained, nor that the clip score of the timed-label network is its largest step.
- EventsLab readout: "the rule of section 7" comes a section early. Say "start within 0.2 s, end within 0.2 s or half the length".
- SplitFigure (AcFigures.jsx 247, 252): only 4 of 8 homes have test clips under "split by clip", yet the text for screen readers says "most". Scatter them over nearly all homes. DayFigure (234): "hard to pick out", but it is plainly marked.
- Practice 1 (d): clip labels on short pieces are a second fair answer. Practice 3: 2.5 s of barking were reported for 1.2 s, so "well served" holds only at one-second resolution. Practice 5 rests on a part marked deeper; say so. Practice 5 (e): some readers will take "10% slower" as times × 1.1; accept it.
- Practice 6: the timer row of `all_day.py` also has a count of 5, so its interval times 6 gives half of the answer. A count of 7 would avoid it.
- README: `picture_or_sound.py` does not mix sounds.

### Checked and sound

- **Mathematics by hand and own code:** the four pooling scores and slopes, 0.185, the step clock, the mel shift, 20.04 dB, segments 7/5/2 with 2/0/3 and 0.56, events 2/3/1, overlap 0.92 and 0.67, all Poisson intervals (zero count one-sided), 86 a day.
- **Labs:** 126 + 8,892 + 710 states read from the page and compared with own exact-fraction rules and brute-force matching: 0 differences, ties and touching events included. The sentences on EventsLab hold: the motor is right only at 0.45 to 0.55 with gaps of 8 or more, and no setting suits motor and alarms.
- **Every state again at 1280/16, 390/16, 768/32, 1280/32 and 390/32** (after the last CSS change): no overlap, label outside, overflow, bad value or console error. Largest gap from control to drawing or result, in the opening states: 133, 246, 492 and 603 px (1280/16, 390/16, 768/32, 390/32), all under one screen. Smallest label 14.4 px. No word split.
- **The pooling runs:** all 30 networks scored with separate code (scikit-learn AP, SciPy matching and median filter): every number of both sets agrees to two decimals; intervals 0.35 to 0.44 and 0.33 to 0.40 with other draws. The short table's ranges are the true lowest and highest of six runs, 2 sets × 3 seeds, 30 test homes each, and the caption says so.
- **Rule for training length:** in the pilot script, applied to its saved losses, gives 600.
- **Six hours:** 850/6 = 141.7; 1,041 is the sum over kinds and over homes; the "while" counts overlap, so they add to more. Homes 5 and 9 were computed again: identical.
- **Programmes:** run from a copy of the public folder with the saved clips and networks: all eight outputs identical, seven sound files byte-identical, page text equals the files. Working and shipped programmes are the same bytes.
- **Giveaways:** the printed tables reproduce. One frequency band without learning does not solve the task (mean clip AP 0.59, step AP 0.31).
- **Wang et al.** read in the author's extracted text: 84.3, 84.7, 102.5, 105.9 and max worst at naming (45.3) are right; no general rule is drawn from generated sounds.
- **The two results against expectation** are stated plainly.
- **AST listing** agrees with the installed source (16,000 Hz, 128 bands, refusal of a wrong rate, logits); labelled "not run"; no claim rests on it.
- **Sounds, measured in Edge, not listened to:** nothing plays on load or scroll, preload none, pause works by mouse and keyboard. Captured at 44,100 and 48,000 Hz: right length and frequency, peak at most 0.45, level −24 to −32 dB, ends under 0.002, nothing above 8 kHz. No sentence claims how a sound seems to a listener, beyond plain names such as "buzz".
- **Without hearing, and by keyboard only:** every sound has a description, no task needs listening, all controls and 14 disclosures work with visible focus.
- **All seven practices solved;** answers right apart from the notes above. The first pass can be read alone apart from the terms listed.
- All drawings looked at, at four settings. 38 of 38 hashes match, no shipped file is missing, CSS braces balance, comma scan clean. Three planned lessons are marked and absent from the manifest; no lesson link has an anchor.
- Sources opened through a page reader: Dubois, ESC-50, UrbanSound8K, 2609.02376, 2409.09546 and 2603.25767 (abstracts).

**Not checked:** listening; training from scratch (the saved networks were used) and making the clips again; the other sources, checked in the design review; whether every outside link answers; `check:content`; browsers other than Edge. One small check of mine ran 75 s outside the queue.

Evidence: scratchpad/closure/audiocls (`own.py`, `labs.py`, `quiet.py`, `att.py`, `oneband.py`, `sweep.cjs`, `sound.cjs`, `shots/`).

## Corrections (author, 24 December 2026, after closure round 1)

All six blocking findings were right and are fixed. Nothing was retrained; the saved networks and saved days were printed again with more detail.

1. **Training length.** Section 5 now gives the pilot's step AP at 600 and 1,500 steps for all five rules, says that the timed-label network was still improving, that the gap to linear softmax grew from 0.06 to 0.13, and that max and attention stayed together at the bottom. "Comes close" is gone; instead: timed labels are ahead on events in 27 of 30 homes (set A) and 26 of 30 (set B).
2. **False alarms.** Told as one finding: the fifth home gives 650 of 850 false motors and 612 of 633 silent alarms; the other eleven 200, or 36 per hour, mostly during humming and the tap. The hum and quiet-hours reason is gone and none replaces it. `all_day.py` prints false motors and silent alarms by home. The stricter thresholds had the same fault (650 to 7 in that home, 200 to 56 elsewhere) and are told by home too.
3. **Median.** The page says that the network was trained again, that the median uses the whole clip and so the future, what live use would need, that neither way was tested, and that the all-day test ran without it.
4. **Baselines.** New table of clip AP by kind: level and peak, averages with spread, linear softmax, timed labels. The page says that the networks do not beat the averages on knocks (0.84, 0.86 against 0.87), lose on motors (0.77 against 0.87), and gain on the other four.
5. **Colour.** Motor is rust, `#c8622f` (contrast 4.9 on the page's black). Smallest colour distance to any other role, in normal sight and three simulated kinds of colour blindness: 17, against 13 for the green. All drawings and labs looked at again. *Not changed:* timer and falling chime are nearly alike to a red-green colour-blind reader; they never carry meaning by colour alone and never share a lane.
6. **Players.** Starting one pauses every other (`AcLabs.jsx`). Checked with real clicks on four players in turn: one runs at a time.

**Minors, all done:** "before any network was scored", with the 21:42 scoring named here, in the plan and on the page; cutting the motor (two false, one missed, F1 1.00 to 0.57); Wang et al.'s F1 beside the error rates and the different failure of attention; what attention does here, counted in all six runs (printed by `clip_labels.py`); "probably" and "we did not test that" for untested reasons; ESC-50's band limits; the timer near 1,700 Hz; step AP and the timed-label clip score explained; EventsLab names its rule; SplitFigure has test clips in all eight homes; DayFigure's description; second answers in practices 1 (d) and 5 (e), the 2.5 s against 1.2 s in practice 3, the deeper mark on practice 5; practice 6 now has 7 alarms, a count that no output shows; README.

**Found while reading the results by home** (`audit.txt`): the median remedy raises event F1 in 28 of 30 homes, but long motors occur in only ten, and in one of them the share heard falls from 0.43 to 0.01; the mean (0.62 to 0.87) had hidden this. The page and `rooms.py` now show it. Linear softmax is ahead of max in 30 of 30 homes in both sets.

**Tested again on the corrected build:** 390/32, 390/16, 768/32 and 1280/16 without overflow, overlap, cut label or console error; every lab state again at 390/32 (9,728, none bad; largest distance from control to drawing or result 685 px); every drawing and lab looked at at 390/32, 390/16 and 1280/16. After that, half a sentence in section 9 was softened and the page was built once more without another browser test.

**Not checked:** listening; training from scratch; lab states at the other three settings; browsers other than Edge; the outside links again (they answered on 23 December and none was added).

## Closure (round 2), 24 December 2026

**Verdict: NOT ACCEPTED. One blocking sentence, new in this round; the six defects of round 1 are fixed.** T is `src/learn/data/topics/audio-classification.jsx`. Own fast build of 02:50, after the last change to the page (02:43).

### Blocking

1. **T 271, networks against averages.** "For naming knocks the networks are no better than logistic regression on averages, and for motors they are worse … do not train a network here." The table shows only two of the networks, and the program output just above it contradicts the sentence: in set A max names motors with 0.90 and attention with 0.91, against 0.87 for the averages; knocks 0.86 and 0.89 against 0.87. Recomputed with separate code, 95% ranges over homes, network minus averages:

| Set, averages (knock, motor) | Linear softmax, motor | Timed labels, motor | Max, motor | Attention, motor | Knock, these four |
| --- | --- | --- | --- | --- | --- |
| A, 0.87, 0.87 | −0.17 to −0.03 | −0.19 to −0.04 | −0.01 to +0.07 | 0.00 to +0.07 | no difference |
| B, 0.89, 0.91 | −0.06 to +0.01 | −0.07 to +0.01 | +0.01 to +0.05 | +0.01 to +0.06 | no difference |

   So "worse on motors" holds for two of the networks in one set. **Fix:** add max and attention to the table (the numbers are already printed), and write for example: "For knocks no network is clearly better than the averages. For motors it depends on the pooling rule: linear softmax and timed labels are worse here (0.77 against 0.87), max and attention level or slightly ahead (0.90, 0.91). The large gain comes from the other four kinds, above all the chimes. For a yes or no about a knock or a motor, a network gains little." If set B is mentioned, its baseline must be printed by a program first. The main conclusion of the section, that naming well says nothing about finding, is untouched.

### Minors

- T 560: Speaker Diarization and Source Separation are in `lesson-manifest.json` now, so "(planned)" is wrong for both. Speech Recognition is still absent. Look once more just before publishing.
- `AcLabs.jsx` 19–20: if a sound file is refused, the player stays at 0:00 and no line says so (tested by refusing the files). The rule in the brief speaks of audio contexts, and the accepted Audio Sampling lesson has the same silent file players; MIR shows a line through `onError`. Two lines of code here would do.
- T 438: "in one they all but vanish" rests on a single motor; seven of the ten homes have only one long motor (16 in all). Say "in one home the only long motor all but vanishes".

### Checked and sound

- **Pooling.** Pilot figures at 600 and 1,500 steps agree with the plan and the pilot log. Own scoring: linear softmax ahead of max in 30 and 30 of 30 homes, timed labels ahead of linear softmax in 27 and 26, no ties (single seeds 22, 22, 25 and 20, 27, 27; the page's count is for the mean of three seeds). Attention's misses, false steps and hidden steps agree in all six runs. Clip AP by kind agrees. Section 5, the short version, the labs and the practices contain nothing against "the gap grows and the timed network was still improving". Wang et al.'s F1 values are right.
- **All day.** 650 of 850, 612 of 633, 200 and 36.4 per hour, 21 of 376, strict 7 and 56, none in silence: all recounted. The stricter rule stands in the plan (item 5) as a tenth of the distance to 1, so it was not chosen on this test. No cause is claimed for the fifth home; "most during humming or the tap" is 358 of 376.
- **Median.** Trained again, thresholds chosen again on validation, and the page says so. Better in 28 of 30 homes; short motors 0.55 to 0.95, long 0.62 to 0.87; one home 0.43 to 0.01. The look ahead, both ways to run live, and that neither was tested are said plainly.
- **Part 3 of section 9**, with the softened half sentence: agrees with the scores by home.
- **Colour.** No green left. Rust has contrast 4.9. Its nearest neighbour is the coral of the crosses (17 or more in every simulation); kinds always carry their names and verdicts their shapes. Timer and falling chime are nearly alike to a red-green colour-blind reader, but never share a lane and are always named.
- **Players.** Real clicks on seven players in turn: one at a time. Nothing on load. No lab has sound, so none can overlap a player.
- **Minors of round 1** done; practices 1 (d), 3, 5 and 6 solved again, answers fair, and 7 alarms in 64 hours appears in no output.
- **Regression.** 1280/16, 390/16, 768/32, 390/32: no overflow, no split word, no console error, smallest label 14.4 px; every drawing, lab and table looked at. All 9,728 lab states at 1280/16, 390/16 and 768/32 clean, and equal to my own rules.
- **Records.** 38 of 38 hashes, no unlisted file. `pooling_by_hand`, `events_by_hand`, `average_baseline` and `all_day` (from the saved homes) give the shipped output; every output on the page equals its file. Audio Sampling is linked without "(planned)" and is in the manifest; Spatial Audio is in the manifest and not linked here, which is fine.

### Not checked

`clip_labels.py` and `rooms.py` were not run again (long queue); their new lines were recomputed with separate code instead. Listening; training from scratch; outside links; browsers other than Edge.

## Corrections (closure round 2), 24 December 2026, by the coordinator

- Blocking: the table of naming scores now also shows max and attention, copied from the set A output printed above it, and the paragraph below says that for motors it depends on the pooling rule. "Do not train a network here" is gone. Set B is not used for this comparison, because no shipped program prints its baseline.
- Minors: "(planned)" removed for Speaker Diarization and Source Separation; the vanishing motor is one motor; a sound file that cannot be played now shows one plain line.
- Found by the coordinator: the opening story stood in the closed panel "Using the examples and labs". It is now a plain paragraph.

## Closure (round 3), 24 December 2026

**Verdict: ACCEPT.** Own fast build of 04:06, after the last change (04:04). T is `src/learn/data/topics/audio-classification.jsx`.

- **Naming table (T 262).** All 42 values equal the outputs of sections 1, 2 and 5; the means are right. The paragraph below it (T 271) was read against my ranges over homes from round 2: no clear difference on knocks, max and attention about level on motors, linear softmax and timed labels below, the large gain from the other four kinds, average pooling far worse (0.53 and 0.42 against 0.87). All true for set A, which the caption names. No other sentence in the lesson says that networks in general are worse on motors.
- **Seven columns.** A plain table at 1280/16; labelled cards at 390/16, 390/32 and 768/32. No sideways scroll, no broken value, looked at in all four.
- **Texts.** The single long motor is told as one. "(planned)" now stands only at Speech Recognition, the only one of the three absent from the manifest; "Lessons that build on this one" fits the mixed list.
- **Players.** With `timer.wav` refused, one line appears at that player and nowhere else, at all four settings; it goes when the file is back and plays. Real clicks on the other players: one sound at a time, also after a failure. No line and no sound on load. With the line showing, nothing overflows at 390/32.
- **Opening story.** Visible, once, outside any panel, directly before the drawing it describes. The panel "Using the examples and labs" keeps its two general sentences and makes sense alone.
- **Records.** 38 of 38 hashes, no unlisted file. No console message, apart from the refused file in my own test.

Left open: nothing. Not checked in this round: lab states (their code is unchanged), listening, training from scratch, outside links, browsers other than Edge.
