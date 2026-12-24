# Source Separation & Audio Denoising (Demucs, Band-Split RNN): stage 1 design

Topic id `source-separation-audio-denoising-demucs-band-split-rnn`, position 45, track NLP, CV & Multimodal, level advanced, strategy "models". Written 24 December 2026. The catalogue holds no blueprint and no prerequisite ids; section 16 is drafted by the author. Title kept: both named models are taught.

## 1. Decisions

- **One question for the page:** two sounds were added into one list of numbers. Every split adds up to the same recording, so what lets a program choose the right one, and how do we know that it did?
- **Nine sections, two sittings** (break after 5). Shortest route: 1, 2, 3, 6, 7, 8 and the consent part of 9. Sections 4 and 5 join the second reading.
- **Scoring comes third**, before the first experiment, because every later section prints scores.
- **All sounds are generated**, so the true parts are known. What that leaves out is said once, early: real voices, rooms, microphones, compression, people reacting to noise.
- **One small learned mask in NumPy** (about 8 s per training, processor). No separation network is run. Demucs, Hybrid Demucs and Band-Split RNN are explained from their papers, and the page says so.
- **Nobody has listened.** Every sound is an extra with a drawing, numbers and a text description. Statements about how something sounds are credited to a paper's listeners.

| Subject | Owner | Here |
|---|---|---|
| STFT, phase, frame time, overlap-add inverse | Audio Sampling (published, accepted) | one-sentence reminders; links to its sections 5, 7, 9, 12 |
| Rebuilding a wave without its phase | Audio Synthesis (in the manifest, still being built) | link, no anchor; here the mixture's phase is reused |
| Microphones, delays, direction, beamforming | Spatial Audio (in the manifest, being corrected) | one paragraph and a link, no anchor |
| Several mixtures of the same sources, instantaneous and delayed | Independent Component Analysis (published) | link; see topic note below |
| Parts-based tables, reuse of mixture phase | Non-negative Matrix Factorization (published) | one sentence as the classical learned route |
| U-Net for pictures | Semantic, Instance & Panoptic Segmentation | one-sentence recall, no anchor |
| Best one-to-one matching | Object Detection; Network Flow (published) | link; two and three outputs by hand |
| Recurrent networks | RNNs, LSTMs & GRUs (published) | link; used inside the band-split block |
| Who spoke when; copying a voice | Speaker Diarization; Voice Cloning (both planned) | named only |

**Topic note, 12 September 2026 (instantaneous against delayed mixtures): adapted and partly rerouted.** The published ICA lesson already works a delayed two-channel example, so the note's counterexample is not repeated. Section 1 says that this lesson has one microphone, so there is no second equation, and that with several microphones arrival times give more equations, which rooms smear. It links ICA and Spatial Audio. The licensed real example is not included: no real separated recording is on this machine.

## 2. Prerequisites (exact catalogue titles, all in the manifest)

1. Audio Sampling, Spectrograms & Speech Data Pipelines
2. Complex Numbers, Fourier & Laplace Transforms
3. RNNs, LSTMs & GRUs

Helpful, linked at use: Independent Component Analysis (ICA); Non-negative Matrix Factorization (NMF); Semantic, Instance & Panoptic Segmentation; Spatial Audio & 3D Sound Processing; Audio Synthesis Fundamentals (Vocoders, WaveNet, Neural Audio Codecs).
Exact spelling of each helpful title is copied from the catalogue at build.

## 3. Opening bridge

Audio Sampling turned a clip into a table Z of 201 rows by one column per frame, and back without loss. Now two sounds are in one clip. The first screen draws three waves: a generated voice, a generated hiss, and their sum. Under the sum, two different pairs of waves that both add up to it. Adding was easy; which pair was it?

## 4. Concept ladder

| § | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| 1 | Two sounds, one list of numbers | samples | any split fits: 5 = 2 + 3 = 9 − 4; so knowledge must come from outside the sum. Three sources of knowledge: where each sound puts its energy; a stretch where one is alone; many examples. Speech and noise, two speakers, song and stems are one task with different targets | Where do the parts differ? |
| 2 | Put a mask on the table | Z, magnitude, angle | cells add as arrows; mask = one number per cell; yes/no and ratio masks by hand; the mixture's angle is kept, so an error stays | How large is the error over a whole clip? |
| 3 | Score a separation | sums of squares, dB | SDR, SI-SDR, improvement; silence, quieter copies, a lost quiet part, silent target | How good can a mask be if we know the answer? |
| 4 | The best a mask can do | 2, 3 | masks made from the true parts as a ceiling; overlap sets it; the window length moves it; a complex mask removes the angle error but not the need to know | We do not know the parts. What can we measure instead? |
| 5 | Denoising without training | 2, 3 | estimate the noise from a quiet stretch, subtract, set negatives to zero; the specks and their share; over-subtraction and floor; what it assumes | What if the noise changes, or is never alone? |
| 6 | Learn the mask from mixtures we make | 2, 3, 5; a two-layer network | add clean sounds, so the answer is known; loss, one update; baselines; what happens on a noise never met, in a room, with a second voice | Two voices: which one is "the voice"? |
| 7 | Two voices: which output is which? | 6 | fixed order punishes a right answer; best order; per frame against per clip; count of orders | Masks keep a ceiling. Must we mask? |
| 8 | Beyond a real mask: Demucs and Band-Split RNN | 4, 7, RNN, U-Net recall | samples in, samples out; two branches; complex table split into bands; dated results | Which can be used, where, and may I? |
| 9 | Use it with care | all | delay in a call; made mixtures against real recordings; transcription and hearing aids; stems and rights; private speech; current tools and collections | practice |

## 5. Section details fixed now

**§2, three cells by hand.** Z_1 is the wanted sound's cell, Z_2 the other's, Z = Z_1 + Z_2. Ratio mask = |Z_1| / (|Z_1| + |Z_2|). Yes/no mask = 1 where |Z_1| > |Z_2|.

| Cell | Z_1 | Z_2 | Z | Ratio mask | Its result | Distance to Z_1 | Yes/no: distance | Smallest distance of any real mask |
|---|---|---|---|---|---|---|---|---|
| same direction | 3 | 1 | 4 | 0.75 | 3 | 0 | 1 | 0 (mask 0.75) |
| right angle | 4 | 3i | 4 + 3i | 0.571 | 2.286 + 1.714i | 2.424 | 3 | 2.4 (mask 0.64) |
| opposite | 3 | −2 | 1 | 0.6 | 0.6 | 2.4 | 2 | 0 (mask 3, above 1) |

The mixture's arrow is a line; a real mask moves along it, so the smallest error is the distance from Z_1 to that line. In the opposite cell the sounds cancelled each other and a mask between 0 and 1 cannot bring back what is not there. In the last cell the yes/no mask happens to be closer than the ratio mask: no mask is best in every cell. Two versions of the ratio mask exist (magnitudes or powers); papers do not always say which. "Ideal mask" in papers = computed from the true parts; the page writes "mask from the true parts".

**§3 by hand.** Wanted s = [2, 2, −2, −2], other = [1, −1, 1, −1], mixture x = [3, 1, −1, −3].

| Output | SDR | SI-SDR | Improvement in SDR |
|---|---|---|---|
| mixture, untouched | 6.02 | 6.02 | 0 |
| half of the other sound removed: [2.5, 1.5, −1.5, −2.5] | 12.04 | 12.04 | 6.02 |
| the same at half level | 5.76 | 12.04 | −0.26 |
| silence | 0 | undefined | −6.02 |

- SDR = 10 log10(sum s² / sum (s − ŝ)²). SI-SDR first scales s to fit ŝ: a = <ŝ, s>/<s, s>, then compares a s with ŝ − a s. Same form as the shared terms file. Say whether means are removed first.
- **Silence scores exactly 0 dB.** On a mixture at −6 dB, a program that outputs nothing "improves" SDR by 6 dB. With equal parts, halving the mixture raises SDR from 0 to 3.01 dB and SI-SDR not at all (the paper's own example).
- **A lost quiet part hides.** In 10 pilot voices the energy above 3,000 Hz was 0 to 15% of the total. Deleting it all leaves SDR between 8.3 and 44 dB. So score pieces and bands as well as the clip.
- **Silent target:** sum s² = 0. SDR is minus infinity whatever is left over, and SI-SDR has no meaning. Report the leftover level in dB instead. The museval tool drops such frames; a loss can pool all outputs into one ratio (SA-SDR). Dropping hides exactly the clips where nothing should be heard.
- **Four things are called SDR.** Plain ratio (papers: SNR, uSDR); SI-SDR; the older toolkit's value, which first bends the reference with a 512-value filter; museval's median of 1 s pieces, then median of songs (cSDR). Never compare across them.

**§4 run.** Masks from the true parts; mixtures at 0 dB; window 5 to 128 ms. Pilot, 8 clips, mean SI-SDR of the magnitude ratio mask, at 5, 20, 64, 128 ms: voice with white noise 11.3, 11.3, 13.0, 13.0; two voices seven semitones apart 8.3, 9.9, 14.5, 15.3. Best mask limited to 0 to 1 gives 1.1 to 2.0 dB more. Overlap measure: 2 × sum of the smaller power / sum of both powers; it falls as the score rises. Expected effect to explain: a longer window separates harmonics; the price is delay (§9) and blurred onsets. In the pilot nothing got worse at 128 ms, so the page must not claim a best middle value from this run.
A complex mask is Z_1 / Z: exact wherever Z is not 0. The ceiling goes; the question of how to know Z_1 stays. If two sounds fill the same cells, only neighbours, repetition or learned habit can say how to divide them.

**§5 by hand.** Noise power in one row over five quiet frames: 0.1, 0.4, 1.9, 0.6, 2.0; mean 1.0. Subtract the mean, negatives to zero: 0, 0, 0.9, 0, 1.0. The noise was not lowered evenly: three cells vanish, two stay as islands. For steady random noise a cell's power spreads as an exponential, so a cell survives subtraction of α means with share e^(−α): 0.37, 0.14, 0.02 for α = 1, 2, 4. Pilot: 0.38, 0.15, 0.03 for white noise. Total noise power left −4.2, −8.3, −15.9 dB.
**The trade:** white noise, mixture 5 dB, 10 clips: SDR 8.9, 11.4, 12.2, 10.8 dB at α = 1, 2, 4, 8. At α = 4, where SDR is highest, the voice kept only 9% of its power above 3,000 Hz: the consonant-like hisses are almost gone. This is §3's hidden loss, met in practice. A floor (5% of the noise) fills the gaps between islands and lowered SDR by 0.4 to 0.9 dB at α = 1 to 4; Berouti's reason for it was listeners, not this score. The name "musical noise" is explained and credited. Smoothing the gain over time and the Wiener gain: two sentences, deeper.

**§6 pilot.** NumPy network 603 → 128 → 128 → 201, inputs log power of this frame and those 2 and 4 frames back (no look-ahead), output one mask value per row, loss = squared difference of magnitudes. 80 made mixtures of 1.5 s, white and low-heavy noise, −5 to 10 dB; 912 updates; Adam 0.001. Mean SI-SDR over 10 clips, mixture at 0 dB:

| Test mixtures | One fixed filter | Subtraction, α = 2 | Learned, seeds 0 / 1 | Ratio mask from the true parts |
|---|---|---|---|---|
| white noise (kind met) | 5.2 | 6.8 | 9.4 / 9.4 | 11.7 |
| low-heavy noise (kind met) | 5.7 | 6.7 | 10.8 / 10.7 | 12.4 |
| hum with hiss (new) | 5.8 | 10.5 | 9.7 / 9.7 | 11.9 |
| one-band noise (new) | 2.2 | 7.9 | 1.6 / 1.9 | 14.2 |
| low-heavy noise, voice in an invented echo | 5.8 | 6.7 | 9.3 / 9.4 | 12.2 |
| a second voice | −0.6 | 0.8 | 0.0 / −0.2 | 15.0 |

Three lessons: learning wins on what it met; plain subtraction wins on a new steady noise, because it measures the noise in front of it; with two voices a good mask exists (15.0) and nobody can say which voice is wanted. That last row leads to §7. The clips always begin with 0.3 s without voice, which is a gift to subtraction and must be said. In the echo arm the target is the voice with its echo.
"One fixed filter" is the giveaway check: one gain per row, the same for all clips, learned from the same training data.

**§7 by hand.** Two cells. True voices A = [4, 0], B = [0, 4]. Outputs [1, 3] and [3, 1]. Loss in the written order 9 + 9 + 9 + 9 = 36, in the other order 4. The outputs were nearly right and got the large number. Worse: if the same mixture appears twice with the names swapped, the best single answer under fixed order is [2, 2] for both outputs (loss 16 each time): half the mixture twice, which is no separation. Taking the smaller loss over the orders removes this. Two outputs have 2 orders, three have 6, but only 9 pair losses are needed.
Order chosen per frame or per clip: per frame lets a voice jump between outputs. The uPIT paper's numbers show it: 11.7 dB improvement if the frames are put in order with the true parts, −1.7 dB as the outputs come, against 9.4 dB when one order is chosen per clip (different networks and activations; quote the rows). Fixed names can work when the target has a role: vocals, drums, "the voice, not the noise". Unknown number of speakers: one sentence.
No training is run here: the hand trace shows the cause and the paper has the measurement.

**§8.**
- *Demucs* (samples in, samples out): six encoder steps, each keeping every fourth position; 4^6 = 4,096 samples, 92.9 ms at 44,100 per second, per innermost step; channels 64 to 2,048; two-layer bidirectional LSTM; a decoder that mirrors it; skip links carry fine timing. Loss: mean absolute difference of samples. No ceiling from the mixture's angle. Cost: authors' listeners (38 people, 20 samples each) rated quality 3.22 against 2.85 for Conv-TasNet and 3.03 for Open-Unmix, while the abstract itself reports bleeding between vocals and other.
- *Hybrid Demucs*: one branch on samples, one on a table (window 4,096, hop 1,024); 4^5 = 1,024, so both give one column per 1,024 samples and can be added; shared middle; the table branch goes back to samples and the two waves are added. The model may use either for any part of the sound. *HT Demucs* puts attention between the branches in the middle.
- *Band-Split RNN*: complex table, window 2,048 and hop 512 at 44,100 per second: 1,025 rows of 21.5 Hz. For vocals 41 bands: ten of 100 Hz, twelve of 250, eight of 500, eight of 1,000, two of 2,000, one for the rest. A band of 100 Hz has about 5 rows, one of 2,000 Hz about 93. Each band's real and imaginary parts go through its own layer to 128 numbers, so the table becomes 128 × 41 × frames. Then one RNN runs along time in each band (shared), one along the 41 bands in each frame; 12 such pairs; then each band gets its own complex mask. Why bands: in the paper's test on vocals, splitting finely below 1,000 Hz raised uSDR from 8.06 (V3) to 9.51 (V4), and the finest scheme gave 10.04.
- *The ceiling was passed*: on MUSDB18 the ratio mask from the true parts has 8.22 dB (median of 1 s medians, average of four stems); HT Demucs, sparse and fine-tuned, 9.20 with 800 extra songs; BS-RoFormer (band split with attention) 9.80 without extra songs. Each row states score version, extra data and who measured it.
- A 2026 replication could not reach BSRNN's published numbers with the described recipe (7.65 against 8.24 dB cSDR on average), and got 9.07 with changes. It used about 23 MWh in all. A useful lesson in reading results.
- *Deeper:* models that generate the target instead of masking (SAM Audio). A generator can write something that was never there. This is an inference of ours, marked as such; the paper part read does not discuss it.

**§9.**
- *Delay.* A table method must fill its window: total = window + look-ahead, then computing. Microsoft's 2023 challenge counts window 20 ms, hop 10 ms as 10 + 10 = 20 ms, its limit, and asks computing time of at most half the hop. Window 32 ms, hop 8 ms gives 24 + 8 = 32. Causal Demucs reports 37 ms plus 3 ms look-ahead = 40. Ties to §4: the long window that separates harmonics is too slow for a call.
- *Made mixtures against recordings.* A real recording has no true parts, because each microphone hears everybody. Mixture invariant training adds two real mixtures and asks for outputs that can be grouped back into them; one sentence and a small drawing. Judge real recordings with listeners or with the task that follows.
- *A cleaner sound is not always better for a machine:* in one study of 500 mock medical consultations, one denoiser before four speech recognisers raised the error in all 40 combinations. An older study with causal Demucs found the opposite for its recogniser. So test the whole chain.
- *Nor always for people:* 1 ms Conv-TasNet in steady noise: 20 people with normal hearing needed 0.9 dB more (worse), 19 with hearing loss 0.8 dB less, 10 with cochlear implants 5.7 dB less.
- *Rights:* getting a stem out does not give the right to publish it. The United States Copyright Office describes two works, the song and the recording, and says licences from both owners may be necessary. Other countries differ; no legal advice.
- *Consent:* pulling a private voice out of the background makes somebody heard who did not agree. Ask whether the people recorded know, keep the original, log each step, and never present a separated or generated voice as proof of what was said.

## 6. Terms and symbols (for nlpcv-terms.md)

Reused unchanged: f_s, n, x[n] (here the mixture), W, N, H, m, k, K, Z[k, m] (the mixture's table), SI-SDR, real-time factor, look-back.

New:
- **part** (papers: source); s_1[n], s_2[n] the true parts, ŝ_i the outputs; **mixture** x = s_1 + s_2; Z_1, Z_2 the parts' tables. Never S for a part: S is power in the audio lessons.
- **mask** M_i[k, m]; yes/no mask (papers: ideal binary mask), ratio mask, say magnitude or power; complex mask; **mask from the true parts** (papers: ideal, oracle). Not the padding mask of Audio Sampling.
- **SDR** = plain ratio, the same formula that Audio Synthesis calls SNR for one wave. Say so once. **SDR improvement** always beside the unprocessed mixture's value. **museval SDR** for the median-of-medians score.
- **overlap share** = 2 sum min(|Z_1|², |Z_2|²) / sum(|Z_1|² + |Z_2|²).
- α_sub over-subtraction; floor (word). **specks** (papers: musical noise).
- **output order**; fixed order, best order per frame, best order per clip (papers: permutation invariant training, utterance-level).
- **stem**: one of the mixed tracks of a song. **leftover**: what remains of the other sound (papers: interference, bleeding). **damage**: what the program did to the wanted sound (papers: artifacts).
- band: here a group of rows of Z, not a mel band; say so.
- **total delay** = window + look-ahead + computing. Not codec delay, not the delay between the ears.

## 7. Drawings

1. Three waves, and two rival splits with the same sum.
2. One cell as arrows: Z_1, Z_2, Z, and the line on which real masks can move.
3. The voice's table, the noise's table, the mixture and a mask, same axes, one harmonic marked in all four.
4. SI-SDR as a right triangle: a s along s, the rest at a right angle.
5. Score against window length, with the overlap share below it.
6. Noise power in one row over time with its mean, before and after subtraction: islands left. Beside it the small table with specks.
7. Making a training pair: two clean clips, gains, sum, target.
8. Two outputs, two voices, crossed and straight pairs with their losses; below, frame-by-frame order jumping against one order per clip.
9. Hybrid Demucs: two U-shapes, widths to scale, meeting at one column per 1,024 samples.
10. Band split: 1,025 rows cut into 41 bands to scale, the slab 128 × 41 × frames, an arrow along time and an arrow along bands, then masks.
11. Time line of a call: window filling, hop, look-ahead, computing.

## 8. Labs (four; useful state on opening, no guessing step)

1. **Mask one cell** (§2). Question: when can a mask not bring the part back? Controls: angle between the two arrows, size of the second (0 to 6, first fixed at 4), mask kind (yes/no, ratio, best between 0 and 1). Shows arrows, result, distance. Opens at 90°, size 3, ratio. Null case: angle 0, ratio mask is exact.
2. **Make two sounds overlap** (§4). Two stacks of harmonics, second pitch 0 to 12 semitones above, window 10 to 128 ms, steady tones generated by the page. Shows both tables, shared cells marked, overlap share, score of the mask from the true parts. Opens at 7 semitones, 25 ms. Null: 0 semitones, where the score cannot be read as success; say which cells nobody can divide.
3. **Subtract the noise** (§5). Stored table of one generated clip. Controls: α_sub 0 to 8, floor on/off. Shows table, specks left in the pause, voice power kept above 3,000 Hz, SDR beside the mixture's. Play mixture, result, true voice.
4. **What does the score see?** (§3). A 12-value target with a quiet last part. Controls: leftover, level, "quiet part missing", "target silent". Shows waves, SDR, SI-SDR, improvement, leftover level, score of the quiet part alone. Replaces undefined values by words.

Sound rules as in Audio Synthesis and Spatial Audio: buffers at `audio.sampleRate`, one shared scale for all members of a comparison, peak at most 0.15, 20 ms fades, one at a time, stop button, never automatic, measured level and a drawing beside each button, one plain line when the browser refuses. Mixtures are played in one ear or both alike; nothing depends on left and right.

## 9. Programmes (`public/learn-code/source-separation/`; NumPy, processor, under 500 MB)

| File | Data | Does | Expected time |
|---|---|---|---|
| `sounds.py` | generated | voice-like, noise and echo generators; table and way back | module |
| `mask_cells.py` | three cells | the §2 table | 1 s |
| `score.py` | four samples and one clip | SDR, SI-SDR, silence, half level, lost part, silent target; refuses empty, unequal, non-finite input | 2 s |
| `mask_limit.py` | generated pairs | masks from the true parts, six windows | about 40 s |
| `subtract_noise.py` | generated clips | §5 | about 15 s |
| `learn_mask.py` | generated mixtures | trains and tests the small network | about 10 s to prepare, 8 s per seed |
| `best_order.py` | hand case, 2 to 4 outputs | pair losses, orders, per frame against per clip | 1 s |
| `band_split_shapes.py` | none | the 41 bands, rows per band, array sizes; Demucs lengths; delays | 1 s |

Library route, shown and labelled **not run** (it needs a weights download): torchaudio's Hybrid Demucs pipeline or the `demucs` command, with rate, chunking, overlap and licence notes. `librosa` is used once to check our table against its own.

## 10. Practice (answers stay in the practice block)

1. **A cell at a right angle.** Z_1 = 5, Z_2 = 12i. Ratio mask, its distance, best real mask, smallest distance. *0.294 (magnitude ratio); 5.00 (4.991); 25/169 = 0.148; 60/13 = 4.62. The best real mask equals the power ratio here; that holds at right angles, not in general.*
2. **Count the specks.** 201 rows, 100 frames of steady noise, α_sub = 3. *e^(−3) = 0.0498, about 1,001 of 20,100 cells; neighbours are related, so the count varies more than a coin model suggests.*
3. **Score by hand.** s = [3, 3, −3, −3], mixture [5, 1, −1, −5], output [3, 2, −2, −3]. *Mixture 3.52 dB in both; output SDR 12.55, SI-SDR 13.98; improvements 9.03 and 10.46.*
4. **The report with missing rows** (diagnosis). Ten calls, mean SDR improvement from seven; three have no speech from the wanted person. *The three were dropped as undefined; ask for the leftover level there, all ten rows, the mixture's score and the score's version.*
5. **Three outputs.** Pair losses [[4, 1, 3], [2, 0, 5], [3, 2, 2]]. *Best total 5: output 1 to voice 2, output 2 to voice 1, output 3 to voice 3. Taking the smallest number first (0) ends at 6.*
6. **Delay of a design.** 48,000 per second, window 1,536, hop 384, one future frame, 3 ms computing per frame. *32 + 8 + 3 = 43 ms; computing 3/8 = 0.375 of the hop keeps up; fails a 20 ms limit. Without look-ahead the window alone may be at most 960 samples.*
7. **Main task.** The noise becomes 10 dB louder halfway through. Extend `subtract_noise.py` so that the noise estimate follows, without using the true parts. Fix seeds and measures first; report SDR, mixture SDR, leftover in pauses, voice kept above 3,000 Hz, for both halves. *Several answers are right; the solution shows one (running minimum of smoothed power) and names two others.*

## 11. Misconceptions met on the page

"The computer finds the original parts" (it picks a likely split); "a mask from the true parts is perfect"; "a complex mask solves it"; "subtracting the average removes the noise evenly"; "a higher SDR means nothing was lost"; "0 dB is a bad score for silence" (it can be the best number in the table); "a model trained on more noise knows every noise"; "output 1 is always speaker 1"; "working on samples means no artefacts"; "cleaner for me is easier for the recogniser"; "I separated it, so I may publish it".

## 12. Claim ledger (all opened 24 December 2026 unless marked)

| Claim | Source and how it was read |
|---|---|
| SI-SDR definition; halving an equal mixture gives 3 dB; a filter that deletes most of a voice still had 11.6 dB in the older toolkit and −4.7 dB SI-SDR | Le Roux and others, arXiv 1811.02508, text |
| IRM figures 8.22 / 8.45, 7.12, 7.85, 9.43; Demucs structure, loss, quality ratings, bleeding | Demucs, arXiv 1911.13254, text |
| Two branches, 4,096 / 1,024, sum of outputs; 7.68 on MUSDB HQ; quality 2.83 against 2.36 and absence of bleeding 3.04 against 2.37 (Demucs v2) | Hybrid Demucs, arXiv 2111.03600, text |
| HT Demucs 9.00 and 9.20; poor on MUSDB alone (7.52); score = median of medians; 26.9 to 41.4 million weights in its size table | arXiv 2211.08553, text |
| Band modules, V1 to V7, settings, uSDR and cSDR, silence handling in training | Band-Split RNN, arXiv 2209.15174, text |
| Replication numbers, energy | arXiv 2603.09187, page reader, first 100,000 characters |
| BS-RoFormer 9.80 without extra songs, 62 bands, complex mask, the 9.80 model is the six-layer one, 72.2 million weights; the 12-layer challenge model has 93.4 million and used in-house songs too | arXiv 2309.02612, text |
| Label permutation; 11.7 and −1.7; 9.4 | uPIT, arXiv 1703.06284, text; table columns to be checked on the page itself |
| Conv-TasNet: masks on a learned table; listeners 4.03 against 3.51 for the ratio mask although the automatic score PESQ ranks them the other way (3.22, 3.74) | arXiv 1809.07454, text; its tables re-extracted row by row. SI-SDR improvement on two-speaker mixtures: network 15.3 dB, causal 10.6; magnitude ratio mask from the true parts 12.2, yes/no 13.0, a phase-aware mask 13.4. Here too the yes/no mask beats the ratio mask, as in our pilot |
| Yes/no masks score worse and leave more specks; 1 s windows; MUSDB18 150 songs, 100 and 50 | SiSEC 2018, arXiv 1804.06267, text |
| Setting negatives to zero leaves small isolated peaks at random places, called musical noise; can annoy more than the noise; over-subtraction and floor from Berouti 1979 | Lu and Loizou 2008, introduction, text. Boll 1979 and Berouti 1979 were **not opened** and are credited through it |
| Real parts cannot be recorded together with the mixture; mixture invariant training | MixIT, arXiv 2006.12701, first pages |
| SA-SDR; plain SDR undefined for silence | arXiv 2110.15581, abstract page only: robust as long as one reference is not silent; quote no result figures |
| Delay rules | Microsoft, ICASSP 2023 challenge page, page reader |
| Causal Demucs 40 ms, 16 ms stride, better recognition in its test | arXiv 2006.12847, text, searched |
| Denoising raised errors in 40 of 40 | arXiv 2512.17562v1, page reader; preprint, one denoiser, noise added by program |
| Hearing results | Schulz and others 2026, Frontiers in Audiology and Otology, page reader; the text and one table give slightly different medians: check at the table |
| Two copyrights; licences from both owners may be necessary | US Copyright Office leaflet, text |
| Higher SDR can come with a worse drum attack | arXiv 2609.04224, page reader; optional |

**Tools and collections (dated table in §9).**

| Item | State when read | Licence as stated there |
|---|---|---|
| `facebookresearch/demucs` | archived 1 January 2025 | code MIT |
| `adefossez/demucs` | 4.1.0, dated 11/07/2026 in its news; little further development expected | code MIT; "The license of the weights is not clear" |
| SAM Audio | December 2025; 500M, 1B, 3B weights; prompts by text, picture mask or time span | SAM License of 19 November 2025, not a standard open licence |
| MSST framework | paper of July 2026 | code MIT (paper's table); weights not stated |
| MUSDB18-HQ | 150 songs, 44,100 per second | educational, non-commercial; per-source terms |
| MoisesDB | 240 songs (paper, search extract) | CC BY-NC-SA 4.0 in its README |
| LibriMix | LibriSpeech with WHAM noise | README states none for the result; noise CC BY-NC 4.0 (search extract): read both sources' terms |

Vendor claims for real-time suppressors found in search (Hush, Inworld) are left out: self-reported only.

**Canonical treatments compared:** the SiSEC paper with its reference masks, and the Conv-TasNet and uPIT papers' own problem statements. Also the free Aalto speech processing textbook, chapter on noise attenuation (speechprocessingbook.aalto.fi/enhancement/noise-attenuation, page reader): noise from a voice-free stretch or from running minima, subtraction, clipping, Wiener gain, masks, isolated leftovers heard as tones, a kept noise floor. It supports the order of §5 and the solution of practice 7, and is the first further-learning link. Treated there and left out here: multichannel Wiener filter (Spatial Audio territory), deep clustering (one sentence), NMF (link).

## 13. Runs worth doing in stage 2

No queue, no graphics card. Each call under a minute on two threads. Settings and seeds are fixed here, before scoring.

| Run | Settings | Test clips |
|---|---|---|
| 1. Limit of a mask | mixtures at 0 dB; windows 5, 10, 20, 32, 64, 128 ms, hop a quarter; four pairs (white, low-heavy, voices 7 and 0 semitones apart); masks: yes/no, magnitude ratio, power ratio, best 0 to 1; one call per pair | seeds 6000–6019 |
| 2. Subtraction | window 400, hop 100; α_sub 0, 1, 2, 4, 8; floor 0 and 0.05; white and low-heavy; 5 dB; noise estimate from frames 6 to 43 | seeds 6100–6119 |
| 3. Learned mask | the pilot's network and data (training seeds 0–79), 912 updates, network seeds 0–4, one call per seed, weights and every score saved | six test kinds, seeds 6200–6219, 0 dB, scored once |
| 4. Lost quiet part | delete everything above 3,000 Hz; clip score and the score of the hiss pieces alone | seeds 6100–6119 |
| 5. Solution of practice 7 | set before running, own clips | seeds 6300–6319 |

Five short processor trainings in all (run 3). **Not proposed:** a training of fixed against best order. If the reviewer wants one, it needs a network with memory, about six runs, and new sounds.

**What the pilots saw.** Clips with seeds 1000 to 1007 (run 1), 1000 to 1009 (runs 2 to 4). Pilot run 1 lost its last row (two voices at the same pitch, 128 ms) to the one-minute limit. Tried and seen: one network size, one learning rate, one training set; α_sub 0 to 8; the windows above. A first version of the mask pilot was stopped before it printed any score, and its clip count was cut from 12 to 8 for speed. The kinds of test sound in run 3 are those of the pilot, so the direction of each row was known beforehand; only the clips are new. The page says this in one sentence. Pilot scripts: session scratch folder `sep/pilot/`.

Input checks done: the way back is exact to 2e−15 at three windows; every frame has a Hann window; added noises are cut from longer streams or faded; the sounds' own segments have 10 ms fades. To do: compare our table with librosa, and rerun one row with hop 160 to show that the hop does not decide the result.

## 14. Limits to state

The voices are pulses through three resonances with random pauses; far simpler than speech. Every clip starts with a quiet stretch. The echo is random and decaying, not a room. Steady noises only. Scores are for these sounds and are not compared with any paper's.

## 15. Ending links

Published or in the manifest, no anchors except to Audio Sampling: Audio Sampling; Independent Component Analysis; Non-negative Matrix Factorization; RNNs, LSTMs & GRUs; Object Detection; Network Flow; Segmentation; Spatial Audio; Audio Synthesis. Planned: Speech Recognition & Text-to-Speech; Speaker Diarization & Verification; Voice Cloning; Music Information Retrieval; Audio/Music Generation.
Links others should gain: ICA and NMF (to §1, §2), Spatial Audio, Audio Synthesis (to §3).

## 16. Author-drafted blueprint

- Outcomes: say why a split needs outside knowledge; compute masks, their error and both scores by hand; explain specks; train a mask on made mixtures and test it on sounds it did not meet; pair outputs with voices; read a separator's score; choose a design for a delay; decide whether a use is fair.
- Core example: one generated voice with one noise, then with a second voice.
- Baselines: the untouched mixture always; silence; one fixed filter; subtraction; the mask from the true parts as a ceiling.
- Failure studied: the best clip score with the consonants gone; a learned mask on a noise it never met.
- Transfer: practice 4, 6 and 7.

## 17. Open points for the reviewer

1. Is §7 enough without a training run?
2. The α_sub = 4 result is the lesson's strongest warning about SDR. The generated hisses are quiet by our choice (0.2 of the voice's scale). Is stating that enough, or should a second level be run?
3. Four labs: should lab 1 become a drawing, since practice 1 asks for the same case by hand with other numbers?
4. "Specks" and "leftover / damage" as plain names for musical noise, interference and artifacts.

## 18. Answers to the design review, and the run plan (written 24 December 2026, before any stage 2 run)

Where this section differs from sections 1 to 17, this section holds.

| Change | Resolution |
|---|---|
| 1 Fair subtraction | alpha_sub is chosen on the 80 training mixtures, at their levels, by mean SI-SDR, from 0, 1, 2, 3, 4, 5, 6, 8. One value for both noises, because one network serves both noises; the value each noise alone would prefer is printed too. "Ahead" is written only with the count of seeds and clips. |
| 2 Conditions of the warning | white and low-heavy noise, hiss scale 0.2 and 0.4, mixtures at 0, 5 and 10 dB, alpha chosen on 16 separate clips per condition by mean SDR. Wording as allowed by the reviewer. The lab has both noises. |
| 3 Kept share for every method | voice power kept above 3,000 Hz, all test clips together, computed from the mask and the true voice's table, printed for every method in sections 5 and 6, the ratio mask from the true parts included. |
| 4 Table of section 6 | columns for the untouched mixture and a one-layer mask (603 to 201; same inputs, loss, updates, five seeds). Captions name score and level. |
| 5 Short route | sections 1, 2, 3, 4 (first result), 5 (hand case and warning), 6, 7, 8 and consent in 9. Window sweep, floor and smoothing are marked deeper. To be read alone from start to end. |
| 6 Second voice | the row label itself says "not trained for this; nothing says which voice is wanted". |
| 7 Three limits | own table: value from 0 to 1, best real mask, true angle, complex mask; shared cells named as the cause of the angle damage; window with every number. |
| 8 Four stems | all four printed, reference mask on MUSDB18, systems on MUSDB18-HQ. Checked on the rendered pages of HT Demucs table 1, Demucs tables 1 and 2, BS-RoFormer table 2, Band-Split RNN tables I to III, Hybrid Demucs tables 3 to 5, Conv-TasNet tables IV, VI, VII and uPIT table II. |
| 9 Hand steps | Demucs: half sum and half difference of pairs. Band-Split RNN: running sum along time, then along bands; then one complex mask. |
| 10 Conv-TasNet | two sentences before its first number. |
| 11 Wiener gain | named in section 2 where the power ratio mask is first shown. |
| 12 Practice 6 | says which limit is meant; 816 samples with 3 ms computing inside the limit. |
| 13 Claims | hearing study with its conditions and medians only; "all 40 combinations tested"; Demucs README wording; museval sentence dropped; silent target refused in both cases; Berouti only through Lu and Loizou. |
| Suggestions | PESQ named with the Conv-TasNet disagreement. Practice 4 keeps its own case. |
| Labs | three: overlap, subtraction, score. Lab 1 is a drawing with four cells (the fourth: a cell with one sound alone). |

**One correction to the reviewer's note on uPIT, read on the page (table II):** with target PSM and activation ReLU for both, PIT-BLSTM has 11.7 with the best order given and -1.7 as the outputs come; uPIT-BLSTM has 10.9 and 9.4 (closed condition). With sigmoid uPIT-BLSTM has 10.5 and 9.2. The page quotes the ReLU rows.

**Run plan, fixed now**

| Run | Settings | Clips |
|---|---|---|
| A `mask_limit.py` | 0 dB; windows 80, 160, 320, 512, 1,024, 2,048 samples, hop a quarter; voice with white noise, voice with low-heavy noise, two voices 7 semitones apart, two voices at the same pitch; seven outputs | seeds 6000-6019 |
| B `subtract_noise.py` | window 400, hop 100; noise from frames 6 to 43; twelve conditions; alpha chosen on seeds 6400-6415; sweep of alpha 0, 1, 2, 4, 8 with floor 0 and 0.05 for white noise and low-heavy noise at 5 dB, hiss 0.2 | seeds 6100-6119 |
| C `learn_mask.py` | training seeds 0-79, 912 updates of 256 frames, Adam 0.001, network seeds 0-4 for both the one-layer mask and the network; no setting chosen on test clips | six kinds, seeds 6200-6219, 0 dB |
| D `score.py` | everything above 3,000 Hz deleted; score of the clip and of the hiss pieces alone | seeds 6100-6119 |
| E practice 7 | settings chosen on seeds 6420-6435 | seeds 6300-6319 |

Every score of every clip goes to a CSV file. **What had been seen before:** the pilots scored the same kinds of mixtures with seeds 1000-1011, and the design reviewer scored them with seeds of their own, so the direction of most rows was known, including the unseen noises. Only the clips are new. The page says so.

## 19. What stage 2 found (24 December 2026)

All runs of section 18 were made once, with the settings and seeds written there. No setting changed after a score was seen.

| Question | Result |
|---|---|
| Does learning win? | Only on the noises of training. Against subtraction (alpha 4), mean SI-SDR per network seed: low-heavy +1.1 to +1.3 dB, 18 or 19 of 20 clips; white +0.2 to +0.4 dB, 10 to 13 clips; invented echo +0.4 to +0.6 dB, 12 to 15 clips; hum with hiss -0.3 to -0.7 dB, 3 to 8 clips; one band -9.3 to -9.8 dB, 0 clips. The one-layer mask is never ahead on noise. The page says this in counts. |
| Quiet high sounds | White noise, hiss 0.2, 5 dB: 6% kept, mask from the true parts 35%. Low-heavy: 93% and 84%. The allowed wording holds. |
| Limits of a mask, 20 ms, 0 dB | magnitudes 12.1 / 10.5 dB; true angles 17.5 / 16.5; true sizes with the mixture's angles 12.9 / 10.2. |
| Window | up to 64 ms never worse; 128 ms helps in 19, 17, 19 of 20 clips, with white noise in 9. |
| Practice 7 | alpha 4, 160 frames, factor 2.41. Second half 4.7 against 1.8 dB (20 of 20), first half 15.9 against 16.5 (0 of 20), high voice power kept in the second half 24% against 51%. |

**Added after the scores were seen:** `error_parts.py`. A first draft explained the poor result with one-band noise by noise left in and voice taken out. Measured on the
same clips and weights, the noise left in is 69% of the voice's power and the change to the voice 2%, so the sentence was wrong and was replaced. This is a description of
results, not a new test.

**Changed on the page after the design:** shared power is defined in words (twice the weaker sound's power in each cell, over all power). The complex mask is explained in
section 4 as well, because its first explanation is in a part marked deeper.

**Not done from the plan:** the comparison with librosa (its numba refuses the installed NumPy 2.4); SciPy's `stft` was used instead and agrees to 1.4e-14. The rerun of one row
with a hop of 160 samples was not made; only the exact way back at that hop was checked.

## 20. After closure round 1

`error_parts.py` answers two more questions on the same clips and weights: the one-band noise without its part above 3,000 Hz (46% of the high voice power kept instead of 11%), and subtraction
with the alpha that low-heavy noise alone prefers (5; lead of the network 1.0 to 1.1 dB, 19 or 20 of 20 clips). Both were first measured by the closure reviewer, so they confirm and do not predict.
