# Visual SLAM & Visual Odometry: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** One room carried through the whole problem is an excellent spine, and the no-join control is exactly the right test. The unfavourable loop result is now explained.

**Read:** the design; the tracking, adjustment, loop, matching and failure scripts; Depth Estimation's design on camera motion; the section lists of the author's saved CS231A notes and the five-point passages of Visual Odometry Part II. **Run:** `sl_loop.py`, `sl_loop2.py` (loop repair) and `sl_chk.py` (real pair, flat scenes) in the scratchpad's `nlpcv-rev` folder. **Not checked:** the lap was not rendered or tracked again; the blur, blank and moving-body tables were not rerun; Nistér's paper could not be opened (certificate refused).

### The author's questions

1. **Joining points and adjusting again is the right place to stop.** It uses only section 9. Make the boundary visible twice. In section 9: "This sum is the start of the graph lesson." In section 11: large systems first correct the camera poses alone, and must reject false loops; both belong to **Graph-Based SLAM, Data Association & Loop Closure** (planned).
2. **Merge 13 into 12** as a dated half-page at its end. The reader has just seen what fails, so each system answers a failure.
3. **One lap is not enough for "usually".** See item 2.

### Decided for both lessons: corner scores

**Optical Flow owns them** (it comes first and needs them for the aperture problem): the window matrix, the smaller eigenvalue as a score, Harris by name. **This lesson owns** finding points again at another size and angle, descriptors, and matching far-apart pictures. Two sentences and one drawing here, as proposed. Both reviews and nlpcv-terms.md say this.
One correction: SIFT's points are mostly **blobs**, not corners. Define *feature* as "a point that can be found again, with its descriptor".

### Camera motion and Depth Estimation

**Partly picked up.** Depth takes motion as given, and its reviewer has asked it to explain that a second network guesses the motion during video training. This lesson recovers motion by geometry. That is the right split, but neither design says that they are different things. Add one sentence to the dated half-page: a network can also be trained to guess motion from the picture error, as Depth Estimation explains, and its translation has no known scale either.

### REQUIRED

1. **The loop result: it was stopped too early.** The final adjustment ran three steps. I repeated it from the saved path, with four samples of the points.

   | Path error (RMSE after alignment with scale), mm | Sample 0 | 1 | 2 | 3 |
   | --- | --- | --- | --- | --- |
   | Before the loop | 2.9 | 2.9 | 2.9 | 2.9 |
   | Joined, 3 steps (the design's row) | 6.5 | 6.4 | 6.4 | 5.7 |
   | **Joined, run to the end** | **2.3** | **2.6** | **3.4** | **3.1** |
   | Not joined, run to the end | 4.7 | 6.6 | 6.5 | 9.9 |

   - It is not the join: without joining, the finished error is larger every time. Working from a sample of the points appears to cost accuracy, and the joined points make up for it.
   - It is not the choice of sample: all four behave alike.
   - Finished, the loop neither helps nor hurts the whole-path error here: two samples better, two worse. The miss at the end falls from 7 mm to 0.3 mm.
   - **The page may say:** "On this short, clean lap the window had already left only 3 mm. The loop closed the gap at the end and did not clearly change the rest." Show the three-step row as a warning: the picture error had already fallen to its final level while the path was still wrong.
   - Run every final adjustment until it stops improving, including the no-window row and its control. Print the number of steps.
2. **Rooms, paths and draws.**

   | Claim | Needed |
   | --- | --- |
   | A window lowers error; a loop repairs the no-window path | **five laps**, each with its own room, path **and** noise. Print all five. Say "in all five" or "in three of five"; never "usually" |
   | Loop after a window | the same five, finished |
   | Real-pair motion | 12 shuffles: done, item 3 |
   | Flat wall | many made scenes: done, item 4 |
   | Blur, blank, moving body | one pair: "in this example" |
   | Error growth | 4,000 made paths: enough |

   I agree with the author's first run, changed so that the path varies too. I change the second: it needs **finished steps**, not all points. Run keyframe spacing only if section 8 prints a number. Drop the three-lap run; E9 already shows growth.
3. **The real pair.** All matching figures reproduce: 34.2% right, then 86.4% at ratio 0.8, keeping 85.1% of the right matches. "Right" means within 3 pixels of the place given by the measured disparity. At 1 pixel it would be 29% and 76%; at 5, 36% and 90%. State the 3 pixels beside the table. The 0.8 comes from Lowe's paper, not from this pair, and the whole range is shown, so nothing was tuned.
   The motion figures were one draw. Use these, over 12 shuffles:

   | Matches used | Direction error, draft: median / worst | After refining: median / worst |
   | --- | --- | --- |
   | all | 1.1 / 7.9 degrees | 0.74 / 6.2 |
   | ratio 0.8 | 2.1 / 9.7 | **0.36 / 0.8** |

   The ratio test did not improve the draft. It made refining reliable. Teach that.
4. **The flat wall is fair, but one draw does not show why.** A flat scene allows two motions. In 120 made flat scenes with noise, both passed the points-in-front test in 82. Their average inlier counts were the same (95.6 and 95.7 of 100), and the wrong one was typically 55 degrees off. It had at least as many inliers as the truth in 51 of the 82. Replace "87 against 85" as the main evidence with this, and keep the wall as the picture. This also completes the author's planned check 6.
5. **State the alignment beside every number:** "rigid", "with scale" or "first ten frames". Two hidden choices must be named: the relative errors use the *one scale* fitted for the whole path, and the end miss uses the scale from the first ten frames. For one camera, alignment with scale also hides a wrong size.
6. **The wall formula lacks K.** R + t nᵀ/δ maps normalised coordinates. In pixels, H = K (R + t nᵀ/δ) K⁻¹. The turn formula beside it already has K.
7. **Symbols.** μ is free: use it for damping. Two others change:
   - **λ_1, λ_2 become Z_1, Z_2.** Optical Flow uses λ1 ≥ λ2 for the window matrix. These numbers *are* the depths in each camera (2 and 2.088 in the worked case), so the name also teaches.
   - **δ becomes a**, "distance to the plane": δ marks errors in Camera Geometry and accuracy in Depth.
8. **Sources.**
   - Five-point solver: cite Visual Odometry Part II and OpenCV. Name Nistér (2004) only as Part II credits him. Claim nothing about his method.
   - Fischler & Bolles: read it, or name RANSAC without a history sentence.
   - DSO, VINS-Mono, DROID-SLAM, LightGlue, MASt3R-SLAM, VGGT-SLAM: from abstracts, say only what kind of system each is, what it needs, and its year. No accuracy, no "better". VGGT-SLAM 2.0 describes itself as a new factor graph, so mention it in the link to the graph lesson.
   - Triggs: cite only the overview.
9. **Save the outputs.** The two log files I found in the scratch folder are empty, so no printed result can be traced. Every stage 2 run writes its printed output beside its script.

### Length

**Eleven sections, four labs, about twelve drawings, eight programmes.**
- **Merge** 2 with 3 (find it, then doubt it) and 13 into 12.
- **Core path:** 1 lost in a room → 2-3 match and doubt → 4 a few matches guess → 5 movement → 6 two rays → 8 place the next picture → 9 move everything → 10 measure → 11 recognise an old place. Section 7 (flat walls) is core but can be read second.
- **Deeper:** the rows of the triangulation, the bundle step as matrices.
- **Labs:** drop **Draws**, which only evaluates the formula; a small table does that. Keep the other four.
- **Drawings to drop or merge:** 2 (merge into 1), 5 (two numbers in the text), 9 (in the lab), 11 (merge into 10), 17 (a table).
- **Programmes:** put `room.py`, `room_lap.py` and `close_loop.py` in one folder with one command; merge `ransac_trials.py` into `match_pair.py`.

### scratch-stage1/

**Keep:** `room.py`, `vo.py`, `ba.py`, `loop.py`, `pair2.py`, `refine.py`, with `bits_f.py` and `fail_f.py`, which `refine.py` imports. Add saved outputs. Turn `ctrl.py` into an option of `loop.py`: it is the same file with the join removed. **Move to the scratchpad:** `pair.py`, `more.py`, `fail.py`, `bits.py`, `small.py` until their programmes exist.

### Checked and sound

- All six RANSAC trial counts; the two-ray case (Z = 2, 28.0 degrees).
- Measures before loop closure, and flat scenes after triangulation.
- The statement of what the rendered room cannot show.
- Motorcycle permission and the CC0 pictures.
