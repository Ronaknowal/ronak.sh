# Digital Images, Sampling, Color & Geometric Transforms: review record

## Author record

New lesson, revision 1, full mode, written 23 December 2026 under the lesson-authoring skill. This is the author's own record; it is
not an independent review. The design, the source ledger and the answers to the seven design-review findings are in
[research.md](research.md) (sections 12 and 14).

**Coordinates.** Section 4, "Where is a pixel? Edge and index coordinates", has the anchor `#4-where-is-a-pixel-edge-and-index-coordinates`.
Edge (x, y) starts at the outer top-left corner, centres at 0.5. Index (u, v) = (x − 0.5, y − 0.5), read as `I[v, u]`. It holds the
640-wide worked number (319.5 to 159.5, not 159.75). A positive angle is clockwise on screen. The library table is in section 10.

**Route.** Ten sections, seven practice tasks, shared ending. Four labs: MixerLab (§2), RowLab (§5), StripeLab (§6), MoveLab (§8).

**Programmes.** Seven, all run; each output on the page is the programme's own file. Six were run twice with identical output.
`silent_errors.py` was run once in its final form, on local CLIP weights, with no download.

**Checks made on the built page.**

- 390, 768 and 1280 px, with 32 px default font at all three and 16 px at 390 and 1280: no page overflow, no scrolling equations, no
  word broken inside, no clipped words, no KaTeX errors, no console errors; smallest drawing label 14.4 px. Only code scrolls sideways.
- Every lab swept over 6,195 states at 390/32 and at 1280/16 (label overlap, stroke or fill over a label, overflow, undefined or NaN):
  no hits. Mixer codes in steps of 15, stripe tilt and turn in steps of 5°, scale in steps of 0.25, shift at five values. The other
  sizes had 81 states each. The layout sweeps came before the last edits (marker shape and three-decimal labels in the last chart, some
  sentences); after those, 390/32 and 1280/16 were checked again with the 81 states.
- One flagged item is false: the turned photograph's bounding box covers its title, but the picture is clipped to its frame.
- From a control to the drawing or readout above and below: at most 573 px at 390/32 (screen 844).
- The browser model agrees with the programmes: outlines and keypoints equal, resize weights and decoded codes equal to three decimals.
- Practice answers searched for in the body, drawings, programmes and lab readouts: only chance matches of single numbers.
- All drawings looked at by eye at 390/32 and 1280/16; labs by eye at their starting state only. 768 px was checked by script only.
- `npm run check:content` passed. It checks articles, not lessons.

**Limits for the reviewer.**

- The cup, saucer and spoon outlines are hand-drawn, good to a pixel or two; hidden edges are guesses.
- The CLIP comparison is one network and twelve pictures. It measures movement of features, not accuracy.
- The block average is the chosen reference for the brick wall, so filters like it score well by design. The page says so.
- Library behaviour holds for the installed versions. The Pillow handbook read was a newer version than the one run.
- Not cited because unread: Keys 1981, Heckbert, and any source for sRGB codes following vision.
- Smith's memo is linked over http; https was not tested.

## Closure (round 1), 23 December 2026

Independent reviewer; no lesson file was edited. Own build `dist-imgreview`, started 17:42, after the last source edit (17:35). **Verdict: CHANGES REQUIRED (6 blocking).**

### Blocking

1. **Section 4, after the three-grids drawing: "the picture is stretched a little compared with its labels" is backwards.** In the drawn case (8 to 4) with outer centres lined up, input x = 2 and 6 land at 1.14 and 2.86, while labels go to 1 and 3. The picture is squeezed toward its middle; only enlarging stretches it. Fix: say squeezed here, stretched when enlarging, with one number.
2. **Sections 6, 7 and 10: the page never says that a warp does not average.** Section 7 tells the reader to multiply the matrices and read once "with the interpolation from section 5". If the matrix shrinks, that is the plain linear resize section 6 warns about. Run: this lesson's `warp` at 1/8 on the brick wall equals `cv2.resize` linear exactly (13.2 codes from the block average). A bright pixel shrunk 4 times vanishes in `cv2.warpAffine` (also with the INTER_AREA flag), Pillow `transform` and torchvision `affine`. Section 6 also says averaging is "what Pillow always does", which is false for NEAREST, `transform` and `rotate`. Fix: state in section 7 that a warp must be preceded by an averaged shrink (or blur) when M shrinks; limit the Pillow sentence to its resize filters; add warps to the "Averaging when shrinking" row.
3. **Practice 4 solution: "the blinds become an even grey" is false for the first repair it names.** With period 12 and q = 10, `INTER_AREA` leaves a wave 17% as high as the original; hard-edged blinds give codes 153, 153, 153, 102, 102, 102, still in bands 6 thumbnail pixels apart. Pillow's widened linear leaves 3% (codes 122 to 133). Fix: give the real result for each and prefer the widened filter, in line with section 6 ("reduces false patterns but does not remove them").
4. **Stripe lab, period 8, tilt 0: readout and drawing disagree.** "Averaged first" is a completely flat grey while the readout says averaging keeps 39.4% of the contrast (drawn contrast 0). The sentence "can no longer tell which way the stripes run" has no meaning for upright stripes, and the text alternative says "false stripes with a period of 8". Close to the limit (6 at 45 degrees, 7 at 30, 9 at 0) the readout says every fourth pixel "still shows the right stripes" beside a checkerboard or a beating pattern. Fix: at the limit say that the height depends on where the samples fall, here nothing is left; near it say that the samples still fix the right stripes although the enlarged squares look uneven; make the text alternative agree.
5. **Section 9 table, "labels off by the same small amount everywhere": the check cannot find the cause.** "Send one known point through and back" returns the point exactly when M is wrong by half a pixel, as test 3 below the table itself says. Fix: compare a known pixel in the output picture with its moved label (tests 1 and 4).
6. **Section 6, the 23.6 for every eighth pixel mixes two errors.** The programme reads `[::8]`, which is 3.5 pixels off centre by section 4's own rule. Reading `[4::8]` instead gives 14.6, below the spread of 17.9, so the sentence "more than the standard deviation" depends on the shift (8.0 against 16.1 at q = 4). research.md section 7 notes the 3.5 pixels; the page does not. Fix: disclose it and print the centred value, or use the centred value.

### Minor (fix in the same round)

- Section 9, CLIP: "wrong ranges and scrambled channels land close to a different picture" is true only for "not divided by 255" and "reshaped" (0.60); leaving out mean and deviation gives 0.905 and swapping red and blue 0.939. "An unaveraged resize costs little more" is true for linear (0.985), not nearest (0.961). Name the cases. Also say the one-pixel move wraps round (`np.roll`).
- "Mean, deviation" and "permute" are used without explanation; the prerequisites cover neither.
- Practice 7(d): without numerals "nothing in the picture says so" is too strong. After a quarter turn the hour hand is a quarter of an hour out of step with the minute hand.
- Practice 4's last question is answered in the body ("it cannot be repaired afterwards"), and 7(a) is close to the "rim left" paragraph. Drop or change the question.
- Mixer at 1 of 16, code 15 prints 0 of full light for a nonzero amount (about 0.0003).
- Move lab: a box larger than the frame is drawn with its side on the frame, as if it ended there.
- Section 2 uses 18% light without saying why.
- 390 px, 32 px font: the comma after IMREAD_UNCHANGED starts a new line.
- Smith's memo also answers over https.

### Checked and sound

- **Mathematics:** u = x - 0.5 and its matrix form, M_uv, resize and crop rules, bilinear weights, turn about a point and its direction, order of moves, box growth, the 2q rule, the sRGB curve and both averages. Practice 1, 2, 3, 5 and 6 recomputed and right.
- **Library statements:** reproduced with my own script on Pillow 10.2, OpenCV 5.0, PyTorch 2.6, torchvision 0.21, SciPy 1.16, scikit-image 0.25: grids, nearest variants, averaging, turn directions, warp coordinates, `cornerSubPix`, `masks_to_boxes`, boxes under flip and turn, EXIF in JPEG and PNG, hue ranges, channel order, grey weights, cubic coefficients.
- **Programmes:** all seven rerun with output and pictures identical; the letterbox solution too. All seven outputs on the page equal their files. The cup's 141 against 145 is the part hidden by the spoon.
- **Labs:** 5,381 states at each of 390/32, 768/32 and 1280/16: no label overlap, overflow or console error; every readout number at 1280 recomputed independently, all right apart from item 4. Largest gap from control to drawing 574 px. Extreme states and all drawings looked at by eye at the three sizes. The turn figure's title is clear of the photograph at every size, so the flag was false.
- **Leaks:** no practice number or setting in the body, drawings, lab states, programmes or README beyond the minor above.
- **Sources:** coffee CC0 by Rachel Michetti, confirmed in scikit-image's published documentation and installed docstring; shipped pixels equal scikit-image's. Brick CC0 likewise. No source is quoted word for word. Wu's post does give the gains the page mentions.
- **Blueprint** covered, and all seven design-review changes reached the page. Links and anchors exist. 27 hashes match. CSS braces balance.

- The seventh programme (CLIP, 12 pictures) was rerun offline: output identical. Its limits (12 pictures, one model, 6 colour pictures for the channel swap, two baselines) are stated on the page.

Evidence: scratchpad/closure/dimg (scripts, logs, screenshots).

## Corrections (closure round 1)

By the author, 23 December 2026. I checked each finding by running or computing it. All six blocking findings and all minors were right; none is rejected.

**Blocking**

1. **Squeezed, not stretched.** Input x = 2 is index 1.5; times 3/7, plus 0.5, gives 1.14, against a label at 1. Section 4 now says squeezed toward the middle,
   with this number, and stretched when enlarging.
2. **A warp does not average.** New subsection at the end of section 7, "When a move shrinks, average first", anchor `#when-a-move-shrinks-average-first`. It gives a
   two-step repair: averaging resize until about a factor of 2 is left, then warp with M S(4, 4). `warp.py` now prints a bright pixel vanishing (0.0) in this file's warp,
   `warpAffine` with and without `INTER_AREA`, Pillow `transform` and torchvision `affine`; and brick 512 to 64, distance from the area average in a centred disc:
   warp alone 13.5 (12.5 with a 30° turn), resize to 128 then warp 1.5 (2.4), blur then warp 6.7 (6.4). Resizing all the way to 64 before a turned warp was also tried: 8.6,
   because the second reading blurs, so the page stops at a factor of 2. Section 6 limits the Pillow claim to `resize` with filters other than nearest and links down;
   the section 10 row names the warps.
3. **Practice 4.** Blinds half black, half white, recomputed: every tenth pixel 0 to 255, `INTER_AREA` 102 and 153, Pillow linear 122 to 133. The same at all twelve
   starting positions. The solution gives these and prefers the widened filter.
4. **Stripe lab.** One function now writes the sentence for the readout and the text alternative. At period 8, tilt 0 (the only state exactly at the limit) both say that the
   averaged picture is flat. Where fewer than three samples fall in a period, on either side of the limit, both say that the squares look uneven. "Contrast" became
   "height of the wave". A separate Python script recomputed all 270 states: the period held by the samples, the height after averaging, the flat picture, and
   that both texts agree. No mismatch.
5. **Section 9 table.** The check is now to compare one known pixel of the output picture with its moved label.
6. **Brick numbers.** `aliasing.py` prints both: from pixel 0 (16.1, 23.6, 25.4) and from the middle (8.0, 14.6, 21.7). The page uses 14.6 for the false patterns and says that
   the 3.5-pixel shift makes it 23.6. The drawing and `brick-by-8.png` now read the middle pixel; its text alternative, the README and the data notes say so.

**Minor**

- CLIP paragraph names the two mistakes near 0.60 and separates linear (0.985) from nearest (0.961); the one-pixel move is said to wrap round.
- Section 9 opens with what dividing by 255, mean and deviation, and `permute` against `reshape` do.
- Practice 7(d) mentions the hour hand. 7(a) is now a smoke-plume angle under mirroring. Practice 4's last question asks whether the repair is complete.
- Mixer prints "less than 0.001". The move lab no longer draws a side at the frame for a box that passes it, and says so.
- Section 2 says why 18%. `IMREAD_UNCHANGED` can break after its underscore. Smith's link uses https.

**Other sentences checked against the thing described.** I reread the page, the drawings' text alternatives and the lab readouts. Found and fixed beyond the list: torchvision
`Resize` also skips averaging with nearest.

**Page checks after the changes.** All four labs, 6,195 states at each of 390/32, 768/32 and 1280/16: no label collision, overflow, undefined value or console error;
largest gap between a control and its drawing or readout 573 px (at 390/32). After that sweep one sentence of prose changed; 390/32 and 1280/16 were rechecked with 81 states each.
Looked at by eye at the three sizes: the brick drawing, the stripe lab at periods 8 and 9 without tilt, and the move lab at its start; at 1280 also period 7 at 20° and
scale 2 at 20°. The new anchor lands below the site header at all three. The section 4 anchor is unchanged. `warp.py` and `aliasing.py` were rerun and their outputs on the page
equal the files; the other five programmes did not change. New practice numbers do not appear elsewhere on the page.

## Closure recheck (round 2), 23 December 2026

Same independent reviewer; no lesson file edited. Own build at 19:14, after the last source edit (19:12). **Verdict: ACCEPT.** All six blockers and every round 1 minor are fixed. Two new minors are listed below.

### Round 1 blockers

1. **Squeezed, not stretched:** correct (1.14 against 1), with the enlarging case.
2. **Warps do not average:** the new subsection is correct and follows the single-matrix rule it limits; the rule itself points to it. My own version, without the lesson's code and with a 16 x 16 reference per output pixel:

   | Turn | Warp alone | Factor 4 left | Factor 2 left | Factor 1 left |
   | --- | --- | --- | --- | --- |
   | 0 degrees | 13.6 | 8.4 | 1.2 | 4.4 |
   | 10 degrees | 13.3 | 8.9 | 2.8 | 8.3 |
   | 30 degrees | 12.5 | 8.2 | 2.4 | 8.6 |
   | 45 degrees | 12.0 | 7.4 | 2.5 | 8.8 |

   A factor of 2 is the right place to stop. `M S(4, 4)` needs no half-pixel term in edge coordinates: a mark sent through both steps lands 0.08 pixel from its label sent through `M`. Through `warpAffine` the converted matrix gives the same 2.4; a deliberate half-pixel slip gives 20.8.
3. **Practice 4:** solved again at all 12 starting positions. Every tenth pixel 0 to 255, `INTER_AREA` 102 to 153, Pillow linear 122 to 133. Bands 6 thumbnail pixels apart.
4. **Stripe lab:** all 270 states recomputed, readout and text alternative. Side of the limit, false period (also measured by Fourier transform), wave height, "uneven" and "flat" all agree.
5. **Section 9 check:** comparing a known output pixel with its moved label finds the half-pixel error.
6. **Brick numbers:** 14.6 from the middle, 23.6 from pixel 0, spread 17.9, all recomputed. Prose, drawing and text alternative agree.

### Round 1 minors and new practice

All done. Practice 7(a): mirroring turns angle a into 360 - a, so 70 becomes 290. I found no second fair answer, and the smoke plume and its numbers appear nowhere else. Section 6 says that widening does not remove false patterns, which hints at Practice 4's last question, but the explanation and the numbers still have to be worked out.

### New minors

- **Stripe lab, period 8, tilt 5 degrees:** the row period is 8.03 but prints as 8, so the text reads "every 8 pixels ... The row period is above 8". Print two decimals this close to the limit, in the readout and the text alternative. It is the only such state.
- **Ending:** Camera Geometry, Calibration & Stereo Vision is now in `lesson-manifest.json`, so its "(planned)" is out of date.

### Regressions

- 5,381 lab states at each of 390/32, 768/32 and 1280/16: no collision, overflow, broken word or console error. Largest gap from control to drawing 574 px. Mixer, row and move readouts at 1280 recomputed, no mismatch.
- The changed drawings and lab states were looked at by eye at the three sizes.
- Both anchors land 33 px below the header at all three sizes, and the link from section 6 works.
- 27 ledger hashes match, no file is unlisted, and all seven outputs on the page equal their files.
- `warp.py` rerun: output identical. `aliasing.py` rerun: output identical. Both written pictures are byte-identical to the shipped ones.

Evidence: scratchpad/closure/dimg (r2.py, stripe_b.py, rows_b.py, logs, screenshots).

## After acceptance (coordinator, 23 December 2026)

- Stripe lab: the row period prints two decimals within 0.05 of the limit, in the readout and the text alternative (8.03 at period 8, tilt 5). Checked in a fresh build at 390/32 and 1280/16 in five states: no console error, no overflow.
- Ending: Camera Geometry is no longer marked "(planned)".
