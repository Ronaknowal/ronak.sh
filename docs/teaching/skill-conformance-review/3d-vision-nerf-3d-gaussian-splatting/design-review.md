# 3D Vision (NeRF & 3D Gaussian Splatting): design review record

## Design review (23 December 2026)

Independent design review of `research.md`. **Verdict: CHANGES REQUIRED** (13 items). The arithmetic is right, the floor plan is an excellent device, and "a perfect fit with the wrong shape" is the strongest idea in the design. The changes separate two causes of wrong shapes that the design mixes, put NeRF itself on the shortest route, and tighten what the small trials may claim.

**Opened:** all of `research.md`; every script and output in `scratch-stage1/`; the topic note; the renderer section of the published 3D Generation lesson. Through a page reader that summarises: the 3DGS paper, NeRF (the ablation table), NeRF++, BARF, Nerfbusters, *Foundations of Computer Vision* chapter 45 (canonical treatment), the glTF splat extension, gsplat's releases, 3DGS's `gaussian_model.py`, and the abstract page of the survey.

**Run (own code):** the ray, cuts and medians; steps against a moved post; the splat shadow against projected points at 13 places; sort order when a camera turns; how far each new view is from a training picture; baselines by distance and for the half circle. Through the shared queue, with the author's splat code: ten fits of 15 to 27 seconds, covering no pose error, 1 degree (four draws on the author's scene, three on a second scene of mine) and 0.25 degrees (one draw).

**Not checked:** the grid fits, the encoding fits and the drum table were not repeated. FreeNeRF, Ref-NeRF, Nerfies, NeRF in the Wild, StopThePop, the MCMC paper, AnySplat, Depth Anything 3, Tancik et al., Matterport's post, nerfstudio's page, the Volume Rendering Digest and NeRF's own code were not opened. Nothing 3D was rendered.

### Points decided

1. **The drum is the right main proof,** with item 1's separation. It is exact, needs no training, and shows that a perfect score proves nothing about shape. The fitted grid is a second case with a different cause, not the drum's "everyday form".
2. **Density is `sigma_i`,** always with an index or an argument. It is what the papers use, and 3D Generation uses `d_i` in a single sentence, so that lesson stays unchanged and this one says so once. There is no clash inside this lesson if sigma is used for nothing else: splat sizes are widths a_1, a_2, a_3; pose error is "standard deviation" in words. Write the covariance matrix as S, since capital sigma beside sigma_i and a sum sign is hard to read. Settled in `nlpcv-terms.md`.
3. **Second-pass sampling moves to the network section, marked deeper.** The grid fits use evenly placed steps, so nothing in the fitting or wrong-shape sections needs it. It explains how NeRF spends its 256 questions per ray and leads to "asking is slow".
4. **The encoding fits may stand outside the 15 trainings:** they are one-line fits of seconds. Fix the plan first (values of L, two seeds, steps, the function), run it once, and print both seeds.

### REQUIRED

1. **Separate the two causes of a wrong shape.** The fitted grid stores one colour per place with no direction. Its failure with 4 pictures therefore cannot come from paint that changes with direction. The causes are:
   - *too few views:* even with one colour per place, many scenes fit; more pictures remove them;
   - *colour that may change with direction:* any finite set of pictures can be fitted exactly on a wrong shape; more pictures never make this impossible, they only make the paint wilder.

   Section 6 must show them in that order, name both, and say which one T1 and T2 each show. "More pictures remove wrong scenes" is true only of the first. Say also that the drum is a look-up table, not a trained NeRF. NeRF++ did the trained version: 50 pictures, 25.4 dB on training views and 10.7 on new ones.
2. **Put NeRF on the shortest route.** The core route skips section 7, the only place where the NeRF network appears, and section 9, and then compares both methods in 10. Use ten sections:
   (1) the view nobody took; (2) a scene you can ask; (3) one ray, ending with "too few steps miss a thin post"; (4) fit the scene; (5) a perfect fit with the wrong shape; (6) the network and why it blurs; (7) draw blobs; (8) add, split, remove; (9) side by side and an honest test; (10) when it breaks.
   **Shortest route: 1 to 7, 9, 10,** with one sentence in 7 saying that splats are added and removed during fitting. Deeper: the limit of small steps, the slope by hand, the reason in terms of frequencies, second-pass sampling, the Jacobian, section 8.
3. **Fewer drawings and labs.** Drop drawings 4 and 5 (one figure with four step counts replaces both), 7 (the viewer shows it) and 13 (the splat lab shows it): 12 remain. Keep three labs: one ray, two shapes, walk round the splats. The steps lab becomes that figure. Keep the viewer.
4. **"The same rule" is exact only as arithmetic.** Given the opacities and the order, the sum T_i o_i g_i is identical. Three things are not: where o comes from (path length in fog, one stored peak for a splat), the order (exact along a ray, by centre for splats), and overlapping splats, which are blended one after the other and not mixed. The design states the first; state all three together. A number for the page: if a blob of fog with peak density 2 and widths 0.5 and 0.1 were crossed through its middle, it would stop 92% of the light along its long side and 39% across. A splat's peak is the same both ways.
5. **Two approximations, each with its limit.**
   - *The shadow.* The formula replaces the camera by a straight-line map at the splat's centre. It holds while the splat is small compared with its depth: within about 2% for a size-to-depth ratio up to 0.2 inside our picture. The planned failure case, (1, 1) with width 0.3, lies at u = 95.5, **outside the 64-pixel picture**. Use one the reader can see, such as (0.4, 1) with width 0.3: centre 57.1; the formula gives 36.4 to 77.8, while the middle 68% of the points lies from 38.0 to 81.2. The error is lopsided, away from the middle. Say that parts of a splat behind the camera are simply mishandled.
   - *The order.* The 3DGS paper sorts once per frame by depth and says that blending "can be approximate in some configurations". C16 says that sorting by centre *distance* flips when the camera turns. Turning in place cannot change a distance. It changes *depth* Z: for centres (0.9, 2.0) and (-0.2, 2.1), a 10-degree turn reverses the order by depth, while the order by distance stays. The glTF text sorts by distance by default. Reopen StopThePop and correct the sentence.
6. **Say what the floor plan leaves out, where the reader could be misled.** One general paragraph at the end is not enough.
   - Section 1: a row of pixels is one slice; a real picture adds height, and things hide each other above and below too.
   - Section 4: the background is known here. A real scene must explain it as well, which gives a wrong scene one more way to fit.
   - Section 7: two widths and one angle here; three widths and three angles, stored as four numbers, in 3D.
   - Section 9: nothing here says anything about speed, memory or millions of splats.
   - Section 10: a pose here has one wrong angle; a real pose has three angles and a position.
7. **Pose error: state it in pixels and use several draws.** I repeated the trial. On the author's scene (22.8 dB with right poses) four new draws lose 4.4 to 6.7 dB. On a second scene (21.7 dB) three draws lose 2.9 to 6.1. So the direction is safe and "about 6 dB" is not: the loss follows the error actually drawn (0.61 degrees in the mildest draw, 1.35 in the hardest, all from "1 degree"). A quarter of a degree, one draw, lost 0.8 dB. Print each draw with its actual error, not one number. Two draws on each of two scenes are enough for "every draw lost several decibels"; they are not enough for an average. A degree alone does not carry over: here it is 1.1 pixels, and with a focal length of 1,000 pixels it is about 17. What carries over is the pattern (training and new views both suffer) and the pixel size, not the decibels. BARF's 14.9 degrees was a starting error to be corrected, not one that NeRF was asked to live with; its poses were also aligned before scoring. Say here whether any alignment was done.
8. **The nearest-picture baseline goes into every table,** on the same views. It is missing from T4, T5 and T6. With 4 pictures the splats reach 11.8 dB against 10.9 for copying; with 16 and wrong poses, 16.9 against 14.9. The claim "with 8 pictures or fewer, about 1 dB better" may appear only if 8 is among the planned runs. The plan has 4, 16 and 48, so speak of 4.
9. **Drop T6 as evidence about distance, or give each distance its baseline.** The pictures differ: 95% of pixels show a shape at radius 1.7 and 31% at radius 6. A plain background already scores 4.5 dB at 1.7 and 9.4 at 6. So "22.5 dB at radius 6" is not "nearly as good as 22.8 at radius 3". The same holds for R2: copying the nearest picture gives 18.0 dB inside the half circle and 10.0 outside. Report gains over the baseline for each group.
10. **Clean held-out views.** The 24 views on the first floor plan were scored in every trial, and the drum's weight was chosen after seeing them. For stage 2: draw new test views for both scenes from a seed written in the plan, use separate validation views for any choice, and score the test views once. Say on the page what was looked at in stage 1. The new views lie on the training circle, on average 5.7 degrees from a training picture when there are 16. This is an easy test by the lesson's own section 9, and the page must say so.
11. **Runs: at most 15.** R1 grid with 4 and 16 pictures, 2 scenes (4); R2 half circle, 2 scenes (2); R3 splats with and without control, 2 scenes (4); R4 one degree of pose error, 2 draws on each of 2 scenes (4), compared with R3's fits. One spare run for 48 pictures on scene 1 if the viewer needs it. Total 15. Fix steps, seeds and scene 2 first. With a fixed number of steps, 4 pictures are each visited four times as often as 16: keep the design's sentence on that beside the falling training score.
12. **Speed: whose, on what, when.** All of it is from one paper: Kerbl et al. 2023, Mip-NeRF360 scenes, at each dataset's own resolution, on an A6000. Mip-NeRF360 itself ran on four A100 cards for 12 hours, counted as 48. Print 134 pictures a second against 9 to 12 for the stored-grid method and 0.06 for Mip-NeRF360, with that line and the year. The reason to teach is what is *done*: one projection and one sort per picture, against hundreds of questions per pixel. Do not time our own programmes as evidence.
13. **Reread at the source before printing.** Confirmed by my own reading: table 1 of 3DGS (INGP-Big, INGP-Base, Mip-NeRF360, 30,000 steps); NeRF's 28.77, 27.66, 27.78 and 31.01 (synthetic scenes; the 25-picture row is out of 100); NeRF++; BARF's 14.9; Nerfbusters' 17.00 over 12 scenes; copies not moved, division by 1.6, reset to 0.01; the glTF status; gsplat 1.5.3. Qualifications to add:
    - Nerfbusters' 17.00 counts only pixels that the training views also saw, and its reference reaches 25.98 on the same views. Print both, or the number looks worse than it is.
    - Still to reread: NeRF's times and size, FreeNeRF, Ref-NeRF, Nerfies, StopThePop, nerfstudio, Matterport, NeRF's code (half pixel, pi), the survey beyond its first third, and AnySplat and Depth Anything 3 beyond their abstracts.
    - For scanned places say only: "we found no guidance from a data-protection office written for scans of rooms". Do not say that none exists. One search of mine found nearby texts (Spain's office on drones; the European board's 2026 statement on smart glasses). I did not open them.

### Smaller corrections (do them with the above)

- "The chance to stop there" is the chance *given that the light got that far*. Without those words the step to exp(-density x length) does not follow.
- "6 dB halves every error" is too strong. It halves the root-mean-square error.
- The code adds 0.3 pixel of blur to each splat's screen width. The hand case does not. Say so where the programme is introduced.
- The median of the hand ray is 2.746, inside the post (2.5 to 3). The mean of the exact integral is 2.624, and the four-piece value 2.749 comes from using piece centres.

### Overlap

- **3D Generation** already gives the pixel sum, `1 - exp(-density x step)` in one line, and "Gaussian splatting blends with the same formula". Recall and link. The new parts are where the exponential comes from, fitting to photographs, and item 4's qualification of that sentence.
- **Depth Estimation** gets a link only, as the topic note asks. **Visual SLAM** owns finding poses. **Super-Resolution** owns PSNR: one sentence here, never across scenes.
- **Positional Encodings**: same formula, different job. One sentence each way.
- Positions follow Camera Geometry: (u, v), c = 31.5 for 64 pixels, whole numbers at pixel centres. The scripts agree. NeRF's missing half pixel belongs in the library note, not in the main text.

### Checked and sound

- The hand ray, its weights, the leftover 0.0007, and a pixel unchanged by any cut; the uneven fog at each step count; the two-splat order and its null case; widths 8.00 and 1.89 pixels.
- At 32 steps or more the place of the thin post no longer matters (0.678 to 0.679). At 16 the stopped share runs from 0.53 to 0.78.
- X right and Z up the page gives a right-handed frame seen from above, and the cameras' right-hand direction matches it.
- 59 numbers per splat, 163.84 million questions per picture, about 3.1 million splats in 734 MB.
- All shapes lie inside the drum of radius 1.28 (the farthest point is 1.14 from the middle), so its construction is valid.
- The canonical chapter uses the same flat world, the same reason for fog, and one random place per step. It does not name the shape ambiguity, so section 5 here is a real addition.
- The claim that wrong poses also spoil the training score, which separates them from too few pictures.
- Practice: new numbers, a planted fault with a known answer, and a capture plan. Nothing in it is answered by the page as designed.

### Suggestions

- In the drum lab, draw the nearest picture beside both shapes. With 16 pictures the drum (11.6 dB) is worse than copying (14.9 dB).
- "What people use in December 2026" can be four dated sentences. Name one-pass methods as preprints with the authors' own scores.
