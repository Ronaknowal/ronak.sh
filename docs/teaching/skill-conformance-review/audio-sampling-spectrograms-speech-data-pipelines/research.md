# Audio Sampling, Spectrograms & Speech Data Pipelines: research and design record

Topic id `audio-sampling-spectrograms-speech-data-pipelines`. New lesson, revision 1, full mode. Design, updated after the design review (section 16) and while building. Author
record; not an independent review. Sources opened 23 December 2026 unless stated.
Local versions behind every library statement: Python 3.12.8, NumPy 2.3.5 (see "Running librosa"), SciPy 1.16.2, PyTorch and
torchaudio 2.6.0, librosa 0.11.0, soundfile 0.13.1, CPU.

## 1. Scope

**Title** kept. **Level** foundation, depth core. **Reader:** can index a NumPy array and knows that a DFT turns a list of
samples into complex coefficients, one per frequency bin. Has never opened an audio file in code.

**Prerequisites (exact titles, both published):** "Complex Numbers, Fourier & Laplace Transforms"; "NumPy: Arrays,
Broadcasting & Vectorization". For one section only, linked: "ML Problem Formulation, Baselines & Data Leakage".

**Outcomes** (blueprint outcomes 1 and 2 expanded):
1. Convert between sample index, seconds, frame index and frequency bin, and say what each axis of a spectrogram means.
2. Say what sample rate and bit depth can and cannot hold, and predict where a too-high frequency lands.
3. Change a sample rate correctly, and show why editing the rate in the header or keeping every second sample is wrong.
4. Compute one spectrogram column by hand, then a whole one in NumPy, and match librosa and torchaudio.
5. Choose a window length for a stated question, and separate it from the hop.
6. Build a mel filter bank and find which setting makes two libraries disagree.
7. Attach time-stamped labels to frames without an offset or drift, and test it.
8. Prepare speech clips for a model: lengths, padding masks, speaker-disjoint splits, statistics, consent.

**Overlap decisions**

| Match found | What it teaches (read) | Decision |
| --- | --- | --- |
| Complex Numbers, Fourier & Laplace Transforms (published) | DFT, bins, aliasing with a 13 Hz tone at 16 samples/s, sampling theorem, sinc, periodic Hann, leakage, padding | Owns the mathematics. Link sections 6, 7, 8. Here: what folding does to a real sound, and the short-time transform, which it does not teach (searched: no hop, frame, mel or spectrogram). |
| Multimodal Tokenization (published) | codec frames, residual codes, one paragraph naming a spectrogram | Same "frames per second = rate / stride" arithmetic. Link; propose a back link. |
| Convolution, Pooling & Receptive Fields (published) | stride, output length formula | The uncentred frame count is that formula; say so in one sentence and link. |
| ML Problem Formulation, Baselines & Data Leakage (published) | grouped splits | One worked speaker split here; link for the rest. |
| Spectral and Time-Frequency Analysis of Neural Signals (planned) | spectral estimation, uncertainty | No density estimation here. |
| Audio Synthesis (planned) | phase recovery, vocoders | Stop at "magnitude drops phase", with one check. |
| Speech Recognition & TTS (planned) | CTC, alignment learning, WER | Labels are given here, never learned. |
| Digital Images (being written) | the same fold in two dimensions; resizing labels with pixels | Link as "(planned)". |

No topic note exists for this id; the unassigned inbox holds nothing for it. The ownership table fits. MFCC and G.711 mu-law have
no owner in it, so section 12 teaches each briefly.

## 2. Symbols and conventions this lesson fixes for the audio lessons

| Symbol / term | Meaning | Default on the page | Library name |
| --- | --- | --- | --- |
| `f_s` | sample rate, samples per second (Hz) | 16,000 | `sr`, `sample_rate` |
| `n`, `x[n]` | sample index from 0; stored value scaled to [−1, 1) | | |
| `t` | time in **seconds**, `t = n / f_s`. Never a frame index | | |
| `L`, `D` | samples in the clip; duration `D = L / f_s` | 19,200; 1.2 s | |
| `W` | window length in samples | 400 (25 ms) | `win_length` |
| `N` | transform length, `N ≥ W` | 400 | `n_fft` |
| `H` | hop, samples between frames | 160 (10 ms) | `hop_length` |
| `m`, `T` | frame index from 0; number of frames | T = 121 | |
| `k`, `K` | frequency bin; `K = N/2 + 1`; bin k sits at `k f_s / N` Hz | K = 201, 40 Hz apart | |
| `b`, `B` | mel band index; number of mel bands | B = 80 | `n_mels` |
| `Z[k, m]`, `S[k, m]`, `E[b, m]` | complex STFT; power `|Z|²`; mel energy | shapes (K, T), (B, T) | `power=2.0` |
| `Q` | bits per sample | 16 | |

- **Array order is (frequency, time)**, as librosa and torchaudio return it. Models often want (time, frequency); say so at
  every transpose.
- **Frame time is the centre of the window. Find where the library puts the window; its centre is the time.** Centred: `mH`.
  librosa and torch uncentred: `mH + N/2`, because they put a short window in the middle of the N samples. Kaldi `snip_edges=True`:
  `mH + W/2`, because it adds zeros after the window. Kaldi `snip_edges=False`: `(m + 1/2)H`. All in samples.
- **Hop is not the window.** "Frame rate" is `f_s / H`, 100 per second here.
- **Difference from the Fourier lesson, said once on the page:** it uses N for observed samples and M for the padded transform
  length. Here the window is W, the transform is N, and T is a frame count, not a duration.
- 400 / 160 / 80 at 16 kHz is chosen because the Whisper paper states it (section 2.2) and the ASR lesson will reuse it. It is a
  common choice for speech, not a law.
- Library default windows are periodic Hann, as in the Fourier lesson.

### Library defaults, read from the installed signatures and run

| | librosa 0.11.0 | torchaudio 2.6.0 `MelSpectrogram` | Kaldi-style `compliance.kaldi.fbank` |
| --- | --- | --- | --- |
| rate assumed | `load` resamples to 22,050 and mixes to mono unless `sr=None`, `mono=False` | 16,000; never checks the audio | 16,000 |
| N / W / H | 2048 / N / W÷4 = 512 | 400 / N / W÷2 = 200 | 25 ms padded to 512 / 10 ms |
| centred, padding | yes, zeros | yes, reflect | no (`snip_edges=True`) |
| window | Hann | Hann | Povey, after pre-emphasis 0.97 |
| B | 128 | 128 | 23 |
| mel formula | Slaney: straight below 1 kHz, logarithmic above | HTK: 2595 log₁₀(1 + f/700) | same curve, 1127 ln(1 + f/700) |
| filter height | `norm='slaney'`, equal area | `norm=None`, peak 1 | peak 1 |
| output | power | power | natural-log power |

Measured on the final clip (19,200 samples, with the noise floor), printed by `mel_features.py` and `spectrogram_from_scratch.py`:
- Defaults give shapes (128, 38) and (128, 97).
- With only N, H, B and padding matched, both are (80, 121), but the largest values are 8.33 and 252.64.
- With `norm` and `mel_scale` also matched, the largest difference is 6.7e-6 (float32).
- Height only: a fixed gap per band, 13.5 to 24.2 dB (HTK) and 15.7 to 24.7 dB (Slaney), equal to -10 log10(2 / (upper - lower)).
- Formula only: depends on the sound. Middle 90% of cells: -8.5 to 8.4 dB on the clip, -7.5 to 7.4 on noise; medians 0.2 and 0.1.
- Zero and reflect padding differ in frames 0, 1, 119 and 120 of 121 and in no others.
- torchaudio's own defaults (B = 128, N = 400) leave 4 filters with no bin in them. B = 80 leaves none.
- Centred T = 1 + ⌊L/H⌋ = 121. Uncentred T = 1 + ⌊(L − N)/H⌋ = 118. Kaldi: 118, or 120 with `snip_edges=False`.

**Maintenance status to state, dated:** torchaudio entered a maintenance phase in 2.8 (August 2025). Most of `transforms`,
`functional` and `compliance.kaldi` stay; decoding moved to TorchCodec (issue #3902). The page therefore reads files with
`soundfile` and uses torchaudio only for transforms. librosa's default STFT padding
became zeros in 0.9.0 (7 February 2022, changelog, PR #1382), so saved features can change with an upgrade.

**Versions.** Run with librosa 0.11.0. The newest release on 23 December 2026 is 1.1.0 (14 December 2026; Python 3.13 or newer, NumPy
2.3 or higher). The changelog lists no change to the `stft`, `melspectrogram` or `filters.mel` defaults in 1.0.0, 1.0.1 or 1.1.0;
1.0.0 removed the `audioread` loader. None of the 1.x versions was run here, and the page says so. "NumPy 2.3 or lower" is a limit
of the installed numba 0.62.1, not of librosa.

## 3. Sounds

**Generated sound only.** The coordinator decided on 23 December 2026 that no recording of a real person is published without a
documented licence and consent. The AISHELL-1 excerpt considered at stage 1 is dropped, and every number that came from it was
measured again on generated sound. No real recording was opened during the build.

**Clip "see two"** (`make_clip.py`, 1.2 s, 16,000 per second, 16 bits): quiet, s, ee, quiet gap, t, oo, quiet, with exact boundaries at
0.20, 0.37, 0.62, 0.70, 0.75 and 1.02 s. Noise with limits for s and t; vowels are sums of harmonics shaped by three resonances;
the second resonance of oo glides (review suggestion); seeded noise of 0.003 throughout. It replaces the stage 1 version, which had
exact zeros. The gap before the t is labelled "quiet", because in generated sound nothing distinguishes the two.

**Limits, stated once where the clip is introduced:** no differences between real voices, no blending sounds, no room or microphone,
no disputed boundaries; labels are exact only because a program placed the sounds.

**Playback.** Four short files through `<audio controls preload="none">`; FoldLab plays its own samples through Web Audio on a button
press at 0.15 of full scale. All audio files together: 163 KB. `spectrogram_from_scratch.py` also draws a reader's own recording locally.

## 4. Concept ladder in reading order

Opening question: a label file says the "s" runs from 0.20 to 0.37 s. A model receives a table with 121 columns. **Which columns
are the "s"?** The lesson is what it takes to answer that and be right. First-pass route: sections 1 to 11
without the parts marked deeper (the bit rule in 2, the mismatch experiment in 11). Section 12 is deeper as a whole.

| # | Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 | A sound is a list with a clock | arrays | pressure, `x[n]`, `f_s`, `t = n/f_s`, duration, rate as metadata. Hear the clip played at half rate: 2.4 s and an octave down | How fine is each number? |
| 2 | How finely each number is stored | 1 | `Q` bits, integer codes to [−1, 1), dB defined, noise near 6 dB per bit; quiet recordings; channels | What does the clock itself miss? |
| 3 | What a sample rate cannot hold | 1, Fourier 7 | highest usable frequency, folding by hand: 5 kHz at 8 kHz arrives as 3 kHz | So how do I lower a rate safely? |
| 4 | Change the rate without inventing sound | 3 | low-pass then keep; up, filter, down; output length; raising a rate restores nothing | One list has no "when is each frequency?" |
| 5 | Cut the clip into frames | 1, DFT | `W`, `H`, Hann, `m`; one column by hand; then `Z[k, m]` in NumPy | How do I read the picture? |
| 6 | Read a spectrogram | 5, dB | axes, power, dB floor; noise, harmonics and formants pointed out on the clip | Why 25 ms? |
| 7 | Window length is a choice | 5, 6 | harmonics against bursts; hop only sets how often we look | 201 rows is many. Do we need them? |
| 8 | Group the bins into mel bands | 6 | two mel formulas, triangles, area or peak height, log, library table | What time does a column stand for? |
| 9 | When is column m? | 5 | centred and uncentred, padding, both frame counts | Now attach the labels |
| 10 | Keep labels on their frames | 9, 4 | seconds → frames, centre rule, rounding, drift, trimming offset; the opening question answered: columns 20 to 36 | From one clip to a data set |
| 11 | A speech data pipeline | all | manifest, order of steps, lengths and masks, speaker split, statistics from training clips, consent, what a mismatch costs | What did the table leave out? |
| 12 | Deeper: what the features dropped | 5, 9 | phase and exact inversion, MFCC as a DCT of log mel, pre-emphasis, mu-law | practice |

Labels in seconds are the single source of truth. Frame indices are always recomputed from them. This one rule is stated in 10
and used in 11.

**Hand traces.**
- Section 3: 5,000 Hz at 8,000 samples/s has the same samples as 5,000 − 8,000 = −3,000 Hz, heard as 3,000 Hz.
- Section 5: frame [0, 1, 0, −1], periodic Hann [0, 0.5, 1, 0.5], product [0, 0.5, 0, −0.5], so Z = [0, −i, 0, i]; one-sided
  power [0, 1, 0]; at 16 kHz with N = 4, bin 1 is 4 kHz.
- Section 8: band edges 900, 1000, 1150 Hz; a bin at 1,040 Hz gets weight (1150 − 1040)/150 = 0.733.
- Section 10: 0.20 × 16,000 / 160 = 20 and 0.37 × 16,000 / 160 = 37, so frames 20 to 36 have centres inside [0.20, 0.37).

**Conditions to keep.** The usable band is strictly below `f_s/2`: a tone at exactly `f_s/2` can be sampled only at its zeros.
Jurafsky and Martin's "at least two samples per cycle" is the usual short form; the page gives the strict one. The 6.02Q + 1.76
dB rule is for a full-scale sine with rounding error that behaves like uniform noise.

## 5. Foundational drawings (static, in the text)

| Where | Drawing | What it must show |
| --- | --- | --- |
| 1 | Pressure curve with sample stems | 2.5 ms of the vowel at 16 kHz: 40 stems, index axis and seconds axis together |
| 2 | One cycle on a staircase | same curve at Q = 3 and Q = 5, error strip below on one scale |
| 3 | Two waves, one set of dots | 5 kHz and 3 kHz curves over 1 ms through the same 9 dots at 8 kHz |
| 4 | Two routes | /s/ spectrum in, kept-every-second-sample out, filtered out; same axes; folded part hatched |
| 5 | **Anatomy of a frame** | clip → window at m = 20 placed on the samples → product → 201 bars → one column in the table. The main drawing |
| 6 | Annotated spectrogram | whole clip with label strip on the same time axis; noise, harmonics, formants named; colour scale in dB |
| 7 | Gap, t and start of oo at 5, 25 and 64 ms | hop fixed at 2 ms; three panels; burst and harmonics |
| 9 | Centred and uncentred frames | short clip, L = 10, N = 4, H = 2: six frames with hatched padding against four without; centres marked |
| 8 | Triangles on a hertz axis | 10 bands, HTK and Slaney, equal area against equal peak; then matrix (B × K) times (K × T) as sized blocks |
| 10 | Ruler | seconds, samples and frames on one line around 0.20 s, with label boundary and frame centres |
| 11 | Padded batch | three clips of different length as bars in one tensor, mask below, lengths in frames |
| 12 | Same picture, different sound | x and −x, and frames rebuilt with and without phase |

**Colour contract.** One hue per sound label, the same in the label strip, ruler, batch and lab: /s/ blue, /iː/ amber, closure
grey, /t/ rose, /uː/ violet. No green or olive. Power uses one sequential near-black to pale amber scale with printed dB ends. The analysis
window is an outline, never a fill. Padding is hatched. Panels stack at narrow widths.

## 6. Labs

| Lab | Question | Model run in the page | Controls |
| --- | --- | --- | --- |
| **FoldLab** (3) | Where is a tone found at this sample rate? | samples a cosine, takes a DFT, reads the peak; plays both | tone 200 to 7,800 Hz; rate 8,000 or 16,000 |
| **ColumnLab** (6; the blueprint's lab) | Which stretch of sound and which frequencies made this column? | windowed transform of the clip, N = 1,024 so that the rows stay | column m; window 5 to 64 ms |
| **MelLab** (8) | Which setting makes two libraries disagree, and by how much in each band? | two banks of 80 filters on one column of the clip | formula of B; height of B; sound |
| **LabelLab** (10) | What happens to the labels when the clock is slightly wrong? | labels every frame twice, in exact fractions | clock; length 1.2, 12 or 60 s |

Null cases: a tone below half the rate stays; equal settings give 0 dB in every band; the correct clock gives no wrong label at any length.

## 7. Programmes (public/learn-code/audio-sampling/)

`make_clip.py`, `bits.py`, `change_rate.py`, `spectrogram_from_scratch.py`, `window_length.py`, `mel_features.py`, `label_frames.py`,
`speech_pipeline.py`, `mismatch.py`, and `make_practice.py` for task 6. The page shows the saved `*.stdout.txt` of each. All take seconds
except `mismatch.py` (about a minute for all five seeds, two threads). `change_rate.py`, `mel_features.py` and `label_frames.py` import librosa and ran
with an existing NumPy 2.3.5 copy first on `PYTHONPATH`; nothing was installed.

## 8. Results on the page

All in the saved outputs. The mismatch experiment (18 generated speakers, 5 utterances each, 12 train and 6 test, six labels, five seeds):
matched 0.982; formula changed -0.005 (all five seeds negative); height changed -0.482; both changed -0.526; both changed and the
model retrained -0.001. Scaling each clip's bands gives 0.929 matched and 0.929 with the height changed, which tests the statement
that per-clip scaling removes a fixed offset. No size is claimed for real speech. The stage 1 numbers (seven labels, 0.849) are
superseded: closure and quiet were the same signal under two names. A first design with 30 speakers was stopped after two of five
seeds; the page and `data-provenance.md` say so.

## 9. Misconceptions and where each is met

| Misconception | Met in |
| --- | --- |
| Changing the rate in the header resamples the audio | 1, 4 |
| Raising the rate brings back detail | 4 |
| Twice the highest frequency is exactly enough | 3 |
| More bits widen the frequency range | 2 |
| A smaller hop sharpens time or frequency | 7 |
| A column is an instant | 5, 8 |
| Frame m always means m × 10 ms | 8, 10 |
| "Mel spectrogram" names one fixed computation | 9 |
| The mel picture is the sound | 12 |
| Zeros used for padding are harmless | 11 |
| A random split of clips is a fair test | 11 |

## 10. Practice (answers here only; to be leak-checked against the page, programmes and all lab states)

1. **Wrong header.** 144,000 samples recorded at 48 kHz, header says 44.1 kHz. Length and pitch heard? → 3.265 s instead of 3 s;
   frequencies × 0.919, about 1.47 semitones low.
2. **A whistle that moved.** 15 kHz stored at 22,050 samples/s with no filter. → 7,050 Hz. Can software undo it? No.
3. **Count the columns.** 2 s at 24 kHz, N = W = 1024, H = 256. → 188 centred, 184 uncentred; frame 100 is at 1.067 s or 1.088 s.
4. **Read a filter.** Triangle 1,200 / 1,400 / 1,650 Hz: weight at 1,520 Hz. → 0.52. Then the change if it is scaled to equal area.
5. **Diagnose drift.** Labels match at the start of a 30 s recording and are late at the end; H = 512 at 44.1 kHz, logged as
   11.6 ms. → true hop 11.610 ms; 26 ms at the end. Is that enough to explain two frames of error? It explains just over two.
6. **Build it** (the blueprint task). A supplied generated clip with a different rate and label file: resample, compute features,
   label frames, and pass four checks: duration, frame count, label round trip within half a hop, and a click placed at a known
   time peaking in the expected column.
7. **Audit a manifest.** Twelve rows with a speaker in two splits, a stereo file, a 22,050 Hz file, an end time past the duration
   and one missing consent field.

Each has a hint and a reasoned solution. Task 6's solution programme is shown only inside the solution.

## 11. Voice data: what the page says

Speech carries identity, health and accent as well as words, so a clip is personal data even with the name removed. Section 11
states: record consent, purpose, licence and withdrawal route in the manifest; collect no more than the task needs; test on
speakers outside training; report results by group where people agreed to be described; never use the page's clip to identify
anyone. The EU board's voice-assistant guidelines are linked as further reading only: I could not extract the final text, and
search results show its "biometric" wording was disputed, so **no legal claim is attributed to it**.

## 12. Opening bridge and ending links

- **Opening:** the label file and the 121 columns, with the clip to hear. Then "start with what is in the file".
- **Ending, by name with what each adds:** Audio Classification & Sound Event Detection (planned): labels for whole clips and
  for events. Speech Recognition (ASR) & Text-to-Speech (TTS) (planned): learning the alignment that was given here. Audio
  Synthesis Fundamentals (planned): getting sound back when phase is gone. Source Separation & Audio Denoising (planned): masks on
  `Z`. Multimodal Dataset Alignment (planned): the same clock problem across video and text. Published: the Fourier lesson,
  Multimodal Tokenization, ML Problem Formulation.
- **Back links to propose:** Fourier lesson sections 7 and 8; Multimodal Tokenization section 8.

## 13. Canonical treatments compared

Jurafsky and Martin chapter 15 (draft of 19 August 2026) and Müller's FMP notebooks.

| Idea they treat | Decision |
| --- | --- |
| Sampling, quantisation, mu-law, WAV (J&M 15.4–15.5) | core; mu-law in 12; WAV header one sentence |
| Source-filter view, formants (J&M 15.4) | the small part needed to read the picture, section 6 |
| Hamming window (J&M) | named; Hann is used because both libraries default to it |
| Centred frames and padding (FMP C2) | core, section 8 |
| Phonetic alphabet, articulation, prosody (J&M) | left to the speech lessons |
| Log frequency, chroma (FMP) | Music Information Retrieval |
| "Downsample everything to 8 kHz to mix with telephone speech" (J&M) | included as one policy, with its cost: the band above 4 kHz is lost for all |

## 14. Claim ledger

| Claim | Source and what was read |
| --- | --- |
| Sampling, quantisation, telephone 8 kHz / 8-bit, mu-law formula, mel = 1127 ln(1 + f/700), 25 ms window with 10 ms stride | Jurafsky & Martin, SLP3 draft ch. 15, https://web.stanford.edu/~jurafsky/slp3/15.pdf, pages 11–14 and 20–23 read as extracted text. 1127 ln and 2595 log₁₀ agree to 0.02 mel up to 8 kHz (computed) |
| Whisper input: 16 kHz, 80 channels, 25 ms, 10 ms | https://arxiv.org/abs/2212.04356, section 2.2, read in the PDF; also the installed `whisper.audio` and transformers extractor (400 / 160 / 80, last frame dropped). The installed source also carries a 128-band table; that large-v3 uses it is in https://huggingface.co/openai/whisper-large-v3/raw/main/preprocessor_config.json (feature_size 128), read 23 December 2026 |
| Windows of 20 to 30 ms are usually near-stationary; plosive onsets are not | Bäckström et al., https://speechprocessingbook.aalto.fi/representations/short-time-analysis |
| Discrete STFT and hop notation; first uncentred window centred at N/2 | Müller, FMP, https://www.audiolabs-erlangen.de/resources/MIR/FMP/C2/C2_STFT-Basic.html and C2_STFT-Padding.html (both read in part) |
| librosa STFT, mel and load defaults; 512 suggested for speech at 22,050 Hz | https://librosa.org/doc/0.11.0/generated/librosa.stft.html, librosa.filters.mel.html, librosa.load.html; and installed signatures |
| Slaney and HTK formulas and their origin | installed `librosa/core/convert.py`, which cites Slaney's Auditory Toolbox (1998) and the HTK book |
| librosa 1.0 release, 0.9.0 padding change | https://librosa.org/blog/posts/1.0/ ; https://librosa.org/doc/main/changelog.html (first part read) |
| torchaudio mel defaults | https://docs.pytorch.org/audio/stable/generated/torchaudio.transforms.MelSpectrogram.html; and installed signature |
| torchaudio maintenance and TorchCodec | https://docs.pytorch.org/audio/stable/index.html; https://github.com/pytorch/audio/issues/3902 |
| Resampling as band-limited sinc interpolation; filter width and rolloff | https://docs.pytorch.org/audio/stable/tutorials/audio_resampling_tutorial.html |
| `resample_poly`: up, zero-phase low-pass, down | https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.resample_poly.html (1.18 page; 1.16.2 run) |
| Vowel resonances | Peterson & Barney 1952, values from a secondary table at https://www.cs.princeton.edu/courses/archive/spr99/cs325/formants.html (secondary copy) |
| Mel scale origin | Stevens, Volkmann & Newman 1937, JASA 8:185–190. Bibliographic record only; cited for origin, not for detail |
| Sampling, folding, the filter before sampling; bits and rounding | MIT 6.003 lectures 21 and 22 (Fall 2011), slide text of both PDFs read in full on 23 December 2026; CC BY-NC-SA, so linked and no figure copied |
| A forced aligner turns a transcript into time-aligned labels; MFA uses 25 ms windows every 10 ms, so its boundaries have 10 ms resolution | https://montreal-forced-aligner.readthedocs.io/en/latest/user_guide/ ; https://arxiv.org/html/2406.19363v1, section 2.1 (step and resolution); https://montreal-forced-aligner.readthedocs.io/en/latest/user_guide/configuration/global.html (frame_shift, default 10 ms, "determines time resolution") |

## 15. Practice task 6

`practice.wav` (24,000 per second) replaces the "supplied clip" of section 10. The click check is the only one that goes through the
sound; the solution says so.

## 16. Answers to the design review

| Finding | What was done |
| --- | --- |
| 1 Recording | Removed from the figure, the 8-bit example, ColumnLab, padding statistics and ledger. All measured again on generated sound |
| 2 Noise floor | 0.003, seeded; every clip number rerun; limits stated once in the opening |
| 3 Frame time | Rule and table by library in section 9; frame 20 at 0.2000 and 0.2125 s, printed by `label_frames.py` |
| 4 13 dB | Dropped. Height and formula measured apart; the reviewer's figures reproduced |
| 5 Mismatch | Height-only and retrained rows, six labels, paired changes with range, thread count in the script, size disclosed; per-clip scaling measured rather than asserted |
| 6 MelLab | Separate switches, triangles, gap per band, 0 dB when equal |
| 7 Versions | As in section 2; README names numba as the limit |
| 8 Route | dB, masks, speaker split and consent are in the first pass |
| 9 Rounding | `frame_labels` rounds to samples and compares whole samples; 0.209 s and 2.01 s shown |
| 10 Sources | Both MIT lectures read; Stevens for origin only; formants credited to a secondary table |
| 11 Terms | Symbols of the shared list. Logarithms are named: dB in pictures and labs, log10 in `speech_pipeline.py`, natural for Kaldi |

Order changed to window length, mel, frame time, labels. Section 5 says that frames are centred until section 9.
None of the findings was rejected.
