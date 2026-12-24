# Speaker Diarization & Verification: stage 1 design

Topic id `speaker-diarization-verification`, track NLP, CV & Multimodal, section Speech & Audio, level intermediate, strategy "models". Written 24 December 2026. The inventory holds no blueprint, prerequisites or destination note, so the scope below is the author's proposal. Nothing is built. Title kept. Later build: port 7361, folder `dist-diar`, short name `speaker-voices`.

## 1. One idea and one running example

**A program turns a stretch of speech into a short list of numbers and compares lists. Everything after that is a decision with two kinds of mistake, and different people pay for them.**

Running example: a residents' association records its meetings to write minutes, and its phone line lets members change their details by voice. The same comparison serves both: "is this the member they say they are?" and "who spoke when?". Members are named Ada, Ben and Cleo in drawings and sentences. Generated sounds are only "voice 12", never a person's voice.

**All sounds are generated. Nobody was recorded.** Said once, early, with what that leaves out: how much real voices differ, how one person changes with a cold, age, mood or language, real rooms and telephones, accents, words, real turn-taking. No error rate from our sounds says anything about a real system. No statement is made about how anything sounds. Every sound is an extra beside a drawing and numbers.

## 2. Scope and overlap

| Matter | Decision |
|---|---|
| Samples, frames, log-mel, pitch, formants, frame time, new-speaker split, consent for a recording | Audio Sampling (accepted), sections 5, 6, 8, 9, 11. One-sentence recalls and links. New here: a voice vector is itself data about a person. |
| Direction from a delay, microphone arrays | Spatial Audio (accepted), sections 9 to 11. One sentence: a direction can help diarization and is not an identity (two people swap seats). |
| Runs of steps into events, closing gaps, tolerance | Audio Classification: link without anchor. Our score counts seconds of speaker time, not events. |
| ROC, AUC, threshold as policy, cost | Evaluation Metrics, sections 3 and 4. New here: trials, false accept and false reject, equal error rate, normalised cost, mistakes by speaker. |
| Triplet and pair losses | Loss Functions. Linked. New here: naming training speakers, throwing the last layer away, the angle margin. |
| Average linkage, cutting a tree, spherical k-means | K-Means & Hierarchical Clustering. Recall. New here: the cut decides how many people there are. |
| Scoring a grouping (ARI, NMI) | Clustering Evaluation. One sentence: those count items, ours counts seconds and overlaps. |
| Best one-to-one matching | Object Detection; two or three names by hand here. |
| Best output order in training | Source Separation (being built), link without anchor. Here two orders by hand on yes/no labels. |
| Pulling overlapped voices apart | Source Separation. |
| Words, speaker-labelled transcripts | Speech Recognition & TTS (planned). |
| Making a voice like somebody's | Voice Cloning (planned). Here only: a copy can pass the check. |
| Mood in a voice | Speech Emotion (in the manifest, still being built), no anchor. |
| Calibrated scores | Calibration & Conformal Prediction, one link. |

LDA (weights that favour measurements which differ between speakers) has no lesson in the catalogue. We teach only the idea, with two measurements by hand. **Proposed gap for the coordinator:** a home for linear discriminant analysis.

## 3. Prerequisites (exact catalogue titles)

1. Audio Sampling, Spectrograms & Speech Data Pipelines
2. Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE)
3. K-Means & Hierarchical Clustering

Helpful, linked at use: Loss Functions (CE, MSE, Focal, Contrastive, Triplet); Spatial Audio & 3D Sound Processing; Audio Classification & Sound Event Detection; Calibration & Conformal Prediction; Hidden Markov Models (HMM).

## 4. Concept ladder

Two sittings, break after 6. Short route: 1, 2, 3 (without the margin), 4, 5, 7, 8, 9 and 11.

| § | Section | Needs | Main idea | Question that leads on |
|---|---|---|---|---|
| 1 | Three questions about a voice | nothing | **verification** (is it the claimed person: one comparison), **identification** (which of N), **diarization** (who spoke when, without names). What the sounds here are | What in a sound belongs to a person? |
| 2 | One vector per voice | log-mel table | throat and mouth size move all formants together, pitch moves by itself, the vowel moves both; mean and spread over time turn any length into one fixed list; cosine compares two lists. The plain list is poor, because vowels and microphones move it more than speakers do | Which numbers should count? |
| 3 | Learn what separates speakers | 2 | first weights by hand: spread between speakers against spread within one. Then a network that names training speakers; we keep the layer before the names, so new people need no training. x-vector and ECAPA-TDNN as examples. Deeper: angle margin | How alike is alike enough? |
| 4 | Accept or refuse | cosine score | **trial**, enrolment, threshold, false accept, false reject; the equal error rate read from ten and five scores; fixed on development voices, then used | Is equal error a good place to stand? |
| 5 | Who pays for a mistake | 4 | prices and rarity of impostors; 1,000 calls by hand; a mean hides the members who are always refused; searching N people multiplies false matches; explicit consent, another way in, deletion; copied voices | Did the vector learn the voice at all? |
| 6 | What else is in the vector? | 3, 4 | microphone and length; training in which every speaker has one microphone teaches the microphone | Now several people in one recording |
| 7 | Cut, then group | 2, 6 | speech or not; **speaker turn**; short pieces: long enough to recognise, short enough to hold one person; similarity table by hand, average linkage, and the cut that decides how many people were there | How good is the list? |
| 8 | Score who spoke when | 7 | names do not matter, time does; missed, false, confused; DER by hand; collar and overlap rules change it; the speaker who said little and JER | How does a whole system do? |
| 9 | One recording at a time | 7, 8 | two methods, count known or not, detector or true speech; results by recording before the mean | One error is left in every row: two people at once |
| 10 | Two people at once | 8 | one label per moment must miss one; a detector can add the second voice; end-to-end models with one yes/no per speaker, best order by hand, windows stitched by vectors; paper results in both directions | What can be used, and may I? |
| 11 | Use it on people | all | "speaker 1" is still a voice record; minutes, call centres, courts; law with dates; current systems with their scoring rules; when not to build it | practice |

Consent and harm are in sections 1, 5, 6 and 11, not only at the end.

## 5. Hand cases (all recomputed by script on 24 December 2026)

**Pooling (2).** Three frames of two bands: [1, 4], [3, 4], [5, 1]. Mean [3, 3], spread [1.63, 1.41]. Vector [3, 3, 1.63, 1.41]. Shuffle the frames and nothing changes. Cosine of [0.6, 0.8] and [0.8, 0.6] is 0.96.

**Weights (3).** Two measurements of three voices, two clips each; one differs between voices and hardly within, the other the reverse. Ratio of the two spreads decides the weight. Numbers to be set and checked at build.

**Margin (3, deeper).** Angle to the right speaker 40°, to one other 70°, scale 10. Plain: probability 0.986, loss 0.014. With 0.2 radians (11.5°) added to the right angle: 0.943, loss 0.058. The network must bring the clip closer than the names alone require.

**Fifteen trials (4).** Same person: 0.86 0.78 0.71 0.64 0.40. Different people: 0.66 0.58 0.44 0.37 0.33 0.28 0.22 0.15 0.09 0.02.

| Threshold | False reject | False accept |
|---|---|---|
| 0.42 | 1 of 5 | 3 of 10 |
| 0.50 | 1 of 5 | 2 of 10 |
| 0.60 | 1 of 5 | 1 of 10 |
| 0.70 | 2 of 5 | 0 of 10 |

Equal error rate 20%, at 0.50. "0 of 10" is not "never".

**1,000 calls, 10 of them impostors (5).** At 0.50: 198 members refused, 2 impostors let in. At 0.70: 396 refused, none expected from this small sample. Equal percentages, very unequal numbers of people.

**Searching a list (5).** False match 0.1% per comparison: 1 person 0.1%, 100 people 9.5%, 1,000 people 63%, if comparisons are independent (said on the page; they are not quite).

**Grouping (7).** Five pieces, cosine table: 1–2 0.80, 1–3 0.30, 1–4 0.20, 1–5 0.60, 2–3 0.20, 2–4 0.10, 2–5 0.70, 3–4 0.75, 3–5 0.35, 4–5 0.25. Average linkage on 1 − cosine joins 1+2 at 0.20, 3+4 at 0.25, 5 to {1, 2} at 0.35, all at 0.77. Cut at 0.5: two people. At 0.3: three. At 0.8: one.

**DER (8).** Truth: A 0–4, B 3.5–7, A 8–10 s: 9.5 s of speaker time. Output: 1 at 0–3.5, 2 at 3.5–6, 1 at 6–7, 1 at 8–10.5. Best names 1 = A, 2 = B.

| Rule | Missed | False | Confused | Speaker time | DER |
|---|---|---|---|---|---|
| everything counts | 0.5 | 0.5 | 1.0 | 9.5 | **21.1%** |
| overlap left out | 0 | 0.5 | 1.0 | 8.5 | 17.6% |
| collar 0.25 s each side | 0 | 0.25 | 0.75 | 7.0 | **14.3%** |

The same output, three numbers. Here the collar swallows the whole half-second overlap. JER of the first rule: A 26.7%, B 28.6%, mean 27.6%.
**The quiet member:** A 50 s, B 45 s, C 5 s, C merged into B: DER 5%, JER 36.7%. An empty output scores DER 100%, one voice for everything 50%, and DER can exceed 100%.

**Best order (10).** Two speakers, four steps, truth [1,1,0,0] and [0,1,1,0]; outputs [.1,.8,.9,.1] and [.9,.7,.2,.1]. Mean loss as listed 1.163, with the outputs exchanged 0.166. **One class per combination:** three speakers, at most two at once: 1 + 3 + 3 = 7 classes.

## 6. Pilot (pilot seeds 9001, 9002, 9050; never to be published as results)

Scripts and outputs: `scratchpad/diar/voices.py`, `pilot.py`, `conv_pilot.py`. Processor, through heavy.sh, 270 s and 17 s. Two false starts are on record: librosa's mel filters do not import with NumPy 2.4 here (own filter bank written), and one run was cut off by its time limit while it printed nothing.

Decisions that depended on it: does a learned vector have anything to show on generated voices, is a simple method already enough, and does grouping fail in a teachable way?

40 development voices, 10 clips of 3 s, every clip through its own random microphone. Equal error rate over all pairs:

| Method | 3 s | 1.5 s |
|---|---|---|
| level only | 49% | |
| pitch only (from the settings, not measured) | 37% | |
| mean and spread, cosine | 43% | 45% |
| the same with LDA, 40 directions | 11% | 18% |
| network after 300 / 600 / 900 / 1,200 steps | 13 / 6.4 / 5.4 / 5.1% | 20 / 12 / 11 / 11% |

LDA was trained on the same clips, but the network also saw random cuts of them. The final run gives both the same cuts.

12 conversations of 60 s, 2 to 4 voices, one microphone each, 6.5% of speech overlapped, true speech times given:

| | LDA | Network |
|---|---|---|
| best cut of the grid, count unknown | 22.0% at 0.7 | 25.6% at 0.4, **the edge of the grid** |
| number of speakers given | 17.8% | 12.4% |
| the same, with an energy speech detector | 30.8% | 23.9% |

- The network's grid began too high, so its first row is not its best. No ranking may be drawn from it.
- With the count given, 6.1 points are missed overlap in every row, and two of twelve recordings (39% and 30%) make up much of the network's rest.
- The cut that suits one kind of vector is useless for the other (0.7 against 0.4 or less).

## 7. What the generator builds in

Voices: one throat scale for all formants, small personal shifts per formant and vowel, bandwidth, slope, breath, hiss place, usual pitch 90 to 230 Hz. Clips: random vowels and hisses, own pitch shift (spread 3 semitones), random microphone (tilt and one broad resonance), noise 10 to 30 dB below, random level. So **by construction**: speakers differ by exactly these settings, pitch overlaps between speakers, level says nothing. **Found**: how well a method recovers this from the sound, and which speakers it confuses.

Giveaway checks, printed as rows before any other score: level only, measured pitch only, length only, noise floor only, microphone only. In conversations also: "one voice for everything", "a new voice after every pause", and "change between two voices at every pause". The pilot never let the same voice speak twice in a row, which would reward the last rule, so the final generator lets it continue with chance 0.25.

## 8. Final experiments (fixed now; a dated `experiment-plan.md` is written before the first final sound)

Processor only, `torch.set_num_threads(4)`, one heavy.sh call per training. No final seed has been generated.

**Data.** Training voices 160 × 12 clips of 3 s (seed 7101); development 40 × 10 clips of 6 s (7201); test 60 × 10 clips of 6 s (7301). No voice in two sets. Conversations of 60 s: development 24 (7401), test 36 (7501), equal numbers with 2, 3 and 4 voices, new voices, overlap about 12% of speech.

**Vectors.** 40 mel bands, 25 ms window, 10 ms hop, each clip's overall mean removed after cutting.
- *Plain:* mean and spread of the bands.
- *LDA:* on the same, both 1.5 s halves of every training clip; number of directions from 10, 20, 40, 80 and shrinkage from 0.01, 0.05, 0.2 chosen on development.
- *Network:* pilot's design (four small convolution layers over time, mean and spread, 64 numbers, 160 names), random 1.5 s cuts, AdamW, one-cycle rate up to 0.004, batch 64, **1,200 steps**, training seeds 0, 1, 2. Nothing about it is tuned further.

**Runs.**
1. *Verification.* Enrol with the mean of clips 0 to 2, test with clips 3 to 9: 420 same-person and 24,780 different-person trials. Two thresholds from development: equal error, and at most 1% false accepts. On test: both error rates at the **fixed** thresholds, then the equal error rate, labelled as read from the test scores. False rejects and false accepts for each voice.
2. *Microphone.* A second training set with the same voices, one microphone per voice: 3 more trainings and one more LDA. Three trial sets: microphones random; hard (same person on another microphone, other people on the same one); careless (same person on the same microphone, other people on others).
3. *Length.* Test clips cut to 0.5, 1.5, 3 and 6 s. No training.
4. *Diarization.* Pieces of 1.5 s every 0.75 s, average linkage. Cut from 0.05 to 1.20 in steps of 0.05, chosen on development by DER, separately for each vector. Arms: count unknown, count given, verification threshold reused; true speech times, own energy detector (its two settings chosen on development for missed plus false time, the same for both vectors). DER without collar, overlap counted; also with 0.25 s. JER.
5. *Overlap.* The second-nearest voice added where the truth says two people speak. Uses the answer, so it is a limit and not a method.

**Six trainings** in total, about 4 minutes each, plus under 5 minutes for the rest: under 30 minutes.

**Comparisons named now**, paired: (a) network minus LDA, equal error rate, random microphones; (b) one microphone per voice minus varied, hard trials; (c) network minus LDA, DER with unknown count. Intervals resample voices for (a) and (b), recordings for (c), 1,000 times; the three seeds are printed, not hidden in a mean. If an interval includes zero: "no difference found".

**Look before explaining:** false rejects by voice, false accepts by pair, DER by recording and by number of voices, all saved per trial and per recording.

**What could come out against expectation, and what the page then says.**
- LDA equals or beats the network on (c): "The better vector for single clips was not the better one here", with the recordings that decide it. Large published models are trained on thousands of speakers; ours on 160.
- One microphone per voice does no harm: "In our sounds the voice settings were strong enough. That does not clear real data", beside the papers' use of added noise and echo.
- The verification threshold works for conversations: say so, and that sharing one microphone could have moved it.
- One recording causes most of the DER: that is reported first, the mean second.

## 9. Drawings (eleven)

1. Three questions: one voice against one card, against a shelf of cards, and a time strip with colours but no names.
2. Same vowel from two voices, and two vowels from one voice: formant peaks move together or apart.
3. The table squeezed over time into mean and spread, then the angle between two vectors.
4. Two measurements with within and between spreads as lengths.
5. The network: frames, pooling, vector, names; the names cut off for new people.
6. Fifteen scores on one line with the threshold.
7. 1,000 calls as squares: 990 and 10, with those refused and let in marked.
8. False rejects by voice as sorted counted dots (final data).
9. Similarity table reordered into blocks, beside the tree and its cut.
10. Truth and output strips over ten seconds with missed, false and confused time hatched differently; the collar as blanked columns.
11. DER by recording as stacked bars, sorted; then two activity rows with overlap for section 10.

Colours: amber, blue and violet for voices, always with a label or pattern; no green.

## 10. Labs (three, no prediction step)

| Lab | Question | Model | Controls | Opens on |
|---|---|---|---|---|
| Move the threshold (4, 5) | Who is refused and who is let in? | saved final scores of 12 test voices | threshold; share of impostors | development threshold; row per voice, 1,000-call count |
| Cut the tree (7) | How many people were there? | saved vectors of three test recordings, average linkage in the page | recording; cut | the development cut |
| Change the rules (8) | How much of the score is the rule? | DER computed in the page for the ten-second case | end of turn 2; collar 0, 0.25; count overlap or not | 21.1% |

JavaScript rules are compared with the Python programs on every lab state and a few hundred random cases. Players: two short pairs of clips and one conversation. One plain line at **every** button when sound is refused (context missing, throwing, or staying suspended); starting one sound stops the others.

## 11. Programmes

| File | Shows | Time |
|---|---|---|
| `voices.py` | generator with provenance | imported |
| `trials_by_hand.py` | tables of 4 and 5 | < 1 s |
| `speaker_vectors.py` | plain and LDA vectors, scratch and scikit-learn compared | 1 min |
| `train_network.py` | the training; `--short` for a check | 4 min |
| `verify.py` | thresholds, errors by voice, from saved scores | s |
| `group_pieces.py` | average linkage from scratch against SciPy | < 1 s |
| `der.py` | DER and JER with collar and overlap rules, refuses bad input | < 1 s |
| `diarize.py` | conversations, by recording | 1 min |

Library route, **labelled as not run here**: `pyannote.audio` and `pyannote.metrics` are not installed. Shown from their documentation, with the warning that pyannote's `collar=0.5` means 0.25 s on each side. `der.py` is therefore not checked against a published scorer, and the page says so; it is checked against a second own implementation by exact interval arithmetic on random cases.

## 12. Practice (answers stay out of the page)

1. Warm-up: four products; name verification, identification or diarization, and who must consent.
2. Core: same .91 .83 .77 .52, different .71 .55 .49 .40 .31 .27 .18 .05. Equal error rate 25% (0.53); at 0.75 false reject 1 of 4, false accept 0 of 8. With 3,000 calls of which 60 are impostors: 735 refused at both, 15 or 0 let in. Why the higher threshold is simply better here, and why eight scores cannot prove it.
3. Core: table 1–2 .72, 1–3 .30, 1–4 .41, 2–3 .22, 2–4 .50, 3–4 .38: joins at 0.28, 0.545, 0.70; the cuts that give two people.
4. Core: truth A 0–6, B 5–9, C 10–14; output 1 at 0–5, 2 at 5–10, 1 at 10–14. Missed 1, false 1, confused 4, of 14: 42.9%. JER 56.7%.
5. Diagnosis: a vendor reports 0.5% error, but each test person used an own headset. What was measured, and a test that would tell.
6. Diagnosis: two published CALLHOME numbers, 26.7% and 10.1%. List the differences before ranking.
7. Core: 40 members searched at 0.5% false match each: 18% (independent). Why "verify" beats "search" on the phone line.
8. Main task: write the plan for the minutes recorder: consent of everybody in the room, no names by default, deletion, score, test by speaker, what happens to the member who is always confused. Several good answers; criteria given.

## 13. Misconceptions to meet

"The vector stores the words" / "1% equal error means 1% of my callers" / "A higher score is a probability" / "Diarization knows names" / "No names, so no personal data" / "Two DERs can always be compared" / "The number of clusters is found by the data" / "A voice cannot be copied".

## 14. Terms and symbols for the shared file

- **speaker turn** (short: turn): an unbroken stretch [start, end) in seconds in which one person speaks. Turns of different people may overlap. (Dialogue Systems' turn is one contribution to a dialogue; same person, no clock.)
- **piece**: a fixed cut, 1.5 s here, that gets one vector. Not "scoring segment" (Audio Classification).
- **voice label** ("voice 1"): a group's name inside one recording; not a person's name.
- **speaker vector** (papers: speaker embedding, x-vector, d-vector). enrolment; trial; score = cosine; tau_v threshold.
- **false accept, false reject** (Evaluation Metrics: false positive and false negative rate; NIST: false alarm, miss). **equal error rate, EER.**
- **DER** = (missed + false + confused) / speaker time, always with collar and overlap rule. **JER.** "collar" is used here, because every table in the field prints it; the 0.2 s "tolerance" of sound events is another rule.
- Never S, D, W, N alone; `cut` = height in 1 − cosine at which the tree is cut.

## 15. Claim ledger (all opened 24 December 2026; PDF text read as extracted, tables cross-checked against the running text where possible)

| Claim | Source and extent read |
|---|---|
| DER, collar 0.25 s in the 2006 evaluation, JER, uniform pieces trade length against purity, spectral clustering steps, stopping cut tuned on development data, 12 to 15% overlap in meetings | Park et al. 2021, arXiv 2101.09624: sections 1.4, 2.3, 2.5 and conclusion searched and read, not the whole paper |
| DIHARD III: no collar, overlap scored; exact DER and JER; JER never above 100%, DER can exceed 500% | Third DIHARD evaluation plan v1.2, section 4 |
| x-vector: frames, statistics pooling, two later layers, names thrown away, about 3 s chunks; EER 9.40 to 6.00 (SITW) and 8.00 to 5.86 (SRE16) with noise and echo added to both parts | Snyder et al. 2018, sections 1 to 4.3 and table 2. Text extraction lists the table by column: recheck in the PDF before print |
| ECAPA-TDNN: 192 numbers, 5,994 training speakers, 2 s crops, margin 0.2, scale 30, cosine with score normalisation; EER 0.87 / 1.12 / 2.12 on VoxCeleb1 / E / H | Desplanques et al. 2020, arXiv 2005.07143, setup and table 1 |
| Cost with miss, false accept and prior; SRE24 audio priors 0.01 and 0.005, both costs 1; divided by the best cost without listening | NIST SRE24 plan, section 3.1 |
| EEND: yes/no per speaker, best order loss, 41.74% with a fixed order against 25.14%; simulated 27.3% overlap: 12.28 against 28.77 (x-vector); real phone calls 23.07 against 11.53. Collar 0.25 s, overlap scored | Fujita et al. 2019, arXiv 1909.05952, tables 1 to 4 |
| One class per combination of speakers; no detection threshold | Plaquet & Bredin 2023, arXiv 2310.13025, abstract |
| VBx | Landini et al., arXiv 2012.14952, abstract. Name only |
| community-1: CC BY 4.0, DER table without collar, CALLHOME part 2 26.7; "exclusive" output for transcripts | pyannote model card |
| Streaming Sortformer v2.1: at most 4 speakers, 0.08 s steps, CALLHOME part 2 10.10 to 11.19 **with** 0.25 s collar | NVIDIA model card |
| Four sets, 196.6 h, collar 0.25 s: best commercial 11.2, DiariZen 13.3; missed speech the largest error for most | arXiv 2509.26177 v1, page reader |
| VoxCeleb1-H at one common threshold: false accepts 13 times and false rejects 1.3 times the average for the subgroup labelled Indian female; **only 11 speakers**; labels from Wikipedia citizenship; two open baseline models, no product | Hutiri & Ding 2022, arXiv 2201.09486, sections 2 to 6 searched, table 4 |
| Verification compares one to one, identification searches a database | EU AI Act Art. 3(35), 3(36), Commission service desk |
| Remote identification systems are listed as high-risk; systems whose sole purpose is verification are excluded from that point | Annex III 1(a), same site. The reader stopped inside the sentence: reread |
| Biometric data for uniquely identifying a person: prohibited unless an exception such as explicit consent applies | GDPR Art. 9(1), 9(2)(a), gdpr-info.eu |
| A journalist passed a bank's voice check with a generated copy of his own voice, February 2023; other tools failed, several tries | Cox, Vice, 23 February 2023 |
| Meeting assistant sued in Illinois over voice records of a person who had not signed up; allegations only | Fisher Phillips, 23 January 2026 (a law firm's summary) |
| Best spoof-aware entries still err; the plain verifier passes 5% equal error without attacks and "much higher" with them | ASVspoof 5, arXiv 2408.08739; 2601.03944, first 100,000 of 105,932 characters |
| VoxCeleb was collected from YouTube interviews; the group's privacy notice says people cannot be notified one by one | VoxCeleb page and the VGG notice (the notice does not name VoxCeleb) |
| Definitions, cost, front end, older models (GMM, i-vector, PLDA) | Aalto book, both chapters: the second canonical treatment, through a page reader |

**Canonical ideas left out, with reason:** GMM-UBM, i-vector and PLDA by name in one deeper paragraph (history; PLDA's question "how likely if same, how likely if different" is worth a sentence); text-dependent checks in section 5 (a fixed phrase helps length, not copying); score normalisation one deeper sentence; spectral clustering a deeper paragraph, no code; change-point detection one sentence.

**Not opened or refused.** The Illinois statute itself (site timed out, second site refused): its wording is not quoted. UK ICO guidance (refused) and the ICO's own notice to HMRC (not found, only secondary reports that disagree on numbers): HMRC is dropped. RT-09 plan and md-eval source: not opened. Sortformer paper: abstract only. Nothing else is cited.

## 16. Opening and ending

**Opening:** a ten-second strip of a meeting. Two people, half a second together. The minutes need names, the recording has none. Audio Sampling gave us a table of numbers. Which of them say "Ada"?
**Ending links:** Source Separation (no anchor), Speech Recognition & Text-to-Speech (planned), Voice Cloning (planned), Speech Emotion (no anchor), Calibration & Conformal Prediction.
**Links other lessons should gain:** Audio Sampling section 11, Spatial Audio section 11, Loss Functions (angle margin).

## 17. Questions for the reviewer

1. Eleven sections: may 9 fold into 8, or does "one recording at a time" deserve its own?
2. LDA has no lesson. Is the two-measurement hand case enough, or should the simple method be "divide by the spread within speakers", with LDA as the program?
3. Is the "one microphone per voice" experiment worth three of six trainings? The author thinks so: it is the field's most common false success.
4. Is it acceptable that no end-to-end model is trained, with the order case by hand and the paper's two opposite results?
5. "Collar" or "tolerance", and "turn" beside Dialogue Systems' turn?
6. Hutiri's subgroup has 11 speakers. Print 13 times with that limit, or only the direction?
7. Should the lawsuit be named at all while it is only an allegation?

## 18. How the design review was resolved (24 December 2026)

Where this section differs from sections 1 to 17, this section wins.

| Required change | Resolution |
|---|---|
| 1. Methods do not change places | Claim dropped. Cut grid 0.05 to 1.20 in steps of 0.025, chosen on development. The page prints what the final run gives |
| 2. Same preparation | Plain, LDA and network all subtract the mean training vector (both 1.5 s halves of the training clips). The page states 12 settings for LDA, one for the network |
| 3. Numbers for "divide by the spread within voices" | Used unchanged in section 3, recomputed by `by_hand.py`; LDA is the program |
| 4. What generated voices give away | Hiss place and fourth resonance no longer belong to a voice: both are new for every short sound. In addition a table with settings switched off (section 6), and giveaway rows in `verify.py`. The outputs begin with the sentence about generated voices, and so do the captions |
| 5. Smaller microphone experiment | Five LDA fits for each kind of training, one network of each kind, no interval on it. Four network trainings in all |
| 6. Each band's mean removed | Rows for plain and LDA, with the price in words |
| 7. Resample voices, recordings | `verify.py`: weights w_i for own trials, w_i w_j for others; `diarize.py`: recordings within each number of voices, total error over total time |
| 8. Hutiri and Ding | Table 5, rows for UK female (88), India female (11), US male (431) with ratios as printed; the caption names no model and the reference list says so |
| 9. Phone line | A proposal that Ada makes; worked through in 4 and 5, advised against in 10 |
| 10. Shorter route | 1 to 5, first part of 6, 7, 8, first part of 9, 10 |
| 11. Scorer | All cases of the review pass in `der.py` before any score was printed; the names are matched once per recording, on the time left after the tolerance is cut out. Also 1,000 random cases against a program that tries every matching: no difference |
| 12. pyannote collar | Source found: `utils.py` of pyannote.metrics builds `Segment(t - .5 * collar, t + .5 * collar)` at each reference edge |
| 13. Law and cases | Illinois, ICO and the lawsuit are gone. GDPR Art. 4(14) and 9, AI Act Art. 3(35), 3(36) and Annex III read by the author on 24 December 2026 through a page reader. The bank case has the date of birth, the failed tries, the bank's reply. The model card's login and contact rule is in the table |

**Sources read again or dropped.** x-vector table 2: only the text extract could be read, so the page prints no number from it, only that added noise and echo lowered errors (section 4.3 of the paper). 2509.26177 and 2601.03944: dropped. ASVspoof 5 (2408.08739): abstract read, one sentence. Sortformer: model card only. VBx: named because the community-1 card names it. VoxCeleb notice: dropped with the claim. CALLHOME numbers of the two model cards are not printed; their rules are.

**Decided while building.** The trainings run on the processor, not the graphics card: four of about 4 minutes each, and a reader can repeat them. Drawings: ten (squares for 1,000 calls and dots for false rejects are covered by the lab). Practices 5 and 6 merged. Words: tolerance, stretch, piece, card (the stored enrolment vector).
