# Audio Classification & Sound Event Detection: research and design record

Topic id `audio-classification-sound-event-detection`. New lesson, revision 1, full mode, stage 1 (design). Author record, not an independent review. Sources opened 23 December 2026.
The catalogue holds a title only (`individual-design-required`) and there is no topic note, so **the blueprint is the author's draft**.
Port 7321, build dir `dist-audiocls`, short name `audio-classification`. Local: Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0, scikit-learn 1.7.2, librosa 0.11.0.
AS = Audio Sampling lesson, IC = Image Classification, TC = Text Classification, NER & Sequence Labeling.

## 1. Blueprint and scope

**Title** kept: it names both tasks. **Level** intermediate, depth core.
**Question of the lesson:** a clip holds a motor, a knock and an alarm, partly at once. What must a program do to say *what* is in it, and what more to say *when*?

**Prerequisites (exact catalogue titles, all in the manifest):** "Audio Sampling, Spectrograms & Speech Data Pipelines"; "Convolution, Pooling & Receptive Fields"; "Linear & Logistic Regression"; "Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE)".
Recalled in a sentence and linked: Multi-Label & Multi-Output Learning; Attention; Vision Transformers; Imbalanced Learning.

**Outcomes**
1. Tell clip tagging, event detection and one-of-K classification apart, and choose the labels each needs.
2. Build an averaged-feature baseline and say what averaging cannot keep.
3. Decide which picture operations keep a sound's label.
4. Train a step-by-step scorer from clip labels, and trace what max, average, linear softmax and attention pooling teach each step.
5. Turn scores into events and name what each rule removes or joins.
6. Score by segment and by event by hand, and print the rule with the score.
7. State false alarms per hour with the hours listened, and see why a rare sound makes most alarms false.
8. Split by recording and place, and test for a background giveaway.
9. Choose a pretrained model by its time step, evidence and training data.
10. Say what an always-on microphone may keep.

**Overlap decisions.** AS was read in full. The other published lessons were checked by section headings and text search only; they are read before linking in stage 2.

| Owner | It owns | Here |
| --- | --- | --- |
| AS (published; in correction) | mel features, windows, frame times, label rule, manifest, masks | used unchanged. New: the time of a *step* made from several frames, and the way back from steps to seconds |
| Convolution; ViT | the networks | one drawing each of how they treat the two axes |
| Multi-Label | yes/no heads, thresholds per label | two sentences and a link; new only: several labels *at each moment* |
| Evaluation Metrics; Imbalanced Learning | P, R, F1, AP, threshold lab; weighting and sampling | no threshold-curve lab; new: segments, events, hours |
| Attention | scores to shares to weighted average | one-line recall; new: shares over time as pooling |
| IC (planned) | source, split rule, swap test, label-keeping change | same words, sound version; no re-teaching |
| TC (planned) | spans, undefined scores | same rule for undefined P, R, F1. Events are spans in seconds with tolerance, so exact match is impossible |
| Speech, Diarization, Emotion, Music, Separation, Spatial (all planned) | their tasks | named only at the borders: "speech" is one kind of sound here; anomalous sound, localisation and separation get one sentence |

## 2. Terms and symbols (proposed for nlpcv-terms.md)

AS letters stay: f_s, L, W, N, H, m (frame), T, B, b, E[b,m]. New:

| Item | Meaning |
| --- | --- |
| kind, c | a sound class ("kind" in prose). C kinds |
| tagging; sound event detection (SED) | what is in the clip; what, from when to when |
| event (kind, onset, offset) | seconds, onset included, offset excluded, as AS labels |
| strong / weak label | with times / for the clip only. The page mostly says "timed label" and "clip label" |
| step, j | one output of the model: R mel frames in a row (here R = 5, 0.1 s). Not a segment |
| segment | a fixed block used only for scoring (here 1 s) |
| p_c[j], p_c | step score; clip score after pooling |
| a_c[j] | attention share of step j; shares sum to 1 over time |
| tau_c | threshold (TC) |
| linear softmax pooling | sum of p² over sum of p |
| tolerance (papers: collar) | allowed error of an onset or offset |
| S, D, I, ER | substitutions, deletions, insertions, error rate. S and D mean other things in AS: spell the words out in formulas |
| false alarms per hour | always with the hours listened |

**Clock of a step.** Centred frames: step j covers frames Rj to Rj+R−1, centre (Rj + (R−1)/2)·H/f_s, stretch [(Rj − ½)H/f_s, (Rj + R − ½)H/f_s). With H = 320, R = 5: centre 0.1j + 0.04 s, stretch 0.1j − 0.01 to 0.1j + 0.09. A run j1..j2 goes back to seconds by the outer edges of its stretches. Reading step j as "0.1j" is 40 ms early for the centre.
**Undefined scores** follow TC: P undefined with no detections, R with no events, F1 only when both are empty.

## 3. Running example: a generated home

**All sounds are made by a program, and the page says so.** Six kinds, 10 s clips, 16,000 Hz: *knock* (low damped thumps), *alarm* (beeps at 2.8 to 3.4 kHz), *timer* (the same beeps at 1.3 to 1.9 kHz), *rising chime*, *falling chime* (the same glide backwards), *motor* (steady harmonics and noise).
Two pairs are built on purpose. Alarm and timer differ only in height; rising and falling differ only in the direction of time. Each home has its own knock, pitches, beep rhythm, background colour, echo and microphone curve; levels, lengths and starts are drawn alike for every kind.
Features: W = N = 1024, H = 320, B = 64, HTK, peak 1, 50 to 8,000 Hz, dB, minus the clip's median per band.

**One drawn clip carries the page:** motor 1.0 to 6.0 s, knock 2.3 to 3.1 s (inside the motor), alarm 7.2 to 8.4 s.

**Real data.** No labelled sound collection is on this machine and nothing may be downloaded. So real evidence is published and dated, and the final project uses ESC-50 or the reader's own sounds. The page must say: these scores show mechanisms, not how well anything works in a real home; and "alarm" and "timer" are our names, not standards.

**Giveaway check (pilot, 914 training and 224 test events, new homes; commonest kind 0.192):** guess the kind from

| level against background | length | start | clip level | clip peak | all five | background spectrum |
| --- | --- | --- | --- | --- | --- | --- |
| 0.165 | 0.170 | 0.161 | 0.192 | 0.241 | 0.259 | 0.170 |

Only the peak says a little: knocks are spiky. That is part of a knock, so it stays and is reported. Rerun on the final set.

**Sound files.** Each kind once and the drawn clip. Measured, not heard: rate, length, RMS, peak, strongest band, ends. RMS near −20 dB, alarm near −26 dB (3 kHz is where hearing is sensitive), peak at most 0.45, faded ends, preload none, no autoplay. Lab sounds are built at the device rate, as AS's review asks.

## 4. Concept ladder

| § | Needs | Adds | Question leading on |
| --- | --- | --- | --- |
| Opening | – | The drawn clip as a spectrogram with its three bars. "A knock and an alarm" or "alarm, 7.2 to 8.4"? | Which answer do you need? |
| 1. What, or when | AS spectrogram | Clip tags against events. Three label forms: one kind, several tags, timed list. "Is a row of beeps one event or six?" needs a written rule: ours joins beeps less than 0.5 s apart | How far does the simplest model get? |
| 2. Average first | logistic regression | Mean of each band, one yes/no model per kind. Then spread, loudest and change added. Averages lose order: rising and falling have the same mean by construction | Keep the time axis. Can we treat the table as a picture? |
| 3. A spectrogram is not a photograph | convolution; AS mel | What carries over: small local filters. What does not: (a) up is higher pitch; (b) time has a direction; (c) sounds add, they do not cover each other; (d) one sound is spread over far-apart rows. A network that forgets the row merges alarm and timer. Moving a mel picture up is not even a pitch shift | What does the network output? |
| 4. Several sounds at once | multi-label (link) | A score per kind per step; pool over frequency, keep time; the clock of a step; a threshold per kind from validation | Who gives us labels for every step? |
| 5. Clip labels only | 4, gradient of a loss | Clip = bag of steps. Four pooling rules by hand on six steps; then what each teaches every step; the measured run. Best clip score is not best timing | We have scores. Where are the events? |
| 6. From scores to events | 4 | Threshold, median filter, close short gaps, drop short runs, back to seconds. Order matters. Each choice destroys something | Is the list right? |
| 7. Score the list | metrics; 6 | Segments by hand; events with onset and offset tolerance by hand; overlap rule (PSDS idea). Same output, three verdicts | A good F1. Would you leave it switched on? |
| 8. Listening all day | 7 | Rare kinds, false alarms per hour, few events make precision fall, "none in 10 hours", sounds nobody labelled | Why did it work in the lab and not in the next flat? |
| 9. Room and microphone as giveaways | IC's rule in a sentence | Clips of one recording stay together; split by home; tied kitchen and swap test; device change | Can training data cover more rooms? |
| 10. Changes that keep the label true | 3, 5, 9 | Table: gain, shift in time, mixing, room filter, masking, stretch, pitch shift, mirror; the *times* must move too | Must we train from nothing? |
| 11. Pretrained listeners | 3, 5; ViT link | PANNs, AST, BEATs, later: what is masked or labelled, step length, dated scores, how to choose. Not run here | It listens all day. To whom? |
| 12. A microphone that is always on | 8 | What to keep, where to compute, false wakes, bystanders, features are not anonymous, off switch | – |
| 13. Practice, then ending | all | | |

First pass: 1 to 8, then 9 and 12. Deeper, marked: gradients of pooling (end of 5), overlap rule and PSDS (end of 7), 10's mel arithmetic (in 3), 11.

**Bridge from AS:** "You can now turn a sound into a table and put the labels on the right columns. Here the labels are what we want to find."

### Coverage against canonical treatments

| Source | Treats | Decision |
| --- | --- | --- |
| Mesaros et al. 2021 tutorial (read through the metrics in section VII) | task, overlap, timed and clip labels, augmentation with labels, features, CRNN, transfer, bags, segment and event scoring | all covered. CRNN: one drawing and a sentence on the recurrent layer. HMM history: one sentence. Semi-supervised teacher and student: named with a link |
| Mesaros et al. 2016 metrics | S, D, I, ER; tolerance; averaging | § 7 |
| Hugging Face audio course, unit 4 (introduction page only) | fine-tune a pretrained model | further learning |

## 5. Hand traces (computed by script)

**Pooling, one kind, six steps:** p = 0.1, 0.2, 0.9, 0.8, 0.1, 0.1.

| Rule | Clip score | What a "yes" label does to each step (sign and size of the slope of the clip score) |
| --- | --- | --- |
| max | 0.900 | only step 2 is raised |
| average | 0.367 | all six raised equally, 1/6 each, silence included |
| linear softmax, 1.52/2.2 | 0.691 | −0.22, −0.13, +0.50, +0.41, −0.22, −0.22: raised above half the clip score (0.345), lowered below it |
| attention, shares .05 .05 .4 .4 .05 .05 | 0.705 | each raised by its share |

Attention with shares .05 .10 .05 .05 .35 .40 gives 0.185: the clip answer is "no" while two steps still say 0.9 and 0.8. This is the failure described by Wang et al.

**Events.** Twenty steps: .1 .2 .7 .8 .4 .7 .6 .2 .1 .1 .6 .1 .1 .3 .6 .9 .8 .7 .6 .2. Runs written [start, end) in steps.

| Rule | Runs |
| --- | --- |
| threshold 0.5 | 2–4, 5–7, 10–11, 14–19 |
| + median of 3 | 2–7, 14–19: gap closed, single step gone |
| + median of 5 | 3–6, 14–19: first event also loses both its edges |
| threshold 0.7 instead | 2–4, 5–6, 15–18: higher threshold also *shortens* events |
| close gaps of 1, then drop runs under 3 | 2–7, 14–19 |
| drop runs under 3, then close gaps of 1 | 14–19 only: the order lost an event |
| close gaps up to 3 | 2–19: everything becomes one event |

**Scoring.** Truth: the drawn clip. Output: motor 1.1–4.2; motor 4.5–6.1; knock 2.4–3.45; timer 7.3–8.4; knock 8.8–9.1.
- *Segments of 1 s:* TP 7, FP 5, FN 2; P 0.58, R 0.78, F1 0.67. Substitutions 2, deletions 0, insertions 3, N = 9; ER 0.56.
- *Events,* onset within 0.2 s, offset within the larger of 0.2 s and half the true length: TP 2, FP 3, FN 1; P 0.40, R 0.67, F1 0.50. Surprise to teach: the first piece of the broken motor passes, because half of 5 s allows an offset 1.8 s early. The knock ends 0.35 s late and passes too, because half its length is 0.4 s.
- *Overlap rule at 0.7 and 0.7:* the two motor pieces together cover 0.92 of the motor, so it is found. Only 0.67 of the knock detection lies on the knock, so it is rejected. One event found of three.
- The end 3.45 was chosen so that no verdict sits on a limit: 3.5 ties the event rule and 3.4 ties the overlap rule.

**Listening all day.** One decision a second, wrong once in 1,000: 3.6 false alarms an hour, 86 a day. No false alarm in 10 hours still allows about 0.3 an hour (−ln 0.05 = 3.0, assuming independent alarms at a constant rate). At 0.1 an hour and one real alarm in 30 days, at most 1 of 73 alarms is real.

**Mel shift.** On the HTK formula, moving rows up by a constant takes f to cf + 700(c − 1). With c = 1.1 the harmonics 200, 400, 600 become 290, 510, 730: still 220 apart, but no longer multiples of 220. A true pitch shift gives 220, 440, 660.
**Adding.** Powers 100 and 1 give 20.04 dB against 20: a quiet sound under a loud one leaves almost no mark in that cell. Equal powers add 3 dB, on average, for unrelated sounds.

## 6. Pilot already run (NumPy, CPU; design evidence, not page results)

576 training, 224 validation, 144 test clips from separate homes. The test clips have now been looked at. Stage 2 draws a new set.

**Averaged features, test AP** (share of clips with the kind, 0.23 to 0.30, is what guessing gives)

| | knock | alarm | timer | rising | falling | motor | rising or falling? (AUC) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| mean only | 0.33 | 0.86 | 0.52 | 0.50 | 0.41 | 0.36 | 0.60 |
| + spread, loudest, change | 0.97 | 0.99 | 0.80 | 0.57 | 0.65 | 0.99 | 0.52 |

A strong baseline where order does not matter, and near a coin toss where it does. That second half is built in.

**Pooling.** The same linear scorer on 0.7 s of features, 240 fixed steps, two training seeds, one data set. Thresholds from clip labels on validation.

| Trained with | clip mAP | step mAP | step precision, recall at the threshold |
| --- | --- | --- | --- |
| max | 0.989, 0.989 | 0.49, 0.50 | 0.84, 0.82; 0.42, 0.43 |
| average | 0.770, 0.746 | 0.52, 0.50 | 0.17, 0.17; 0.91, 0.89 |
| linear softmax | 0.976, 0.978 | 0.68, 0.69 | 0.72, 0.73; 0.66, 0.67 |
| attention (simplified) | 0.925, 0.854 | 0.28, 0.23 | 0.13, 0.10; 0.79, 0.63 |
| timed labels | 0.829, 0.833 (max of steps) | 0.70, 0.72 | 0.59, 0.60; 0.80, 0.81 |

The lesson's central contrast holds: max is best at naming and finds under half of the sounding steps; its motor step AP is 0.14, against 0.98 for linear softmax. Average marks far too much.
Limits: a linear model; seeds change training only; attention here is one linear layer over a linear scorer, so **it may not be reported as "attention does badly"**. Stage 2 uses a small network, follows the published form (Wang et al., Table 1 and Fig. 2; PANNs' attention block), and also tries share × score as the step output.
Pilot files: scratchpad `audiocls/` (`world.py`, `p1.py`, `p1b.py`, `p2.py`, `p4.py`, `hand.py`, `s.png`). The first generation run passed one minute outside the queue, so it was stopped and finished in short calls. No job is running.

## 7. Foundational drawings

1. **The clip.** Spectrogram, and under it one lane per kind with its bar. Knock lies inside motor.
2. **Three label forms** of that clip: one name (which?), a set of tags, bars with times.
3. **Averaging.** Rising and falling chime above; their mean bands beside them, the same.
4. **Four differences from a photograph:** a cup moved up is still a cup, a beep moved up is a timer turned alarm; mirrored; overlap adds; harmonics of one sound far apart.
5. **Shape through the network:** 64 bands × 500 frames → frequency shrinks, time becomes 100 steps → 6 kinds × 100 steps. Drawn as slabs to scale.
6. **Clock of a step:** five window centres, one step, its stretch.
7. **Bag and pooling:** six step bars, four rules, arrows showing which steps the label "yes" pushes and which way.
8. **From curve to bars:** the twenty steps, then each rule as one more row.
9. **Segments:** truth and output on the ten-square grid with TP, FP, FN in the squares.
10. **Events:** same bars with onset and offset tolerance zones; matches joined.
11. **A day as a strip:** few real alarms, many false ones, to scale.
12. **Split by clip and by home;** two-by-two of kind and room with the empty corners.
13. **Three pretrained routes side by side:** tag supervision; patches with ImageNet start; hide patches and predict their sound codes. Each with its time step drawn to one ruler against a 0.2 s tolerance.

## 8. Labs (result shown first, no guess gate, 1 to 3 controls)

| Lab | § | Question | Model | Controls | Null case |
| --- | --- | --- | --- | --- | --- |
| Move the picture | 3 | Which moves leave the sound's name true? | the chime or beep is rebuilt from its partials after the move; the name follows the generator's own rule (height band, direction) | sound; move (later, up in rows, true pitch shift, mirror); amount | later in time never changes the name; mirroring a beep does nothing |
| Pooling | 5 | What does a clip label teach each step? | exact formulas of section 5 | pooling rule; label yes or no; height of the chosen step | all steps equal: average, linear softmax and attention agree |
| Scores to events | 6 | Which rule loses or joins an event? | saved scores of the stage 2 network on one clip; rules run in the page | threshold; median length; shortest event | clean single event: median and small minimum change nothing |
| Two scorers | 7 | When do the two scores disagree? | the shipped scorer | end of the detected motor; split it or not; tolerance | perfect list: both 1 |

All-day listening stays a drawing with saved counts: Evaluation Metrics already has a threshold lab. Practice numbers must be unreachable in every lab.

## 9. Programmes and runs worth doing

Files in `public/learn-code/audio-classification/`. GPU runs go through `gpu.sh`, one seed or arm per call, fixed steps and seeds; programmes choose the device and also run short on CPU. A dated file fixes data seeds, sizes, model, steps, thresholds, tolerances and comparisons **before** the final test homes are drawn; the test is opened once. Times are estimates; the machine was busy (about 0.15 to 0.2 s to make a clip).

| # | File | Question | Design | Estimate | Priority |
| --- | --- | --- | --- | --- | --- |
| R1 | `make_home_sounds.py`, `check_giveaways.py` | Does anything but the sound name the kind? | 60 / 20 / 30 homes × 16 clips; table of section 3 | 6 min CPU in three calls | must |
| R2 | `average_baseline.py` | What survives averaging? | both feature sets; AP per kind | seconds | must |
| R3 | `pooling_by_hand.py`, `events.py`, `score_events.py` | Are the rules exact? | hand cases; optimal one-to-one matching against brute force; empty cases; round trip steps to seconds within half a step | seconds | must, first |
| R4 | `clip_labels.py` | Does the pooling contrast survive a real small network? | same CNN × {max, average, linear softmax, attention, timed labels} × 5 seeds, repeated on a second generated set; clip mAP, segment F1, event F1; paired, homes resampled | 25 to 50 GPU calls of about 1 min; cut to 3 seeds for the second set | must |
| R5 | `picture_or_sound.py` | What do pitch shift and mirror cost, and what does forgetting the row cost? | augmentation none / time shift / wrong pitch shift / mirror; head with and without row position; alarm–timer and rising–falling reported beside knock and motor as null | 15 calls of about 1 min | must |
| R6 | `rooms.py` | How much does the split hide? | clips of one recording split at random against by home; alarm tied to one room type in 95% of training, against mixed; swap test; a new microphone curve | 10 calls of about 1 min | must |
| R7 | `all_day.py` | False alarms per hour at the chosen threshold | 3 homes × 2 h, processed in blocks, few events, plus unlabelled sounds (clinks, other beeps, vowel-like tones); hours and an interval printed | 8 min CPU in three calls | must |
| R8 | `rules.py` | What do threshold, median and minimum length do to short and long events? | on R4's saved validation scores, one setting per kind against one for all; test once | seconds | should |
| R9 | `my_recording.py` | the reader's own file through the detector, on their computer | shown with a generated file | seconds | should |
| R10 | `pretrained_bridge.py` | loading a pretrained tagger with `transformers` | **not run: no audio weights are cached.** Labelled so, no output shown; contract checked against the official page | – | should |

**Scratch and library.** Scratch: pooling, post-processing, both scorers, augmentation with label moves. Library: PyTorch layers, `scipy.signal.medfilt`, scikit-learn. `sed_eval` is not installed: name it with its defaults (1 s segments, 0.2 s tolerance, half length, optimal matching) and show no output.
**Stopping rules.** Whatever R4 finds is reported, including an attention arm that wins. If max no longer misses long sounds, the page says so and keeps the hand trace. A cause is stated only where a run tested it. If the queue is slow, drop in this order: R8, second set of R4, device arm of R6.
**What is built in, said beside each result:** rising/falling at chance after averaging; alarm/timer told apart by height only; the tied room. Sizes are never offered as estimates for real homes; each is followed by its published real case.

## 10. Augmentation table (content)

| Change | Clip label | Times | Watch |
| --- | --- | --- | --- |
| louder, quieter | true | same | must stay above the background and below clipping |
| start later | true | move with it | a crop may cut the event out: then the clip label is false |
| mix two clips | union of both | both lists | the louder may hide the quieter |
| other room or microphone | true | same; echo blurs the end | |
| hide a band of rows | may be false | same | an alarm lives in a few rows |
| hide a stretch of time | may be false | cut | a short knock can vanish |
| stretch in time | usually true | multiply | changes beep rhythm |
| pitch shift | depends on the kind | same | false for alarm and timer |
| play backwards | depends | mirrored | rising becomes falling |

## 11. Practice (setups only; answers go in the disclosures)

1. Choose tags, events or one-of-K, and the cheapest labels, for five requests (dawn birdsong counts, a glass-break sensor, sorting a sound library, machine running hours, a baby monitor).
2. Pool a new row of five step scores by three rules and name the steps a "no" label pushes down hardest.
3. Turn a new score row into seconds with H = 256, R = 4, centred frames.
4. Score a new five-event list by segments and by events; explain which user would prefer which.
5. A team reports 97% on street sounds after shuffling 4 s cuts of long recordings. Say what happened and design the test.
6. Judge six augmentations for a kettle that whistles upward and a reversing lorry's beeper.
7. A detector ran a weekend with a given count of false alarms. Give the rate, an honest statement, and what to measure next.
8. Debug: a script pads clips with 0 dB, reads steps at the wrong clock and picks thresholds on test clips.
9. Project: ESC-50 (CC BY-NC 3.0, use its folds) or your own household sounds: groups, average baseline, small network or pretrained model, event scoring on one long recording, one-page report. Record people only with their agreement.

## 12. Misconceptions and where they are met

| Belief | Section |
| --- | --- |
| A right tag means the model knows where the sound is | 5 |
| A spectrogram is a picture, so picture tricks apply | 3, 10 |
| Attention shares show where the event is | 5 |
| A finer hop gives finer events | 4, 11 (the model's step decides) |
| Smoothing only removes noise | 6 |
| Event F1 is *the* score | 7 |
| 99.9% right per second is good enough | 8 |
| No false alarm in the test means none | 8 |
| New clips are a new test | 9 |
| If only features are sent, nothing private leaves | 12 |

## 13. Claim ledger

"PDF" = text of the paper read in the named parts. "Page" = web page or abstract read through a page reader.

| Claim | Source and part | Limits |
| --- | --- | --- |
| Definition of SED; overlap; timed and clip labels; labels must follow the augmentation; pool frequency, keep time; segment and event scoring; tolerance is a weakness | Mesaros, Heittola, Virtanen, Plumbley 2021, arXiv 2107.05463, PDF | 2021 state of the field |
| Segment and event counts, S, D, I, ER; offset within the larger of the tolerance and half the length | Mesaros, Heittola, Virtanen 2016, Applied Sciences 6(6) 162, page | |
| Defaults 1 s, 0.2 s, 0.5, optimal matching | sed_eval documentation, page | "larger of" comes from the row above and Bilen et al. |
| Five pooling rules, slopes, max misses, average and attention over-mark; linear softmax balanced (DCASE 2017 segment error rate 84.3 against 84.7 max, 105.9 average, 102.5 attention; F1 43.7, 35.4, 41.3, 40.1) | Wang, Li, Metze 2019, arXiv 1810.09050, PDF §§ 2, 3.1, Table 2 | on error rate, linear softmax beats max only slightly; on AudioSet tagging attention and max are close (0.354, 0.351 mAP) |
| Overlap criteria, one bark or three, false alarms per unit time, PSDS as area over thresholds | Bilen et al. 2020, arXiv 1910.08440, PDF §§ 1–3 | later work changed how thresholds are swept |
| One threshold ties an event's length to its score; separating them raised PSDS1 from 0.644 to 0.686 on DCASE 2023 systems | Ebbers et al. 2024, arXiv 2406.04212, abstract | |
| PANNs: CNN14 mAP 0.431, Wavegram-Logmel 0.439; balancing 0.375 → 0.416, with mixup 0.431; 1,934,187 training clips obtained; 100 frames a second; AudioSet clips vanish over time | Kong et al., arXiv 1912.10211, PDF abstract, §§ IV, VI, Table V | five halvings in Table I give 0.32 s a step |
| AST: 128 bands, 25 ms / 10 ms, 16 × 16 patches with overlap 6 (new patch every 10 frames); mAP 0.459 single, 0.485 ensemble; without ImageNet start 0.366; strips of 128 × 2 better from scratch | Gong et al. 2021, arXiv 2104.01778, PDF §§ 2, 3 | |
| BEATs: hides about 75% of patches, predicts codes; first codes from a random projection, later from its own teacher; reports 48.6 mAP single, 50.6 ensemble | Chen et al., arXiv 2212.09058, page (ar5iv) | released code: patch 16 × 16, stride equal to patch size, 10 ms hop, so 0.16 s |
| OpenBEATs (July 2025, v2 13 July 2026): BEATs iter 3 reported 48.0, but 41.6 on their copy; their large model 42.2 after its second round, 42.1 after its third | arXiv 2507.14129, page, Table 5 | a perfect example that mAP from different AudioSet copies cannot be compared |
| Timed labels added to 67,000 clips raised d′ from 1.13 to 1.41 | Hershey et al. 2021, arXiv 2105.07031, abstract | |
| Adding a timed-label step to pretraining improved in-domain event detection for five transformers | Schmid et al. 2024, arXiv 2409.09546, PDF §§ I–III | |
| Kinds should not be assumed the same after a shift in frequency; frequency-dependent filters gained 6.3% PSDS on DESED | Nam et al. 2022, arXiv 2203.15296, abstract | |
| March 2026 study: breadth and quality of labels matter; tag training on AudioSet still led on sound tasks, its new tags on speech and music | arXiv 2603.25767, page to character 100,000 | preprint |
| DCASE 2024 baseline: BEATs features and a CRNN; label sets that may miss events; PSDS1 and 1 s pAUC | DCASE 2024 Task 4 page | |
| DCASE 2026 has seven tasks and none is the earlier clip-label event task | DCASE 2026 page | say "in the 2026 list" only |
| Reshuffling UrbanSound8K puts related cuts on both sides and inflates scores | UrbanSound8K page | |
| ESC-50: cuts of one source stay in one fold; some sources were band-limited in a class-dependent way; people 81.3% | ESC-50 repository page; CC BY-NC 3.0 | a real giveaway for § 9 |
| Scene baseline: 62.8% on the main recorder, 42.6% on an unseen simulated device | DCASE 2025 Task 1 page | scenes, not events; S4–S6 are simulated |
| SpecAugment hides bands and stretches; made for speech recognition | Park et al. 2019, arXiv 1904.08779, abstract | |
| Smart speakers beside 134 h of TV: per-device averages up to 0.40 an hour; 0.95 is one device during one series (The West Wing); about 10% of one device's false wakes lasted 10 s or more | Dubois et al. 2020, project page | tested material and devices of 2020 only |
| Speech filter for home sensing: a recogniser recovers 5.2% of words against 89.0% before; "reduces, but does not eliminate" | arXiv 2609.02376v2, 30 October 2026, abstract | preprint; quote at most these four words |
| AudioSet: 2,084,320 videos, 527 kinds, quality estimates from 0 to 100% by kind | AudioSet dataset page | over half wrong for 30% of kinds is the tutorial's reading, December 2020 |

**Author names** of Ebbers, Nam and Dubois were checked in the build. **Not read, and therefore not on the page:** FSD50K's split section, Kirigami, EAT, Dasheng. **Not claimed:** legal rules on recording; any product's behaviour today; that a model here works on real sounds.

## 14. Ending and links

By name, without order words. Published: AS, Evaluation Metrics, Imbalanced Learning, Semi-Supervised Learning, Vision Transformers. "(planned)", no anchor: Speech Recognition & TTS (words, not kinds), Speaker Diarization & Verification (who, with a similar scoring question), Music Information Retrieval (beats and notes as events), Source Separation (pull the overlap apart), Spatial Audio (from where), Image Classification, Text Classification.
**Links others should gain:** AS (opening and ending: what the labels are for), Multi-Label (labels at each moment), Evaluation Metrics (events and hours), Imbalanced Learning (alarms per hour).

## 15. Questions for the reviewer

1. Four pooling rules or three? Proposed: keep linear softmax, because it shows that a rule can push quiet steps *down*, and it is the recommended one in the main source.
2. Is generated sound enough with no real clip? Proposed: yes, as in AS, with a dated table of real cases in § 9 and a real-data project.
3. Thirteen sections. If too many, merge 10 into 9, and 12 into 8.
4. "Step" for the model's output, "segment" only for scoring: accept as the module's words for all audio lessons?

---

# Stage 2: how each required change was resolved (23 December 2026)

Where this part differs from sections 1 to 15 above, this part wins. "Checked" means measured with the new code in the scratchpad folder `audiocls/`.

| # | Resolution |
| --- | --- |
| 1 Median step | **Accepted.** Features now use one mean and spread per band from the training set. Per-clip median removal is a second arm in `rooms.py`: a remedy and its cost |
| 2 Long sounds | **Accepted.** Training lengths run from 0.4 to 7 s (11% are 5 s or longer), so the drawn 5 s motor lies inside the training range |
| 3 Generator faults | **All three fixed and measured.** Echo: full-length filtering, then cut. For an alarm ending at 10.0 s in 8 kitchens, the first 0.3 s of its band differ from the quiet background by −0.9 to 0.7 dB (before: about 20 dB). Labels: worst silence at either end of a label over 300 draws per kind is 0.05 s for knocks and 0.01 s or less for the rest. A short chime is now one glide over its whole length. Repeats: a kind may come twice, at least 0.5 s apart; 13% of clips have a repeat |
| 4 Pooling claim | **Accepted.** The pilot is not quoted on the page. Max against linear softmax is claimed for this world and network only, with every seed, beside Wang et al.'s Table 2 and AudioSet row, where max is not the best. Step scores are given at a threshold from clip labels and at one from timed validation labels; guessing is printed beside step AP. Attention is the published form: shares are exp(w) divided by the sum of exp(w) over time, from their own linear layer (Wang et al.; the attention block of PANNs does the same). Counts: see the plan |
| 5 Giveaways | **Accepted.** `check_giveaways.py` prints level, length, start, background, peak, peak minus level, and counting sounds, as accuracy and as AP per tag, with intervals from resampled homes. The page prints them beside the model |
| 6 Test homes | **Accepted.** Dated plan below, written before the final homes were made |
| 7 False alarms | **Accepted.** 12 homes of 30 minutes; count, hours, table by home, exact Poisson interval; one alarm per event after the joining rules; the score row is joined across blocks before events are formed |
| 8 Augmentation table | **Accepted**, all five rows rewritten. The mirror row teaches swapping the two chime labels |
| 9 Size | **Accepted.** 11 sections, 9 drawings, 3 labs, 7 programmes, 7 practices. *Move the picture* and R8 to R10 as decided |
| 10 Sources | **Accepted.** All wordings corrected in the page; see the ledger additions below |

**Decisions on terms.** "Output step" and "scoring segment", as in nlpcv-terms.md. Error-rate words are spelled out. `sed_eval` also counts substitutions between events; the page says ours does not.

**Changed runs.** R5 no longer trains anything. The trained detector is tested on moved pictures (later in time, rows moved, backwards), which answers the same question. "How much does the split hide?" also needs no extra training: the same network is tested on new clips of its training homes and on new homes.

**Section list.** 1 What, or when. 2 Average first. 3 A spectrogram is not a photograph. 4 Several sounds at once. 5 Clip labels only. 6 From scores to events. 7 Score the list. 8 Listening all day, and to whom. 9 New rooms, and training that covers them. 10 Pretrained listeners (deeper). 11 Practice and ending.

## Results used on the page (stage 2)

| Claim on the page | Source | Limits |
| --- | --- | --- |
| Pooling rules: ranges in the table of section 5, differences +0.39 (0.35 to 0.43) and +0.36 (0.33 to 0.39) | `clip_labels.py.stdout.txt` | two sets of homes, three seeds each |
| Mirroring swaps the chimes; 13 rows down turns alarms into timers; backwards knocks stay knocks | `picture_or_sound.py.stdout.txt` | timed-label network, set A |
| Home named in 98% of clips, 46% without the row medians; event F1 0.78, 0.71, 0.86 | `rooms.py.stdout.txt` | microphones differ by a fixed curve only |
| Alarms tied to kitchens: no giveaway found | same | the beep is easy to hear here |
| 142 false motors per hour; one home gives 665 of 1,041 | `all_day.py.stdout.txt` | 6 hours, one network |
