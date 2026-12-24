# Voice Cloning & Speaker Adaptation (VALL-E, OpenVoice, XTTS): design review record

## Design review (24 December 2026)

**Verdict: CHANGES REQUIRED.** The question "where does the voice enter?" orders the three named systems well, and permission comes first. No part works as a guide to copying a real person or passing a check. But the comparison of ways lacks its strongest simple method and gives some ways more information than others, the lookup carries VALL-E's name too closely, the judge measures what two of the ways fit, and XTTS, a system in the title, sits in an optional part.

**Opened by the reviewer.** The author's hand script; the Speaker lesson's voice generator and the paragraph on copied voices; extracted text of VALL-E (tables 2, 5, 6), OpenVoice section 3, ASVspoof 5 section 4, and lines of Jia, Arik and Barrington. Through tools that summarise: XTTS, ASVspoof 5, Article 50, and search results on the EU, FTC and Danish items. The canonical chapter (SLP3, 17) I did not open.

**Run by the reviewer** (processor, 10 s; `scratchpad/nlpcv-rev/voice/t.py`): four ways of guessing a voice, on formants only, 160 system voices and 2,000 new ones from the generator's own settings, each heard vowel measured with 2% noise.

## The author's eight questions

1. **No trained sequence model.** Agreed. The count table shows the real mechanism: the same table, another continuation. A small trained model would add cost and no new idea. Condition: R1.
2. **Pilot.** Approved, with the pass marks in R7.
3. **Nine rows.** The page shows seven after R2: average voice; shift; vector; conditional guess; lookup; whole table; true table through the renderer. The voice itself becomes a line, not a row.
4. **Aimed copies.** The right limit, with R5.
5. **Speaker lesson.** Its paragraph on the bank case stays there. One sentence and a link.
6. **The mark by hand.** Cut. One sentence says what a mark is; AudioSeal is the source.
7. **Prerequisite 3.** Its page and its terms exist now. Use them as they stand.
8. **Gap in the module.** Real; for the coordinator. This lesson stays with voices.

## Recomputed

- Guess 540, 564, 575 Hz; count table 0.70 and 3/4; 1,800 codes; cosines 0.93, 0.73, 0.83, 0.99; detector 15%: agree (copy B against the sample is 0.835; print 0.83 or 0.835, not 0.84).
- Section 4: the factor is 1.1205, o becomes 639 Hz, and the miss against 581 is **58** Hz, not 57. The rest agrees.
- VALL-E's tables 2, 5 and 6 as cited: agree. In the extracted text the columns of tables 2 and 6 are shuffled; the author's page image settles table 6, and table 2 needs the same check.
- XTTS English table and 0.5852 to 0.7166: agree.

My run, error over all 18 formants in percent:

| Heard | Average | One factor | Heard entries only | Conditional guess |
| --- | --- | --- | --- | --- |
| 1 vowel, once | 8.0 | 4.1 | 7.3 | 3.7 |
| 3 vowels, once | 8.0 | 3.7 | 5.8 | 2.8 |
| 6 vowels, once | 8.0 | 3.6 | 2.0 | 1.8 |
| 6 vowels, 30 times | 8.0 | 3.6 | 0.4 | 0.4 |

## REQUIRED

**R1. Do not call the lookup "Sample in front".** In section 3 those words mean codes before a sequence model. In E1 they mean a weighted mean of the sample's own pieces. A learner will read E1 as a test of VALL-E's idea. Call the arm **"pieces of the sample"**, in tables, labs and program.
- Question (a) becomes: "At 3 s, are the sample's own pieces nearer than a vector?" No sentence carries the answer over to VALL-E.
- Section 3 rests on the count table and on VALL-E's table 5: score 0.585 with, 0.236 without the sample for the first model, words equally right (5.9). Say that the second model still saw the sample in both rows.

**R2. Add the strongest simple rival: the conditional guess.** From the 160 system voices take mean and covariance of the vowel table; given the vowels heard, compute the expected rest (one linear solve; shrink the covariance, since 240 numbers from 160 voices need it; choose the shrinkage on development voices). In my run it is best or equal at every amount. It is also the honest form of "a guess from a small sample", the main idea of the lesson.
- Drop "Nearest voice" and "Average voice, sample's pitch" to the program's output.
- **Equal information.** Lookup, whole table and the conditional guess are told which vowel is where; shift and vector are not. Put this in a column of the table. Compare whole table with the conditional guess (both told) and shift with vector (both not told). Question (b) therefore uses the first pair.
- **Built in, to be said:** the generator gives each vowel its own habit, independent of the others. So whole-table steps win as soon as every vowel has been heard. The crossing depends mostly on how many of six vowels a sample holds: report that count for 1, 3, 10 and 60 s. Six vowels are far fewer than the sounds of a language.
- Section 4 speaks of changing "only the vector". No row does that. Either cite Arik for it, or say that the conditional guess plays that part. No extra arm.
- Lab A offers 60 s for all ways, but E1 plans 60 s for one question only. Compute all ways at all four lengths.

**R3. The voice judge can be fooled in our favour.** It uses mean and spread of 40 mel bands. "Vector" is fitted on the same 80 numbers and "Shift" on the same long-term average. Other voices for fitting do not cure that.
- E1's main result is the distance to the true table. The voice score is second, and stands beside it.
- Add a second, different measurement: the usual pitch and the first two formant peaks per vowel, read from the finished sound with the known vowel row. No new judge, just a table of misses in percent.
- If distance and score order the ways differently, that is a result for section 6.
- All copies share one renderer, one pitch rule and the average voice's timing. So no way **can** copy speed; say so in section 5 before E3.

**R4. "Same words" means "right sounds".** The judge separates six vowels, hiss and pause. Call it that. 10 texts of 12 sounds give 120 sounds per case, enough with voices resampled. Add the floor: the same sounds scored against another text. The average voice does well by construction, as the design says; print this sentence beside the table and not in a note.

**R5. The door (E4, Lab C): keep it a warning.**
- Report copies pooled, by length of sample only. No ranking of ways by how many get in; the page's point needs none.
- One set of copies, made before the door exists; the program has no loop between door and copy. Keep the sentence on why we stop.
- ASVspoof: write "about 5%" and "much higher under attack; about 32% read from the figure". Do not name the strongest attack or say how attackers prepared, beyond "some were tuned".
- The section's conclusion comes first: a voice score is no proof that the person is speaking; use a second way.
- Lab C opens at the development threshold. Its line under the picture says "Moving the threshold also turns the owner away", in every state in which that is true; compute it.

**R6. Permission as a part of the mechanism.** It stands in section 1; good. Make it work: Mara's written permission (texts, one year, who, marking, withdrawal, deletion) appears there as a short card, and sections 4 and 7 return to it: one stored model per voice means one thing to delete; a sample in front is personal data for as long as it is kept. The page links papers and public advice, not model weights, model pages or cloning tools; those stay named in the evidence table without a link.
- State the limit of our programs truthfully: "They make their own voices and have no option for a sound file."

**R7. Pilot, approved.** One minute, 10 voices, seed 8901. Pass marks, fixed now: the true table through the renderer is accepted for at least 9 of 10 voices at the 1% threshold; wrong sounds on true voices at most 10%. Repairs only as listed. If the renderer fails twice, take the tables-only road the design names. The ways are not compared.

**R8. The three systems, whole and in order.** Each gets one drawing with the same four boxes (what goes in; where the voice enters; what makes the sound; what the sample must bring), in the first-pass route:
- VALL-E: sounds of the sample's text and of the new text, then the sample's codes; first codebook step by step, books 2 to 8 by a second model. One unmarked sentence for the second model.
- OpenVoice: a base voice speaks; a converter takes the base voice's colour out and puts the sample's in. Words, rhythm and accent come from the base voice.
- XTTS: 32 vectors for the sequence model **and** a speaker vector for the decoder. Not optional: it is in the title and shows that two doors can be open at once.
- Missing without ASR & TTS: how text becomes sounds and how long each lasts. Give a four-line recall with one drawing ("text, sounds, lengths, picture of the sound, wave") instead of two sentences.

**R9. What can go.** The mark by hand; Lab B, which has six states and reads better as one figure with six columns; bootstrap details; "speed × 0.7 and × 1.4" as two rows (keep 1.4). Two labs remain (A and C). Eight sections are fine if 7 stays short.

**R10. Practice.** Practice 3 repeats the section's table with other counts: let the sample's first sound be ambiguous there. Practice 4 can only be solved if the reader knows which ways are told the vowels; R2's column gives that. Practice 7 must not ask what the body states ("no mark is not proof"); ask for the next step after a flagged call. Practice 2's answer is 18 sounds; keep it off the page.

**R11. Law and advice.** Neutral and dated, as planned; four rows at most.
- EU: Article 50 applies since 2 August 2026; older systems had until 2 December 2026 to mark their output. One law firm's page gives another date, so quote the EUR-Lex text of Article 111(4) after reading it. The service page I saw does not give the dates.
- Denmark: reports say the bill was introduced on 8 October 2026 (L 49) and not adopted in anything I found. Recheck or leave out.
- FTC: I found the pages of 2023 and 2024, not one of 18 November 2026. Give its address, or use the older ones.
- "We give no legal advice" once, and "legal is not the same as permitted by the speaker" stays.

**R12. To read in the original before use.** VALL-E table 2 on the page image; XTTS tables (units: errors in percent, likeness as cosine); ASVspoof 5 figure 1 and the best detectors (a page reader gave 8.61% for the best closed entry; "below 15%" needs its table); Carbonneau in full; Barrington's 80%; the AudioSeal advice; Qwen3-TTS and VoxCPM2, else at most one sentence marked "abstract only"; OpenAI's page; FCC, FBI and FTC pages. "No-Shot TTS" stays out unless read in full.

## Overlap

Speaker Diarization owns vectors, trials, thresholds and the bank case; Audio Synthesis owns codecs and vocoders; Speech Emotion owns emotion. The borders hold. All four prerequisites stay: each is used in the first-pass route. Music Generation sends its question about voices here. ASR & TTS, when written, takes over the recall in R8. No published lesson has to change.

## Checked and sound

Generated voices only and no upload; system, judges, development and test voices apart; settings chosen per length for every row; E2's room share and its two targets; built-in and found kept apart with a text for each outcome; base-rate case; no hearing needed; practice 8 with two requests to refuse.

## Not checked

The renderer, the judges, any of E1 to E4 or their time; the sources in R12; the copy rules of any provider.
