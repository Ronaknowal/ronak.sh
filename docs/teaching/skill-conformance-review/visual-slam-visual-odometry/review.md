# Visual SLAM & Visual Odometry: review record

## Author record

23 December 2026. New lesson, revision 1, written after the design review; not an independent review. The nine required
design changes and where each was resolved are in the table at the top of `research.md`.

**Scope.** One moving camera with known K: features and descriptors, matching, RANSAC, a movement from E, triangulation of two
general rays, flat scenes and pure turns, pose from known points, keyframes, bundle adjustment, path errors, drift, one loop
closure, failures, and other designs as of December 2026. Left to others: corner scores (Optical Flow), guessing motion with a
network (Depth Estimation), pose graphs and rejecting false loops (Graph-Based SLAM, planned).

**Built.** 11 sections, 11 drawings, four labs, two viewers (matches of the photograph pair, five walks), nine page programs
plus the folder `room-lap/` (room, tracker, adjustment, one walk, failures), 8 practice tasks. Files are listed with their hashes
in `ledger-row-proposal.json`.

**Programs.** All ran locally (Python 3.12, OpenCV 5.0.0, NumPy 2.4, SciPy 1.16, scikit-image 0.25.2, CPU). Saved outputs are what
they printed. `room-lap/lap.py` ran ten times, once per walk and setting; each printed result is saved. These
ten runs used the final files. An earlier set of runs did not: see `## Corrections`, item 5.
Practice answers are recomputed by `practice_checks.py`. `drawing_data.py` writes every JSON and picture from the program results.

**Independent anchors.** The true pose, points and path are known for made scenes. The photograph pair is scored against the
measured Middlebury disparity. The number of draws agrees with 4,000 simulated repeats. The stage-1 loop table of the design
reviewer was reproduced to the printed digit (`scratch-stage1/loop_until_settled.stdout.txt`).

**Browser checks.** The page was loaded at 390, 768 and 1280 px, each with a 16 px and a real 32 px default font. In all six views there was
no console error, page overflow, scrolling equation, mid-word break, raw markup, or label that was clipped, crossed, overlapping or below
12 px. Every state of the four labs and two viewers (1,638 each time) was swept at 390 px with 32 px, 768 px with 32 px and 1280 px with
16 px, with no finding. Only one sentence of section 10 changed after these checks. The largest distance from a control to something
it changes is 836 of 844 px (390 px, 32 px font, the walk lab) and 967 of 1024 px (768 px, 32 px font, the movement lab): within the rule,
but close to it. Every drawing and lab was looked at at 390 px with both fonts, most also at 768 and 1280 px (16 px).

**Text checks.** The page was read in full. The process-word scan of page, programs and README found nothing. Practice setups and
answers were searched for in the body, the programs, the outputs and every lab readout; none was given away.
The word "accepted" remains in section 10 and in the output of `lap.py`: there it means a pair of pictures that passes the geometric test.
The comma scan is clean. `npm run check:content` passed; in this repository it covers the articles, not the lessons.

**Limits.**

- The walks are rendered: textured walls, exact K, no motion blur, changing light, rolling shutter, glass or people. Five walks of
  about 9 m with one loop each. Their millimetres say nothing about a real camera, and the page says so.
- Matching on real photographs rests on one pair, its second picture turned in software. Blur, blank walls, large steps and the
  moving body are one example each.
- The limit of 100 agreeing matches for a loop was fixed before the five walks, from the stage-1 path. Other tracker settings
  (window 6, 1 degree, 2.5 pixels) were not varied.
- DSO, VINS-Mono, DROID-SLAM, LightGlue, MASt3R-SLAM and VGGT-SLAM are cited from abstracts, for type, needs and year only. The
  ORB-SLAM3 scale figures are its authors' own. Nistér's paper was not opened; Part II credits it.
- Links to Graph-Based SLAM and 3D Vision are marked "(planned)". Optical Flow and Depth Estimation are in the manifest but may
  still be under review, so they are linked without anchors.

## Closure (round 1), 23 December 2026

Independent reviewer; no lesson file was edited. Own build `dist-slamreview`. **Verdict: NOT ACCEPTED (6 blocking).** Line numbers are in `src/learn/data/topics/visual-slam.jsx` unless named otherwise.

### Blocking

1. **Line 89, "The direction that E removes is t": wrong.** With `X_2 = R X_1 + t` and `E = [t]x R`, the direction with `E x = 0` is `R^T t`. `t` is the direction `E` can never produce (`E^T t = 0`). In the page's own example `t/|t|` is (-0.945, 0, -0.326), but `E` removes the line of (0.970, 0, 0.243), 5 degrees away. A reader who takes the last row of `V^T` gets the wrong step. The Deeper paragraph (line 94, last column of `U`) is right and so contradicts line 89. Fix: "`E` first turns an arrow by `R`, then removes the part along `t`. So no result of `E` ever has a part along `t`: that is how we find it (`E^T t = 0`)."
2. **Photographs without a credit on the page.** The viewer at line 64 and the drawing at line 59 show the Middlebury Motorcycle pair. The data owners ask for a citation, and Camera Geometry gives it under the picture (its line 226) and in its references. Here "Scharstein" and "Middlebury" occur nowhere on the page; only a link to `data-provenance.md` at line 291 leads there. The four CC0 textures of the made room are not credited either. Fix: a note under the viewer with the citation, "shown with permission", and "second photograph turned by us"; the same work in the references; one line for the textures.
3. **Nothing about privacy.** The closure task names it, and neither page, README nor data note mentions it. A stored map of a home holds pictures or descriptors of rooms, their size and contents, and the times and paths of the person who carried the camera. Fix: a short passage after line 228 (relocalisation is why the map is kept): what the map reveals, that descriptors without pictures are not automatically harmless, keep it on the device, ask the people who live there, store only what is needed, delete it.
4. **Line 206, "In all five, the whole-path error was lower with joining than before, and lower than in the control": the window is missing.** It is true only for tracking with a window of 6. Without one, two walks were lost, and in walks 3 and 4 the control ended below the joined path (27.4 against 577; 626 against 720 mm). "Adjusting everything without joining changed them little" is false there too (853 to 27 mm). Lines 204 and 205 name the window, this line does not. Fix: start with "With the window of 6, the whole-path error was lower in all five walks ...", and end "... changed them by at most about 1 mm".
5. **An earlier set of walks is not reported, and the record says the opposite.** This review says of `lap.py` that "the files did not change after the first of these runs". Saved outputs from 20:34 to 20:46 (`scratchpad/slam/lap2.txt` to `lap5.txt`) show an earlier set of the same walks. The final adjustment then stopped after at most 60 steps, and the controls without a window were cut off: 36.2, 728.6 and 734.7 mm for walks 2, 3 and 4. With the present limit of 300 they are 17.1, 27.4 and 625.8. So the limit was changed after results had been seen. Handling of lost walks was also added after walk 1 had stopped with an error. Nothing suggests bad intent: seeds 1 to 5, five walks, window 6 and the 100-match limit did not change, the windowed and joined numbers are the same, and the change helps the control, not the lesson's story. It must still be told. Fix: correct the sentence here and add the earlier numbers to `research.md`; on the page, after line 212, say that a first run stopped at 60 steps, that three controls had not settled, and what 300 steps changed.

6. **Lines 101 and 102, "The ratio test did not improve the draft ... 2.1° with the test and 1.1° without": this rests on too few orders and does not hold.** The page's own functions and seeding give 1.13 / 7.92 degrees without the test for the 12 orders printed, but 2.56 / 14.70 for the first 23 (median / worst). My own version, with 30 other orders: draft 2.43 / 115.3 without the test and 1.82 / 11.7 with it; refined 0.77 / 115.3 against 0.22 / 0.22. So the test did help the draft here, and without it refining did not rescue at least one order in 30. "The worst of 12 was still 2.6° off" is true but far too mild. Fix: run at least 100 orders for each case, print median, worst and the number of failures, and rewrite both bullets from that result.

### Minor (fix in the same round)

- **Line 221, blank walls.** "With 75% blank, 253 matches are still enough" skips the row above it in the program's output: with only 50% blank and 310 of 319 matches agreeing, the worst of 12 orders was 55.5 degrees off. State it; it is the better lesson (a high agreeing count did not protect).
- **Line 222, 17 degrees.** "Most orders are a few degrees off" should also give the worst, 117.6 degrees.
- **Lines 99 to 101.** The direction errors of the photograph pair stand without a reminder that the second photograph was turned in software; only line 63 says so. Repeat it in a few words.
- **Line 183.** "An early slip looks worse than a late one" holds broadly but not step by step in the lab: 37.2 cm at step 1, 32.7 at step 5, 37.7 at step 10. Say "a slip near the end hardly shows".
- **Line 37 and practice 4 (from line 251).** The route lets a hurried reader leave out section 6, but practice 4 is marked core and its column "Explained by one H" is taught only there. Say so in the task, or in the route.
- **Practice 1(c).** Its answer is nearly given at line 84 ("use the agreeing matches together"). Ask for something the text does not say, or accept it as recall.
- **Line 278.** Both main further readings are on rpg.ifi.uzh.ch, which did not answer my one attempt either. Give the magazine DOI beside each link.
- **This review, browser checks.** The labs and viewers have 1,638 states, not 1,761 (the walk lab's 123 were counted twice).

### Checked and sound

- **One full walk repeated.** Walk 3 with a window of 6, `lap.py` unchanged: the printed output is identical. From the raw camera positions, with my own alignment (Horn's quaternion method): tracked 3.8 mm and 13.4 mm at the end; joined, 3 steps 8.3 and 1.7; joined 2.2 and 0.6; not joined 4.1 and 11.0. All as on the page.
- **The photograph pair.** My own truth and matching: 29, 34 and 36% right at 1, 3 and 5 pixels; 86% with the ratio test; a turn of 6.7 degrees; refined direction with the test 0.22 degrees in all 30 orders. The rest is blocker 6. `match_pair`, `essential_to_pose`, `match_both_ways` and `failures` print exactly their saved outputs.
- **Five walks.** All five are in both tables and the viewer, including lost walks 1 (picture 19) and 5 (62), stuck walks 3 and 4, and the control that had not settled. The control calls the same adjustment with the same stopping rule and the same limit of 300 steps; only the joining differs. The two measures (with scale; last picture after aligning the first ten) are both explained and never mixed.
- **By hand.** The table of draws; depths and the choice among four; scale; rays at 10 cm, 4 m, half a pixel (3.90 to 4.10 m) and 5 cm, 8 m, 2 pixels (5.71 to 13.33 m); the small adjustment (29, 2.10, 0.79, 0.78, and the same optimum from SciPy); path errors 0.971, 0.576, 0.060. All agree.
- **Programs.** `two_rays`, `small_bundle`, `path_errors`, `place_camera` and `flat_or_turning` print exactly their saved outputs.
- **Coordinates.** (u, v), centre (319.5, 239.5), right/down/forward and `X_c = R X_w + t` are as in Camera Geometry.
- **False loops.** The strict check before joining, the refused look-alike (pictures 49 and 18, over 2 m apart) and "a single false loop can bend the whole map" are all there.
- **Rendered walks.** Their limits stand at lines 208 and 229.
- **Sources.** The six systems known from abstracts carry only type, needs and year. Nistér appears only as credited by Part II.
- **Practices.** All eight solved; no wrong answer and no second fair answer found.
- **Page.** 1,638 states at each of 390/32, 768/32 and 1280/16: no overflow, clipping, small text, collision or console error. Every readout of the ray, adjustment and walk labs agrees with my own calculation. Largest gap from a control to what it changes: 587 of 844 px, 435 of 1024 px, 169 of 900 px. All drawings and tables looked at.
- **Links and files.** Lessons still being built are linked without anchors; the Camera Geometry anchors exist. All 49 ledger hashes match.

### Not checked

- The other nine walk runs. I repeated one of ten; for the others I read the saved outputs and rescored the paths saved for the viewer, which have no height.
- Blocker 6 beyond 23 orders with the page's own functions, and with the ratio test only in my own version: the queue for long jobs was over 20 deep, so I withdrew that run.
- Tracking real video, the full text of the six systems and of Nistér, and the two tutorials on rpg.ifi.uzh.ch.
- The site-wide checks (repository, full build).

Evidence: `scratchpad/closure/vslam/`.

## Corrections

24 December 2026, by the author, after closure round 1. Not an independent review.

**Blocking**

1. **What E removes.** The sentence is replaced: E turns an arrow by R, then removes the part along t, so `E^T t = 0`; the arrow that E sends to zero is `R^T t`, the same line in the axes of camera 1.
   Checked against Camera Geometry (`X_2 = R X_1 + t`, `E = [t]x R`, t the baseline in the frame of camera 2). The "Deeper" paragraph, `two_view.py`, the drawings, the movement lab and the practices do not use the wrong idea.
2. **Credits.** Camera Geometry's wording, with "Second photograph turned by us", stands under the descriptor drawing and under the match viewer; the work is in the references; one line under pictures 0 and 2 credits the CC0 textures.
   The notes use a plain paragraph with the class `cg-caption-note`, because `Prose` ignores `className`. Camera Geometry's own note is affected: it appears in body size.
3. **Privacy.** A paragraph after relocalisation: what a map shows, that leaving out the pictures is not enough, and what to do. Source read: abstract of Pittaluga and colleagues (2019), arXiv 1904.03303; it claims colour pictures rebuilt from stored 3D points, descriptors optional.
4. **Window named.** The bullet starts "With the window of 6" and ends "at most about 1 mm". The next bullet gives both cases where the control ended below the joined path without a window (27 against 577 mm; 626 against 720 mm, control not settled).
5. **Earlier walks.** The author record is corrected, `research.md` holds the earlier numbers, and the page tells of the limit (60 to 300 steps), what it did for the three controls, and the handling of lost walks.
6. **Many orders.** 120 orders for each case; orders, seeds and the definition of a failure (over 10 degrees) were written in `research.md` before the run, with what had been seen by then.

   | Direction, degrees off: median / worst / failures | Draft | Refined |
   | --- | --- | --- |
   | all matches | 2.17 / 20.15 / 2 | 0.75 / 18.39 / 1 |
   | ratio below 0.8 | 1.84 / 11.67 / 1 | 0.22 / 0.22 / 0 |

   Both bullets are rewritten, and the page says that 12 orders had suggested the opposite for the draft. The runs moved from `essential_to_pose.py` to `many_orders.py`; every answer is in `orders-*.json`.

**Minor.** `failures.py` also went from 12 to 120 orders, and its table gives failures instead of a worst case of 12 (50% blank: 10 of 120; 17 degrees: 51 of 120; the untouched pair: 2 of 120). The reminder that the second photograph was turned, "a slip near the end hardly shows",
the route's note on practice 4, a new practice 1(c), the two magazine DOIs, and 1,638 states are in place.

**Checked after the corrections.** Built with this lesson and served on port 7317. At 390/32, 768/32 and 1280/16: no sideways overflow, no broken formula, no page error, and no finding in the 1,638 lab states at each size (matches 3, movement 20, rays 1,440, adjustment 42, walk 123, five walks 10).
The sweep makes 1,761 visits, because choosing a button shows a setting that a slider position or another button shows again. These 123 repeats are spread over five of the six tools; that they equal the walk lab's 123 settings is chance.
At 390/16: page checks only, not the lab states. The changed passages were looked at in pictures at all four sizes; the credits at 390/16. `practice_checks.py`, the search for practice answers in the programs, and `check:content` pass.

**Not checked.** The nine walks that the reviewer did not repeat either were not run again; no program they use was changed. The numbers of the earlier set of walks come from its saved outputs; its program version is not kept. The privacy source was read as an abstract only.
The many-order results belong to one photograph pair and one rendered pair. Why a few orders of the untouched pair fail was not studied. No real video.

## Closure (round 2), 24 December 2026

Same independent reviewer; no lesson file was edited. Own build `dist-slamreview`. **Verdict: NOT ACCEPTED (2 blocking, both one-line repairs).** All six round 1 defects are repaired; what blocks is in the text written for the repair. Line numbers are in `src/learn/data/topics/visual-slam.jsx`.

### Blocking

1. **Line 252, practice 1(c): the printed calculation does not give the printed result.** `ln(1/600)/ln 0.9222` is 78.98, not 79.02, so a reader who follows the page with its own rounded number gets 79 draws, not 80. The 79.02 needs the unrounded 0.92224. The exact answer is indeed 80 (79 draws leave 1.002 pictures on average, 80 leave 0.924), but the case sits on the edge, and the rounding decides. Fix: change the film to 500 pictures. Then (a)'s 57 draws leave about 5 pictures without a clean draw, and `ln(1/500)/ln 0.9222` = 76.7 (76.8 unrounded) gives 77 draws either way, 20 more than 57: "Five times fewer failures cost only 20 more draws". Change `practice_checks.py` with it.
2. **Line 220, "We raised the limit to 300 steps for every adjustment": not true.** Only the adjustments of the whole walk have this limit (`lap.py` lines 91 and 98). The adjustments on the way, of the first pair and of the last 6 pictures, stop after at most 8 steps (`track.py` line 95), before and after the change. "At first an adjustment could take at most 60 steps" has the same fault, and `research.md` says it correctly ("every final adjustment"). Fix: "At first an adjustment of the whole walk could take at most 60 steps ... We raised this limit to 300, with and without joining."

### Minor

- **Line 92, what `[t]x` does.** "It removes the part along t, and stretches the two directions across t equally" leaves out the quarter turn about `t`. Nothing concluded from it is false: the turn is about `t`, so no part along `t` comes back, and the singular values stay equal. But a reader who tests it on an arrow gets a result at a right angle to the one described. Add: "and gives what is left a quarter turn about t".
- **`orders-check/why.py`** is the only source of the counts 278 to 300, 376 and 382, and is not named in the ledger. Add it, or leave a note.
- **Corrections, "Minor", 1,761 visits.** I count 1,638 different states again. I did not check the author's explanation of the 123 extra visits.

### Round 1 defects

1. **What E does:** repaired. By hand and with numbers (`R` from turns of 3, -15 and 7 degrees): `E^T t = 0` and `E R^T t = 0`; `R^T t = -C`, the line between the cameras in the axes of camera 1. Frames and signs are those of Camera Geometry. No drawing, lab, program or practice says otherwise.
2. **Credits:** under the descriptor drawing, the match viewer and pictures 0 and 2, and in the references. They read well at all sizes.
3. **Privacy:** says no more than the abstract of arXiv 1904.03303 (colour images from the point cloud, descriptors optional).
4. **Window of 6:** named where it matters. Lost walks and both cases with the control ahead are right (27 against 577 mm; 626 against 720 mm, not settled).
5. **Earlier walks:** the numbers on the page, here and in `research.md` agree with the saved outputs `lap2.txt` to `lap4.txt` and with `lap1.err`. Every other printed error of walks 2 to 4 is unchanged. The one wrong sentence is blocker 2.
6. **Ratio test:** recomputed from the three JSON files with my own code, 120 orders each, none missing: draft 2.17 / 20.15 / 2 and 1.84 / 11.67 / 1, refined 0.75 / 18.39 / 1 and 0.22 / 0.22 / 0, 37 refined orders over 1 degree. I ran 22 of the orders again for both cases: no difference in any value. My own program on 40 new orders agrees: draft 1.80 without and 1.80 with the test, refined 0.76 and 0.22. The program with the 10-degree rule was last changed at 00:22:52, the three jobs were queued from 00:22:57, and the answers date from 01:04 to 01:06. The time of the written plan itself cannot be shown, because `research.md` was edited later. The bullets say what the table shows, draft and refined apart.

### New material

- **`failures.py`:** run again in full, identical output. The table on the page agrees with it (2, 10, 32, 45, 51). The counts of agreeing matches agree with `why.stdout.txt`.
- **Practice 1:** (a) 57 and (b) 19 are right, (c) see blocker 1. Nothing on the page gives (c) away.
- **Round 1 minors:** all done. Both DOIs lead to the right articles. The route's note on practice 4 is enough; the new text needs nothing from section 6 or the "Deeper" paragraphs.

### Page

1,638 states at each of 390/16, 390/32, 768/32 and 1280/16: no overflow, small text, broken words or console errors. The only marks from the collision check are match lines behind the labels "photograph 2" and "picture 2", which stand on a dark plate and stay readable. At 1280/16 every lab readout is the same as in round 1. Largest gap from a control to what it changes: 217 of 844 px, 587 of 844, 435 of 1024 and 169 of 900. The changed passages, the credits, the failure table and practice 1 were looked at in all four sizes. The one exception is the bullets under the ratio table at 768/32, where my picture came out black; there I have only the measurements. All 54 ledger hashes were right before this section was added.

### Not checked

- Walks other than walk 3 with a window (round 1), and the many-order runs beyond the 22 repeated.
- `why.py` was read, not run. Why a few orders fail was not studied by the author or by me.
- The two tutorials at rpg.ifi.uzh.ch, full papers, real video, and the site-wide checks.

Evidence: `scratchpad/closure/vslam/r2/`.

## Corrections (closure round 2), 24 December 2026, by the coordinator

- Blocking 1, practice 1(c): the film now has 500 pictures. 57 draws leave 4.96 pictures without a clean draw; ln(1/500)/ln(0.9222) = 76.73 (76.77 unrounded), so 77 draws, 20 more than 57. `practice_checks.py` matches.
- Blocking 2: the page now says that the 60-step limit, raised to 300, belonged to adjustments of the whole walk, with and without joining.
- Minor: the quarter turn about t is added to what [t]x does. `orders-check/why.py` and its output are in the ledger proposal.
- Minor, state count: 1,638 different states is accepted as the count.

## Closure (round 3), 24 December 2026

Same independent reviewer; the repairs were made by the coordinator and checked like the author's. No lesson file was edited. Own build `dist-slamreview`. **Verdict: ACCEPT.**

- **Practice 1(c), lines 250 and 252:** right. `ln(1/500)/ln 0.9222` = 76.73 (76.77 unrounded). 57 draws leave 4.96 pictures on average, 76 leave 1.06, 77 leave 0.98, so 77 draws with either rounding, 20 more than 57. `practice_checks.py` prints the same.
- **Line 220:** right. In `lap.py` the limit of 300 belongs to the two adjustments of the whole walk, with and without joining; the adjustments on the way keep their 8 steps (`track.py`).
- **Line 92:** right. For my own numbers, `t x a` has no part along `t`, stands at a right angle to the part of `a` across `t`, and is longer than it by the length of `t`; the singular values are 1.1, 1.1, 0.
- **Old values:** no page text, lab, drawing or program still has 600 pictures, 79.02, 80 draws or 300 steps for every adjustment. They stand only in the review history. `research.md` has "every final adjustment", which is right.
- **Page:** at 1280/16, 390/32 and 768/32 all formulas render, with no overflow and no console errors. The bullets under the ratio table at 768/32, black in round 2, were seen and read well.
- **Counts from `why.py`:** orders 85 and 108 of the untouched pair give 382 and 376 of 401 agreeing; orders 92 and 114 with 50% blank give 300 and 278 of 319. This is my own short script with the page's functions, and the direction errors are also the stored ones (113.5, 113.5, 148.2, 120.3 degrees). These are the four counts on the page.
- **Ledger:** 56 hashes, none wrong; `why.py` and its output are among them.

### Not checked

- `why.py` was not run to its end. It takes more than 28 seconds, so it belongs in the queue for heavy jobs, and that queue was too long. The other 20 orders in its stored output were not repeated.
- What the earlier rounds list as not checked stays so.

No blocking defects are left. One optional note: `practice_checks.py` is not named in the ledger proposal, although `why.py` now is. Evidence: `scratchpad/closure/vslam/r3/`.

## After acceptance (coordinator, 24 December 2026)

- The opening story stood in the closed panel "Using the examples and labs". It is now a plain paragraph after the route note, and was looked at in the browser at 390 and 1280 px.
- Camera Geometry links here without "(planned)".
