## Author record

New lesson, 24 December 2026. Nine sections in two sittings, eight practice tasks, 11 drawings, 3 labs, 13 programs. No sound file is shipped: the third lab makes its sound in the page.
Design, sources and the answer to each of the twelve design changes are in `research.md` (section 13); settings were frozen by hash in `freeze.txt` before any test score. All eight frozen programs are unchanged since then.

**Order of work**
1. Dry run of all programs on tiny parts with seeds 900 to 902. It found two faults (a speed test that crashed on few clips; an empty list in `score_namers.py`), both fixed before the freeze.
2. Giveaway checks on the development part, no repair needed: loudness 84.0% errors, time since quiet 96.7%, always one sound 89.4%, commonest string of that length 91.2%.
3. Speed test, seed 900, time only: 50 steps in 4.4 to 6.6 s with one thread. It stopped before it had timed 2 and 4 threads (a bug in the timing code, fixed); one thread was frozen.
4. Freeze, then the runs: 12 trainings (about 31 minutes together), window rule, words of equal sound, scores, starts of sounds.
5. After the scores: `look_closer.py` and `where_ctc_writes.py`. They change no score. Page, README and program text say that they were written afterwards.

**Results, and which went against the plan**
- *Against:* look-ahead does not help the window rule. 17.3% at 0 ms; +0.5 points at 20 ms (range −0.3 to +1.3), +3.0 to +4.1 at 40 to 160 ms. The gain that the design called "built in" does not exist: once the burst is heard, the quiet lies in the past. The rule also calls most frames of t and k quiet (792 said, 353 written). Lab 1 and section 3 now say "waiting is worth what the future holds"; the published figures for real speech stand beside it in the unmarked route.
- *Against:* CTC told only the order beats its twin told the times, 1.0% to 4.3% (3 of 3 seeds, 39 of 40 voices). Cause not studied; one possible reason is named as such.
- *Against:* the one-way CTC network does not write late (middle −77 ms for seven sounds, 0 ms for t and k).
- *Partly against:* CTC finds the starts of sounds as well as the methods told the times when no quiet lies before them (21.4 against 19.3 and 21.7 ms), and much worse after a pause (59.3 against 17.5 ms). The planned sentence "CTC writes a sound once, somewhere" was dropped, because the network writes most names over several columns. The page blames the reading rule for borders, and shows the second rule on development voices.
- *As hoped:* GPT-2 94.0% with no following word, 99.1% with one, 99.5% with twelve; the counter with both neighbours 91.1%.

**Checks run on the lesson's own fast build**
- Edge, 390/16, 390/32, 768/32, 1280/16: no page overflow, scrolling equation, KaTeX error or raw formula sign, and no overlapping or cut label. Smallest label 14.4 px.
- Lab states: 477 at 390/16 (all choices, every slider step of each slider, with the other slider at its start or one of its ends). The other sizes used every fourth or sixth step. Two sentences were changed after the last browser run; the page was built again, not looked at again. This sweep found a NaN in one wave outline (rounding at the last sample); fixed, and 390/16 was repeated on the rebuilt page with every third step (219 states, no error).
- All drawings and labs were looked at at 390/16 and 390/32, tables at 390/16. At 390/32 the third lab's drawing and controls together are 880 px high, slightly more than one screen; at 768/32 1,187 px.
- Sound: nothing before a click; a second click stops the first sound; Stop stops. `Audio` missing, `play` throwing, `play` refused, and a broken file: the plain line appears each time. A sound that never starts gets the line after 1.5 s (added last).
- JavaScript against Python: 33 lines of the counting lab and 400 random pairs, same counts and same number of marked words; the transducer grid agrees with `by_hand.py`.
- From the shipped answer files, with a second program: all nine network rates, the nearest mean, the window rule at its chosen settings, and all twelve means of the start test agree.
- The six outputs on the page equal the saved files. `stretch.py`, shown but not shipped, was run as printed.
- Practices 1 and 2 were solved by brute force, 5 with the program of section 5, the others by hand.
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs`: no complaint.

**Limits, said on the page**
- Artificial sounds, no real recogniser, no real speaking system, nobody listened. No result is carried over to speech.
- GPT-2 may have read the news items. The counter learned from the same source. Nobody checked the writers' own slips.
- The twelve word pairs, eight tokens and eleven lines were chosen by the author. They give no rate.

**Not checked, or known only in part**
- The lesson was not tried by a reader, with a screen reader, on a phone, or in a browser other than Edge.
- Koenecke 2020 was read through a page reader at PMC in the first pass; when it was to be opened again during the build, the site showed only a browser check, and a request to another archive was not permitted. So the page says only that the recordings were matched, not by which properties. The venue of Metzger and others was not found.
- The delay table of Voxtral Realtime and the win rates of Voxtral TTS were read through a page reader, not in the PDF.
- Three starts per network; the ranges cover the choice of voices, not the choice of starts.

**Links others could gain:** Voice Cloning (recall text, sounds, lengths, sound picture, wave: section 7), Audio Synthesis (its "planned" mention of this lesson), Speech Emotion (melody: section 8), Speaker Diarization (word error rate per speaker: section 6), OCR (CTC on sound: section 2).

## Closure (round 1)

**Verdict: NOT ACCEPTED.** Independent reviewer, 24 December 2026; no lesson file was edited. Own fast build `dist-asrreview`, port 7385, started 10:41:36, newer than every topic source. Line numbers without a file name are in `src/learn/data/topics/speech-text.jsx`.

The numbers are sound: every printed rate, count and mean that I recomputed agrees. Four defects block. Two of them are conclusions that the lesson's own saved answers do not support. All are local; no new training is needed.

### Blocking

1. **"Look-ahead did not help" and "There was nothing to gain" are contradicted by the lab above them (lines 117 to 121).** Lab 1, hold time 1 frame: 23.2% without look-ahead, **18.9% with 20 ms**. Recomputed from the saved weights: -4.3 points (95% over voices -6.0 to -2.8), 33 voices better, 5 worse. At holds of 6 to 8 frames most look-aheads are also slightly better (up to -0.8). The printed result (+0.5; +3.0 to +4.1) is true only at the chosen hold of 2 frames, and the text does not say so. A reader who tries hold 1 sees the opposite of the sentence.
   "Nothing after a sound tells anything about it" leaves out the later frames of the *same* sound. The reason in the first bullet is offered, not tested, and not true at hold 1. The second bullet (t and k taken for quiet) is supported: at 40 ms the rule makes 107 more errors than without look-ahead, and 101 more t and k are missed or misnamed.
   Fix: say "at the best hold time, 2 frames". Name the exception: with hold 1, 20 ms of look-ahead takes 23.2% to 18.9%. A possible reading, to be marked as untested: later frames of the same sound steady the name, which holding does more cheaply (17.3% after 22.5 ms against 18.9% after 32.5 ms). Change the first bullet to "nothing after the *end* of a sound". With this the lab earns its place: two ways to wait, and which one is cheaper here.
2. **"CTC did well: 21.4 ms, about the same as the methods that had learned the times" is an accident of averaging (line 326; also line 328 and the drawing at line 325).** The same `lengths.csv`, split by kind of sound, starts without a quiet before them:

   | | other seven (1,434): mean, middle, within 20 ms | t and k (412): mean, middle, within 20 ms |
   | --- | --- | --- |
   | network told the times | 5.4, 5.2, 100% | 67.5, 66.8, 0% |
   | window rule, 160 ms | 7.6, 3.1, 94% | 70.4, 75.1, 11% |
   | CTC, whole clip | 19.6, 16.8, 60% | 27.7, 27.4, 23% |

   For vowels, hisses and m, CTC is off by 3.6 times as much as its twin. For t and k the methods told the times miss the built-in quiet opening and are far worse. The two differences cancel. Over all 1,846 starts the middle miss is 19.5 ms for CTC, 6.9 for the network and 4.2 for the rule. The page tells a learner who needs lengths that CTC is as good except around pauses.
   Fix: show the split (a small table, or two rows more per method), rewrite lines 326 to 328 from it, and say that the split was made after the scores were seen. The strong sentence in line 328 stays true. "Around pauses" does not cover it.
3. **Bullets are cut in half at 390 px with 32 px text.** The plain lists have `padding-left: 0` with outside markers; the left half of each bullet lies outside the screen (seen at the "Window / Look-ahead" list). Whole at 390/16. Cause: `speech-text-reader.css` gives padding only to `ol` (last rule). Fix: `.spt-lesson ul:not(.spt-key) { padding-left: 1.2em; }`, without touching `.spt-table ul`; look at every plain list at 390/32, practice 8 and the endings included.
4. **Practice 6 is answered in the body.** "What do you ask for?" has the answer "both rates, the number of speakers behind each". Line 271: "Report the rate for each group of speakers you serve, with the number of speakers." The check at line 277 repeats it: "the rate for each group of callers, with the number of callers". Fix: keep line 271, replace the check, and ask in practice 6 for something the body does not say, such as why the supplier could lower the overall rate without helping group Y, or what 100 words can show.

### Minor (same round)

- Line 32: practices "1, 3, 5, 6 and 7 need only the parts that are not marked". 4 and 8 need no marked part either, and the heading of 4 says "core". Only 2 needs one. Say also that 7 and 8 belong to the second sitting.
- Line 242: with one or more following words GPT-2 also reads the written signs (a comma or full stop after the word, or on the next word); a listener has none, and the counter drops them. In 83 of the 877 places a sign is attached to the hidden word itself. Say so. I did not measure its effect.
- Lines 60, 97, 181, 252: links with anchors to the OCR lesson. The anchors exist now, but that lesson has no accepted review. Drop the anchors, or let the coordinator confirm them at integration.
- Line 98: the first heading of "The three writers" is empty; at 390/32 every card starts with a lone ":". Use "Question". The heading "Does an error change the fact?" becomes "fact?:" there.
- Line 325: the drawing does not explain its short bars (95% over the 40 voices).
- Line 286: "every reading that a careful reader could give" is too much: "ten after two" and "March fourth" are missing, and the rule's own "March four" is not listed as fair or unfair. Write "the main fair readings". Practice 7: "a pound fifty" is fair, and the solution's rule refuses it.
- Line 329: the 50 clips were made by the older speaking network, not recorded (FastSpeech 2, section on durations). "On speech" should be "on made speech".
- Line 270: in one of the two sets with a reliable fall (OpenSLR83) the paper says that the newest four systems widened the gap again, to its historical average. Add half a sentence. Line 454: the paper is on arXiv as 2610.17761 (found by search, not opened there).
- Line 169: the reason offered for the twin's errors can be supported from the saved answers: 457 of its 462 errors in three runs concern t or k. Still no proof of the cause.
- `window_rule.py`: the ridge strength chosen is the smallest of the five for four of the five look-aheads. A quiet score lowered by a constant chosen on the development part takes the rule from 17.3% to 15.7%; the order of the methods and the result at 40 to 160 ms stay. Worth a clause beside "best setting".

### Checked and sound

- **Order of work.** All eight program hashes and the section 6 hash of `freeze.txt` agree (that hash includes the heading line of section 7). Result files are later than the freeze. `look_closer.py` and `where_ctc_writes.py` are disclosed as later work beside their outputs. All 38 ledger hashes agree and no file is left out.
- **Rates, with my own edit distance and backtrace:** 3,568 test sounds; nearest mean 45.9%, window rule 17.3, 17.8, 20.3, 21.4, 21.2%, all nine networks, means 4.3, 1.0 and 0.6%, differences -3.3 and -0.4, voices 39 to 1 and 20 to 5, all ranges within 0.1. The page says that ranges draw the voices again and that there are three starts.
- **CTC against its twin:** same network, data, steps, two learning rates on one start, four hold times and choice of the best pass; the same decoding. Scope and "we did not test why" stand beside the result.
- **Timing:** -80, 4, -77 and 0 ms with their middle halves; starts 21.4 and 59.3 ms, all ten means. "Several columns" agrees with drawing and output.
- **By hand:** 5,047,381,560; 15, 10 and 5; the grid, 0.63 and 0.469; practice 2 by listing (0.0972, 0.1296, 0.189, sum 0.4158); weights 1.5, 0.5 and 3; practice 3; practice 5 with the real normaliser (1 and 0 of 9); 82 frames, 13,120 samples. Practices 1, 3, 4, 5, 7 and 8 are not given away.
- **Words of equal sound:** 53 places read with their text (48 at random, all five that GPT-2 misses with 12 words). 52 keys are right; one is a writer's slip ("part of it's company"), which the page allows for. No news text is shipped.
- **Labs:** 399 states at 390/16 (all 240 of lab 1, all 33 of lab 2, 126 of lab 3), 141 at 390/32, 111 at 768/32 and 111 at 1280/16, compared with my own rules: no wrong number, overlap, cut label or NaN. The longest line in lab 3, 145 frames, fits exactly.
- **Control distances**, to every drawing, word list, readout and note: largest 708 px at 390/32 and 508 px at 768/32, below one screen of 844. The 946 px from "Rewrite both" to the two typed lines does not count: that control does not change them.
- **Sound:** nothing before a click; a second click stops the first; Stop stops. Missing, throwing, refused and broken: the plain line appears. A sound that never starts: no line at 0.9 s, the line at 1.9 s. All controls work by keyboard with a visible outline.
- **Page:** no overflow, scrolling equation, console error, green or hidden table row at the four sizes; smallest label 14.4 px. Drawings and tables looked at at 390/16, 390/32 and 1280/16. The opening story is open text. The six output blocks from saved files equal them, line breaks included. `check:content` and the comma script: no complaint.
- **Sources, in the papers' text:** Voxtral Realtime table 3, licence and languages; Voxtral TTS (0.63 against 0.33, 60.8%, 12.5 frames, licence); Tacotron 2; FastSpeech 2; Open ASR Leaderboard (34th, 7.40, 7.44, 2,730 against 146); Barański; Careless Whisper; He; Sproat and Jaitly; vowel signs; Whisper; Metzger. OpenAI's guide confirms the date and the recommendation.
- **Koenecke 2020:** PMC showed me a browser check too. Search results with the abstract and Stanford's report support 0.35 and 0.19, the five companies, all five systems and the listening part as the cause. The wording is careful and blames no speaker.
- Voice Cloning is not in the manifest, so "planned" is right.

### Not checked

- The effect of written signs on GPT-2: the job was still behind more than 50 others, so I withdrew it. GPT-2 and the trainings were not run again.
- Koenecke's speaker and snippet counts (73, 42, 2,141) and interview years, in the original.
- The 768/32 pictures by eye (by script only); every plain list at 390/32 (four tried, the cut bullet seen in one, same style for all); a screen reader; a phone; how anything sounds.

## Corrections

Author, 24 December 2026, after closure round 1. No training and no new test score for the frozen programs; their eight hashes still agree with `freeze.txt`. Two programs are new: `waits_by_hold.py` and `starts_by_kind.py`. Program text, README and page say that they were written after the scores had been seen. Two sentences of the author record above are replaced by points 1 and 2.

**Blocking**
1. **Look-ahead.** Section 3 now begins with a hold of one frame, where both ways to wait help: 23.2% to 18.9% by 20 ms of look-ahead, 23.2% to 17.3% by one more frame of holding, compared at their waits (32.5 and 22.5 ms). "Did not help" is said only of the best hold time, two frames; from five frames on the changes are below one point. The first reason says "after the *end* of a sound" and is marked as untested. The task above the lab asks the reader for exactly this comparison. `waits_by_hold.py` prints the change at every hold time, and −4.3 (−6.0 to −2.8; 33 voices better, 5 worse) at hold 1. The two printed looks stand in an optional part. Readiness and the sentence on the whole-clip network follow. Practice 3 already treated the two waits apart and is unchanged.
   Found on the way: with a lower score for quiet, chosen on the development voices separately for each look-ahead, the rates are 15.7, 15.5, 17.6, 18.6 and 16.3%. So part of the loss was the rule's bias towards quiet: at 160 ms it falls from +4.0 to +0.6. There is still no clear gain. The page gives 15.7 and 16.3.
2. **Starts of sounds.** The drawing now shows t and k apart from the other seven instead of two means. A table gives the mean of all and the four parts (each kind, directly and after a quiet). The text says that the methods told the times are far better on seven sounds and worse on t and k, that the means 19.3, 21.7 and 21.4 hide this, that we first read them as equal, and that the split came after the scores. The last sentence no longer limits the harm to pauses. `starts_by_kind.py` prints means, ranges, middles, shares within 20 ms and each run; in all three runs both directions hold, with and without a quiet. The numbers agree with the reviewer's table.
3. **Bullets.** Plain `ul` has 1.2em of left padding, not the keys or table cards. All 12 plain lists were photographed and looked at at 390/16 and 390/32, practice 8 and the endings included: every bullet and number is whole.
4. **Practice 6** now asks for something the body does not say: how many words of group Y explain a lower overall rate with unchanged groups (40 of 2,000), which of two improvements the overall rate prefers (the one for the group served better, 5.7 against 6.0%), and what 100 words of two callers can show. The check of section 6 now asks what a speech detector can break. The advice in the body stays.

**Minor**
- Route note: tasks 1 to 6 belong to the first sitting, 7 and 8 to the second; only 2 needs an optional part.
- Written signs read by GPT-2: disclosed, with 83 of 877 places (counted again). Not measured: the run without signs was put in the queue, still stood behind about 20 live jobs of others after a quarter of an hour, and was withdrawn rather than waited for. The page says that it was not measured.
- Links to the OCR lesson have no anchors. First heading of "The three writers": "Question". The last heading of the reading table is "What an error does", without a question mark.
- The drawing's key explains the short bars.
- Reading table: "the main fair readings"; "ten after two" and "March fourth" added, "March four" listed as fair. Practice 7 accepts "a pound fifty", and its rule counts "a" as one.
- FastSpeech 2: the 50 clips are called made speech. OpenSLR83: the newer widening is told. Metzger and others: arXiv 2610.17761, abstract page opened (first version, 13 October 2026); what we read is the copy on an author's page, and both are linked.
- The twin's errors: 457 of 462 concern t or k, "support, not proof".
- Edge of the settings: page and README say that the rule chose the smallest of five ridge strengths for four look-aheads, and whom a wider grid could help.
- From the notes of 24 December: 52.2% is now called a property of the test (12 of 23 spellings).

**Checked after the last change, on a new fast build**
- Edge, 390/16, 390/32, 768/32, 1280/16: no page overflow, scrolling equation, cut or overlapping label, NaN or console error. Lab states: 477 (all choices and slider steps), 276, 219 and 219. The new drawing and table were looked at at all four sizes or as cards, the lists as said above.
- Sound: nothing before a click, a second click stops the first sound, Stop stops; for a missing, throwing, refused or broken sound the plain line appears.
- The eight printed outputs from saved files equal them, line breaks included. Frozen hashes agree. `check:content` and the comma script: no complaint. Practice 6 was solved by program.
- Voice Cloning is still not in the manifest, so it stays "planned". The server is stopped and the build folder deleted.

**Still open:** the effect of written signs on GPT-2; everything under "Not checked" in the author record and in the closure.

## Closure (round 2)

Independent reviewer, 24 December 2026, on a new fast build. **ACCEPT.** All four blocking defects of round 1 are repaired, and no regression was found.

**The four blockers**
1. **Look-ahead (lines 115 to 121).** Repaired. Recomputed from the saved weights with own edit distance: hold 1, 20 ms of look-ahead, −4.3 points (−6.0 to −2.8; 33 voices better, 5 worse); hold 2, +0.5, +3.0, +4.1, +4.0; every other cell of the table in `waits_by_hold.py` agrees. The task above the lab, the lab's own numbers, the text, the whole-clip sentence, practice 3 and the readiness text say the same thing. The reason is marked as not tested.
2. **Starts of sounds (section 8).** Repaired. All means, middles, shares within 20 ms, run means and ranges recomputed from `lengths.csv`; drawing, key, table and text agree with them. The text says that the split came after the means.
3. **Bullets.** Repaired: the ten bulleted lists and two numbered lists looked at at 390/16 and 390/32 (of long lists, the part that fits one screen); markers whole.
4. **Practice 6 and the check of section 6.** Repaired. Solved anew: 7.5%, 5%, 30%; y = 40 is the only answer; 5.7 against 6.0%. No second fair answer, and no answer given away elsewhere.

**Minors of round 1**: all repaired or disclosed. arXiv 2610.17761 opened: title, authors, first version of 13 October 2026, 16 systems and 8 sets agree.

**New minors (none blocks)**
- Line 120: the correction for quiet is told for 0 and 160 ms only. Recomputed on a wider grid (0 to 1.5, hold 1 to 8): 15.7, 15.5, 17.6, 18.6, 16.3%. Against 0 ms the loss stays at 40 ms (+1.9, 0.8 to 3.0) and 80 ms (+2.9, 1.3 to 4.5); at 160 ms it is +0.6 (−1.0 to 2.0). The sentence is true, says "part", and all five stand in the optional part, but the text alone lets the cause look more complete than it is. The two chosen holds of six frames also go unmentioned. Suggested: "At 40 and 80 ms, 2 to 3 points of loss stay, so this is not the whole reason."
- Line 271: the effect of the signs can be bounded from the saved answers. In the 780 places of the 23 spellings with no sign on the hidden word: counter 91.9, GPT-2 93.8 without and 99.1% with one following word. In the 709 with none on the next word either: 91.7, 93.9, 99.4%. So signs on these two words do not explain the lead there. (Signs elsewhere in the text are still read.) The present caution is not wrong; this sentence could replace "we did not measure". GPT-2 also reads signs before the hidden word, with no following word too.
- Line 304 (check of section 6): its first part, that soft speech can be cut off, stands in the paragraph just above; "for whom" and "would the rate show it" are new.

**Also checked:** 42 ledger hashes and 8 frozen program hashes; 399, 141, 111 and 111 lab states at 390/16, 390/32, 1280/16 and 768/32 against own rules, none wrong; no page overflow, cut or overlapping label, NaN, green, "Show all" or console error; eight saved outputs on the page equal to their files; changed drawing and tables looked at at 390/16, 390/32 and 1280/16; gaps from a control to what it changes at most 708 px (390/32) and 458 px (768/32); one sound at a time, Stop, the plain line for a stuck, missing, throwing, refused and broken sound; keyboard; no claim about how anything sounds.

**Not checked:** GPT-2 run again without signs; trainings; Koenecke's original; pictures at 768/32 by eye; a real phone, a screen reader, sound by ear.


**Coordinator, 24 December:** the three minors of round 2 applied: the 40 and 80 ms sentence, and the effect of written signs bounded from the saved answers (`written_signs.py`, recomputed by the coordinator; 711 places where the reviewer counted 709, with the same shares). The section 6 check was left as it is.
