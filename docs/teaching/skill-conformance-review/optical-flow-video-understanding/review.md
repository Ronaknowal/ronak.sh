# Optical Flow & Video Understanding: review record

## Author record

24 December 2026. New lesson, revision 1, written after the design review; not an independent review. The nine required
design changes and where each was resolved are in the table at the top of `research.md`.

**Scope.** Motion in the picture against motion in the world, the brightness equation, the aperture problem, Lucas-Kanade,
pyramids, hidden pixels and the forward-backward check, end-point error, Horn-Schunck in short, RAFT, following points, and
how video models see time. Naming actions is left to Pose Estimation & Action Recognition, generation to Video Generation,
masks through a clip to the SAM lesson.

**Built.** 10 sections, 14 drawings, four labs, 9 programs, 8 practice tasks. Files are listed with their hashes in
`ledger-row-proposal.json`.

**Programs.** All ran locally (Python 3.12, NumPy 2.4, OpenCV 5.0, scikit-image 0.25.2, PyTorch 2.6, torchvision 0.21). The
saved outputs are what they printed. `follow_points.py` and `check_and_score.py` were run twice and printed the same text.
Practice answers are recomputed by `practice_checks.py`, last run on 24 December.

**The small network.** Three seeds, 3,000 steps each. An earlier trial was thrown away because its test pictures came from the
photographs used in training; the page says so. `rocket` was replaced among the test photographs, for its licence, before any
training or scoring; it is not shown or shipped. The test set was scored once with the final networks. Every per-pair error is
in `small-raft-results.json`.

**Independent anchors.** Lucas-Kanade against OpenCV; the similarity lookup against torchvision's (largest difference 7e-6 once
both use the same rule for places); lab A's browser code against Python in 288 states (eigenvalues and brightness gaps to
1e-14; the flow differs by up to 1.5 px where the window is weak, for a reason the page gives).

**Browser checks.** The final build was loaded at 390, 768 and 1280 px, each with a 16 px and a real 32 px default font. In
all six views there was no console error, page overflow, scrolling equation, or label that was too small, clipped, crossed or
overlapping. Every state of every lab (549 each time) was swept at 390 px with 32 px, 768 px with 32 px, 1280 px with 16 px and
1280 px with 32 px, with no finding. After the first three of these sweeps, the pictures of labs C and D were capped by window
height, which only shows at 1280 px with 32 px; that sweep and the six page views were made on the final build. In every state
swept, a lab's picture and controls fit on one screen together. All drawings were looked at at 390 px (32 px font); at 1280 px (16 px) all were looked
at on an earlier build, and the four labs and the new or changed drawings again after the results were added.

**Text checks.** The rendered page was searched for stray TeX, raw markup, broken links and mid-word breaks: none. Section 8, the practice
and lab D's sentences were read against the saved results after the last run. Practice setups and answers were compared with
the body and the labs; the original answer to 8(d) was given away in section 10 and the task was changed. The comma scan is
clean. `npm run check:content` passed; in this repository it covers the articles, not the lessons.

**Machine use.** Training went through the shared graphics-card queue. Two short runs did not: an 18 s run and a trial of about
100 s, both during design.

**Limits.**

- All made motion is sideways only: no turning, growing, blur, shadow or change of light. No ordinary film was used.
- The one real pair (Middlebury Motorcycle) is a stereo pair, so its true shift is horizontal. Settings were tried once.
- The small network was trained on the kind of pair it is tested on; DIS was not. The page says that this does not make it the
  better method. Lab D shows two photographs that were in its training set, and says so.
- No result of the full RAFT: its weights are not on this machine. Its numbers are quoted from table 2 of the paper.
- WAFT, MegaFlow, TAPIR and CoTracker are cited for their abstracts only.
- The museum page for `coins` could not be opened (HTTP 429). The picture is used for testing only and is not shown.
- Links to Pose Estimation & Action Recognition, Foundation Models for Segmentation (SAM, SAM 2) and Self-Supervised Learning
  for Video are marked "(planned)". The marks need removing when those lessons are published.

## Closure (round 1), 24 December 2026

Independent reviewer; no lesson file was edited. Own build `dist-flowreview`, started 24 December 01:18, from sources that are all older and match the ledger hashes. **Verdict: NOT ACCEPTED (6 blocking).**
The printed numbers, the lab values, the code and the conventions are right. What must change is one drawing, the place of one control, and what the page says about four results. No retraining is needed. T = `optical-flow.jsx`, F = `FlowFigures.jsx`.

### Blocking

1. **T 204, 215 to 216: the network's lead over DIS comes mostly from one photograph, and the page does not say so.** Every printed number is right. But each pair draws its ground and its shape from three photographs, and one of them is the Hubble picture of nearly black sky. Recomputed from the saved answers (mean of the pair means; ranges over the three networks):

   | Pairs | number | DIS | networks, 12 rounds | networks lower on |
   | --- | --- | --- | --- | --- |
   | all | 300 | 1.75 | 0.83 to 0.85 | 69 to 71% |
   | with the Hubble picture as ground or shape | 168 | 2.16 | about 0.8 | 85 to 86% |
   | cat and coins only | 132 | 1.22 | 0.87 to 0.90 | **48 to 52%** |

   The pairs with the Hubble picture carry 84% of the whole gap; the 98 with it as ground carry 66%. Without it the mean is still lower (difference −0.33, interval −0.51 to −0.17), but the count of pairs is even. By size of motion the lead is everywhere, and largest for the longest motions (DIS 2.80, networks 1.05 to 1.09 in the top fifth).
   Two further facts about fairness are missing:
   - DIS gets pictures rounded and cut to 0 to 255; the networks get the uncut values. 13% of all pixels lie outside that range, 31% on Hubble grounds. The effect is small: DIS on stretched pictures 1.64, the networks on the cut pictures 0.84 to 0.86.
   - DIS was given one setting. Doubling the pictures first (stretched too) gives mean 1.45, median 0.20. The mean lead stays, but on the cat and coins pairs the networks are then lower on only 33 to 37%. These are the reviewer's trials on the test pairs, not a tuned baseline.

   Fix: add the split by photograph to `test()` and to the page (a small table or two sentences). Replace "the lower error on 69% to 71% of the pairs" by that figure with its split: about 85% where the dark sky picture takes part, about half where it does not. Say that DIS saw cut 8-bit pictures (or give both the same 8-bit input and rerun the test), and that DIS was run at one setting.
2. **T 216: the discarded trial is not told correctly.** "Trained and tested on different parts of the same photographs" is false. In `exp/raft_tiny.py`, training could read columns 12 to 370 and testing columns 268 to 499 of a 512-wide picture: about 100 columns were shared. That overlap is why the design review stopped it.
   Fix: "An earlier trial was tested on parts of the training photographs that partly overlapped the parts it had learned from."
3. **F 45 to 46 (drawing in section 1): the barber's pole moves the wrong way.** The stripes rise to the right ("/"), the arrow says that the front turns to the right, and the stripes are said to rise. A "/" pattern moved to the right sinks at every fixed column (0.86 down per 1 right for this slope). This is the very relation that section 2 teaches.
   Fix: turn the world arrow to the left, or mirror the stripes ("\"). Check the text for screen readers too.
4. **T 125: the reason for the missed hidden pixels at 6 pixels is wrong.** The page says that fewer than half are caught "because the trip of a hidden stone misses home by just 7.3 pixels". 7.3 is more than 6: with the exact flows all 549 are caught at 6. DIS does not give those stones their own motion. On none of them is it within 1 pixel of (−1, 0); on 72% it is within 1 pixel of the cup's motion (6, 2). DIS carries them along with the cup, where they land on stones. Their round trips then end 4.8 to 6.6 pixels from home for the middle half (median 5.9), not 7.3.
   The page therefore never tells what a real method answers at a hidden pixel, and T 121 lets the reader think that it follows the exact arrow.
   Fix: say that T 121 describes the exact flows; that DIS gives most hidden stones the cup's motion; that their trips spread around and below 7.3; so a tolerance near that value misses many.
5. **T 117: the share of the error on hidden pixels is explained by motion alone.** "How large that share is depends on how cup and ground move." The saved output on the same page shows the same motion (10 pixels apart) giving 71% on gravel, 28% on grass and 10% on brick. The ground matters as much as the motion.
   Fix: "It depends on the motion and on the ground: for the same motion it was 71% on gravel and 10% on brick." Keep the sentence about 1 pixel (5 to 6%).
6. **FlowLabs.jsx 123 (lab D, section 8): the place selector is too far from the readout it changes.** At 1280 × 900 with a 32 px font the gap from "Place in frame 1" to the readout (line 135) is 922 px, over the 900 allowed by the one control-distance rule. (768 of 844 at 390 wide, 967 of 1024 at 768 wide: inside, but near.) Picture, key and two sliders lie between.
   Fix: put the readout directly under the picture's key, above the two sliders, or move the selector down to the sliders. Then measure all three controls again at the three widths.

### Minor (same round)

- T 28 and section 1: the page never says plainly that all made motion is sideways only. T 155 says "lacks most of these too" and T 240 that the cup never turns. One sentence at the start of section 1 would do.
- T 146: "shifts of 9 to 58 pixels" are the 1st and 99th percentiles, as the output says.
- T 310: the note on sources read only as abstracts names WAFT and MegaFlow; the author's record says the same of TAPIR and CoTracker. The reviewer opened both full texts: the sentences are right (both refine over several rounds; CoTracker's authors do credit points on the same object). Add them to the note, or cite the method sections.
- F 190: the text for screen readers calls the moving cell dark; it is drawn bright. The drawing does not mark which way time runs; add "time ↓".
- FlowLabs.jsx 128: at 0 updates the start circle lies under the estimate's cross and the large diamond, so "start" cannot be seen in the opening state.
- Lab C's map uses trips rounded to 0.1 pixel while its percentages use exact ones: up to 281 of 19,200 pixels (Lucas-Kanade, tolerance 0.5) have the colour of the other side. Save two decimals.
- T 292 (practice 7): pure matching "cannot say when a point is hidden", but T 244 does that with a score limit of 0.8. Say "without such a limit".
- "Sintel" (section 8) and "DAVIS" (section 9) are not explained: a rendered film, and a set of short real clips.

### Checked and sound

- **The saved comparison:** all three networks were run again on the 300 pairs: every mean and median equals the saved file to three decimals; intervals −1.09 to −0.75, −1.08 to −0.72, −1.09 to −0.75; 213, 206 and 211 pairs. "Far more exact where it succeeds" holds: on the 70% of pixels where DIS is within half a pixel, its median is 0.08 and the networks' 0.27. Borders and hidden pixels are counted the same way for all. A wider border for DIS lowers its mean at best to 1.50 and worsens its median. The finest scale used is better for DIS than its default (2.17).
- **Tested once:** settings written 23 December, test code saved 00:40, last weights 00:55:03, results 00:56:53. The times fit; they cannot prove it.
- **By hand and with own code:** the three-pixel window, constraint line, aperture test (equal to 1.2e-7), forward-backward error 7.28, 65%, pyramid reach, volume sizes, lookup places, 256 pixels, all practice numbers.
- **Conventions:** arrows on frame 1's grid, right and down positive, frame 2 read at (u + dx, v + dy), 2c for `pyrDown` and 2c + 0.5 for block averages: the same in text, programs, labs, practice and every drawing but the pole.
- **Labs:** all 549 states read at 1280/16 and compared with own rules (lab A computed again in Python, lab B with a separate Lucas-Kanade, lab C from new flows, lab D from the saved steps): 0 differing readouts. The sentences about them hold.
- **Layout:** all 549 states also read at 390, 768 and 1280 with a 32 px font: the same readouts, no value missing, no label or mark outside its drawing or on another label, no sideways scroll, no console message. Smallest letters 14.8 px. Largest gaps from a control: 542 of 844 (lab A) at 390, and below 500 for labs A to C elsewhere; lab D see blocking 6. All 25 drawings, labs and tables were looked at at 1280/16 and 390/32. All 17 folded parts open cleanly; sliders work by keyboard with a visible frame.
- **Programs:** `moving_scene`, `lucas_kanade`, `check_and_score`, `real_pair`, `follow_points`, `restart_chain`, `forwards_or_backwards` and `correlation` were run from a copy: identical output. The test in `small_raft` was repeated by own code instead of being started itself.
- **Second half of the title:** taught. Space-time slice, chain against reference frame, drift, visibility, and which designs notice a reversed clip, each with its own test. Cost of video attention is linked to Video Generation, naming actions to Pose Estimation, learning without labels to the self-supervised lesson; nothing is repeated.
- **Sources:** RAFT table 2 and section 4.3, TAP-Vid 30.0 and 38.4, TimeSformer, I3D (Kinetics), PIPs, TAPIR and CoTracker texts, the MIT note, the KITTI rule, and the abstracts of WAFT, MegaFlow, SEA-RAFT and AllTracker agree with the page.
- **Practices:** all eight solved. No second answer that the solutions would wrongly reject, and no answer found in the body or in a lab state.
- **Shorter route:** sections 1 to 9 without the deeper parts, with practices 1 to 4, can be read alone apart from the names above.
- **Pictures:** coffee, gravel and brick are credited beside their drawings; coins, cat and Hubble are neither shown nor shipped, and are in the data note. No green; every colour has a second cue or a printed name.
- 42 of 42 hashes match, no shipped file is missing, comma scan clean. Three planned lessons are marked and absent from the manifest.

**Not checked:** training from scratch; WAFT, MegaFlow, SEA-RAFT and AllTracker beyond their abstracts; C3D, Baker, Sundaram and Bouguet; the rights pages; whether every outside link answers; `check:content`; browsers other than Edge.

Evidence: scratchpad/closure/oflow (`nets.py`, `pix.py`, `pp.py`, `pp2.py`, `dis_check.py`, `hid.py`, `pole.py`, `hand.py`, `labs.py`, `sweep.cjs`, `shots/`).

## Corrections

24 December 2026, by the author, after closure round 1. Not an independent review. Where this section and the author record
above differ, this section holds (there are now 11 programs).

### Blocking

1. **The lead over DIS.** The plan (grid, measure, rule) was written into `research.md` before any run. Every method now gets
   the same pictures, cut to whole numbers from 0 to 255. `tune_dis.py` tried 108 settings on 300 pairs from the training photographs and chose:
   doubled size, no stretching, 100 descent steps, 10 rounds of smoothing. The last two are the ends of the grid; the page
   says so. Then one scoring on the 300 test pairs. Tuned DIS 1.42 / 0.19 (mean / median), networks 0.84 to 0.86 / 0.33 to 0.34.
   Split, pairs on which the networks are lower: all 59 to 62%; with the Hubble picture 80 to 82%; **cat and coins only 33 to
   36%**. The Hubble pairs hold 90 to 91% of the gap. The page now shows the split and says that DIS is the more exact method on
   about two thirds of the cat and coins pairs, that the total does not make the network better, and that the pairs had been
   scored before (with the old numbers). No cause for DIS's trouble on the dark sky is claimed. The networks were not retrained.
   `lead_by_photograph.py` computes the split and its intervals from the saved errors. The drawing, its key and its text for screen readers follow.
2. **The discarded trial** is told as it was: its test parts partly overlapped the parts it had learned from.
3. **The barber's pole.** The arrow now points left. By hand: stripes "/" with slope 0.86, moved left by 1, rise by 0.86 at a
   fixed column (section 2's relation gives dy = -0.863). Text and screen-reader text changed with it.
4. **Tolerance 6.** The 7.3 pixels are now said to hold for exact flows. `check_and_score.py` prints the measured reason: DIS gives 72% of
   the hidden stones the cup's motion and none their own; round trips 4.8, 5.9 and 6.6 px at the quarters.
5. **Share of the error on hidden pixels.** Motion and ground are both named, with 71%, 28% and 10%. The program now also prints
   the error of hidden and other pixels: the hidden ones are wrong by 9.1 to 9.6 px on all three grounds; the rest differs.
6. **Lab D.** "Copy shown" and the place selector are above the picture, the readout under the key, the updates slider
   last. The readout lost a sentence that pushed the slider away for the covered stones; the text above says it instead.
   Place to readout: 816 of 900 px (1280/32), 862 of 1024 (768/32), 716 of 844 (390/32) in the opening state. Updates to picture: 873, 919, 773.
   "Copy shown" changes only the picture (709, 755, 497). The sweep now tests both distances for every control of every lab in every state.

### Minor

All done: plain slides said in section 1; 1st to 99th percentile; TAPIR (3.1, 3.2) and CoTracker (3.1, 3.2, 4.1, 4.2) read by the author through
a page reader and cited by section; bright cell and "place →, time ↓" in the kernel drawing; the start ring is visible at 0 updates;
lab C's map saved in hundredths, rounded up, so that map and percentages agree in all 18 states (0 differences); practice 7 speaks
of the limit of 0.8; Sintel and DAVIS explained.

### Checks on the final build

390/32, 390/16, 768/32, 1280/16 and 1280/32: 549 lab states each, no finding, no console message, no mid-word break. The changed drawings
and labs were looked at at 390/32 and 1280/16 on the build before; after it only lab D's readout and one sentence changed. The comma scan is clean
and `npm run check:content` passed (articles only). The hidden-pixel output, the split and the scene program were run again.

### Not checked

Six programs that did not change (lucas_kanade, real_pair, follow_points, forwards_or_backwards, restart_chain, correlation) were not run again. The grid of DIS was not extended beyond its ends. Why DIS does worse on the
Hubble pairs was not studied. 768/16 was not tested again. The full site build and the repository check were not run. The final build was started with
about 700 MB of free memory instead of the 2 GB asked for; it ended normally (peak 444 MB).

### After closure round 2 (the four minors, checked by the author only)

1. **Why mean and median disagree** is now said before the split. DIS is within half a pixel on 72% of the visible pixels; mean error there
   0.15 px (networks 0.53 to 0.55), on the rest 4.70 px (networks 1.64 to 1.68). This agrees with the reviewer's 72%, 4.7 and 1.6 to 1.7.
   The saved file held only one mean per pair, so the test was run once more, without training, to save the totals of both groups
   (`where_dis` in `small-raft-results.json`); every number saved before is identical. `lead_by_photograph.py` prints the figures. The page adds that
   the groups are made by DIS's own success, which exaggerates both contrasts.
2. **Lists without a class** have 1.2em of left padding, numbered ones 2.2em (the page has none). Markers are whole at 390/32.
3. **Lab D's readout** says "in pixels". Largest distances over 65 states (5 places, 13 updates, full-size copy) at 390/32: place to readout 769,
   updates to picture 827, of 844.
4. **The interval** is printed by `lead_by_photograph.py` only.

Looked at at 390/32 and 1280/16 on the final build: no console message, no layout finding in the opening state. The full sweep was not repeated.
Both changed outputs are served exactly as shipped, and at 1280/16 both were compared as shown on the page. At 390/32 this comparison found
`small_raft`'s output; `lead_by_photograph`'s was not found among the blocks loaded at that moment.

## Closure (round 2), 24 December 2026

Same reviewer, own fresh build, no lesson file edited. **Verdict: ACCEPT.** All six blocking defects are closed. Four minor points are left; none needs a new run of a program.

### The six blocking defects

1. **DIS comparison: closed.** Recomputed with own code (`r2a.py`, `ext.py`):
   - DIS at the chosen setting was run again on the 300 test pairs: 1.424 / 0.193; largest difference per pair 0.0005 from the saved errors. The networks' own answers on the same 8-bit pictures: 0.844, 0.865, 0.846 / 0.334, 0.339, 0.336. The code gives both methods the output of `as_bytes`.
   - Split, each pair once: all 1.47 against 0.86 to 0.88 (59 to 62%); Hubble pairs 1.81 against 0.84 to 0.86 (80 to 82%); cat and coins 1.02 against 0.88 to 0.90 (33 to 36%). The Hubble pairs hold 90, 91 and 90% of the lead. Own intervals for cat and coins: -0.30 to +0.01, -0.28 to +0.03, -0.30 to 0.00.
   - "It comes from few pairs" is right: without the 14 pairs on which DIS is off by more than 2 pixels, DIS has 0.72 and the networks 0.83 to 0.86.
   - Tuning reads only the four training photographs, with another random seed. The rule applied to the 108 saved rows gives the chosen setting. Its score (1.94 / 0.161) and that of the untuned one (2.32 / 0.171) were reproduced. The written plan matches the program; that it was written first rests on the author's word, since the file was changed later.
   - **End of the grid: fair to leave.** On the tuning pairs, going further gives 1.96 (200 steps), 1.94 (20 rounds of smoothing), 1.95 (both) and 1.93 (400 and 40). The curve is flat there, so "a little more to gain" is exact.
   - No sentence, readout or practice elsewhere still claims a win for the network. The old figures (1.69, 69 to 71%) stand only where the page tells the history.
2. **Discarded trial: closed.** Told as it was.
3. **Barber's pole: closed.** Front to the left, stripes "/", 0.86 up per 1 left. Drawing, text and screen-reader text agree with section 2.
4. **Tolerance 6: closed.** Own run: 72% carried with the cup, none with the stones; 99% of those carried land on stones; median trip 5.9; 46% caught.
5. **Share of the error: closed.** 71, 28 and 10% with 9.1, 9.2 and 9.6 pixels at the hidden pixels are in the output; at one pixel of difference 0.6 to 0.9.
6. **Lab D: closed.** Largest gap from any control to the picture or the readout, over all 195 states: 627 of 844 (390/32), 826 of 1024 (768/32), 780 of 900 (1280/32). Labs A to C: at most 542.

The minor points of round 1 are done. Lab C: map and percentages agree in all 18 states, counted from the saved trips.

### Minor

- **T 217: say why mean and median disagree.** The split shows which pictures the lead comes from, but not this: on the Hubble pairs too DIS has the lower median (0.23 against 0.33 to 0.34). Suggested, before "The answer becomes clear": "DIS is within half a pixel on 72% of the visible pixels, and there it is the more exact one. On the rest it is off by 4.7 pixels on average, the networks by 1.6 to 1.7. The median looks only at the middle pixel; the mean feels every large miss." (Figures from this review; print them in `small_raft.py` if they are used.)
- **T 81, 312, 316: at 390/32 the bullets of ordinary lists are cut in half by the left edge.** The text is whole. The page has no numbered list. A left padding of about 1.2em on these lists cures it.
- Lab D's readout gives estimate and truth without a unit. "After 3 updates, in pixels: ..." would do.
- `small_raft.py` and `lead_by_photograph.py` print slightly different intervals for the same difference (-0.76 to -0.48 and -0.75 to -0.47), because they draw differently. Let one of them print it.

### Checked

47 of 47 ledger hashes match; no shipped file is missing. All 549 lab states read at 390/16, 390/32, 768/32, 1280/16 and 1280/32: no overlap, no sideways scroll, nothing missing, no console message, smallest letters 14.4 px. Readouts of labs A to C are those checked in round 1; lab D's 195 were compared with the saved steps: 0 wrong. Lab D was looked at at 390/32 and 1280/16, also for the covered stones and after 3 updates: it reads well, and the start ring is visible at 0 updates. All drawings and tables looked at again at 390/32, the changed ones also at 1280/16. The whole page text was read again, with the shorter route: its terms still come in order. Comma scan clean.

**Not checked:** the 108 settings were not all run again (three of them, and four beyond the grid). `small_raft`, `tune_dis` and the other shipped programs were not started; their results were reproduced or compared as said above. Whole site build, `check:content`, outside links, browsers other than Edge.

Evidence: scratchpad/closure/oflow (`r2a.py`, `ext.py`, `hid.py`, `d.py`, `br2.log`, `br3.log`, `r2.png`, `w2.png`).
