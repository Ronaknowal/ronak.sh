# Visual SLAM & Visual Odometry: research record

Topic id `visual-slam-visual-odometry`, short name `visual-slam`. New lesson, revision 1, full mode. Built in stage 2; the sections from 1 on are the design record, and where they differ from the next two sections, the next two hold.
Author record, not an independent review. Sources read and experiments run on 23 December 2026. No topic note and no blueprint exist in the catalogue; I drafted the blueprint below.

## Design review: dispositions (stage 2)

| # | Required | What was done |
| --- | --- | --- |
| 1 | Loop result stopped too early | The reviewer's script was run again on the stage-1 path (`scratch-stage1/loop_until_settled.py`, output beside it). `room-lap/adjust.py` now stops only when a step lowers the picture error by less than one part in 100,000 (at most 300 steps); the output prints the steps and marks an unsettled run with "+". The page shows the three-step row as a warning. |
| 2 | Five laps, own room, path and noise | `room-lap/lap.py --lap 1..5`, with a window of 6 and without one; all ten outputs are saved as `walk-<k>-window-<w>.stdout.txt` and all five walks are in the page's table and viewer. **The new evidence is stronger than the review's sentence** ("did not clearly change the rest"): see "Five walks" below. No keyframe spacing number is printed, so that run was dropped, and so was the three-lap run. |
| 3 | Real pair (the 12-order numbers in this row are replaced by 120 orders, see "Many orders") | "Right" = within 3 px, stated with the 1 px and 5 px shares; 0.8 credited to Lowe; medians and worst cases over 12 orders. **Refined values differ from the review:** 0.76/2.63 degrees without and 0.22/0.22 with the ratio test, against 0.74/6.2 and 0.36/0.8. Reason: `two_view.refine` chooses the agreeing matches again and fits three times; the stage-1 refinement did it once. The draft columns agree (1.13/7.92 and 2.06/9.69). The conclusion is the same. |
| 4 | Flat wall | 120 scenes, 82 ambiguous, 95.5 against 95.7 agreeing, 56 degrees off, 51 of 82 (`flat_or_turning.py`). The front test accepts a movement if over 90% of the points are in front, because noise puts single points behind; at over 99% the count would be 69. |
| 5 | Alignment beside every number | "rigid", "with scale" or "first ten" in every output, table and lab; section 9 says that relative errors use the one scale of the whole path and that scale alignment hides a wrong size. |
| 6 | K in the wall formula | Done; also in the pure-turn formula and in the check question. |
| 7 | Symbols | mu damping, Z_1 and Z_2 depths along the rays, a distance to the plane. |
| 8 | Sources | Five-point solver through Part II and OpenCV; Nistér only as credited there; RANSAC named without a history sentence; six systems by type, need and year; VGGT-SLAM 2.0 in the link to the graph lesson; Triggs overview only. |
| 9 | Saved outputs | `<script>.stdout.txt` beside every programme that prints, and in `scratch-stage1/` for the kept scripts that were run again. |

Also done: 11 sections (2+3 and 12+13 merged); Draws lab replaced by a table; four labs (Four movements, Two rays, Fit the pictures, Walk and
measure) and two viewers (match filter, five walks); 11 further drawings; nine page programmes plus the folder `room-lap/`; features defined as corners **and blobs**;
corner scores left to Optical Flow with one sentence and a link; the Depth Estimation sentence in section 11; the graph boundary in sections 8 and 10
(the review's 9 and 11 in the old numbering); `ctrl.py` is now `loop.py ... nojoin`; `pair, more, fail, bits, small` moved to the scratchpad.
The Walk lab lost its "revisit" control: an evenly spread correction is not what a loop closure does, and the five-walk viewer shows the real thing.

### Five walks (`room-lap/lap.py`, all ten outputs in `public/learn-code/visual-slam/room-lap/`)

Absolute error in mm, aligned with scale; "end" is the miss of the last picture after aligning the first ten. Settled means that a step
lowered the picture error by less than 1/100,000.

| Walk | Window 6: tracked (end) | joined, 3 steps | joined, settled (end; steps) | not joined, settled (end) | No window: tracked | joined | not joined |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 11.8 (29.0) | 13.6 | 1.6 (0.3; 11) | 10.7 (27.8) | lost at picture 19 | | |
| 2 | 4.4 (16.4) | 1.8 | 2.2 (0.5; 6) | 4.7 (17.1) | 162.0 | 3.4, 30 steps | 17.1, 101 steps |
| 3 | 3.8 (13.4) | 8.3 | 2.2 (0.6; 8) | 4.1 (11.0) | 853.4 | 577.3, stuck after 3 | 27.4, 234 steps |
| 4 | 3.2 (5.6) | 3.2 | 2.4 (0.2; 6) | 4.3 (15.1) | 746.1 | 719.9, stuck after 2 | 625.8, 300 steps, not settled, picture error 0.024 |
| 5 | 9.2 (32.7) | 5.2 | 2.8 (0.5; 7) | 9.2 (32.0) | lost at picture 62 | | |

- **Against the review's expected sentence.** The reviewer's one path: 2.9 before, 2.3 to 3.4 after, by sample of points. That table was
  reproduced to the digit. In all five walks here joining lowered the whole-path error below both the tracked path and the control, so the
  page says so for these five and leaves longer real walks open. The runs here use all points, not a sample.
- **Three steps are not enough** in walks 1 and 3: the picture error has its final value and the path is worse than before joining.
- **Look-alikes:** in walk 5 the most similar pair (49, 18) lies 2.11 m apart; none of its matches agreed. No accepted pair in any run was more than
  0.48 m apart. With the window, refused pairs had at most 58 agreeing matches and accepted ones at least 104.
- **An earlier set of the same walks (23 December, 20:34 to 20:46), same seeds, window and limits.** The final adjustment then stopped after at
  most 60 steps. The controls without a window had not settled: walk 2 at 36.2 mm (end 108.7), walk 3 at 728.6 (3622.1), walk 4 at 734.7 (4199.5). The
  limit was raised to 300 after these numbers had been seen, for every final adjustment. Now: 17.1 (67.6), 101 steps; 27.4 (91.9), 234 steps; 625.8 (4501.4), still not
  settled. The change helped the control. Every other printed error of walks 2 to 4 is the same in both sets (joined without a window 3.4, 577.3, 719.9;
  with a window tracked 4.4, 3.8, 3.2; joined 2.2, 2.2, 2.4; not joined 4.7, 4.1, 4.3).
- **Walk 1, first run (20:15):** without a window the program stopped with an error at a picture that could not be placed. Since then a walk with fewer
  than 10 agreeing matches is reported as lost. Walk 5 was first run with a window only, by the final program; its run without a window came later and was lost at picture 62.
- **Limits:** one room style, 80 pictures, one loop. "Stuck" is a local stop of the damped steps, not a proof that no better answer exists.


### Many orders: plan, written on 24 December 2026 before the run

- **Question:** what does the ratio test change for the draft and for the refined movement of the photograph pair?
- **Runs:** orders 0 to 119 for each of two cases (all matches; ratio below 0.8), page functions, same seeding as before (order k shuffles with
  seed k, OpenCV's random numbers start at k + 1). Three queue entries of 40 orders. Every answer is saved. No order is dropped.
- **Failure:** the direction of the step is more than 10 degrees off. Counted for draft and refined separately. A draft with no answer would count as a failure.
- **Printed:** median, worst and number of failures.
- **Seen before the plan:** orders 0 to 11 (page), orders 0 to 22 without the test (reviewer: 2.56 / 14.70), and 30 other orders in the reviewer's own program
  (one order near 115 degrees without the test). So the threshold is not blind to those; orders 23 to 119 are also given alone in this record.
- **Same rule for `failures.py`:** its picture rows go from 12 to 120 orders with the same count of failures, since 12 is too few there as well.

### Many orders: result (24 December 2026)

Direction of the step, degrees off: median / worst / failures (over 10 degrees). `many_orders.py`; every answer in `public/learn-code/visual-slam/orders-*.json`.

| Case | Orders | Draft | Refined |
| --- | --- | --- | --- |
| all matches | 0 to 119 | 2.17 / 20.15 / 2 | 0.75 / 18.39 / 1 |
| ratio below 0.8 | 0 to 119 | 1.84 / 11.67 / 1 | 0.22 / 0.22 / 0 |
| all matches | 0 to 11 (page before) | 1.13 / 7.92 / 0 | 0.76 / 2.63 / 0 |
| ratio below 0.8 | 0 to 11 (page before) | 2.06 / 9.69 / 0 | 0.22 / 0.22 / 0 |
| all matches | 23 to 119 (not seen before the plan) | 2.16 / 20.15 / 1 | 0.75 / 18.39 / 1 |
| ratio below 0.8 | 23 to 119 (not seen before the plan) | 1.79 / 11.67 / 1 | 0.22 / 0.22 / 0 |

- Orders 0 to 11 and 0 to 22 agree with the page's former numbers and the reviewer's (2.56 / 14.70).
- Without the test 37 of 120 refined answers are more than 1 degree off. The reviewer's order near 115 degrees (own program, other orders) did not occur here; the worst was 18.4.
- `failures.py`, 120 orders: untouched pair 2 failures, 50% blank 10, 75% blank 1, 92% blank 32, blur 11 pixels 45, 17 degrees 51. The 12-order version had shown none for the untouched pair and
  a worst of 55.5 for 50% blank. Every direction error: `orders-check/failures-orders.json`. Agreeing matches in the failing orders: `orders-check/why.stdout.txt` (376 and 382 of 401; 278 to 300 of 319).

## 1. Scope and overlap

**The lesson answers one question:** a single moving camera has no known position and no map. How can it find both, how far can the answer be trusted, and what repairs it?

| Lesson | What it owns | What we do |
| --- | --- | --- |
| Camera Geometry, Calibration & Stereo Vision (accepted) | K, frames, X_c = R X_w + t, camera centre, lens, reprojection error, homography of a board, epipolar line, E and F, eight-point estimate and its flat-scene failure, depth from rectified pairs, depth error | one reminder sentence and a section link each. Its section 8 promises two things of us: a set of matches that agree, and motion out of E. Both are taught in full |
| Digital Images, Sampling, Color & Geometric Transforms (in review) | index and edge coordinates, homogeneous 2D transforms, blur before shrinking | (u, v) throughout, one reminder |
| Optical Flow & Video Understanding (planned) | why a corner can be followed and an edge cannot (window matrix, eigenvalues), Lucas-Kanade, forward-backward check | we state the corner idea in two sentences and one drawing (shift the window, does it change?), name the other lesson, and spend the time on descriptors and matching between pictures far apart |
| Depth Estimation & Monocular 3D Understanding (planned) | depth from one picture; camera motion is given there | its design hands motion recovery to us |
| Graph-Based SLAM, Data Association & Loop Closure (planned, Robotics) | pose and measurement factors, gauge freedom, pose-graph optimisation, robust acceptance or rejection of loops | **we stop here:** we measure drift, recognise one revisited place, check it with geometry, and repair the path by adding the shared points to the same reprojection sum already taught. We say that large systems first spread the correction over poses alone, and link. No factor graph, no information matrix, no robust loop switching |
| Bayesian Robot Localization, Sensor Fusion & Observability; PID Control, Kalman Filters & State Estimation (planned) | filters, sensor fusion | named once, where inertial sensors appear |
| 3D Vision (NeRF & 3D Gaussian Splatting) (planned) | dense scene from posed pictures | ending link: it needs the poses found here |
| Matrix Decompositions; Matrix Calculus & Jacobians; Second-Order Methods | SVD, least squares, Jacobian, damped local model | one-sentence reminder and link. No published lesson teaches Gauss-Newton for sums of squares under that name, so section 9 has a short local bridge |

**In E alone:** Camera Geometry defines E. We begin from an E estimated from noisy matches.

## 2. Prerequisites (exact catalogue titles)

Required: **Camera Geometry, Calibration & Stereo Vision**. Helpful: **Digital Images, Sampling, Color & Geometric Transforms**; **Matrix Decompositions (SVD, QR, Cholesky, LU)**; **Matrix Calculus & Jacobians**; **Probability Distributions & Bayes' Theorem** (independent events, for the number of trials). All five have manifest entries.

## 3. Concept ladder, in reading order

Every step uses one place: a 9 by 7 m room, one camera (640 by 480, f = 800, c = (319.5, 239.5), the camera of Camera Geometry) walking one lap and a little more.

| # | Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 | **Lost in a room with a camera** | frames | the loop, traced once with real numbers: 289 matched points give a motion, the motion gives points, the points place frame 3, new points are added, and small errors remain. To place the camera you need the map; to make the map you need the camera. Visual odometry (path only, recent frames) against SLAM (keeps a map and recognises old places) | What in a picture can be found again? |
| 2 | **Find the same spot twice** | 1; pixels | corner in two sentences; a descriptor is a list of numbers about the patch around it, turned and scaled to a standard pose; SIFT (128 numbers) and ORB (256 bits); distance between lists | The nearest list always exists. Is it right? |
| 3 | **Doubt the nearest match** | 2 | ratio test on two hand cases (0.30 against 0.62; 0.30 against 0.33), then the real pair: precision against share of right matches kept | One match in seven is still wrong. Now what? |
| 4 | **Let a few matches make a guess** | 3; probability of independent events | why least squares fails with one bad point (line, five points); RANSAC: draw, fit, count, keep the best; inlier, outlier, threshold; trials worked out: w = 0.5, s = 5 gives 1/32, so 146 draws for 99%; why fewer points per draw matter (8 points: 1,177); what the formula leaves out (noise in the clean draw) | We have a set that agrees, and an E. Where did the camera go? |
| 5 | **From E to a movement** | 4; CG section 8; SVD | make E legal (two equal singular values, third zero); two turns times two signs; only one choice puts points in front of both cameras; the length of t is never in the pictures; refine on all inliers | We have both cameras. Where are the points? |
| 6 | **Where two rays nearly meet** | 5 | two general rays by hand in a flat world, then two rows per view and SVD; rays that miss; the angle between rays decides the depth error; a floor on that angle | When can two pictures not start a map at all? |
| 7 | **Flat walls and turning on the spot** | 5, 6; CG section 6 | H = R + t nᵀ/δ for a plane and H = K R K⁻¹ for a pure turn; one matrix explains all matches in both cases; a flat view allows a wrong motion that fits as well; choose a different pair | A map exists. How is frame 3 placed? |
| 8 | **Place the next picture on the map** | 5, 6 | pose from known 3D points (PnP): unknowns, points needed, RANSAC again, then minimise e; the scale is inherited from the map; keyframes: when to add one, and why neither every frame nor very few | Errors pass from pose to point to pose. Can they be shared out? |
| 9 | **Move everything until the picture fits** | 8; Jacobian | bundle adjustment: one sum over all cameras and points; which residual touches which unknown (picture of the table); one step of Gauss-Newton with damping λ; what must be held fixed; a recent window; small error is not truth | How wrong is the whole path? |
| 10 | **Measure a path** | 9 | relative pose error over a chosen gap; absolute trajectory error after alignment; what alignment forgives; why end-point error misleads; turn errors grow faster than step errors | The camera is back at the start, and its map disagrees. Can it notice? |
| 11 | **Recognise an old place** | 8-10 | visual words as a cheap search; geometry as the check; joining the shared points and adjusting again; the control without joining; stop and hand over to the graph lesson | What breaks this, and what do others do? |
| 12 | **When it gets lost** | all | blur, blank wall, moving objects, turning, repeated texture: for each the first number that shows it, and the action | |
| 13 | **Other ways to build it** | all | direct methods; depth and inertial sensors for metres; learned matching and learned geometry, all dated | |

Core: 1-11. Deeper, marked: the rows of the linear triangulation, the five-point solver by name, the bundle step in matrix form. Sections 12-13 are core but short.

**Why this order:** measures come before loop closure, because without them the repair cannot be judged. Flat scenes come after triangulation, because the failure is a failure to start a map. Keyframes come with PnP, because that is where the choice first costs something.

## 4. Worked numbers fixed for the page

- **Trials.** N = ln(1 - p)/ln(1 - w^s), p = 0.99. w = 0.7: s = 4, 5, 8 give 17, 26, 78. w = 0.5: 72, 146, 1,177. Counted on 4,000 simulated runs with 200 matches: 0.991 for (0.7, 5) and 0.990 for (0.5, 5).
- **Two rays, flat world.** Point (X, Z) = (0.4, 2). Camera 1 at the origin sees x_n = 0.2, u = 479.5. Camera 2 at (1, 0), R = [[0.96, 0.28], [-0.28, 0.96]], sees (-0.016, 2.088), u = 313.37. In room directions the second ray is (-0.2874, 0.9579). Solving λ_1(0.2, 1) = (1, 0) + λ_2(-0.2874, 0.9579) gives Z = 2. Angle 28.0 degrees; half a pixel moves Z by 2.7 mm. With the second camera 0.1 m away the angle is 2.78 degrees and the same half pixel moves Z by 24 to 25 mm.
- **Alignment.** True path (0,0), (1,0), (2,0), (2,1), (2,2); estimate (0,0), (0.5,0), (1,0), (1,0.5), (0.9,1). RMSE 0.971 raw, 0.576 after a rigid fit, 0.060 with scale 2.03.
- **Small bundle.** Flat world, 5 points, 4 cameras, 20 pixel values, 15 unknowns (camera 1 and the first baseline fixed), 1 px noise. Three starts fall from 29.4, 21.0 and 35.9 px to the same 0.78 px. The last camera is still 0.10 m off. Good fit, wrong place: the page says so. (With 3 points and 3 cameras there are 9 values and 9 unknowns, and the error reaches zero while a point is 0.36 m off; used as the warning.)

## 5. Drawings (all computed unless marked)

1. The room from above: true path, headings, cupboards, one picture. 2. The loop as five panels with the numbers of frame 1 to 3 (not a box diagram). 3. A patch, its shifted copies and the change (plain, edge, corner). 4. A patch turned to its main direction, then its descriptor as small arrows. 5. Two ratio cases as bars. 6. The real pair with right and wrong matches, before and after the ratio test. 7. One bad point pulling a fitted line; then a two-point draw. 8. Four choices of motion from above, points in front or behind. 9. Same pictures from a scene twice as large. 10. Two rays that miss, drawn in 3D, with the short joining segment. 11. Wide and narrow angle: the overlap of two pixel-wide beams (long and thin when narrow). 12. A wall and a turn: matches explained by one H, against the room corner. 13. Known points, a new picture, the residual arrows. 14. Which residual touches which unknown (20 by 15 table from the real Jacobian). 15. Path before and after alignment, with error lines. 16. Room lap: tracked path missing its start, then the repaired one. 17. Failure strip: blurred, blank and turned frames with their match counts.

Colours: camera 1 cyan, camera 2 amber, world violet, scene point white with a ring; matches are told apart by line style as well as colour; no green.

## 6. Labs

| Lab (section) | Question | Model | Controls | Null case |
| --- | --- | --- | --- | --- |
| **Draws** (4) | How many guesses are enough? | exact count of clean draws; a strip of drawn trials from a seeded generator | share of right matches; points per draw; number of draws | all matches right: one draw always works |
| **Four movements** (5) | Which movement could have made this picture? | true E of the page's pair, four decompositions, triangulation of each point | choice 1-4; scene size (moves every length together) | scene size changes no pixel and no count |
| **Two rays** (6) | When does half a pixel matter? | exact flat-world intersection | baseline; distance of the point; pixel error | pixel error 0: the right point at every baseline above 0 |
| **Fit the pictures** (9) | What does one step change? | the 5-point, 4-camera bundle above, damped Gauss-Newton computed in the browser | step forward/back; what may move (cameras, points, both) | noise off and true start: nothing moves |
| **Walk and measure** (10, 11) | Which error does each score see? | 40 steps of 0.5 m round a square; one turn slip or a scale error; exact alignment | kind and place of the slip; alignment (first pose, rigid, with scale) ; revisit used or not | no slip: every score is 0 |

Every lab opens with its result visible. No prediction entry and no answer locks. The last lab spreads the closing error evenly along the path when the revisit is used and says that this is a simple stand-in for the adjustment in the programme.

## 7. Experiments run now

Scripts and saved arrays: session scratch folder `slam/`; the scripts are copied to `scratch-stage1/` beside this file so stage 2 can repeat them. Single runs are named as such.

**E1. Real pair** (Middlebury Motorcycle, bundled with scikit-image; the right picture was turned in software by a known (2, -5, 4) degrees, so the true motion is exact; a match counts as right within 3 px of the measured disparity). SIFT, 2,000 nearest matches, 1,748 with a measured answer, 34.2% right.

| Ratio below | Kept | Right among kept | Right matches kept |
| --- | --- | --- | --- |
| 0.9 | 797 | 68.1% | 91.0% |
| 0.8 | 588 | 86.4% | 85.1% |
| 0.7 | 497 | 92.8% | 77.2% |
| 0.6 | 408 | 95.1% | 65.0% |

RANSAC and E after ratio 0.8: 571 inliers, 3.1% of the checkable ones still wrong (a wrong match along the epipolar line looks right). Movement error 0.26 degrees in turn and 1.4 degrees in direction; after refining on the inliers 0.04 and 0.4. Median depth error, with the true baseline supplied, 5.6% then 1.0%. Without the ratio test: 1.49 and 8.3 degrees, refined 0.33 and 4.1. On the unturned pair ORB kept fewer right matches than SIFT at ratio 0.8 (65.5% against 90.2%). One pair; no general ranking follows.

**E2. The best draw is only a draft.** Rendered room, frames 0 and 2 (12.2 degrees, 0.20 m), 12 shuffles of the matches. Direction error of the RANSAC result: median 0.61 degrees, worst 3.1. After refining: 0.04, worst under 0.05. Section 5 therefore teaches refinement as a required step.

**E3. Four choices.** 100 points: 0, 0, 100, 0 in front of both cameras.

**E4. Baseline.** Point at 4 m, 0.5 px noise in both pictures, 4,000 draws; median depth error 0.465, 0.195, 0.095, 0.049, 0.023, 0.011 m for baselines 0.02, 0.05, 0.1, 0.2, 0.4, 0.8 m (0.29 to 11.3 degrees). Movement from E, 200 matches, 30% wrong, 40 draws, unrefined: median direction error 0.97, 4.05 and 112 degrees at 0.4, 0.1 and 0.02 m.

**E5. Flat and turned.** Frames 0 and 4 share only one wall. All 85 right matches fit one H. Their movement from E is 40 degrees off in direction (median of 12 shuffles, worst 138), and refining does not help. The wrong movement has **87 inliers, the true one 85**: counting inliers cannot find the mistake. Frames 0 and 2: H explains 151 of 268 right matches. A pure 5 degree turn: H explains 578 of 591 and matches K R K⁻¹ within 0.05 px at the corners, while E returns a turn 180 degrees wrong. On a made flat scene, taking H apart gave a direction 1.9 degrees off (median of 40).

**E6. Known points.** 60 points, 0.5 px noise, 40 draws: camera placed within 1.2 mm. With 30% wrong matches a plain solve is metres away; with RANSAC 1.5 mm. With 2% depth noise in the map 5.8 mm: the map's error becomes the pose's error.

**E7. One lap of the rendered room.** 80 frames, 9.34 m, 8 frames past the start; SIFT, 900 features; own tracking code. One room, one path, one noise draw. Errors after alignment with scale.

| | Absolute error (RMSE) | Relative, 1 frame | Relative, 10 frames | Miss at the end after aligning the first ten frames |
| --- | --- | --- | --- | --- |
| No adjustment | 0.410 m | 0.017 m, 0.36 degrees | 0.160 m, 3.4 degrees | 1.04 m |
| Adjusting the last 6 frames | 0.003 m | 0.001 m, 0.02 degrees | 0.004 m, 0.08 degrees | 0.007 m |
| No adjustment, then the loop | 0.009 m | 0.002 m, 0.03 degrees | 0.010 m, 0.18 degrees | 0.000 m |
| **Control:** same final adjustment, points not joined | 0.417 m | 0.017 m, 0.32 degrees | 0.159 m, 3.1 degrees | 1.14 m |
| Adjusting the last 6, then the loop | 0.007 m | 0.001 m, 0.03 degrees | 0.007 m, 0.15 degrees | 0.000 m |

The control shows that the repair comes from the shared points, not from more optimisation. **The last row is against the easy story:** on a short clean lap with a good window the loop made the error slightly larger (that adjustment used a sample of the points and three steps). The page will report it and not claim that a loop always helps.

**E8. Finding the old place.** 300 visual words. The best twelve pairs at least 30 frames apart are all true revisits (similarity 0.89 to 0.95), but frames 30 apart already average 0.45. Of the best 40 pairs, 29 pass the geometric check with at least 137 inliers; 11 fail with at most 7, and those look 42 to 164 degrees apart.

**E9. How error grows.** Straight path, 0.5 m steps, 4,000 paths. A random turn error of 0.2 degrees per step: RMS miss 0.36, 1.01, 2.84, 8.00 m after 50, 100, 200, 400 steps (about 2.8 times per doubling). A random 5 mm step error: 0.05, 0.07, 0.10, 0.14 m (about 1.4 times).

**E10. What the scores see.** Square of 40 half-metre steps. A 5 degree slip at step 3, 20 or 37 gives the same one-step relative error (0.0069 m) but rigid absolute errors of 0.024, 0.190, 0.024 m. A path 10% too short: 0.291 m rigid, 0.000 with scale.

**E11. Failures on the rendered frames** (frames 0 and 2; 12 shuffles; refined direction error, median and worst). Blur of 5, 11, 21 px: 247, 106, 35 matches; 0.12, 0.33, 3.6 degrees; the worst at 21 px is 151. Upper half blank: 191 matches, 1.2 degrees, worst 15. A 41 px blur left 18 matches and a blank share of 92% left 4: no usable movement. Moving body, made points, 40 draws, unrefined: with 20, 40, 60% of the matches on it the direction error is 2.0, 8.6, 160 degrees. Above half, the consensus follows the moving body.

## 8. Runs worth doing in stage 2 (not waited for)

Each is one queue slot of about 2 to 4 minutes, each seed its own call.

1. E7 on **five rooms** (scene and noise seeds), with and without the window. Needed before any sentence says what "usually" happens. Paired differences per room; the interval resamples rooms.
2. The loop repair for those rooms with **all** joined points and steps to convergence. Decides whether the unfavourable last row of E7 is the sample or the method.
3. Keyframe spacing 1, 2, 3, 4 frames on two rooms, for section 8.
4. Three laps without a window, for growth with distance on rendered pictures.
5. Real pair with 12 shuffles, refined, SIFT and ORB on the turned picture (about 1 minute).
6. Flat scenes: check that the wrong movement also passes the points-in-front test, and that both movements come out of H.

If the queue does not allow 1 to 3, the page keeps the single run and says "one room, one path".

## 9. What the generated path cannot show

Real blur during exposure, changing brightness, rolling shutter, lens and calibration error (the programme knows K exactly), glass and shiny things, people walking, and night. Its walls are flat posters with plenty of texture, which suits SIFT. Its noise is independent in every pixel. So its millimetres say nothing about a real camera; they allow exact truth and fair comparisons between two versions of the same programme. The real pair tests matching and two-view motion on photographs, but its motion between pictures is sideways only plus our software turn. The lesson has **no real video with measured truth**, and says so; TUM RGB-D and KITTI are named as the place to look.

## 10. Programmes (`public/learn-code/visual-slam/`)

| File | Shows | Data | Expected time |
| --- | --- | --- | --- |
| `match_pair.py` | descriptors, ratio test, wrong matches | Motorcycle | 10 s |
| `ransac_trials.py` | formula against counting; line with bad points | made | 5 s |
| `essential_to_pose.py` | legal E, four choices, scale, refinement; against `cv2.recoverPose` | made | seconds |
| `many_orders.py` | movement between the photographs for 120 orders of the matches, with and without the ratio test | Motorcycle | 3 parts, together under 8 minutes |
| `two_rays.py` | hand case, SVD version against `cv2.triangulatePoints`, baseline table | made | 5 s |
| `flat_or_turning.py` | H against E | made and room frames | 30 s |
| `place_camera.py` | PnP, bad matches, map noise | made | 10 s |
| `small_bundle.py` | the 20 by 15 bundle, step by step | made | 5 s |
| `room.py`, `room_lap.py` | rendering; the whole loop | CC0 pictures | 1 min; 2 min |
| `close_loop.py` | words, check, joining, control | output of the lap | 1 min |
| `path_errors.py` | alignment, ATE, RPE, growth | made | 5 s |

Longest single run under 3 minutes and under 1 GB. The learner needs NumPy, SciPy, OpenCV and scikit-image.

## 11. Practice (ideas; numbers will differ from page and labs)

1. Core: from an inlier share and a point count, find the draws needed; then explain why twice as many draws did not cure a bad result. 2. Core: four given (R, t) and one point: find the possible one by computing both depths. 3. Core: a friend reports a path in metres from one phone camera. What must they have added? 4. Core: choose which of three pictures starts the map, from match counts, H inliers and median ray angle. 5. Core: read three pairs of scores (ATE, RPE) and match them to three path drawings. 6. Deeper: a bundle ends at 0.4 px, yet the room is bent. Give two causes and a test for each. 7. Deeper: a train window, most matches on the next train. Predict the reported motion and design a check. 8. Deeper, code: replace the ratio test with a mutual check on a supplied match table and compare both errors. 9. Deeper: two identical corridors: what will the words say, what will the geometry say, what extra evidence would you ask for?

Each states the skill checked; answers appear only in the practice's own solution.

## 12. Terms and symbols to add to nlpcv-terms.md

- feature: a corner with its descriptor (not a learned channel); descriptor d_i; ratio of the two smallest distances.
- w: share of right matches; s: matches per draw (plain letter; image scale does not occur here); p: wanted chance of one clean draw; N: number of draws.
- inlier, outlier; threshold τ in pixels.
- H = homography (as in Camera Geometry). n and δ: plane normal and distance (δ rather than d, which is disparity).
- λ_1, λ_2: distance along a ray in section 6. The damping in section 9 is μ, so that λ has one meaning.
- γ: map scale, the one number two pictures cannot give.
- e_ij: reprojection residual of point j in camera i; T_cw for a pose, as in Camera Geometry.
- keyframe; bundle adjustment; drift; loop closure; ATE, RPE with the gap Δ in frames.
- "refine", never "polish", for the last fit on all inliers.

**Proposed change to the hand-off list:** add that visual words are taught here only as a search aid, and that corner scores belong to Optical Flow.

## 13. Misconceptions to meet head on

Many inliers mean the motion is right (E5). RANSAC returns the final answer (E2). More draws cure noise. One camera can measure metres. The four choices are a numerical accident. Points close together in the picture are close in space. Small reprojection error means a true map (small bundle). ATE and RPE say the same (E10). A loop closure always improves the path (E7). SLAM differs from odometry by quality rather than by memory of old places.

## 14. Claim ledger

All read 23 December 2026. "Text" means I read the named part; "abstract" means only that, and the page will claim no more.

| Claim | Source | Read |
| --- | --- | --- |
| Odometry estimates motion step by step; SLAM adds global consistency by recognising places; monocular scale unknown, relative scale from shared points; reported relative position error 0.1-2%; keyframes chosen when depth uncertainty is small enough | Scaramuzza and Fraundorfer, Visual Odometry Part I, IEEE Robotics & Automation Magazine 2011 | text |
| Ratio threshold is a heuristic; RANSAC steps and N; practitioners often multiply N by ten; five-point solver needs a calibrated camera; visual words | same authors, Part II, 2012 | text |
| Ratio 0.8 removed 90% of false and under 5% of right matches **in Lowe's own test**; 128 numbers | Lowe, IJCV 2004, section 7.1 | text |
| E = U diag(1,1,0) Vᵀ, four solutions, points in front, linear and nonlinear triangulation, similarity ambiguity | Stanford CS231A course notes 4 | text; convention checked against our X_2 = R X_1 + t by E3 |
| Return conventions of `findEssentialMat`, `recoverPose`, `triangulatePoints`, `solvePnPRansac` | OpenCV 5 header `g3d.hpp`; local runs with 5.0.0 | text and run |
| Choice between H and F at the start, refusal when parallax is low; keyframe rules; loop correction with scale | Mur-Artal et al., ORB-SLAM, arXiv 1502.00956 | text |
| Short-, mid- and long-term matching; inertial scale error 5% after 2 s and 1% after 15 s, average 3.5 cm on EuRoC with stereo and inertial, **as its authors report** | Campos et al., ORB-SLAM3, arXiv 2007.11898 | text |
| Definitions of ATE and RPE; comparing only start and end over-weights early turn errors | Sturm et al., IROS 2012, evaluation section; TUM RGB-D tools page | text |
| Errors over 100-800 m pieces, in percent and degrees per metre | KITTI odometry page | page |
| Alignment with scale for one camera, rigid for stereo, yaw and position with inertial | rpg_trajectory_evaluation README; Zhang and Scaramuzza, IROS 2018 | README; abstract |
| Bundle adjustment: gauge freedom, robust costs | Triggs et al., 2000 | overview and section list only |
| Direct method without keypoints (DSO, arXiv 1607.02565, 2016); camera with low-cost inertial sensor for metric motion (VINS-Mono, 1708.03852, 2017); learned with dense adjustment layer (DROID-SLAM, 2108.10869, 2021); learned matcher (LightGlue, 2306.13643, 2023); no fixed camera model (MASt3R-SLAM, 2412.12392, CVPR 2025); 15 degrees of freedom left free without calibration (VGGT-SLAM, 2505.12549, 2025); its second version (2601.19887, January 2026) | the papers | abstract |
| Survey of the field as of 2016 | Cadena et al., 1606.05830 | abstract |

**Not reached:** docs.opencv.org (403), the RPG group's site, Nistér's five-point paper. The five-point solver is therefore cited through OpenCV and Part II. Fischler and Bolles 1981 is named as the origin only if I can read it in stage 2.

**Dated paragraph (section 13):** "as of December 2026", contrasts by what each design needs and gives up, with no speed or accuracy ranking across papers.

**Further learning candidates:** Visual Odometry Parts I and II; CS231A notes 4; Hartley and Zisserman, chapters 10, 12, 13, 18 (contents list read only). The "5 minutes" videos from Bonn on RANSAC and bundle adjustment must be watched before they are listed.

## 15. Data and rights

- **Room textures:** `brick`, `gravel`, `grass`, `coffee`, bundled with scikit-image 0.25.2; its docstrings give CC0 for all four. No person in any of them.
- **Motorcycle pair:** Middlebury 2014, permission to use and publish, cited as Scharstein et al., GCPR 2014, with the same provenance text as Camera Geometry. No person visible.
- Room, path, noise: generated, seeds stated. No downloads, no model weights.

## 16. Opening bridge and ending

**Opening:** Camera Geometry had two pictures and was given R and t between them. "Take that away. You hold one camera, you walk, and nobody tells it where it is."

**Ending links:** Graph-Based SLAM, Data Association & Loop Closure (planned): many loops, some false. 3D Vision (NeRF & 3D Gaussian Splatting) (planned): a scene from pictures whose poses are now known. Depth Estimation & Monocular 3D Understanding (planned): where one picture's scale can come from. Optical Flow & Video Understanding (planned): following points instead of matching them. **Links others should gain:** Camera Geometry sections 8 and "Readiness" (drop "(planned)" once this is published).

## 17. Drafted blueprint (mine; none existed)

- **Outcome:** given matched pictures from a calibrated camera, recover the motion and points up to scale, place further pictures, judge the path with the right measure, and diagnose a failure from its first symptom.
- **Core:** sections 1-11. **Applied:** 12, programmes. **Deeper:** linear rows, bundle matrices. **Frontier, dated:** 13.
- **Assessment:** practice 1-5 for the core; 6-9 for transfer.
- **Stops at:** factor graphs, filters, dense mapping, training of learned systems.

## 18. Canonical coverage

Checked against the contents of Visual Odometry I and II, CS231A notes 4 and the ORB-SLAM system.

| Expected topic | Where |
| --- | --- |
| Detection, description, matching, ratio, mutual check | 2, 3, practice 8 |
| Tracking by flow instead of matching | named in 2, linked |
| RANSAC and trials | 4 |
| 2D-2D, 3D-2D motion | 5, 8 |
| 3D-3D motion (depth cameras) | one sentence in 13 |
| Triangulation, parallax | 6 |
| Homography start, model choice | 7 |
| Keyframes; local window | 8, 9 |
| Bundle adjustment, what is fixed | 9 |
| Drift, scale drift | 10, 11 (scale of the windowed run fell by 1.6% from the first to the last five steps) |
| ATE, RPE, alignment | 10 |
| Place recognition, verification, relocalisation | 11; relocalisation in one sentence of 12 |
| Pose graph, robust loops | graph lesson, linked |
| Direct, inertial, depth, learned | 13 |
| Rolling shutter, calibration error | named in 12 |

## 19. Questions for the design reviewer

1. Is joining points and adjusting again the right stopping line before the graph lesson? I think so: it uses only what section 9 taught, and the control makes the cause visible.
2. Should sections 12 and 13 be one section? I kept them apart: one is diagnosis, the other is dated context.
3. Is one rendered lap enough evidence if the queue stays long? I would rather run 1 and 2 of section 8 first.
