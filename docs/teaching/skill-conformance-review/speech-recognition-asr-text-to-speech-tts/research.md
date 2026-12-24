# Speech Recognition (ASR) & Text-to-Speech (TTS): design (stage 1)

Topic id `speech-recognition-asr-text-to-speech-tts`, module `nlp-cv-multimodal`, section "Speech & Audio", advanced. The plan has no blueprint, no prerequisites and no topic note. Design date 24 December 2026. No lesson file, no manifest change, no pilot, no training so far. Only hand arithmetic, eleven lines through an installed normaliser, and word counts on a news training file were run (section 12).

## 1. Goal and why this is one lesson

**Goal in one sentence.** After this lesson the reader can say what a recording and a line of text each leave out about the other, follow how a recogniser and a speaking system fill in what is missing, and judge either one by the errors that matter for its use.

**What holds the halves together.** Three facts are used in both directions, and every section uses at least one of them.

1. *Two clocks.* Sound has 100 frames a second, text has no times. A recogniser adds up over all the ways to line them up. A speaking system must choose one: it has to give every sound a length.
2. *Several fair answers.* One sound can be written several ways (`2:10`, `ten past two`; `two`, `too`). One line can be said several ways. Guessing each part by itself mixes two fair answers into one that nobody would give. In section 2 this turns `their` and `there` into `theie`. In section 8 it turns a rising and a falling melody into a flat one. These are two related mistakes: choosing parts alone puts pieces of two answers together, averaging gives a value between them. Both come from not deciding which answer is meant.
3. *Written and spoken form.* `2:10` has to be turned into words before it can be said, and words into `2:10` before two transcripts can be compared.

The last section closes the circle. A recogniser is used to check a speaking system, and we say what that check cannot see.

**Running story.** A small ferry office. Passengers phone in and a program writes down what they say; the same office has a program read its notices aloud. Lines such as "Boat 12 leaves St. Ann at 2:10." and "The boat will not stop at St. Ann today." No real person, company or place is meant. **Running sound.** The artificial "see two" clip of Audio Sampling: quiet 0–0.20 s, s 0.20–0.37, ee 0.37–0.62, quiet 0.62–0.70, t 0.70–0.75, oo 0.75–1.02, quiet to 1.20; 121 frames. "See two", "see too" and "sea two" are the same sounds.

## 2. Scope and overlap

| Subject | Owner | What we do |
| --- | --- | --- |
| CTC: grid, sum, repeats, best path against best text, prefix beam | OCR & Document Understanding (published), part 5 | Recall in at most five sentences with one drawing on the "see two" sounds; link `/learn/topic/ocr-document-understanding#5-read-a-line-without-knowing-where-its-letters-are`. No CTC recursion, no CTC code |
| Edit count, CER/WER formula, rate above 100%, pooling lines | the same lesson, part 2; edit table in Dynamic Programming part 4 | Recall the formula in one line. New here: written against spoken form, a real normaliser that hides one error and invents another, groups of speakers, meaning, silence |
| Word list that repairs or silently corrects | the same lesson, part 7 | Not repeated. New here: words with the same sound, where the recording holds no evidence at all |
| Frames, mel spectrograms, speech data | Audio Sampling, Spectrograms & Speech Data Pipelines | Used |
| Spectrogram to wave, codecs, vocoder delay, how a MOS test is run | Audio Synthesis Fundamentals | One sentence and link. We own what a MOS cannot say about *this text said rightly* |
| Attention, encoder and decoder, beam search, sampling, causal language models | published lessons of those names | Used |
| Sum over paths against best path in general | Hidden Markov Models | Link once |
| Who spoke when; how people differ in voice | Speaker Diarization & Verification | Link. Its "wrong sounds" numbers are not used |
| Taking on a voice from a sample, consent to use a voice | Voice Cloning (Speaker Adaptation, VALL-E, OpenVoice, XTTS), planned | Named as "(planned)", no anchor. We own text to sounds, lengths, melody and choice of a speaking system, which that design leaves to us |
| Emotion | Speech Emotion Recognition & Paralinguistics | Link |
| Loops and skips of an attention reader on a page | OCR part 6 | One sentence and link. New: text over *silence* |

Lessons whose "(planned)" mention of this topic becomes a link at closing: Audio Sampling, Audio Synthesis, Audio Classification, Speaker Diarization. The project owner's closing pass edits them, not I.

**Left out on purpose, named once or not at all:** HMM/GMM recognisers in detail, self-supervised pre-training (one sentence with wav2vec 2.0 named only if a source is read in stage 2), wake words, translation of speech, how to train a large recogniser, unit selection in detail, tones and pitch accent beyond one sentence.

## 3. Prerequisites (exact titles)

Needed: **Audio Sampling, Spectrograms & Speech Data Pipelines**; **OCR & Document Understanding**; **Sequence-to-Sequence & Encoder-Decoder**; **Attention Mechanism (Bahdanau, Luong)**.
Helpful: **Audio Synthesis Fundamentals (Vocoders, WaveNet, Neural Audio Codecs)**; **Causal Language Modeling (Next-Token Prediction)**; **Dynamic Programming: States, Transitions & Optimization**.
Every needed idea gets a one-sentence recall at first use, so a reader who comes straight here is not lost.

## 4. Reading order

| # | Section | Main idea | Needs | Adds | Question that leads on |
| --- | --- | --- | --- | --- | --- |
| 1 | What sound and text leave out | Sound says when, how high and who; text says none of it, and text has spellings that sound does not | frames | the two clocks; a *sound* (phoneme) against a letter; "see two" has 121 frames, 4 sounds, 6 letters | Nobody tells the recogniser which frames belong to which letter. What does it do? |
| 2 | Three ways to live without the times | CTC adds up all placings but chooses each column by itself; a transducer adds up placings *and* sees what it has written; attention looks at the whole recording and picks where to look | CTC recall, attention | transducer grid with a full trace; the `their`/`there` mixing | All three may look at the end of the recording. What if the person is still speaking? |
| 3 | Writing while someone speaks | Waiting buys accuracy. Look-ahead is only one part of the wait | 2 | total wait = window + look-ahead + the wait before a name is trusted + computing; one-way networks that write late by themselves | Some choices do not get better however clear the sound is. Which? |
| 4 | When the sound cannot decide | For words of equal sound only the neighbouring words can choose, and they choose the usual | language model | score with weight λ; how many following words are needed; rare readings lose | How good is the result, counted fairly? |
| 5 | Counting wrong words | The rate depends on how both texts were rewritten before counting; rewriting can hide a real error and can invent one | edit count | normalisation to spoken form; the same output at 86%, 57% and 25% | Two systems with the same low rate: are they equally good? |
| 6 | What a low rate hides | An average hides who is misheard, which word was wrong, and text written where nobody spoke | 5 | rate per group; meaning check; silence test | Now the other direction: the office wants the line read aloud. What must be added? |
| 7 | From writing to sounds | Text must be turned into words, and words into sounds; some lines have two fair readings, some only one | 1, 5 | reading classes, fair-reading set, pronunciation list plus rule plus context | We know the sounds. How long, and how high? |
| 8 | Giving every sound its time and melody | A line has many fair melodies; their average is none of them. Systems either name the choice (length and pitch) or draw it step by step | 2, 7 | lengths expand sounds into frames; three families of speaking systems; lengths taken from a recogniser | How do we know that the spoken line is right? |
| 9 | Check both directions and choose | Each check sees one kind of error. A recogniser listening to the speaking system is useful and has blind spots of its own | 5–8 | the check table; decision guide; a small end-to-end plan for the ferry office | practice |

Practice follows section 9 as a block of its own.

### Content of the sections

**1.** Plain opening: a passenger says "see you at two ten"; the program writes `See you at 2:10`. Drawing A first. Then the counts: 121 frames, 4 sounds, 6 letters, and the t with its burst is 5 frames while oo is 27. Say plainly that speech has no gaps between words as text has spaces. Define *sound* = the smallest piece that tells two words apart (papers: phoneme), written ee, oo, s, t and never in phonetic signs without an explanation. Small table: what only the sound knows / what only the text knows / what both know.

**2.** The same drawing without its labels: how many ways are there? For four different sounds in 61 columns of 20 ms, 5,047,381,560 CTC paths. *CTC*: recall on `s ee t oo`, blank, collapse, link. *Its limit*, shown by hand: two equally fair spellings of one word, `their` and `there`, differ in the last two columns. If each column gives its two letters 0.5, CTC gives 0.25 each to `their`, `there`, `theie` and (r, r joined) `ther`: half of the probability goes to strings nobody writes. *Transducer*: at column j with u sounds written, either write the next one and stay in the column, or go on. It sees what is already written. Full trace below. Then in words what is gained: several signs may leave in one column, equal neighbours need no gap, after `thei` the `r` is sure. *Encoder-decoder with attention*: no grid at all; it reads the whole recording, then writes letter by letter; best where the recording is finished; nothing forces it to go left to right or to stop. Comparison table: what is added up, does it see its own text, can it start before the end, typical failure. Small print: large current recognisers mix these parts.

*Transducer trace, 3 columns, sounds t, oo.* Three chances per state (go on / write t / write oo), they add to 1; the 0.1 left over belongs to the other sound. Nothing written: .3/.6/.1, .4/.5/.1, .6/.3/.1 in columns 1 to 3. After t: .8/.1/.1, .5/.1/.4, .2/.1/.7. After both: .9 to go on in every column. alpha rows: (1, .6, .06); (.3, .63, .306); (.12, .351, .5211). Result .5211 x .9 = **.46899**; six placings add up to the same. The page's table is generated by `by_hand.py`.

**3.** Live subtitles for the ferry's phone line. A frame can only be named after its window has passed, after the look-ahead, after the name has held long enough, and after computing. Lab 1 with stored results of experiment 1. Then published figures, each in its own table because the test sets differ: Voxtral Realtime (optional part). Explain *chunk*. Text shown early may change; say which words are final.

**4.** Lead with the clip: "see two" gives no evidence between `see two` and `sea too`. Score = log(sound) + λ log(language) with the length matter recalled from OCR. Small hand example with stated numbers where the sound clearly says `now` and the language prefers `not`: at λ = 0 the sound wins, at λ = 1 the usual word wins; the reader finds the λ where it turns. Then experiment 3 on real news text: how often a language model picks the word the writer wrote, with 0, 1, 3 and 12 following words. Main reading: per spelling, not only the mean. "Fits better" is not "was said".

**5.** Recall of the formula in one line. Then one correct output, `boat twelve leaves saint ann at two ten`, against `Boat 12 leaves St. Ann at 2:10.`: 6 of 7 = 86% with no rewriting, 4 of 7 = 57% after lower case and punctuation, 2 of 8 = 25% with the English normaliser that OpenAI published with Whisper, because it writes `2 10` for one and `210` for the other. With the wrong time `2:50` the rates are 14%, 14% and 12%: *the wrong output scores better than the right one*. And `Meet me at 5 Mill St.`: that normaliser turns every `St.` into `saint`, so the output `5 Mill Saint` counts 0 wrong and `five Mill Street` counts 1 of 8. All found by running the real program. A normaliser is still needed: `um the boat won't stop at saint ann today` goes from 78% to a fair 0%. Lab 2. Rule: name the normaliser and its version, apply it to both texts, look at what it changes. Published: basic normaliser and vowel signs in Hindi, Tamil, Malayalam.

**6.** Three blind spots, each with a small check. *Who*: Koenecke figures; then the 16-system study over 2021–2025. *Which word*: `not`→`now` costs 11%, `blue`→`blew` 25%; the rate has it upside down; count the decisive words apart (times, places, negations, names). *Where nobody spoke*: a recogniser without a true text has no denominator, so silence must be tested apart. Barański and Careless Whisper figures. Counter-measures with their price: a speech detector before the recogniser, thresholds, "nothing said" as an allowed answer; Whisper's paper says its no-speech value alone is not enough and combines 0.6 with a mean log probability of −1.

**7.** `Boat 12 leaves St. Ann at 2:10. Dr. Reed lives at 5 Mill St.` Each token gets a class and the set of its fair readings. `St.` twice, `Dr.`, `12` against `1212`, `2:10` as "two ten" or "ten past two", `3/4/2026` (two dates, only the place tells), `1/2`. Principle of Sproat and Jaitly: rare errors that change the fact are worse than many small ones; so use strict rules to limit the readings, let context choose among what is left. Then words to sounds: list, rule for unknown words, context for `read`, `lead`, `live`. Names are the hard case.

**8.** Drawing C: four sounds, their lengths 17, 25, 8 + 5 (gap and burst of t), 27 frames, repeated to 82 frames between the two quiet edges. Two fair melodies (100, 120, 150 Hz and 150, 120, 100 Hz) average to 125, 120, 125. Callback to `theie`. *Families*: (a) say the plan first: length, pitch and loudness are guessed, then all frames at once (FastSpeech 2); (b) write the sound step by step with attention or codec codes, which draws one version and can repeat or skip; (c) draw the whole at once from noise under a given total length, only if a source is read in stage 2; otherwise it is left to Audio Synthesis. Where do training lengths come from? From lining up recordings with their text, i.e. from recognition run with the answer known. Experiment 2 asks how good such lengths are. Lab 3.

**9.** Table "check / what it sees / what it misses": recogniser WER on made speech, list of hard tokens heard by people, MOS, pair test, lengths. Tacotron 2 is the best teaching case: MOS near the recordings, yet of 100 sentences 23 had unnatural melody and 6 a wrong pronunciation. The recogniser's blind spot follows from section 4: `Sioux`/`Sue` come out as the usual word, and a melody error changes no word. A tempting loop: Google's 2019 phone recogniser was trained with made speech for numbers, 22.8% to 4.3% on *made* number clips, but 6.7% to 6.9% on *real* ones. Decision guide for the ferry office, made voices are announced as such, and one-line pointer to Voice Cloning (planned) for consent.

## 5. Pictures and labs

**A. Two clocks** (first drawing of the lesson): the 121-frame picture of the clip, four labelled sounds under it to scale, six letters evenly spaced under that, threads between. **B. Transducer grid**: 3 columns, 3 levels, arrows "write" up and "go on" right, the six placings, α in the nodes; beside it the five CTC paths. **C. Sounds to frames**: same clip backwards, four boxes stretched to their lengths, melody line above. **D. Three machines**: small diagrams, one row each. **E. One line, three rewritings** as aligned rows with wrong words marked by outline and symbol, not only colour. **F. Two melodies and their mean.** A repeats in reverse as C, so the eye sees the same object twice.

| Lab | Question | Model | Controls | What must be seen |
| --- | --- | --- | --- | --- |
| 1 "Wait or write" (part 3) | What does waiting longer buy, and what does it cost? | Stored outputs of experiment 1 for 6 test clips fixed by rule (first clip of the first six test voices), plus the rates over all test clips | clip; look-ahead 0/20/40/80/160 ms; how long a name must hold | time line with true sounds, named sounds, moment of writing; total wait in ms; errors in this clip and overall. Null case: a clip where waiting changes nothing |
| 2 "Rewrite, then count" (part 5) | Is this a hearing error or a writing difference? | Exact program in the page, results of the published normaliser stored for all pairs | true line and output (8 pairs); rewriting (none, lower case and punctuation, published normaliser) | aligned words, counts, rate, and a separate line "does it change the fact?" that never moves with the rewriting. Null case: `2:50`, about the same rate under all three |
| 3 "Say it one way" (part 8) | What must be decided before a line can be said? | Source-filter clip "see two" drawn in the page | speed of the whole; length of the last sound; melody (falls, rises, mean of both) | lengths and melody over the frame picture; total length; play button, sound made in the page, handed to an audio element as a blob, one at a time, a plain line if the browser refuses. Null case: the mean melody is flat although both parents move. No claim how it sounds |

At 390 px all three stack; labels at least 12 px; no green; states told by shape and word as well.

## 6. Programs (final settings, after the design review)

All on the processor, through the queue: training and scoring with 1 thread (50 steps took 4.4 to 6.6 s), GPT-2 with 2. Giveaway checks on the development part passed without a repair: naming frames by loudness gives 84.0% errors, by time since quiet 96.7%, one fixed sound 89.4%. Seeds and settings stand in the programs; their SHA-256 values were recorded in `freeze.txt` (this folder) before the first test score.

**Experiment 1.** Nine generated sounds, 60/15/40 voices, 3,000/300/800 clips of 3 to 6 sounds, seeds 41, 42, 43. A sound fades in and out within 10 ms and is not changed by its neighbours (this replaces the glide of the first plan). t and k begin with 60 to 100 ms of quiet, the same for both. *Rules, told the times:* nearest mean on one frame with the commonest name of 1 to 15 frames; window rule with 80 ms back and 0/20/40/80/160 ms ahead, ridge of five strengths, hold time 1 to 8 frames. *Networks, 12 trainings:* one-way told the times, one-way CTC, whole-clip CTC; learning rates .002 and .005 on seed 11, the better one on seeds 12 and 13; 12 passes, best pass and hold time (1 to 4 columns) on development voices. Rules and networks stand in one table with a column "told", never on one curve.
Page if: (a) CTC as good as the times-taught twin: "the times were not needed here"; worse: "the known times were worth something, and nobody has them cheaply for speech"; better: said as found, cause not studied. (b) whole clip better: "the rest of the clip helps in these sounds"; not better: "nothing we built in lies in the future except the burst". (c) CTC writes late or at once: said as measured. The rule's curve: "the wait must reach the burst", because we built the quiet in; never "160 ms is worth it".

**Experiment 2.** Start of every sound after the first, joins with and without quiet apart. Equal parts; usual length; window rule with 160 ms ahead; times-taught network; CTC whole clip (halfway or first column, chosen on development voices, blank = no information); floor from 20 ms columns. Built in: rule and times-taught network learned the generator's own times. Page if CTC worse than the usual length: "do not take lengths from it"; if better than expected: said, with "for these sounds".

**Experiment 3.** Twelve sets of two words, `to/too` without `two`. Counting rows 0 to 99,999, development 100,000 to 109,999, places from the test file and rows 110,000 to 119,999. `#39;` restored first. Places that share eight words in a row with the counting rows left out. 40 places per spelling where there are that many; counts seen before scoring: 40 for most, piece 22, roll 23, knew 26, weak 32, write 14 (so no percentage for `write`, only counts). Means over the 23 spellings with at least 15. The counter learned from the same source; GPT-2 may have read these articles.
Page if: following words do not help: "a short wait is enough"; counter as good as GPT-2: said; rare spellings as good as common ones: "the usual did not win here".

**Experiment 4: dropped.** A worked table of eight self-written tokens instead. Evidence for rare number errors is Sproat and Jaitly's.

## 7. Practice (eight; answers appear only there)

1. *Count the placings.* Four columns, two different sounds: CTC and transducer. (15 and 10; the reader explains why two equal sounds change only one of them.)
2. *Trace.* A new 2-column transducer with two signs and given chances; find the total and the likeliest placing.
3. *Budget.* A subtitle service allows 500 ms; window, chunk, look-ahead, hold time and computing are given for three set-ups; choose and say what stays unknown.
4. *Same sound.* New words of equal sound with given sound and language scores; for which λ does the output turn, and what if a rare name was really said?
5. *Two transcripts of a clinic note.* Dose wrong in one, spelling and fillers in the other: rate under two rewritings, then which is usable.
6. *Who is behind the average?* 900 words of one group with 45 wrong, 100 of another with 30: overall 7.5%, groups 5% and 30%; what report and what next test.
7. *Readings.* Six new tokens: list the fair readings, mark where only the place or the writer can tell, and write the one rule that forbids a wrong fact.
8. *Review a claim.* "A recogniser gets 1.5% on our made voice and MOS is 4.4, so the voice reads our timetables correctly." Name what was not tested and plan a test of 60 lines with counts per class. Open answer with a list of what a good one holds.

## 8. Claims and sources

All read on 24 December 2026. "Text" = I extracted and read the relevant parts of the paper; "page reader" = a tool answered questions about the page, so the numbers will be opened again and checked in stage 2 before use.

| Claim | Source and conditions | Read |
| --- | --- | --- |
| Transducer: null output, grid, sum; TIMIT sound error 25.5% CTC, 23.2% transducer; two-way input network | Graves 2012, arXiv 1211.3711, §2, Table 1; one run each, small nets | text |
| CTC assumes columns independent given the sound; combined losses; WER by task; LibriSpeech clean/other chosen by a recogniser's own error | Jurafsky & Martin, SLP3 draft of 19 Aug 2026, ch. 16 | text |
| Whisper normaliser; up to 50% lower WER on some sets; beam 5, temperature steps, 0.6 and −1 thresholds; no-speech value alone insufficient | Radford et al. 2022, arXiv 2212.04356, §3.2, §4.4–4.5, Table 7 | text |
| WER .35 for Black and .19 for white speakers, five companies' systems; 42 white and 73 Black speakers, 2,141 matched snippets each; >.5 WER in 23% and 1.6% | Koenecke et al. 2020, PNAS, via PMC7149386 | page reader |
| 16 systems 2021–2025, eight sets of English accents, standard normaliser; mean gap between the standard accent and the worst-served one 9 to 26 points; shrinking with time shown for only 2 of 8 sets | Metzger et al., "Connecting the Dots", PDF on the site of the University of Toronto; venue not seen. Mostly second-language speakers; systems by different makers | text |
| Whisper large-v3 wrote text for 121,378 of 301,317 files without speech (40.3%); "thank you" 24.8% of these | Barański et al. 2025, arXiv 2501.11378; language set to English, temperature 0, no speech detector | text |
| Invented text in 1.4% of transcriptions; 1.7% aphasia and 1.2% control group; Whisper API spring 2023; 12 of 187 segments still in Dec 2023 | Koenecke et al. 2024, "Careless Whisper", arXiv 2402.08021 | text |
| Basic normaliser removes vowel signs: fall of WER by 21.9 (Hindi), 41.5 (Tamil), 152.2 (Malayalam) points; English 5.1. After further training per language still 10.7, 21.3 and 34.1 | "What is lost in Normalization", arXiv 2409.02449 v4, Fig. 1 and its section; Whisper small, FLEURS test part, raw WER 86.9, 93.3 and 287.4% | text, part |
| Wait and WER, English short clips: 240 ms 9.95, 480 ms 8.47, 960 ms 7.94, 2,400 ms 7.72 | Voxtral Realtime, arXiv 2602.11298 v2, Table 3; the maker's own test | page reader |
| Phone recogniser: made number clips 22.8→4.3%, real ones 6.7→6.9% | He et al. 2018, arXiv 1811.06621, Table 3 | text |
| On 86 systems (27 Mar 2026) attention decoders have the best mean WER, CTC and token-duration transducers are far faster | Open ASR Leaderboard, arXiv 2510.06961 v4; one graphics card | text |
| Readings: wrong unit or number despite 0.993 accuracy; grammar as a filter | Sproat & Jaitly 2016, arXiv 1611.00068, §5–6, Table 4; systems of 2016 | text |
| One text, many sounds; lengths repeat states; MOS 3.83 ± .08 against 4.30 ± .07 for recordings; boundary error 12.47 and 19.68 ms on 50 clips | Ren et al., FastSpeech 2, arXiv 2006.04558 v8, Tables 1, 5; one speaker, 20 testers | text |
| 100 hard sentences: 0 repeats, 6 wrong pronunciations, 1 skipped word, 23 unnatural melodies; MOS on them 4.354 | Shen et al. 2018, Tacotron 2, arXiv 1712.05884, §3.2 | text |
| Rules for lengths: fixed 100 ms, average per sound, rules, tree | Festival manual, ch. 19 | page |
| MOS cannot be compared between studies; low WER stops telling voices apart | "Towards Responsible Evaluation for TTS", arXiv 2510.06927 v2, §3.1, 3.2, 4.3 (last sixth not read) | page reader |

**Products, dated 24 December 2026, makers' own pages only.** One small table in part 9 with at most four rows, no ranking: OpenAI `gpt-transcribe` (its guide lists `whisper-1` and the `gpt-4o` transcribing models as shutting down on 26 February 2027); Voxtral Realtime (weights Apache 2.0, 13 languages); Voxtral TTS (arXiv 2603.25551 v2: codec at 12.5 frames a second, step-by-step decoder, weights CC BY-NC, nine languages). Useful fact for part 9: on the maker's own automatic test the voice with the *lower* WER did not win all the human comparisons. All to be opened again before the build ends.

## 9. Terms and signs

Taken over: f_s, m, T, j, J, R, U, u, blank −, α, λ, "silent correction", vocoder, codec, real-time factor, "total delay". Restated on the page: j is a column, m a frame, t only seconds; α[j,u] here counts written signs u, not the position s of the OCR grid. Papers write t for our j and swap names for blank and null.

New, proposed for `nlpcv-terms.md` (which I have not touched): **sound** (phoneme); **transducer** and "write" / "go on"; **look-ahead** in ms; **hold time** = how long a name must last before it is written; **total wait** = window + look-ahead + hold time + computing (the delay to the *listener* stays "total delay" of Audio Synthesis); **chunk**; **words of equal sound** (homophones); **normaliser** and **written form / spoken form**; **fair reading**; **text over silence** (papers: hallucination); **length** of a sound (duration), **melody** (prosody, for pitch, length and loudness together say so once); **round trip** = a recogniser listening to made speech. No letters S, D, I for the kinds of error.

## 10. Opening bridge and ending

Opening: Audio Sampling ends with a picture of the sound and a true text beside it. That text says what was said but not when. This lesson starts at that missing "when". Ending links: Voice Cloning (planned) for whose voice; Speaker Diarization & Verification for who spoke; Audio Synthesis for the wave; Speech Emotion for tone. Reading list of about six: Graves 2012, SLP3 ch. 16 and 17, Whisper, Koenecke 2020, FastSpeech 2, Sproat & Jaitly.

## 11. Questions for the reviewer (stage 1; answered in design-review.md)

1. Experiment 1 separates look-ahead (window rule, exact) from hidden waiting (one-way CTC). Is that clearer than three CTC networks with different look-ahead? My reason: under the CTC loss a one-way network may write as late as it likes, so a set look-ahead would not fix the wait. It costs no pilot; I would run a speed test of 50 steps only.
2. Experiment 3 uses no sound at all. Is that acceptable as the evidence for part 4, given that it is real text and real words?
3. Experiment 4: one annotator who also wrote the rules, blind only by order of work. Keep, or show the cases by hand and drop the numbers? If something must go, I would drop experiment 4 first.
4. The example in part 5 shows two faults of a published normaliser. It is a fair test of that file, but eleven hand-picked lines are no rate. I plan to say exactly that.
5. Is the transducer trace deep enough for an advanced lesson without its training loss derived? I say that the loss is −log of the sum.
6. Nine sections plus practice: if that is too long, parts 5 and 6 can be joined.

## 12. Checks run, and what could not be read

*Run* (scratchpad `asr/src`: `norm.py`, `rnnt.py`, `hand.py`, `homo.py`): the eleven lines of part 5; the transducer trace by sum and by list; agreement with torchaudio; path counts; the four `their`/`there` strings; mean melody; word counts on the news training file (16 s). In that file 58% of texts hold a digit, 6.5% an amount of money, 0.7% `St.`

*Not read:* PNAS page itself (403, read through PMC); Klatt 1979 (404 and time-out; not used as a source); Gorman et al. 2018 on `read`-type words (only the title page; not used); body of the MOS survey by Kirkland; end of two long pages as marked above; NVIDIA's streaming documentation (404). `import whisper` fails on this machine because of a library version, so only the text-rewriting file is used and no recogniser is run.


## 13. Stage 2: what the design review changed

R1 trace as above. R2 one drawing of a whole recogniser (Whisper's sizes) ends section 1; one drawing of a whole speaking system (text, sounds, lengths, sound picture, wave) opens section 7; Whisper's time marks are mentioned. R3 and R4: section 6. R5: section 6. R6: experiment 4 dropped. R7: wording of fact 2, sections 2 and 8. R8: first sitting 1 to 6, second 7 to 9; optional: full transducer table, latency table, details of experiment 2; core practice 1, 3, 5, 6, 7. R9: `whisper/normalizers/english.py`, class `EnglishTextNormalizer`, package `openai-whisper` 20231117, no options, both texts, `jiwer` 4.0.0; "we typed the outputs, no recogniser ran". R10: conditions and attributions as listed in the review. R11: one early box; five steps for testing a real system in section 9. R12: reopened on 24 December 2026: Koenecke 2020 (PMC, page reader, quoted sentences and Table 2), Voxtral Realtime Table 3 (page reader, whole table), OpenAI guide, Voxtral TTS (arXiv 2603.25551 v2), Tacotron 2 section 3.2 and FastSpeech 2 (own text extracts). Nemotron, Kirkland and the Tamil pair test dropped.
