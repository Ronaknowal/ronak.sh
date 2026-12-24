# Spatial Audio & 3D Sound Processing: stage 1 design

Topic `spatial-audio-3d-sound-processing`, NLP/CV/multimodal track, "Speech & Audio", advanced, module position 48. Design date 23 December 2026. The inventory has no blueprint, note or prerequisite ids for this topic: everything here is **drafted by the author** and needs review. Nothing is built.

## 1. Decisions

| Question | Decision |
|---|---|
| Title | Keep the catalogue title. |
| Central question | How do two ears, or several microphones, turn tiny differences between signals into a direction, and how can we create those differences on purpose? |
| Order | Hearing with two ears, making it (filters, playback, room), storing it (ambisonics, objects), then measuring direction with many microphones, then motion, testing, use and privacy. |
| Real data | None. All sound is generated, with no voice. The page says so. |
| Head filters | **Model head**: a rigid sphere, radius 8.75 cm, ears at ±90°. No measured set is on this machine. SADIE II is Apache 2.0 on Zenodo, so shipping would be allowed, but it needs a download, so it is linked only. |
| What the model head cannot do | No outer ear, shoulders or torso. A source in front and its mirror behind give identical filters; so do all directions on one cone. It carries no height cue. The page promises left-right only, and never says a sound will seem outside the head. |
| Training | None. |

**Ownership.** Audio Sampling owns sampling, decibels, STFT. The Fourier lesson owns convolution and filters: recall in two sentences, link, use other numbers. Source Separation (planned) owns separation models: beamforming here points at a direction and does not learn sources. Speaker Diarization (planned) owns who spoke when. Camera Geometry owns two-camera depth: one sentence of comparison only.

## 2. Prerequisites (exact catalogue titles; all four in the manifest)

- Audio Sampling, Spectrograms & Speech Data Pipelines: samples, sampling rate, decibels.
- Complex Numbers, Fourier & Laplace Transforms: convolution, frequency response, phase.
- Geometry, Trigonometry & Coordinate Reasoning: sine, cosine, distance, angles.
- Vectors, Matrices & Tensor Operations: matrix times vector, for rotation.

Opening bridge: "Audio Sampling turned one microphone's air pressure into one list of numbers. That list has no left or right. Use two lists and compare them."

## 3. Concept ladder

| # | Section | Needs | Adds | Question leading on |
|---|---|---|---|---|
| 1 | One source, two arrivals | samples, distance | angle convention, ITD, ILD | How large is the delay? |
| 2 | Work out the delay for a round head | arc length, sine | Woodworth path; low-pitch formula | Does it work at every pitch? |
| 3 | Why pitch decides which cue helps | wavelength, phase | phase ambiguity, head shadow, duplex account | Do two cues fix one direction? |
| 4 | Many directions, the same two cues | 1–3 | cone of confusion, outer ear, head turn | Can we store what the ear does? |
| 5 | Filter one sound for each ear | convolution | HRIR, HRTF, measurement, individual fit | How does it reach the ears? |
| 6 | Headphones or loudspeakers | 5 | crosstalk, head-locked and world-locked | What does a room add? |
| 7 | The first reflection and the tail | distance, dB | image source, early, late, distance cues | Must we choose loudspeakers now? |
| 8 | Store the sound field | sine, cosine | first-order ambisonics, ACN, SN3D | What if the head turns? |
| 9 | Turn the field; see the blur | matrix, 8 | rotation, decoding, order | What do real formats store? |
| 10 | Channels, objects, scenes | 5, 8 | comparison; dated formats | Can we run it backwards? |
| 11 | Find a direction from a delay | 1 | cross-correlation, lag to angle, GCC-PHAT | Can we listen that way? |
| 12 | Add microphones in step | 11 | delay and sum, beam width, false directions | What if things move? |
| 13 | Moving sounds and late updates | 9 | tracking delay as an angle | How do we know it works? |
| 14 | Test it | all | degree error, front-back rate, listening tests | Where is it used, at what cost? |
| 15 | Uses, and who can be singled out | all | calls, games, hearing aids, robots, privacy | links on |

**First-pass route:** 1–5, 7 (reflection only), 8, 11, 12, 14. Marked optional: low-pitch formula, crosstalk, decoding weights, GCC-PHAT, format table, 13. The unmarked route must define ITD, ILD, HRIR, HRTF and ambisonics itself.

## 4. Conventions and symbols (for the terms file)

- Azimuth `θ_az`: 0° front, **positive to the left** (anticlockwise from above), 90° left ear. Elevation `φ_el`: positive up. Said once, drawn once.
- `τ_itd` = right-ear arrival minus left-ear arrival; positive for a source on the left. ILD = left level minus right level, dB; positive on the left.
- Head radius `r_head` = 0.0875 m; speed of sound `c_air` = 343 m/s; wavelength `λ`.
- Head filters: `g_L[n]`, `g_R[n]` (time, HRIR); `G_L(f)`, `G_R(f)` (frequency, HRTF). Not `H`, which is hop.
- Ambisonic order `N_amb` (not `N`, transform length). Channels `A_W, A_Y, A_Z, A_X`, always in that order: **ACN order, SN3D normalisation (the ambiX choice)**. Older FuMa files use W, X, Y, Z with W scaled by 1/√2.
- Array: `M_mic` microphones, spacing `d_mic`, lag `ℓ` in samples, correlation `r_12[ℓ]`; `θ_arr` measured from straight ahead of the line of microphones.
- Web Audio's axes differ (listener faces −z, y up): convert at one named function.

## 5. Hand traces (all computed on 23 December)

1. **Delay, source 30° left.** 30° = 0.5236 rad. Extra path = 0.0875 × (0.5236 + 0.5) = 0.0896 m; ÷ 343 = **261 µs**, about 4 samples at 16,000 Hz. This is Woodworth's approximation: distant source, round head, high pitch, first arrival. Low-pitch formula 3·r_head·sin θ/c_air gives **383 µs**. Both are right in their own range. Largest: 656 and 765 µs.
2. **Phase.** At 1,500 Hz a half period is 333 µs, shorter than the 656 µs side delay, so "left leads" and "right leads" can look alike. At 500 Hz a half period is 1,000 µs: no such clash.
3. **Filters.** x = [2, 0, 1, −1]; g_L = [1, 0.5]; g_R = [0, 0, 0.5, 0.25]. Left = [2, 1, 1, −0.5, −0.5]; right = [0, 0, 1, 0.5, 0.5, −0.25, −0.25]. Right is the left, two samples later and half as large. Say these are toy filters.
4. **First reflection.** Source and listener 1.5 m high, 4 m apart, hard floor. Mirror the source: √(4² + 3²) = 5 m. Direct 11.66 ms, reflected 14.58 ms: **2.92 ms later, 1.94 dB lower** from distance alone. Bounce point at 2 m.
5. **Ambisonics.** Source 30° left, value 1: [1, 0.5, 0, 0.866]. Head turns 30° left: [1, 0, 0, 1], now straight ahead. The field turns opposite to the head.
6. **Correlation.** Microphone 1 [0,1,3,−1,0,0,0], microphone 2 [0,0,0,1,3,−1,0]. r_12 at lags 0–4: −1, 0, **11**, 0, −1. Lag 2 at 16,000 Hz with 0.1 m spacing: sin θ_arr = 0.42875, **25.4°** towards microphone 1. Lag 3 is 40.0°: whole samples give coarse angles, so interpolate.
7. **False direction.** Spacing 0.1 m, 4,000 Hz, steered to 30°: a second full-strength direction at **−20.9°**. The safe spacing for every steering angle is half a wavelength, 4.3 cm.
8. **Late update.** 100° per second × 60 ms = 6°.

**Practice (numbers found nowhere else on the page).**
- Head of radius 10 cm, source at 40°: 391 µs; pitch whose half period equals it: about 1,280 Hz.
- x = [1, −1, 2], g_L = [0, 1], g_R = [0.5, 0, 0.5]: left [0, 1, −1, 2], right [0.5, −0.5, 1.5, −0.5, 1].
- Source 2 m high, listener 1 m, 4 m apart, floor returns half the pressure: 2.56 ms later, 7.70 dB lower.
- Two sources, 1 at 90° and 0.5 at 180°: [1.5, 1, 0, −0.5]; after a 90° left turn [1.5, 0.5, 0, 1].
- Lag 4, spacing 0.15 m, 16,000 Hz: 34.9°. At 3,000 Hz steered to 30°: false direction −15.2°.
- Turn at 180° per second, 50 ms late: 9°.
- Diagnosis: a file is played with ACN channels read as W, X, Y, Z. The learner finds which directions move and proposes a test sound. Accept any test that separates the axes.
- Judgement: choose a format for a head-tracked game, and for a fixed stereo podcast; several answers are valid with reasons.

## 6. Checks already run (seconds-long, processor only)

Scripts: `<scratchpad>/spatial/checks.py` and `checks2.py`.

**A fault found and fixed.** `checks.py` measured the angle in the sphere series from the wave's travel direction, which swapped the near and far ears. The facing ear gained 1 dB where about 6 dB is expected. `checks2.py` corrects it: +5.9 dB at 8,000 Hz facing the source, about 0 dB at 100 Hz, and a bright spot at the far point. **Ignore the level and phase rows of `checks.py`.** Its other rows do not use the sphere.

Level difference, near ear minus far ear, dB:

| Azimuth | 250 Hz | 500 | 1,000 | 2,000 | 4,000 | 8,000 |
|---|---|---|---|---|---|---|
| 30° | 0.1 | 1.5 | 4.9 | 4.4 | 5.9 | 7.9 |
| 45° | 0.2 | 1.8 | 5.3 | 7.5 | 9.9 | 11.0 |
| 60° | 0.2 | 1.8 | 4.3 | 10.0 | 9.6 | 12.9 |
| 90° | 0.3 | 1.8 | 2.8 | 3.9 | 4.7 | 6.1 |

At 90° the difference is **smaller** than at 60°: the far ear sits on the bright spot of a perfect sphere. The page must explain this and not claim "further round means louder".

- Filters made from the series (48,000 Hz, 256 values): onset delay at 30° is 234 µs and at 45° 438 µs against Woodworth's 261 and 381. The onset rule (10% of peak) matters; the page must name its rule and not say the two agree exactly.
- Ambisonic horizontal pattern (basic weights), full width at −3 dB: order 1 112°, order 2 65°, order 3 46°, order 5 29°.
- Order-1 square decode of a source at 30° gives gains 0.733, 0.121, −0.233, 0.379: all four loudspeakers play, one inverted.
- Four microphones 5 cm apart, steered ahead, −3 dB width: 103° at 1,000 Hz, 46° at 2,000, 30° at 3,000. Eight at 2,000 Hz: 22°.
- Plain correlation against GCC-PHAT, 100 generated noises per row, one added reflection, 0.2 m spacing: median error 0.28° and 0.28° with no reflection; 0.71° and 0.22° at gain 0.6; 2.05° and 0.37° at gain 0.9. Within 10°: 100/100 for all except plain at 0.9, 99/100. PHAT helps here, but plain correlation does not fail; do not tell a rescue story.

## 7. Drawings

1. Head from above: angle convention, straight path, wrapped path (section 2).
2. Two sine waves at 500 and 1,500 Hz with the same delay (3).
3. Cone round the ear axis, with a front point and its mirror (4).
4. One sound, two filters, two ear signals: trace 3 (5).
5. Headphones: one path per ear. Loudspeakers: four paths (6).
6. Floor mirror triangle, above a time line of direct, early, late (7).
7. The omni and three figure-of-eight patterns with plus and minus signs (8).
8. Channels, objects and scene as three stores of one event (10).
9. Plane wave crossing a line of microphones; the d_mic·sin θ_arr triangle (12).

## 8. Labs (at most three controls each)

| Lab | Question | Controls | Model |
|---|---|---|---|
| A. Two ears | Which cue is usable at this pitch? | azimuth, pitch, play | Sphere series table; readouts of ITD, ILD, half period |
| B. Room | When does the first reflection arrive, and how strong? | distance, height, floor strength | Image source; time line and dB |
| C. Turn the field | What stays put when the head turns, and what blurs? | source angle, head angle, order 1–3 | Encode, rotate, pattern |
| D. Microphone line | Where else does this array listen? | spacing, pitch, steering | Delay and sum; marks the false direction |

Before use each lab asks for a prediction. Practice values are excluded from the options, or the readout does not show the asked quantity.

**Sound rules.** Built at `audio.sampleRate`; peak at most 0.15; 20 ms fades; nothing plays by itself; one context at a time; stop button. Each sound has a visible label:
- **Headphones needed:** every left-right sound in lab A and the filtered click train in section 5. Loudspeakers send both signals to both ears.
- **Any playback:** direct sound with and without a reflection, one channel.

The page says that nobody listened during authoring; it reports measured rate, length, peak, RMS, and left-right delay and level. It does not state what the reader will hear, only what the signals contain.

## 9. Programmes (NumPy; seconds; no files needed)

1. `two_ears.py`: Woodworth, sphere filters, convolution, writes a 16-bit stereo WAV, reads it back and measures delay and level.
2. `turn_the_field.py`: encode, rotate, decode. Checks: rotating equals encoding at the new angle; turning there and back returns the input; wrong channel order is shown to fail.
3. `microphone_line.py`: correlation, GCC-PHAT, delay and sum, false directions. Refuses empty, silent, unequal, non-finite input and spacing ≤ 0.

## 10. Misconceptions

| Belief | Repair |
|---|---|
| Left-right level alone gives direction | Weak at low pitch: under 2 dB at 500 Hz for the model head |
| Delay and level together fix a direction | The cone |
| Stereo panning is 3D sound | It sets levels, not head filters |
| Any head filter works for anyone | Left-right mostly survives; height and front-back suffer, by an amount that depends on the set |
| Ambisonic channels are loudspeaker feeds | They describe a field and must be decoded |
| More spacing is always better | Narrower beam, then false directions |
| A beam removes everyone else | It lowers other directions, by an amount that depends on pitch |
| Echo means late reverberation | Separate direct, early, late |

## 11. Claim ledger (all accessed 23 December 2026)

**Opened and read (whole or the relevant part)**

| Claim | Source |
|---|---|
| Woodworth formula, its high-pitch limit, cone; real delay varies up to 18% of the maximum round the cone | Duda, Avendano & Algazi 1999, escholarship.org/uc/item/8jk3n8tc |
| Rigid-sphere series; about +6 dB facing; bright spot; ILD under 3 dB at low pitch far away, large when near | Duda & Martens 1997, escholarship.org/uc/item/48m5k072 |
| Low-pitch formula 3a·sin θ/c; delay sensitivity best at 700–1,000 Hz and gone by about 1,450 Hz | Hartmann & Macaulay 2014, Frontiers in Neuroscience 8:34 |
| Five filter types, 19 listeners. Front-back confusions: own 8.1%, dummy head (KEMAR) 17.2%, a random other person 9.1%. Quadrant errors: own 15.4%, random 22.6%. Left-right error did not differ | Pirard & Poole 2026, arXiv 2606.30114, peer-reviewed AES conference paper |
| Head movement removed almost all front-back confusions, 10 listeners; own filters did not improve localisation when still | Martin & Picinali 2025, arXiv 2510.09161, preprint |
| Image method: exact for rigid rectangular rooms, approximate otherwise | Allen & Berkley 1979 (author's PDF, scanned text) |
| Critical distance; Sabine's formula | Masovic, Room Acoustics notes, arXiv 2111.01900 |
| Channel counts, region of correctness, lossless rotation | Ahrens 2025, arXiv 2512.07570v1 |
| ACN and SN3D | RFC 8486 (2018); IEM ambiX format page |
| IAMF v2.0.0, 10 August 2026: channel, scene and object elements; ACN with SN3D | aomediacodec.github.io/iamf |
| Audio Definition Model BS.2076-3, February 2025 | itu.int |
| MUSHRA method BS.1534-3, October 2015 | itu.int (title and date only) |
| No false directions at any steering when spacing ≤ half the shortest wavelength; delay and sum gains a factor M against independent microphone noise | Moonen, KU Leuven slides 2023–24 |
| GCC-PHAT | Aalto Speech Processing book, TDOA page |
| Far-field assumption; range is hard for compact arrays | Grinstein et al. 2024, arXiv 2405.02991 |
| Stereo labels folded to ±90°; 20° threshold in the ranking score | DCASE 2025 Task 3 page |
| Browser "HRTF" panning uses measured human responses; output is stereo | MDN PannerNode pages |
| Steam Audio loads SOFA files; latest listed release 4.8.1, 11 February, year not shown | Valve documentation and GitHub releases |
| Personalised profile from a face and ear scan; images processed on the device and not stored; support page dated 23 September 2026 | Apple support and privacy pages |
| SADIE II licence Apache 2.0, SOFA and WAV | zenodo.org/records/12092466 |

**Abstract or search extract only: open before use, or word as "reported", or drop**

- Wenzel et al. 1993: other people's filters raised confusions (abstract read; no percentage given).
- Macpherson & Middlebrooks 2002: low-pass weights delay, high-pass weights level.
- Brungart et al. 2006: head-tracking delay detected at about 60–70 ms by the best listeners.
- Brown, Stecker & Tollin 2015: precedence effect. No threshold in ms will be quoted.
- Kolarik et al. 2016; Zahorik et al. 2005: distance cues. The 6 dB per doubling is derived on the page.
- Hearing-aid trade-off between noise reduction and natural cues (Wang, Best & Shinn-Cunningham 2020 and others).
- Several microphones undoing a single jamming device (AudioSentry, PoPETs): a candidate for the privacy section.
- The 50 ms early/late boundary for speech (Lund notes).
- Dolby Atmos, MPEG-H, AES69-2022, Eclipsa Audio device support.

**Could not open:** PMC and PubMed (browser checks, not bypassed), AES library, NASA HSI, Springer, OAPEN (Zotter & Frank), W3C PannerNode section, the ambiX paper itself.

**Consequence for the prompt's wording.** "Another person's filters can put sounds in the wrong place" stays, with its evidence: in the 2026 study a random person's set was close to the listener's own on front-back confusions but worse on quadrant errors, while the dummy head was worse on both. The page must not say that any foreign set doubles the errors.

## 12. Short runs worth doing in stage 2 (each under a minute, no queue)

1. **Sphere filter table** for lab A, and a JavaScript copy compared with Python on every lab input plus 300 random ones.
2. **Sound measurement**: every sound at 44,100 and 48,000 Hz: length, peak, RMS, delay, level, no jump at the ends.
3. **Browser filters**: render the browser's own HRTF panner offline at 30° and 150°, measure whether front and back differ. If they do, offer it as one extra, labelled "measured in your browser". If not, leave it out.
4. **Correlation against GCC-PHAT**: 5 fixed seeds × 200 noises, reflections 0, 0.6 and 0.9, with saved counts. Report also if the gap is small.
5. **Delay and sum**: measured noise gain for 2, 4 and 8 microphones against 10·log10(M_mic), then with noise shared between microphones, where the gain should shrink.
6. **Order and blur**: decode orders 1–3 to rings of loudspeakers, checking the pattern widths in section 6.

## 13. Ending links

Source Separation & Audio Denoising (planned), Speaker Diarization & Verification (planned), Audio Classification (in the manifest; no anchor), Camera Geometry, Calibration & Stereo Vision. Say what each adds.

## 14. Open questions for the reviewer

1. Is 15 sections too long? First candidates to merge: 6 into 5, and 13 into 14.
2. Is run 3 (the browser's own filters) acceptable, given that its data differ by browser?
3. Do the new symbols in section 4 fit the terms file?

## 15. Answers to the design review (stage 2, 23 December 2026)

Where this section differs from the sections above, this section holds.

1. **Eleven sections**, merged as the table in the review says; deeper marks on the low-pitch formula, crosstalk cancelling, browser filters, order and decoding, formats, PHAT. First sitting 1, 2, 3, 4, 5, 9 and the start of 11; second 6, 7, 10 and the rest of 11.
2. **No prediction step** in any lab. Each opens on a useful state and updates at once.
3. **Sphere limits** stand directly after the two-ear lab: no front, back or height, no outer ear, bright spot too sharp. The lab stops at 4,000 Hz. It shows Woodworth's delay only. The programme prints the onset delay with its 10% rule and the text says why the two differ.
4. **2026 study** reworded: 20 took part, 19 analysed, three bursts of noise, headphones in a headset, 33 directions, no statement about head tracking, no general rule. **"The dummy head was worse on both" is kept, with evidence:** figure 3B was rendered and read. It shows a median quadrant error of about 38% for KEMAR, marked significantly worse than the listener's own (three stars) and than the random set (two stars). The page marks the value as read off the figure. The figure also shows that the quoted rates are medians over listeners, and the page says so.
5. **Browser filters**: a silent measurement in the reader's browser, at 30° and 150°, with a refusal path. Nothing shipped.
6. **Correlation against PHAT** redone as `compare_correlations.py`: two sounds, three places including an image-source room, two strengths of separate microphone noise, 5 seeds × 40 directions, same sounds for both methods. The kinds of case follow the reviewer's trial. The room and all settings were fixed before the run and not changed after it.
7. **Without two-ear hearing**: both signals drawn, delay and level in text, a button for left then right in both channels, no practice needs listening, said before section 1.
8. **Stereo check** with left-only and right-only tones before the first left-right sound.
9. **Signs**: 0 ahead, positive left, opposite to the camera lessons, said once in section 1. Microphone 1 is leftmost; a positive lag points to it; a line cannot tell front from back.
10. **Abstract-only claims**: Macpherson, Brungart, Wenzel, Kolarik, Zahorik, AudioSentry, the 50 ms boundary, Dolby, MPEG-H, AES69 and Eclipsa are not on the page. Precedence is named without a number. 60 ms is called an example. The hearing-aid point is derived for one output sent to both ears. The bright-spot experiment is cited to the Physics Today report, which was read, not to the paper, which could not be opened; the 55° figure is not used.

Sources opened in this stage: Physics Today, March 2010; figure 3 of arXiv 2606.30114; Mozilla bug 865241 (first 100,000 characters); the ambiX format page (order and scaling only, no axis directions). Addresses missing from section 11: Aalto TDOA `speechprocessingbook.aalto.fi/enhancement/tdoa`; Moonen `homes.esat.kuleuven.be/~dspuser/dasp/material/Slides_2023_2024/Chapter-3 Fixed Beamforming-pp40.pdf`.

Sample rates: 16,000 in the traces and array programmes, 48,000 in the filter programme, the drawings and the browser measurement, the device's own rate for playback. Each is labelled where it appears.

Practice 7 (scoring) was added; the late-update task moved into it.

**Update to item 6, 24 December 2026.** The first run cut the pieces hard, and that decided the room case. A taper was added after it. New table and own check: `review.md`, "Corrections". Item 3: the page no longer compares the sharpness of the ball's bright spot with a real one.
