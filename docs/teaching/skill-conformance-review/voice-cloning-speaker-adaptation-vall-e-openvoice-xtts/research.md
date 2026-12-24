# Voice Cloning & Speaker Adaptation (VALL-E, OpenVoice, XTTS): stage 1 design

Topic id `voice-cloning-speaker-adaptation-vall-e-openvoice-xtts`, track NLP, CV & Multimodal, section Speech & Audio, level advanced, strategy "models". Written 24 December 2026; every source below was opened on that day. The inventory holds no blueprint, prerequisites or destination note, and there is no topic note, so the scope is the author's proposal. Section 5 was rewritten after the design review of 24 December 2026, before any run; what happened later stands in section 13. One script of hand arithmetic ran (under 30 s); it also timed the Speaker lesson's sound program: 1.3 s of computing for a minute of sound, microphone and mel table included.

Title: keep. It names the three systems that stand for three different places where a voice enters.

## 1. Goal and running example

**Goal, in one sentence:** the learner can say, for any system that takes on a voice from a sample, where the voice enters, what therefore comes along and what does not, how likeness and words are tested by separate judges, and which permission, marking and checks a responsible use needs.

**Main idea:** a copied voice is a guess from a small sample. Where the sample enters the system decides what the guess can hold: a few numbers, everything audible in the sample, or changed weights.

**Running example:** Mara reads a small museum's audio guide. Fifty of its texts change every month. Mara agrees, in writing, to a generated copy for exactly these texts, for one year. The museum tests whether the copy is like Mara, whether visitors get the right words, and what else came along. In section 7 the office gets a call "from Mara" about a new bank account. Mara is invented; in the experiments Mara's part is played by a generated voice.

**Said once, early:** every sound here is drawn by our program from pulses and filters. Nobody was recorded and nobody is imitated. Our "words" are rows of six vowels. No rate from these sounds says anything about real people or about VALL-E, OpenVoice or XTTS.

**Limits kept throughout:** no recording of a person, no upload field, no working recipe for copying a person's voice, no step for getting past a detector, a mark or a provider's checks. Our programs accept only the settings of generated voices and have no option to read a sound file. The Chatterbox weights in the local cache are not run and not offered.

## 2. Scope and overlap

| Matter | Decision |
|---|---|
| Spectrogram to sound, codecs, residual codes, bit rate | Audio Synthesis (published). One-sentence recall and link. |
| Speaker vectors, trials, false accept/reject, EER, the Lloyds Bank case | Speaker Diarization & Verification (in the manifest, being built). Recall of three terms. Its section 5 tells the bank case and says a voice is not a secret; we link and add copies aimed at one person. |
| Text to sounds, durations, sentence melody, choosing a text-to-speech model | Speech Recognition (ASR) & Text-to-Speech (TTS) (planned, no anchor). A recall in four lines with one drawing (text, sounds, lengths, picture of the sound, wave), and the sentence: "Here the sounds are given, and we ask whose voice says them." That lesson takes the recall over when it is written. |
| Emotion | Speech Emotion. One sentence: VALL-E's authors show, by samples only, that emotion in the sample can carry over. |
| Semantic and acoustic tokens, codebooks | Multimodal Tokenization, VQ-VAE. Linked. |
| Next-token prediction | Causal Language Modeling. Recalled by one small count table. |
| Formants, source and filter, new-speaker split, consent for recordings | Audio Sampling. Recalled. |
| Longer hierarchies of sound tokens, music | Audio/Music Generation (planned). |
| Evidence labels for products | Text-to-Image Systems. The four labels reused: maker says, outsider reports, not stated in the pages we read, not confirmed by us. |
| Fine-tuning in general, overfitting | Linked. New: which weights change for one voice, and how little speech there is. |
| Rights in training data | Pretraining Corpus lesson, one link. New: permission to use a voice, which is separate from permission to use a recording. |
| Not covered, named on the page | Singing, dubbing across languages in depth, voice conversion in real time, flow-matching and diffusion designs (one sentence on where the voice enters them is given only if a source is read in stage 2). |

## 3. Prerequisites (exact catalogue titles)

1. Audio Sampling, Spectrograms & Speech Data Pipelines
2. Audio Synthesis Fundamentals (Vocoders, WaveNet, Neural Audio Codecs)
3. Speaker Diarization & Verification
4. Causal Language Modeling (Next-Token Prediction)

Helpful, linked at use: Multimodal Tokenization (Visual, Audio, Video); VQ-VAE & Discrete Latent Spaces; Speech Emotion Recognition & Paralinguistics; Text-to-Image Systems Compared (DALL-E, Stable Diffusion, Flux, Midjourney); Speech Recognition (ASR) & Text-to-Speech (TTS) (planned).

**Opening bridge:** "You have seen a codec turn sound into rows of codes, and a program turn a voice into a vector. This lesson uses both to make somebody else's sentence come out in Mara's voice." **Ending links:** Audio/Music Generation (planned) for longer sequences of sound tokens; Speaker Verification for the other side of the door; ASR & TTS (planned) for where the sounds come from.

## 4. Outline and concept ladder

| Section | Needs | Adds (main idea) | Question that leads on |
|---|---|---|---|
| 1. One sentence, another voice | source and filter | A voice is several things: timbre, usual pitch, rhythm, accent. A sample holds all of them plus the room. Three places a sample can enter. Mara's written permission stands here as a card (texts, one year, who, marking, withdrawal, deletion), before any mechanism; sections 4 and 7 return to it. | What is the least a system must know about Mara? |
| 2. A voice as a few numbers | speaker vector | An encoder turns the sample into a vector, a speech model trained on many voices reads it. A short sample leaves the guess near the average voice. | What if a few numbers cannot hold what is special about Mara? |
| 3. A voice as the beginning of a sequence | codes, next token | Put the sample's codes in front and continue. No weight changes. The model has learned that a sequence goes on in the voice it began in. | Both use the model as it is. Can we change the model? |
| 4. Changing the model for one voice | gradient steps, overfitting | Change only the vector, or many weights. More freedom needs more speech. Costs time and one stored model per voice. | We copied "the sample". What was in it besides Mara? |
| 5. What came along? | 2 to 4 | Timbre, rhythm, accent and room travel by different roads. OpenVoice, VALL-E, XTTS compared by where the voice enters. | It scores well. Does that mean like Mara, or like the recording? |
| 6. Two judges | cosine score, word error rate | Likeness and right words are separate questions and may name different winners. Against what the copy is scored matters as much. A judge must not be part of the system. | If a program says "same voice", what happens at a door guarded by such a program? |
| 7. A copy at the door | false accepts | A verifier answers "how alike?", not "is this person speaking?". People, detectors and marks each notice something and miss something. No mark is not proof of a real voice. | If nothing in the sound settles it, what does? |
| 8. Permission, law and the phone call | 5 to 7 | Permission is specific, limited in time and can be withdrawn. Dated law. Answer a suspicious call by another way, not by listening harder. When not to build. | practice |

Practice follows as the ninth heading, not counted as a section.

**First-pass route (unmarked):** 1; 2 without the ridge formula; 3 with the count table; 4 with the two-vowel case; 5; 6; 7 without the mark arithmetic; all of 8. The three systems stand whole in this route, in the order VALL-E, OpenVoice, XTTS, one drawing each with the same four boxes: what goes in, where the voice enters, what makes the sound, what the sample must bring. Marked optional: the formula of the conditional guess.

### Hand cases (computed today by script)

- **Section 2, few sounds:** average first formant 500 Hz, the sample's mean 580 Hz. With n sounds heard, guess = 500 + n/(n+2) · 80: 540 Hz after 2 sounds, 564 after 8, 575 after 32. The "2" is a setting, chosen on other voices.
- **Section 3, ten training voices and two sounds:** codes for "a, o": (3, 7) in six voices, (4, 9) in three, (4, 7) in one. Without a sample, o gets code 7 with probability 0.70. If the sample's a was code 4, o gets code 9 with probability 3/4. The weights never changed. Sizes: a 3 s sample is 225 code frames × 8 codebooks = 1,800 codes.
- **Section 4, a sound the sample never held:** average a = 730 Hz, o = 570 Hz. The sample has only a, measured as 818 Hz. One factor for the whole voice (1.12) moves o to 639 Hz; changing only the entries heard leaves o at 570. If the voice is regular (all × 1.1), o is truly 627 and the factor wins. If this voice has its own habit for o (581), the factor is wrong by 58 Hz and 570 is nearer. A longer sample of the same sound only brings the factor to 1.1, still wrong by 46 Hz. A few numbers fail by being too stiff, many weights by not having heard enough.
- **Section 6, one copy with the room and one without:** sample (3, 1, 2), where the third number is the room; a clean clip of the same voice (3, 1, 0). Copy A (2, 2, 2) scores 0.93 against the sample and 0.73 against the clean clip. Copy B (3, 0.5, 0) scores 0.835 and 0.99. The order turns round.
- **Section 7, base rate:** a detector finds 90% of copies and wrongly flags 5% of real calls. Among 1,000 calls with 10 copies: 9 found, 49.5 false alarms, so about 15% of the flagged calls are copies.

### Foundational drawings

1. **What a sample holds:** one sound picture with five labelled layers (timbre, usual pitch, rhythm, accent, room). Section 1, before any system.
2. **Three doors:** one speech model drawn three times: the sample enters as a vector beside every step, as codes in front, or as changed weights. Reused in sections 2 to 4 with one door lit, and in 5 for the three named systems.
3. **Guess and average:** six vowel positions on a formant plane; average voice, true voice, and the guess after 1, 3 and 10 s (from the experiment).
4. **A sequence with a sample in front:** text units, sample codes, new codes, with an arrow to the one next code.
5. **Two judges:** scatter, likeness across and wrong sounds up; one mark per way of copying, floors and ceilings drawn as lines.
6. **Two roads for a phone call:** the call that came in, and the number already known.

Colours: amber = the voice of the sample; blue, dashed = the average voice; violet = the copy; grey hatching = the room. Always with a label or a line pattern, no green, labels 12 px or more at 390 px width.

## 5. Experiments (fixed on 24 December 2026, before the pilot)

**No training.** Everything is a fit in closed form, or gradient steps on one table of numbers. NumPy and SciPy, one thread fixed before import, no graphics card. Files in `public/learn-code/voice-copies/`.

### Generated voices (`voices.py`)

A voice has: throat factor (spread 7%); own shifts for three formants (2.5%) and for each formant of each of six vowels (3%, independent); width, slope and breath of the source; usual pitch 90 to 230 Hz; a speed (mean sound length × exp N(0, 0.2)). A text is a random row of the six vowels, a hiss and a pause, never the same twice in a row. A sample is one clip of exact length, spoken with a shift of N(0, 3) semitones. A microphone: slope, one resonance, noise 10 to 30 dB below the speech.

Seeds, used by no neighbour: system's voices 8101 (160, 40 s each); judges' voices 8201 (160, 12 clips of 3 s, each through a new microphone); development 8301 (40); test 8401 (60); microphones 8501; texts 8601; bootstrap 8701; pilot 8901. No voice is in two sets.

**Table:** 6 vowels × 40 heights in dB between 150 and 7,500 Hz, mean of each row removed. The **true table** is computed from a voice's settings, never from sound. The system knows only tables measured from 40 s of sound (heights read off the harmonics). **All copies go through one renderer** (table, pitch, timing in; sound out), with the median pitch of the sample and the average voice's timing. So no way can copy speed.

| Row | Told which vowel is where? | What it does | Settings tried on the 40 development voices, for each length |
|---|---|---|---|
| Average voice | no sample | mean table and pitch of the system voices | none (floor) |
| Shift | no | one stretch along frequency and one tilt, fitted to the sample's long-term average | reach 10, 20, 30%; tilt or not; pulled to the average by 0, 0.25, 0.5 |
| Vector | no | 80 means and spreads → d numbers → table (ridge), fitted on cuts of the same length | d 4, 8, 16, 32; ridge 0.1, 1, 10, 100 |
| Conditional guess | yes | expected table given the vowels heard, from mean and covariance of the 160 tables | shrink 0.02, 0.05, 0.1, 0.2, 0.5; scatter × 0.5, 1, 2 |
| Pieces of the sample | yes | each vowel: own pieces, mixed with system voices like the sample | weight 1, 2, 4, 8; width 0.5, 1, 2 dB |
| Whole table | yes | gradient steps on all 240 numbers from the average | rate 0.05, 0.2; steps 1, 3, 10, 30, 100 |
| True table | knows the answer | same renderer | ceiling |

Printed by the program only: nearest system voice (mean of 1, 2, 4, 8), and the average voice with the sample's pitch; one of them moves onto the page if it beats a way of copying. The voice itself is a line under the table. Settings are chosen by distance to the true table only.

"Pieces of the sample" is a hand-made lookup. Nothing is carried over from it to VALL-E: there the count table and the paper's table 5 speak.

### Measures

1. **Main: distance to the true table**, root mean square in dB.
2. **From the finished sound:** misses of the first two formant peaks per vowel in percent (median), found within 30% of the average voice's place, with the known row of vowels; and the miss of the usual pitch in semitones.
3. **Voice score:** LDA on mean and spread of 40 mel bands, fitted on the judges' voices; cosine with three other clean clips of 6 s. It looks at mel bands, as Shift and Vector do. That is said beside it.
4. **Right sounds:** LDA on single frames and the best path, minimum length 50 ms. Wrong sounds = (wrong + missing + extra) / true number. Floor: the same output scored against another text.

### E1. How much sample, and which way?

60 test voices; samples of 1, 3, 10 s (4 each) and 60 s (2 each), clean; all ways at all lengths. Each copy says 3 of 10 texts of 12 sounds (36 sounds; the reviewer accepted 120 per voice and case, four samples give 144, two give 72). 95% intervals from 2,000 resamplings of voices; paired differences. Also reported: how many of the six vowels a sample holds.

Questions fixed beforehand, all on the distance: (a) at 3 s, are the sample's own pieces nearer than a vector? (b) among the ways that are told the vowels, is the whole table behind the conditional guess at 1 s, and level or ahead at 60 s? (c) among those not told, is the vector ahead of the shift? (d) do distance and voice score order the ways alike at 3 s? (e) does the way with the fewest wrong sounds also have the best voice score?

- **Built in:** each vowel has its own habit, independent of the others, so ways that change every number win once every vowel has been heard; six vowels are far fewer than the sounds of a language; the average voice does well on right sounds, because that judge learned from many voices around the average; pitch comes from one clip, and clips differ by 3 semitones.
- **Found:** sizes, order, and the length at which lines cross.
- **Reading, fixed now:** an order is stated only where the interval of the paired difference leaves out 0; otherwise "not told apart". If Shift matches the rest: "one factor was enough, which shows how simple these voices are". If (b) has no crossing: say so; the hand case and Arik and others carry the idea. If (d) or (e) agree: say so, and the XTTS table carries the point.

### E2. Did the room come along? (one figure, six columns)

Samples of 3 and 10 s through 8 fixed microphones. Vector fitted on clean cuts; Vector fitted on cuts through random microphones with clean tables as the answer (own settings, chosen on development voices in rooms); pieces of the sample; conditional guess (printed). **Room share** = slope of (copy's table − the same way's copy from the clean sample) on the microphone's known curve. Two voice scores: against the sample itself and against clean other clips. The figure shows 3 s, for two microphones chosen by rule before the run: the steepest loss of highs ("dull") and the one with most noise ("noisy").

- **Built in:** a way that uses the sample's own pieces must carry some room; the second vector fit is asked to remove it.
- **Reading:** if both scores order the ways alike, say so and let the hand case show when they do not; if the second vector still carries room, give its share.

### E3. What does the voice score not notice?

True table through the renderer with one change at a time: speed × 1.4; two vowels (ee, aw) with another voice's habit; pitch +3 semitones; a microphone; and another voice, for comparison. A mean and a spread ignore order, so speed can hardly move the score: said first.

### E4. A copy at the door

The verifier is the voice judge with cards of three 6 s clips through microphones; threshold where 1% of ordinary other development voices get in. Test: the owner (7 clips), the 59 other voices, and the copies of E1 from 3 s and 10 s (shift, vector, conditional, pieces), each through a new microphone, **pooled, by length only**. No order of ways is reported. The copies are made before the threshold exists; no program feeds a score back into a copy.

- **Built in:** a copy is made to be like one person; an ordinary other voice is not.
- **Reading:** if hardly any copy gets in: "Our simple copies failed at this door. That is no comfort", with ASVspoof 5. Also counted by voice.

### Pilot (approved, change 7)

10 voices, seed 8901. Pass marks: the true table through the renderer, one clip per voice through a new microphone, accepted for at least 9 of 10 at the 1% threshold; wrong sounds on true voices at most 10%. Allowed repairs only: mel bands in the renderer 40 or 64, filter length, minimum sound length 30, 50, 70 ms. No way of copying is run. If it fails after the repairs: stop and tell the coordinator.

## 6. Labs

| | Question | Controls | Opens on |
|---|---|---|---|
| A (section 4) | How much sample does each way need? | way (five); length 1, 3, 10, 60 s; voice (three, chosen by rule: nearest to the average, median, farthest) | median voice, vector, 3 s: six vowels with truth, average and copy, the distance in dB, vowels not heard marked |
| C (section 7) | Can a threshold keep copies out and let the owner in? | threshold; copies from 3 or 10 s | the development threshold; three rows (owner, others, copies) with counts; "Moving the threshold also turns the owner away", shown in every state where it is true |

Lab B became the figure of E2. No prediction step. JavaScript is compared with Python on every state. **Sounds** only in Lab A: `<audio>` elements, never fetched, one at a time, a plain line when refused; nothing needs hearing and nobody has judged them by ear.

## 7. Programs

| File | Does | Time (estimate) |
|---|---|---|
| `by_hand.py` | all hand cases | 1 s |
| `voices.py` | generated voices, texts, microphones, renderer | seconds |
| `copy_ways.py` | the ways of copying, from scratch; settings on development voices | minutes |
| `judges.py` | both judges, tested on true voices | minutes |
| `compare.py` | E1 to E4, one scoring per test voice, each saved | up to an hour in short jobs |
| `report.py` | prints every table from the saved answers | seconds |

From scratch: all of it. Library route: no install and no call to a cloning library, by the topic's hard rules; the page maps our parts to the names in the papers' systems (speaker encoder, prompt, GPT, decoder). Learners change: the ridge, the length, a voice's setting. Real data: none, and the reason is taught, since a set of recorded voices would need each speaker's permission for this use.

## 8. Practice (eight, graded; answers only there, each solved by brute force in stage 2)

1. Which door? Three short invented system descriptions; name where the voice enters and one thing that cannot come along.
2. By hand: another n and mean for the guess; how many sounds until the guess covers 90% of the way.
3. By hand: a count table with three sounds in which the sample's first sound fits two kinds of voice; one more sound settles it.
4. Diagnose: a copy is right on four vowels and exactly average on two. Which way (use the column "told the vowels"), which speech is missing?
5. Room or voice: two copies, four scores; decide which to publish and which single extra measurement settles it.
6. Two judges: a table of four systems with intervals; choose for a museum guide and for a list of medicine names, with reasons.
7. Base rate: another detector and mix of calls; then the next step after a flagged call.
8. Transfer: write Mara's permission in six lines (which texts, how long, who may use it, marking, withdrawal, deletion) and the office's rule for a call about money. Checked by a list, including two requests that must be refused.

Practices 1 to 3, 5 and 8 are core. Section checks use other tasks.

**Misconceptions met:** "the model stores the recording"; "three seconds are enough" (for which measure?); "a higher likeness score means a better copy"; "cloning copies accent and rhythm too"; "a detector's 90% means 90% sure"; "no mark, so real"; "I would hear it"; "public recordings mean permission".

## 9. Terms and symbols

Reused as in nlpcv-terms.md: f_0, usual pitch, code frame, codebook, N_q, K_q, codec, vocoder, speaker vector, enrolment, trial, score, τ_v, false accept, false reject, EER, MOS, WER, generated.

New, proposed for the terms file: **sample** (the short clip a voice is taken from; papers: prompt, reference, enrolled recording), **sound prompt** (a sample placed in front as codes; "prompt" alone stays text), **copy** (generated speech meant to be like one voice), **average voice**, **way**, **pieces of the sample** (our lookup), **conditional guess**, **room** (everything the recording place and microphone add), **room share**, **wrong sounds** (rate), **mark** (watermark), **detector** (says whether a sound was generated; papers: countermeasure). Symbols: n for sounds heard is taken by sample index, so **n_h** for sounds heard; d for the numbers in our vector.

## 10. Claim ledger

### Systems

| Source | Used for | Conditions to print |
|---|---|---|
| Wang and others, VALL-E, arXiv 2301.02111 (paper) | sample in front; first codebook step by step, books 2 to 8 by a second model; transcript of the sample needed. LibriSpeech, 3 s: WER truth 2.2, YourTTS 7.7, VALL-E 5.9; speaker score .754, .337, .580. Table 5: without sound prompt for the first model WER 5.9 both, score .585 → .236. Table 6 (checked on the page image), 108 speakers at 3, 5, 10 s: VALL-E .382, .423, .484; YourTTS .357, .377, .394; real speech .546, .591, .620. For 11 speakers new to both: VALL-E .389, .380, .414 | January 2023; 60,000 h of English audiobooks; score against the sample after the codec; YourTTS had trained on 97 of the 108. Authors' limits: missing or repeated words, accents poorly covered; the room's echo is kept |
| Qin and others, OpenVoice, arXiv 2312.01479v6 | base voice decides words, rhythm, accent; only "tone color" is replaced by one vector | The authors say on purpose that they give no numbers. So: maker says |
| Casanova and others, XTTS, arXiv 2406.04904v1 | 32 vectors of 1,024 numbers for a sample of any length, plus a speaker vector for the decoder. English: character errors / likeness: XTTS .5425 / .6423; HierSpeech++ .7741 / .6530; YourTTS (experiment 1) 1.091 / .7120; StyleTTS 2 .6789 / .4728. Lowest error and highest likeness are different systems. Fine-tuning on about 10 minutes, 8 speakers: likeness .5852 → .7166 | 20 speakers, 240 sentences, June 2024; fine-tuning figures are across languages and come without an error rate |
| Jia and others 2018, arXiv 1806.04558 | encoder trained apart to tell voices; similarity 3.28 ± .07 (VCTK, unseen), real same speaker 4.67; more encoder voices (1,200 → 18,000) similarity 2.23 → 3.03; tested with a separate encoder; random vectors give voices of nobody | listeners' 1 to 5 scale |
| Arik and others 2018, arXiv 1802.06006 | vector only or whole model. Table 3 (checked on the page image), similarity 1 to 4, by 1, 2, 3, 5, 10 samples: whole model 2.59, 2.95, 3.01, 3.07, 3.16; vector only 2.66, 2.64, 2.71, 2.78, 2.95; encoder 2.48, 2.73, 2.70, 2.81, 2.85; real same 3.91, different 1.52 | 108 VCTK speakers, intervals about ±.1, so most neighbours in the table are not told apart |
| Jurafsky and Martin, SLP3 draft of 19 August 2026, chapter 17 | canonical treatment: sample as a prefix, evaluation by listeners, WER by a recogniser, likeness by a verifier | textbook, draft; 17.6 is still empty |
| Qwen3-TTS (2601.15621), VoxCPM2 (2606.06928) | state in 2026: "3-second voice cloning"; a design without sound codes, 30 languages; both with open weights, Apache 2.0 | **abstracts only**; maker says. Consent and marks: not stated in the abstracts |
| Chatterbox GitHub page | about 10 s sample; the sample's accent may carry over; every output has a mark; MIT; since August 2026 no longer maintained | maker says; not run by us |
| XTTS-v2 model card | 6 s sample, 17 languages, Coqui Public Model License; consent not stated in the page we read | maker says; licence text not read |
| OpenAI, 29 March 2024 | 15 s sample; partners need the speaker's explicit consent; advice to phase out voice as a login for bank accounts | maker says; a statement of 2024 |

### Judging, detecting

| Source | Used for | Conditions |
|---|---|---|
| Carbonneau and others 2025, arXiv 2507.02176 | speaker vectors hold mainly static traits, miss rhythm; length, noise and equalising change the score | numbers were read through a page summary: reopen before printing any |
| Barrington and others, arXiv 2410.03791v2 | a real clip and a copy judged the same person in about 80% of cases; "generated" answered for 60.8% of copies, real answered for 67.4% of real clips | 220 US English speakers, 604 listeners, one commercial tool of late 2024, no telephone sound |
| ASVspoof 5, arXiv 2408.08739 | common verifier's EER about 5% without attacks; about 32% over all attacks, single attacks about 10 to 50% | bars read off figure 1, so "about"; several attackers tuned against a stand-in verifier; best detectors below 15% EER in the closed condition |
| San Roman and others, AudioSeal, arXiv 2401.17264 | a mark found at each moment; only for makers who add it; authors advise keeping the detector's weights private | 2024; common edits. We say marks can be lost, without how |

### Consent, law, advice (no legal advice; "as of 24 December 2026")

| Source | Used for |
|---|---|
| EU AI Act Service Desk, Article 50, text consolidated 27 July 2026; Commission page on the code of practice, updated 25 November 2026 | makers must mark synthetic sound in a machine-readable way, users must disclose deepfakes; applies since 2 August 2026; the code is voluntary |
| Regulation (EU) 2026/1744, Article 111(4) (EUR-Lex) | systems on the market before 2 August 2026 had until 2 December 2026 to mark |
| US FCC, press release 8 February 2024 | generated voices count as "artificial" under the law on robocalls, so its consent rules apply |
| Danish parliament or government page | Denmark only as a bill, or left out |
| US FTC, 20 March 2023 (the item of 18 November 2026 only if its address opens again) | do not trust the voice; call the person on a number you know; do not pay under pressure; report |
| FBI IC3, I-120324-PSA, 3 December 2024 | agree on a secret word with your family; hang up and look up the number yourself |

The page says that laws differ between countries and that being legal is not the same as being permitted by the speaker.

### Resources planned for the page

SLP3 chapter 17; the VALL-E, XTTS, OpenVoice, Jia and Arik papers; Barrington and others; the FTC and FBI pages; Article 50. Left out: tutorials for cloning, and the survey 2505.00579 (only headings read).

## 11. Not read, or only in part

- The Sci. Reports version of Barrington and others (redirected to a login; arXiv version used).
- A Consumer Reports study of March 2025 on providers' consent checks (page refused, 403). Not used.
- Qwen3-TTS, VoxCPM2, RAW-Bench (2505.19663) and "No-Shot TTS" (2611.20822): abstracts only. The last reports less similar copies for gender-expansive speakers in two of six models; to be read in full before it is used in section 6.
- VALL-E 2, F5-TTS, Voicebox, Tortoise: not read, not described.
- OpenVoice's question page, the Coqui licence text, the Danish parliament's page: not opened.
- Speech Emotion's research.md and the VQ-VAE lesson were not read in full; `audio-synthesis.jsx`, `speaker-voices.jsx` and `multimodal-tokenization.jsx` only in the parts that touch this topic.

## 12. Design review: what was done with each change

All twelve required changes are accepted. 1 "pieces of the sample" everywhere, nothing carried to VALL-E. 2 conditional guess added, column "told the vowels", all lengths, vowels held; "nearest" and "average with pitch" in the output only; "only the vector" is told from Arik and others. 3 distance first, formants and pitch from the finished sound. 4 "right sounds" with its floor and the built-in sentence beside the table. 5 pooled copies, no loop, strongest attack not named. 6 permission card in 1, taken up in 4 and 7; "They make their own voices and have no option for a sound file." No links to weights or tools. 7 pilot with pass marks. 8 three systems whole, recall of text to sound. 9 mark arithmetic, Lab B, bootstrap details and speed × 0.7 cut. 10 practices 3, 4, 7 changed. 11 at most four dated rows. 12 originals read, or left off the page (list in section 13).

## 13. Build record

### Pilot, 24 December 2026 (seed 8901, 10 voices)

| Mark | Needed | Found |
|---|---|---|
| Wrong sounds on true voices | at most 10% | 26 of 1,200 (2.2%): passed |
| True table through the renderer, new microphone, let in at the 1% threshold (0.73) | at least 9 of 10 | 5 of 10: **failed** |

Allowed repairs, same voices: filter length 4,096 instead of 1,024: 5 of 10. 64 heights instead of 40: 5 of 10. The third repair, the shortest sound, concerns only the sound judge, which passed; it was not run.

Control added after the failure: the voices themselves, saying the same texts through the same kind of new microphones, also get in 5 times of 10. Of their ordinary 6 s clips 40 of 70 get in; on the 40 development voices 74.6% of the owners' clips do. Without microphones the rendered true table scores 0.954 on average against clean clips (lowest 0.907), the voice itself 0.974 (lowest 0.934). So the mark could not be met by any renderer: at this threshold the door refuses many owners, because each clip has another microphone.

Nothing was changed. No setting was chosen, no test voice was scored, no way of copying was run. The choice of a new mark waits for the coordinator.

### New mark, written before the fresh check (coordinator's decision, 24 December 2026)

The first mark (9 of 10) failed at 5 of 10. The control, added only after that failure, showed that the voices themselves also got 5 of 10. The new mark was chosen knowing those numbers, so it is tested on 10 voices not used before, seed 8902. Both arms say the same texts and pass through the same new microphones. All three must hold; otherwise stop, no further repairs:

1. The rendered true table is let in for at most one voice in ten less than the voice itself.
2. Its mean score, clean clip against clean card, is at least 0.90.
3. Wrong sounds on the true voices at most 10% (120 of 1,200).

One voice is a coarse step: counts are given, and no claim is made that the renderer equals the voice. Microphones, threshold rule and door stay as they were. Every door result stands beside the owner's own rate under the same conditions; a low rate for copies is not read as safety where the owner's rate is low too.

Added before any settings or test run, so that owner and copies meet the same conditions: at the door the test voices themselves also say the texts of the copies, each clip through a new microphone (4 clips for each of 60 voices). This is the owner's rate that stands beside the copies; the 6 s clips are printed too.

### Fresh check, 24 December 2026 (seed 8902, 10 new voices): passed

| Mark | Found |
|---|---|
| Rendered true table let in at most one voice in ten less than the voice itself | 8 of 10 and 8 of 10 |
| Mean clean score of the rendered table at least 0.90 | 0.955 (lowest 0.892); the voice itself 0.973 |
| Wrong sounds at most 10% | 52 of 1,200 (4.3%) |

These are counts of 10 voices; they do not show that renderer and voice are equal. The settings run and the test follow.

### Settings, two rounds on development voices (24 December 2026)

First round, with the settings of section 5: several best values lay at the edge of what was tried, above all for the vector (32 numbers, ridge 0.1, for every length). A way whose best setting lies outside the list would be shown worse than it is. So, before any test voice was scored, the lists were widened once: vector 4 to 128 numbers and ridge 0.001 to 100; conditional guess scatter up to × 8; pieces weight from 0.25 and width from 0.25; whole table up to 300 steps; nearest voices up to 32. Nothing else changed. First-round distances at 1, 3, 10, 60 s in dB: shift 3.14, 2.96, 2.83, 2.74; vector 2.24, 2.01, 1.89, 1.84; conditional 1.86, 1.57, 1.36, 1.31; pieces 2.02, 1.82, 1.56, 1.34; whole 2.90, 2.30, 1.65, 1.34; nearest 2.88, 2.43, 2.15, 2.02. The first three test jobs stopped at once because the settings file did not exist yet; they scored nothing.

Second round (final settings, in `settings.json`): vector 128 numbers with ridge 0.01 (0.1 at 1 s), distances 2.24, 1.98, 1.84, 1.81 dB, so at most 0.04 dB better than with 32 numbers; nearest voices 32, 16, 8, 8 with 2.79, 2.40, 2.15, 2.02 dB; all other best values and distances as before (whole table at 60 s with 300 steps instead of 100, same distance). "Nearest voices" beats Shift on these voices, so by the rule of section 5 it will stand on the page if that holds in the test. Test jobs queued after this.

### Test, 24 December 2026 (60 voices, each scored once)

Complete tables: `public/learn-code/voice-copies/report.py.stdout.txt`; every value by voice and sample: `answers.npz`. Answers to the questions fixed in section 5:

| Question | Answer |
|---|---|
| (a) pieces nearer than a vector at 3 s? | Yes, 0.17 dB [0.12, 0.23], 50 of 60 voices |
| (b) whole table behind the conditional guess at 1 s, level or ahead at 60 s? | Behind at every length: 1.04, 0.70, 0.27, 0.04 dB; at 60 s 56 of 60 voices. **Against expectation**; said on the page |
| (c) vector ahead of the shift? | Yes, at all lengths, 0.75 to 0.87 dB |
| (d) distance and voice score order the ways alike? | Only roughly: the score cannot separate vector, pieces and whole table |
| (e) fewest wrong sounds and best voice score the same? | No: average voice 0.4% wrong and score 0.90 (built in); conditional guess best score, 2.4% wrong against 1.7% for the vector (difference 0.7 [0.3, 1.1]) |
| Door | Owner, same texts, 188 of 240; other voices 182 of 24,780; copies from 3 s 87 of 960 (22 voices), from 10 s 146 of 960 (30 voices) |

**Changes after the results were seen**

- Room share: the slope on the microphone's curve is not a share here. Hiss does not follow the curve, and nearly flat curves make the slope explode (values from −5 to 39). The page and the report use the distance to the true table, measured in the same run and named the main measure beforehand. The slope stays in `answers.npz`, with a note in the README.
- "Nearest voices" beats Shift in the test too (0.29 to 0.61 dB), so it stands in the table of section 4, by the rule fixed beforehand. The lab keeps five ways.
- Whole table against vector (crossing between 3 and 10 s) was not a question fixed beforehand. The page says that part of the lead comes from being told the vowels.
- Lab A draws the difference from the average voice, because the three curves lay on top of each other on the full scale of 100 dB.

**A caution about the generated voices:** the true tables span about 100 dB, so hiss swamps the highs even with the best microphone. The page says that the sizes of the room effect must not be carried over.

### Checks after the closure review, 24 December 2026

`public/learn-code/voice-copies/check_causes.py` (run once, own code, the cached voices; output beside it). It repeats what the reviewer tested and agrees with them to the last printed digit:

| Question | Result |
|---|---|
| Is hiss the reason why rooms hurt? | Without hiss, same slope and resonance, 3 s: vector 2.35 instead of 9.01 dB, pieces 2.13 instead of 7.98 |
| Do ways fitted for long samples trust the room more? | Vector fitted for 3 s on the 10-second samples: 8.90 instead of 15.78. Pieces with the setting for 3 s: 11.43 instead of 13.49, so only a part there |
| Does the vector stop at 60 s because of its fit? | With the fit for 10 s: 1.90 instead of 1.95. Hardly. 41 of 60 voices are nearer with 60 s than with 10 s; the largest loss is 3.34 dB |
| What is the floor of about 1.4 dB? | Heights read from 60 s miss by 1.46; without the average error of the reading 1.05 |

These checks were made after the results were known. The page says so.
