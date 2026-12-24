# Depth Estimation & Monocular 3D Understanding: design review

## Notes for the design reviewer (23 December 2026)

**Status (coordinator): this is the design review; verdict CHANGES REQUIRED.** The items marked REQUIRED below are required, as amended by the "Second design review" at the end, which decides wherever the two differ. The second reviewer wrote these before the topic passed to the other reviewer, who decides every point. "REQUIRED" below means "proposed as required". The author's files were not edited. The order is sound, the hand results are right, and the author states limits honestly. The changes are mostly about what the generated roads can prove, what alignment gives away, and length.

**Opened by the reviewer:** section lists of *Foundations of Computer Vision* ch. 42 and 43; Eigen 2014, section 3.2, equations 1-4 (ar5iv rendering of 1406.2283); table 1 of Uhrig 2017; the relevant passages of van Dijk and de Croon, Monodepth2, BTS and Depth Pro; arXiv abstract pages and dates of all six models in the current-models table; the Middlebury data page and the Depth Anything 3 repository (both through a page-reading tool); the published Camera Geometry lesson.
**Run:** the author's `hand.py`, `pair.py`, `moving.py`, `boxrow.py`; my own `dchk.py` and `road.py` in the scratchpad's `nlpcv-rev/depth` folder, which compute the results below without the author's formulas.

### The author's questions

1. **Split with SLAM: right, with an addition.** Keep camera motion given here. Estimating motion as a task belongs to Visual SLAM. But a reader must not leave thinking that video training is handed the motion. See change 1.
2. **3D boxes: yes, here.** Object Detection comes earlier in reading order but is unpublished, so it is "(planned)", without an anchor. Box coordinates may be linked to Digital Images. No published lesson teaches IoU as a subject, so teach it here. See change 6.
3. **Length: too much.** Core path and cuts are in change 7.
4. **Symbols: most approved, four changed.** See change 8. The approved ones are in nlpcv-terms.md, marked as proposed until the reviewer confirms them.

### Results recomputed

| Claim | My result | Decision |
| --- | --- | --- |
| Perfect relative output, fitted to Z instead of 1/Z: AbsRel .167 | .1667; fitted in 1/Z: 0 to rounding | correct |
| Ramp on Motorcycle after alignment: .141 | .1409 | correct, but it **is** fitted with the true depths; change 3 |
| One constant, the median: .212 | .2118 | correct; the median is also taken from the truth |
| Car at half the camera's speed reads 40 m, not 20 | 40.0, from projecting one point twice and searching; oncoming 10.0 | correct for an object ahead, camera and object moving along the same line |
| Eigen's printed pairwise form is twice the form it is said to equal | equation 2 prints 1/n^2 over all i, j; equation 3 is the variance. On the four pixels: .06643 and .03321. Equation 1 agrees with 3 | correct |

**Wording for Eigen:** "In the arXiv version, equation 2 has 1/n^2; summing over all ordered pairs needs 1/(2n^2) to equal equation 3." It is a constant factor in one of three forms. The training loss (their equation 4) is built on equation 3 and is not affected. I did not see the conference PDF, so do not say "the published paper". Put this in a note, not in the main text.

### REQUIRED

1. **Say how video training really works** (section 10). In the core, three points: (a) with ordinary video a second network guesses the motion, and both learn from the same picture error; (b) multiplying every depth and the camera's shift by the same number leaves every projected pixel unchanged, so metres cannot be learned; show this in one line with Z and t; (c) a stereo pair, or a measured motion, supplies the missing length. State that our programme is *given* the motion, so it is easier than the published method, and that this is the only reason its answers are in metres. Link Visual SLAM (planned) for finding the motion.

2. **The road pictures give depth away by row. Say so and score accordingly.** With one camera, a rule that sees only the row number and the training labels reads the empty road **exactly**: AbsRel .000 on road pixels, which are 70% of the labelled pixels in the f = 90 test. Over all pixels it scores .327, with delta_1 .79.
   - It is the lesson's own point about the ground-contact cue **for road pixels**. It is a giveaway **for any overall score**: a network can look good without reading an object.
   - On box pixels the same rule fails: AbsRel 1.009. The author's stronger rule, which is told which pixels are boxes and uses the median box depth of that row, gets .331; one constant for all boxes gets .358.
   - So print road and box pixels separately in every table, always beside the row rule and the box-row rule. A network "uses the picture" only if it beats .331 on boxes. Name the row rule on the page as the thing to beat.

3. **State what alignment gives away.** The ramp's two numbers are fitted to all 343,000 true depths. Say it in the same sentence as .141. Use this comparison:

   | Ramp on Motorcycle | AbsRel |
   | --- | --- |
   | scale and shift fitted to every measured pixel | .141 |
   | fitted to 10 random measured pixels (median of 200 draws) | .151 |
   | a fixed ramp, 1/Z proportional to 0.2 + row, scaled by the true median only | .320 |

   Lesson in words: aligned scores answer "is the shape right, once someone supplies two true numbers?" Give every baseline the same alignment as the model it stands beside. One constant fitted in 1/Z gives .229; the median gives .212. Do not mix the two without saying which.

4. **Fix the "twice the focal length" pair** (sections 1 and 9). Doubling f and every forward distance gives the same picture only if the world is also **stretched** along the viewing direction: a square room becomes a long one. The author's own check doubles box lengths too. Say this, because it explains why a network can sometimes guess f from one picture, as Depth Pro does, and why section 9 calls the focal length ambiguous, not invisible.
   The roads leak it as well: ground texture has a fixed period in metres, boxes have typical lengths, and `road.py` fades the texture by exp(-distance/40 m). In my test the doubled pair still differs by 0.039 on a 0-1 scale. Remove the distance fade, or state it. If the mixed-camera network does well with metric labels, this is a likely reason, and the page may not then say that mixing cameras is harmless.

5. **Runs: keep R1 and R2, try R3 once, drop R4 and R5.** Fix steps from a pilot on validation pictures, not on t60 to t180.

   | Run | Seeds | It may say | It may not say |
   | --- | --- | --- | --- |
   | R1 focal: mixed-metric, mixed-canonical, one camera | 3 each (9 runs) | "In these generated roads, this small network, trained at f = 90, read distances about 90/f times the truth" (if seen), and whether canonical labels repaired it, with all three values | anything about real photographs, or that canonical depth is needed in general. The row rule is repaired by the same multiplication, so the repair proves nothing about reading objects |
   | R2 pitch: the f = 90 network and one trained with pitch within 3 degrees | 3 each (3 new runs) | whether this network's error follows the contact row when the camera turns. Compare the error with the shift that the ground formula predicts | that networks in general use this cue; cite van Dijk and de Croon for the one KITTI network they studied |
   | R3 no labels: sideways pairs, parked forward pairs, and the same network with labels | 1 pilot, then 2 | "with the true motion given, the next view replaced labels to this degree". Cars at camera speed only if the pilot works | that it reproduces training from video |
   | R4 sparse labels, R5 lambda | none | the text and the four-pixel table already teach both | |

   Three seeds are three values: print all three. If the R3 pilot fails, D5 and D6 carry section 10, as planned. The lesson stands without R3; it needs R1, or section 9 must rest on the hand calculation alone and say so.

6. **Teach in place what section 12 needs.** (a) A 2D box as [x1, y1, x2, y2] in edge coordinates, linked to Digital Images. (b) IoU: first two overlapping lengths on a line, then the shared volume of two boxes. (c) One sentence: "A detector supplies the 2D box; Object Detection (planned) explains how." Do not use AP, anchors or matching. The KITTI 11-point AP remark goes. (d) **Observation angle, sign settled now:** theta_ray = atan2(X, Z), and theta_obs = theta - theta_ray, with theta as KITTI's rotation_y: 0 faces camera right, -90 degrees drives away. Check to print: a car driving straight away along any viewing ray has theta_obs = -90 degrees. The author's test car at yaw +90 degrees faces the camera; say so. (e) State that the contact-row route assumes the lowest box edge is the near bottom edge: with yaw 0.6 the author's own output gives 10.13 m, not 10.

7. **Cut to one sitting.** Core path: 1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 13.
   - **Sections:** 6 becomes the deeper end of 5, but keep its one core idea (the best common factor is removed, the leftover is a variance) in 5, since 7 needs it. 11 becomes two paragraphs and the dated table, after 9 or at the end of 10. Four side constraints: one sentence and a source. That leaves 11 numbered sections before practice.
   - **Drawings, 15 to 11:** join 4 with 5, 6 with 7, 14 with 15, and move 10 into the first half of 9's text as a small table.
   - **Labs, 5 to 4:** cut *Scene size*. Its default fact is Camera Geometry's opening figure, and drawing 1 does the rest. Keep *Fair ruler*, *Lift*, *Next frame*, *Road ruler*. In *Road ruler* drop 3D IoU as a live readout; one control set per question.
   - **Programmes:** drop `learn_from_views.py` if R3 fails; do not ship an untrained shell.

8. **Letters.**
   - **v is already the image row**, and section 10 uses it for an object's motion beside (u, v). Write **m_cam** and **m_obj** (metres forward per frame): Z' = Z m_cam/(m_cam - m_obj).
   - **r is the row index** in Digital Images. Write the raw relative output as **o**: rho is about alpha o + beta.
   - **S is the scaling matrix.** Write the real size as **S_real**.
   - KITTI's own "alpha" is an angle. Use theta_obs, and mention KITTI's name once in words.
   - Approved as proposed: hat, rho, g_i, L_SI(lambda), SILog, delta_1 to delta_3, alpha and beta for alignment, f_0, Z_0, T_21, h_c, pe, theta, theta_ray, theta_obs.

9. **Motorcycle pair.** The permission holds and matches Camera Geometry's record: the Middlebury page grants use and publication of "all images and disparity maps". Reuse Camera Geometry's caption and citation (Scharstein and colleagues, GCPR 2014) under **every** figure that shows the photograph or a map made from it, and add it to this lesson's own data note. The ledger row "not reopened" can be closed.

10. **Sources to correct or read.**
    - Metric3D v2: the ledger says 16 data sets; the paper's supplement says over 16M pictures from **18** public data sets. Check the main text and use one figure with its place.
    - Depth Pro 2: the arXiv page confirms the title and 19 November 2026; its text confirms inverse depth normalised by f and a separate estimator. The sky and weight-licence statements come only from the repository: cite that, or drop them.
    - Depth Anything 3: conversion and licences confirmed in the repository. The large any-view model is CC BY-NC; base and small are Apache 2.0, which the table omits.
    - van Dijk's .71 is confirmed for shifted crops, and is a regression coefficient over crops, not a share of pixels.
    - Szeliski 12.8, defocus and uncertainty output: read or drop, as the author says. With change 7, drop all three.
    - Every other ledger row still marked "passage" or "summary" is read at its equation or table before it is printed.

11. **Library call.** `use_a_depth_model.py` keeps the words "not run: no weights here" in the page text and in the file's first line, and shows no output. Name the model and what its output means (relative or metric, 1/Z or Z). That choice decides the alignment space, which is the lesson's main warning.

### Checked and sound

- D1, D2, D3, D5, D6, D8 and D9 reproduce. Adding a constant to 1/Z keeps planes flat; adding one to Z bends them.
- Table 1 of Uhrig: raw LiDAR 4.0%, accumulated 30.2%, their data 16.1%. Monodepth2: .115 and .106.
- The models table is dated, makes no ranking and says that nothing was run. All six dates agree with arXiv.
- The canonical book chapter covers the same ideas as sections 2 to 4 and 10. Nothing essential is missing.

### Not checked

No network was trained by me, and the author's pilots had printed nothing. I did not read the conference PDF of Eigen, Metric3D v2's main text, the LeReS, Simonelli, Booster, DPT or Marigold passages, or the repositories of Depth Pro 2, MoGe-2 and MetricAnything. I did not see any drawing.

### Suggestions

- In section 13, use the ramp once more: a depth map that scores .141 without seeing the picture is the best argument for one tape-measured distance.
- Practice 4's lamp post seen by a camera that only turns repeats a failure listed in section 10. Ask for the reason in terms of the shift t, or change the case.

## Second design review (23 December 2026)

By the second module editor, after this design changed hands. The first review above was complete, not early notes; it is kept as written. **Verdict: CHANGES REQUIRED.** Its 11 items stand, with the amendments below. Where the two differ, this section decides.

**Opened:** both PDFs of Eigen, Puhrsch and Fergus 2014 (arXiv and NeurIPS proceedings), with the page rendered and looked at; Metric3D v2's main text and supplement on its data; Depth Pro 2's text on focal length; the Visual SLAM and Camera Geometry reviews. **Run:** the author's `hand.py`, `pair.py` and `boxrow.py`; the relative-map fit, the moving car and the observation angle again from scratch (`nlpcv-rev/dp2.py`). **Read, not run:** `r1.py`, `r3.py`, the row-rule table and the first pilot results.

### Results confirmed

AbsRel .1667 in the wrong space and 0 in the right one; ramp .1409 and median .2118 on Motorcycle; car at half the camera's speed at 40.0 m, oncoming at 10.0 m; a car driving straight away has theta_obs = -90 degrees on three different rays; box rule .331 at f = 90. The ramp **is** fitted to the true depths, and the design does not say so clearly enough: item 3 stands in full.

### Amendments

1. **Eigen: do not say that the paper has an error (replaces the wording above).** The two versions differ.

   | Version | Equation 1 | Equation 2 | Equation 3 |
   | --- | --- | --- | --- |
   | arXiv, June 2014 | 1/n | 1/n^2 | the variance |
   | NeurIPS proceedings | 1/(2n) | **1/(2n^2)** | the variance |

   The proceedings print the pairwise form exactly as this lesson uses it. Cite the proceedings for equations 2 and 3, use 1/(2n^2), and leave the matter out of the page. In the ledger, record: "constants differ between versions; ours follow the proceedings' equations 2 and 3". D1 and its row must be corrected.

2. **Camera motion: agreed with Visual SLAM.** Depth explains the network that guesses motion; SLAM finds motion by geometry. Linking sentence for section 10: "A second network can guess the camera's motion from the same picture error; Visual SLAM & Visual Odometry (planned) finds it from matched points instead. With one ordinary camera, neither can tell you metres."

3. **3D boxes stay here.** Object Detection comes earlier in the reading order and owns box IoU, but is not published. Take the 2D box as given. Teach overlap of two lengths, then 3D IoU, in a few lines. If Object Detection is in the manifest at build, link its IoU section and drop the lengths step. No AP, anchors or matching.

4. **R1: a pilot has already reported.** So its meaning can no longer be fixed blind; say this in `plan.md`. One seed; the 2,800-step runs of two arms did not happen, so only the 700-step rows may be compared with each other.

   | 700 steps, seed 0 | f = 60 | 90 | 120 | 180 (never trained) |
   | --- | --- | --- | --- | --- |
   | one camera, median ratio (rule 90/f: 1.50, 1, .75, .50) | 1.44 | 1.00 | .77 | .56 |
   | mixed, metric labels: ratio | 1.05 | .99 | .92 | .72 |
   | mixed, canonical labels: ratio | 1.00 | .99 | 1.01 | 1.09 |
   | mixed metric / canonical, AbsRel on boxes | .195 / .163 | .120 / .104 | .134 / .121 | .273 / .293 |

   What this suggests, subject to three seeds: a one-camera network misreads other cameras by about 90/f. Mixing cameras does **not** ruin metric training here, probably because the drawn roads give the focal length away (item 4). Canonical labels help mostly on the road, where they turn the row rule into one fixed table; on boxes at the unseen f = 180 they do not help. The page must not say that canonical labels are needed, nor that they repair objects.

   Before the nine final runs:
   - `makedata.py` has no validation set. Make one; choose the step count there, the same for every arm.
   - t60 to t180 and `up` have been seen. Draw a new test from a new seed and open it once.
   - Settle the texture fade first (item 4), since it changes the data.

5. **R3: no result exists, so its meaning is fixed now.** On its test pairs, the rule told which pixels are boxes scores .304 on boxes, one constant .323, and the picture-blind row rule .000 on the road and .989 on boxes.

   | Pilot outcome (box pixels) | Meaning | Action |
   | --- | --- | --- |
   | sideways or forward arm below .304, and the labels arm lower or equal | the next view taught something about objects, given the true motion | 2 more seeds; print beside the labels arm |
   | arm below .304 and better than labels | not evidence that labels are worse; the losses and settings differ | 2 more seeds; claim nothing about the order |
   | arm at or above .304, road error small | it learned the row rule only | print as that, or omit; section 10 rests on D5 and D6 |
   | labels arm also at or above .304 | the network or step count is too weak; the pilot says nothing about the photometric loss | one repair on validation data, then stop |
   | sideways works, forward fails | expected near the picture centre, where forward motion hardly moves pixels; check error by distance from the centre before saying so | one sentence |

   The pilot uses the test pairs. Make validation pairs first, or draw new test pairs for the final runs.

6. **Which runs:** R1 needed, 3 seeds. R2 useful, 3 new runs. R3 optional, by the table. R4 and R5 dropped. Allowed claims are those in item 5 above.

7. **Length: agreed.** Core 1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 13; 11 sections, 11 drawings, 4 labs, 7 programmes (8 only if R3 works).

8. **Sources now settled.** Metric3D v2: the main text says over 16 million pictures from 16 public data sets; its supplement says 18. Cite the main text. Depth Pro 2: inverse depth normalised by the focal length, which is taken from the file's metadata or from a separate estimator, is confirmed in the paper. The models table stays dated, unranked, with "nothing run here"; the library call stays marked "not run".

9. **Motorcycle and symbols:** item 9 and item 8 above agree with Camera Geometry's record and with nlpcv-terms.md. Nothing to add.

### Not checked

The six models' own numbers, Uhrig, BTS, Omni3D and Booster beyond the first review; the drawings; the .039 figure for the doubled pair and the .151 and .320 ramps, which rest on the first review.
