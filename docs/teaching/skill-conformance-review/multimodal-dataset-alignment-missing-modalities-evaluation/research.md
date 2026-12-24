# Multimodal Dataset Alignment, Missing Modalities & Evaluation: research record

Topic id `multimodal-dataset-alignment-missing-modalities-evaluation`, short name `mma`, port 7349, build dir
`dist-mmalign`. New lesson, stage 1 (design). Author record, not an independent review. Sources read 24 December 2026.

## Blueprint

The catalogue has one (cross-domain-expansion.js). It is the minimum scope and all of it is covered.

- **Title.** Kept. **Level.** Intermediate. **Depth.** Core.
- **Prerequisites** (exact titles): "ML Problem Formulation, Baselines & Data Leakage" (published); "Vision-Language Models
  (CLIP, SigLIP, BLIP-2)" (**not in the manifest: planned**). The lesson must therefore stand without the second one. It uses
  no architecture: every model is one threshold, one table or one logistic regression.
  Helpful and published: "Hypothesis Testing & Confidence Intervals", "Linear & Logistic Regression" (exact catalogue
  titles to be copied at build).
- **Outcomes.** The learner can: (1) define one example and audit a random sample of pairs, with an interval; (2) find a shift
  and a drift between two clocks; (3) split so that no source stands on both sides; (4) say what one-input baselines, covering,
  shuffling and an averaging test each show; (5) decide what a system does when an input is missing or two disagree;
  (6) fill in a one-page evaluation plan.
- **Departures.** The blueprint's single lab (shuffle captions, offset times, mask a stream) becomes three small labs, because each
  answers a different question. Its practice task, auditing a small paired image-text set, becomes practice 1 and the plan.
  CS231n is listed as further study only (its schedule page was read, no lecture).
- **Topic note.** None exists for this id. Nothing to dispose of.

## Scope and overlap

| Idea | Owner, and what is already there | Here |
| --- | --- | --- |
| Unit, baselines, leakage in general, "what was known when" | ML Problem Formulation (published), sections 2 to 6 | Recall and link. New: a source that leaks **through the other input** |
| Split by source | Image Classification (published), section 2 | Its rule is used unchanged. New: one recording gives pictures, sound and notes, and all three go together |
| Partial-input baseline | Question Answering (published), section 9: text only, Kaushik and Lipton | Term reused. New: one baseline per input, and the picture-question case |
| Blank and shuffled image controls | Multimodal Pre-Training (published), section 13: two paragraphs, saved digit counts | Linked. New: why a shuffle drop is not a measure of need |
| Sliding one signal along another | Spatial Audio (published), section 9: delay between two microphones, whole samples | One sentence and a link. New: **two different kinds of signal**, two clocks, a drift, a steady beat |
| Frame centres, label times, a hop that is slightly wrong | Audio Sampling (accepted), sections 9 and 10 | Link. We line up two recorders, not labels and frames |
| Agreement between people | Data Annotation (published) | One sentence: two people check the same pairs |
| Wilson interval | Hypothesis Testing (published), section 7 | Formula used once by hand; derivation linked |
| Filling in missing table values | Feature Scaling, Encoding & Imputation (published), section 4 | Link; here a whole input is gone |
| Calibration, answering only when sure | Calibration & Conformal Prediction (published) | Link; one threshold used |
| CLIP, joint sound and picture generation, chat models | CLIP, Video Generation, Multimodal LLMs (planned) | Named only. No anchors to lessons still being built |

No sentence states a position in a module.

## Canonical treatments and coverage

Read: Baltrusaitis, Ahuja and Morency 2017 (1705.09406; first 100,000 characters), Liang, Zadeh and Morency (2209.03430; the same), Gebru et al.
(1803.09010; the parts on instances, links between them, missing data, errors, splits).

| Idea they treat | Decision |
| --- | --- |
| Explicit and implicit alignment | One sentence: we do explicit alignment, of records and clocks |
| Redundant, unique and joint information | Core. In plain words: both say it, one says it, only the two together say it |
| Dynamic time warping | One deeper sentence with its purpose. Two clocks need a straight line, not free warping |
| Representation, fusion, generation, transfer | Other lessons |
| Each input has its own noise | Core, section 7 |
| Biases from collection | Core, section 5 |

**Disagreement between sources.** "Alignment" means matching parts of examples (surveys), similar vectors (CLIP-style papers) and
behaviour as intended (language models). The lesson says once which one it means.

## Running example

A kitchen with one camera and one microphone, and a short typed note per clip. All data is generated. No person, voice or photograph is used.

- Hidden truth per clip: tap handle T (0 closed, 1 open); water runs W (0, 1). A **fault** is T different from W: open but dry (blocked) or closed but wet (leak).
- Camera reading v = T + noise. Sound reading a = W + noise. Standard deviation 0.35 each unless a condition says otherwise.
- Three questions about the same clip, which is the heart of the lesson:

| Question | Where the answer is |
| --- | --- |
| Is water running? | both inputs say it (faults are rare) |
| Is the handle up? | the picture says it; the sound is a good hint |
| Does something need fixing? | **neither alone; only the two together** |

What the generator builds in, to be printed on the page: noise independent between inputs, two states only, one number per input,
faults at a rate we chose. So the results show what a test can tell, never how large an effect is in real kitchens.

## Concept ladder (eight teaching sections, then practice: nine numbered)

| Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- |
| 1. One score, three ways to earn it | A classifier's accuracy | The kitchen; one example = same place, same stretch of time, all inputs, question, answer; the three questions; the 2 x 2 of T and W | Before asking what the model uses: do the inputs belong together? |
| 2. Is every pair a pair? | One example | Right, near and wrong pair; one note copied to many clips; equal file names prove nothing; audit 50 by hand, 6 wrong; interval; a sample of suspicious pairs finds errors but does not estimate the share; draw recordings, not neighbouring clips | The right files can still be out of step |
| 3. Are the times right? | Section 2 | Events in both signals; slide, multiply, add; constant shift; drift; a line through the shifts; what 2 readings a second can resolve; steady beats | Pairs and times are right. Which clips may be in the test? |
| 4. Keep each recording on one side | Source rule | Room as a giveaway; leak through the other input; copied notes; near-copies | Now a score can be read. What produces it? |
| 5. Cover one input | Sections 1, 4 | Commonest answer, text only, picture only, sound only, both; questions guessable without looking; the VQA case; balanced pairs and what they do not cure | Baselines are other models. Does *this* model use the sound? |
| 6. Shuffle one input | Section 5 | What a drop shows; same answers, different drops; unlikely pairs; shuffle inside a group. **Deeper:** the averaging test (EMAP) | In use, inputs break without our help |
| 7. Missing, late, broken, or in conflict | Sections 1, 3, 6 | Silence is not "no sound arrived"; a flag; a fallback model; what to say; add the evidence; trust that depends on conditions; when to ask a person; the conflict may be the news | How do I report all this? |
| 8. One page that can be checked | All | Groups and conditions with counts; the plan form; dated benchmarks and their faults | Practice |
| 9. Practice | | | |

First pass: 1, 2, 3 without the drift fit, 4, 5, 6 without the averaging test, 7, 8.

### Hand traces

- **Audit.** 6 wrong of 50, z = 1.96: 1 + z²/n = 1.0768; centre 0.147; half width 0.091; **5.6% to 23.8%**. No wrong pair in 50 still allows 7.1%.
- **Sliding.** Camera 0100110000, sound 0001001100. Sums at lags -4 to 4: 0, 0, 1, 1, 0, 1, **3**, 1, 0. Peak at lag 2: the sound is two steps late.
  Same sign as Spatial Audio: r[l] = sum of x_1[n] x_2[n + l], x_1 camera, x_2 sound. SciPy: `correlate(sound, camera)` with `correlation_lags` gives +2 too (run, SciPy 1.16.2).
- **Drift.** A 29.97 fps film (30/1.001) read as 30 fps: 0.1%, which is 3.6 s in an hour.
- **Shuffle.** Four clean clips, picture 0 0 1 1 and sound 0 0 1 1. Three rules give the same four answers: picture only, the average, sound only. Swap the sounds and count.
- **Conflict.** Log-odds of one reading r with noise s: (r - 0.5)/s². Picture 0.8 gives +2.45, sound 0.1 gives -3.27; sum -0.82, so 31% for water: ask.
  In the dark (camera noise 1.0) the picture gives only +0.30; sum -2.97, 5%: answer "no water". Needs equal chances beforehand, independent noise and T = W.
  Allow a 2% fault rate and use a table of the four states: normal and dry 60%, normal and wet 26%, **fault 14%**, seven times its usual share.

## Pilot results (development seeds 100 to 250 only; not page numbers)

Scratch scripts `mma/run/pilot.py, sync.py, miss.py, audit.py`. Each takes seconds, one process, no training beyond logistic regression.
No heavy job and no graphics card was used. The simple rule stands beside every score.

**Which inputs are used** (10 draws, 2,000 training and 1,000 test clips, accuracy):

| Question | Commonest | Sound only | Picture only | Both, added | Both, with a product term |
| --- | --- | --- | --- | --- | --- |
| Water running? (2% faults) | .509 | .921 | .908 | .972 | .972 |
| Handle up? (2% faults) | .504 | .908 | .923 | .974 | .973 |
| Needs fixing? (half are faults) | .505 | .500 | .505 | .497 | .853 |
| Needs fixing? (5% faults) | **.951** | .951 | .951 | .951 | .964 |

In the last row the best model finds 41% of the faults, and "always fine" finds none at 95.1%. This is the page's reason for reporting more than accuracy.

**Shuffle and averaging, on the same models:**

| Model, question | Real pairs | Picture shuffled | Sound shuffled | Averaging test |
| --- | --- | --- | --- | --- |
| Added, water | .972 | .804 | .661 | .972 |
| Product, fixing (half faults) | .853 | .490 | .508 | .521 |

The water model falls by 17 and 31 points, though one input alone reaches .91 to .92 and the averaging test finds no joint use. So a drop proves the model
**reads** an input. It does not prove that the task or the model needs the two **together**.
With T = W and little noise, "picture only", "half and half" and "sound only" all score 1.00 on real pairs and 1.00, .74 and .48 with the sound shuffled.
Of the shuffled pairs, 52% disagree; none of the real ones do.

**Splits** (5 draws, 40 recordings of 30 windows, nearest neighbour). By window .73 to .79; by recording .54 to .62. Room numbers alone: .69 to .77 by window, .43 to .63 by recording.
A plain threshold on the useful reading gets .66 to .73 under both splits, so the honest split shows the fancy model to be **worse** than the simple rule.

**Guessable questions** (10 draws, four questions with lopsided answers):

| Test clips | Commonest | Question only | Picture only | Both |
| --- | --- | --- | --- | --- |
| As collected | .674 | .764 | .820 | .852 |
| Answers balanced for each question | .510 | .504 | .781 | .728 |

The model with both is the best on the first test and loses to the picture alone on the second: it learned the habit of the questions.

**Clocks.** Shift of 0.40 s found within 0.03 s. Wrong frame rate: 0.03 s in the first minute, 3.27 s in minute 55; fitted gain 3.6 s an hour. A 50 parts-per-million clock: 0.15 to 0.18 s an hour.
At 2 readings a second a true 0.30 s shift is found as 0.5 (18 of 20) or 0.0 (2 of 20); at 30 a second, 0.30 in 20 of 20.
**A late sound looks like a fault:** with no fault at all, a sound 1 s late makes 163 of 3,600 one-second windows disagree; 4 s, 582.

**Missing sound** (water question). Full .972. Silence filled in as zero: **.627**, and only 26% of running taps are found, because zero means "quiet". Average filled in: .910. A model for the picture alone: .912.
One model trained with half the sounds blanked and a flag: .912 without sound, .971 with it. Another clip's sound: .667.

**Conditions** (noise 1.0 in the dark or beside a fan):

| Condition | Picture | Sound | Fixed trust | Trust set by condition | When they disagree: fixed, by condition |
| --- | --- | --- | --- | --- | --- |
| Day, quiet | .925 | .927 | .977 | .977 | .867, .867 |
| Dark, quiet | .691 | .927 | .827 | .934 | .554, .872 |
| Day, fan | .925 | .690 | .826 | .937 | .554, .883 |
| Dark, fan | .691 | .690 | .764 | .764 | .675, .675 |

Fixed trust in the dark is worse than listening alone. Answering only at 90% sure or more: 94% of day-quiet clips are answered, 21% of dark-fan clips. The noise levels are given to the rule here; a real system must estimate them, and the page says so.

**Audit.** 97% of 2,000 repeated audits of 50 contained the truth. If the 50 pairs come from only 5 recordings that are wrong as a whole, 37% did. The 50 most suspicious pairs held 34 wrong ones, where the true share was 11%.

**Giveaways looked for.** T and W are drawn so that neither input alone predicts a fault (both .50, checked). The commonest answer, the threshold rule and the room-only score are printed. Clip order carries nothing.

## Runs for the build (all on the processor, under a minute and 1 GB each)

**Frozen before scoring.** Models, settings and noise levels stay as in the pilot. Final seeds **7000 to 7019** (20 draws) have not been used by any pilot. They are written to `plan.json` before the final run, opened once, and every answer is saved.
Results are reported as paired differences by draw, with counts ("ahead in 18 of 20"). Every number above is replaced. The page says that the settings were chosen on seeds 100 to 250.

| Programme | Shows | Library route |
| --- | --- | --- |
| `audit_pairs.py` | Draw, interval, suspicious against random, recordings against clips | `scipy` binomial test, Wilson interval |
| `align_clocks.py` | Trace, shift, drift line, sampling rates, steady beat | `scipy.signal.correlate`, `correlation_lags` |
| `split_by_recording.py` | Two splits, room only, threshold rule | `GroupShuffleSplit` |
| `cover_and_shuffle.py` | Baselines, questions, balanced pairs, shuffle, averaging | `permutation_importance` |
| `missing_and_conflict.py` | Four ways to handle no sound; trust by condition; asking | `LogisticRegression` |

Worth adding, short: (a) shuffling **inside** a group (same question, same condition) beside the plain shuffle; (b) the balanced-question test repeated with the model trained on balanced questions;
(c) a drift corrected and the false faults counted again; (d) input checks: empty sound, all zeros, missing file, wrong length, not-a-number, each refused or flagged.

**Real data.** Nothing on this machine holds paired sound and picture under a licence that allows publication, and downloads are not allowed. Published audits supply the real evidence. This is stated on the page.

## Drawings

1. Kitchen clip: one strip of time with frames, a sound trace and a note, and one box round "one example". (Anatomy)
2. The 2 x 2 of handle and water: normal on one diagonal, faults on the other; reading along a row or a column cannot tell them apart.
3. Right, near, wrong, and one note tied to four clips, as lines between two rows of real objects.
4. Audit: 50 squares, 6 marked, with the interval on a scale below.
5. Two event rows, the sound slid by 2, products under them, sums as bars.
6. Shift against time: flat line (shift) and rising line (drift). Same axes.
7. Recordings as blocks: cut through blocks, then between them; a thread shows sound on one side and picture on the other.
8. Bars: each input covered, for the three questions, with the commonest answer as a line.
9. The question-answer table before and after balancing.
10. Real pairs and shuffled pairs in the plane of the two readings: the shuffle fills two empty corners.
11. Silence, no signal, and a frozen picture, as three traces that a zero would make equal.
12. Two bars of evidence that add up; the same clip in the dark.
13. Condition grid with counts in each cell.

Labels at least 12 px at 390/32; panels stack; prose never says left or right for stacked panels. Colour: one hue for picture, one for sound, one for text; correct and wrong are shown by shape and word.

## Labs

| Lab | Question | Model | Controls | Null case |
| --- | --- | --- | --- | --- |
| Slide (section 3) | At which shift do the two recordings fit? | 24 steps, sum shown for every shift | Shift; one-off noises or a steady beat | Steady beat: several shifts fit equally well |
| Cover or shuffle (section 6) | Which test changes the answers, and is the made pair possible? | 12 fixed clips, three fixed rules | Question; rule; sound as recorded, covered or shuffled | "Picture only" never changes |
| Whom to trust (section 7) | What does the system say, and when does it ask? | The log-odds sum above | Picture reading; sound reading; dark or light, fan on or off | Both readings 0.5: no evidence, asks |

Labs compute live, no guessing step, and are checked against Python on every state. Lab clips differ from practice numbers.

## Published cases and dated benchmarks (claim ledger)

**How they were read.** Passages checked by me in the PDF text: 1612.00837, 1906.03327, 2010.06572, 2403.20330, 1905.03151, 2503.02199, 2204.05454, ITU-R BT.1359-1.
All other rows, and both surveys, were read through a page reader that returns extracts, not the full page: check their numbers against the page itself before printing.

| Claim | Source | Notes |
| --- | --- | --- |
| "tennis" is right for 41% of "What sport is", "2" for 39% of "How many", "yes" 87% for "Do you see a" | 1612.00837, introduction | The 87% is VQA accuracy, not plain share |
| Question-only model: 48.21 trained and tested on the old set; 41.40 tested on the balanced set; 43.01 trained and tested balanced. Best full model (MCB) 60.36, 54.22, 59.14 | Same, table 1 | Alleviated, "not eliminated". Always print the commonest-answer row, 27.38, 24.04, 24.04 |
| No suitable second picture for 22% of questions; in about 9% the new majority answer equals the old | Same | Limits of balancing |
| VQA annotations CC BY 4.0 | visualqa.org/terms.html | The page gives no terms for the pictures |
| 51% of 400 sampled clips show at least one thing or action named in the narration | HowTo100M, 1906.03327 | Our Wilson interval for 204/400: 46 to 56%; 204 is our rounding, so give it as approximate. Clips of one video are not independent. No licence stated in the parts read |
| 30% of narration sentences can be aligned with the picture, 15% are well aligned as they stand | 2204.02968, HTM-Align, 80 videos | The paper gives 49K sentences and also 61 per video, which do not fit (80 x 61 = 4,880). Do not print a sentence count |
| Sound early by 45 ms or late by 125 ms is just noticed; limits of acceptance 90 and 185 ms | ITU-R BT.1359-1 (1998) | Positive = sound early there, the **opposite** of our lag sign. For viewers of broadcasts, not for models |
| Shuffling makes a model answer where it has seen little; authors advise retraining or shuffling differently | Hooker, Mentch and Zhou, 1905.03151 | Tabular models. scikit-learn's guide warns that correlated inputs can hide each other |
| Averaging test: f(t, v) replaced by its mean over v plus its mean over t minus the overall mean; on six of seven tasks the best joint model lost almost nothing | Hessel and Lee, 2010.06572, sections 3 to 5 | The seventh, which does lose, is T-VIS (table 4). VQA2 is not one of the seven: 70.3 to 40.5 is a separate check (table 2, means of 15 subsamples of 500). A drop shows joint use; no drop does not mean the inputs are unused. It also builds unlikely pairs |
| With 30% of the texts, a transformer falls from 55.3 to 31.2 (MM-IMDb), 91.9 to 65.9 (Food-101), 70.2 to 60.2 (Hateful Memes); picture-only models get 35.0, 71.5 and 56.3 | 2204.05454, table 1 | One backbone, ViLT. Metrics differ by column: F1, accuracy, AUROC. Worse than the picture alone on two of three |
| Ten models, four tasks: text that contradicts the picture is often believed. Qwen2-VL-7B keeps 59%, 63% and 52% of its accuracy on VQAv2, DocVQA, MathVista; its share of answers that follow a **contradicting** text is 32.8% under "Focus on Text", 29.2% without an instruction, 27.0% under "Focus on Image" (figure 5, left, line "Corruption"; opened again on 24 December) | 2503.02199 (March 2025) | Those model versions only. The paper's 16.8 to 14.2% is the *average* over matching, contradicting and irrelevant text, and from "Focus on Text" to "Focus on Image"; without an instruction that average is 14.6%. Denominator: questions where picture alone and text alone led to different answers, and the answer follows one of the two |
| Gemini Pro 42.9% on MMMU without pictures, random choice 22.1% | MMStar, 2403.20330 (2024) | Two causes: not needed, or seen in training |
| MMMU-Pro (Sept 2024): questions dropped when at least 3 of 4 text models answered them; up to 10 options; 1,730 questions | 2409.02813 | Apache-2.0. Its card logs wrong answers fixed on 10 July 2026 and further faults on 30 May and 4 October 2026: name the version used |
| Zero-shot text-only tests miss habits that can be learned: CV-Bench 40.1% against 73.4% after learning from other test questions' text | 2511.04655 (Nov 2025) | Supports training the one-input baseline |
| Of 23 picture-question sets, four depend mainly on the two together | 2509.23499v2 | Judged with one model family |
| GPT-4o answers 4,986 of 9,185 Music-AVQA items (54%) from one middle frame, no sound | 2509.17901 (Sept 2025) | One model, one try; includes lucky guesses |
| VGGSound (2020): 10 s clips, CC BY 4.0 for the data, videos remain with owners | VGG page | Only identifiers and times are offered now |
| VGGSounder v5 (30 June 2026) reports misaligned inputs in 48.43% of VGGSound test clips | 2508.08237v5, section 3 | v4 words the same number more widely ("incorrect target labels or misaligned"). Quote v5 and say so. Data licence not found on the pages read. Its table was garbled: print none of it before rereading |

**To do before writing:** reread VGGSounder v5's section 3 and changelog; reread table 1 of 2204.05454 in the PDF layout; open every page again for the access date.

## Section 8: the plan the learner fills in

One example is ...; the source we split by is ...; pairs audited (number, how drawn, wrong, interval); shift and drift (how measured, tolerance); scores: commonest, each input alone, all, each with counts;
shuffle and what it may not claim; missing, late, broken: what the system does and says; conflict: who decides, when a person is asked; groups and conditions, the smallest count reported; date, versions, licences, known faults; what would change our mind.
One copy is filled in for the kitchen, one is left empty.

**People.** A camera and a microphone record whoever is there. The page says: ask first, keep less, store readings instead of recordings where they suffice, and test separately for groups whose speech, skin or home differs. No result here speaks about people.

## Practice (new settings; answers stay in the solutions)

| Task | Setting | Checked answer (for the reviewer) |
| --- | --- | --- |
| 1. Audit by hand, core | Product photos and descriptions, 4 wrong of 40 | 4.0% to 23.1%; also which three pairs count as near |
| 2. Two clocks, core | Dash camera and recorder: 0.2 s at minute 5, 1.1 s at minute 35 | 0.03 s a minute, 0.05 s at the start, 1.85 s at minute 60; one check at the start would miss it |
| 3. Draw the split, core | Lectures: slides, speech and subtitles, two rooms, each lecture given twice | Both givings of a lecture on one side; the room question is a second, separate test |
| 4. Read five scores, core | Both 90, no sound 89, sound only 62, picture shuffled 55, sound shuffled 71 | The model reads the sound; the sound adds about 1 point; no claim of joint use |
| 5. Silence or nothing?, core | A baby monitor's sound stops | Several good policies; criteria given |
| 6. Two witnesses, core | A gate camera and a weight sensor disagree in fog | Log-odds with other numbers, fixed at build so that no lab state shows them |
| 7. Repair a shuffle, code | Shuffle inside groups; a group of one | Rows that cannot move are counted and reported |
| 8. Your own plan, main task | A system of the learner's choice | Criteria and one sample |

## Terms and symbols to add to nlpcv-terms.md

- example (multimodal): same place, same stretch of time, all inputs, question, answer. right / near / wrong pair. "input" is the plain word; "modality" is named once.
- alignment here: records and clocks belong together. Not vector similarity, not model behaviour.
- T handle, W water, v camera reading, a sound reading, s noise: local to this lesson. (T frames, W window and v image row elsewhere: said once.)
- shift, drift; lag l as in Spatial Audio, positive = second signal later.
- one-input baseline (same as QA's partial-input baseline); cover = remove an input and train without it; shuffle = give another example's input to a finished model; averaging test (papers: EMAP).
- reads an input / needs both together: never exchanged.
- fault = T differs from W. ask = no answer, passed to a person.

## Opening bridge and ending links

Opening: "A kitchen watcher has a camera and a microphone. It answers 'is water running?' correctly 97 times in 100. Unplug the microphone. What would you expect to happen?" (final number from the build.)

Ending: Multimodal LLMs (planned), where the same tests meet chat models; Early Fusion (planned); CLIP; Vision-Language Models (planned); Audio Classification & Sound Event Detection for sounds found in time; Calibration & Conformal Prediction for when to stay silent.
Links they should gain later: Multimodal Pre-Training section 13, Question Answering section 9, Video Generation's part on sound and picture.

Further learning, reviewed as stated above: the two surveys, Datasheets for Datasets, the VQA paper. No video was watched.

## For the design reviewer

1. The strongest claim is section 6's: a shuffle drop shows reading, not need. Please check the wording against Hessel and Lee.
2. "Cover" retrains; "shuffle" does not. Is the difference clear enough from the two names?
3. The conflict rule is told its noise levels. An estimate from recent clips would be more honest but adds a step. My choice: keep it given, and say so.
4. Section 7 carries two subjects, missing and conflicting. Splitting it would make ten sections.
5. All results come from one generator with independent noise. Shared noise, such as a power cut that stops both inputs, is mentioned, not measured.

## Design review resolutions (24 December 2026, revision 2)

All 14 required changes are accepted. Where this section and revision 1 disagree, this section holds.

1. **Built in or found.** Every results paragraph says which it is. Built in: scores of one input alone, no fault visible to one input, the question-only score after balancing, the averaging test on an added model, one flagged window per change of state. Found: damage from the filled-in value, picture alone ahead of the joint model after balancing, the gap between the splits, what a shuffle is made of. The page says once that no size transfers to a real kitchen.
2. **Shuffle opened up.** Program and page split the made pairs into those that agree with the handle and those that contradict it, and repeat the shuffle among clips with the same handle state.
3. **Order of tests.** (a) leave out and retrain, (b) changed answers after a shuffle, (c) shuffle inside groups, both drops, (d) averaging, marked deeper. A table gives the question of each and what it cannot show.
4. **Removal is defined.** Five constants, the training mean, another clip's sound, a picture model, and a model trained with a flag. The sentence "0 means quiet here" stands beside the table.
5. **Commonest answer, 20 draws, paired differences** in every table; recall and false alarms at 5% faults.
6. **Late sound** over 20 draws with the rule of thumb.
7. **Split:** two sentences of recall, the table with both controls. The leak through the other input is taught by the drawing and one sentence, with no measured claim.
8. **Clocks:** sign in words, ITU's opposite sign, one step for both signals, three step sizes, the steady beat over 100 draws with two remedies, drift corrected and faults counted again.
9. **Lengths:** nine sections, nine drawings, two labs, six tasks, at most eight dated claims.
10. **VGGSounder dropped.** HowTo100M's 51% of 400 makes the point.
11. **Music-AVQA dropped.** So is 2511.04655.
12. **MMMU-Pro's log is left out.** The VQA figure is called VQA accuracy; a named model is dated.
13. **Audit:** the unit is stated, coverage of the wrong unit printed, near pairs counted by a rule fixed before the count.
14. **Message and action** for missing, late, broken and conflict, with the number passed to a person, the fault reading beside the conflict, and the four-state table as the full rule.

Suggestions taken: the unplugged microphone opens the lesson and returns in section 6; the power cut is one sentence in section 7. Practice kept: old 1, 2, 3, 4, 6, 8. Prerequisite Vision-Language Models: to be removed by the coordinator.

**Built (24 December 2026).** Final numbers are in the `.stdout.txt` files; the pilot numbers above are not on the page. Two changes against this design: near pairs are neutral in colour, and practice 5 uses noise 0.8 in fog so that no page number repeats its answer. Programme names: `audit_pairs`, `align_clocks`, `split_by_recording`, `what_produces_the_score`, `missing_and_conflict`, with `kitchen` shared.
