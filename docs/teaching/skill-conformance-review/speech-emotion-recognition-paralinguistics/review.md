## Author record

New lesson, 24 December 2026. Nine sections, seven practice tasks, 9 drawings, 3 labs, 2 generated sound files, 10 programmes.
Decisions, sources and the answer to each of the ten design changes are in `research.md`; the plan written before scoring is `experiment-plan.md`.

**Checks run on the lesson's own production build**
- 390, 768 and 1280 px, each with a 16 px and a real 32 px default font (Edge): no page overflow, no scrolling equation, no KaTeX error, no console error,
  no broken word. Smallest label 14.4 px. A scan for labels that touch each other, a line or the edge finds none.
- Labs: 265 states at each of the six sizes: every combination of the choices, all six test clips of the split lab, every eighth slider step. Not every slider step was opened. No NaN, overlap or overflow.
  At 390/32 the furthest control is 612 px from its drawing and 571 px from its result, less than one screen (844 px).
- The six-size run was made on a build before three small text additions and the change of the two voice buttons. 390/16 was repeated on the final build.
- All drawings and labs were looked at at 390/16 and 390/32.
- Sounds, caught as sent to the device in Edge: nothing starts before a click; peak at most 0.24; first and last sample at most 0.0004. Pitch measured by a separate search: the first lab's voice 100 Hz in both settings; tones 80, 165, 330 and 110 Hz within 0.4%;
  voice 7 107 and 136 Hz in one 30 ms piece, whose pitch moves (middle values on the page: 110 and 138 Hz). A new sound closes the one before; Stop closes it.
- AudioContext missing, throwing, suspended, or failing to make a buffer: the plain line appears at all five play buttons and Stop clears it. With working sound no line appears.
- JavaScript against Python: 300 random lists (sums equal), 300 semitone distances to 1e-14, and the pitch search of the first lab in its four settings (same lag each time).
- The six test clips per lab state were recomputed with the plan's seeds and agree with the saved answers.
- The hand calculations of the text and of practices 2 to 6 were recomputed.
- Practice answers were searched for in the body, outputs, programmes and 281 lab readouts: none found.
- The outside links answer, except the Barrett review at doi.org, whose publisher refuses automatic requests.
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs` pass.

**Found and fixed while checking**
- The first lab said that its voice "has 100 pulses a second", but it has a weaker pulse in between: now "repeats 100 times a second", with the control renamed.
- The split lab opened on a test clip with only one neighbour that shares the sentence. It now opens on one with three; the average over 6,000 clips is 2.98.
- **The two voice buttons did not play.** On this computer a download manager seems to take `.wav` requests from the browser: the page got status 204 and 0 bytes, while the same samples in `voice-7.json` arrived in full.
  The buttons now read that file. That the download manager is the cause is likely but was not proved by switching it off.
- `splits.py` and `habit.py` now refuse to run without world files.
- The level of the two sound files was raised (room gain 8, noise 0.0008) after a first test run of `measure_clip.py`.

**What was seen before, and what was added after**
- Pilots by the author and the design reviewer had shown the direction of the split and habit results on other seeds (list in the plan). The page says that the idea had been tried on a few other worlds.
- The count of shared names (`shared_names.py`) was added after the results were seen. It is not in the plan and changes no score.

**Limits**
- **Nobody has listened to any sound.** Pitch, level and length are measured. The page claims nothing about how the sounds seem.
- All scores come from generated voices with sizes that we chose. They say nothing about real systems, and the page says so.
- The 95% intervals resample ten worlds, or 20 speakers. Both are few.
- The full set of runs was made once. The programmes are seeded; a second full run was not made.
- Coppock and others, LISTEN and the long AI Act articles were read through a page-reading tool that paraphrases, not word by word. Barrett and others: summary and the part on reliability only. Cowen and others: in large part.
- LISTEN's table 2 was ambiguous in places in the text version, so only the range is quoted.
- The Commission's July 2026 guidelines on Article 50 were not read and are not cited. Law outside the EU was not checked.
- Firefox, Safari, real phones and a screen reader were not tried.

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-serreview`, port 7359, newer than every source. All 30 ledger hashes match. **Verdict: NOT ACCEPTED (7 blocking, all small text or one-line fixes).**
Line numbers are those of `src/learn/data/topics/speech-emotion.jsx` unless a file is named. Scripts: `scratchpad/closure/ser/`.

### Blocking

1. **The page says that the false flags are built in, but not that the cure is (191, 192, 206).** "Compared with the speaker's own usual clips, the counts fall to 3, 1 and 0" and "With a good one, it need not" stand without the reason: the generator gives each speaker exactly the same habit in the baseline and in the scored calls. Design change 4 asked for this. I kept a good usual baseline and let the voice of ordinary days shift by the lesson's own habit sizes (`run/drift.py`, 20 speakers without a habit, one seed):

   | Shift between baseline days and scored days | False flags of 160 | Speakers with one | Raised caught |
   | --- | --- | --- | --- |
   | none | 3 | 3 | 159 |
   | 3 dB | 73 | 20 of 20 | 160 |
   | 6 dB | 159 | 20 of 20 | 160 |

   Fix, after line 192: "The good result of the own baseline is built in too: our speakers have exactly the same habit in every call. A real habit is not a fixed number of decibels. It changes with the day, the room and the person at the other end, and then even a good baseline produces false flags." Soften 206 to match. The table above may be used only from a published programme.
2. **The largest number of the lesson is not explained (143, 148).** The sentence world drops by 0.17, the others by 0.07, and the page gives no reason. The reason is our choice of measurements: length and share of pauses nearly name the sentence. The same clips and folds, five nearest (`run/why.py`; with all seven numbers it reproduces the page's table):

   | Measurements | Speaker world | Sentence world | Room world |
   | --- | --- | --- | --- |
   | all seven | 0.847 to 0.781 | 0.897 to **0.725** | 0.852 to 0.783 |
   | without length and pauses | 0.870 to 0.795 | 0.881 to **0.816** | 0.875 to 0.790 |

   Without those two the sentence drop is 0.065, no larger than the others. Neighbours also share the sentence in the coin-toss world (2.6 of 5; 3.0 in the sentence world), so the sharing comes from the measurements. Without the reason a reader takes "sentences matter most" as a finding, and line 178 ("Here shared sentences mattered more") reinforces it. Fix: say in section 6 that length and pauses give the sentence away, that this is why its drop is the largest, and that it follows from our seven numbers. If the second row is quoted, ship its programme and say it was made after the results.
3. **"Only the split that separates the cause shows the full drop, and it did so in all ten worlds" claims more than the answers (143).** What holds in 10 of 10 worlds is "lower than random clips". The split on the cause was the *lowest* of the four in 9 (speaker), 10 (sentence) and 7 (room) worlds. The extra drop beyond the coin-toss world was positive in 10, 10 and 7 of 10. Fix: "On average only the split that separates the cause shows the full drop. It was below random clips in all ten worlds, and the lowest of the four in 9, 10 and 7 of them." After "0.04 for rooms" add "(in 7 of 10 worlds)".
4. **The split lab draws a mark outside its drawing in its most important state (SeLabs.jsx 110, 116).** The scale starts at 0.4, but the name-only rule scores 0.33 (sentence world, new sentences) and 0.35 (room world, new rooms). At 390 px the diamond reaches from -9.9 to 5.6 px: most of it is off the screen, at 16 and at 32 px. 12 of 96 states, at every size tested. It is the second state the text tells the reader to open. Fix: start the scale at 0.3 or 0.2, and print the rule's score in the readout with half a sentence on why it falls below 0.5 (an unknown name gets the commonest training setting, which tends to be the rarer one among the clips left out).
5. **Practice 5 gives its answer in its heading (267).** "Three semitones" stands above "How many semitones is that?"; the answer is 3.0. The heading is visible without opening anything. Fix: another title, for example "A higher pitch today".
6. **The marked shorter route cannot do practice 3 (102, 259 to 263).** The route skips "the parts marked deeper". The tie rule, the octave error and why twice the lag also fits are taught only under "Deeper: an octave too high, an octave too low", yet practice 3 is marked core and its hint says "Use the rule for ties from section 4". Line 115 (unmarked) also uses "never by an octave" before section 5 defines an octave. Fix: move the two-part rule and one sentence on twice the lag into the unmarked part, or mark practice 3 as belonging to the deeper part. Write "never by a factor of two" in 115.
7. **Wagner and others are misreported for arousal (220).** "It reached 0.75 for arousal and 0.64 for valence, better than earlier models without a transcript." The paper (section 4.1) says that arousal is *similar* to earlier models (0.745 there against 0.745 and 0.757) and that only valence improved. Fix: "... for valence that was better than earlier models without a transcript; for arousal it was about the same."

### Minor (same round)

- **Pilots:** the page says "we had tried the idea on a few others before" for the splits only. The habit result needs the same half sentence: the pilots had shown both the many false flags and the missed calls with a raised baseline.
- Section 6, "small but above zero in the intervals below": say that the intervals draw whole worlds again. That is explained only in section 7, for speakers.
- ThreeFigure (SeFigures.jsx 16): "the label in the data comes from here only" contradicts line 35 and section 2, where a script can be the label. Write "the label of this call".
- The section 5 table (0.50, 0.62, 0.72, 0.88) and "0.05 semitones ... never by an octave" (115) are right (recomputed: 0.50, 0.62, 0.71, 0.88, with small differences in my folds; 12,000 clips, median 0.048, none above 6). No published programme or saved answer produces them. Ship one, or say so in the README.
- COVID-19 study: the page gives sound alone (0.733) and symptoms alone (0.757) but leaves out both together, 0.787. One clause makes it complete.
- LISTEN's table 2, and Narain and others: right as written.
- "A reply in the same journal by Cowen": the article was not open to me; it is in the same issue. "An article in the same issue" is safe unless the text itself calls it a reply.
- Law: the call-centre example for employees has a narrow exception in paragraph 254 (personal training, results not shared). Four words would do. Practice 7's solution says "restricted" for work and education; the body says "prohibited", which is the right word.
- Practice 7 lists the computer-voice test, taught in section 8, which the shorter route skips: mark it.
- Speaker Diarization is in the manifest now ("planned" at 307): for the coordinator. Music Information Retrieval and Source Separation also use matching by shift: a link is optional.
- First lab at shift 40: the ring is cut by about a pixel at the left edge.

### Checked and sound

- **Split table, own code from `split-answers.csv` (1,280 rows, 600 answers each):** all 16 scores of both models, all rule scores, drops 0.066, 0.172, 0.069, beyond the coin toss 0.033, 0.158, 0.043; intervals within 0.01. The name rule (0.90) stands in its own table directly after the main one, with "is no evidence of listening". Logistic regression is printed beside the five nearest clips and is better on every split of the cause (0.82, 0.78, 0.83); both use untuned defaults, so neither was favoured.
- **Habit:** 23, 83, 139; 3, 1, 0; 475 of 480 missed; speakers 6, 16, 20; 16 of 23 on three speakers. All 60 rows of the 0 dB case made again from the generator: identical. World files 1001 and 1006: first 200 rows identical.
- **What a baseline needs** (a known caller, stored data, usual calls) is said clearly in section 5.
- **Votes:** rerun; cross-entropy lower in 10 of 10; agreement with the majority higher with the spread in 5 draws, lower in 4, equal in 1. "Equally often" holds.
- **Hand cases:** votes, chance 0.473, kappa 0.24, all lags, 6 dB steps, -4 dB, semitones, UAR, 16 of 114. All seven practices solved: one answer each where one is asked, no second fair answer; practice 3 is settled by its tie rule. Apart from item 5 no answer in the body, drawings, outputs, programmes or labs.
- **Programmes:** `votes`, `pitch_by_hand`, `measure_clip`, `pack_voices` rerun: outputs, sound files and JSON identical. The six rendered outputs keep their line breaks and match the files.
- **Labs:** 1,413 states at 390/32 (every slider step), 326 at 1280/16, 272 each at 390/16 and 768/32. No overflow, touching labels, line through a label, broken word or console error; the only mark outside is item 4. Every pitch-lab and ladder-lab readout agrees with my formulas. Largest gap from a control: 612 px to a drawing, 571 px to a readout, 829 px to a key, against 844. Smallest label 14.4 px. No green in the lesson; every hue has a printed name or shape.
- **Sound (Edge):** nothing before a click; peak at most 0.24; first and last sample at most 0.0004; pitches right (voice 7: 109.6 and 137.9 Hz with my own search); one sound at a time; Stop and the natural end close it. The plain line appears at all five play buttons with AudioContext missing, throwing, suspended, refusing to resume or without a buffer, and at both voice buttons when the file is missing, blocked, empty or wrong. No claim about how anything sounds.
- **Opening story:** visible as plain text before section 1, which reads on from it.
- **People:** felt, shown and perceived stay apart throughout; nothing suggests that a program reads feelings; Sam has no age, gender, health or accent. The Narain passage names conditions as the study does and gives its limit. Consent, refusal and harm are in sections 5 and 9.
- **AI Act, at the Commission's service desk:** Articles 3(39), 5(1)(f), 50(3), 113 and Annex III 1(c): prohibition since 2 February 2025, informing people since 2 August 2026, high-risk duties from 2 December 2027. Guidelines paragraphs 249, 254 and 266 read in the author's text copy: the page is right. **The July 2026 guidelines (EUR-Lex C/2026/6005, section 5, through a page-reading tool) change no sentence.** They confirm that such systems are high-risk unless prohibited. Worth half a sentence: people must be told at the latest when first exposed, and telling them does not make a system lawful. "Not legal advice" is said once.
- **Papers:** Coppock (67,842; 23,514; 0.846; 0.619; not conclusive), LISTEN (five models, 16.5 to 34.9, 16.9), Narain (434 speakers), Atmaja and Sasou (equal training sizes, different test sets), Baah-Mensah and Owusu, Chou's table 4.1, Busso (one kappa, two names), Jürgens, the 2009 challenge (70.1%), Barrett's summary.
- **Overlap:** majority vote, balanced accuracy, neighbours and frames are recalled in a sentence and linked. Nothing is taught twice.

### Not checked

- Coppock beyond its first 100,000 characters. Cowen and others in the journal version: only an extract and the first author's thesis of the same title were seen, which support the sentence. Boersma was only searched. Most papers and both EU sites were read through a tool that paraphrases.
- `splits.py` and `habit.py` were not run whole (the queue had over 40 tickets waiting); the parts named above were.
- The drift table is one seed with 20 speakers: it shows that the point exists, not its size.
- Nobody listened. Firefox, Safari, phones and a screen reader were not tried.

## Corrections (after closure round 1, 24 December 2026)

Made by the author. The page, the split lab, the pitch lab, one drawing, three new programs and `read_answers.py` changed.

### Blocking

1. **Own baseline.** Section 7 says directly after "3, 1 and 0" that this good result is built in, because our speakers have the same habit in every call. A new short part, "When today is not like the baseline days", shows a run of `other_days.py` (seed 2002, 40 new speakers, plan written first, scored once). Voice shifted by -6, -3, 0, 3, 6 dB: false flags 2, 0, 4, 153, 315 of 320; raised calls missed 309, 146, 6, 0, 0 of 320. Seen before the run: the reviewer's three figures, so its direction was known; the page says so. The quieter days are my addition. The sentence on Sam now reads "A baseline helps only while the days it came from are like today."
2. **Why the sentence world drops most.** Section 6 says that length and pauses nearly name the sentence, that this follows from our choice of measurements, that neighbours share the sentence in the coin-toss world too (2.6 of 5), and that we looked into it after seeing the scores. `which_measurements.py` gives drops of 0.074, 0.065 and 0.086 without the two, against 0.065, 0.172 and 0.069. The sentence on the Japanese study now says "In this corpus" and that the size depends on the recordings and on what the model is given.
3. **Counts per world.** "On average"; lowest of the four in 9, 10 and 7 worlds; extra drop above zero in 10 of 10 (speaker) and 7 of 10 (room). `read_answers.py` prints these counts.
4. **Split lab.** The scale starts at 0.3 and holds every value (scores 0.515 to 0.925, rules 0.325 to 0.903). The readout gives the rule's score and, below 0.5, the reason.
5. **Practice 5** is called "A higher pitch today".
6. **Shorter route.** The part on octave errors is no longer marked deeper and explains "octave" itself; the check of the pitch search says "a factor of two". The route was read alone, with all practices: every core practice can be done from it. The computer-voice test in practice 7 is marked as coming from section 8, and the route sentence says so. One more gap found: the program output in section 3 prints a kappa that only the deeper part explains; a sentence now says that nothing later needs it.
7. **Wagner and others.** Arousal about the same as earlier models. Valence 0.64 against 0.38 for a model that had learned from sound alone, and about the same as one whose teacher had also read the text (0.63).

**Every other published sentence was checked against its source.** Changed: Narain (the third model gave more "happy" and less "sad", instead of "the other way"); Wagner on single speakers (most well served, a few badly); Coppock (the symptoms model also saw details such as age); Jürgens (performed from a transcript; combined measures); Baah-Mensah (percentage points, seven designs, a preprint). Unchanged after rereading: Baah-Mensah on altered copies (full text, V-A), Atmaja, Busso, Chou's table, the 2009 challenge, LISTEN, Barrett, Boersma, Articles 50 and 113, guidelines 249 and 266.

### Minor

Pilots named for the habit result; "they draw whole worlds again and again"; "the label of this call" in the drawing and its text alternative; `one_measurement.py` for the section 5 table and the 0.05 semitones (same numbers as before); 0.787 for sound and symptoms together; "An article in the same issue by Cowen"; the exception for personal training; "prohibited" in practice 7; people told at the latest when first exposed, and telling them does not make a system lawful; Speaker Diarization no longer planned; pitch lab drawn 4 px further in. Not done: the optional link to source separation.

### Tests after the corrections (Edge, own build on port 7347)

- 390/32: split lab, all 96 states; pitch lab, every second slider step (584 states). 390/16, 768/32 and 1280/16: 265 states each (split lab whole, every eighth slider step in the two others).
- No text or marker outside a drawing, no touching labels, no overflow, no broken word, no console error. The test now measures marks too. It names one thing at the two smaller root sizes and at 768: the first wave line of the pitch lab starts at the edge, so half its width (0.7 px) lies outside.
- Seen in pictures at 390/32: the split lab with the rule at 0.33 inside the scale; the pitch lab at shift 40 with a whole ring; the changed drawing.
- Not repeated: the sound tests and the refusals (no player code changed); the ladder lab at every step at 390/32 (its code did not change). One full sweep at 390/32 ran out of time and one test collided with another on the same browser profile; both were replaced by the runs above.
- Not checked: Firefox, Safari, a phone, a screen reader; nobody listened. Cowen and others in the journal version was not opened again (the site showed a browser check); the wording is the reviewer's safe one. Jürgens and the EU pages were read through a tool that paraphrases.

## Closure (round 2)

24 December 2026. Same independent reviewer; no lesson file was edited. Own build `dist-serreview`, port 7359, newer than every source. All 37 ledger hashes match and every file in `public/learn-code/speech-emotion/` is listed. **Verdict: ACCEPT.** All seven blocking items are closed; no regression found.

### The seven blocking items

1. **Own baseline: closed.** Directly after "3, 1 and 0" the page says that the good result is built in, and why. "When today is not like the baseline days" follows. `other_days.py` uses seed 2002 and 40 new speakers, trains on the ten worlds only, and chooses no threshold on the scored calls. The plan file (04:27) is older than the answers (06:05) and names my three figures as seen; the page says that the direction was known. Own recount of the 200 saved rows: false flags 2, 0, 4, 153, 315 of 320; speakers 2, 0, 3, 38, 40 of 40; missed 309, 146, 6, 0, 0. The first 16 speakers made again from the seed: 80 of 80 rows identical. My own run in round 1 (another seed) had the same direction and similar sizes.
2. **Sentence world: closed.** The reason is given (length and share of pauses nearly name the sentence, also in the coin-toss world), with "We looked into this after seeing the scores". The table 0.065/0.074, 0.172/0.065, 0.069/0.086 and the shares 2.6 and 3.0 agree with my own code from round 1.
3. **Counts per world: closed.** "On average"; 10 of 10 below random clips; lowest of the four in 9, 10, 7; extra drop above zero in 10 of 10 (speaker) and 7 of 10 (room). Same as my recount.
4. **Split lab: closed.** Scale from 0.3. All 96 states at four sizes: nothing outside the drawing. With new sentences the diamond at 390/16 lies 21 px inside the drawing. The readout gives 0.33 and the reason, which is right.
5. **Practice 5: closed.** The heading no longer gives the answer.
6. **Shorter route: closed.** Practices 2 to 6 can be done from the unmarked parts of sections 1 to 7 and 9. The tie rule, the octave and twice the lag are in the unmarked part. The one test in practice 7 from section 8 is announced in the route sentence and marked in the solution.
7. **Wagner: closed.** 0.745 against 0.745 and 0.757; 0.638 against 0.377 (sound) and 0.627 (teacher with sound and text): as the page says.

### The changed sentences about papers

- **Narain:** right. Odyssey and Emotion2Vec more "sad"; Speechbrain more happiness and less sadness; 434 speakers.
- **Wagner, single speakers:** right (most well served, a few low).
- **Coppock:** right. The symptoms model also had age, gender, smoking and ethnicity; 0.787, 0.757, 0.733.
- **Jürgens:** right. The actors received the transcript, the context and the emotion; 5 of 13 factors; mean pitch and speaking rate without a difference.
- **Baah-Mensah and Owusu:** right on percentage points, acted corpora and the second cause. See the first minor.

### Regression

- **Labs:** 390/32 with every slider step, 1,413 states; 390/16, 768/32 and 1280/16, 326 states each. No mark outside, touching labels, line through a label, overflow, broken word or console error. Pitch-lab and ladder readouts agree with my formulas.
- **Drawings and tables** seen at 390/32 and 1280/16. The six printed outputs keep their line breaks and match the files. `one_measurement.py` and `read_answers.py` rerun: same text.
- **Sound:** nothing before a click, one sound at a time, peak at most 0.24. The plain line appears at all five buttons in five refusals, and at both voice buttons in four file failures.
- **Opening:** a visible paragraph outside any panel, just before section 1. The route note is visible too.
- No old number or old claim left in the text; Diarization is no longer called planned; the new parts give away no practice answer.

### Minor (none blocks)

- "Seven published designs": the paper audits seven model configurations from five papers. "Seven models from five papers" is more exact.
- Split lab at 390/32: the key lies 1,114 px from the furthest control, more than one screen (844), because the readout grew. Drawing (612) and readout (571) are within one screen, and the key does not change with the split. Placing the key directly under the drawing would solve it.

### Not checked

- `which_measurements.py`, `other_days.py`, `splits.py` and `habit.py` were not rerun whole this round (long queue). The first was compared with my own earlier code, the second recounted and partly made again.
- Jürgens, Coppock and Baah-Mensah were read through a tool that paraphrases. The law pages were not opened again; the wording added follows what I read in round 1.
- Nobody listened. Firefox, Safari, phones and a screen reader were not tried.


**Coordinator, 24 December:** "seven models from five papers" applied; the split lab's key now stands directly under the drawing.
