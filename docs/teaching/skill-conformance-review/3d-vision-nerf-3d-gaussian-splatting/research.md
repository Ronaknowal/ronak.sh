# 3D Vision (NeRF & 3D Gaussian Splatting): design record

Topic id `3d-vision-nerf-3d-gaussian-splatting`, short name `nerf`, port 7341, build dir `dist-nerf`. New lesson, revision 1. Author record, not an independent review. Stage 1 (design) written 23 December 2026; stage 2 (build) decisions below, same date, written **before** any stage-2 run. Where the two differ, stage 2 holds.

## A. Design review: what was done with each item

| Item | Decision |
| --- | --- |
| 1 Two causes of a wrong shape | Accepted. Section 5 shows them in order: too few views (the fitted grid, one colour per place, more pictures repair it); then paint that changes with direction (the drum, a look-up table and not a trained NeRF, more pictures never make it impossible). NeRF++ gives the trained version: 50 pictures, 25.4 dB training, 10.7 dB new view |
| 2 Ten sections, shortest route 1 to 7, 9, 10 | Accepted as listed in the review |
| 3 Twelve drawings, three labs, one viewer | Accepted. Drawings 4, 5, 7 and 13 dropped; one steps figure replaces 4 and 5 |
| 4 Same rule only as arithmetic | Accepted. Three differences stand together in section 7, with 92% and 39% |
| 5 Shadow and order | Accepted. Failure shown at (0.4, 1), width 0.3. StopThePop reopened: it says the sort uses the *view-space z-coordinate* of each mean, and that popping comes from camera rotation. C16 corrected |
| 6 What the floor plan leaves out | Accepted, one sentence in each of sections 1, 4, 7, 9, 10 |
| 7 Pose error | Accepted. Two draws on each of two scenes, each with its actual error in degrees and pixels; no alignment |
| 8 Nearest-picture baseline in every table | Accepted. "Eight or fewer" is gone |
| 9 Distance trial | Dropped. The half-circle run reports the gain over copying inside and outside |
| 10 New test views | Accepted, see the plan |
| 11 At most 15 runs | Accepted, see the plan |
| 12 Speed from one paper | Accepted |
| 13 Reread sources | Done on 23 December 2026, passages listed in C |
| Smaller corrections | All accepted |

No finding was judged wrong.

## B. Run plan, fixed on 23 December 2026 before the first stage-2 run

**Scenes.** Scene 1 is the stage-1 floor plan. Scene 2 is new and has never been fitted: disc (0.5, -0.4) radius 0.38; box (-0.6, -0.3) half sizes 0.28 and 0.38 turned -0.4; disc (-0.3, 0.65) radius 0.2; thin box (0.55, 0.6) half sizes 0.4 and 0.06 turned 0.7; other colours and stripe counts.

**Views.** Training pictures sit at equal angles on the circle of radius 3. Test views: 24 angles drawn uniformly, seed 20261223 + scene number. They replace the 24 regular views that stage 1 scored. No validation views are needed, because nothing is left to choose: every setting comes from stage 1 (scene 1 only). Each fit is scored on the test views once. The drum's direction weight 0.3 was picked in stage 1 after seeing scores on the old views; the page says so.

**Settings.** Grid 64 x 64 cells, 300 steps of 512 rays, Adam 0.1, 64 random places per ray in fitting and 192 even places in scoring, seed 0. Splats: 30 to start, 800 steps of 8 pictures, check every 50 steps from 100 to 450, slope limit 0.0002, seed 0. One processor thread.

| Run | Fits |
| --- | --- |
| R1 grid, 4 and 16 pictures, scenes 1 and 2 | 4 |
| Spare, used for the viewer: grid, 48 pictures, scene 1 | 1 |
| R2 grid, 16 pictures on half the circle, scenes 1 and 2; test views split into inside and outside | 2 |
| R3 splats, 16 pictures, with and without control, scenes 1 and 2 | 4 |
| R4 splats with control, every camera turned by a random angle with standard deviation 1 degree, draws 1 and 2 on scenes 1 and 2, no alignment before scoring | 4 |

Total 15. Outside this budget: ten one-line encoding fits (L = 0, 2, 4, 6, 10, seeds 0 and 1), run once, both seeds printed. A baseline (nearest training picture, by angle) is scored on the same views everywhere. If the scenes disagree, both are printed and the sentence follows the data.

## C. Passages reread at the source, 23 December 2026

- NeRF: 5 MB of weights; 640k rays and 256 questions a ray, 150 to 200 million a picture, about 30 seconds on a V100; 1 to 2 days of fitting on one V100.
- 3DGS: A6000 for all but Mip-NeRF360 (four A100 for 12 hours, counted as 48 hours); at 30,000 steps 41 min 33 s, 134 pictures a second, 734 MB.
- NeRF++ figure 2: a sphere, 25.4 dB on a training view and 10.7 on a test view.
- Nerfbusters: 17.00 for Nerfacto, 25.98 for the reference model fitted to both walks; scored where the training views also saw the place.
- StopThePop: one sort by view-space z of each mean; sudden colour changes during camera rotation.
- FreeNeRF: walls and floaters close to the camera, mostly from regions that few views share. Ref-NeRF: shine imitated by lights inside the object, giving foggy shells. Nerfies: fails under topological change; people do not stay completely still.
- NeRF code: `(i-W*.5)/focal`, no half pixel, Y up, looking along -Z. gsplat: `rasterization(means, quats, scales, opacities, colors, viewmats, Ks, width, height)`, world-to-camera matrices, quaternion w first.
- nerfstudio: poses from COLMAP, overlapping and sharp pictures, and a separate walk for evaluation is supported.
- glTF `KHR_gaussian_splatting`: "Complete, Ratified"; one sorting method, by the length of the vector to the camera.
- Matterport, 10 July 2020: blurring treated family members' photographs on a wall unequally; removed from the app.
- AnySplat (v2, 15 September 2025), limits: skies, highlights, thin structures, changing light, moving scenes. Its own table: with few pictures it is close to fitting splats per scene, not far ahead. Depth Anything 3 (13 November 2025): held-out frames every 8 views over about 300. Survey 2604.14025 v2 (10 October 2026): sections 7.1 to 7.6 name benchmark rigour, efficiency, scalable scenes as open.

## D. Results of the 15 fits (24 December 2026, once each, no fit left out)

Printed in `public/learn-code/nerf/fit_grid.py.stdout.txt`, `fit_splats.py.stdout.txt` and `encode_line.py.stdout.txt`; every per-view value is in the JSON files beside them.

- Few pictures: with 4, the fit gains 0.4 and 0.2 dB over copying; with 16, 5.7 and 3.7 dB.
- Half circle: the fit falls by 5.2 and 8.1 dB outside, but its gain over copying does not shrink clearly (4.9 to 6.9 on scene 1, 4.8 to 4.5 on scene 2). The page prints both and does not claim that the fit fails there.
- Poses: "every fit lost several decibels" holds (2.9 to 5.0 dB). The two draws have RMS 0.61 and 0.94 degrees and are the same on both scenes, so they are two draws, not four.
- Control: +2.6 and +1.7 dB with over four times as many splats. The count is confounded; the page says so.
- Test view 13 of scene 1 lies 0.007 degrees from a training place with 16 or 48 pictures, so copying is exact there. It was drawn at random and is kept; section 9 says so.
- Change after the runs: `fit_grid.py` wrote the word Infinity for that view's copying score, which is not valid JSON. It now writes null, and the same replacement was made in the three saved files. No fit was repeated, no printed number changed.

## E. Plan for the first closure round (written 24 December 2026, 04:52, before the runs)

- Baseline: `floor_plan.py` also scores a mix of the two nearest training pictures, weighted by closeness in angle, and the half-and-half mix of the opening drawing. No setting, no choice.
- Spread between starts: two more starts (seeds 1 and 2; seed s sets the first cells, s + 100 the chosen rays and places) for the grid fits with 4 and 16 pictures on both plans. Eight fits, everything else as before, one queue job. All eight are printed, whatever they show, beside start 0. The other fits keep one start and the page says so.

Results, 24 December 2026. Mix of the two nearest: 11.9, 16.3, 21.1 dB (plan 1; 4, 16, 48 pictures) and 12.6, 16.3, 21.0 (plan 2); half circle outside 11.1 and 10.1. Test scores of starts 0, 1, 2: plan 1 with 4 pictures 11.28, 11.21, 11.25; with 16 20.92, 20.95, 20.72; plan 2 with 4 11.46, 11.41, 11.47; with 16 18.75, 18.67, 18.78. Every start loses to the mix with 4 pictures and beats it with 16. The stage-1 choice of copying as the only baseline was too weak.

---

# Stage 1 record

**Title:** kept. It names exactly the two methods taught, and the id and its alias stay valid.

## 1. Scope and overlap

**The lesson answers one question:** twenty photographs were taken from known places. What would the camera have seen from a place where nobody stood, and how far can that answer be trusted?

**The device that carries it:** a floor plan seen by cameras whose pictures are one row of pixels. Every ray, shape and picture can then be drawn on the page and computed in seconds on the processor. A real picture is many such rows with one more axis. MIT's *Foundations of Computer Vision* teaches the subject the same way ("Flatland"); our scene, numbers and drawings are our own.

| Lesson | Status in the manifest | It owns | What we do |
| --- | --- | --- | --- |
| Camera Geometry, Calibration & Stereo Vision | in manifest, accepted | K, pose T_wc, pixel to ray, depth Z against ray length, half-pixel rule | One reminder each, linked to its sections 3 and 4. It asked us to confirm the axis flip: done, claim C6 |
| 3D Generation (Text-to-3D, Score Distillation Sampling) | in manifest | Its section 3 gives pixel = sum of T_i o_i g_i with one worked ray, "one picture does not fix depth", and names meshes, voxels, fields, Gaussians | Recall in two sentences with a link. We add what it leaves out: where o = 1 - exp(-density x length) comes from, the limit of small steps, expected depth, fitting to photographs, real splats. No text-to-3D |
| Depth Estimation & Monocular 3D Understanding | in manifest | Depth from one picture, learned priors, scale ambiguity | Topic note followed: scene representations and rendering here, depth estimation there. Link only |
| Visual SLAM & Visual Odometry | in manifest | Finding the poses | Poses are given here. We show what a wrong pose does, then link |
| Super-Resolution & Image Restoration | in manifest, under correction | PSNR, SSIM | One sentence: PSNR is squared error in decibels, higher is closer, and 6 dB halves the root-mean-square error. Peak 1, three channels, all pixels printed beside it |
| Positional Encodings (Sinusoidal, Learned, RoPE, ALiBi) | in manifest | Sines and cosines of a position in a sequence | Same formula, different job: here it lets a smooth network draw sharp detail. Link both ways |
| Optical Flow & Video Understanding | in manifest | Motion between pictures | Named under moving things |
| Digital Images, Sampling, Color & Geometric Transforms | in manifest | (u, v), averaging before shrinking | Link where pictures at another distance alias |

Lessons in the manifest may still be under construction, so links carry no anchor unless nlpcv-terms.md or an ACCEPT allows it.

**Topic note (1 open entry, 23 December 2026):** adopted unchanged. No blueprint exists in the catalogue; this file serves as the brief.

**Left out, with reasons:** turning a field into a mesh (one sentence and a link to 3D Generation, which names the extra step); hash grids, tensor factorisation (one line: "a stored grid instead of a network"); derivation of spherical harmonics (stated as "a few numbers that let colour change with direction"); editing, relighting, physics.

## 2. Prerequisites (exact catalogue titles)

- Required: **Camera Geometry, Calibration & Stereo Vision**; **Backpropagation & Automatic Differentiation**.
- Helpful: **3D Generation (Text-to-3D, Score Distillation Sampling)**, section 3 only; **Positional Encodings (Sinusoidal, Learned, RoPE, ALiBi)**; **Matrix Calculus & Jacobians** (for the projected ellipse); **Probability Distributions & Bayes' Theorem** (variance, exponential).

## 3. The running example

- **Floor plan.** X right, Z up the page, 3 by 3 units. Four solid shapes with striped paint: a large red disc, a blue box, a small yellow disc, a thin violet bar. Known light grey background. Lengths are called *units*, never metres, until section 10 explains why.
- **Cameras.** W = 64 pixels in one row, f = 64, c = 31.5, placed on a circle of radius 3 and looking at the middle.
- **Judging.** 24 further views on the same circle, 0.37 of a gap past regular places. They are never used in fitting.
- **Hand ray** (section 3) and **hand splat** (section 8) are separate small cases, announced as such.

## 4. Concept ladder, in reading order (stage 2 uses the ten sections of the design review)

| # | Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 | **The view nobody took** | pixel is a ray | Three rows of pixels from known places, a gap, and the wanted row between them. First answer: copy the nearest picture. It scores 14.9 dB with 16 pictures, and it is the number to beat all lesson. Mixing two pictures doubles every edge. So build the scene, then photograph it | What must a scene be, so that a program can adjust it? |
| 2 | **A scene you can ask** | 1 | A function: give it a place, get a density and a colour. Two ways to hold one: numbers on a grid, or a network's weights. Why fog and not walls: move a hard wall slightly and most pixels do not change, so there is no slope to follow; thin fog changes a little everywhere | What colour does a ray through fog bring back? |
| 3 | **One ray, by hand** | 2 | Four pieces. Density times a very short length is the chance to stop there. Many short lengths give exp(-density x length). Then o_i, T_i, w_i, pixel, leftover for the background, mean distance, median distance | Real fog is not made of four even pieces. What if it changes smoothly? |
| 4 | **Smaller steps, and steps where they matter** | 3 | Cutting an even piece changes nothing in the pixel. For uneven fog the sum becomes an integral. Too few steps miss a thin post. Random places inside each step. Coarse weights choose where to look again (8 samples by hand) | The scene is still unknown. How do pictures shape it? |
| 5 | **Fit the scene to the pictures** | 3, 4, chain rule | Guess, render, compare, push the error back through the weights. One slope by hand. Our grid fitted to 16 pictures: snapshots, held-out row, comparison with the nearest picture | The training pictures fit almost perfectly. Does that prove the shapes? |
| 6 | **A perfect fit with the wrong shape** | 5 | A bare drum whose paint may change with the viewing direction explains every training picture exactly. Held-out views expose it. More pictures remove wrong scenes, because one place must suit many directions. Fewer pictures give a better training score and a worse new view | Our grid can hold sharp detail. A network cannot at first. Why? |
| 7 | **Why a plain network blurs** | 2, 5 | One line, 64 samples, a slow wave then stripes. Plain input: stripes missing. Sines and cosines of the position: stripes appear. Too many: a perfect fit at the samples and nonsense between them. Then the NeRF network as a drawing: place in, density out; direction joins late and only changes colour | Asking a network millions of times per picture is slow. Can we store the scene as things and draw only those? |
| 8 | **Draw blobs instead of asking points** | 3, Jacobian | A splat: centre, two widths, a turn, opacity, colour. Its shadow in the picture by hand. Sort near to far, then **the same rule** T_i o_i g_i. Wrong order gives a wrong pixel. In 3D: ellipsoid to ellipse, three widths, four numbers for the turn | Where do the splats come from, and how many? |
| 9 | **Add, split and remove** | 8, 5 | Start from the SLAM points or at random. A slope on the picture position says "something is missing here". Small splat: copy. Large splat: two smaller ones. Nearly clear: remove. Run with and without | Two methods, one blending rule. What really differs? |
| 10 | **Two methods side by side, and an honest test** | 6-9 | What is stored; why drawing differs in speed; a dated table from one paper; held-out views taken from the same walk are easy; scale is free (all lengths times 2.5 changes no pixel) | When does all this go wrong? |
| 11 | **When it breaks** | all | Wrong poses, few views, shiny and clear things, movement, changing light, floaters: for each the symptom, a check, a repair. Then December 2026 in half a page, and privacy when the place is real | |

**Core route:** 1, 2, 3, 5, 6, 8, 10, 11. **Deeper, marked:** the limit derivation and second-pass sampling in 4, the slope by hand in 5, the kernel reason in 7, the Jacobian derivation in 8, the thresholds in 9.

**Why this order.** The ray comes before fitting because the slope passes through it. The wrong shape comes before networks, since it holds for every representation. Position encoding comes after a scene has already been fitted on a grid, so the reader sees that it repairs networks and is not part of rendering. Splats follow the ray, so "same rule" is a discovery and not a claim.

## 5. Worked numbers fixed for the page

**Hand ray.** Lengths 1, 0.5, 0.5, 1 starting at distance 1; densities 0.2 (mist), 0 (gap), 2 (post), 6 (wall); grey levels 0.9, any, 0.8, 0.2.

| Piece | o | arrives, T | weight w = T o |
| --- | --- | --- | --- |
| mist | 0.1813 | 1 | 0.1813 |
| gap | 0 | 0.8187 | 0 |
| post | 0.6321 | 0.8187 | 0.5175 |
| wall | 0.9975 | 0.3012 | 0.3004 |

Pixel 0.637; weights add to 0.9993; 0.0007 goes to the background. The opacity 1 - e^-1 = 0.632 for density 2 over half a unit shows that "twice the density" is not "twice the opacity".
**Cutting pieces:** the pixel is 0.63726 for 1, 2, 10 or 1,000 cuts. The mean distance taken at piece centres is 2.749, 2.663, 2.625, 2.624. So the colour is exact for even pieces, and the usual depth is not. This is a point the common treatment skips.
**Mean distance is not a surface:** 2.62 is a mixture of mist, post and wall. The median lies in the post. The page draws both.

**Uneven fog.** Density 8 exp(-((r - 2.6)/0.08)^2) from 1 to 4, read at step centres. Exact stopped share 0.678. With 4, 8, 16, 32, 64 steps: 0.000, 0.596, 0.778, 0.678, 0.678.
**Second pass by hand.** Shares of the four weights 0.181, 0, 0.518, 0.301; eight evenly spaced draws land at 1.34, 2.51, 2.63, 2.75, 2.87, 2.99, 3.38, 3.79: five in the post, none in the gap.

**Hand splat.** Centre (X, Z) = (0.5, 4) in the camera frame, widths 0.5 and 0.1. u = 64 x 0.5/4 + 31.5 = 39.5. Slopes of u: 64/4 = 16 per unit of X, -64 x 0.5/16 = -2 per unit of Z. Long side across the view: width sqrt(8^2 + 0.2^2) = 8.00 px. Long side along the view: sqrt(1.6^2 + 1^2) = 1.89 px. Projecting 400,000 points drawn from the blob gives 8.01 and 1.96. **Where the straight-line shadow fails:** a round splat of width 0.3 at (1, 1) gives 27 px by the formula. The projected points are not a Gaussian there (middle 68% spans 58 px, off centre).

**Two splats.** A near: middle 31.5, width 4, peak 0.6, grey 0.9. B far: middle 37.5, width 8, peak 0.8, grey 0.2. Background 0.92. At u = 35.5: o_A = 0.364, o_B = 0.775; right order 0.558, reversed 0.360. At u = 45.5, where A has faded, 0.571 both ways: the null case.

**Difference from fog to state plainly.** In fog, opacity grows with the length of the path. A splat's peak opacity is one stored number, the same seen along its long side or across it. The blending rule is shared; the origin of o is not.

**Scale.** Room, splats and cameras all multiplied by 2.5: largest pixel change 0.00008, which is rounding. For fog, lengths times 10 with densities divided by 10 leave the pixel at 0.637.

**Counts.** NeRF: 800 x 800 pixels x 256 questions = 163.84 million per picture; the paper says 150 to 200 million. Full 3D splat: 3 place, 3 widths, 4 turn, 1 opacity, 48 colour = 59 numbers, 236 bytes as 32-bit floats. 734 MB / 236 bytes is about 3.1 million splats, inside the paper's 1 to 5 million.

## 6. Trials run now

Scripts and outputs: `scratch-stage1/` (training lines copied from the terminal into `training-runs.stdout.txt`). One scene, one training seed unless stated. PSNR: peak 1, three channels, all pixels.

**T1. Views** (grid of 64 x 64 cells, 300 steps of 512 rays, 18 to 32 s each on a busy processor)

| Training pictures | Training pictures, dB | Held-out, dB | Copy the nearest picture, dB | Median error of mean distance, held-out |
| --- | --- | --- | --- | --- |
| 2 | 50.4 | 10.4 | 9.4 | 0.28 |
| 4 | 45.6 | 11.4 | 10.9 | 0.23 |
| 8 | 39.6 | 13.6 | 12.6 | 0.12 |
| 16 | 33.0 | 20.9 | 14.9 | 0.044 |
| 48 | 27.5 | 24.2 | 20.1 | 0.033 |

Three lessons. The training score falls while the real one rises. With 8 pictures or fewer the fitted scene beats copying a picture by only about 1 dB. The number of steps is fixed, so with 48 pictures each is visited less often: the falling training score has two causes, and the page says so.

**T2. The drum** (no training: a table of colours by place and direction; a new ray takes the nearest entry)

| Training pictures | True shapes, held-out dB | Drum of radius 1.28, held-out dB |
| --- | --- | --- |
| 4 | 16.8 to 25.5 | 7.3 to 9.2 |
| 16 | 22.0 to 32.7 | 7.3 to 13.1 |
| 128 | 29.0 to 37.9 | 7.4 to 24.9 |
| 512 | 33.4 to 37.1 | 6.9 to 29.0 |

Ranges cover three weights for direction in the look-up (0, 0.3, 1). With direction counted, both shapes return every training pixel exactly. The drum can be made to work with hundreds of pictures: it is not impossible, only expensive. With direction ignored (first value) the drum fails at any number. That is the reason to let direction in late and weakly. The page uses one weight, 0.3. I picked it after seeing this table; at every number of pictures the true shapes win under each of the three weights, so the order does not rest on the pick, and the page says so.

**T3. Position encoding** (2 hidden layers of 64, 64 samples, 1,000 steps, two seeds; RMS error)

| L (pairs of sine and cosine) | At samples, stripes | Between samples, slow wave | Between samples, stripes |
| --- | --- | --- | --- |
| 0 | 0.13, 0.13 | 0.017, 0.012 | 0.14, 0.14 |
| 2 | 0.02, 0.01 | 0.007, 0.008 | 0.075, 0.074 |
| 4 | 0.000 | 0.009, 0.009 | 0.074, 0.073 |
| 6 | 0.000 | 0.040, 0.036 | 0.089, 0.079 |
| 10 | 0.000 | 0.092, 0.133 | 0.139, 0.144 |

L = 10 fits every sample and is worse than no encoding on the slow wave between them, about six and eleven times in the two seeds. L = 10 is right for NeRF and wrong here, because the sample spacing differs. The stripes have hard edges between samples, so their error between samples cannot reach zero.

**T4. Splats** (16 pictures, 800 steps, own simplified control: check every 50 steps from 100 to 450, no opacity reset)

| | Splats at the end | Training dB | Held-out dB | Time |
| --- | --- | --- | --- | --- |
| Start with 30, add/split/remove | 130 | 27.7 | 22.8 | 25 to 29 s |
| Start with 30, no control | 30 | 20.9 | 19.9 | 17 s |

130 splats of 9 numbers: 1,170, against 16,384 on the grid. **Not a fair ranking of the two methods**, and the page will not make one: steps, parameters and tuning differ, on one scene. The control arm also differs in the number of splats; the claim is only that control put more splats where they were needed, not that more is better at equal number. With 4 pictures the splats reach 31.9 dB on training and 11.8 held-out: same disease as the grid.

**T5. Wrong poses.** Every camera turned by a random error with standard deviation 1 degree (1.1 px): held-out 22.8 falls to 16.9 dB, training 27.7 to 21.7. One draw. A 3-degree run did not finish and gives no number. Unlike too few pictures, wrong poses also spoil the training score: that is the check that tells them apart.

**T6. New distances.** The splats of T4, seen from radius 1.7, 2, 2.5, 3, 4, 6: 20.8, 20.9, 21.3, 22.8, 23.3, 22.5 dB.

**What the floor plan cannot show:** occlusion above and below, real texture, camera noise, lens errors, reflections, shadows that move, millions of splats and the sorting cost on a graphics card. Its background is known, which helps more than a real room would. Its pictures use one ray per pixel, so aliasing is in the truth as well.

## 7. Runs worth doing in stage 2 (replaced by plan B)

Fourteen trainings of under a minute each on the processor, one or two per call, steps fixed as above. A second scene (other shapes and paint, fixed before any run) is used so that no sentence rests on one floor plan.

| Run | Trainings | Decides |
| --- | --- | --- |
| R1 grid with 4, 16, 48 pictures on 2 scenes | 6 | the table and viewer of sections 5 and 6 |
| R2 grid with 16 pictures on half the circle, scored inside the half and outside it, 2 scenes | 2 | the honest split in section 10. If the gap is small, the section keeps only the published two-walk result |
| R3 splats with and without control, 2 scenes | 4 | section 9 |
| R4 splats with 1 degree of pose error, 2 scenes | 2 | section 11 |

Position encoding is one call of ten tiny one-line fits, already timed at under a minute in two calls. It is repeated once to save its curves. No graphics card. If scene 2 disagrees with scene 1, both are printed and the sentence is changed.

## 8. Drawings (4, 5, 7 and 13 dropped in stage 2)

1. Floor plan with three cameras, their three rows of pixels, and the empty row between. 2. Hard wall against fog: how the pixel changes when each moves. 3. The hand ray: four pieces drawn to length, a beam whose width is T, weights as bars under it. 4. The same ray cut 2 and 10 times. 5. Steps against a thin post. 6. The fitting loop drawn on the plan: rays out, error back, two cells changing. 7. Snapshots of the grid, step 0, 30, 100, 300. 8. The drum: one training ray, one held-out ray, the paint looked up. 9. One line, three encodings. 10. The NeRF network, with direction entering late. 11. Blob to shadow: the splat, two rays touching it, its bell in the row; long side across and along. 12. Ellipsoid to ellipse in a real picture (the field's usual drawing). 13. Two splats and the order. 14. Copy, split, remove on the plan. 15. Failure strip: for each fault, the fitted plan and one row.

Colours: camera 1 cyan, camera 2 amber, held-out camera white dashed; density as brightness of a neutral scale; shapes keep their own paint in plan and row; residual magenta. No green. Labels at least 12 px at 390/32; the plan and its rows stack at narrow widths.

## 9. Labs (the steps lab became a drawing in stage 2)

| Lab (section) | Question | Model | Controls | Null case |
| --- | --- | --- | --- | --- |
| **One ray** (3) | Which piece colours the pixel? | exact four-piece sum | density of the mist; density of the post | mist 0: the post's weight equals its opacity |
| **Steps** (4) | When does a ray miss a thin post? | exact integral against a sum at step centres | number of steps; place of the post | at 64 steps the place of the post no longer matters |
| **Two shapes, one album** (6) | Which new views give the wrong shape away? | T2 table computed in the browser for one new view | shape; number of pictures; place of the new view | new view on a training place: both exact |
| **Walk round the splats** (8) | What changes when the order is wrong? | five fixed splats, projected and blended live | camera place; order right or reversed | a place where no two overlap: no change |

One viewer of saved results: fitted plan and held-out row for 4, 16, 48 pictures, with the nearest picture beside it. Every lab opens with its result visible; no prediction entry.

## 10. Programmes (`public/learn-code/nerf/`)

| File | Shows | Time expected |
| --- | --- | --- |
| `one_ray.py` | hand ray, cuts, uneven fog, second-pass samples; NumPy | 1 s |
| `floor_plan.py` | scenes, cameras, exact pictures; imported by the rest | |
| `fit_grid.py` | fog on a grid, autograd through the ray sum; `--views`, `--arc`, `--scene` | 30 s |
| `wrong_shape.py` | the drum | 10 s |
| `encode_line.py` | position encoding | 1 min |
| `one_splat.py` | shadow by hand, against projected points; order | 2 s |
| `fit_splats.py` | projection, sorting, blending, add/split/remove; `--pose-error`, `--no-control` | 30 s |

Data: made by the programmes; the page says so. **No real photographs with poses are on this machine, and none are downloaded.** The library route is a labelled, unrun example: `gsplat.rasterization` and nerfstudio's commands, checked against their documentation in stage 2. Our own check of the from-scratch code: the projected width against `torch.autograd` for the slope, and the ray sum against a fine integral.

## 11. Practice (numbers and answers will not appear on the page or in a lab)

1. Core: a new three-piece ray, with the light left for the background, and which piece to thicken to darken the pixel most. 2. Core: a depth picture shows a surface floating between a fence and a house; explain from the weights and choose another statistic. 3. Core: a new splat, its width in the picture, and the turn that makes it narrowest. 4. Core: two reports of training and held-out scores; tell too few pictures from wrong poses and name the next measurement. 5. Core: a team holds out every eighth video frame and wants to sell free walking; design a fair test. 6. Main task, code: a supplied renderer has one fault (weights use the light *after* the piece); find it with a case whose answer is known, and repair it. 7. Deeper: a capture has a mirror; say where a fog scene puts the reflected room and which views reveal it. 8. Deeper: plan the capture of a shared workplace: people, screens, documents, who may ask for removal, what is kept.

## 12. Terms and symbols (proposed for nlpcv-terms.md)

- density **sigma_i**, per unit length; always with an index or an argument, because plain sigma is noise in Super-Resolution. 3D Generation writes d_i for it; said once.
- delta_i length of a piece; o_i opacity; T_i share of light that arrives; w_i = T_i o_i weight; g_i grey level: the last four as in 3D Generation. Papers write alpha_i for o_i and c_i for colour; we avoid both (alpha is an alignment scale in Depth Estimation, c a principal point).
- **r** distance along the ray, not depth Z. Papers write t, which is a translation in Camera Geometry.
- mean distance, median distance (of the weights).
- L: number of sine and cosine pairs in the encoding.
- splat: centre, widths a_1, a_2 (a_3), turn, peak opacity. Capital Sigma: covariance. J here is only the slope of the picture position (in Segmentation J is mask IoU).
- held-out view: a photograph left out of fitting. nearest picture: our baseline.
- floater: density hanging in empty space that no training picture contradicts. density control: add, split, remove.
- "units", not metres, until something fixes the scale.

## 13. Misconceptions to meet

A NeRF stores pictures. A perfect training score means right shapes (T1, T2). Opacity grows in proportion to density. The mean distance is the surface. Position encoding is part of rendering. More frequencies are always better (T3). Splats use a different blending rule. Splats are quick only because they are not networks (a stored-grid ray method in the same table draws at about 12 pictures a second). Every eighth photograph is a hard test. The result is in metres.

## 14. Claim ledger

Read 23 December 2026. "Tool" means a page-reading tool answered from the page text; I will reopen the passage before quoting any number on the page.

| # | Claim | Source | Read |
| --- | --- | --- | --- |
| C1 | Density as chance of stopping per length; T from a differential equation; even pieces are exact; weights; T multiplies | Tagliasacchi and Mildenhall, *Volume Rendering Digest*, arXiv 2209.02417, eq. 1-8, 9-15, 16-25 | full text |
| C2 | Ray sum, one random place per step, 64 + 128 samples and 256 questions per ray at test, L = 10 and 4, 1-2 days on one V100, about 5 MB, about 30 s per picture, COLMAP poses, 1/8 held out | Mildenhall et al. 2020, arXiv 2003.08934, sections 4-6, appendix A | tool |
| C3 | Without encoding 28.77 against 31.01 dB; without direction 27.66; 25 pictures 27.78 (synthetic scenes) | same, table 2 | tool |
| C4 | Splat definition, projection with J W Sigma, same image formation as NeRF, loss with 0.2 D-SSIM, copy/split by 1.6, slope limit 0.0002, every 100 steps, opacity lowered every 3,000 | Kerbl et al. 2023, arXiv 2308.04079, sections 2.3, 4, 5 | tool |
| C5 | Same paper, Mip-NeRF360 scenes: Mip-NeRF360 27.69 dB, 48 GPU-hours, 0.06 pictures/s, 8.6 MB; INGP-Big 25.59 dB, 9.43/s, 48 MB; INGP-Base 25.30, 11.7/s, 13 MB; 3DGS at 30,000 steps 27.21 dB, 41 min, 134/s, 734 MB | same, table 1 | tool. Mip-NeRF360 trained on other cards than the rest: say so beside the hours |
| C6 | Paper against code. NeRF's code leaves out the factor pi and keeps the raw position. Its rays use column - W/2 with **no half pixel**, Y up, looking along -Z (so flip Y and Z of Camera Geometry). 3DGS's code copies a splat **without moving it**, while the paper says it moves the copy along the slope; removal below opacity 0.005; opacity capped at 0.01 on reset; control from step 500 to 15,000 | `bmild/nerf` run_nerf_helpers.py; `graphdeco-inria/gaussian-splatting` gaussian_model.py, arguments, train.py | tool |
| C7 | Wrong shape (sphere) fits training views at 25.4 dB and fails new ones at 10.7; direction enters late, which favours simple paint | Zhang et al. 2020, NeRF++, arXiv 2010.07492, section 3 | tool |
| C8 | Plain networks learn high frequencies slowly; the frequency range sets blur or invented detail | Tancik et al. 2020, arXiv 2006.10739, sections 1, 3, 5 | tool |
| C9 | Flatland teaching; fog chosen for its slopes; shadows and reflections are painted on | Torralba, Isola and Freeman, *Foundations of Computer Vision*, ch. 45 (visionbook.mit.edu/nerf.html) | tool; canonical reference |
| C10 | Held-out frames of the same walk are close to training views; a second walk is harder (Nerfacto 17.0 dB, averaged over 12 scenes) | Warburg et al. 2023, Nerfbusters, arXiv 2304.10532 | tool. Reopen for the exact wording of the averages |
| C11 | Few pictures: high frequencies overfit; "walls" close to the camera; density near the camera can be penalised | Yang et al. 2023, FreeNeRF, arXiv 2303.07418 | tool |
| C12 | Pose noise of about 14.9 degrees on synthetic scenes; poses can be refined together with the scene, low frequencies first | Lin et al. 2021, BARF, arXiv 2104.06405 | tool |
| C13 | Shine imitated by lights inside a foggy shell; feed the mirrored direction instead | Verbin et al. 2021, Ref-NeRF, arXiv 2112.03907, introduction | tool |
| C14 | Changing light and passing people in internet photographs | Martin-Brualla et al. 2020, NeRF in the Wild, arXiv 2008.02268 | abstract |
| C15 | Moving subject: bend each frame into one template | Park et al. 2020, Nerfies, arXiv 2011.12948 | tool |
| C16 | Popping: one sort by the depth Z of each centre can flip when the camera turns (corrected in stage 2; turning in place cannot change a distance) | Radl et al. 2024, StopThePop, arXiv 2402.00525 | tool |
| C17 | Heuristic adding and splitting replaced by noise and relocation | Kheradmand et al. 2024, arXiv 2404.09591 | abstract |
| C18 | One pass from unposed pictures to splats and cameras | Jiang et al. 2025, AnySplat, arXiv 2505.23716 | abstract; authors not checked |
| C19 | Any number of pictures, poses optional | Depth Anything 3, arXiv 2511.10647, November 2025 | abstract |
| C20 | One-pass methods against fitting each scene; fair reports need counts, memory and views, not PSNR alone; dropping poses moves the difficulty to alignment | survey, arXiv 2604.14025v2, October 2026 | tool, first third only |
| C21 | glTF extension for splats is ratified; an unsupported viewer shows points | Khronos glTF repository, `KHR_gaussian_splatting` README | tool. Khronos's news page still says release candidate (3 February 2026); the repository is taken as newer. Date of ratification not found |
| C22 | gsplat 1.5.3, 4 July 2025, newest release listed | gsplat releases page | tool |
| C23 | Poses normally from COLMAP; overlapping, sharp pictures; true scale needed for headsets | nerfstudio, custom dataset page | tool |
| C24 | Automatic face blurring treated family members unequally in photographs on the walls of an empty home; removed from the app | Matterport, 10 July 2020 | tool |

**Conflicts resolved.** The glTF text blends back to front and the 3DGS paper front to back. Both give the same picture; front to back can stop early. The page says this in one sentence.

**Not found or not read:** guidance from a data-protection office about scanned places. The page therefore gives practical steps and names no legal rule. Max (1995) was seen only as a catalogue entry and will not be cited for content. NeRF's table of speeds from KiloNeRF (56 s a picture on their card) disagrees with NeRF's own 30 s because the cards differ; only one is used.

## 15. Ending

**Opening bridge.** Camera Geometry turned a pixel into a ray. Here the ray goes through a scene that is still being guessed.
**Ending links.** Visual SLAM & Visual Odometry: where the poses come from. Depth Estimation & Monocular 3D Understanding: what one picture can add when there are few. 3D Generation: the same renderer with a critic instead of photographs. Super-Resolution & Image Restoration: invented detail and scores. Positional Encodings: the same sines in a text model.
**Links others should gain.** Camera Geometry, Depth Estimation, Visual SLAM and 3D Generation each name this lesson as "(planned)"; Positional Encodings could point to section 7.

## 16. Questions for the design reviewer

1. Is the drum of section 6 the right main proof, with the fitted grid as its everyday form?
2. Is sigma_i acceptable for density, given 3D Generation's d_i?
3. Eleven sections: should 4's second-pass sampling move into 7, beside the network it was made for?
4. May the position-encoding fits stand outside the budget of 15, being one line of 64 numbers?
