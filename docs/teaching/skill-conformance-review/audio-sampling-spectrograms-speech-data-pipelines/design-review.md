# Audio Sampling, Spectrograms & Speech Data Pipelines: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The opening question, hand traces, overlap decisions and overall ladder are strong. The 13 dB figure is wrong as a description, the mismatch result needs its missing condition, and everything that used the real recording must be redone.

**Opened by the reviewer:** Jurafsky and Martin ch. 15 (text of the PDF, sections 15.5 to 15.6 by keyword and heading; order there: sampling, windowing, DFT, mel and log, then MFCC); Müller's STFT padding page; the librosa changelog for 1.0.0, 1.0.1 and 1.1.0, and PyPI. **Read:** `synth.py`, `e1`, `e2`, `e3s`, `e4`, `e5`, `e6`, results r0 to r4, `s.png`. **Run:** scripts `au_check.py`, `au2.py`, `au_height1.py` in the scratchpad's `nlpcv-rev` folder (librosa 0.11.0, torchaudio 2.6.0). **Not checked:** the resampling, window-length and inversion results were read in code but not rerun; librosa 1.x was not run; MIT lectures 21 and 22 were not opened.

### Points decided

1. **Generated sound only.** It does teach what this lesson needs: voicing (evenly spaced harmonics), resonances, the noise of /s/ above 4 kHz, a burst, silence, and folding. The clip has both a burst and a harmonic stack, so §7's figure can use it. See items 1 and 2.
2. **Order.** Put mel **before** frame time: 7 window length, 8 mel, 9 when is column m, 10 labels. Mel changes the rows and needs only §5 and §6; the two time sections then sit together and return to the opening question. It also matches J&M, where mel follows the DFT directly. §5 needs one line now: "these frames are centred, so column m is at mH/f_s; section 9 shows the other choice", because §6 already reads a time axis.
3. **Labs.** Four, if MelLab changes (item 6). FoldLab, ColumnLab and LabelLab each answer one question.
4. **Frame time.** The window centre is right and is now the module rule. "N, not W" is right for librosa and torch, wrong for Kaldi (item 3).
5. **librosa versions.** The newest release is 1.1.0 (14 December 2026), not 1.0.0 (item 7).

### REQUIRED

1. **Remove the recording everywhere.** The §7 figure, the quiet-recording example in §2, "real page clip" in ColumnLab, the decision in record section 3 and the "real clip" row go. These numbers also came from it and must be remeasured on generated sound: the 8-bit figures (15 codes, 13.2 and 32.6 dB), the zero against reflect padding result, and the padding statistics (−5.03 to −7.50). For the quiet example, scale the generated clip down.
2. **Give the clip a quiet noise floor, and state its limits.** Its silences are exact zeros. Then 37% of mel cells sit on the numeric floor, silence looks like missing data, and zero and reflect padding cannot differ at the ends. Add seeded noise, as the mismatch experiment already does (0.003), and rerun every number taken from the clip. State once, where the clip is introduced, what it cannot show: differences between real voices, sounds that blend into their neighbours, room and microphone effects, and boundaries on which people disagree. Say that the labels are exact only because we made the sound.
3. **Frame-time rule.** I located the centre of frame 10 by moving one click through the signal (H = 160):

   | Call | Centre minus mH, samples |
   | --- | --- |
   | librosa or torch, centred, N = 400 or 512 with W = 400 | 0 |
   | librosa or torch, uncentred, N = W = 400 | 200 = N/2 |
   | librosa or torch, uncentred, N = 512, W = 400 | 256 = N/2 |
   | Kaldi `snip_edges=True`, 25 ms window padded to 512 | 200 = W/2 (199.5 measured: its window is symmetric) |
   | Kaldi `snip_edges=False` | 80 = H/2, so t = (m + ½)H/f_s |

   Kaldi pads after the window, not around it. Using N/2 there puts every label 3.5 ms out. Write the rule as "find where the library puts the window; its centre is the time", with this table, and correct record section 2. Quotable number: **frame 20 at 16 kHz with N = W = 400, H = 160 is at 0.2000 s centred and 0.2125 s uncentred.** `librosa.frames_to_time(20, sr=16000, hop_length=160)` gives the first; adding `n_fft=400` gives the second.
4. **Drop "a median gap of 13.3 dB".** I reproduced 13.27, but it averages in the 37% of cells where both libraries sit on the 1e-10 floor and so agree by construction. Without them the median is 18.6 dB. Replace it with the split:
   - *Filter height alone* is a fixed offset for each band, whatever the sound: 13.5 dB in the lowest HTK band to 24.2 dB in the highest (15.7 to 24.7 with the Slaney formula). Within a band it did not vary at all. It follows from the formula 2 / (upper edge − lower edge), so the reader can work one out by hand.
   - *Formula alone* has a median near 0 dB but is not a fixed offset: the bands sit at different frequencies, so the gap depends on the sound (5th to 95th percentile −7.5 to +7.4 dB on noise).

   This is the better lesson: one setting is a known scale, the other is a different measurement.
5. **Mismatch experiment: add the height-only row and correct the reading.** The splits are speaker-disjoint, speakers are redrawn for each seed and scaling uses training data only, so the design is sound. My rerun of the author's code, five seeds:

   | Features given at test | Mean accuracy | Range | Paired change |
   | --- | --- | --- | --- |
   | matched | 0.849 | 0.837 to 0.876 | |
   | height only | 0.519 | 0.450 to 0.673 | −0.330 (−0.426 to −0.164) |
   | height and formula | 0.453 | 0.385 to 0.627 | −0.396 |
   | both changed, **model retrained on them** | 0.850 | 0.836 to 0.877 | +0.001 |

   - Height carries most of the loss. With height changed, 63 to 85% of frames are called silence.
   - The page may not say that the formula does not matter. Alone it moved nothing, but on top of height it lowered accuracy in all five seeds.
   - Add the retrained row. It shows that neither setting is better; only the disagreement costs.
   - **Explain the 0.849.** The closure and silence are the same generated signal under two names, so no model can separate them. Closure is 11 to 15% of test frames and its recall is 1 to 3%. With the two merged, accuracy is 0.976. Merge them (six labels), or say this beside the table.
   - Report changes as paired by seed, with the range named as a range over five seeds.
   - Allowed claim: "a mismatch raises no error, and in this generated test it cost this much". No size may be given or implied for real speech. Mention that normalising each clip's bands, which many systems do, removes a fixed offset.
   - With one thread a seed took about 7 s here, so `speech_pipeline.py` can run all five. Set the thread count in the script.
6. **MelLab.** One control now ties formula and height together, which hides the finding of items 4 and 5. Give each its own two-way switch, and change the question to "Which setting makes two libraries disagree, and by how much in each band?". Show the triangles and the per-band gap in dB. Null case: both settings equal gives zero everywhere. If this does not fit, cut the lab and let the drawing carry it.
7. **State library versions truthfully.** Say "run with librosa 0.11.0 and torchaudio 2.6.0". The changelog lists no change to `stft`, `melspectrogram` or `filters.mel` defaults in 1.0.0, 1.0.1 or 1.1.0, so the page may say "the changelog lists none; we did not run them", dated. Two facts to add: 1.1.0 needs Python 3.13 or newer, and 1.0 removed the `audioread` loader. The README's "NumPy 2.3 or lower" is a limit of the installed numba 0.62.1, not of librosa: 1.1.0 asks for NumPy 2.3 or **higher**. Write it that way.
8. **First-pass route.** §2 defines dB, which §6 uses, but §2's first half is in neither list. Put it in the first pass. Put §11's masks, speaker split and consent there too: outcome 8 depends on them. Only the experiment stays deeper.
9. **Rounding rule for labels.** Convert seconds to a sample with `round` first, then compare whole samples: a frame takes the label whose [start, end) contains its centre. My run confirms that `time_to_frames(2.01)` gives 200. Note also that `time_to_frames` rounds down, so 0.209 s gives 20; it answers "which hop am I in", not "which centre is nearest".
10. **Sources.** Read MIT 6.003 lectures 21 and 22 before citing them, or leave them out; they are CC BY-NC-SA, so link and do not copy figures. Stevens 1937 may be cited only for origin. Peterson and Barney's values come from a secondary table: say so. Remove the AISHELL rows from the ledger.
11. **Terms.** Use the audio section now in nlpcv-terms.md. Say which logarithm every log-mel picture uses (log10, natural or dB), since the three sources differ.

### Checked and sound

- Shapes: (201, 121) centred, 118 uncentred, Kaldi 118 and 120.
- Practice answers 1 to 5 are arithmetically right, and the drift direction in 5 is right: a hop logged too short sends later labels to later columns. None repeats a hand trace with the same numbers.
- The /s/ and its folded copy are plain in the author's spectrograms.
- Matched accuracy and the combined mismatch reproduce to within 0.002 on the mean.
- No legal claim is made from the unread guidelines. Keep it so.
- The stopped 30-speaker design should be disclosed, as planned.

### Suggestions

- Let `spectrogram_from_scratch.py` accept a path to the reader's own recording. That gives them real speech, and the file never leaves their machine.
- Give one vowel a moving resonance, so the reader sees one real feature of speech that steady vowels hide.
- In LabelLab, build boundaries in whole samples so that repeating the clip adds no rounding error.
