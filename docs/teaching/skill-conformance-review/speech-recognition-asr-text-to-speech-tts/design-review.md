# Speech Recognition (ASR) & Text-to-Speech (TTS): design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** One lesson, and a good one: the missing times, the several fair answers and the two written forms do carry both directions. Four things must change first: the transducer trace as printed does not give its own result; neither machine is shown whole before its faults; experiment 1 cannot answer its first question; the news data needs cleaning before experiment 3 means anything.

**Opened by the reviewer.** The author's four scripts; the CTC block of `nlpcv-terms.md`; lines of the author's extracted papers (non-speech, Careless Whisper, normalisation, He, FastSpeech 2, leaderboard, Whisper, Metzger, Sproat). Through tools that summarise: Koenecke 2020 on PMC, Voxtral Realtime table 3, the abstract of 2604.14493, Whisper's current `english.py`; search results on OpenAI's shutdown dates. The canonical chapters (SLP3, 16 and 17) I did not open.

**Run by the reviewer** (processor, under 20 s each; `scratchpad/nlpcv-rev/asr/`): the trace, all path counts, the author's eleven lines, the same normaliser in a second package, counts in the news **training** file. I did not open the news test file.

## The author's six questions

1. **Window rule and one-way CTC instead of three look-aheads.** Right for the waiting. Not enough for "told the times or not": R3.
2. **Experiment 3 without sound.** Acceptable. Both spellings are said alike, so sound adds the same to each; that is the point of part 4. Data: R5.
3. **Experiment 4.** Drop the experiment and its numbers. The writer of the rules also writes the truth, no second human reader is available, and an agent does not count as one. Show eight self-written tokens with rules, outputs and fair readings (R6).
4. **Two faults of a normaliser.** Fair, with file, version and "eleven chosen lines, no rate" beside the table.
5. **Depth of the transducer.** Enough. "The loss is −log of this sum" is all this lesson needs.
6. **Nine sections.** Keep 5 and 6 apart. Split into two sittings (R8).

## Recomputed

- **Transducer: the printed trace is wrong.** The design says going on = 1 − writing. With that rule the total is **0.59616**. The script uses other numbers: after nothing, go on .3 .4 .6; after t, .8 .5 .2; after both, .9 .9 .9. In every state 0.1 is left for writing the *other* sound. With these numbers 0.46899, the α rows and the six placings are right.
- Counts 6 and 5, practice 15 and 10, 5,047,381,560: agree.
- `their / there / theie / ther`, 0.25 each: agrees for this placing of letters in columns.
- 86, 57, 25%; 14, 14, 12%; 78, 44, 0%; `Mill Saint` 0 wrong, `five Mill Street` 1 of 8: agree. (12% is 12.5%: print 12.5%.)
- Practice 6: 75 of 1,000: agrees.

## REQUIRED

**R1. Correct the trace.** Print a small table with three chances per state (go on, write t, write oo) that add to 1, and say that the 0.1 is "the other sound". Keep 0.46899. Generate the page's table from the program, not by hand.

**R2. Show each machine whole first.**
- Section 1 ends with one drawing of a recogniser: wave, mel frames, encoder, writer, text rules. One published system is followed through it with its sizes: Whisper (30 s of sound, mel frames, encoder positions, special tokens, text tokens). Read the sizes in the paper. State what the encoder does in two sentences; now nothing stands between frames and the three ways of writing.
- Section 7 opens with one drawing of a speaking system: text, words, sounds, lengths and melody, mel frames, wave. "See two" goes through it with its shapes: 4 sounds, 82 frames, 80 bands, samples. FastSpeech 2 is the published example.
- Voice Cloning will link to this second drawing for its recall, so keep its five words: text, sounds, lengths, sound picture, wave.
- Whisper also writes time marks as tokens. Say so, or a reader concludes that attention can never give times.

**R3. Experiment 1: separate the two differences.** Rules and networks differ in the model **and** in what they are told. Add one arm: the same one-way network trained with the known times, one name per column.
- Same network, two kinds of teaching: this answers question 1 and makes question 3 (does CTC write late by itself?) a clean comparison.
- One-way against whole-recording CTC answers "does the rest of the recording help". The window rule's curve stays by itself. Never put rule and network on one curve.
- Same care: two learning rates (.002, .005) per network on seed 11, development voices. In all **12 trainings**: 3 arms × 3 seeds, and 3 for the second rate. Processor only, one queue; my estimate from the author's figures is 30 to 50 minutes, not measured.
- **Built in, to be printed:** t and k begin with 60–100 ms of quiet, the same for both. No method can tell them apart before the burst. So the gain between 20 and 160 ms of look-ahead, and its size for t against k, follow from our gap. The page may say "the wait must reach the burst", not "look-ahead of 160 ms is worth it".
- The rule and the floors (commonest name, nearest mean) stand in the same table with a column "told".
- Lab 1 shows 6 clips and the total. Say in every state which of the two a number belongs to.

**R4. Experiment 2: define it before running.** A third of the joins contain a quiet. The order of sounds does not tell where. So "inner boundary" is unclear there.
- Score the **start** of each sound after the first. Split the result: joins with quiet and without.
- Allow an optional quiet between sounds in the rule's path, and treat CTC's blank as "no information", not as quiet. Choose the CTC rule (halfway, or the first column of a name) on development voices.
- Add the times-taught network of R3 and the floor from 20 ms columns alone.
- **Built in:** the rule and that network were taught with the generator's own times and are scored with them; CTC was not. The size of the gap is found. The conclusion is "CTC writes a sound once, somewhere", with FastSpeech 2's 12.47 against 19.68 ms as the evidence from speech. Keep both contrary outcomes.

**R5. Experiment 3: clean the text and the split.**
- The file writes apostrophes in two ways: `it's` in 728 training rows, `it #39;s` in 982. Turn `#39;` back into an apostrophe before counting and before GPT-2 sees anything; otherwise `its/it's` tests a broken sign.
- In 7,600 late training rows 656 (8.6%) share eight words in a row with the counting rows. Leave out test places whose window shares eight words in a row with those rows, and print how many were left out.
- Rare spellings: in 10,000 rows there are 9 `write`, 12 `roll`, 15 `piece`, 16 `knew`. Take the places from the test file plus rows 110,000–119,999 for **every** set by one rule, print n per spelling, and show no percentage below 15 places.
- The counter learned from the same news source, GPT-2 did not; GPT-2 (web pages up to 2017) may have read these articles. Say both: one favours the counter, the other GPT-2. Neither can be removed.
- Twelve sets: chosen by the author from training counts. Say so, list all twelve, drop none after scoring.
- Text before the word stays at 12 words for all methods; the counter sees one word each side. Add that to its row.
- Shown on the page: the word sets, counts, shares. No news text, as the terms file says; row numbers may be saved.

**R6. Replace experiment 4 by a worked table.** Eight self-written tokens: what one rule per class gives, all fair readings, and whether an error changes the fact. Practice 7 uses other tokens. The evidence that rare number errors matter is Sproat and Jaitly's. Delete the labelling and its numbers.

**R7. "The same mistake" is two related ones.** Choosing each column alone puts parts of two answers together (`theie`). Averaging gives a value between them (the flat melody). Write: "Both come from not deciding which answer is meant." Do the same in section 8 and in fact 2. Add at `theie`: "for this placing; a trained network may divide the letters differently, but it cannot make one column depend on another."

**R8. Two sittings, by direction.** First: 1, 2, 3, 4, 5, 6. Second: 7, 8, 9. Marked optional: the full transducer trace (the drawing and one step stay in the route), the two latency tables, experiment 2's details. Practice 1, 3, 5, 6 and 7 are core; 2 needs the trace, so it is not core. Practice 1 must not be a formula lookup: remove the formula for the transducer count from the body or ask for the drawing.

**R9. Name the normaliser exactly.** File `whisper/normalizers/english.py`, class `EnglishTextNormalizer`, package `openai-whisper` 20231117, no options, applied to both texts, words counted with `jiwer` 4.0.0. The copy in `transformers` 5.5.4 gave the same six strings I tried. In the current file `st` still becomes "saint". Do not write "Whisper gets this wrong": no recogniser ran, we typed the outputs. Print that under the table.

**R10. Groups and silence: neutral, with conditions.**
- Koenecke 2020: mean of five companies' systems (Amazon, Apple, Google, IBM, Microsoft), interviews in the United States, 0.35 for Black and 0.19 for white speakers. Add the authors' reading: the gap lies mainly in the sound part, probably too little training audio; the word sequences did not explain it. The error is the system's, never the speakers'. Do not present it as today's rate.
- Metzger: "the accent the study calls standard", in quotation marks or with that attribution, never as our own word; the 9 to 26 points are named pairs in two data sets (OpenSLR83, ALLSTAR), each a mean over the systems; mostly second-language speakers; 2 of 8 sets with a fall over time.
- Barański: 40.3% belongs to files without speech, language fixed to English, no speech detector. Careless Whisper: on average 1.4% of transcriptions, spring 2023; do not read 1.7 against 1.2 as a finding unless the paper tests it.
- Use the word "text over silence" for the first and "invented text" for the second; the second study had speech.

**R11. Nobody listens and no recogniser runs.** Say both in one box, early. Then serve the reader who wants to use one, in part 9: (1) collect about 60 own lines with permission, hard tokens counted by class; (2) write the true text and the rewriting rules first; (3) include silence; (4) look at decisive words apart; (5) for a made voice, people check names, numbers and melody. Link the makers' guides; ship no call to a service that was not run.
- Part 9's table must state for our own clip: lengths and melody are numbers we set; whether it sounds right is unknown.
- "Tacotron 2 is near the recordings": add that these are that study's listeners.

**R12. To read in the original before use.** Koenecke's table; Voxtral table 3 (its "delay" is a least distance between sound and text and leaves out computing, so it is not our total wait; the column is a mean over ten sets); Metzger's venue; Tacotron 2 section 3.2; Voxtral TTS; the 2026 evaluation papers read by a page reader. Drop Nemotron: its paper is inconsistent and one latency table is enough. Drop Kirkland (abstract only) and the Tamil pair test. OpenAI: its pages list `whisper-1` and the `gpt-4o` transcribing models for shutdown on 26 February 2027 in my search as well; reopen at the build, and name the successor as printed there.

## Overlap

- **OCR** keeps CTC in full: five sentences and one drawing here. Its α[j, s] and this α[j, u] differ: say it once, as planned.
- **Audio Synthesis** keeps mel to wave. **Voice Cloning** links here for the recall. **Diarization** keeps who spoke; no sentence on people's voices here.
- "Total wait" equals Source Separation's "total delay" plus the hold time. Say so in the terms file; done.
- The four prerequisites are right: each is used in the first sitting. Causal Language Modeling stays helpful with one sentence of recall in part 4. No published lesson has to change except the "(planned)" links.

## Checked and sound

Voices apart in the three parts; one development part for all settings; both contrary outcomes written; giveaway checks; written and spoken form as the bridge; the wrong time that scores better than the right one; lab 2's separate line "does it change the fact?"; no sound claim; no news text shown; the time estimate for the networks' step count.

## Not checked

Any training or its time; the generator for nine sounds; GPT-2's run; the news test file; the sources in R12.
