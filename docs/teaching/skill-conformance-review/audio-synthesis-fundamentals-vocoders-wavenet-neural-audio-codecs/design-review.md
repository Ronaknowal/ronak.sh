# Audio Synthesis Fundamentals (Vocoders, WaveNet, Neural Audio Codecs): design review record

## Design review (23 December 2026)

**Verdict: CHANGES REQUIRED.** The arithmetic is right and the evidence is honest. Three teaching points are not yet sound: the Griffin-Lim start that "stops" does so only because of a tie rule, "reset the angle" means two different things in two places, and the learner never sees how WaveNet or a GAN vocoder learns.

**Opened by the reviewer:** the design; all six pilot scripts; the author's text copies of WaveNet, Parallel WaveNet, Tacotron 2, HiFi-GAN, Vocos, EnCodec, DAC, SoundStream, Moshi, ZipCodec and arXiv 2306.12504, searched for the quoted figures only; the published Audio Sampling and Multimodal Tokenization sources, the parts on phase, mu-law, codebooks and audio. BigVGAN's abstract page. Voxtral, Qwen3-TTS and Flow2GAN through search extracts only.

**Run by the reviewer** (`<scratchpad>/nlpcv-rev/synth/`, all short): every hand trace; the four-sample loop from 624 whole-number starts; Griffin-Lim on see-two with four set-ups; the mel route with a third arm; changed copies; the author's codec pilot again.

## Decisions

| Question | Decision |
|---|---|
| "Rough" | **No.** Report the measured level swing and say nobody listened. "Buzzing" only as DAC's authors' word for their own model without discriminators |
| Sections 2 and 5 | 2 becomes a "deeper" block. 5 does not: its one main point moves into the Griffin-Lim section, its mel-column numbers go deeper |
| Practice 3 | Keep the surprise, no hint. Ask the question openly: "Does every stage lower the error?" (change 8) |
| Terms | Settled in nlpcv-terms.md, "Making a wave" |
| Eleven sections, five labs | **Nine sections, four labs** (change 1) |
| Codec without a network | Keep, with its limits beside it (change 6) |
| Griffin & Lim 1984 not opened | Nothing on the page needs it (change 3) |

## Recomputed

| Item | Result |
|---|---|
| Source and filter | 1, 1.273, 0.81, 0, −0.656, −0.835, −0.531, 0, 1.43: right. The true peak is at 1,986 Hz, so "near 2,000" is right |
| Midway amplitude | 1, 0.951, 0.707, 0, 0.707: right |
| Four samples, start A | gaps 1.172, 0.304, 0.077, 0.005 and all waves: right |
| Four samples, start B | numbers right, **meaning wrong** (change 2) |
| Look-back | 16; 3,070 (191.9 ms); 6,139 (255.8 ms); practice 81 (3.7 ms): right |
| Mu-law | 0.01 → 157 → 0.0102; 0.003 → 141 → 0.0031; plain 0.0078 and 0: right. The three levels in dB also match |
| Residual codes to samples | all rows, waves and energies right; 8.4, 19.2 and **34.8** dB (the design prints 34.7) |
| Practice 3 | energies 0.2925, 0.0425, 0.0425, 0.0125: right, no ties |
| Bit rates | 1,100 bits/s, 349 times; 3,600 bits/s, 213 times: right |
| Shifted sine | 22.1, 8.2, −0.9 dB: right |
| Average of eight starting points | zero: right |
| Codec pilot | the same numbers to the last digit |

**Which score changes** (see-two; matches the author's table):

| Copy | SNR | SI-SDR | Spectral difference |
|---|---|---|---|
| 1 sample later | falls to 2.8 | falls to 0.7 | 0.08 dB |
| upside down | falls to −6.0 | unchanged | none |
| half as loud | falls to 6.0 | unchanged | 5.33 dB |

The spectral figure depends on the chosen floor: half as loud reads 5.33 dB with a floor at −40 dB and 6.01 at −60. Print the floor with the score.

## REQUIRED

1. **Cut to nine sections and four labs.**

   | New | From |
   |---|---|
   | 1 From a description back to a wave | 1; section 2 as a deeper block |
   | 2 What the magnitudes do not say | 3 |
   | 3 Griffin-Lim, and what a mel table adds to the loss | 4 + the main point of 5 |
   | 4 One sample at a time: WaveNet | 6 |
   | 5 All samples at once | 7 |
   | 6 Neural audio codecs | 8 |
   | 7 Streaming and delay | 9, short |
   | 8 Test a generated wave | 10 |
   | 9 Failures, current systems and consent | 11 |

   Break after 4. Shortest route: 1 to 6, then 8. The author's short route skips WaveNet, which is in the title and which section 5 needs. Drop lab 3 (look-back): the tree drawing, the formula and practice 1 already do it. Keep labs 1, 2, 4 and 5.

2. **Replace start B.** From [1, 1, 1, 1] one magnitude in each frame is exactly 0, so its angle is a free choice. The design picks 0 and the loop stops at gap 6. **Pick 180° instead and it reaches the original in one round, gap 0.** Tiny changes to the start (one part in a million) also reach the original in 34% of 200 trials. A learner could rightly call the example a rounding trick.
   Use **[1, 0, 1, 0]**: gap 8, then 6 for ever, at the same final wave [1, 0.5, 1.5, 0.5]. No magnitude on the way is below 0.5, and all 200 starts moved at random by about 0.1 end there too. So this is a true stopping place. For the text: of 624 whole-number starts for this target, 211 reached gap 0. That is a count for a toy.

3. **State the guarantee exactly, and prove it on the page.** The 1984 paper is not needed. Two lines are enough: changing only the lengths gives the nearest table with the target magnitudes; weighted overlap-add gives the real wave whose table is nearest to that. Neither step can raise the gap.
   - Conditions: the same window in both directions; the overlap-add sum divided by the sum of squared windows; every sample covered; plain version without momentum; gap counted over all N rows.
   - My runs: 0 rises in 59 steps for hop 160 and hop 200. With a plain overlap-add (no second window) the gap **rose in 12 of 59 steps** for one of two seeds and ended about 4 dB worse. Good as one deeper sentence.
   - The fast version has no such promise; the author's runs already show rises.
   - Not promised: gap 0, the original wave, a good sound, or that a smaller gap means a closer wave.

4. **"Reset the angle" means two things.** Section 3 and lab 1 say that a 1,000 Hz tone joins perfectly when every frame starts at angle 0. Check 4 measures the same tone "joined with angle zero" and finds the level swinging between 0.17 and 0.53. Both are true, because the zero is counted from different places:

   | 1,000 Hz and 1,050 Hz, level of the joined wave | 1,000 | 1,050 |
   |---|---|---|
   | tone reset at each frame's centre | 1.00 to 1.00 | 0.00 to 0.96 |
   | all FFT angles 0, counted from the frame's centre | 1.00 to 1.00 | 0.02 to 1.00 |
   | all FFT angles 0, counted from the frame's first sample (check 4) | 0.17 to 0.53 | 0.11 to 0.38 |

   In the last row each frame's energy is pushed to the frame's edge, where the window is zero. Use the centre for the drawing, lab 1, practice 4 and stage 2 run 2. Drop check 4's numbers, or show them as a warning about the FFT's time origin. Audio Sampling already shows the all-zero rebuild of see-two (it repeats every 10 ms) and the upside-down clip: link both, do not teach them again.

5. **Show how the networks learn.** Now the page explains only why they are slow or fast. Two small hand steps, no training:
   - WaveNet: a classifier over the next level. Four levels, shares 0.1, 0.2, 0.6, 0.1, true level the third: loss −ln 0.6 = 0.51; the push on the four scores is 0.1, 0.2, −0.4, 0.1. The true past is fed in during training; its own output is fed in later. Name the gated unit and the 256-way softmax in one sentence.
   - GAN vocoder: a flat output and a well-formed but shifted tone against one recording. Squared error prefers the flat one, the mel loss rejects it, and the discriminator scores 0.1 and 0.9 give (score − 1)² = 0.81 and 0.01. Label the scores invented. Say which parts are updated in each half-step.

   Say plainly that no network was trained or run for this page. If the author wants one real run, it must be a WaveNet-style network on generated vowels, planned separately; it is not needed for acceptance.

6. **Say what the K-means codec is.** It teaches nearest rows, left-overs, bit rate and the order in which error falls. It does not show what a neural codec does. Beside its first figure and in lab 4: the transform is fixed, not learned; its rows minimise squared error, with no discriminator or mel loss; its frames overlap, so it is not a streaming design; it was fitted to sounds of the same generator it is scored on.
   - "What goes first at low rates" is a result for this codec only. Squared error spends the bits where the energy is. Do not carry it over to neural codecs without a source.
   - One sentence on the full training signal of a neural codec: rebuilding loss, discriminators and the row loss together move the encoder and decoder.
   - Residual codebooks are not the only design. Voxtral's codec has one codebook of 8,192 rows and 36 numbers of 21 levels: 12.5 × (13 + 36 × log2 21) = 2,139 bits/s. ZipCodec also uses another quantiser. The bit-rate rule must be "bits per code frame".

7. **Keep the two losses apart in the run.** Run 1 has true magnitudes and mel magnitudes, both with searched angles. Add the arm that separates them: **mel-recovered magnitudes with the true angles**. My result on see-two:

   | | True angles | Searched angles (100 rounds, 3 seeds) |
   |---|---|---|
   | True magnitudes | the original | gap −19.6, −22.5, −20.9 dB; correlation −0.06, 0.26, 0.06 |
   | Magnitudes from 80 mel bands | gap −20.5 dB; **correlation 0.994** | gap −14.0, −14.6, −14.4 dB; correlation −0.04, 0.27, 0.06 |

   So here nearly all of the wave mismatch comes from the angles, while the mel step adds about 6 dB to the magnitude gap. Ten seeds are enough for "on this clip, over ten random starts", with every seed drawn and the same seeds in both arms. They say nothing about other sounds: add one more generated clip, or write "on this clip" each time.

8. **Fixed choices and disclosure for the codec run.**
   - The pilot takes frame length and codebook size from the command line and prints test scores, so other settings may have been tried on the test clips. The record must say which were tried.
   - Write all settings in run 3 before it starts: 80 samples, 64 rows, 8 books, 8 k-means rounds, 40 training clips, and how the three codebook seeds pair with the three training seeds.
   - Sentence for the page: "Settings were chosen in a trial that scored 20 other clips and the see-two clip. The clips scored here are new." see-two in lab 4 is an example, never evidence.
   - Practice 3 repeats a point of Multimodal Tokenization ("extra stages do not guarantee a fixed error reduction", with the zero row). Link it from the answer, and keep section 6's own three stages from saying that error always falls.
   - Multimodal Tokenization already ships a `residual_codec.py`. Rename this one.

9. **Listening rules.** The base is good. Add: starting a sound stops the one playing; both members of a pair are scaled by one shared factor, or the "half as loud" copy is lost; the measured peak and level stay beside each button; every sound has a picture of the wave and its spectrum next to the original. No practice task may need listening. Practice 5's "then score again and listen" becomes "then score again; a listening test needs listeners". Say that stored 16,000 Hz sounds are resampled by the browser.

10. **Sources.**
    - The quoted figures that I searched for are in the author's text copies: WaveNet, Parallel WaveNet, Tacotron 2, HiFi-GAN's ablation, Vocos, EnCodec, DAC, Mimi and ZipCodec. Vocos's score table comes out of the PDF with shifted rows; the author's reading (in the table's order) is the only one that fits. Check it once on the page itself.
    - WaveNet's look-back is 300 ms in its multi-speaker experiment and 240 ms in the text-to-speech one that got 4.21. Do not pair 300 with 4.21.
    - BigVGAN: "up to 112M parameters" is in the abstract. Keep that alone, or drop it. Its 3.64 is Vocos's measurement, not its own.
    - Voxtral: the paper's number (2603.25551) means March 2026; the design says April. Give the version date that was read.
    - Qwen3-TTS "2,048 rows" and Flow2GAN's 4.58: I could not confirm them from extracts. Open the tables or drop the numbers.
    - Each row of the dated table states its own date and "authors' figures".

## Checked and sound

- Order after the change: every section uses a prerequisite or an earlier section. The convolution lesson is needed for dilation only.
- Overlap: mu-law, phase and the inverse belong to Audio Sampling; nearest row and the straight-through step to VQ-VAE. The trace here differs from Multimodal Tokenization's by going down to samples and dB. Speech, voice copying and music lessons are named only.
- No claim that a shifted copy "sounds the same". Keep it so: "the spectral score hardly changes" is the allowed wording.
- Consent paragraph and the refusal to show an imitation. No real voice. Labs have no guessing step.

## Not checked

- Aalto page (it returned 404 at the addresses I tried earlier today), FMP notebook, ITU text, the IETF draft, the Commission page and torchaudio's documentation.
- Whole papers: I searched for figures and did not read them through.
- ZipCodec's exact day; the full text of Voxtral, Qwen3-TTS, Flow2GAN and BigVGAN.
- Lab behaviour (nothing is built) and how any sound is heard.

## Suggestions

- The 2 × 2 table of change 7 is the best single figure of the lesson. Put it at the end of section 3.
