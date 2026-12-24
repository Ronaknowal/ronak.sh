# Camera Geometry, Calibration & Stereo Vision: review record

## Author record

23 December 2026. New lesson, revision 1, written after the design review; not an independent review. The nine required
design changes and where each was resolved are in the table at the top of `research.md`.

**Scope.** One camera (pinhole, pixels, K, R and t, lens), calibration from a flat board and how to read its error, two
views (E, F, rectification), disparity and depth error, block matching and its failures, and path costs as a deeper
section. Pose from matches, triangulation and RANSAC are left to Visual SLAM; learned depth to Depth Estimation; warping
a picture to Digital Images. Pixel coordinates follow the module rule (index coordinates, u = x - 0.5).

**Built.** 11 sections, 14 drawings, five labs, a viewer for six matching methods on a real pair, 10 programs, 7 practice
tasks. Files are listed with their hashes in `ledger-row-proposal.json`.

**Programs.** All ran locally (Python 3.12.8, OpenCV 5.0.0, NumPy 2.4.4, SciPy 1.16.2, scikit-image 0.25.2). The saved
outputs are what they printed. `stereo_rig.py` was run again after a renaming of variables and printed the same text.
Practice answers are recomputed by `practice_checks.py`. The page's JavaScript models agree with the programs on the
epipolar line, its points and the strip table.

**Independent anchors.** `cv2.projectPoints`, `cv2.undistortPoints`, `cv2.calibrateCamera`, `cv2.stereoRectify` and OpenCV's
rectification map agree with the lesson's own code to the digits given in the outputs.

**Browser checks.** The final build was loaded at 390, 768 and 1280 px, each with a 16 px and a real 32 px default font. In
all six views there was no console error, page overflow, scrolling equation, mid-word break, raw markup, or label that was
clipped, crossed or overlapping. Every state of every lab (2,366 each time) was swept at 390 px with 32 px, 768 px with 32 px
and 1280 px with 16 px, with no finding in a lab. After the 390 px sweep only a frame line in the focal lab, the outline of picture 2
in the epipolar drawing, labels in the pinhole drawing and some sentences changed; after the other two sweeps only the pinhole labels and four sentences. The sweeps were not repeated, the six page
views were. The largest distance from a control to what it changes is 778 of 844 px (390 px, 32 px font). All drawings were
looked at at 390 and 768 px (32 px font) and at 1280 px (16 px).

**Text checks.** The page was read in full. The process-word scan found nothing in learner text. Practice setups and answers
were searched for in the body, the outputs and the lab readouts of every state; none was given away. The comma scan of the
changed files is clean. `npm run check:content` passed; in this repository it covers the articles, not the lessons.

**Limits.**

- All calibration results are simulated: one camera, one lens, a 9 x 6 board, corner noise 0.2 px, 20 repeats per set. No
  real calibration photographs were available on this machine.
- Matching errors come from one real pair. Six windows and nine path settings were tried on it, and the page says so.
- `calibration_sets.py` uses the lens model that made the pictures. A real lens can differ from it.
- Hartley 1997 and FoundationStereo are cited for their abstracts only; the Hartley and Zisserman book for its sample
  chapter. Hirschmüller and the taxonomy were read in part, in the sections cited.
- Links to Digital Images, Depth Estimation, Visual SLAM, 3D Vision and Optical Flow are marked "(planned)". The marks need
  removing when those lessons are published.

## Closure (round 1)

23 December 2026. Independent reviewer; no lesson file was edited. **Verdict: NOT ACCEPTED, three blocking defects.** All are text fixes.

### Blocking

1. **The first-pass route skips section 8** (`camera-geometry.jsx`, opening "route": "sections 1–4, the start of 5 and 6, then 7, 9 and 10").
   Section 9 opens with "every epipolar line would be a row" and uses camera 2's R and t in R_2 = R_1 R^T. All of these are taught
   only in section 8, which the design's ladder marks as core. Fix: send the first pass through section 8 up to "The same fact as
   an equation", then 9 and 10.
2. **Practice 2 gives half its answer away and does not test the crop.** f = 400, c_x = 159.5 and the ray's 0.25 for column 259.5 are
   the half-size result already worked in section 3 and printed by `project_point.py`. The crop is also centred, so "take the
   middle of the small picture" gives the right c without the crop rule. Fix: an off-centre crop and a scale whose
   answers differ from f = 400, c = (159.5, 119.5) and 0.25. Update the solution and `practice_checks.py`.
3. **Section 10, "from 0.33 to 0.22 pixels".** The unrounded median is 0.21467, so it rounds to 0.21 (0.215 in the output was
   rounded a second time). Fix: 0.21, or 0.328 to 0.215.

### Minor

- Section 9's check asks for fb = 96, half a pixel, at 4 m and 12 m. The lab just above starts at fb = 96 and ½ px, so moving one
  slider prints both answers (±0.08 and ±0.75). Use another fb or match error.
- Section 7, "At 5° the wrong values fit almost as well": in the lab f = 1600 gives 0.53 px against 0.28. Say "nearby wrong values".
- Section 11 table caption: "the lowest in each row is chosen" is false for the own-cost rows. Say "the lowest total".
- Disparity drawing: d and the top triangle's base b − d and height Z − f, which the text uses, are not marked.
- DepthLab starts at 8 m, where both ranges are hidden behind the point. A start near 16 m shows the effect at once.
- FocalLab at about 45° and 400 px: the marker touches the tick label "10".
- LineLab offers pixels A, B and C, but the drawing does not name the marked one.
- "(planned)" on the Digital Images links: that lesson now has a manifest entry. Remove the mark when it is published.

### Checked

- **Mathematics** reworked by hand or in code: projection, K, resize and crop, frames, distortion (contraction 26, turning radius 1.155), Zhang's
  conditions, E and F, epipole, rectification, both signs of the principal-point difference, disparity, the squared rule, and the path-cost
  table. No sign, frame or unit error. The pixel rule holds in text, comments, programs, drawings and labs.
- **Programs.** All nine runnable programs reproduce their saved output; the files written by `--save` are byte-identical. Practice answers recomputed
  and correct. Except for defect 2, no practice answer was found in the body, drawings, labs, outputs or README.
- **Labs.** 2,366 states at each of 390 px / 32 px font, 768 / 32 and 1280 / 16: no console error, overflow, clipped or crossed label
  reported. JavaScript models match the programs. Every drawing and extreme lab states were looked at at the three sizes.
- **Control distance.** By the rule (gap to the nearest edge) the largest is 751 of 844 px at 390 and 818 of 1024 px at 768, both for the
  method menu to the first map. Within the rule; the author's 778 px is also within it.
- **Sources.** The Middlebury data page says "We grant permission to use and publish all images and disparity maps on this website" and
  asks for the GCPR 2014 paper; the page complies. Hartley and FoundationStereo are used only for abstract-level claims. The Hagemann
  claim is in the paper's text, not its abstract; the author's saved text has it.
- **Design review.** All nine required changes are on the page. The eleven sections form one path; only the route note breaks it.
- **Ledger.** All 47 hashes match. No topic source is newer than the build (17:34).

Not checked: the lesson with a screen reader or a real learner; live copies of Zhang, Hirschmüller, the taxonomy, mrcal and the OpenCV headers
(only parts of the author's saved copies were looked at). Evidence: scratchpad `closure/camreview/` (sweep.log, L-*.png, F-*.png).

## Corrections (closure round 1)

23 December 2026, the author. Every finding was checked and found right; none was rejected.

**Blocking**

1. **Route.** Now sections 1-7 without the parts marked "deeper", section 8 up to "The same fact as an equation", then 9 and 10.
   The route was walked again and four more gaps were closed. (a) In section 6 the core result about the square size, which
   section 8 relies on, stood under the "Deeper" heading; it now has its own heading, "Calibrate a camera whose numbers we know".
   (b) Its singular values are marked as deeper, and its text no longer needs the closed form. (c) RMS is defined in section 7, and
   the 0.283 px is explained. (d) The method menu in section 10 offers path costs and StereoSGBM; the text says that these belong
   to section 11.
2. **Practice 2.** Now f = 1100, a 900 x 600 region from column 300, row 120, shrunk to 540 x 360. Answers: f = 660, c = (203.5, 215.5),
   ray (0.35, -0.15, 1), then f_y = 990 and c_y = 323.5. The middle of the small picture is (269.5, 179.5), so the shortcut now fails, and
   the solution says why. `practice_checks.py` recomputes all of them. The numbers were searched for in the body, the readouts of
   all lab states, the component and model files, every program, output and data file, and the README. The few hits are
   unrelated values (for example, a match at column 660.5 in the line lab).
3. **0.33 to 0.21 pixels.** Every printed output value ending in 5 was compared with the page's numbers one digit shorter; this was
   the only number rounded twice.

**Minor.** Section 9's check uses fb = 150 and a quarter of a pixel, which the lab cannot be set to (0.04 m and 0.38 m). Section 7 says "nearby
wrong values". The section 11 caption says that each pixel takes the shift with its lowest total. The disparity drawing marks Z - f
and shades the small triangle; a strip under it divides b into d and b - d. DepthLab starts at 16 m. FocalLab's tick labels stand
clear of the marker. LineLab writes A, B or C beside the pixel and in the readout. The "(planned)" marks were left to the
coordinator, as asked.

**Checks.** Fresh build on port 7306. All six labs were swept in all 2,366 states at 390 px / 32 px font, 768 / 32 and 1280 / 16: no console
error, page overflow, scrolling equation, mid-word break, or clipped, crossed or overlapping label. Largest control distance 778 of 844 px.
The disparity drawing and the focal, line and depth labs were looked at at the three sizes, also in these states: FocalLab at 40, 45 and
50 degrees with 400 px, LineLab with B and C, DepthLab at 20 m with the shortest baseline and 1 px. The comma scan is clean.
Evidence: scratchpad `camgeo/r1/`. No program changed, so none was rerun except `practice_checks.py`.

## Closure recheck (round 2)

**Verdict: ACCEPT.** Scope: the round 1 findings, regressions and new text. Checked on a fresh build (port 7322) of the current source.

- **First-pass route (was blocking): fixed.** Walked in order: sections 1–7 without the deeper parts, section 8 up to “The same fact as an
  equation”, 9, 10, then practice 1, 2, 3 and 5. R and t between the cameras, the epipolar line, baseline and disparity are now all met before
  section 9 uses them. The board program has its own heading, so skipping “Deeper: the first estimate in closed form” no longer skips it.
  RMS is defined at the start of section 7. Practice 1, 2, 3 and 5 need nothing outside the route. All in-page links on the page (31) have a
  target, and no other topic file links to an anchor of this lesson.
- **Practice 2 (was blocking): fixed.** Reworked by hand and with `practice_checks.py`: crop c = (339.5, 359.5); f = 660,
  c = (203.5, 215.5); ray (0.35, −0.15, 1); squeezed copy f_y = 990, c_y = 323.5. The answer is no longer the middle of the picture
  (269.5, 179.5), so the shortcut fails. None of the matrix answers appears in the body, programmes, outputs, README or lab readouts.
- **0.21 px (was blocking): fixed**; the unrounded median from round 1 is 0.21467.
- **Section 9 check: correct** (25/150 × 0.25 = 0.042 m; 225/150 × 0.25 = 0.375 m). The depth lab moves fb in steps of 48, so it cannot be
  set to 150. Single values such as ±0.38 m do occur in other states, for other set-ups.
- **Drawings and labs.** Looked at the disparity drawing and the depth, focal and line labs at 390 px / 32 px font, 768 / 32 and 1280 / 16.
  Z − f, the shaded small triangle and the strip b = d + (b − d) agree with the text; the 400 px marker is clear of its tick label; A, B and C
  are named beside the pixel. All 2,366 states swept at the first two sizes and at 1280 / 16: no console error, overflow, or clipped or
  overlapping label. Largest gap from a control to the nearest changed drawing: 751 of 844 px, 818 of 1024, 173 of 900.
- **Files.** All 47 hashes in the ledger proposal match the files; the build is newer than every lesson source; the comma scan is clean.

Not repeated: the programme runs, because programmes and models are unchanged since round 1. Left for the coordinator, as the author says:
the “(planned)” marks beside links to lessons that are not published yet.

## After acceptance: photo credit style (coordinator, 24 December 2026)

The credit under the stereo photographs used `<Prose className="cg-caption-note">`, but `Prose` ignores `className`, so it showed at body size. It is now a plain paragraph with that class. No wording changed. To be looked at in the browser with the Visual SLAM integration build.
