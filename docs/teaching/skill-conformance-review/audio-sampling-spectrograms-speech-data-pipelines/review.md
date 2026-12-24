## Author record

New lesson, 23 December 2026. Twelve sections, seven practice tasks, 16 drawings, 4 labs, 4 short sounds, 9 programmes on the page.
Design decisions, claim ledger and the answer to each design-review finding are in `research.md` (section 16).

**Checks run on the lesson's own production build**
- 390, 768 and 1280 px, each with a 16 px and a real 32 px default font: no page overflow, no scrolling equation, no KaTeX error, no
  console error, no overlapping or cut labels. Smallest label 14.4 px. No word broken inside at 390 px with either font.
- Labs: all combinations of FoldLab, MelLab and LabelLab controls, and every 9th slider step or finer in ColumnLab, at 390/32 and
  1280/16: no NaN or undefined, no overlap. At 390/32 the span from controls to the end of the result is 507 to 586 px, within one screen;
  the whole lab from drawing to controls is 535 to 738 px.
- Every drawing and lab was looked at in screenshots at 390/16 and 1280/16, and most again at 390/32.
- The four audio files load and play in the browser (1.2, 2.4, 1.2, 1.2 s). All links to lesson files answer.
- All nine programmes were run again at the end; every saved output came back byte for byte.
- The page's JavaScript model agrees with the Python programmes (strongest bins, largest mel value, height gaps, filtered level).
- Practice numbers were searched for in the body, programme outputs and notes: none found.
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs` pass.

**Found and fixed while checking:** labels touching in three drawings; a sample drawing and phase text that did not match what was drawn;
MelLab opening on its null case; wrong labels marked in a colour close to that of "t"; a sentence that called the wrong hop
nearly invisible in a short clip (it costs six frames there, the same as the wrong centre); an unsourced remark on where mu-law is used, removed.

**Limits**
- No recording of a real person. Everything shown and measured is generated sound, and the page says so.
- librosa 0.11.0 and torchaudio 2.6.0 were run. librosa 1.x was not; its changelog was read. Whisper's settings come from its paper
  and source, not from a run.
- The mismatch experiment is small (18 generated speakers, five seeds). Its sizes are not claimed for real speech.
- Nobody has listened to the clips. That they sound like "see two" rests on how they were made; the hum and hiss levels were measured.
- Playing a tone in FoldLab was not checked by ear either.

## Closure (round 1), 23 December 2026

Independent reviewer; no lesson file was edited. Own build `dist-audioreview`, 19:25, made from the sources whose hashes are in the ledger proposal. **Verdict: NOT ACCEPTED (2 blocking).**
Section 9, on which later lessons rely, is right and may be cited as it stands.

### Blocking

1. **FoldLab, "Play the samples" (AsLabs.jsx 28 and 54): the learner still hears the tone the page says is gone.** The button puts the samples in a buffer at 8,000 per second, and the
   browser raises it to the device rate with a crude interpolation that leaves mirror tones. Measured in Edge by rendering the lab's own buffer at 48,000 per second:
   | Setting, 8,000 per second | Sent to the loudspeaker |
   | --- | --- |
   | tone 5,000 (opening state) | 3,000 Hz at -20.6 dB **and 5,000 Hz at -29.3 dB** |
   | tone 3,000 ("found where it belongs") | the same two tones |
   | tone 3,900 or 4,100 | 3,900 and 4,100 Hz at almost equal level (-23.7, -24.6), a beating pair |
   At 16,000, 7,800 Hz comes with 8,200 Hz at almost equal level. The page asks the reader to listen to both versions, so the sound contradicts readout and text. Fix: synthesise what ideal playback
   gives, a cosine at `found` hertz, at `audio.sampleRate`, for both buttons; treat the tone exactly at the limit by name. Then render the output again and check that one tone is left. The four files are not affected.
2. **Hop against window: the page never says that the hop must be short compared with the window, and ColumnLab shows the damage without a word (audio-sampling.jsx 124 to 126, 168, 188; AsLabs.jsx 88).**
   With a 5 ms window and the fixed 10 ms hop, half of all samples are never read. The "ee" then shows about five broad stripes in 0.25 s (column power swings by 6 to 9 dB; at 25 ms it changes smoothly by 2 dB).
   They are not pulses of the voice, which come about 120 times a second: 100 columns a second fold them to about 20. Line 168 sends the reader to this state and mentions only the lost harmonics;
   line 173 then says that single pulses appear as stripes, which is true at the 2 ms hop there and false here. "The hop sets how often you look" gives no lower bound on looking. Fix: in section 5 or 7
   say that windows must overlap, commonly with a hop of half a window or less, or sound is skipped; in section 6 name the stripes at 5 ms as an effect of the 10 ms hop. Section 12's exact
   way back needs the same condition (every sample under some non-zero window).

### Minor (fix in the same round)

- Section 8 table, Whisper, Bands 80 (line 231): the installed source also ships 128 bands, used by large-v3. Say "80, or 128 in large-v3".
- Section 8 table: "pre-emphasis" is used in the first pass and explained only in section 12; "Povey" is never explained. Add a link and three words. Kaldi's filters also start at 20 Hz, not 0.
- Line 308, "silence is a low number such as −5": in this page's own features the quiet parts lie near −2.7 and exact zeros give −6. Use those numbers.
- Same error, opposite words: `label_frames.py` prints "136.4 ms late", LabelLab says "136.3 ms ahead of the sound". Say in both that the noted time is too large.
- LabelLab counts 120 frames for the correct clock; the text says 121 centred frames. Say that the frame on the very end is left out.
- RoutesFigure (AsFigures.jsx 145, 149) says "as recorded"; nothing was recorded. "Before, 16,000 per second".
- Line 29 calls "oo" a low vowel. In phonetics "ee" and "oo" are both high vowels. "A bright vowel ... a darker vowel".
- Line 292: the 10 ms step of the Montreal Forced Aligner is in arXiv 2406.19363, which the page does not list; the guide it links is cited for something else. Add the paper and "by default".
- Practice 1: "small enough to go unnoticed by ear" has no source. Say "may".
- Spectrogram drawing: marks A, C and D stand beside their sounds without a pointer, A on the quiet part. Add arrows as for B and E. "Root mean square" in the section 4 output is not explained.
- WindowFigure: each panel has its own 0 dB; say so by the scale.

### Checked and sound

- **Section 9.** A click moved sample by sample through librosa 0.11.0 and torch 2.6.0, eight settings (N/W/H 400/400/160, 512/400/160, 1024/400/160, 512/320/128, 2048/2048/512, 1024/1024/256, and odd 511/400, 512/401):
  centred 0 and uncentred N/2 in every one, including N longer than W; odd differences cost half a sample. Both frame-count formulas hold. Kaldi: 199.5 and 79.5 samples with or without padding to 512, 118 and 120 frames.
  Frame 20 is at 0.2000 and 0.2125 s.
- **Mathematics:** folding, dB, 6.02Q + 1.76, both mel formulas, 0.733, 17 dB, the hand column, the ruler, mu-law, drift. Library defaults read from the installed signatures; Whisper's from its installed source.
- **Programmes:** all nine rerun, output identical (three with an existing NumPy 2.3.5); the page shows the files' text exactly. `mismatch.py` was also run seed by seed: identical. Rewritten WAV and CSV files are byte-identical. `ready.py` too, and its broken variant gives 97 frames, click in column 63, border check still green, as stated.
- **Mismatch experiment:** speakers disjoint, scaling from training only, paired changes, every sentence agrees with the table; limits and the stopped 30-speaker design are stated.
- **Practice:** all seven solved independently; answers right, no second fair answer that the solutions exclude, no answer found in body, drawings, outputs or lab states.
- **Labs:** 1,446 states at each of 390/32, 768/32, 1280/16: no overlap, label outside, page overflow, bad value or console error. Every number of FoldLab, ColumnLab (1,271 states), MelLab and LabelLab recomputed separately: no mismatch. Largest gap from control to drawing or readout 349 px. Extreme states looked at.
- **Drawings** looked at one by one at the three sizes: no defect beyond the minors. Smallest label 14.4 px. Only code blocks scroll sideways (known shared follow-up).
- **Sounds, by measurement; nobody has listened, this reviewer included.** All 16 bits, mono, peak 0.44 to 0.45, no clipped sample, both ends in faint noise (under 0.011), so no click there.
  | Clip | Rate, length | Level | Content |
  | --- | --- | --- | --- |
  | see-two | 16,000, 1.2 s | -20.2 dB | s 4.7 to 7.5 kHz; pitch 126 falling to 97 Hz |
  | wrong header | 8,000, 2.4 s | -20.2 dB | every frequency halved |
  | every second sample | 8,000, 1.2 s | -20.2 dB | s at 0.5 to 3.3 kHz, same level |
  | filtered first | 8,000, 1.2 s | -20.9 dB | s at the level of the background; vowels unchanged |
  | practice | 24,000, 0.986 s | -20.6 dB | as its labels say |
  Lab tones: peak 0.15, about -19.5 dB, faded in and out. No clip or button is much louder than the rest. Nothing played on load or while scrolling; all players use preload none and no autoplay.
- **No real recording** in files, outputs or numbers; all sounds come out of the programmes byte for byte, and the refused corpus is not named in shipped files.
- **First pass, sections 1 to 11,** read as a beginner: order holds apart from the terms listed above. Blueprint outcomes, visual, practice and misconceptions are covered.
- **Sources:** formant table (values and secondary status), librosa changelog (first 100,000 characters), the speech processing book and arXiv 2406.19363 opened and in agreement; the other links answer, except that the 1937 paper's publisher refuses scripts. No word-for-word quote seen.
- 35 ledger hashes match and cover every shipped file. CSS braces balance; the comma scan is clean.

**Not checked:** listening; librosa 1.x; browsers other than Edge; the live sound output (the rendering used the browser's offline audio path); the full text of Jurafsky and Martin, the MIT slides, the forced-aligner guide and the Whisper paper.

Evidence: scratchpad/closure/audio (scripts, logs, screenshots).

## Corrections (closure round 1)

Author, 23 December 2026. Each finding was checked first; both blocking ones and all twelve minors were right. None was rejected.

**Blocking**
1. **FoldLab sound.** Both buttons now compute one cosine at `audio.sampleRate`, so the browser converts nothing: "Play the tone" at the tone, "Play the samples" at the frequency found. Same peak,
   0.15. The text says that the button plays the one clean tone an ideal player would make, not the raw samples. At exactly the limit the readout says that the samples do not fix the level and that both
   buttons play that frequency. All 308 outputs were rendered at 48,000 per second (77 tones, two rates, two buttons): the right tone every time, always at -16.5 dB, and the next strongest frequency
   below -165 dB. Nobody has listened.
2. **Hop and window.** Section 5 gives the rule (hop short compared with the window, commonly half or less) and what is lost otherwise. Section 6 names the broad stripes at 5 ms as made by the hop, with their
   count: about 120 pulses against 100 columns gives about 20 per second. ColumnLab says which share of the samples is never read when the window is under 10 ms. Section 7 says why its own
   stripes, at a 2 ms hop, are real. Measured in the page's model: the power of the "ee" swings by 8.7 dB in 4 inner peaks at 5 ms, 2.1 dB at 20 ms, and has no such peak at 25 ms.
   Section 12 states the condition for the way back: every sample under some window where it is not 0, which depends on shape and hop. Checked with `inverse`: Hann with a hop of 399 of 400 is exact
   to 1e-12; with a hop of 400 one sample per frame is lost.

**Minors:** Whisper "80; 128 in large-v3" (the installed source has the 128-band table, the model's published settings name it); Povey and pre-emphasis explained under the table, new row for the lowest
frequency (Kaldi 20 Hz); silence near -2.6 and exact zeros -6 (measured); "too large" and "too small" for noted times in LabelLab, section 10, practice 5 and `label_frames.py`; the 120 frames explained;
"before" for "as recorded"; "bright" and "darker" vowel; aligner step "by default" from its options page, paper section 2.1 read and added; "may not notice"; arrows for A, C and D; root mean square
explained; "strongest cell of each picture" in the window drawing.

**Every sentence about what is seen or heard was compared with the lab, drawing or measured signal.** Two more were wrong and are fixed: section 3 told the reader to move past the limit although the lab opens
past it; section 8 explained large formula gaps by harmonics only, but for the "s" the largest gap (24.9 dB) sits at the lower edge of the hiss. "Every 8.3 ms" is now "about".

**Checks on a new build, port 7308:** all four labs swept with every slider step at 390/32, 768/32 and 1280/16, 422 states each: no overlap, no bad value, no console error, no page overflow. Changed
drawings and labs looked at. No word broken inside at 390 px. The four files play. `label_frames.py` rerun; only the three reworded lines of its output changed. `check:content` and the comma scan pass. The five anchors
named by the coordinator are unchanged.

## Closure (round 2), 23 December 2026

**Verdict: ACCEPT.** Both round 1 blocking defects are fixed, the twelve minors are fixed, and no regression was found. Own fresh build, port 7324. The sounds were measured, not listened to.

**FoldLab.** Both buttons were pressed at all 77 slider values and both sample rates, on a 48,000 and a 44,100 device (308 plays each), and the buffer was rendered. Every play holds one tone at the expected frequency; everything else is below -109 dB. The level is -19.5 dB and the peak 0.15 every time, the first and last samples are 0, and the ramps are smooth. This includes 200 and 7,800 Hz and the limit. The slider starts at 200 Hz and moves by 100, so no tone at 0 or below 200 Hz can be reached. The text says honestly that the button plays the tone an ideal player would make. Nothing plays by itself.

**The hop rule.** 100 columns per second is exact. The generated pitch falls from 128 to 112 Hz, so 120 pulses and 20 repeats per second are fair averages. At 5 ms the column power in the "ee" swings by 8.7 dB, with inner peaks at columns 41, 45, 50 and 56; at 25 ms there are no inner peaks. With 400/160 every sample away from the ends lies in two or three windows.
Own way-back script, Hann window: at 400/160 centred, no sample has zero weight, the smallest weight is 0.857, the largest error is 2e-16, and the first and last samples return. At hop 400, one sample per frame is lost (48). Uncentred, the first sample and the last 80 are lost. This agrees with section 12.

**ColumnLab.** All 7,260 pairs of column and window at 390/32, 768/32 and 1280/16: the same text at each size, no overlap, overflow, bad value or console error. Times, labels, strongest frequency and the share never read were recomputed, with 0 mismatches (50, 40, 30, 20, 10% at 5 to 9 ms, then no sentence). The other three labs were swept again too.

**Minors and sources.** The large-v3 settings give 128 bands, N 400, hop 160. The aligner's options page gives a default frame shift of 10 ms. The Povey window equals Hann to the power 0.85 (difference 5e-16). The largest formula gap for the "s" is 24.9 dB, in the HTK band 4,270 to 4,589 Hz against the Slaney band 4,008 to 4,327 Hz, so at the lower edge of the hiss, as the text says. Quiet cells have a median of -2.65; exact zeros give -6. The reworded sentences, the new arrows and the drawing keys were read and looked at.

**Regressions looked for.** 35 of 35 hashes match and cover every shipped file. All 16 section ids are present and no link within the page is dead. `label_frames.py` reproduces its saved output, which equals the page. The comma scan is clean. No new sentence gives a practice answer away, and nothing in the new text of sections 1 to 11 needs a later section, except the pre-emphasis formula, which is linked.

**Minor, optional.** Section 3 says "Play the samples" plays a tone "below the limit". With the slider exactly on 4,000 Hz it plays the limit itself; the lab's own sentence there says so.

**Not checked.** Nobody has listened. The other eight programmes were not rerun, because their files are unchanged since round 1. The new sources were read through a page reader that returned the values only.

## After acceptance (coordinator, 23 December 2026)

- Section 3: "below the limit" became "no higher than the limit", because the slider can sit exactly on it. Wording only.

## After acceptance: sound buttons (2026-12-24)

Coordinator's change, prompted by the Audio Classification review. In `AsLabs.jsx`, starting a sound file or tone now stops every other sound, and the tone buttons show one plain line when the browser does not play sound; `audio-sampling-reader.css` gained two rules for that line. No teaching text, number or drawing changed. Tested in Edge: one sound at a time at 390/16 and 1280/16; the line with `AudioContext` missing, throwing and suspended at 390/32 and 1280/16; no overflow, no page errors. Nobody has listened to the sounds. Not independently reviewed.
