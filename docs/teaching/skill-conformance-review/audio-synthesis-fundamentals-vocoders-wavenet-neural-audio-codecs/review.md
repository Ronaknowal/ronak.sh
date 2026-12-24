## Author record

Lesson: Audio Synthesis Fundamentals (Vocoders, WaveNet, Neural Audio Codecs). Revision 1, 24 December 2026. Design review and its ten changes: `design-review.md`; the answers: `research.md`, section 20; run results: section 21.

### What was checked

- **Programmes.** All outputs on the page are complete stdout files. `griffin_lim_clip.py` was rerun after a change to one printed line: CSV and saved wave byte-identical.
- **Practice 8's programme.** Run in full, then its print lines were changed and it was run in full again exactly as printed: CSV byte-identical, output the same apart from Windows line endings.
- **Labs against programmes.** Joined tone, 21 pitches: 1e-16. Scores for 1–16 samples later and 1–20 dB quieter: 1e-13. Stored Griffin-Lim wave: 2e-4 dB. Codec, 2 sounds × 8 settings: within 0.1 dB (codebooks rounded to 8 bits). The noise in the score lab is the page's own fixed draw, not one of the programme's.
- **Pages.** Edge at 390, 768 and 1,280 px, each with 16 and 32 px type: no overflow, broken words, formula errors or console errors; smallest label 14.4 px. All 165 lab states at 390 px, both type sizes; 45 at 1,280 px.
- **Defect found late and fixed.** The label −30 in the two-by-two drawing was clipped at 768 and 1,280 px with 32 px type. Checked again at 768 px after the fix.
- **Sounds.** 24 presses caught in the browser: none before a click, one at a time, peak at most 0.15, both ends 0, Stop works. The printed peaks and levels agree with the buffers to 0.1 dB.
- **Practice answers** searched for in the body, programmes, outputs and all lab readouts. Practice 3 was changed because the codec lab showed its answers. What remains is chance equality of numbers with another meaning (0.81).
- **Links.** Four section anchors compared with the headings of the target lessons; a link to a level-3 heading, which has no anchor, was corrected.
- `npm run check:content` passed; no stray commas in JSX text.

### Honest limits

- Nobody listened to any sound. All sounds were measured; statements about hearing come from cited papers.
- No neural network was trained or run. WaveNet, HiFi-GAN and neural codecs are explained by hand steps and by published figures.
- All sounds are generated and far simpler than speech. The k-means codec is tested on clips from the generator it was fitted to.
- Griffin and Lim (1984) was not opened; the guarantee is proved on the page and also tested. BigVGAN is quoted only through Vocos's table.
- Paper figures were read in text extracted from the PDFs or on the arXiv pages.
- The page's codec lab uses codebooks rounded to 8 bits per number and agrees with the programme to 0.1 dB.
- Checked in Microsoft Edge only, headless, on one computer.

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-synthreview`, port 7352, newer than every topic source. All 35 ledger hashes match. **Verdict: NOT ACCEPTED (3 blocking).** Scripts and pictures: `<scratchpad>/closure/synth/`.

### Blocking

1. **All ten program outputs lose their line breaks on the page** (audio-synthesis.jsx 46, 68, 88, 126, 160, 198, 232, 246, 278, 390). The text stands bare between `<Output>` and `</Output>`, and JSX joins such lines with one space and drops their indentation. In the browser every output block holds 0 line breaks: every table and round-by-round trace is one running paragraph, for example "waits for 10 ms of sound 160 samples: mean SNR per run". The source text equals the stdout files, so a comparison of sources passes. Fix: `{` + a template string + `}` as in spatial-audio.jsx line 92 (generator: `synth/gen.py`, template). Then compare the text of each rendered `pre` with its stdout file, and look at all ten at 390, 768 and 1,280 px, because wide tables will now wrap.
2. **The joining rule is stated too generally, and practice 5's answer is wrong for the lesson's own frames** (line 61 "In general, for a hop of H samples"; 342 to 344). |cos(π f H / f_s)| holds only while two frames reach the midpoint. With the 25 ms window and a 5 ms hop, four do. Measured with my own code and equal to the sum over four frames:

   | 5 ms hop, 25 ms window | page | measured |
   | --- | --- | --- |
   | 1,200 Hz | 1 | 1.00 |
   | 1,240 Hz | 0.81 | **0.67** |
   | 1,250 Hz | 0.71 | **0.53** |
   | 1,300 Hz | 0 | 0.00 |

   A learner who checks with `joined()` from `join_frames.py` gets the right-hand column. The page's values are right only for windows of at most 15 ms (measured at 10 and 12.5 ms). Also, "All three are better" is false: the first stays at 1. Fix: at line 61 say that the rule holds when only two frames reach the midpoint, as here with 25 ms and 10 ms. In practice 5 either state a window short enough for both hops (for example 12.5 ms) or give 0.67 and 0.53 and say that four frames meet. Write "the other two are better, neither is right".
3. **A refused sound gives no message at any of the five play buttons** (AfLabs.jsx 19 to 27, buttons at 31 and 49). With AudioContext missing or throwing, a click changes nothing on the page and leaves an uncaught error. When it stays suspended, nothing is shown and no sound comes. The style `.afun-note` ("One line under the buttons when a sound does not start") exists in the CSS, but no component uses it. Fix: catch the error, check after `resume()` and a short wait that the context runs, and show one plain line beside each group of buttons. Clear it on the next success.

### Minor

- **Score lab, line 126:** "Spectral difference: 0.07 dB" is printed without its floor, while line 292 says that such a score cannot be compared with anything. Print "(floor −40 dB)".
- **Mel search.** The new measure is fair, and the poor bands do not affect the result: with 2,000 rounds in place of 200 the worst ratio falls from 33 to 4.6 and from 73 to 14, and no gap moves by more than 0.1 dB. But line 144 speaks only of see-two, and "a few very quiet bands" does not fit the second clip (0.048%, 0.7% of the bands, from 18 dB below the loudest). Add that clip in one clause. The author record above says only "a change to one printed line"; name the first figures, 33 and 73 times, and the reason there, as research.md section 21 does.
- **Lines 123 to 141:** the gap with mel sizes depends on which of the many fitting answers the search returns. An exact non-negative least-squares fit of the same mel table gives −11.5 dB and correlation 0.945 on see-two with the true angles (second clip −9.5 dB, 0.909), against −20.5 dB and 0.994 on the page. One sentence would say so. The conclusion stands.
- **Line 141:** in the mel runs "the gap never rose" is counted against the mel sizes, while the gap printed is against the true sizes. Say which. (In my six mel runs neither rose.)
- **Line 144:** "The valleys between the harmonics are filled in" is right for the two rows named, but in the same column the row at 2,440 Hz falls from 2 dB to almost nothing. Say "these valleys".
- **Line 295:** BS.1534-3 asks for two low-pass versions, 3.5 and 7 kHz. The page names one.
- **data-provenance.md:** the stored second clip has a 20 ms fade at its end, which is not mentioned, and the lab differs from the program by up to 0.13 dB, not 0.1. The author record's 165 lab states are 159 distinct ones.
- **Section 3's bridge to WaveNet** (listeners' 3.94 against 4.51, "How does a network write a wave?") stands inside a part marked deeper, so the shorter route misses it. Move it out.
- **Practices 5 and 7 and the route:** practice 7 needs section 7, which the shorter route skips. Say so there.

### Checked and sound

- **Two by two, own transform code:** 121 centred frames, exact inverse (2e-16), smallest window weight 0.86, so no fault at the ends. Six runs per clip repeated the page's gaps and correlations. Correlation is negative in 28 of 40 runs. Even at the best shift it reaches only 0.33 to 0.46. The page says what a small gap does not promise.
- **Guarantee:** the three steps and the five conditions are right, also for a clip with ends. Counts from the CSV: 0 of 40, 7 of 10, 4 of 10.
- **Programs:** all ten rerun; output and every CSV that they write are identical, practice 8 included (−0.21 dB, 12 of 60; by clip average 4 of 20).
- **By hand:** look-back, mu-law, loss and slopes, judge and size loss, residual stages, bit rates, delays, shifted sine. K-means codec from the CSV: 2.4 to 7.6 dB, 14.3 / 4.7 / 2.9 dB by band, no stage worse in 60. Practices 1 to 4 and 6 to 8 solved; no answer is given away.
- **Sources:** WaveNet, Parallel WaveNet, Tacotron 2, HiFi-GAN, EnCodec, DAC, Mimi and BS.1534 in the paper texts; Vocos table 2, Flow2GAN v2, Voxtral, Qwen3-TTS, the IETF draft, the Commission and Aalto pages opened online. All figures agree. No unsourced claim about how something sounds.
- **Sounds when allowed:** none before a click, one at a time, peak at most 0.15, both ends 0.
- **Labs and layout:** all 159 states at 390 px with 32 px type; 59 at each of 768/32, 1,280/32, 1,280/16 and 390/16. No clipped or overlapping label, no page overflow, no console error, smallest label 14.4 px, largest control gap 713 px of 844. The two-by-two drawing at 1,280 px with 32 px type is whole, and the closing links are right. No green.
- **Overlap:** codebooks, tokens and the transform are linked, not taught again. All section anchors exist; planned lessons are marked.

### Not checked

- Nobody listened. Only Edge, headless. ZipCodec was read in the author's text copy. Practice answers were looked at as pictures at 390/32 (1 to 7) and 1,280/16 (7 and 8), the rest in the source. Pictures at 390 px with 16 px type were scanned by script, not looked at.

## Corrections (after closure round 1)

24 December 2026. Every blocking and minor point was changed.

1. **Outputs.** The generator now writes each output as a template string. All eleven rendered outputs (ten, and a new one in practice 5) are compared in the browser with their stdout files. My stylesheet also wrapped long output lines, which broke table rows; that rule is gone, so outputs keep their columns and scroll inside the block where they do not fit, as elsewhere on the site. The print lines of eight programmes were shortened; no output line is longer than 77 characters. Only names and layout changed: every CSV is byte-identical to the one reviewed, except that `score_wave.csv` calls two copies by shorter names.
2. **Joining rule.** Section 2 now gives its condition: only two frames reach the halfway point (25 ms window, next centres 15 ms away). Practice 5 keeps the lesson's 25 ms window, so a learner can check it with `joined()`: 1.00, 0.67 and 0.53 at a 5 ms hop, with the sum over four frames written out and a short programme with its output. "The other two are better, and neither is right."
3. **Refused sound.** One line beside the buttons of each lab. Tested with AudioContext missing, throwing and staying suspended at all five buttons: the line appears, no page error, no context left open; the next sound that starts clears every line.
4. **Opening.** The story is a plain paragraph after the route note, before the first drawing.

Minor points: floor printed in the score lab; the second clip's mel misfit and "these valleys" in section 3; which gap "never rose"; one paragraph on another answer to the same mel table, from my own exact non-negative least-squares run; two low-pass versions in MUSHRA; the fade and the 0.13 dB in `data-provenance.md`; the bridge from Griffin-Lim to WaveNet now opens section 4; practice 7 and the route note say that it needs section 7.

**Corrections to the author record above.** The "change to one printed line" was a change of measure: the first output gave the worst ratio of found to wanted power, 33 times on see-two and 73 times on the second clip. It came from a few quiet bands that the search leaves behind, so the programme now prints the total misfit and the share of bands more than 1 dB off (research.md, section 21). The 165 lab states are 159 distinct ones. The codec lab differs from the programme by up to 0.13 dB by the reviewer's measurement (0.10 in mine).

**Retest.** Edge at 390/32, 390/16, 768/32 and 1,280/16: all eleven outputs equal their files; at 1,280 px none scrolls, at the other three sizes all scroll inside their block with the columns whole. No page overflow, clipped label, formula error or console error; 45 lab states at each size. `npm run check:content` passes. Not repeated: every lab state (159) and 1,280 px with 32 px type.

## Closure (round 2)

24 December 2026. Independent recheck of the corrections, on a fresh build of my own. **ACCEPT.** The three blocking points and the hidden opening are closed, and nothing that worked before was broken.

### The changed places

1. **Outputs.** The rendered text of all eleven outputs equals, line by line, what the programmes printed in my own reruns; nine also equal their shipped stdout files (the two practice outputs have no file). I looked at each at 390/16, 390/32 and 1,280/16. At 1,280/16 none scrolls sideways. At 390 px the first columns name each row, a line cut at the edge and a light shade there show that more follows, and the block takes keyboard focus. In `score_wave.py` at 390/32 only the names are visible before scrolling, which is enough to follow a row.
2. **Joining rule.** The condition (two frames only) is stated and right. The printed `shorter_hop.py`, run as shown with the shipped `joined()`, gives 1.00, 0.67, 0.53 and 0.00 for 1,300 Hz. With the window length stated there is one fair answer.
3. **Sound.** Missing, throwing and suspended at all five buttons: the line appears in the right lab, 12 px under the button, after about 0.1 s (1.6 to 1.7 s when suspended). No page error, no context left open, and the next sound that starts clears the line. Thirty quick presses never left more than one sound open. Peak 0.15, ends 0.
4. **Opening and route.** The story stands outside closed panels, before the first drawing, and leads into section 1. The Griffin-Lim to WaveNet bridge opens section 4. The route note and the heading of practice 7 name section 7.
5. **Minor points.** The other fitting answer to the mel table (-11.5 dB and 0.95; -9.5 dB and 0.91) agrees with my round 1 run (0.945 and 0.909). MUSHRA has both low-pass versions. The floor is printed in the score lab. The second clip's misfit is on the page.
6. **Claims about sound.** None about our own sounds; listening results are credited to their papers.

### Regression

All 35 ledger hashes match. All eleven programmes rerun with the printed output, and all CSV files are identical. In the programmes I compared with round 1, only print lines and two shorter copy names changed. No page overflow, clipped drawing label, formula error or console error at 390/32, 390/16, 768/32 and 1,280/16. 59 lab states at each of 390/32, 390/16 and 1,280/16 without a fault; largest control distance 713 of 844 px.

### Minor

- `griffin_lim_tiny.py` output is taller than its block at every size. At 1,280/16 and 390/16 the cut falls on an empty line, so nothing shows that three more lines follow (300 and 200 random starts). The first of them is repeated in the text below. Removing one round per start, or a word in the text, would help.
- `audio-synthesis-reader.css` still has the comment "Programme output wraps instead of scrolling sideways" without a rule.
- The Corrections say that all eleven outputs were compared with stdout files; only nine files exist. The other two are right by my run.

### Not checked

The full set of 159 lab states and 1,280 px with 32 px type (both done in round 1), lab states at 768/32, a real phone, a screen reader, any browser other than Edge, and how anything sounds.


**Coordinator, 24 December:** the text now points to the last lines of the tiny Griffin-Lim output; the stale CSS comment is gone. Correction to the record: nine of the eleven outputs have a shipped file; the two practice outputs do not and were confirmed by the reviewer's run.
