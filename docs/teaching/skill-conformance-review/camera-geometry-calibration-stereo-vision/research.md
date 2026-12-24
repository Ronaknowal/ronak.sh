# Camera Geometry, Calibration & Stereo Vision: research record

Topic id `camera-geometry-calibration-stereo-vision`, short name `camera-geometry`. New lesson, revision 1, full mode.
Author record, not an independent review. Sources and experiments: 23 December 2026. The design was written first; the section
"Design review: dispositions" and the built lesson supersede anything in the design text that differs.

## Design review: dispositions (all nine required changes accepted)

| # | Required change | Resolution, and where |
| --- | --- | --- |
| 1 | Coordinates | Index coordinates (u, v), whole numbers at pixel centres; edge coordinates (x, y), u = x - 0.5, with the worked numbers 320 to 319.5 and 519.5 to 520 and a "(planned)" link to Digital Images (section 3). c' = s(c + 0.5) - 0.5 is derived from the edge rule. Normalised coordinates are (x_n, y_n), radius r_n. "Equal up to scale" is written with the proportional sign. Matching cost is cost(u, v, d). Rays in section 8 are q_1, q_2 |
| 2 | Where the pair's R, t come from | Opens section 8: R = R_2b R_1b^T, t = t_2b - R t_1b; `cv2.stereoCalibrate`; metres come from the square size. Tested in `stereo_rig.py` (one pair 0.173 degrees off, six pairs 0.004; 4% larger squares give a 4% longer t and RMS stays 0.287) |
| 3 | Distortion in the stereo route | Section 5 has `cv2.undistortPoints` in the core and corrects the corner to (515.69, 141.40). Section 9 fills the straightened picture by reading backwards (pixel, undo K_new, undo the turn, bend, apply K), one figure with (400, 200) read at (271.52, 196.05), equal to OpenCV's map |
| 4 | Frame of the depth | Section 9: Z is along the new axis; X_1 = R_1^T X_rect. Own figure for the page's pair: up to 0.371 m (the reviewer's 0.22 m was for the stage 1 pair and range) |
| 5 | OpenCV rectification | Reproduced in `stereo_rig.py`: OpenCV's turn is ours followed by 1.312885 degrees about the baseline; points agree to 2e-13 m in camera 1's frame |
| 6 | Cause for the central set | Reproduced in `calibration_sets.py`: new-view RMS 0.731 / 0.852 / 2.399 px within 100, 100-200, beyond 200 px; corners reach 139 px; k2 off by 1.78; true lens numbers put in: 1.403 to 0.282 px. The same swap leaves the nearly flat set at 0.482 |
| 7 | More than match noise | Section 9: 0.1 degree of turn is 1.4 px, so 16 m reads 13.0 or 20.9 m; practice 5(d) uses it; the ending asks for both parts of the uncertainty. Sub-pixel parabola added in section 10 |
| 8 | Real pair | Photographs shown with permission and citation. Nine path settings disclosed with the range 10.4-22.7%, and "the page shows the best"; six windows disclosed. "Hidden" says that 36% of these pixels fall outside the other picture. Path costs have a three-pixel hand trace. SGBM, paths and window 11 are compared on the same pixels |
| 9 | Practice 3 | Replaced by a residual pattern caused by missing lens numbers, a case not in the body; computed in `practice_checks.py` |

Suggestions taken: the fit RMS below the noise is explained; tilt is stated as 1.8 to 3 degrees; one sentence on wrong matches routes RANSAC to SLAM.

## Built lesson, where it differs from the design below

- **Labs:** ZoomLab (parcel and door), FocalLab, LineLab (three fixed pixels, depth, turn), DepthLab, MatchLab, plus a viewer that switches between six methods on the real pair.
- **Drawings:** same pixel; pinhole; pixel grid; depth; two frames; lens; board; two calibrations; epipolar plane; rows; reading back; disparity; steps; parabola. No separate cost-curve drawing: MatchLab shows it.
- **Programs:** `project_point`, `camera_core`, `undistort`, `calibrate_board`, `calibration_sets`, `two_views`, `stereo_rig`, `match_strip`, `match_real_pair`, `brightness_match`. Longest: `match_real_pair`, 1 to 3 minutes.
- **Numbers:** the saved outputs replace the scratch numbers of E1-E7 wherever they differ slightly.

## Drafted blueprint (none existed in the catalogue)

- **Title / level:** catalogue title kept; foundation.
- **Summary:** Follow one point from the world into a pixel, recover the camera's numbers from pictures of a flat board, then use two calibrated cameras to turn a sideways shift into distance, and measure where that fails.
- **Prerequisites (exact titles):** Geometry, Trigonometry & Coordinate Reasoning; Vectors, Matrices & Tensor Operations; Matrix Decompositions (SVD, QR, Cholesky, LU); Digital Images, Sampling, Color & Geometric Transforms (being written).
- **Helpful, linked at the place of use:** Computer Vision Libraries; Conditioning, Stability & Numerical Analysis; Maximum Likelihood & MAP Estimation. The cross product and the homography are taught here in place.
- **Outcomes:** (1) project a world point to a pixel by hand and in code, naming every frame; (2) turn a pixel into a ray and say why one picture leaves depth free; (3) change K correctly after a crop or resize; (4) apply and undo lens distortion; (5) calibrate from a flat board, from scratch and with OpenCV; (6) say what a reprojection error does and does not show, and test it on pictures not used in the fit; (7) draw the epipolar line for a pixel and explain E and F; (8) rectify a pair; (9) convert disparity to depth, with an error; (10) build a block matcher, score it, and recognise its failures.
- **Finish line:** given two calibrated photographs, the learner can report a distance with an uncertainty and name the pixels where the number should not be trusted.
- **First-pass route:** sections 1-7 without their deeper parts, 8 up to "The same fact as an equation", 9, 10 (corrected in closure round 1). **Deeper:** 5's inverse, 6's closed form, 8's eight-point estimate, 11's path costs.

## Conventions (fixed here; Depth, SLAM and NeRF build on them)

| Item | Choice | Reason and check |
| --- | --- | --- |
| Pixel coordinates | `(u, v)`: u right, v down, from 0. **Whole numbers are pixel centres**: the top-left pixel's centre is (0, 0) and a W-wide image covers -0.5 to W-0.5. Array access is `image[v, u]`. | Matches the zero-based `image[y, x]` in Computer Vision Libraries, section 1, and OpenCV's point functions. Called index coordinates; edge coordinates are (x, y), with u = x - 0.5, as recorded in nlpcv-terms.md and used by Digital Images. |
| Resize by s | f' = s f; c' = s(c + 0.5) - 0.5 | Follows from the row above. OpenCV's header says to scale cx, cy by the same factor, a difference of 0.5(1-s) px. The page states both. |
| Camera frame `c` | right-handed, X right, Y down, **Z forward**; origin at the pinhole | so u grows with X and v with Y, with no sign flips |
| World frame `w` | any right-handed frame; for calibration, on the board with Z_w = 0 | |
| Extrinsics | **X_c = R X_w + t**, world to camera. Long form R_cw, t_cw, T_cw (4x4); subscripts read right to left | OpenCV `projectPoints` uses the same direction |
| Camera centre and pose | C_w = -R^T t; T_wc = T_cw^-1 is the camera's pose in the world | t is not the camera's position: a named misconception |
| Normalised coordinates | (x_n, y_n) = (X/Z, Y/Z), no unit; tilde marks homogeneous vectors; the proportional sign means equal up to a nonzero scale | (x, y) is kept for edge coordinates |
| Intrinsics | K = [[fx, 0, cx], [0, fy, cy], [0, 0, 1]], pixels; skew taken as 0 and said so | |
| Projection function | u = pi(K, X_c) | short form for later lessons |
| Depth Z | distance **along the optical axis**, not along the ray; ray length = Z sqrt(1 + x^2 + y^2) | Depth and NeRF lessons both need this distinction |
| Distortion | k1, k2, k3 radial; p1, p2 tangential; OpenCV order (k1, k2, p1, p2, k3); applied to (x_n, y_n) before K | |
| Two views | camera 1 = left = reference; **X_2 = R X_1 + t**; q_2^T E q_1 = 0 on rays q, E = [t]x R; u2~^T F u1~ = 0, F = K2^-T E K1^-1 | OpenCV and Hartley-Zisserman direction. CS231A notes use the opposite one (point of camera 2 taken into camera 1); a short note warns readers |
| Rectified pair | baseline b > 0 (metres), t = (-b, 0, 0); **d = u1 - u2 >= 0**; Z = f b / d | |
| Unequal principal points | Z = f b / (d + (c2 - c1)); the bracket is Middlebury's `doffs` | |
| Conversion for later lessons | OpenGL-style cameras (Y up, looking along -Z): multiply camera coordinates by diag(1, -1, -1) | one-line table entry. NeRF author must confirm for the code they use |

Reserved: b baseline, d disparity, Z depth, f focal length in pixels, e reprojection residual, delta_d disparity error, delta_Z depth error, H homography, C_w camera centre, cost(u, v, d) matching cost (written out, to avoid a clash). R is always a rotation, never the right view.

## Running example

A 640 x 480 camera with f = 800 px, c = (319.5, 239.5). The corner of a box is at X_c = (0.5, -0.25, 2.0) m, so x = 0.25, y = -0.125 and the pixel is (519.5, 139.5). A second camera sits b = 0.12 m to the right, so f b = 96 px m: depths 2, 4, 8, 16 m give disparities 48, 24, 12, 6 px. The same camera is the one calibrated (true k1 = -0.25, k2 = 0.08). The change to a real pair in section 10 is announced and its symbols mapped.

## Scope and overlap

| Related lesson | Read / status | Decision |
| --- | --- | --- |
| Geometry, Trigonometry & Coordinate Reasoning | sections 4 and 8 read | link similar triangles and passive change of axes; extend from 2D to 3D, do not re-derive |
| Matrix Decompositions | section 5 read | link the SVD and null space; reuse "smallest singular direction solves A h = 0" with one bridge sentence |
| Computer Vision Libraries | section 1 read; section 7 mentions intrinsics after resize | link array order; own the K update here |
| 3D Generation (SDS) | sections 2-3 read | it uses parallel rays; mention perspective only |
| Digital Images (being written) | no file yet | owns resampling, pixel warps and affine transforms. Here: K, the plane-to-image homography, and calling a warp |
| Optical Flow (planned) | table row | shares "aperture problem"; here one sentence, link with "(planned)" |
| Depth & Monocular 3D (planned) | table row | owns learned depth and scale ambiguity in learning; here only "one picture leaves depth free" |
| Visual SLAM (planned) | table row | owns pose from matches, triangulation, RANSAC, bundle adjustment. Here E and F and the eight-point estimate of F; the four (R, t) candidates and outliers are named and routed |
| NeRF & 3DGS (planned) | table row | uses pixel-to-ray and T_wc from section 3 |
| Coordinate Frames, Transformations & Robot State (planned) | catalogue | owns chains of frames and rotation parameterisations; axis-angle gets one sentence |

Topic inventory: no destination note, no blueprint. The one unassigned note shown (bit manipulation) is unrelated. Title retained: scope matches.

## Concept ladder, in reading order

| # | Section and need | Adds | Question that leads on | Core |
| --- | --- | --- | --- | --- |
| 1 | **A photograph loses distance.** Needs nothing. A box corner and a point twice as far, twice as far out, land on one pixel | the task: get distance back | what exactly does a camera do to a point? | yes |
| 2 | **One hole, similar triangles.** Needs similar triangles | pinhole drawing with the real (flipped) and virtual image plane; X/Z; f in mm to f in pixels; perspective facts: size falls as 1/Z, parallel lines meet | the division is awkward to chain with other steps | yes |
| 3 | **Pixels, K and a ray.** Needs 2 | principal point, K, homogeneous coordinates as "the ray through a pixel", back-projection, Z versus ray length, K after crop and resize | the box is described in room coordinates, not the camera's | yes |
| 4 | **Where the camera stands.** Needs 3 and change of axes | R, t, C_w = -R^T t, the 4x4 form, full chain with every number; library check | real pictures do not quite land there: straight edges bow | yes |
| 5 | **The lens bends the picture.** Needs normalised coordinates | radial and tangential terms, barrel and pincushion, order of operations; deeper: undoing it by iteration, and polynomials misbehave outside the fitted area | who tells us f, c, k? | yes |
| 6 | **Calibrate from a flat board.** Needs 4, 5, SVD | board gives known points; homography H ~ K[r1 r2 t]; two conditions per view; nonlinear refinement of all numbers; deeper: closed form (Zhang) | the fit reports 0.27 px. Is that good? | yes |
| 7 | **Read the reprojection error honestly.** Needs 6 | residual = noise + model error on the fitted views; focal length and distance trade off for a near-flat board; test on new views; look for patterns in residuals; repeat with other views | one camera now gives rays, not distances | yes |
| 8 | **Two views: a point becomes a line.** Needs 3, 4 | epipolar plane, line, epipole; cross product as a matrix; E, then F; degrees of freedom; no translation means no E constraint; deeper: eight-point, normalisation, flat-scene failure | searching slanted lines is slow and awkward | yes |
| 9 | **Rectify, then read distance.** Needs 8 | turn both cameras so rows match; H_i = K_new R_i K_i^-1; d = f b / Z; Z^2 error law, exact asymmetric interval, baseline trade-off | everything assumed the match is known | yes |
| 10 | **Find the match.** Needs 9 | window cost, lowest cost wins, window size; four failures: no texture, repetition, hidden pixels, depth edges; left-right check; scoring; real pair | failures are local; neighbours could help | yes |
| 11 | **Neighbours vote, and current systems.** Needs 10 | deeper: path costs with P1, P2; OpenCV SGBM; dated paragraph on learned matchers; active, projected texture in one sentence | links to Depth, SLAM, NeRF | deeper |
| 12 | Practice, further learning, references, recap | | | |

Misconceptions, each met once: t is the camera's position (4); a focal length in millimetres is enough (2-3); a small reprojection error means a good calibration (7); moving the board back and forth without tilting helps (7); an epipolar constraint gives the match (8); F from a flat scene is fine because its residual is small (8); a wider window is always better (10); error in metres is the same at all distances (9); a matcher that leaves holes can be compared on its error rate alone (10).

## Drawings (figure before walk-through; redraw stacked at narrow widths)

1. **Same pixel, two boxes:** top view, one ray through both.
2. **Pinhole anatomy:** side view with hole, real image behind, virtual image in front, X, Z, f, two similar triangles in matching colours.
3. **Image plane to pixel grid:** principal point, axes, one marked pixel centre, the ray through it; Z and ray length both drawn.
4. **Two frames:** world and camera axes in space, C_w and t as different arrows, the box corner once.
5. **Straight grid under k1 < 0, 0, > 0,** computed from the model. Below it: normalise, distort, apply K in that order.
6. **Board views and H:** one board, its corners, the same corners in a rendered picture.
7. **Two calibrations:** residual arrows of the flat set and of the varied set, same scale, beside their errors in f.
8. **Epipolar plane:** two centres, baseline, point, plane, both lines, both epipoles; five depths marked on the right line.
9. **Before and after rectification:** the same matches, slanted lines then rows.
10. **Disparity triangles** seen from above, then depth against disparity with equal 1 px steps marked (computed).
11. **Cost curves** for a textured, a plain and a striped place (computed).
12. **Real pair result maps:** measured disparity, window 3, 11 and 41, path costs, and where each is wrong. Pixels without a measurement hatched.

Colour contract: camera 1 cyan, camera 2 amber, world violet, scene point white with a ring; depth uses one labelled sequential scale; errors use shape as well as colour. No green.

## Labs (models run in the page)

| Lab | Question | Model | Controls | Check already run |
| --- | --- | --- | --- | --- |
| **Dolly** (after 2) | Can zoom replace walking closer? | exact projection of two boxes at different depths | camera distance; focal length | null case: one flat object, where the two do match |
| **Focal valley** (in 7) | Which board pictures can tell f from distance? | one 54-corner board, fixed noise 0.2 px, best pose refitted for the chosen f by Gauss-Newton | board tilt; assumed f | see E2. At 0 degrees the curve is exactly flat; at 45 degrees it is sharp |
| **Epipolar line** (in 8) | What does one left pixel tell you about the right picture? | exact two-camera projection | left pixel (drag or arrow keys); depth of the point; turn of camera 2 | depth moves the match along the line and never off it |
| **Depth error** (in 9) | How far can this pair see? | exact Z(d +- delta) beside the Z^2 approximation | distance; baseline; match error | approximation close at 2 m and visibly off at 16 m (E4) |
| **Matcher** (in 10) | Why did the lowest cost pick the wrong shift? | block matching on a made 9 x 120 strip, near object at 16 px, background at 6 px | background (textured, plain, stripes of period 8); window; inspected pixel | see E6 |

A first version of the focal-valley lab used a line of points seen by a one-row camera. The run showed zero residual for every f at every tilt, so it could not teach the point. It was replaced by the full board.

## Experiments run now (scratch, OpenCV 5.0.0, NumPy 2.4.4, SciPy 1.16.2, scikit-image 0.25.2, Python 3.12.8)

**E1. Calibration sets.** 20 seeds each, corner noise 0.2 px per axis (0.283 px as a combined RMS), scored on 12 new varied views whose poses are refitted. Medians:

| Set | fit RMS px | new-view RMS px | error in f (true 800) | largest |
| --- | --- | --- | --- | --- |
| 12 views, tilt up to 3 deg | 0.273 | 0.468 | 45.9 | 109.0 |
| 12 views, tilt up to 3 deg, distance 0.3-0.8 m | 0.273 | 0.615 | 58.4 | 190.5 |
| 12 views, tilt 27-45 deg, whole image | 0.275 | 0.275 | 0.74 | 2.3 |
| 4 views, tilt 27-45 deg | 0.270 | 0.277 | 1.18 | 5.8 |
| 12 tilted views, small and central | 0.274 | 1.415 | 4.13 | 13.5 |

The fit error cannot tell the five sets apart. The new-view error does not rank f either: the last set has the worst new-view error with a moderate error in f. A likely cause is distortion left undetermined near the edges, but that was not tested; stage 2 must test it (score by distance from the centre, compare k1, k2) or leave the cause out.

**E2. Focal valley.** Best RMS (px) with noise at f = 400, 600, 800, 1000, 1600: tilt 0: 0.27 everywhere; 5: 0.32, 0.29, 0.27, 0.29, 0.56; 20: 2.72, 1.35, 0.27, 1.06, 2.83; 45: 8.84, 3.29, 0.27, 2.12, 5.38. The fitted distance moves in step with f (0.23, 0.45, 0.90 m at f = 400, 800, 1600).

**E3. From-scratch calibration.** Homographies, closed form, then least squares on f, c, k1, k2 and all poses: f = 799.685, 799.403; c = 318.975, 240.705; RMS 0.275491. OpenCV gives the same to the printed digits. The closed form alone, which ignores distortion, gave 775.9 and 758.7. With exactly parallel boards the linear system has three zero singular values instead of one. End to end from **rendered** boards (3 x 3 supersampling, slight blur, noise) with OpenCV's corner finder: corner error 0.05-0.10 px, fit RMS 0.062, f = 800.35, k1 = -0.251.

**E4. Depth error.** Disparity noise sd 0.25 px, f b = 96: half-width of the central 68% is 0.0104, 0.0415, 0.166, 0.666 m at 2, 4, 8, 16 m; Z^2 delta/(f b) gives 0.0104, 0.0417, 0.167, 0.667. For +-1 px at 16 m the exact range is 13.7 to 19.2 m, not symmetric.

**E5. Two views.** Exact matches: distance to the epipolar line below 1e-13 px. With 0.5 px noise, medians over 200 draws on unseen points: 8 matches 4.71 px raw, 2.00 normalised; 20: 1.01, 0.37; 100: 0.50, 0.13. Singular-value ratio s1/s8 at 100 matches: 1.9e5 raw, 35 normalised. **Flat scene, 100 matches: 0.52 px on the fitted points, 7.1 px on points off the plane.** Own rectification: row difference falls from a mean of 30.4 px to 1e-13 px, and depth is recovered to 5e-14 m. Its agreement with `cv2.stereoRectify` still has to be compared; the two may choose different new axes.

**E6. Matching strip,** share wrong by more than 1 px, visible background: textured 0.62 at window 1 and 0 at 3, 5, 9; plain 0.89-0.98 and stripes 0.64-0.76 at every window. Hidden pixels are wrong 70-100% of the time in all of them.

**E7. Real pair** (Middlebury 2014 Motorcycle, quarter size, 500 x 741, 64 disparities, threshold 2 px at this size; 8.8% of measured pixels are hidden in the other view). "Visible" excludes those.

| Method | pixels answered | wrong, all | wrong, visible |
| --- | --- | --- | --- |
| window 1 / 3 / 7 | 1.00 | .761 / .439 / .308 | .742 / .389 / .245 |
| window 11 / 21 / 41 | 1.00 | .264 / .242 / .285 | .198 / .176 / .227 |
| window 11 with left-right check | .80 | .135 | .112 |
| four path costs, window 3, P1 8, P2 60 | 1.00 | .178 | .104 |
| OpenCV SGBM, block 5 | .87 | .064 | .038 |

The check removes 72% of hidden pixels and also 15% of visible ones. In the least textured tenth of visible pixels 65% are wrong, against 11% in the most textured half. Rates at different answer shares are not compared as if equal; the page will also score SGBM and window 11 on the same pixels. Correct SGBM matches have a median disparity error of 0.18-0.23 px in all four distance bands from 2.1 to 5.1 m, while their median depth error grows from 5.8 to 21 mm. The steady disparity error is the measured result; the growth then follows from the formula.

**Choices made after seeing results (to disclose on the page):** P1 and P2 are the best of three pairs tried on this one image, so this is not a tuned-versus-untuned comparison or a benchmark; the lab strip and tilt ranges were chosen because they show the contrast; tilt and distance ranges in E1 are the author's.

## Programmes (public/learn-code/camera-geometry/)

| File | Shows | Data | Time |
| --- | --- | --- | --- |
| `project_point.py` | world to pixel and back, crop and resize, against `cv2.projectPoints` | running example | < 2 s |
| `undistort.py` | distort, undo by iteration, against `cv2.undistortPoints`; where it stops working | made points | < 2 s |
| `calibrate_board.py` | render boards, find corners, homographies, closed form, refinement, against `cv2.calibrateCamera` | rendered boards | < 30 s |
| `calibration_sets.py` | table E1 with new-view test | simulated corners | about 1 min |
| `two_views.py` | E, F, lines, eight-point raw and normalised, flat scene, rectification against `cv2.stereoRectify` | simulated matches | < 15 s |
| `match_real_pair.py` | block matcher, left-right check, path costs, StereoSGBM, scoring by region and distance | Motorcycle pair from scikit-image | about 30 s |

OpenCV 5 notes, both met in runs: `stereoRectify` failed with a flat length-3 T and worked with shape (3, 1); `findChessboardCornersSB` returned an (N, 2) array here, so reshape to (-1, 2). `recoverPose` has several signatures; not used on the page.

## Data and rights

- **Motorcycle pair and disparity:** bundled with installed scikit-image, so no download. Camera values in its docstring (f 994.978, cx 311.193, cy 254.877, offset 31.086, b 193.001 mm) equal Middlebury's calib.txt divided by 4. Neither the dataset page nor the scikit-image licence file states terms for these photographs. **Decision, revised in stage 2:** the Middlebury data page, https://vision.middlebury.edu/stereo/data/, opened by the author on 23 December 2026, says: "We grant permission to use and publish all images and disparity maps on this website." It lists the 2014 data and asks for Scharstein, Hirschmüller, Kitajima, Krathwohl, Nešić, Wang and Westling, GCPR 2014. The page therefore shows both photographs with that credit and link. The programme still loads its input from the reader's scikit-image.
- **Direction checked:** the docstring's worked example pairs left column 10 + d with right column 10. Testing against the pixels, the map belongs to the **left** image and the match is right column u - d: mean grey difference 0.029, against 0.17 for the opposite sign and 0.058 for the docstring's reading. The page states the tested rule.
- Everything else is made by the author and called so. Why not real calibration photographs: none are on this machine. Rendering also gives a known true f, which E1 needs.

## Practice (answers are computed in the check script, not stored here)

1. **Project** a point through a new camera with a turned frame, then find the camera's position.
2. **Repair K** after a crop followed by a resize, and say which pixel convention was used.
3. **Diagnose:** a report gives a low fit error from a board held flat against a wall at several distances. What is undetermined, and which new pictures and which test settle it?
4. **Epipolar line** for a forward-moving camera: find the epipole and the shape of the lines (a case not drawn in the body).
5. **Design a stereo rig:** choose a baseline for a required error at a stated distance, then find the nearest distance the search range still covers.
6. **Read a cost curve** with two equal minima from an unfamiliar scene, and choose a remedy among window, check, camera turn and projected pattern.
7. **Code:** change the matcher's cost so that it survives a brightness change between the views; test it on a pair the learner alters.

Numbers will avoid every value reachable in the labs. The forward-motion case must not appear as a lab state (camera 2's position stays fixed).

## Coverage against the canonical treatments

Hartley & Zisserman contents and chapter 9; CS231A notes 1 and 3; Scharstein & Szeliski.

| Idea | Decision |
| --- | --- |
| Pinhole, K, [R t], F, E, epipoles, normalised eight-point, rectification, matching taxonomy | in |
| Thin lens, aperture, focus | two sentences in 2, linking blur to why real cameras have lenses |
| DLT for the 3x4 matrix from a 3D rig; fails when points share one plane | named in 6 as the older route; the flat board needs Zhang's instead |
| Skew | stated as assumed zero |
| Fisheye and wide-angle models | one sentence: the polynomial here is not meant for them |
| Uncalibrated rectification, projective ambiguity | one sentence in 8: F alone gives no metres |
| Pure rotation, flat scene | in (8) |
| Seven-point, trifocal, auto-calibration, optimal triangulation | out; triangulation routed to SLAM |
| Rolling shutter | one sentence in 7 as a cause of patterned residuals |

## Claim ledger (accessed 23 December 2026)

| Claim | Source read | Status |
| --- | --- | --- |
| Pinhole by similar triangles, homogeneous form, 5 + 6 = 11 parameters, planar points degenerate for the DLT, radial distortion types | CS231A notes 1, https://web.stanford.edu/class/cs231a/course_notes/01-camera-models.pdf | read in full except the end |
| E and F, eight-point, normalisation (centroid, mean square distance 2), rectification; opposite (R, t) direction | CS231A notes 3, .../03-epipolar-geometry.pdf | read from the epipolar section on |
| x'^T F x = 0, rank 2, 7 degrees of freedom, l' = F x, epipoles; pure translation gives F = [e']x | Hartley & Zisserman sample chapter 9, https://www.robots.ox.ac.uk/~vgg/hzbook/ | sections 9.2-9.3 read |
| Flat-board calibration: at least 3 views in general, 2 with zero skew; a second **parallel** board adds nothing; closed form then maximum likelihood | Zhang, MSR-TR-98-71, sections 3-4 (Northwestern copy) | read |
| Normalisation makes the eight-point method competitive | Hartley 1997 | abstract read only; cited for its abstract, with the steps credited to CS231A notes 3 |
| `calibrateCamera` returns overall RMS reprojection error; stereo R, T take camera 1 points to camera 2; flat target needed without a starting K; non-monotonic distortion is a failed calibration | OpenCV 5.x header calib.hpp (GitHub) | saved header read: overall RMS at line 645, stereo R, T at 874-881, planar patterns only 556, monotonic distortion 226-231 |
| Distortion coefficient order; coefficients do not depend on resolution; f and c scale with the image | OpenCV 5.x headers calib.hpp and 3d.hpp | saved headers read (calib.hpp 279, 282) |
| Q matrix, disparities stored times 16, P1 and P2 meaning, P2 > P1, range divisible by 16 | OpenCV 5.x header stereo.hpp | saved header read (254, 378-386, 447-452) |
| Fit residuals do not give the full quality of a calibration | Hagemann et al., arXiv 2107.13484 (ar5iv) | the passages on residuals and test-set errors read |
| Tilt near 45 degrees, close views, cover the edges, look for patterns, compare two halves | mrcal "How to calibrate", https://mrcal.secretsauce.net/how-to-calibrate.html | page text read |
| Four steps of stereo matching; textureless, occluded and edge regions scored separately; bad-pixel share | Scharstein & Szeliski 2002, https://vision.middlebury.edu/stereo/taxonomy-IJCV.pdf | sections 3 and 5 in part |
| P1 for steps of one, larger P2 for jumps, path recursion, left-right check, occluded versus mismatched | Hirschmueller 2008 (cvlibs copy) | sections 2.2-2.6 in part |
| Z = b f / (d + doffs) | https://vision.middlebury.edu/stereo/data/scenes2014/ and the Motorcycle-perfect calib.txt | read |
| Depth error grows with the square of distance in a sold stereo camera | RealSense tuning page, https://dev.realsenseai.com/?p=41439 | read; not cited in the lesson, which derives the rule |
| Learned matcher trained on about 1 million synthetic pairs, aimed at unseen scenes | FoundationStereo, arXiv 2501.09898 v4, CVPR 2025 | abstract only; cite nothing beyond it, date it |

The depth-error law is derived on the page (delta_Z is about Z^2 delta_d / (f b)) and checked by E4, so it does not rest on a citation.

**Further learning:** the Columbia videos and Szeliski were dropped because they were not read. Kept: CS231A notes; Hartley & Zisserman chapter 9; mrcal guide.

## Opening bridge and endings

- **Opening:** a photograph shows a parcel at pixel (519.5, 139.5). A robot arm needs metres. The picture gives a direction; two pictures from known places give a distance.
- **Ending links:** Depth Estimation & Monocular 3D Understanding (planned): distance from one picture, where scale must be learned. Visual SLAM & Visual Odometry (planned): the camera's own motion when nobody measured it. 3D Vision (NeRF & 3D Gaussian Splatting) (planned): the same K, T_wc and rays used to draw new views. Optical Flow & Video Understanding (planned): matches that may move in any direction.

## Terms and symbols introduced (for nlpcv-terms.md)

pinhole model; focal length in pixels f; principal point (cx, cy); intrinsics K; extrinsics R, t (X_c = R X_w + t); camera centre C_w = -R^T t; pose T_wc; camera frame (X right, Y down, Z forward); normalised coordinates (x_n, y_n); homogeneous coordinates (tilde); back-projection and ray; depth Z versus ray length; distortion k1, k2, k3, p1, p2; homography H; reprojection error e; epipolar plane, line, epipole; essential matrix E; fundamental matrix F; rectification; baseline b; disparity d = u1 - u2; occluded pixel; matching cost cost(u, v, d); block matching; left-right check; P1, P2.

## Open points sent to the design reviewer (all answered in design-review.md)

1. Pixel centres at whole numbers: confirm with Digital Images.
2. Eight-point estimation sits here as a deeper branch; SLAM keeps RANSAC, pose from E and triangulation. Confirm the split.
3. Section 11's from-scratch path costs go slightly past "block matching and its failures". Kept as a deeper branch because it answers the failures directly; it can be cut to the library route.
4. Photographs of the real pair are not shown, for the rights reason above.
