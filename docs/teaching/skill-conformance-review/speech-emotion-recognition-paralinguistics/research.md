# Speech Emotion Recognition & Paralinguistics: research and design

Stage 1, 23–24 December 2026. Sources were opened on 23 December 2026 unless marked otherwise. Nothing is built. The inventory holds no blueprint, destination note or prerequisite list for this topic, so everything below is the author's proposal.

## 1. One idea and one running example

**A label such as "angry" records what listeners said about a recording, or what an actor was asked to play. It does not record what the speaker feels.**

A phone company wants its call centre to flag "angry callers". One fictional caller, Sam, is hard of hearing. Sam says: "I speak up because I can't hear myself well." Sam is not angry. The system hears a loud voice. Every section returns to this call: what was labelled, by whom, what was measured, against what baseline, on which test, and what happens to Sam.

Wording rule: this is Sam's own account and not a rule about people with hearing loss. The page says once that others speak quietly or no differently. No generated sound is ever called angry or sad. The generator has a setting, `usual` or `raised`, and that is the only name used.

## 2. Scope and overlap

| Matter | Decision |
|---|---|
| Samples, frames, decibels, spectrogram, harmonics, new-speaker split, consent for voices | Audio Sampling (published). Recall in a sentence and link. |
| Majority vote, adjudication, Cohen's kappa, storing a distribution | Data Annotation (published). Recall. New here: five listeners, pairwise agreement, clips lost by the vote, the spread as target. |
| Worker error matrices, EM | Data Annotation (Extended). One link, with its own warning that one hidden "true class" is an assumption for subjective judgements. |
| Recall, balanced accuracy | Evaluation Metrics. New here: this field's names (UAR, "UA", "WA") and one hand count. |
| k-nearest neighbours, logistic regression | Recall in a sentence and link. |
| Shortcut, group split | Image Classification and Audio Classification words are reused. New here: speaker, sentence and room as separate groups, each with a known cause. |
| Who is speaking | Speaker Diarization & Verification (planned). |
| What words were said | Speech Recognition (ASR) & Text-to-Speech (planned). |
| Pretrained speech models | Described from papers in one short passage. No model is run. |

## 3. Prerequisites (exact catalogue titles)

1. Audio Sampling, Spectrograms & Speech Data Pipelines
2. Data Annotation & Labeling
3. Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE)

Helpful, not required: Linear & Logistic Regression; K-Nearest Neighbors (KNN); Audio Classification & Sound Event Detection.

## 4. Concept ladder

First pass: sections 1–4, 6, 7 and 10. Second sitting: 5, 8, 9 and 11. Passages marked (deeper) may be skipped.

| # | Section | Needs | Adds | Question leading on |
|---|---|---|---|---|
| 1 | One loud call | nothing | Sam's call; **felt, shown, perceived**: three things that can differ | Which of the three did the data record? |
| 2 | Where labels come from | 1 | **acted, provoked, natural** recordings; categories against scales (**arousal**: how activated; **valence**: how pleasant) | What if listeners disagree? |
| 3 | Five listeners | 2 | votes, majority, plurality, clips lost, pairwise agreement by hand, the **vote spread** as target | What in the sound could they have used? |
| 4 | What can be measured | Audio Sampling | level and microphone distance; rate and pauses; pitch by comparing the sound with a shifted copy; voice quality in brief | Is 165 Hz high? |
| 5 | How the pitch search goes wrong (deeper) | 4 | the octave error and dividing by the number of pairs | |
| 6 | High for whom? | 4 | semitones from the speaker's own usual pitch; what a baseline costs (known caller, stored voice data, a baseline that may itself be unusual) | Can a simple model use this? |
| 7 | The split decides the score | 6 | five nearest clips; four worlds by four splits; same speaker, sentence or room on both sides | Is one score enough? |
| 8 | Count each class, then each group | 7 | unweighted average recall by hand; rare flags; false flags for callers with a habitually loud voice | Would a large pretrained model solve it? |
| 9 | Pretrained models, words and voice | 7, 8 | features from a pretrained model; words help valence; conflict tests; other paralinguistic tasks and why health claims need far stronger proof | Does expression reveal feeling at all? |
| 10 | What the science and the law say | 1–8 | the dispute about expression, both sides; dated law; "this is not legal advice" | So what should the phone company build? |
| 11 | Safer designs | all | when not to build it; ask the person; flag for a human; measure the service (wait, transfers, repeat calls) and not the caller | |

## 5. Hand traces (checked by `scratchpad/ser/hand.py` or by arithmetic)

**Votes, six calls, five listeners** (A angry, N neutral, O other):

| Votes | Majority (3 or more) | Agreeing pairs of 10 |
|---|---|---|
| AAAAA | A | 10 |
| AAANN | A | 4 |
| AANNN | N | 4 |
| NNNNA | N | 6 |
| NNNNN | N | 10 |
| AANNO | none: the call is lost | 2 |

Mean agreement 36/60 = 0.60. Chance (deeper): 13 A, 16 N, 1 O of 30 votes, so 0.433² + 0.533² + 0.033² = 0.473, and Fleiss' kappa = (0.600 − 0.473)/(1 − 0.473) = 0.24. The second and third calls differ by one listener but receive opposite labels.

**Pitch.** Toy rate 800 samples a second, list `4 1 −3 −2 2 1 −2 −1`, twice. The true repeat is 8 samples, 100 Hz.

| Lag | Sum of products | Pairs | Mean |
|---|---|---|---|
| 4 | 51 | 12 | 4.25 |
| 8 | 40 | 8 | 5.00 |

The plain sum chooses lag 4, 200 Hz, one octave too high. The mean chooses lag 8. State that this repair can also favour long lags, which is why real methods add a small cost.

**Distance.** 10 cm to 40 cm costs 12.0 dB in the open (inverse distance; a phone held at the ear and automatic gain differ). A voice raised by 8 dB at 40 cm arrives 4.0 dB weaker than the usual voice at 10 cm.

**Own usual pitch.** 165 Hz is 12 log₂(165/110) = +7.0 semitones for one speaker and 12 log₂(165/220) = −5.0 for another.

**Class counts.** 90 usual and 10 raised calls; 81 and 4 right. Accuracy 0.85; UAR (0.90 + 0.40)/2 = 0.65. Always answering `usual`: 0.90 and 0.50.

**Rare flags.** 1,000 calls, 20 truly in the class; 80% caught, 10% false flags: 16 right of 114 flags, 14%.

## 6. Pilots already run (pilot seeds only; never to be published as results)

Scripts: `scratchpad/ser/pilot.py`, `gen.py`, `score.py`, `votes_pilot.py`, `group_pilot.py`, `group_score.py`. Processor only.

**What the generator builds in.** 24 speakers (own pitch, level, voice slope, rate), 12 sentences (own timing and tune), 12 rooms (gain, colour, noise), 600 clips. `raised` adds 2–5 semitones, 6 dB and a flatter slope. Each clip exists in both settings; a "world" only decides which setting is used. In the balanced world it is a coin toss. In the other three, half of the speakers, sentences or rooms get `raised` 90% of the time and the rest 10%. The label is therefore always correct, and only its allocation changes. Seven features are measured from the sound, not copied from the settings.

**Splits.** Mean UAR, five nearest clips, 4 folds, 2 worlds (seeds 900 and 902) × 3 allocations:

| World: what goes with the label | Random clips | New speakers | New sentences | New rooms |
|---|---|---|---|---|
| nothing | 0.82 | 0.78 | 0.82 | 0.78 |
| speaker | 0.83 | **0.75** | 0.82 | 0.80 |
| sentence | 0.89 | 0.85 | **0.71** | 0.87 |
| room | 0.85 | 0.81 | 0.83 | **0.74** |

In each unbalanced world the lowest score is on the split that separates the true cause. The other splits hide it. The speaker row is weak: its drop (0.07) is close to the balanced world's (0.04). The final run must report the paired difference from the balanced world and may find no clear effect there. Logistic regression shows the same order with smaller speaker drops.

**Single measurements**, balanced world, new speakers, logistic regression: length 0.50, pitch in Hz 0.63, level 0.70, spectral balance 0.75, pitch from own usual 0.90; all seven 0.82, and 0.93 when pitch is replaced by the distance from the speaker's own.

**A habitually loud voice.** 8 generated speakers whose *usual* voice is 6 dB louder, flatter and 3 semitones higher, and 8 without the habit; 64 usual clips per group. False flags: 58/64 against 14/64 with absolute measurements; 1/64 against 4/64 with every measurement taken from the speaker's own first five clips. The size is built in, because the habit nearly equals the `raised` setting. The final run uses three habit sizes (0, 3 and 6 dB, scaled together) and says so.

**Votes.** Simulated listeners with different thresholds, 3 seeds, 4,000 test clips: a model agrees with the majority on 98–99% of 5–0 clips and 65–67% of 3–2 clips. Dropping unsure clips makes the test easier. Training on the spread gave lower cross-entropy (0.54 against 0.56–0.63) with the same accuracy. The simulation assumes the spread is meaningful.

**Limits and events.** One 1,200-clip attempt was stopped after 110 s with one world finished. The 600-clip worlds took 19–38 s. Seed 901 hit its 55 s limit and left no file. Seed 903 finished, but the rescoring that included it was stopped, so the split table covers two worlds. The group pilot trained on 900, 902 and 903.

## 7. Drawings (nine)

1. Sam's call: felt, shown, perceived as three separate marks, with the label's arrow leaving only "perceived".
2. Acted, provoked, natural: who decides the label in each.
3. Categories against the arousal–valence plane; positions marked as illustrative.
4. Six calls as five-dot rows, with the majority result and the lost call.
5. The short list slid over itself at lags 4 and 8, products beneath.
6. One voice at 10, 20 and 40 cm: level steps of 6 dB.
7. The same 165 Hz on two speakers' own pitch ladders.
8. Speakers, sentences and rooms crossing between training and test, one panel per split.
9. Result by group: false flags as counted dots, absolute against own baseline.

Every sound shown has a waveform or pitch track, its measurements in text, and a description. Nothing depends on hearing.

## 8. Labs (three, no prediction step)

| Lab | Question | Model | Controls | Opens on |
|---|---|---|---|---|
| Slide the copy | Which shift makes this sound match itself? | real autocorrelation of one generated frame | lag; sum or mean | the octave error visible |
| High for whom? | What does one pitch mean for two speakers? | semitone formula; level with distance | pitch now; speaker; distance | 165 Hz, 110 Hz speaker |
| Choose the split | What does each split hide? | saved final scores and the actual five nearest clips | world; split | sentence world, random clips |

Lab 3 lists the five neighbours of one clip, with speaker, sentence and room, so the learner sees why the score is high. An optional play button carries the measured pitch and level beside it.

## 9. Programmes

| File | Shows | Time |
|---|---|---|
| `votes.py` | table of section 5, both agreement figures, lost calls | < 1 s |
| `pitch_by_hand.py` | sums and means at each lag | < 1 s |
| `measure_clip.py` | level, pitch, pauses of one generated clip against its settings | 2 s |
| `own_pitch.py` | semitones for two speakers | < 1 s |
| `splits.py` | four worlds by four splits from the saved feature table | about 10 s |
| `class_and_group.py` | UAR, rare flags, false flags by group | 2 s |
| `soft_votes.py` (deeper) | majority against spread | 2 s |

Data: feature tables and a few short generated WAV files made by a published generator, with a provenance file. No recording of a person. Libraries present: NumPy 2.4.4, scikit-learn 1.7.2.

## 10. Practice (values appear nowhere else)

1. Name felt, shown and perceived for an actor asked to play fear, and say which the label records.
2. Votes AAAAN, AAANN, NNNNN, AAOFN: mean agreement (6 + 4 + 10 + 1)/40 = 0.525; which call majority loses and plurality keeps (the last).
3. List `5 −1 −4` three times at 600 samples a second: lag 3 gives 84 over 6 pairs; 200 Hz.
4. Voice raised 10 dB, moved from 12 to 48 cm: 2.0 dB weaker.
5. Usual pitch 180 Hz, now 214 Hz: +3.0 semitones; what this does not tell you.
6. Classes 80, 30, 10 with 72, 12, 2 right: accuracy 0.717, UAR 0.50.
7. A vendor reports 92% on ten actors reading the same sentences, for use on callers: list the tests to ask for, then redesign the product without inferring emotion.

## 11. Terms and symbols for the shared file

Felt / shown / perceived; acted, provoked, natural recording; arousal; valence; vote spread; plurality; pairwise agreement; own usual pitch (symbol `f_own`, Hz); semitone distance `s = 12 log₂(f_0 / f_own)`; UAR = balanced accuracy, with the warning that emotion papers write "UA" for it and "WA" for plain accuracy; paralinguistic. Reused unchanged: `f_s`, `x[n]`, `f_0`, dB, lag `l` in samples (Spatial Audio), group split, shortcut.

## 12. Misconceptions to meet

- "The label is the speaker's feeling."
- "Majority vote finds the truth and the rest is noise."
- "A loud recording means a loud voice."
- "A high pitch means an excited speaker."
- "New speakers in the test make it fair." (Sentences and rooms can still cross.)
- "A drop on new speakers proves the model recognised speakers." (It is consistent with that; several things change at once.)
- "The law bans this everywhere" and "the law allows this if callers are told."

## 13. Claim ledger

### Opened: law (this is not legal advice)

| Claim | Source |
|---|---|
| AI systems that infer emotions of people at work or in education are prohibited, except for medical or safety reasons; applies since 2 February 2025 | AI Act Art. 5(1)(f), Commission AI Act Service Desk |
| The definition covers inference of emotions or intentions from biometric data | Art. 3(39) |
| People exposed must be informed by the deployer; applies since 2 August 2026 | Art. 50(3), Service Desk; date also in the Commission's Article 50 FAQ |
| Other emotion recognition systems are high-risk; those duties apply from 2 December 2027 after the 2026 amendment | Annex III 1(c); Art. 113; Commission AI Act policy page (updated 27 November 2026) |
| Detecting a raised voice is not emotion recognition as such; using it to infer emotion is (¶249). Tracking call-centre **employees** by voice is prohibited, with a narrow training exception; tracking **customers'** anger is not prohibited by this article (¶254) but may meet other rules (¶266) | Commission Guidelines C(2025) 5052, non-binding |

A call recording holds the employee's voice as well as the caller's. That is our point, not the Guidelines'.

### Opened: expression and labels

| Claim | Source |
|---|---|
| People do scowl when angry more often than chance, but expression varies with culture, situation and person, and one expression can go with several emotions. About **faces** | Barrett et al. 2019, PSPI 20(1) (abstract and reliability section) |
| A partly different view: research should go past a few prototypes; voice and other channels carry richer, graded information. Based largely on listeners' judgements | Cowen et al. 2019, PSPI 20(1) (first 100,000 characters) |
| Radio speech and actors' re-enactments differed in 5 of 13 voice measures and in pitch variability; mean pitch and speech rate did not differ by source | Jürgens et al. 2011, Frontiers (first 100,000 of 107,180 characters) |
| MSP-Podcast: at least five raters; agreement 0.411 for categories; alpha 0.508 valence, 0.441 arousal; 48,180 of 267,905 turns had no plurality winner | Busso et al., arXiv 2509.09791 (first 100,000 characters). The table calls 0.411 Cohen's kappa and the text calls it Fleiss': say "a kappa of 0.411" |
| Share of clips lost by majority / plurality: 44.81% / 19.85% MSP-Podcast; 31.37% / 25.32% IEMOCAP; 35.80% / 8.55% CREMA-D | Chou, arXiv 2510.05934, Table 4.1 |

### Opened: tests and models

| Claim | Source |
|---|---|
| JTES: accuracy 89.40 with shared speakers and sentences, 86.64 new speakers, 62.35 new sentences, 70.65 both new, equal training size. The four test sets differ | Atmaja & Sasou, arXiv 2210.14501, Table IV |
| Published set-ups on acted corpora fell by 6.9 to 63.1 points with held-out speakers; the audit also removed augmentation applied before splitting, so more than one cause changed | Baah-Mensah & Owusu, arXiv 2610.33952 |
| IEMOCAP has 10 speakers; many papers let them cross the split; WA and UA defined | Antoniou et al., arXiv 2304.00860 |
| Always choosing the larger class gave 70.1% accuracy but 50% unweighted recall; children, five labellers, train and test from different schools | INTERSPEECH 2009 Emotion Challenge |
| Autocorrelation peak gives the pitch period; octave jumps need a cost | Boersma 1993 |
| Valence agreement 0.638 (CCC) on MSP-Podcast; valence prediction leans on the words; not equally good for individual speakers | Wagner et al., arXiv 2203.07378 |
| Six audio language models leaned on words; near chance on non-verbal sounds | LISTEN, arXiv 2510.10444v2 (tool summary; recheck the table) |
| On speech from 434 speakers with Parkinson's disease, cerebral palsy, ALS, Down syndrome or dysarthria, some models answered "sad" more often as rated atypicality rose; one model went the other way | Narain et al., arXiv 2504.16283, text and Table I |
| People with hearing loss may talk louder than they realise and be heard as angry; some speak too softly | N. Bauman, hearinglosshelp.com. A specialist's blog, not a study: used only to show that Sam's account is plausible |

### Abstract or secondary only: open before use, or drop

- Coppock et al., arXiv 2212.08570 (abstract): COVID from audio, AUC 0.846 fell to 0.619 after matching on measured confounders. The main health example, so the full paper must be read.
- Burdisso et al., arXiv 2404.14463 (abstract): depression models used the interviewer's questions as a shortcut.
- Laukka & Elfenbein 2021: publisher pages refused access. Above chance across cultures, better within a culture.
- UK ICO warning, 26 October 2022: the ICO page returned an error or refused; quoted only through TechCrunch.
- eGeMAPS (Eyben et al. 2016): the PDF timed out; pitch in semitones from 27.5 Hz and 62 features come from a software page.
- Russell 1980; arXiv 2310.18877; the 2015 follow-up by Jürgens; naturalistic challenge scores: search extracts only.
- Commission Article 50 guidelines (July 2026): not read. EUR-Lex pages came back empty.

## 14. Short runs worth doing in stage 2 (processor only, no neural network)

A dated plan with seeds, settings and measures is written before any final score. Pilot seeds 900–920 are not reused.

1. **Splits:** 10 new worlds (seeds 1001–1010), 600 clips, five nearest clips and logistic regression, plus length-only, level-only and majority baselines. Report paired differences from random clips and from the balanced world, resampling whole worlds. About 5 minutes, under 500 MB.
2. **Habitually loud voices:** 10 new sets, three habit sizes, absolute against own baseline, also with a baseline recorded while `raised`. Counts per speaker; resample speakers. About 2 minutes.
3. **Votes:** 10 seeds, majority against spread, scored on all clips and on agreed clips only. Seconds.
4. **Measurement check:** pitch and level from the sound against the generator's settings, with octave errors counted. Seconds.

## 15. Opening, ending and questions for the reviewer

**Opening:** Sam's call, then a reminder from Audio Sampling that a recording is a list of numbers. Which of those numbers is "angry"? None.

**Ending links:** Speaker Diarization & Verification (planned); Speech Recognition (ASR) & Text-to-Speech (planned); Data Annotation & Labeling (Extended); Calibration & Conformal Prediction.

**Questions**
1. Is a habitually loud generated voice an acceptable stand-in for Sam, given that its effect size is chosen by us?
2. Is Fleiss' kappa worth a deeper passage, or is pairwise agreement enough?
3. Should the speaker row stay if the final run finds no clear extra drop? The author would keep it and report that.
4. Eleven sections: may 5 fold into 4, and 11 into 10?

---

# Stage 2: how each design change was resolved (24 December 2026)

Where this part differs from the design above, this part holds.

| Change | Resolution |
|---|---|
| 1. Sam's loud voice | Sam says "I have always had a loud voice. I'm not angry." No reason is given. The blog is gone. The page has no sentence about hearing and loudness, so the two hearing papers were not needed and were not opened. |
| 2. Person and sound apart | Sam appears in a drawing and in sentences only. Sounds are "voice 7, usual / raised". The page says that the six vote rows are invented and that no generated voice stands for a person or for those calls. |
| 3. What is built in | Section 6 has its own heading for it, with the commonest-setting, length-only, level-only and name-only rules in a table. Section 7 says that the habit's size was chosen. No size is carried over to real systems. |
| 4. Own baseline is no cure | The table has the row with a baseline recorded while raised. Section 5 lists what a baseline needs and that a first-time caller has none of it. False flags are counted by call and by speaker, 20 speakers per size, resampling speakers. |
| 5. Practice 3 | Rule "take the shortest lag when several nearly tie" is taught in section 4; the task asks about the tie. The rate is now 690 a second, so the answer (230 Hz) appears nowhere else. The lab follows the same rule. |
| 6. Nine sections | As decided, break after 5, short route 1 to 7 and 9. `own_pitch.py` is folded into `measure_clip.py`. |
| 7. Law | Annex III 1(c), Article 3(39) and Article 50(3) reopened on the Commission's service desk through the page-reading tool, which paraphrased the long passages. Customers: "not prohibited by this article, but counts as high-risk and may break other rules" in one sentence. Data protection and the crime exception added. No UK regulator. The July 2026 guidelines on Article 50 were not read and are not cited. |
| 8. Expression | One sentence for each side, then "Neither shows that a program can tell what a caller feels." The face result is named as being about faces. Laukka and Elfenbein dropped. |
| 9. Health | Coppock and others read to the end through the page-reading tool (two calls, 120,119 characters). It gives summaries, so this is not a word-by-word reading. Depression paper dropped. |
| 10. Groups | Narain and others only, with 434 speakers and the authors' limit. No invented group: the habit is called one invented habit that describes no group. |

Also dropped: eGeMAPS, Russell, the 2015 follow-up by Jürgens, arXiv 2310.18877, the challenge scores.

LISTEN: table 2 reread. In the neutral-text part, sound only, five models score 16.5 to 34.9; always naming the commonest answer gives 16.9 and uniform guessing 12.5. The design's words "near chance on non-verbal sounds" are not used.

The final runs follow `experiment-plan.md`.

## Final results (24 December 2026, seeds 1001 to 1010, 2001, 3001 to 3010; one run)

- Splits, five nearest clips, random clips against the split on the cause: speaker 0.85 to 0.78, sentence 0.90 to 0.72, room 0.85 to 0.78; lower in 10 of 10 worlds each. Beyond the coin-toss world: 0.03 (interval 0.02 to 0.05), 0.16 (0.12 to 0.21), 0.04 (0.02 to 0.07).
- Logistic regression: 0.86 to 0.82, 0.88 to 0.78, 0.86 to 0.83.
- Name-only rule 0.90 on random clips; length only 0.56 in the sentence world; level only 0.69 to 0.72.
- **Added after the results were seen, and not in the plan:** the count of nearest clips that share the name (`shared_names.py`: 1.09, 2.98 and 1.60 of 5, against 0.20, 0.42 and 0.42 by a random draw). It was made to check the sentence that the model leans on shared names. It changes no score.
- One measurement on new speakers: length 0.50, pitch in hertz 0.62, level 0.72, pitch from the own usual 0.88.
- Habit, false flags of 160 without / with own usual / with own raised baseline: 0 dB 23 / 3 / 0; 3 dB 83 / 1 / 0; 6 dB 139 / 0 / 0. Raised clips caught with a raised baseline: 2, 0 and 3 of 160.
- Votes: cross-entropy 0.618 (majority) and 0.539 (spread), lower with the spread in 10 of 10 draws; agreement with the majority 0.829 and 0.830.
- Pitch check over 12,000 clips: median error 0.05 semitones, 95% below 0.16, 76 above 1, none above 6.

## Later runs and source recheck (24 December 2026, after closure round 1)

- **Other days (`other_days.py`, seed 2002, 40 new speakers, one run):** voice shifted against the baseline days by -6, -3, 0, 3, 6 dB. False flags of 320: 2, 0, 4, 153, 315 (speakers with at least one: 2, 0, 3, 38, 40). Raised calls missed of 320: 309, 146, 6, 0, 0. The direction was known from the reviewer's run.
- **Without length and pauses (`which_measurements.py`, chosen after the results):** drops 0.074, 0.065, 0.086 (speaker, sentence, room) against 0.065, 0.172, 0.069 with all seven. Nearest five sharing the sentence in the coin-toss world: 2.6 with all seven, 1.2 without the two.
- **One measurement alone and pitch check (`one_measurement.py`):** the published numbers came out again (0.50, 0.62, 0.72, 0.88; 0.05 semitones; 76 above 1, none above 6).
- **Sources read again, with changed sentences:** Wagner (arousal like earlier models; valence .635 against .377 for sound alone and .627 for a model whose teacher had also read the text; most speakers well served, a few badly). Narain (Speechbrain gave more "happy" and less "sad" for less typical speech). Coppock (the symptoms model also used age, gender, smoking and ethnicity; both together 0.787). Jürgens (performed from a transcript; 13 combined measures). Cowen ("an article in the same issue"). Guidelines paragraph 254 (exception for personal training). Article 50(5) (told at the latest at first exposure).
- **Read again, unchanged:** Baah-Mensah and Owusu in full text (section V-A names altered copies on both sides as a second cause), Atmaja and Sasou, Busso, Chou's table 4.1, the 2009 challenge, LISTEN, Barrett, Articles 50 and 113, Boersma (window correction, octave cost).
