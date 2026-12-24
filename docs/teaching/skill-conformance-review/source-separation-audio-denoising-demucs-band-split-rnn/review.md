## Author record

New lesson, 24 December 2026. Nine sections and practice (seven tasks), 13 drawings, 3 labs, 8 programmes and a module of sounds. Decisions, claim ledger, the answers to
the thirteen design-review changes and the fixed run plan are in `research.md` (section 18); what the runs showed is in section 19.

**Checks on the lesson's own production build (Edge)**
- 390, 768 and 1280 px, each with a 16 px and a real 32 px default font: no page overflow, no scrolling equation, no KaTeX error, no console error, no broken word.
  Smallest label 14.4 px. The scan for labels that touch each other, a line or the edge is empty.
- Labs: all 299 states at 390/16 on the final build; every fourth slider step (50 states) at 1280/16 and 390/32. At 390/32 the furthest control is 628 px from its drawing and
  631 px from its result, less than one screen.
- The 768 and 1280 px runs were made one build earlier. After them only the height and one label position of the score lab changed.
- All 13 drawings and 3 labs were looked at at 390/16, 390/32 and 1280/16, the result tables at 390/16.
- Sounds, caught as sent to the device (36 sounds in 12 lab states): peak at most 0.15, first and last sample 0, nothing starts before a click, a new sound closes the one before, Stop closes
  it, and peak and level equal the printed values in all 36. With AudioContext missing, throwing, suspended or failing to make a buffer, every button shows one plain line.
- JavaScript against Python: 36 subtraction states to 4e-14, 65 overlap states to 2e-12. The table agrees with SciPy's `stft` to 1.4e-14; the way back is exact to 1.3e-15.
- Printed outputs equal the output files; the code of practice 7 equals the file that was run. `score.py` refuses empty, unequal, non-finite, complex, text and silent input.
- Practice answers were searched for in the body, outputs, programmes and lab readouts. Practices 1 to 6 were computed again by program.
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs` pass.

**Found and fixed while checking:** a sentence that blamed the poor score with one-band noise partly on a damaged voice (measured: noise left in 69%, voice changed 2%);
"shared cells" had no definition; the short route met "complex mask" and "floor" before their explanation; a limit line through labels; a bar through the word "output".

**Limits**
- **Nobody has listened to any sound.** Statements about how something sounds are credited to a study.
- All sounds are generated and simple; the voices have no words. The kept shares and the ranking of methods hold for these sounds only.
- **The network does not win in general.** In white noise its lead over subtraction is 0.2 to 0.4 dB and 10 to 13 of 20 clips; on both unseen noises it loses.
- The pilots had already scored the same six kinds of sound with other clips. The page says so.
- Runs A, B, C and E were made once. Seeds are fixed; the full repeats were not made. `error_parts.py` replays network scores exactly for two of the six kinds.
- No separation network (Demucs, Band-Split RNN, Conv-TasNet) was run. The torchaudio call is labelled as not run. No two-voice network was trained.
- Boll (1979) and Berouti and others (1979) were not opened; credited through Lu and Loizou (2008).
- Not done: librosa comparison (it refuses the installed NumPy), a rerun with a hop of 160 samples, Firefox, Safari, real phones, a screen reader.

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-sepreview`, port 7355, newer than every source. All 30 ledger hashes match and cover every file in the two topic folders. **Verdict: NOT ACCEPTED (3 blocking).** Scripts and outputs: `scratchpad/closure/sep/`.

### Blocking

1. **"With the same pitch all lines fall together, and the ratio mask does more harm than good" is wrong (source-separation.jsx 96).** The lab directly above shows the opposite at 0 semitones in all five windows: mixture −6.6 dB, after the mask −4.8 dB (8 ms) or −5.3 dB (16 to 128 ms). My own Python table, mask and SI-SDR agree with the page to 2e-12, and the mask makes the score worse in none of the 65 states. The readout branch " The mask made it worse." (SpLabs.jsx 57) can never appear.
   Fix: for example "With the same pitch all lines fall together. The mask then gains less than 2 dB and the result stays at about −5 dB." Remove the dead branch.
2. **"although that noise lay wholly below 3,000 Hz in 14 of the 20 clips" is wrong, and hides a main cause (source-separation.jsx 136).** `noise(..., "band")` adds a faint hiss from 0 to 8,000 Hz. In those 14 clips 0.6% of the noise power lies above 3,000 Hz; that is 0.05 to 0.9 times all the voice's power there in ten clips and more than the voice's in four. The hiss matters. Saved networks, same clips:

   | One-band noise, five networks | Voice power kept above 3,000 Hz, 20 clips | the 14 clips |
   | --- | --- | --- |
   | as published | 11% | 12% |
   | the noise's part above 3,000 Hz removed | 46% | 46% |

   Fix: say that the loud band lay below 3,000 Hz in 14 clips and only a faint hiss reached higher, and that without this hiss the network keeps 46% (or drop the "although" clause). The table row should also say "one band with a faint hiss". The sentences on 69% and 2% are right and can stay.
3. **At 390 px with a 32 px font the line "As played: ..." is more than one screen from controls that change it (SpLabs.jsx 59, 80).** Gap from the furthest control: 1,001 px in the overlap lab, 882 px in the subtraction lab; the screen is 844. The rule counts caption lines. The author's 628 and 631 px leave this line out; those two figures are right for drawing and readout.
   Fix: put `Levels` directly under the controls or the readout and before the key, and shorten it (peak and level once per sound, the 0 dB note elsewhere), then measure again.

### Minor

- Line 89: the power mask is better "by 0.6 and 1.0 dB on average". Unrounded: 0.61 and 1.09, so 1.1.
- Line 103: "scores higher or the same, in all four kinds" holds for the ratio mask from magnitudes. In white noise the best real factor falls from 15.2 to 14.9 dB from 5 to 10 ms, and others fall a little. Name the mask.
- Line 116, bold sentence: name the hiss strength, 0.2. With 0.4 at the same 5 dB, 36% was kept.
- Low-heavy noise: this noise alone would have chosen α = 5, as the output prints. Then the network's lead is 1.0 to 1.1 dB instead of 1.1 to 1.3, still 19 or 20 of 20 clips. Worth half a sentence.
- Overlap lab: at 0 semitones the untouched mixture has −6.6 dB because lines partly cancel. One clause would prevent a puzzle.
- "As played" in the overlap lab leaves the 20 ms play fade out: −26.8 printed, −26.9 measured; −30.5 against −30.6.
- Section 8 table: the four stems of sparse HT Demucs average 9.27, not the printed 9.20 (BS-RoFormer's table prints 9.27). The page says "as the papers print it"; a short note would help.
- LibriMix: the repository's code is MIT. "Names no licence for the result" is right.
- Practice 4 applies the rule of section 3 (silent targets) and practice 6 reuses "20 ms just passes". Both still ask for work, so I do not call them leaks.
- "Attention" in section 8 has no link and is not among the prerequisites.

### Checked and sound

- **Network against subtraction.** `learn_mask.py` and `error_parts.py` rerun: output and CSV identical. Means, leads, clips won and kept shares recomputed from the CSV, and with my own SI-SDR on the rerun weights for white and low-heavy noise: all agree. α was chosen on the 80 training mixtures; 4 lies inside the grid 0 to 8. Finer steps change little (white 9.51 at 4.5, low-heavy 10.61 at 5). Noise frames lie before the voice; overlap-add is exact. By clip the lead in low-heavy noise is spread (19 of 20 on the mean of the runs); in white noise 11 up and 9 down or level, so "hardly a victory" is fair.
- **One-band noise is a limit of the network, not of our scaling.** 1.1% of its inputs lie outside the training range (0.1 to 99.9%); clipping them back changes no mean by more than 0.01 dB. The network already lets half of the loud rows through before the voice starts (mean mask 0.50, against 0.07 and 0.01 for the noises of training). 69% and 2% confirmed.
- **Said before scoring.** The page tells of the earlier trials with the same six kinds directly after the results. No sentence claims an untouched test.
- **Quiet hisses.** 6 and 93%, 35 and 84% recomputed, and all twelve rows; no single clip carries them (largest share 17%, medians 5 and 92%).
- **Limits of a mask.** All rows at 20 ms recomputed from the CSV; `mask_limit.py` rerun, output identical. Power mask ahead in 40 of 40; 128 ms helps in 19, 9, 17, 19 of 20.
- **Hand cases** all recomputed: four cells, Wiener gain, SDR and SI-SDR, both pairings, half the mixture twice, pairs, running sums, complex mask, 41 bands.
- **Published numbers** read on the author's rendered pages of HT Demucs table 1, BS-RoFormer table 2, Band-Split RNN table III, uPIT table II and Conv-TasNet table VII; Conv-TasNet table IV, band schemes, Hybrid Demucs table 3 and ratings, and the 16 kHz note in the text. Replication (7.65, 9.07, 23 MWh) in the paper itself. Reopened: Microsoft's rules, the hearing study, the medical preprint, Demucs, SAM Audio, MSST, MUSDB18-HQ, MoisesDB, LibriMix. "Passed" is claimed for the average only, and the stems are named.
- **Sound.** All six play buttons: one plain line with AudioContext missing, throwing, suspended without an answer, and refused; none when it works. Nothing before a click, one context open at a time, Stop works from another lab, a finished sound closes itself. Peak at most 0.15, first and last sample 0. The page is complete without hearing; statements on how something sounds name a study.
- **Labs.** All 299 states at 1280/16; samples at 390/32 (60), 768/16 and 768/32 (43 each): no wrong readout against my own Python, no overflow, touching label or line through a label, no console error. Gaps at 768/32: at most 738 px; at 1280/16: 239 px.
- **Drawings**: all 13 and the three labs looked at at 390/32 and 1280/16, and the tables. No green; blue, amber, pale, cyan and coral always come with a name, marker or dash.
- **Practices** 1 to 6 solved: right, no second fair answer missing. Practice 7: its functions with the published setting give every number of the shown output.
- **Shorter route** read alone: every term it needs is explained on it. **Overlap**: neighbours are linked, not taught again; the link to Spatial Audio no longer says "(planned)". All eight published links are in the manifest, the other two say "(planned)". `score.py` refuses empty, unequal, missing, text, complex, ragged and silent input. Shown outputs equal the files.

### Not checked

- `subtract_noise.py` was not rerun whole and practice 7's search for its settings was not repeated: the queue did not reach them. Two of the twelve conditions were recomputed exactly.
- Lab sweeps at 390/16 and 1280/32 were stopped in the queue; 390/16 was loaded and its drawings captured only.
- Nobody listened. Firefox, Safari and phones were not tried. Lu and Loizou, MixIT, causal Demucs and the Copyright Office leaflet were searched in the author's text copies only.
- For the coordinator: Audio Sampling (line 480) and Spatial Audio (line 366) still call this lesson "(planned)".

## Corrections

24 December 2026, author, after closure round 1.

**Blocking**
1. The sentence on the same pitch now says: the lines partly cancel (correlation of the two sounds −0.64), the mixture stands at −6.6 dB, the mask gains less than 2 dB and the
   result stays at about −5 dB with every window. The readout branch that could never appear is gone. Every other sentence about a lab was compared with the lab's own values:
   the score lab (half a decibel: 0.49 and 0.53), 7 and 12 semitones, the s in white noise (85 to 36%) and in low-heavy noise (98 to 99%), specks left at each α. No other was wrong.
   "No window helps" became "No window takes them apart", because 8 ms scores 0.5 dB higher.
2. The one-band noise is described with its faint hiss up to 8,000 Hz, in the text, in the rows of both tables and in `data-provenance.md`. `error_parts.py` now removes the noise above
   3,000 Hz and finds 46% kept instead of 11%, the reviewer's numbers.
3. The labs are in a new order: drawing, key, controls, readout, peak and level, play buttons. The level line is shorter. Distances at 390/32 over all 299 states, from every
   control to everything it changes: at most 550 px
   between them, and control and changed thing together span at most 790 px of 844. In the subtraction lab the level line is 556 px away (first given as 478), in the overlap lab 550.

**Opening.** The story of the microphone was inside the closed panel. It is now plain text directly after the route note, before its drawing; section 1 starts from it.

**Minor.** 0.6 and 1.1 dB; the window sentence names the ratio mask from magnitudes; the bold sentence names hiss strength 0.2, with 36% and 98% for 0.4; α = 5 for low-heavy noise
alone, lead 1.0 to 1.1 dB in 19 or 20 clips (part 3 of `error_parts.py`); why the mixture has −6.6 dB; the printed levels include the fade; the note on 9.27 and 9.20; LibriMix code
MIT; "attention" is linked. Practices 4 and 6 are unchanged, as the reviewer did not call them leaks.

**Tests on the final build:** 390/32 and 390/16 with all 299 lab states, 768/32 and 1280/16 with 50 states: no overflow, broken word, KaTeX or console error, touching label
or line through a label. All six play buttons with AudioContext missing, throwing, suspended and failing to make a buffer show one plain line, and none when it works. 36 captured sounds: peak
at most 0.15, first and last sample 0, peak and level as printed. `check:content` and the comma check pass; shown outputs equal the files. Not repeated: 768/16 and 1280/32.

**Note:** `error_parts.py` took 44 s when run directly; the queue had 41 jobs and the program had been expected to need less than 30 s. It used two threads.

## Closure (round 2)

24 December 2026, independent closure reviewer. **ACCEPT.** No blocking defect is open.

**The three blockers**
1. Same pitch: closed. In my dump of the lab's model, all five windows at 0 semitones: mixture −6.59 dB; after the mask −4.82 (8 ms) and −5.32 to −5.34 (16 to 128 ms); gain 1.77 and 1.25 to 1.27 dB; correlation of the two sounds −0.64. "No window takes them apart" is fair beside the 0.5 dB at 8 ms. The sentences on 7 semitones, on the half decibel and on the s and the specks agree with the labs too.
2. One-band noise: closed. Text, both tables and `data-provenance.md` name the faint hiss up to 8,000 Hz. The new parts of `error_parts.py` do what the text says, read line by line; their 11% and 46%, and the leads at α = 4 and 5, equal what my own programs gave in round 1 (11.4%, 46.3%). I did not rerun the shipped program (see below).
3. Control distances at 390/32: closed. All 299 states, gap from each control to everything it changes: overlap lab drawing 497, key 262, readout 176, level line 550; subtraction lab 302, readout 305, level line 556 (the author's 478 is lower than mine); score lab 426 and 430. Largest span of control and result 790 px of 844.

**Opening:** closed. At 1280/16 and 390/32 the microphone text, its drawing and the next paragraph lie outside every closed panel and before section 1, which starts from them.

**Minors of round 1:** all in place. Printed levels equal the levels of the captured sounds (−26.88, −30.32, −30.56; −30.44, −31.70, −31.60). Practices 4 and 6 may stay as they are.

**Sounds:** six buttons. AudioContext missing, throwing, suspended and refused: one plain line under the pressed lab each time. Two buttons pressed 0, 200 and 1,300 ms apart, also across labs, also with only the first or only the second context blocked: the first sound is closed, never two open, and no late line from the first. Peak at most 0.15, ends 0.

**Regression:** 30 of 30 ledger hashes. Overflow 0, no console or KaTeX error, no broken word at 390/32, 390/16, 768/32, 1280/16. Lab states: 299 at 390/32, 60 each at 390/16, 768/32 and 1280/16: no wrong readout, touching label or line through a label. Looked at: all drawings and labs at 390/16; the overlap and subtraction labs and tables of section 6 at 1280/16; both sound labs and two tables at 390/32. The shorter route still stands on its own in the text.

**Minor, left to the author**
- With AudioContext missing, the line in one lab stays when a button of the other lab is pressed, so two equal lines can stand on the page. Harmless.
- The record above gives 478 px for the subtraction lab's level line; I measure 556.

**Correction to round 1:** its "Not checked" says that MixIT was searched in the author's text copy. It was not checked at all, and it is still unchecked.

**Not checked:** `error_parts.py` was not rerun (its job was still far back in the queue, and I withdrew it); 768/16 and 1280/32; 768/32 captures not looked at; the full `subtract_noise.py`; practice 7's search for settings; MixIT; Firefox, Safari and real phones. Nobody listened to the sounds. My build was started with 1.95 GB free, just under the 2 GB asked for.


**Coordinator, 24 December:** the 478 px in the corrections record is replaced by the reviewer's 556. The two equal refusal lines that can show when AudioContext is missing are left as they are.
