## Author record

New lesson, 23 December 2026. Eleven sections, eight practice tasks, 17 drawings, 5 labs, a stereo check and a browser measurement, 5 programmes.
Decisions, claim ledger and the answer to each of the ten design-review items are in `research.md` (section 15).

**Checks run on the lesson's own production build**
- 390, 768 and 1280 px, each with a 16 px and a real 32 px default font (Edge 159): no page overflow, no scrolling equation, no KaTeX error, no console
  error, no broken word. Smallest label 14.4 px. A scan for labels that touch each other, a line or the edge finds none.
- Labs: every state of all five (4,498) at 390/16; every fourth slider step (286) at 390/32 and at 1280/16. No NaN, no overlap, no overflow. At 390/32 the
  furthest control is 598 px from its drawing and 554 px from its result, less than one screen. After the full sweep only fixed drawings and text changed.
- All drawings were looked at at 390/16 and 390/32, and most at 1280/16.
- Sounds, caught as sent to the device in Edge at 48,000 Hz: nothing starts before a click; peak at most 0.15; first and last sample 0; "Left only" is
  channel 0 and the other channel is silent. 91 lab tones: delay within 0.4 µs and level within 0.05 dB of the page's values. Noise: 394 µs and 11.4 dB, as
  printed. The one-ear version has identical channels. A new sound closes the one before; Stop closes it. The model was also checked at 44,100 Hz, outside a browser.
- Browser filter panel in Edge: +9.8 dB at 30° and +6.3 dB at 150°, the values the reviewer found in Chrome. A refusal gives the plain message.
- JavaScript against Python: 559 level cases to 1e-13 dB, 300 random array and ambisonic cases to 1e-14, head filters to 2e-10.
- `two_ears.py`, `turn_the_field.py` and `microphone_line.py` were run again: byte for byte the same, sound file included. `place.py` in practice 8 was run
  exactly as printed. `direction` refused eleven bad inputs.
- Practice answers were searched for in the body, outputs, programmes and all 4,498 lab readouts.
- `npm run check:content` and `scripts/find-jsx-comma-text.mjs` pass.

**Found and fixed while checking:** the line lab printed one answer of practice 5 (its pitch is now 2,500 Hz); two sounds could overlap; rounded axis ticks;
labels on the head outline or cut off in four drawings; the definition of the large-error rate lacked its 30° condition (checked again in the paper).

**Limits**
- **Nobody has listened to any sound.** Delays, levels, peaks and ends are measured. That a sound seems to come from the left is not claimed as tested.
- Firefox, Safari and real phones were not tried. The browser panel was run in Edge here and in Chrome by the design reviewer.
- `compare_correlations.py` was run once in full, through the queue. Its random seeds are fixed; the repeat was not made. Only a comment changed after it.
- It compares two generated sounds in one computed room. In most cases with strong noise PHAT is the worse method, and the page says so.
- The head is a hard ball. No measured head filters are shipped.
- The value of about 38% for the dummy head was read off a figure and is marked on the page.
- The bright-spot experiment is cited from a Physics Today report; the paper could not be opened.

## Closure (round 1)

23 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-spatialreview`, port 7333, newer than every source. All 19 ledger hashes match. **Verdict: NOT ACCEPTED (3 blocking).**

### Blocking

1. **The correlation comparison blames the room, and PHAT, for an untapered cut (spatial-audio.jsx 202, 218 to 223; compare_correlations.py 68; microphone_line.py 19 to 30).** The programme cuts 2,048 samples hard out of a running sound. For the low-heavy sound the jumps at the two ends leak into its weak high pitches, and PHAT gives those pitches full votes. I ran the lesson's own `copies`, `response`, `make` and `direction` with its geometry and seeds, adding only a Hann window to the finished signals (`scratchpad/closure/spatial/taper.py`):

   | Low-heavy sound, microphone noise 30 dB below | Middle error, plain / PHAT | Within 10°, plain / PHAT |
   | --- | --- | --- |
   | room, hard cut (seeds 0 to 2) | 13.51° / 17.32° | 48 / 46 of 120 |
   | **room, Hann window (same seeds)** | **10.98° / 3.00°** | **52 / 93 of 120** |
   | one reflection, hard cut, then Hann (5 seeds) | 2.13 / 0.37, then 1.88 / 0.35 | 200 / 200 both times |

   So "In the room both suffer ... with either method, and the gap between the two is too small to name a winner" (line 222) is a result of the processing. It is probably also a good part of the design reviewer's 45 against 99: there the clip began with the sound itself, so its first edge carried the true delay. Starting my own clips that way moved PHAT only from 44 to 60 of 102, so that room's random reflections must matter too. The share of direct sound does not explain it: about -4.9 dB in the page's room and, by my estimate, about -4 dB in the reviewer's. My own image-source code shows the same sign: with a hard cut, *less* noise made PHAT worse (23.3° at -60 dB, 12.3° at -26 dB).
   Fix: taper both signals before the transform, rerun all twelve cases with the same seeds, and rewrite the list from the new table. PHAT then helps in the room as well when noise is low. Strong noise still favours plain (with Hann, 121 against 100 in the open, 120 against 87 with one reflection, low-heavy). Say on the page that the taper was added after a first run and why, and show or state the hard-cut result. "All settings and seeds were fixed before this run" (202) and the programme's docstring must stay true. Update CSV, output file, README and hashes.
2. **Practice 5 has a second right answer that the solution leaves out (298, 300).** "In which other direction does it listen equally well" for a pair steered to 30°: 150°, straight behind the pair, is right by section 9 ("a line cannot tell front from back"), as is the mirror of 24.5° right. The solution gives only 24.5° right, and "to rule that out for every direction" cannot be met for the mirror. Fix: ask for the other direction *in front of the pair*, and mention the mirrored ones in the solution. Say "in front" at line 254 too.
3. **A refused sound gives no message (SaLabs.jsx 24, buttons at 37, 38, 54, 55, 141, 142).** With an `AudioContext` that throws, the four kinds of play button do nothing visible and leave an uncaught error; only the filter panel explains itself. The author record says "A refusal gives the plain message", which holds for the panel only. Fix: catch it in `usePlayer` and show one line, for example "This browser did not play the sound. The drawing and the numbers show the same."

### Minor (same round)

- Lines 67 and 68: "Real heads show it too, less sharply" and "much sharper than a real one". The Physics Today report does not compare sharpness; it says measured level differences peaked somewhat *higher* than the ball's. The statement is right in the literature, for example Algazi and others 2002 and the revision of the spherical-head filter found by search (I saw extracts only). Cite a source that was read, or give the reason (a real head is not symmetrical) without the comparison.
- LineLab readout, line 193: "No other direction in front reaches full strength" while the curve climbs to 0.94 to 0.997 at the edge (5 cm: 4,000 Hz at 40° and 45°, 5,000 Hz at 20°, 6,000 Hz at 5°; 10 and 20 cm likewise; 18 states). Add the strongest other value when it is high.
- Lines 254 and 300: at exactly half a wavelength, listening at 90° still gives -90°. Say "less than half". 6.86 cm is rounded up to a limit of 6.9, and 4.29 to 4.3: say "about", or round down.
- ConeFigure description (SaFigures.jsx 115): "Second panel, from the front", but the left ear is drawn on the left, which is the view from behind. Wrong for a screen reader.
- PathFigure (SaFigures.jsx 65): the r of "r · sin 30°" almost touches the orange line. Move it 4 units right.
- FieldLab: the coloured shape and "the lobe is 112° wide" are explained only in a part marked deeper. One sentence before the lab.
- "0 dB stronger" at 5° and 250 Hz, and "0 dB weaker" in the room lab at 7.5 and 8 m, 0.4 m, floor 1.
- `direction` with a spacing of None or text raises NumPy's own TypeError, not the plain message.
- The browser panel shows nothing while it measures; under load it took over 1.5 s. Add "Measuring".

### Checked and sound

- **Numbers, own code:** delays, both formulas and level differences at 7 angles and 7 pitches (SciPy Bessel functions), the 50° maximum at 1,500 Hz (8.2 dB) and 3.5 dB at 90°, bright spot, both filter outputs, 2.92 ms and 1.94 dB, encoding and turning with their sign, 25.4° and 40.0°, -20.9°, 4.3 cm, beam widths 103, 46, 30, lobes 112, 65, 46, decoder gains.
- **Labs:** all 4,498 states at 390/32 and at 1280/16, plus samples at 768/32, 768/16, 1280/32 and 390/32. No NaN, overflow, touching labels or lines through labels. Every readout agrees with my formulas (0 wrong of 4,498). Largest gap from a control: 598 px was the author's figure; mine are 385 px to a drawing and 554 px to a readout, against 844. Smallest label 14.4 px.
- **Sounds in Edge at 48,000 Hz:** nothing before a click; peak 0.15 at most; first and last sample 0; left is channel 0 and the other is silent; 56 tones with delay within 0.001 µs and level within 0.05 dB of the page, right ear first and louder in none by mistake; noise 396 µs at whole samples and 11.4 dB; the one-ear version has equal channels; each new sound closes the one before; Stop works from another lab; a finished sound closes itself. No sentence claims how a sound seems to a listener.
- **One ear or none:** every point is in drawings, text and numbers; no practice needs listening. Keyboard: all controls and links reached by Tab with a visible focus mark, sliders move by arrow keys; only buttons inside a closed solution are skipped, as expected.
- **2026 study:** text and figure 3B (the author's rendered page) checked. The dummy head's large errors are near 38%, three stars against own filters and two against a random person's, so "worse on both" holds. The page marks the value as read off, and gives listeners, sound, headset and the missing statement on head tracking. No general rule.
- **Round head limits** stand directly after the lab. The browser panel is named as the reader's own browser and ships nothing. The Physics Today entry says the paper was not read; apart from the minor above, the page claims no more than the report.
- **Sources reopened:** Martin and Picinali, IAMF 2.0.0 (10 August 2026, ACN with SN3D), DCASE folding and 20°, Apple's page and date.
- **Practices** 1 to 4 and 6 to 8 solved: right, no second fair answer missing, no answer in the body, outputs or labs. `place.py` gives the shown output. Shorter route: every term is explained. Links: no anchors; the two unpublished lessons say "(planned)".
- `two_ears.py`, `turn_the_field.py`, `microphone_line.py`: rerun, output and sound file identical. All four shown outputs are verbatim. Every drawing looked at at 390/32 and 1280/16.

### Not checked

- `compare_correlations.py` was not run whole: the queue had 28 jobs waiting and I withdrew. Its functions with its seeds gave exactly the page's values in the eight open-air and one-reflection cases; the four room cases were run for 3 of 5 seeds only. The Hann result in the room is therefore on 120 directions, not 200.
- Nobody listened. Firefox, Safari and phones were not tried. In Algazi and others only a search extract was seen. IAMF's change list, BS.2076-3, Steam Audio, Moonen and the Mozilla record were not reopened.

## Corrections

24 December 2026, author. All three blocking defects and all nine minors are answered. Where this section differs from the author record above, this section holds.

**1. Untapered cut: the reviewer is right, checked independently.** Own control (`scratchpad/spatial/diagnose.py`, seed 0, 24 directions, low-heavy, room, noise 30 dB below):
a sound that repeats every 2,048 samples has no cut ends. With circular correlation and no taper, PHAT put 19 of 24 within 10°; hard cut 6, Hann window 21. The jumps are
the cause, not the room. `direction` now fades both ends by default (`taper=False` turns it off). `compare_correlations.py` computes both ways from the same sounds in one run:

| 200 directions | tapered: middle error, plain / PHAT | within 10° | cut hard: middle error | within 10° |
| --- | --- | --- | --- | --- |
| flat, open, -30 dB | 0.23 / 0.24 | 200 / 200 | 0.23 / 0.23 | 200 / 200 |
| flat, open, +6 dB | 0.50 / 0.55 | 200 / 200 | 0.36 / 0.42 | 200 / 200 |
| flat, one reflection, -30 dB | 0.32 / 0.24 | 200 / 200 | 0.34 / 0.24 | 200 / 200 |
| flat, one reflection, +6 dB | 0.56 / 0.72 | 200 / 200 | 0.45 / 0.46 | 200 / 200 |
| flat, room, -30 dB | 1.48 / 0.92 | 160 / 171 | 1.18 / 0.84 | 165 / 172 |
| flat, room, +6 dB | 16.29 / 24.61 | 84 / 71 | 8.35 / 14.61 | 103 / 93 |
| low-heavy, open, -30 dB | 0.23 / 0.26 | 200 / 200 | 0.25 / 0.29 | 200 / 200 |
| low-heavy, open, +6 dB | 7.77 / 9.88 | 121 / 100 | 6.72 / 8.47 | 136 / 112 |
| low-heavy, one reflection, -30 dB | 1.88 / 0.35 | 200 / 200 | 2.13 / 0.37 | 200 / 200 |
| low-heavy, one reflection, +6 dB | 7.90 / 11.49 | 121 / 87 | 7.03 / 9.26 | 134 / 104 |
| **low-heavy, room, -30 dB** | **11.63 / 3.06** | **85 / 148** | 13.70 / 16.90 | 82 / 79 |
| low-heavy, room, +6 dB | 29.19 / 32.85 | 45 / 36 | 25.61 / 30.16 | 45 / 41 |

- The hard-cut half equals the first published table in every cell, so this is also the repeat that was missing. Every count and median was recomputed from `compare_answers.csv` (2,400 rows, new).
- In that room case PHAT leads in all five seeds. With strong noise plain leads in all five seeds in the low-heavy open and one-reflection cases, but not in every seed in the two room cases; the page says only
  that strong noise spoils both there.
- The taper has a price: with strong noise every middle error rose. The page says so.
- The page and the docstring now say that cases, places and seeds were fixed before the first run, and that the taper came after it and why.
- Other hard cuts before a transform: the drawing of the two peaks had one. It is tapered now; the peaks stay at 3.0 (plain; 2.9 before) and 4.0 (PHAT). Labs, filters, `two_ears.py`, `round_head.py`, the beam noise and practice 8 cut nothing.

**2. Practice 5** asks for the other direction in front of the pair. The solution names both mirrored ones, 150° and 155.5° right, and says that no spacing removes them. Section 10 says "in front" and names the mirror. The other practices
and lab readouts were read for the same gap: none found; one description for screen readers lacked "in front".

**3. Refused sound.** `usePlayer` catches it and shows one line, which goes at the next try or at Stop. A context still not running after 1.5 s is closed and gives the same line. Tested at all eight sound buttons in Edge with
`AudioContext` missing, throwing, staying suspended with `resume` refused, and failing in `createBuffer`: line shown 8 of 8 each time, no page error, no context left open. With a working one: no line.

**Minors.** Comparison of sharpness removed; the reason (perfect symmetry) stands instead. LineLab names the strongest other direction from 0.5 upwards (all 600 states agree with the Python functions; 18 lie above 0.9). "Less than half", 4.28 cm and
6.86 cm. Cone described from behind. Label moved. The lobe is explained before the field lab. "Almost equal" and "almost as strong" replace 0 dB. `direction` gives its own message for None and text. "Measuring." is shown.

**Retested on the final build:** Edge 159, 390/16, 390/32, 768/32 and 1280/16: no overflow, scrolling equation, touching label, broken word or console error. Lab states: 286 each at 390/32 and 1280/16 on the final build; all 4,498 at
390/16 and 286 at 768/32 on the build before it, which differs only in the comparison's text and output. All sounds measured again: same values as before. Practice answers searched again in body, outputs and
all readouts: none. `two_ears.py`, `turn_the_field.py`, `microphone_line.py`: output unchanged. `npm run check:content` and the comma check pass.

**Not checked:** nobody listened. Firefox, Safari and phones were not tried. The new full run was made once. The reviewer's 45 against 99 from the design stage was not taken apart further.

## Closure (round 2)

24 December 2026, same independent reviewer. Own fresh build, port 7333. No lesson file was edited. **Verdict: ACCEPT.** All three blocking defects and all nine minors of round 1 are closed; no regression was found.

**1. Correlation comparison.**
- All 48 counts and 48 middle errors were recomputed from `compare_answers.csv` (2,400 rows, 200 different trials in each of 12 cases): every one agrees with the CSV table, the output file and the page.
- The low-heavy sound in the room was rerun with all five seeds through the queue, at both noise levels, tapered and cut hard: 1,600 directions, none more than 0.0005° from the saved ones. Little noise, tapered: 85 against 148, 11.63° against 3.06°. My own estimator on the same sounds gives 85 against 150.
- By seed PHAT leads 31, 30, 32, 26, 29 to 17, 15, 20, 11, 22. Under strong noise plain leads in every seed in the low-heavy open and one-reflection cases (121 to 100, 121 to 87).
- `direction` tapers both signals by default and the drawing of the two peaks tapers both. The hand trace and `correlation` cut nothing out of a longer sound.
- The text says what the table shows, names the price of the taper, and tells the order truthfully: cases, places, levels and seeds before the first run, the taper after it, and why.

**2. Practice 5 and section 10.** "In front" is in the question, the text, the lab and its description. 24.5° right, 150° left, 155.5° right and 6.86 cm are right. No other practice or lab has a second fair answer.

**3. Refused sound.** All eight buttons, five conditions: missing, throwing, and a context really suspended whose `resume` is refused or never answers show the line 8 of 8; a working one shows it 0 of 8. Stop removes it, no context stays open, no page error.

**4. Minors.** All closed as described. In the line lab every readout, including the new strongest direction, agrees with my own formulas.

**5. Regression.** All 4,498 lab states at 1280/16 and 376 each at 390/16, 390/32 and 768/32: no overflow, touching label, line through a label or console error; all 4,498 readouts agree with my formulas. Largest gap from a control: 385 px to a drawing, 554 px to a readout. Sounds captured again: same values as in round 1. Keyboard complete.
The shorter route changed only in the bright-spot sentences of section 3, which need nothing new. No practice 5 answer is in the body or a lab. All 20 hashes match and cover every file in the folder.

### Minor, does not block

- "With strong noise most results got somewhat worse": every middle error rose, and for the flat sound in the room it about doubled (8.35° to 16.29°, 14.61° to 24.61°). "Somewhat" is mild there.
- "PHAT was as good or better" with little noise holds for the counts; its middle error is a hair larger in the open (0.24° against 0.23°, 0.26° against 0.23°).

### Not checked

- Nobody listened. Firefox, Safari and phones were not tried. The ten cases outside the low-heavy room were not rerun in the new version; their saved answers were recomputed, and in round 1 my own run of the eight without a room agreed.
- The design reviewer's 45 against 99 was not taken apart further. Sources not reopened in round 1 were not reopened now.

## After acceptance (coordinator, 24 December 2026)

Both leftover wording points of round 2 were changed in section 9: "as good or better" now speaks of answers within 10° only, and "somewhat worse" now says that every middle error grew, with 8.4° to 16.3° as the example. Checked against the printed table. No number, program, drawing or lab changed.
