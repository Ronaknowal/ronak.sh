# Audio Synthesis Fundamentals (Vocoders, WaveNet, Neural Audio Codecs): stage 1 design

Topic id `audio-synthesis-fundamentals-vocoders-wavenet-neural-audio-codecs`, position 46, track NLP, CV & Multimodal, level advanced, strategy "models". Written 23 December 2026. The catalogue holds no blueprint and no prerequisite ids for this topic, and there is no topic note; the blueprint below is drafted by the author.

## 1. Decisions

- **One question for the page:** a compact description (a mel table, or a few codes) has thrown something away. What was thrown away, and how can a program put back a wave that fits?
- **Eleven sections, two sittings** (break after section 6). A short main route is marked: sections 1, 3, 4, 7, 8, 9, 10.
- **No network is trained.** Every mechanism has a hand trace. The one codec we run uses a fixed transform and residual codebooks fitted by k-means. The page calls it "a codec without a network" and does not use it to judge neural codecs.
- **All sounds are generated**: the "see-two" clip from Audio Sampling, tones and random vowel/hiss strings. No recording of a person. The page says early that nobody listened to them and that every sound is an extra. All statements about how something sounds are credited to a paper's listeners.
- **Overlap**

| Subject | Owner | Here |
|---|---|---|
| Samples, STFT, mel, frame time, overlap-add inverse, mu-law formula | Audio Sampling (published) | one-sentence reminders and links; mu-law gets worked levels only |
| Residual quantisation as an idea, 75 × 8 × 10 bit example, semantic and acoustic codes | Multimodal Tokenization (published) | link; a different trace that goes on to wave samples and dB; other rates |
| Nearest row, straight-through step, unused rows | VQ-VAE (published) | link |
| Generator and discriminator | GAN Fundamentals (published) | link; only what the audio discriminators look at |
| Dilation | Depthwise Separable & Dilated Convolutions (published) | link; causal look-back computed |
| Diffusion, flow matching | their own lessons (published) | one sentence: some vocoders use few-step versions |
| Text to spectrogram | Speech Recognition (ASR) & Text-to-Speech (TTS) (planned) | named only |
| Copying one person's voice | Voice Cloning & Speaker Adaptation (planned) | the consent paragraph points there |
| Models that compose; codes predicted by a language model | Audio/Music Generation (planned) | named only |
| SI-SDR for mixtures | Source Separation & Audio Denoising (planned) | formula in one line, used on one clean wave |

## 2. Prerequisites (exact catalogue titles; all in the manifest)

1. Audio Sampling, Spectrograms & Speech Data Pipelines
2. Complex Numbers, Fourier & Laplace Transforms
3. Depthwise Separable & Dilated Convolutions
4. VQ-VAE & Discrete Latent Spaces
5. Generative Adversarial Networks (GAN Fundamentals)

Helpful, linked at the point of use: Multimodal Tokenization (Visual, Audio, Video); Causal Language Modeling (Next-Token Prediction); Denoising Diffusion Probabilistic Models (DDPM); Rectified Flow & Flow Matching.

## 3. Opening bridge

Audio Sampling turned 1.2 seconds of sound (19,200 samples) into a mel table of 121 columns by 80 rows (9,680 numbers). Many programs that produce sound stop at such a table, or at an even shorter list of codes. A loudspeaker needs samples. This lesson goes the other way. The first screen draws the wave, its table and an empty wave with a question mark.

## 4. Concept ladder

| § | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| 1 | From a description back to a wave | samples, mel table | the task; "vocoder" = program from description to wave; three descriptions (recipe, spectrogram, codes) with their sizes | What is the simplest description that already works? |
| 2 | Build a sound from a recipe | sine, pitch, formant | sum of sines; source and filter, two-coefficient filter by hand | Real sounds have no recipe. What if we only have a spectrogram? |
| 3 | What the magnitudes do not say | STFT | phase as each wave's starting point; two different waves with equal magnitudes; frames joined at the wrong point cancel | Can we search for starting points that fit together? |
| 4 | Griffin-Lim: repeat until the frames agree | §3, overlap-add | the two-step loop on 4 samples; gap never rises; it may stop at a wrong answer | What if the table is a mel table? |
| 5 | From mel there are two losses | mel bands | 80 rows cannot fix 201; the filled-in detail is a guess; why learn the guess from data | How can a network write a wave? |
| 6 | One sample at a time: WaveNet | causal prediction, dilation | look-back by hand; mu-law levels; conditioning on mel; why it is slow | Can all samples be made together? |
| 7 | All samples at once | §5, GANs | the average of possible waves is flat, so a sample-by-sample loss misleads; mel loss plus discriminators; upsampling and inverse-STFT designs | Could the description itself be learned? |
| 8 | Neural audio codecs | nearest row | encoder, codebooks, decoder; residual trace to samples; bit rate; what goes first at low rates | Can it run during a call? |
| 9 | Streaming and delay | §8 | delay = frame + look-ahead + computing; real-time factor is a separate number | How do we know that the result is good? |
| 10 | Test a generated wave | dB | three kinds of test; shift example; listening tests | What can still go wrong? |
| 11 | Failures, current systems, and consent | all | symptom table; dated systems; disclosure | practice |

### Section details worth fixing now

**§2.** Additive: three sines at 200, 400, 600 Hz with amplitudes 1, ½, ⅓. Source and filter: a pulse every 8 samples through y[n] = x[n] + 1.273 y[n−1] − 0.81 y[n−2] (peak near 2,000 Hz at 16,000 samples/s). First outputs: 1, 1.273, 0.81, 0, −0.656, −0.835, −0.531, 0, then the second pulse gives 1 + 0 + 0.81 × 0.531 = 1.43. The pulse spacing sets the pitch; the filter sets the resonance.

**§3.** Two waves: a 300 Hz burst, 100 ms of silence, a 500 Hz burst; in the second wave the 500 Hz burst is turned upside down. No 25 ms window touches both bursts, so the magnitudes are identical (largest difference 0.0). Correlation of the two waves 0.0. Then the joining picture: two frames 10 ms apart, both started at angle 0. A 1,000 Hz tone makes 10 whole turns per hop and joins; 1,050 Hz makes 10.5 turns, so halfway between the frame centres the two copies are opposite and cancel. Midway amplitude = |cos(π f H / f_s)|: 1, 0.951, 0.707, 0, 0.707 for 1,000, 1,010, 1,025, 1,050, 1,075 Hz.

**§4 hand trace.** Four samples in a circle, window [0, ½, 1, ½], hop 2, two frames. (A circle keeps the case small; real code pads the ends.) Target magnitudes come from [0, 2, 1, 2]: frame 0 → 3, 1, 1, 1; frame 1 → 2, 0, 2, 0. The steps: take the STFT of the current guess; keep its angles; replace its magnitudes by the targets; overlap-add with window weights. A zero value has no angle; we use 0.

| Round | Start A: [0, 1, 0, 0] | gap | Start B: [1, 1, 1, 1] | gap |
|---|---|---|---|---|
| 0 | 0, 1, 0, 0 | 12 | 1, 1, 1, 1 | 8 |
| 1 | 0, 2.5, 0.5, 1.5 | 1.172 | 1, 0.5, 1.5, 0.5 | 6 |
| 2 | 0, 2.354, 0.854, 1.646 | 0.304 | same | 6 |
| 3 | 0, 2.191, 0.962, 1.809 | 0.077 | same | 6 |
| 5 | 0, 2.049, 0.998, 1.951 | 0.005 | same | 6 |

Gap = sum of squared magnitude differences. A heads to the original. B stops at a wave whose magnitudes do not match. Guaranteed: the gap never rises. Not guaranteed: gap 0, the original wave, or a pleasant sound.

**§5.** One mel column of the clip (0.48 s): between 200 and 920 Hz the mel table gives the 201-row column back almost exactly; between 2,000 and 2,840 Hz, where one band covers several rows, the strongest rows (2,280 and 2,320 Hz, true level 11 dB) come back at 9 and 11 dB, but the valleys beside them (2,240 and 2,360 Hz, true −7 and −4 dB) come back at 5 and 8 dB: filled in by 12 dB. Total error of the recovered magnitudes: −15.2 dB although the recovered column reproduces the mel table to 1 part in 10,000.

**§6.** Dilations 1, 2, 4, 8 with filter length 2: look-back 1 + (1+2+4+8) = 16 samples, drawn as a tree. General: 1 + (filter − 1) × sum of dilations. One block 1…512: 1,024 samples = 64 ms at 16,000 samples/s. Three blocks: 3,070 samples = 192 ms. Check against Tacotron 2's table (filter 3, 3 × (1…512)): 1 + 2 × 3,069 = 6,139 samples = 255.8 ms at 24,000. A small bridge before the network: a pure 1,000 Hz tone is continued exactly by 1.848 x[n−1] − x[n−2], so the past does carry the next sample. Mu-law: 0.01 → level 157 → 0.0102; plain 8-bit gives 0.0078. 0.003 → level 141 → 0.0031; plain 8-bit gives 0. Speed: Parallel WaveNet's authors report 172 samples/s for their sample-by-sample model; 24,000 / 172 ≈ 140 seconds of computing per second of sound. Training is parallel because the true past is known.

**§7.** Why not just compare with the recording sample by sample? The mel table does not fix the starting point of a tone. The average of eight equally spaced starting points is exactly flat (peak 0), so a model rewarded for the smallest average squared error would fade the tone out. Hence losses that ignore the starting point (mel) plus discriminators that see the wave. Period picture: write 12 samples in rows of 3; samples 3 apart line up in columns. HiFi-GAN's numbers: 80 mel rows, hop 256 = 8·8·2·2, loss = adversarial + 2 × feature matching + 45 × mel. The authors' ablation (5-point listening score): full small model 4.10, without the period discriminators 2.28, without the mel loss 3.25. The Vocos route: predict magnitude and angle per frame, then the known inverse STFT.

**§8 hand trace.** Frame (0.76, 0.76, −0.14, −0.14). Encoder: half the sum, and half of (first two minus last two): code (0.62, 0.90). Decoder: ((a+b)/2, (a+b)/2, (a−b)/2, (a−b)/2). It keeps energies equal, so errors can be read on either side.

| Codebook (4 rows, 2 bits) | Row chosen | Left over | Wave so far | Signal over error |
|---|---|---|---|---|
| (±0.5, ±0.5) | (0.5, 0.5) | (0.12, 0.40) | 0.5, 0.5, 0, 0 | 8.4 dB |
| (±0.4, 0), (0, ±0.4) | (0, 0.4) | (0.12, 0) | 0.7, 0.7, −0.2, −0.2 | 19.2 dB |
| (±0.1, 0), (0, ±0.1) | (0.1, 0) | (0.02, 0) | 0.75, 0.75, −0.15, −0.15 | 34.7 dB |

Bit rate worked on the page: SoundStream's own numbers are linked to Multimodal Tokenization; here Mimi, 12.5 frames/s × 8 codebooks × 11 bits = 1,100 bits/s against 24,000 × 16 = 384,000 for plain samples, about 349 times fewer.

**§10.** Shifting a sine by d samples leaves an error of size 2 sin(π f d / f_s). One sample (1/16 ms): 200 Hz scores 22.1 dB, 1,000 Hz 8.2 dB, 3,000 Hz −0.9 dB. Main table in section 6 of this file.

## 5. Terms and symbols (for nlpcv-terms.md)

Reused unchanged: f_s, n, x[n], H, N, W, m, T, k, K, b, B, Z[k,m], f_0.

New: **vocoder**; **phase** (each wave's starting angle; ∠Z); **magnitude gap** (sum of squared magnitude differences; in dB relative to the target for long clips); **look-back** in samples, R_b (the page writes "look-back" in words because R is taken); **dilation** d_l; **codebook**, **row**; N_q number of codebooks; K_q rows per codebook (bits = log2 K_q); **stride** s_c (samples per code frame) and code frame rate f_s / s_c, always written "code frames" to keep it apart from the 10 ms spectrogram frames; **left over** r_q (residual); **bit rate**; **delay**; **real-time factor** = computing time / sound duration (below 1 is fast enough; papers that print the inverse are converted, and the page says so); **SI-SDR**; **MOS**; **MUSHRA**.

## 6. Checks already run (processor only, seconds each)

Scripts are in the session scratch folder `synth/` (`pilot1.py` to `pilot5.py`) and will be rewritten as the lesson's programmes.

1. **Tiny loop.** 1,275 combinations of small targets and 5 starts, 25 rounds: the gap never rose (largest increase 7e−15); 81% had a gap above 0.001 at round 25. This share is for a toy with four samples and hand-picked starts; it is not a rate for real sound.
2. **Griffin-Lim on see-two**, W = N = 400, H = 160, random starting angles, 3 seeds. Gap in dB at 1, 2, 10, 32, 100 rounds: −4.9/−9.5/−13.6/−17.4/−20.3; −4.5/−8.6/−14.1/−17.8/−22.2; −5.1/−9.1/−14.5/−17.4/−20.3. All angles set to zero: −1.4. Fast version (momentum 0.99) at 100: −26.6, −27.5, −27.4, but its gap did rise in some rounds (by up to 0.02 dB). Correlation with the original wave after 100 rounds: −0.09, 0.00, −0.08.
3. **Mel route** (80 HTK bands, 0–8,000 Hz, not normalised, power): magnitudes recovered to −15.2 dB; after 100 rounds the gap to the true magnitudes is −14.2 dB, against −20.3 from the true magnitudes (one seed).
4. **Frames joined with angle zero**, steady tones of amplitude 1: at 1,000 Hz extra lines at 900 and 1,100 Hz (0.09 against 0.34) and a level that swings between 0.17 and 0.53 every 10 ms; at 1,050 Hz the level swings between 0.11 and 0.38 and the energy sits at 1,000 and 1,100 Hz, not at 1,050.
5. **Changed copies of see-two.** Score columns: signal over error; SI-SDR; mean difference of log magnitudes (floor −40 dB).

| Copy | SNR | SI-SDR | Log-magnitude difference |
|---|---|---|---|
| 1 sample later (0.06 ms) | 2.8 | 0.7 | 0.08 dB |
| 8 samples later (0.5 ms) | −0.3 | −5.6 | 0.52 dB |
| upside down | −6.0 | no error | 0.00 dB |
| half as loud | 6.0 | no error | 5.33 dB |
| white noise added, 20 dB | 20.0 | 20.0 | 8.76 dB |
| everything above 4,000 Hz removed | 8.3 | 7.6 | 6.85 dB |
| Griffin-Lim, 100 rounds | −3.4 | −20.8 | 0.95 dB |

   Lesson: a wave score and a spectral score answer different questions. The spectral score also misleads: noise in silent places dominates it.
6. **Mu-law against plain 8 bits**, see-two at full, 1/10 and 1/100 level: plain 32.9, 14.9, 0.1 dB; mu-law 37.8, 35.8, 23.8 dB.
7. **Codec without a network**: 80-sample windowed cosine frames (200 code frames/s), 64 rows per codebook, k-means, trained on 40 generated clips of 2 s, scored on 20 others. 1, 2, 4, 8 codebooks = 1.2, 2.4, 4.8, 9.6 kbit/s: 2.6, 3.7, 5.4, 7.8 dB on average. By band at 8 codebooks: below 1 kHz 14.4 dB, 1–4 kHz 4.8, above 4 kHz 2.9; at 1 codebook 4.9, 0.0, 0.3. **The test clips (seeds 1000–1019) and see-two were scored in this pilot, so the lesson's run uses new test seeds.**
8. Two-value recurrence with mu-law rounding fed back: error 0.004 at sample 100 and no growth to 1,600. Not used: it would suggest that feedback errors are harmless, which one steady tone cannot show.
9. Straight-line predictors on generated vowels gained nothing beyond about 16 past samples (3 seeds). Not used: it says nothing about networks or real speech. Tacotron 2's look-back table carries that point instead.

## 7. Drawings

1. Opening: wave → table → unknown wave, with the count of numbers under each.
2. Source and filter: pulses, resonance curve, output, in time and in frequency.
3. Two waves, one magnitude table (sign-flipped second burst).
4. Two frames of a tone at the join: 1,000 Hz adds, 1,050 Hz cancels.
5. Griffin-Lim loop as two alternating corrections, with the four-sample values on the arrows.
6. Look-back tree for dilations 1, 2, 4, 8.
7. Folding 12 samples into rows of 3 for the period discriminator.
8. Codec: samples → code frames → codebooks → samples, with array sizes at 24,000 samples/s.
9. Delay on a time line: fill the frame, look ahead, compute.

## 8. Labs (no guessing step; useful state on opening)

1. **Join two frames.** Question: when do frames with reset starting points cancel? Controls: tone frequency (1,000–1,100 Hz), "reset the angle / carry it on", play. Shows both frames, sum, midway amplitude. Opens at 1,050 Hz, reset.
2. **Run Griffin-Lim on four samples.** Controls: start (three choices), round 0–8. Shows wave, magnitudes against targets, gap line. Opens at start A, round 1.
3. **How far back can it look?** Controls: layers per block, blocks, sample rate. Shows tree (or a compressed bar), look-back in samples and ms, samples to compute for one second. Opens at 4 layers, 1 block, 16,000.
4. **Spend bits on a codec.** Stored results of the codec without a network. Controls: codebooks 1–8, which sound (two), play original/rebuilt. Shows both waves, error per band, bit rate. Opens at 4.
5. **Score a changed copy.** Controls: change (shift, flip, quieter, noise, high part removed), amount. Shows both waves, the two spectra, SI-SDR and log-magnitude difference. Opens at a shift of one sample.

Sounds in labs 1, 4, 5: built at `audio.sampleRate` (stored sounds are resampled by the browser), peak at most 0.15, 20 ms fades, one at a time, stop button, never automatic, described in words and numbers beside the button.

## 9. Programmes (`public/learn-code/synth/`; NumPy, processor, under 200 MB)

| File | Data | Does | Time expected |
|---|---|---|---|
| `make_sound.py` | none | sines; pulses through the two-coefficient filter; writes two wave files | 1 s |
| `griffin_lim_tiny.py` | four samples | the §4 table | 1 s |
| `griffin_lim_clip.py` | see-two (made by the Audio Sampling programme) | gap by round for magnitudes and for mel | 20 s |
| `look_back.py` | none | look-back of several published settings; mu-law levels | 1 s |
| `residual_codec.py` | generated clips, new test seeds | codebooks, bit rate, error by band | 30 s |
| `score_wave.py` | see-two | the table of changed copies | 5 s |

The page also shows a short untested outline for a published codec library only if Multimodal Tokenization's EnCodec programme does not already serve; the plan is to link that one.

## 10. Practice (answers stay in the practice block)

1. Look-back for filter 3, dilations 1, 3, 9, 27, at 22,050 samples/s. *Answer: 1 + 2 × 40 = 81 samples, 3.7 ms.*
2. A codec at 48,000 samples/s, stride 960, 6 codebooks of 4,096 rows. *Answer: 50 × 6 × 12 = 3,600 bits/s; 768,000 / 3,600 ≈ 213 times fewer than 16-bit samples.*
3. Residual trace for code (−0.45, 0.30) with the three codebooks of §8. *Answer: (−0.5, 0.5), left (0.05, −0.20); (0, −0.4), left (0.05, 0.20); (0, 0.1), left (0.05, 0.10). Energies 0.2925 → 0.0425 → 0.0425 → 0.0125. The second codebook does not help here: its rows are too long for what is left, and a row of zeros would do as well.*
4. Hop 10 ms, all frame angles reset: which of 1,200, 1,240 and 1,250 Hz cancels midway? *Answer: 12, 12.4, 12.5 turns; 1,250 cancels; 1,240 has |cos(12.4π)| = 0.31.*
5. Diagnose: SI-SDR −15 dB, log-magnitude difference 0.3 dB. *Answer: suspect a shift or changed angles; find the best alignment first, then score again and listen. It is not proof of a good wave.*
6. Diagnose: a codec's delay is 80 ms and its real-time factor 0.2, yet a second user hears nothing for 1 s. *Answer: neither number contains buffering or the network; measure each stage on the time line.*
7. Main task: extend `residual_codec.py` with a second codec at the same bit rate but longer frames; fix seeds and the measure first; report error by band and delay together. Checks for the learner's own work are listed instead of one answer.

## 11. Misconceptions to meet on the page

- "A spectrogram is the sound." It lacks the angles; a mel table lacks detail too.
- "Griffin-Lim recovers the original." It looks for a wave whose magnitudes fit.
- "More rounds always fix it." Start B stops at round 1.
- "WaveNet is slow because it is large." The order of work is the cause: each sample waits for the one before.
- "The vocoder's loss is the difference from the recording." The mel loss compares tables; discriminators judge waves.
- "Bit rate tells the quality." It is a cost; EnCodec's listeners scored 3 kbit/s speech differently from 3 kbit/s music.
- "Real-time factor is delay."
- "A higher signal score means better sound." See Mimi and EnCodec in the ledger.

## 12. Claim ledger (all accessed 23 December 2026)

| Claim | Source and how it was read |
|---|---|
| Dilations 1…512 per block, look-back 1,024; training parallel, generation sequential; 256 mu-law levels; look-back about 300 ms; listening scores 4.21 WaveNet, 3.86 joined recordings, 4.55 natural 16-bit (US English) | WaveNet, arXiv 1609.03499, paper text |
| 172 samples/s against more than 500,000; both 4.41 | Parallel WaveNet, arXiv 1711.10433, paper text; one graphics card, batch 1 |
| Griffin-Lim 3.94 and WaveNet 4.51 from the same linear spectrograms; look-back table | Tacotron 2, arXiv 1712.05884, paper text |
| Magnitude projection view; gap does not rise; limits are critical points | arXiv 2306.12504, paper text, reporting Griffin & Lim 1984. **The 1984 paper could not be opened**; it is credited through this one |
| The loop can stop at a local minimum; audible phase distortion | Aalto speech processing book, Griffin-Lim page |
| Most changed STFTs belong to no wave; least-squares overlap-add | FMP notebooks C8S1 |
| Library defaults: 32 rounds, momentum 0.99, random start | torchaudio GriffinLim documentation |
| HiFi-GAN architecture, losses, ablation, speeds, 4.36 against 4.45 recorded | arXiv 2010.05646 and the official `config_v1.json` |
| Vocos predicts magnitude and angle; listening scores: recorded 3.81, BigVGAN 3.64, Vocos 3.62, iSTFTNet 3.57, HiFi-GAN 3.54, each ±0.15–0.16; the authors' speeds | arXiv 2306.00814, paper text; speeds are times real time on the authors' machines |
| BigVGAN: up to 112M parameters | arXiv 2206.04658, **abstract only**; no other claim from it |
| SoundStream: stride 320, one model for many rates, delay 7.5/13/26 ms at one rate | arXiv 2107.03312, paper text |
| EnCodec: 13.3 ms; speech listening scores 49.2, 67.0, 83.1, 90.6 at 1.5, 3, 6, 12 kbit/s, hidden reference 95.5; the discriminator with the best signal score (7.35 dB) had listening score 60.7 against 77.5 for one at 6.67 dB | arXiv 2210.13438, paper text and `core_vq.py` |
| DAC: without the adversarial loss SI-SDR falls from 9.12 to 1.07 dB while mel distance goes from 1.09 to 1.13; the authors describe "buzzing" | arXiv 2306.06546, paper text |
| Mimi: 12.5 code frames/s, 8 × 11 bits, 80 ms; adversarial training only: automatic score 1.84 and listeners 81.0, with reconstruction losses 2.82 and 58.8 | Moshi, arXiv 2410.00037, paper text and published configuration |
| SI-SDR formula | arXiv 1811.02508, parts |
| Hidden reference, 3.5 and 7 kHz anchors, 0–100 scale, rule for excluding listeners | ITU-R BS.1534-3, parts |
| Listeners remain the reference; automatic scores misjudge generative codecs, which can swap speech sounds | IETF draft-ietf-mlcodec-test-battery-00, 23 June 2026; a work in progress |
| Transparency duties for synthetic audio apply since 2 August 2026; the code of practice is voluntary | European Commission page on the code of practice. The page gives no legal advice and links there; the later date for older systems came only from law-firm pages and is left out |

**Current systems (dated table in §11).** ZipCodec (10 September 2026: 6.25 code frames/s, 0.80 kbit/s, 160 ms, 842M parameters); Voxtral codec (April 2026: 12.5, 2.14 kbit/s, delay not given); Qwen3-TTS tokenizers (January 2026: 12.5 with 16 codebooks of 2,048 = 2.2 kbit/s; sample rate not disclosed); Flow2GAN (version of 8 March 2026: 1, 2 or 4 steps; listening scores 4.39, 4.56, 4.58). The last three were read through a page reader, not as PDF. Scores from different papers are never placed in one ranking.

## 13. Failure table for §11

| What you see | Likely cause | First check |
|---|---|---|
| level swings at the hop rate | angles do not fit between frames | envelope spectrum at f_s / H |
| tone weak or missing | averaged starting points | spectrum of the output against the mel input |
| everything pitched or timed wrongly | sample rate, hop or mel settings differ between table and vocoder | compare all settings, including top frequency and normalisation |
| fine on true tables, poor on predicted ones | predicted tables are smoother than training tables (Tacotron 2) | run the same clip from both |
| words changed at very low rates | decoder filled in a likely sound | word test with listeners, not only a quality score |
| signal score poor, spectra equal | shift or angle change | align, then score |

## 14. Consent and disclosure

One paragraph: a decoder that makes convincing speech can be used to imitate someone. Get the person's agreement for the stated use, tell listeners that a voice is synthetic, and keep a record; link to the Commission page and name Voice Cloning & Speaker Adaptation (planned). No imitation is shown.

## 15. Ending links

Published: Audio Sampling; Multimodal Tokenization; VQ-VAE; GAN Fundamentals; Audio Classification & Sound Event Detection (check status at build). Planned, no anchor: Speech Recognition (ASR) & Text-to-Speech (TTS); Voice Cloning & Speaker Adaptation; Audio/Music Generation; Source Separation & Audio Denoising.

## 16. Author-drafted blueprint

- Outcome: the learner can say what a description lost, rebuild a wave from magnitudes, compute a look-back and a bit rate, quantise a frame by hand and choose tests that match the claim.
- Core example: see-two, and the four-sample cases.
- Baseline: zero angles for Griffin-Lim; plain 8-bit for mu-law; one codebook for the codec.
- Failure studied: a good spectral score with a bad wave score, and the reverse.
- Transfer: practice 5 to 7.

## 17. Short runs worth doing in stage 2 (no training, no queue, each under a minute)

Seeds and settings are fixed here, before the runs.

1. **Griffin-Lim**, seeds 10–19, rounds 1, 2, 10, 32, 100, from true magnitudes and from 80 mel bands, plus zero angles. Report every seed as a thin line. Split in two calls if it passes one minute.
2. **Frame joining**: tones 1,000–1,100 Hz in steps of 5, angles reset against carried on; level swing and strongest line.
3. **Codec without a network**: the setting of check 7; codebook seeds 0, 1, 2; train clips from seeds 0–2; test clips from seeds 2000–2019, scored once.
4. **Changed copies**: the table of check 5 with noise seeds 1–5 and Griffin-Lim seeds 10–14.
5. **Mu-law against plain 8 bits** at five levels.

## 18. Open points for the reviewer

1. Is "rough" allowed? We measure a level that swings 100 times a second. No source on how such swings are heard was read, so the plan is to report the swing and quote DAC's and Aalto's descriptions as theirs.
2. Length: §2 and §5 could become short "Deeper" blocks if eleven sections are too many.
3. Practice 3 shows a codebook that does not help. Keep it as a surprise, or give the hint in the question?

## 19. Run plan for stage 2 (written before any of these runs was scored, 23 December 2026)

Programmes in `public/learn-code/audio-synthesis/`, processor only, one call to the queue, no training of a network.

1. `griffin_lim_clip.py`: see-two and one more generated clip (`random_clip`, seed 3000, 1.2 s). Two magnitude tables (true; from 80 HTK mel bands with 200 correction rounds) × two kinds of angles (true; searched). Searched: seeds 10–19, 100 rounds, the same seeds in every arm, no momentum. On see-two also: momentum 0.99, and overlap-add without the second window, same seeds. Reported: gap to the true magnitudes over all N rows, correlation, number of rises, every seed in the CSV.
2. `join_frames.py`: tones 1,000 to 1,100 Hz in steps of 5; angles counted from each frame's centre; reset against carried on.
3. `kmeans_codec.py`: 80 samples per code frame, 64 rows, 8 codebooks, 8 k-means rounds, 40 training clips of 2 s. Three runs, seeds 0, 1, 2: one generator per run makes the training clips and then draws the starting rows. Test clips: seeds 2000–2019, the same in all runs, scored once. Reported: SNR of every clip and energies in three bands.
   *Settings tried before:* the pilot script was first started with a list of three settings (80/64, 80/256, 320/256 rows, 100 clips, 15 rounds); it was stopped before it had printed anything, so none of those scores was seen. After that only 80 samples, 64 rows, 40 clips, 8 rounds was scored, on test seeds 1000–1019 and see-two. The design reviewer repeated that run.
4. `score_wave.py`: copies of see-two; noise seeds 1–5; Griffin-Lim seeds 10–14.
5. `look_back_and_levels.py`: mu-law against even 8-bit steps at five levels.
6. For the solution of practice 7: 160 samples per code frame with 8 codebooks against 80 samples with 4 (both 4.8 kbit/s), seeds 0–2, its own test clips 4000–4019, scored once.

## 20. Answers to the design review (all ten accepted; 24 December 2026)

This section replaces sections 4, 8, 9 and 10 wherever they differ.

| # | Required change | What was done |
| --- | --- | --- |
| 1 | Nine sections, four labs | Sections: 1 description to wave (recipe sound as a deeper block), 2 what magnitudes do not say, 3 Griffin-Lim and the mel loss, 4 WaveNet, 5 all samples at once, 6 codecs, 7 streaming and delay, 8 testing, 9 failures, systems, consent. Break after 4. Shortest route 1–6, then 8. Look-back lab dropped. |
| 2 | Start B | [1, 0, 1, 0]: gap 8, then 6 for ever; 200 of 200 starts scattered round it end at the same place (`griffin_lim_tiny.py`). |
| 3 | Guarantee | Three-term inequality, its two steps in words, five conditions, what is not promised; shortcut without the second window and the fast version measured separately. |
| 4 | Angle from the centre | Drawing, lab 1, practice 5 and `join_frames.py` all count from the frame's centre; one warning about the FFT's own time origin. |
| 5 | How networks learn | `learning_steps.py`: one WaveNet step on four levels, and flat against shifted tone with squared error, size loss and invented judge answers. The page says no network was trained or run. |
| 6 | K-means codec | A paragraph "What this codec is not" beside its first figure; the same limits under lab 3. Voxtral's unequal design and its rate are given. |
| 7 | 2 × 2 comparison | `ArmsFigure`: sizes true/mel by angles true/searched, two clips, ten starts each, every start drawn. |
| 8 | Codec settings | Disclosure sentence on the page; see-two called an example; practice 4 asks openly and links Multimodal Tokenization. Programme renamed `kmeans_codec.py`. |
| 9 | Listening | One player for the page, pairs share one scale, peak and mean power printed, every sound drawn; no practice needs hearing. |
| 10 | Sources | 4.21 is paired with 240 ms only; BigVGAN only through Vocos's table; the dated table says "authors' figures" and "not a ranking". |

Also: 34.8 dB (not 34.7); the page never says how our sounds sound; floor printed with the spectral score.

Practice has eight tasks: the list in section 10 plus one learning step (number 2), so later numbers move up by one.

Sources read again or added on 23 December: Qwen3-TTS (2601.15621, table 4), Flow2GAN (2512.23278v2, table 1), Voxtral TTS (2603.25551v2), Vocos table 2, ZipCodec (2609.11642v1), the Commission's page on the code of practice, the Aalto chapter on Griffin-Lim. On 24 December every quoted score of HiFi-GAN, WaveNet, Parallel WaveNet, Tacotron 2, EnCodec, DAC, Mimi and BS.1534 was compared once more with the paper's text.

**Author-drafted blueprint, corrected.** Outcome: name what a description lost and choose a generator and a test that fit. New ideas in order: magnitudes without angles; joining; the loop and its guarantee; the second loss; look-back and levels; why squared error prefers silence; judges; leftovers in codebooks; rate; delay against speed; scores against questions. Each is first shown by a drawing or a hand calculation, then by a programme.

## 21. Results of the runs (24 December 2026, NumPy 2.4.4, processor only)

All five ran in one queue call, exit 0: 2, 46, 42, 4 and 66 s. Seeds and settings as in section 19. Every single result is in the CSV files.

- **Mel fit.** The first output reported the worst relative error of the powers found from the mel table: 33 and 73 times the wanted power. Cause: the search follows the loud bands and leaves a few very quiet ones behind. Total misfit is 0.002% and 0.048% of the power; 0.1% and 0.7% of the bands are more than 1 dB off (at least 46 and 18 dB below the loudest). The programme now prints these figures instead of the worst ratio; after the rerun the CSV and the saved wave were byte-identical. The page says so, and the column at 0.48 s described there does fit exactly.
- **Two by two.** see-two: true sizes, searched angles −24.3 to −17.7 dB, correlation −0.32 to 0.43; mel sizes, searched angles −14.9 to −13.4 dB; mel sizes, true angles −20.5 dB, 0.994. Second clip: −23.3 to −20.7; −12.9 to −12.6; −18.4, 0.990. No rise in 40 plain runs.
- **Without the guarantee.** Fast version: better end, rises in 7 of 10 starts. No second window: worse end than every plain run, rises in 4 of 10.
- **K-means codec.** 2.4 to 7.6 dB from 1 to 8 codebooks; no stage lowered any of the 60 results; low band 14.3 dB, high band 2.9 dB at eight. 64% of the test power lies below 1 kHz.
- **Longer frames (practice 8).** −0.21 dB on average, better in 12 of 60 pairs; pairs share 20 clips. Reported on the page as a small loss with twice the wait. Only the print lines of that programme were changed after the first run.

**Changes from the plan.** Practice 3 has seven codebooks of 1,024 rows, not six of 4,096: the codec lab shows 3,600 bits per second and "213 times fewer", which were the answers.

## 22. After closure round 1 (24 December 2026)

- **Another answer to the same mel table.** Exact non-negative least squares (SciPy 1.16.2, column by column, not shipped), true angles: see-two misfit 2e-16, gap −11.52 dB, correlation 0.945; second clip −9.46 dB, 0.909; 62% of the rows are zero. Equal to the closure reviewer's figures. The gap for "mel sizes, true angles" therefore belongs to our search (−20.5 and −18.4 dB) and not to the mel table alone; section 3 says so.
- **Practice 5** measured with `joined()` and `join_frames.H = 80`: 1.00, 0.67, 0.53, 0.00 at 1,200, 1,240, 1,250 and 1,300 Hz. The squared window is 0.818 at 2.5 ms and 0.119 at 7.5 ms from the centre.
- The printed layout of eight programmes changed. `griffin_lim_clip`, `kmeans_codec` and the practice 8 programme were rerun: CSV files byte-identical.
