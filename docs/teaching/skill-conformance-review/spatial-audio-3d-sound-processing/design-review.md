# Spatial Audio & 3D Sound Processing: design review record

## Design review (23 December 2026)

**Verdict: CHANGES REQUIRED.** The physics and every hand trace are right, and the corrected sphere agrees with my own and with a published measurement. What must change: the length, the labs' prediction step, the correlation experiment (it leaves out the case that matters), the wording of the 2026 study, and the path for a learner who cannot hear a left-right difference.

**Opened by the reviewer:** the design; `checks.py` and `checks2.py`; Pirard & Poole 2026 (arXiv 2606.30114) and Martin & Picinali 2025 (arXiv 2510.09161), page text searched directly; Web Audio API 1.1, the sections on panning; Hartmann & Macaulay 2014, RFC 8486 and Mozilla bug 865241 through a page-reading tool; the summary of Macaulay, Hartmann & Rakerd 2010 through a search result only.

**Run by the reviewer** (own scripts, `<scratchpad>/nlpcv-rev/spatial/`): sphere series, all traces and practice values, array and ambisonic patterns, correlation in four kinds of scene, one offline render of the browser's panner.

## Decisions

| Question | Decision |
|---|---|
| 15 sections | **11**, in two sittings (change 1) |
| Sphere model | Correct now. Accepted, with limits stated beside the lab (change 3) |
| Run 3, browser filters | **Accepted as a measurement only, with no sound** (change 5). If it cannot be built that way, cut it |
| 2026 study | Usable, with narrower wording (change 4) |
| Angle convention | 0 ahead, positive to the left. Written in nlpcv-terms.md, with the opposite sign of the camera lessons |
| New symbols | Accepted; settled in nlpcv-terms.md, including the sign of the lag |
| Ownership | Accepted (see the end) |

## Recomputed

**Sphere.** The two ears were swapped in `checks.py`; `checks2.py` is right. My version uses the opposite angle convention inside the series and gives the same table to 0.1 dB at 30°, 45°, 60° and 90°.

| Check | Mine | Comparison |
|---|---|---|
| Ear facing the source | 0.0 dB at 100 Hz, +5.9 at 8,000, +6.0 at 16,000 | limit for a hard surface: +6.0 |
| Far point (bright spot) | +0.9 dB at 1,000 Hz, −0.2 at 8,000 | as loud as with no head, not in shadow |
| Level difference, 250 to 500 Hz, any side angle | 0.1 to 1.8 dB | "under 3 dB at low pitch" in the design's source |
| Azimuth with the largest difference at 1,500 Hz | **50°**, 8.2 dB; only 3.5 dB at 90° | Macaulay and others 2010: maximum near **55°** measured |
| Delay at 100 Hz, 30° and 90° | 386 and 769 µs | low-pitch formula 383 and 765; Hartmann & Macaulay quote 763 |
| Delay at 3,000 Hz, 30° and 90° | 280 and 676 µs | Woodworth 261 and 656 |
| 30° in front, 150° behind | identical at every pitch | expected from symmetry |
| 90° azimuth, 60° up | also identical to 30° in front | the same cone |

**Hand traces.** All eight are right: 261 and 383 µs; half periods 333 and 1,000 µs; both filter outputs; 2.92 ms and 1.94 dB, bounce at 2 m; [1, 0.5, 0, 0.866] to [1, 0, 0, 1]; correlation −1, 0, 11, 0, −1; 25.4° and 40.0°; −20.9° and 4.3 cm; 6°. **All practice values** are right: 391 µs and 1,279 Hz; both outputs; 2.56 ms and 7.70 dB; [1.5, 1, 0, −0.5] to [1.5, 0.5, 0, 1]; 34.9°; −15.2°; 9°. Pattern widths agree: 112°, 65°, 46°, 29°, and 103°, 46°, 30°, 22°.

**Correlation.** 5 seeds × 20 noises, 0.2 m, 16,000 Hz, 2,048 samples, angles within ±60°. "Echoing room" is 60 random reflections over 150 ms from random directions, not a real room. "Low-heavy" noise falls away above 500 Hz. Low-heavy rows carry a little microphone noise.

| Scene | Median error, plain / PHAT | Within 10° of 100, plain / PHAT |
|---|---|---|
| White noise, one reflection, gain 0.9 | 0.30° / 0.28° | 100 / 100 |
| White noise, echoing room, gain 0.5 | 0.43° / 0.41° | 100 / 100 |
| Low-heavy, one reflection, gain 0.6 | 3.68° / 0.36° | 100 / 100 |
| Low-heavy, echoing room, gain 0.25 | 2.80° / 0.41° | 99 / 100 |
| **Low-heavy, echoing room, gain 0.5** | **10.79° / 0.84°** | **45 / 99** |
| White noise, separate microphone noise 4 times as strong | 1.29° / 1.75° | **83 / 70** |

So the design's sentence "plain correlation does not fail" is true only of its own single reflection. PHAT helps when the sound is strong in a few pitches and the room echoes. It does nothing for a flat sound, and it is worse when separate noise at each microphone is strong, because it gives weak, noisy pitches the same vote.

**Browser filters.** Chrome 156 engine, impulse rendered offline at 48,000 Hz. Left minus right: +9.8 dB at 30°, +6.3 dB at 150°, −9.8 dB at −30°, 0.0 dB at 0° and 180°. Left ear at 4,000 Hz: +2.3 dB at 30°, −6.5 dB at 150°. So front and back do differ, and the axis conversion in the terms file puts left on the left.

## REQUIRED

1. **Cut to 11 sections and mark the sittings.**

   | New | From | Treatment |
   |---|---|---|
   | 1 One source, two arrivals | 1 | |
   | 2 The delay for a round head | 2 | low-pitch formula marked deeper |
   | 3 Why pitch decides which cue helps | 3 | |
   | 4 Many directions, the same two cues | 4 | |
   | 5 One filter for each ear | 5 + 6 | headphones against loudspeakers in one drawing; crosstalk cancelling deeper |
   | 6 The first reflection and the tail | 7 | critical distance and Sabine: cut, or one linked line |
   | 7 Store the sound field and turn it | 8 + rotation from 9 | decoding weights and higher orders deeper |
   | 8 Channels, objects, scenes | 10 | deeper; short table |
   | 9 A direction from a delay | 11 | PHAT deeper |
   | 10 Add microphones in step | 12 | |
   | 11 Test it and use it | 13 + 14 + 15 | late updates as one worked line; privacy stays on the main route |

   **Shortest route: 1, 2, 3, 4, 5, 9**, then the testing part of 11. It answers both halves of the central question: make a direction, and measure one. Second sitting: 6, 7, 10, rest of 11. The author's own first pass still has ten of fifteen sections and leaves out the turn of the head that section 8 exists for.

2. **Remove the prediction step from all four labs.** The design says "each lab asks for a prediction". `visuals-and-labs.md` forbids any prediction feature, even an optional one. Each lab opens on a useful result and updates at once.

3. **State the sphere's limits next to lab A, not only in the decisions table.** It has no height cue, no front or back, and no outer ear. Two more points are missing:
   - The bright spot is far sharper than a real head's. At 8,000 Hz the sphere gives 21.6 dB at 80° and 6.1 dB at 90°. The design's table jumps from 60° to 90° and hides this. Limit the lab's level readout to 4,000 Hz, or average over a band, and explain the drop.
   - One delay, one rule. The filters' onset delay (234 and 438 µs at 30° and 45°) is below Woodworth at one angle and above it at the other, because of the 10% rule. The lab shows Woodworth's value. The programme may print the measured one with its rule, never as a check that "agrees".

4. **Reword the 2026 study.** Read at the source: 20 people took part and 19 were analysed. The sound was three 100 ms bursts of noise, 300 ms in all, over headphones inside a virtual reality headset, from 33 directions with three repeats. A front-back confusion is an answer within 45° of the mirrored point. The figures 8.1, 9.1 and 17.2% are in the text.
   - **The paper does not say whether the head was still or tracked.** The page must not call this a still-head result.
   - The dummy head and the random person's set were tested in different sessions, by the same people.
   - "The dummy head was worse on both" is not supported by the text: it gives no quadrant figure for the dummy head. Read figure 3B, or drop "both".
   - No significant left-right difference is not proof of no difference.
   - Allowed: "In one study of 19 people hearing short noise bursts, front-back mix-ups were 8.1% with their own filters, 9.1% with another person's and 17.2% with a dummy head's. Another person's filters still gave more large errors around the cone (22.6% against 15.4%)." Not allowed: a rule about all generic filters, or any rate for speech, music or loudspeakers.
   - Martin & Picinali supports head movement: 10 listeners, all expert in spatial audio, 3-second speech, head fixed on a rest or free. The rates are only in its figure 4, so quote words, not numbers.

5. **Run 3: numbers only.** Accept one small panel, computed in the reader's own browser: an impulse at 48,000 Hz, at 30° and 150°, showing left minus right level and the left ear at five pitches. Wording: "measured in your browser just now; another browser may differ". It plays nothing, and it claims nothing about what a person would hear. Say where the filters come from: the standard asks for responses measured on people but does not fix a set. Mozilla's bug 865241 says that Chrome's set comes from the IRCAM Listen project, that Firefox took it over, and that a contributor called the data public domain. The page ships none of this data. Handle a browser that refuses. Until it is tried in Firefox and Safari, name only the browsers tested.

6. **Redo run 4 so that it can answer the question.** Use a flat and a low-heavy sound; a real image-source room (the lesson's own method) as well as one reflection; and separate microphone noise at two strengths. Fixed seeds, counts within 10°, both methods on the same sounds. Replace "does not fail" with whatever the table shows, including the case where PHAT loses. Do not choose the room after seeing the result.

7. **Give a full path without two-ear hearing.** The design has none. A learner who hears with one ear, or not at all, must get every result from the page:
   - Each sound has both signals drawn on one time axis, with the measured delay and level in text.
   - A button plays the left-ear signal and then the right-ear signal, each in both channels, so one ear can compare level and tone. Say that the delay cannot be heard this way.
   - No practice question needs listening.
   - Say once, early, that these sounds are extras.

8. **Add one stereo check** before the first left-right sound: a tone marked "left only", then one marked "right only", with "if they are swapped, turn your headphones round". Test in the browser that channel 0 is the left one and that the other is silent. The other sound rules are good (page's sample rate, peak at most 0.15, 20 ms fades, stop button, no autoplay, label in words).

9. **Fix the sign of the microphone angle.** The design never says which way θ_arr is positive or which microphone is on the left. Use the terms file: microphone 1 is leftmost, positive lag points to it. Also say that a line of microphones cannot tell front from back. It is the same cone as in section 4, and a good link between the two halves.

10. **Sources read only as abstracts.** Dispose of each one:

   | Claim | Without reading it |
   |---|---|
   | Which cue wins at which pitch (Macpherson & Middlebrooks) | the "wins" claim falls; the 1,450 Hz limit stands on Hartmann & Macaulay |
   | 60 to 70 ms tracking delay (Brungart) | falls; keep 60 ms as an invented input in the 6° sum, and say so |
   | Others' filters raise confusions (Wenzel) | drop; the 2026 study replaces it |
   | Precedence effect (Brown and others) | name and one plain sentence, no number |
   | Distance cues (Kolarik, Zahorik) | keep only level and the direct-to-reflected share, derived on the page |
   | 50 ms early/late boundary | falls; say "early" and "late" without a number |
   | Hearing-aid trade-off | falls as a result; "may also weaken the cues" can be derived for one output sent to both ears |
   | Several microphones defeating a jammer (AudioSentry) | falls; the privacy point stands without it |
   | Dolby Atmos, MPEG-H, AES69-2022, Eclipsa | drop, or name with an official link and no feature claim |

## Checked and sound

- Order after merging: each section uses only the named prerequisites or an earlier section. Woodworth's path needs radians, so recall that in a line.
- RFC 8486 supports ACN order and SN3D scaling. It gives no axis directions, so do not cite it for "Y is left"; cite the ambiX page the author read.
- Run 5 (delay and sum against 10·log10 M, then shared noise) and run 6 are worth doing and small.
- No real voice, no downloaded sound and no training. SADIE II stays a link.
- **Ownership.** Source Separation keeps mixtures with delays (its open topic note) and learned models; this lesson says a beam lowers other directions and does not separate. Speaker Diarization keeps who spoke when; this lesson adds that a direction is not a person. Audio Sampling's rate of 16,000 Hz is used in every trace; the 48,000 Hz filter table and the browser's own rate must be labelled wherever they appear.

## Not checked

- Duda & Martens 1997: its PDF is scanned and I could not read it. My comparison values come from my own series, the +6 dB limit and the two Hartmann papers. The 55° figure is from a search summary; the author must open the paper (PMC2856510 or the authors' copy) before quoting it.
- The Aalto page for GCC-PHAT (the addresses I tried returned 404) and Moonen's slides. The design gives no address for either: add them and open them again.
- IAMF, BS.2076-3, Ahrens, DCASE, Apple and Steam Audio claims; the ambiX paper.
- Firefox and Safari. Nobody has listened to anything.
- My echoing room is random reflections, not a measured or image-source room.

## Suggestions

- Macaulay and others is a better story for section 3 than the table: past about 55° at 1,500 Hz the level difference shrinks, and listeners were misled by it.
- In section 9, show the low-heavy signal's broad correlation peak beside the sharp PHAT one. That picture explains the whole table.
