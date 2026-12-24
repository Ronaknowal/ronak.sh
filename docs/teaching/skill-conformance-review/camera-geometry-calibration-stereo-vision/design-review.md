# Camera Geometry, Calibration & Stereo Vision: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The order, running example and evidence are strong. Nine changes follow.

**Opened by the reviewer:** *Foundations of Computer Vision* (Torralba, Isola, Freeman) ch. 39 section list and ch. 40 section list and passages; CS231A notes 1 and 3 (section lists of the author's saved text); OpenCV 4.x `calib3d.hpp` (intrinsics, distortion, `stereoCalibrate`); Middlebury stereo data page; COLMAP FAQ. **Run:** the author's `tv.py`, `zh.py`, `sgm.py`, and new checks in the scratchpad's `nlpcv-rev` folder.

### Questions decided

1. **Pixel convention.** Keep (u, v) with whole numbers at pixel centres, called **index coordinates**. Digital Images keeps (x, y) from the outer corner, called edge coordinates. u = x - 0.5. Reason: boxes, crops and two published lessons are natural in the edge system, while OpenCV's corners, undistortion maps and published K values are in the index system. Different letters and one exact conversion cost less than adding 0.5 at every OpenCV call or subtracting it from every box. Confirmed by running: `cornerSubPix` puts a corner between pixels 9 and 10 at 9.5, and an identity undistortion map runs from 0 to 639. `calibrateCamera` itself has no pixel convention: it follows the points it is given.
2. **Split with SLAM.** Approved: eight-point here; RANSAC, pose from E and triangulation there. The one real gap is on this side (change 2). The handoff list is in nlpcv-terms.md.
3. **Path costs.** Keep as a deeper branch, with change 8.
4. **Motorcycle photographs.** Permission exists. The Middlebury data page (https://vision.middlebury.edu/stereo/data/) says: "We grant permission to use and publish all images and disparity maps". It asks for a citation of the matching paper, here Scharstein et al., GCPR 2014. The scene page the author read does not repeat this. A generated scene is not needed.

### REQUIRED

1. **Coordinates.** (a) Use the module rule and names in nlpcv-terms.md. In section 3 give one reminder, u = x - 0.5, linked to Digital Images, with its worked number: image centre x = 320 is u = 319.5; the box corner u = 519.5 is x = 520. (b) Derive the resize rule from that conversion, and keep the note that OpenCV's plain scaling differs by 0.5(1 - s). (c) Write normalised coordinates **(x_n, y_n)** everywhere, because (x, y) is now an image position. (d) Use the tilde only for homogeneous vectors, and the proportional sign for "equal up to scale". (e) Write the matching cost as cost(u, v, d); S is a scaling matrix in Digital Images. (f) State that K comes out in index coordinates because the corners are.
2. **Teach where the pair's R and t come from.** Section 6 calibrates one camera and section 8 starts with R, t known; nothing between gives them. Both cameras see the same board: R = R_2 R_1^T and t = t_2 - R t_1. Add this at the start of section 8, with a small check and `cv2.stereoCalibrate` as the library route. Say that metres enter only through the board's square size: a wrong square size scales t and every distance, while the reprojection error does not change.
3. **Distortion must reach the stereo route.** The finish line is two calibrated photographs, but section 9's H_i ignores the lens and the inverse is marked deeper. In the core, show that a rectified image is filled by reading backwards (rectified pixel, turn, distort forwards, K, source pixel), so only the forward model is needed, and link Digital Images' inverse mapping. Put `undistortPoints` in the core for turning one measured pixel into a ray; its iteration can stay deeper. State that the running pixel (519.5, 139.5) is for a camera without distortion. With k1 = -0.25, k2 = 0.08 the same corner lands at (515.69, 141.40); show this in section 5.
4. **Say which frame the depth is in.** After rectification Z is measured along the new axis, not camera 1's. In the author's own test pair the two differ by up to 0.22 m for points 2 to 6 m away. Give the step back, X_1 = R_1^T X_rect.
5. **Rectification against OpenCV.** Checked: for the test pair OpenCV's rotation equals the author's times a turn of 1.313 degrees about the baseline (other components below 1e-13). Both give equal rows and exact depth in their own frame; baseline 0.12207 m in both. Put this comparison in `two_views.py` and explain that the turn about the baseline is a free choice. Do not compare raw matrices or raw Z.
6. **Calibration cause.** Now tested, 20 seeds, for the small central set: new-view RMS is 0.73 px within 100 px of the principal point, 0.86 at 100-200 and 2.42 beyond 200, while its corners reach only 139 px out. Its median error in k2 is 1.78 (varied set 0.01). Putting the true distortion into the fitted camera takes the RMS from 1.415 to 0.288. The cause may be claimed for this set, after the author reproduces it in `calibration_sets.py`. It does not explain the low-tilt set: there the same swap leaves 0.49 against 0.47.
7. **Uncertainty is more than matching noise.** Section 9 and the finish line count only disparity noise. A small error in the relative turn shifts every disparity. With f = 800, 0.1 degree of sideways turn is about 1.4 px, so a 16 m point (d = 6) reads about 13.0 or 20.9 m, and matching rows do not reveal it. Teach this with one worked number and a check against a known distance. Also teach sub-pixel refinement (fit a parabola through the three costs around the minimum) in section 10: the 0.18-0.23 px result depends on fractional disparities.
8. **Real-pair evidence.** (a) Show both photographs beside the maps with the permission and citation; replace the rights decision in research.md. (b) `sgm.py` tried **nine** settings (three windows by three P1, P2 pairs), not three. Disclose nine; visible error ranged from .104 to .227. Six block windows were also tried on the same image. (c) Trace P1 and P2 by hand on one short row before the code. No lab. (d) Say that "hidden" includes pixels whose match falls outside the right image. (e) Keep the planned same-pixels comparison for SGBM and window 11; it must exist before the two are ranked.
9. **Practice 3 is answered in the body** (the misconception list, E1 row 2 and lab 2 all give it). Use a case not shown, such as a wrong printed square size or a described residual pattern, and compute its answer.

**Sources.** Read before citing, or drop: Hartley 1997 (abstract readable in the saved text; the equations are not, so cite only what the abstract says, and CS231A for the steps); the OpenCV header lines, Hagemann and mrcal, now known only through page summaries; Szeliski's book, unread. FoundationStereo: abstract claims only, dated. Do not recommend the Columbia videos as watched.

### Checked and sound

E3, E4 and E5 reproduce. The match rule, right column u - d, is confirmed (mean difference 0.031, 0.177 for the other sign, 0.059 for the docstring's reading). The E direction, H_i, doffs sign, resize rule and depth law are correct. Labs each ask one question; the focal-valley replacement was the right call.

### Suggestions

- Explain why the fit reads 0.273 and not 0.283: fitted numbers absorb some noise. sqrt(1 - 78/1296) x 0.283 = 0.274.
- "Tilt up to 3 degrees" is 1.8 to 3 in the code; say so.
- In section 8, one sentence: one wrong match can ruin an eight-point fit, which is why SLAM needs RANSAC.
