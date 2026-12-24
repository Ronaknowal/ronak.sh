# Optical Flow & Video Understanding: research and design record

Topic id `optical-flow-video-understanding`, short name `optical-flow`. New lesson, revision 1, full mode, stage 1 (design).
Author record; not an independent review. Sources opened and experiments run 23 December 2026.
Local versions: Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, OpenCV 5.0.0, scikit-image 0.25.2, PyTorch 2.6.0.
Scratch experiments: `<scratchpad>/optical-flow/exp/` (`core.py`, `e1`-`e13`, `raft_tiny.py`, `raft_gpu.py`).

## Stage 2: design review dispositions (this section and the built lesson supersede the design text below where they differ)

All nine required changes accepted. No finding was judged wrong.

| # | Required change | Resolution |
| --- | --- | --- |
| 1 | Retrain the small RAFT with a real held-out set | Restarted from nothing in `small_raft.py`; `gk0.pt` is not used. Settings fixed below before any test picture was scored |
| 2 | Limit three claims to the scene | Section 7 names cup and ground speed as the cause of the share and gives a sweep; section 10 has a turning and enlarging table beside the tracking table; section 11 says "averaged over time" |
| 3 | Conventions and one drawing | "Which grid does an arrow live on?" in section 1, its use in 5 and 6; the two shrinks are stated where each is used (5: pyrDown, 2c; 9: block averages, 2c + 0.5) with a link to `#when-a-move-shrinks-average-first` |
| 4 | Region table | Caption marks the two settings chosen on this scene and says it ranks nothing |
| 5 | Motorcycle limits | Listed beside the result; the phone film is an optional last step with no true answer |
| 6 | Shi-Tomasi | One credit through the MIT notes, nothing else |
| 7 | Current practice | Passages reopened, see ledger additions; abstract-only papers get kind of method, no results |
| 8 | Symbols | right side h; "reference frame"; "hidden (occluded)"; C[v, u, v', u'] always with indices |
| 9 | Corner scores | Section 4: smaller eigenvalue as a corner score, Harris named once; Visual SLAM linked for descriptors |

Structure: ten sections (2 and 3 of the design merged, time in video models a half-page close), four labs, eight programmes.

**Small RAFT, settings written down before testing (23 December 2026).** Train: gravel, grass, brick, coffee (whole photographs). Test: chelsea, coins, hubble_deep_field (whole photographs, never used in training or for any choice). `camera` was passed over because its subject is a person; `moon` because its note states no licence. chelsea: CC0 by the photographer; coins: no known copyright restrictions; hubble_deep_field: NASA/ESA, see below.
**Test photograph replaced before any run.** The first list had `rocket`. The coordinator reported that its Flickr source page now states CC BY-NC 2.0, against scikit-image's note. It was replaced on 23 December 2026 while all three training jobs were still queued with empty logs: training opens only the four training photographs, so the test set had not been opened, and nothing was ever made from `rocket`. The replacement was chosen by its licence alone, before any score existed: source page https://science.nasa.gov/asset/hubble/hubble-extreme-deep-field-xdf (credit NASA, ESA, G. Illingworth, D. Magee and P. Oesch (University of California, Santa Cruz), R. Bouwens (Leiden University) and the HUDF09 Team; the page has no rights line of its own) and NASA's media rules, https://www.nasa.gov/nasa-brand-center/images-and-media/ (generally no copyright in the United States, name NASA as source, no endorsement). It is mostly dark sky, so many of its windows hold little texture; that was known when it was chosen. The museum page for `coins` answered "429 too many requests" and was not read. No test picture is shown or shipped: the page gives error numbers only.
 300 test pairs, generator seed 99. Seeds 0, 1, 2; 3,000 steps each, batch 8, AdamW 1e-3 with a one-cycle plan, 6 updates in training. Reported at updates 1, 2, 3, 6, 12, 16, with 12 as the headline. Baselines: zero flow; one best vector per pair; DIS at finest scale. Mean and median over visible pixels; the interval resamples pairs. Changed from the stage 1 network: the enlargement now puts cell c on pixel 4c, where its convolutions centre it.
Machine note: a 5-step start check meant for the CPU ran on the graphics card outside its queue for about 18 seconds, because Windows ignores an empty CUDA_VISIBLE_DEVICES; -1 is used since.

### What was built, and where it departs from the design below

Built sections: 1 A moving picture, measured; 2 Same brightness, new place (with the constraint line and aperture test); 3 Let a window vote (lab A); 4 When the motion is longer than the slope (lab B); 5 Pixels with no answer (lab C); 6 Score a flow field; 7 Let neighbours fill the gaps; 8 RAFT (lab D); 9 Follow a point through a clip; 10 Time inside a video model. Section numbers in the table above are the design's; the built ones are one lower from section 4 on.

- Programmes: `moving_scene`, `lucas_kanade` (with the aperture test), `check_and_score` (with Horn-Schunck), `real_pair`, `follow_points`, `forwards_or_backwards`, `small_raft`, `correlation`; `restart_chain` is the solution of practice 7. Saved outputs replace the E1-E10 tables below wherever they differ.
- Lab A computes in the browser on four pieces of the two photographs, fixed noise of 2 grey levels. A motion "fits" when its brightness gap is within 4 grey levels of the best. That width was chosen after comparing two rules, because a ratio rule made a noisy plain area look more certain than it is.
- The hand-made repeated update (E8) is not on the page: its code is not published.
- Choices made after seeing results and said on the page: Horn-Schunck's weight and DIS's finest scale (table caption), noise of 5 grey levels in the texture test (section 3), settings of the real pair "tried once".
- RAFT's ablation numbers are errors on the *clean* pass of Sintel (train), reference model with bilinear enlargement. The ledger row below did not say which pass; checked against table 2 on 23 December 2026.
- **Small RAFT, final result (24 December 2026).** Three seeds, 3,000 steps each in two parts, RTX 2060, 520, 368 and 374 s of training. The test ran once with these networks, on the processor: 300 pairs from `chelsea`, `coins`, `hubble_deep_field`. Mean / median error on visible pixels: nothing moves 5.69 / 5.32; best single vector 2.14 / 0.00; DIS (finest scale) 1.69 / 0.13; networks after 12 updates 0.82 / 0.32, 0.84 / 0.33, 0.82 / 0.33; after 16 updates 0.85, 0.87, 0.84 mean. Per pair, 12 updates minus DIS: -0.92 [-1.10, -0.75], -0.90 [-1.08, -0.73], -0.91 [-1.09, -0.75]; network better on 213, 206 and 211 of 300 pairs. These replace the E8b trial numbers further down, which came from other parts of the training photographs and are not on the page.
- Module check: no topic note exists; the catalogue has no blueprint file for this topic or for Digital Images and Camera Geometry, so none was added.

### Claim ledger additions (passages reopened 23 December 2026)

| Claim on the page | Source | Status |
| --- | --- | --- |
| RAFT rounds after training: 4.04, 2.14, 1.61, 1.43, 1.40 px after 1, 3, 8, 32, 200 (clean pass, final model) | RAFT, table 2, "Inference Updates" | read in the table |
| Changes to RAFT: 2.04 plain convolutions, 1.96 separate weights, 1.95 no pooling, 2.91 within 32 px, 1.64 within 128 px, against 1.63 | same table | read |
| Enough range at 128 px on Sintel because most motions are shorter | RAFT section 4.3 | read |
| SEA-RAFT predicts a first flow and uses a two-part loss for ambiguous pixels | arXiv 2405.14793, section 3.3 and the loss section | read through a page reader |
| WAFT replaces the volume by warping at high resolution, less memory | arXiv 2506.21526 v3 abstract | abstract only; page says "as its authors report" |
| MegaFlow: global matching on pretrained features, then refinement | arXiv 2603.25739 v2 abstract | abstract only; no result quoted |
| PIPs: 8 frames, target lost if hidden beyond the window | arXiv 2204.04153, section 5.7 | read |
| TAPIR: match every frame separately, then refine with local similarities | arXiv 2306.08637 abstract | read |
| CoTracker: tracks together, which helps hidden points | arXiv 2307.07635 abstract | read |
| AllTracker: flow from one query frame to every other frame, repeated refinement with similarities | arXiv 2506.07310, method | read |
| TAP-Vid: chained RAFT 30.0, TAP-Net 38.4 average Jaccard on DAVIS; visibility is part of the task | arXiv 2211.03726, table 3 | read |
| 2D convolution over stacked frames has no time axis after the first layer | C3D, arXiv 1412.0767, section 3.1 | read |

CoWTracker and FlowIt are not mentioned on the page. The Hubble and NASA pages are quoted above.

## 1. Blueprint and scope

**The blueprint is the author's own draft.** The catalogue marks the topic `individual-design-required` and holds no outline. There is no topic note.

**Title** kept. **Level** advanced, depth core.
**Reader:** knows a picture is an array, what a partial derivative is, and has trained a small network. Has never worked with video.

**One-sentence question:** two pictures of the same scene, a moment apart: where did each piece of the picture go, and how would you know if the answer were wrong?

**Outcomes**
1. Tell motion in the picture from motion in the world, with a case of each without the other.
2. Derive the linear brightness equation, say what each term is, and say when it stops being true.
3. Explain, from one window's 2 x 2 matrix, whether its motion can be found and in which direction it cannot.
4. Write Lucas-Kanade, then extend it with repeated warps and a pyramid, and say what each extension repairs.
5. Find pixels with no answer (hidden ones) by a forward-backward check, and state its cost in good pixels.
6. Read a flow score critically: whose pixels, which regions, and what the average hides.
7. Explain RAFT: all-pairs similarity, lookup, repeated learned updates.
8. Choose between chaining flow and matching to a reference frame for a long clip.
9. Say which ways of handling time can and cannot tell a clip from its reverse.

**Prerequisites (exact titles, all in the manifest except where marked)**
- "Digital Images, Sampling, Color & Geometric Transforms": index coordinates, a value between samples, reading backwards, aliasing.
- "Multivariate Calculus & Gradients": the local linear model (section 2).
- "Eigenvalues & Eigenvectors": directions a symmetric matrix only stretches.
- "Convolution, Pooling & Receptive Fields": for sections 9 and 11.

Recalled in a sentence with a link, not required: Linear & Logistic Regression (least squares, section 3); RNNs, LSTMs & GRUs (the GRU, section 4); Self-Attention & Multi-Head Attention; Matrix Decompositions.
Camera Geometry is **not** a prerequisite: the reader order puts it after this lesson. What is needed (matching patches, hidden pixels) is taught here in place and linked.

### Overlap decisions

| Neighbour | What it already teaches | Decision |
| --- | --- | --- |
| Digital Images | bilinear reading, half pixel, inverse mapping, blur before shrinking | used, one reminder sentence, section links |
| Camera Geometry & Stereo | matching along one row, left-right check, hidden pixels, window-size trade | linked as "the case where the row is known". The forward-backward check is taught in full here because the search is two-dimensional and the pictures are at two times |
| Video Generation (published) | space-time tokens, causal 3D convolution in the autoencoder, cost and reach of full/divided/causal attention (section 4), flicker and motion measures (section 9), flow as a clip filter (section 7) | cost and reach linked, not repeated. This lesson asks a question that one does not: which designs can tell a clip from its reverse |
| Pose Estimation & Action Recognition (planned) | naming the action | linked. No action classifier here; two-stream and I3D appear only as evidence that flow input carries something |
| Self-Supervised Learning for Video (planned) | learning video features without labels | one link in the ending |
| Visual SLAM (planned) | camera path from tracks, outlier rejection | linked; tracked points are its input |
| Depth & Monocular 3D (planned) | distance from motion | linked in one sentence of section 1 |
| SAM 2 (planned) | following an object's mask through a clip | linked in section 10: an object's mask, against one point |
| RNNs, LSTMs & GRUs | gates | one-sentence reminder, link |

The brief's ownership row for this lesson looks right; no change proposed.

## 2. Conventions

| Item | Rule |
| --- | --- |
| Sampling position | index coordinates (u, v), `I[v, u]`; the one reminder sentence and the link |
| Flow | D(u, v) = (dx, dy) in pixels; right and down are positive. Said once: papers write the flow itself as (u, v) |
| Frames | I1 (earlier) and I2 (later); frames of a clip are I[0] ... I[T-1], t the frame index. I_t is only ever the brightness difference |
| Meaning | the point at (u, v) in I1 is at (u + dx, v + dy) in I2 |
| Derivatives | I_u, I_v in grey levels per pixel; I_t = I2 - I1 at the **same** pixel |
| Window matrix | G = sum over the window of [I_u^2, I_u I_v; I_u I_v, I_v^2], eigenvalues lambda1 >= lambda2; right side r |
| OpenCV | its documented minimum eigenvalue is divided by the number of window pixels; ours is quoted the same way (mean, not sum) wherever a value is compared |
| RAFT letters | the paper's f, g, C_ijkl become D_k, F1, F2, C[v, u, v', u'] |
| Resizing | a picture made s times as large has flow s times as large |

Letters d, b, Z, f, K, H, M, e, E, F, S, T, k, P1, P2 keep their reserved meanings. T is used here as "number of frames" (the audio table already allows it) and never beside a shift matrix. F1, F2 (feature maps) and F (fundamental matrix) never meet; state it if they do.

## 3. Running example

**"The cup on the stones."** A coffee cup cut out of scikit-image's CC0 photograph, using the outline drawn by hand for Digital Images (`coffee-labels.json`), laid over the CC0 gravel picture. Drawn four times finer, moved by whole fine pixels and averaged down, so every motion is a known multiple of a quarter pixel. 160 x 120, noise 1 grey level.

- Cup moves (6, 2). Stones move (-1, 0). The cup is 16% of the picture.
- 549 stone pixels (2.9%) are visible in I1 and covered in I2. 0.6% leave the frame. Both masks are exact.
- The same scene serves sections 2 to 9. A 48-frame version with a brick post in front serves section 10.
- The motion is sideways translation only: said on the page. Turning, growing and lighting changes are named as things it does not test.
- **Real pair:** Middlebury's Motorcycle pair, whose measured disparity d gives the exact flow (-d, 0). Two cameras, one moment: a real picture pair with a measured answer, but not a video. Said plainly.

## 4. Concept ladder (reading order)

| # | Section | Core? | Needs | Adds | Question leading on |
| --- | --- | --- | --- | --- | --- |
| 1 | A moving picture, measured | core | array, index coordinates | flow field drawn as arrows; motion field against optical flow. Turning plain ball: world moves, picture does not. Moving lamp: the reverse. Barber pole: stripes rise while the pole turns. What flow is for | How do two arrays say where a pixel went? |
| 2 | Same brightness, new place | core | 1; local linear model | I2(u+dx, v+dy) = I1(u, v); one-dimensional case by hand (slope 4 grey per pixel, brightness falls by 2, so 0.5 px right); then I_u dx + I_v dy + I_t = 0; which of the two steps is an assumption about the world and which is an approximation | One equation, two unknowns: what is lost? |
| 3 | One equation, two unknowns | core | 2 | the constraint line; the part of the motion along the slope (normal flow); a straight edge through a hole looks identical for many motions; measured | Where does the second equation come from? |
| 4 | Let a window vote | core | 3; eigenvectors, least squares reminder | Lucas-Kanade; G and r from a three-pixel window by hand; plain, edge and corner windows; the smaller eigenvalue as "is there enough texture, in every direction, here"; what a window assumes, and the window that straddles two motions | Answers are good for motions under a pixel or two. What about six? |
| 5 | When the motion is longer than the slope | core | 4; reading backwards | the linear step fails; **warping** I2 back to I1 and repeating; half-a-wavelength limit; pyramid; what a pyramid loses (small fast things) | The warp shows a second cup beside the first. Why? |
| 6 | Pixels with no answer | core | 5 | a hidden pixel has no match; what the warp paints there; forward and backward flow; the round trip; tolerance trade | How good is the whole field? |
| 7 | Score a flow field | core | 6 | end-point error; mean, median, share over a threshold; by region; Fl; a small warp error is not a correct flow; results on the real pair | Plain areas still have no evidence. Can neighbours lend it? |
| 8 | Let neighbours fill the gaps | short core, derivation deeper | 7 | Horn-Schunck: two costs added, one number between them; fills plain areas, smears edges | Both terms were designed by hand. What if they were learned? |
| 9 | RAFT: compare everything once, then look again and again | core | 5, 7, 8; convolution | all-pairs correlation, pyramid over the **second** picture only, lookup, tied update with a GRU, trained at every step; what the paper measured; what came later | Flow joins two frames. A clip has hundreds |
| 10 | Follow a point through a clip | core | 6, 9 | chaining, drift, loss behind an object; matching back to a reference frame; visibility as an output; how trackers combine them | We measured motion. How does a network that only needs to *use* it see time? |
| 11 | Time inside a video model | core, brief | 2, 10; convolution | frame average and absolute difference are blind to reversal; signed difference, space-time kernels; attention needs time positions; link for cost and reach | practice |
| 12 | Practice, further learning, references, readiness | | | | |

**Why this order.** Warping has to come before hidden pixels, because the ghost in the warped picture is how the reader first sees them. Scoring comes before smoothness and RAFT, so both are judged with a tool the reader already distrusts correctly. Horn-Schunck (1981) comes after Lucas-Kanade (1981) because the window's failure is what motivates it, and because RAFT's paper describes itself as mimicking that kind of repeated optimisation.

### Misconceptions the text answers directly
- Flow is not object motion, and not speed in the world.
- "Brightness constancy" and "small motion" are two separate conditions; failing one is repaired differently from failing the other.
- The aperture problem is not a defect of an algorithm: the two pictures inside the hole are the same.
- A larger window is not simply better.
- A pyramid does not add information; it makes the first guess close enough.
- A warped picture that looks right does not prove the flow is right.
- RAFT does not search the whole volume at each step; it computes it once and reads a small part.
- Low average error does not mean the moving object was found.
- Chaining perfect-looking pair flow does not give a perfect track.

## 5. Foundational drawings

1. **Two frames, one field** (1): the two frames and between them arrows on a sparse grid, cup arrows longer. A small key explains the hue wheel used in papers; the page itself uses arrows and signed dx / dy maps.
2. **World against picture** (1): three small pairs: plain ball turning, lamp moving, barber pole.
3. **One row of pixels** (2): brightness curve in I1 and shifted curve in I2, with slope triangle: drop = slope x shift. The central drawing of the lesson.
4. **Constraint line** (3): plane of (dx, dy) with one line, the shortest arrow to it, and several true motions lying on it. Beside it the hole and the edge.
5. **Many lines** (4): plain (no usable line), edge (parallel lines), corner (lines crossing); under each its window, its G and the cost bowl.
6. **Pyramid** (5): 6 px becomes 3, then 1.5; at each level warp, correct, double.
7. **Ghost** (6): I1, I2 read back with the exact flow, the difference, the hidden crescent.
8. **Round trip** (6): a visible pixel returns home; a hidden one lands on the cup and is carried away by it.
9. **RAFT data flow** (9): F1, F2, one pixel's similarity map at three sizes, lookup square, GRU, D_k to D_{k+1}, with array shapes.
10. **Space-time slice** (10, 11): one row stacked over time. Motion is a slant and its slope is the speed; the post is a vertical band; a space-time kernel is a small slanted pair of + and -.

**Colour contract** (Camera Geometry's): I1 cyan, I2 amber, exact motion violet; estimates in white; hidden pixels hatched, never by colour alone. No green accent. Diverging maps use one fixed scale per figure, printed.

## 6. Labs

No lab asks the learner to predict. Each has one to three controls and a text readout; states below were computed.

| Lab | Question | Model | Controls | Check already run |
| --- | --- | --- | --- | --- |
| A. What can this window tell you? (3-4) | Which motions fit what this window shows? | exact shift of a real crop or drawn edge; G, eigenvalues, cost over (dx, dy) | place (plain, edge, corner, stones); true direction; window size | E2, E3 |
| B. How far can it reach? (5) | When does repeating the step find the motion, and when does a pyramid help? | Lucas-Kanade on stones, precomputed grid of shift x levels x step | shift, levels, step | E1 |
| C. Which pixels should be dropped? (6-7) | What does a stricter round trip remove, and what does it cost? | saved forward and backward flows of three methods on the scene, exact hidden mask | method, tolerance | E5, E6 |
| D. Compare once, look again (9) | Where in I2 does this pixel look similar, and how much of that does one lookup read? | similarity volume from described features, 3 sizes, radius 3 | point in I1, size level, current estimate | E8 |
| E. Follow one point (10) | What happens to a chained point behind the post? | 48 frames, saved tracks | frame, method (chain, match to frame 0), point | E9 |

Lab D shows similarity and lookup only, not a hand-made "update": E8 explains why.

## 7. Experiments run now

**E1. How far Lucas-Kanade reaches** (gravel at 100 x 100, window 11, central 60 x 60 pixels; share within 0.5 px)

| shift, px | 1 step | 10 steps | 10 steps, 2 levels | 3 levels | 4 levels |
| --- | --- | --- | --- | --- | --- |
| 1, 0.5 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| 2, 1 | 0.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| 3, 0 | 0.00 | 0.93 | 1.00 | 1.00 | 1.00 |
| 4, 0 | 0.00 | 0.00 | 1.00 | 1.00 | 1.00 |
| 6, 0 | 0.00 | 0.00 | 0.98 | 1.00 | 1.00 |
| 8, 0 | 0.00 | 0.00 | 0.00 | 1.00 | 1.00 |
| 12, 0 | 0.00 | 0.00 | 0.00 | 0.00 | 1.00 |

One step at (1, 0.5) is off by a median 0.27 px, and by 0.02 px after ten. Sine wave of period 16: shifts up to 7.9 px converge to the truth; 8.1 converges to -7.9, one period away. This matches Lucas and Kanade's half-wavelength limit.

**E2. The aperture, measured.** Smooth straight edge, slope direction 30 degrees, round window of radius 10. True motions (1, 0), (0.75, 0.433), (0, 1.732) and (1.5, -0.866) give windows equal to within 0.0002 grey levels. Lucas-Kanade, using only the direction with evidence, returns (0.746, 0.435) for all four, length 0.864 against the true along-slope part 0.866. Per-pixel eigenvalues 210 and 0. For (1, 1) it returns length 1.33 against 1.37: the linear step is already short.

**E3. The smaller eigenvalue as a quality reading** (coffee photograph, shift (1.5, -1), window 11, noise 5). Median error by band of the smaller eigenvalue, lowest tenth to highest tenth: 0.24, 0.16, 0.12, 0.11, 0.09, 0.05 px. Share over 0.5 px: 19% in the lowest band, at most 4% in the others. With noise 1 the relation is much weaker (0.10 to 0.03 px), so the page states the noise.

**E4. Our Lucas-Kanade against OpenCV's** on 200 corners of the scene (window 11, 3 levels): median difference 0.005 px; 72% agree within 0.1 px; median error 0.011 and 0.010 px; 18% and 23% are over 1 px. The two differ in border and stopping rules; why individual points differ was not investigated.

**E5. Methods by region** (scene; mean end-point error in px; pixels leaving the frame excluded)

| Method | all | median | over 1 px | hidden | visible within 5 px of cup's edge | other visible |
| --- | --- | --- | --- | --- | --- | --- |
| zero flow | 1.88 | 1.00 | 16% | 1.00 | 4.04 | 1.62 |
| Lucas-Kanade, 11, 3 levels (ours) | 0.77 | 0.01 | 19% | 5.99 | 2.86 | 0.31 |
| Horn-Schunck, coarse to fine, weight 40 (ours) | 0.55 | 0.04 | 15% | 4.49 | 2.11 | 0.21 |
| Farneback (OpenCV) | 0.84 | 0.01 | 18% | 6.01 | 2.72 | 0.41 |
| DIS, finest scale 0 (OpenCV) | 0.30 | 0.01 | 5% | 6.69 | 0.65 | 0.04 |
| TV-L1 (scikit-image) | 0.32 | 0.06 | 7% | 4.30 | 0.97 | 0.10 |

- "Zero flow" has the *best* hidden score only because the hidden stones move 1 px. Shown as a warning about reading one column.
- "Every pixel moves like the stones": mean 1.20, **median 0**, and the cup is missed completely (7.28 px on it).
- With DIS, 2.9% of the pixels hold 65% of the total error.
- The order of methods changes with the background: on brick, Horn-Schunck at the same weight is the worst estimator (2.20) and on grass it is again better than Lucas-Kanade (0.60 against 1.12). One scene is not a benchmark.
- Lucas-Kanade with the window at 7, 11 and 21 px: error inside the cup 0.19, 0.12, 0.03; share of windows holding both motions 9%, 14%, 28%, with about 3 px error in each case.
- Horn-Schunck weight 5, 10, 20, 40, 80: visible error 4.49, 1.19, 0.52, 0.43, 0.90.

**E6. Round-trip check, DIS finest**

| tolerance, px | hidden flagged | visible flagged | mean error of the rest |
| --- | --- | --- | --- |
| 0.25 | 98% | 4.8% | 0.03 |
| 0.5 | 98% | 2.9% | 0.04 |
| 1 | 96% | 1.7% | 0.07 |
| 2 | 92% | 1.0% | 0.09 |
| 4 | 81% | 0.3% | 0.13 |
| 6 | 46% | 0.1% | 0.20 |

Six pixels is close to the speed difference of cup and stones (7.3 px), so a loose tolerance stops seeing the crescent. Different scorers need not agree: the relative rule from Sundaram et al. flags 79% of hidden pixels for DIS at its default scale and 19% for three-level Lucas-Kanade. A check can only be as good as the backward flow.

**E7. A good warp is not a good flow.** With the *exact* flow the picture difference is 1.3 grey levels on visible pixels and 85 on hidden ones. On the plainest quarter of the cup's inside, zero flow leaves 13 grey levels although it is 6.3 px wrong; on the stones zero flow leaves 25 although it is only 1 px wrong. Brightness: adding 8 grey levels to I2 raises Lucas-Kanade's median error from 0.014 to 0.063 px; gain 1.1 plus 20 raises it to 0.31.

**Real pair** (Motorcycle, 500 x 741; measured pixels; Fl = share wrong by at least 3 px and 5%): zero 100%; Lucas-Kanade 21 px, 1 level 98%, 5 levels 36%; DIS 17% (9.8% of visible, median 0.35 px); TV-L1 42%; Farneback 73%. Displacements run from 9 to 58 px. Settings are the author's, tried once, so this ranks nothing. Camera Geometry's matchers do better on this pair partly because they are told the row.

**E8. All-pairs similarity without training.** 9 x 9 patches compared at every pixel of I2: the best match is within 1 px for 95% of visible stones and 83% of the cup, about equally at a cup shift of (6, 2) and (18, 6). Range is not the difficulty; plain porcelain is. A **hand-made** repeated update (move to the softly averaged best lookup, then a median over neighbours) improves for two or three steps, then gets steadily worse (mean error 4.26, 2.99, 2.12, 2.15, 2.59, 3.02 after 0, 1, 2, 3, 6, 12 steps at the larger shift). So "repeat and it settles" is not free. The page says this once and does not claim to know the cause.
Volume sizes, computed: 1024 x 436 gives a 54 x 128 grid, 47.8 million values, 0.19 GB in 32-bit; 1920 x 1080 gives 1.05 billion, 4.2 GB, or 5.6 GB with the coarser copies.
Our lookup equals torchvision's `CorrBlock` to 6e-6 at the finest level. At coarser levels torchvision reads at u / 2^l, while averaged cells put the matching place at (u + 0.5) / 2^l - 0.5. With torchvision's rule ours matches at all levels. A learned update can absorb a fixed offset; the page mentions the difference in the deeper part only.

**E8b. A small RAFT trained here.** 410,882 weights: features at 1/4 size, volume with 3 sizes, radius 3, one GRU, plain bilinear enlargement, 6 updates in training, loss weights 0.8^(N-i). Data: 64 x 64 pairs, one textured shape over another texture, exact flow (background to 6 px, shape to 12 px on each axis). Test pairs use the other half of the same four photographs, so places are new but photographs are not. One seed, RTX 2060, 1,500 of a fixed 3,000 steps in 370 s. The remaining 1,500 were not run (long queue); stage 2 resumes from the saved checkpoint `exp/gk0.pt`.

Visible-pixel end-point error on 200 test pairs, 64 x 64: zero flow 5.61; after update 1, 2, 3, 6, 8, 16: **2.01, 1.39, 1.18, 1.01, 0.99, 1.03**. Hidden or leaving pixels at update 16: 1.67 (zero flow 5.37). On the same pairs DIS: mean 2.36, median 0.18, hidden 4.38; Lucas-Kanade with 3 levels: mean 4.91, median 1.02. What this supports: repeated learned updates lower the error and then hold nearly level past the six used in training, in contrast to the hand-made update above. What it does not support: any comparison with the real RAFT, or a claim that it beats DIS in general, since it was trained on this very generator and DIS was not. Its own median is still to be measured; DIS may well win there. Stage 2 finishes the schedule, adds two seeds, reports medians, and adds one arm with a separate network per update only if the queue allows. If it does not finish, the page shows this run with its real step count.

**E9. Following points** (48 frames, cup passes behind a brick post, noise 2, three noise draws, 27-30 corners each; share of visible frames within 2 px)

| Method | before the point is hidden | after it reappears |
| --- | --- | --- |
| chain frame to frame | 0.92-0.95 | **0.00** |
| match the frame-0 patch in every frame | 0.93-0.94 | 0.87-0.89 |

Points are hidden for 10 or 11 frames. Without the post the chain keeps 96% within 2 px, final median error 0.27 px. Few lost points sit on the post at the end (2-5 of about 28), so the page says "lost", not "stuck to the post". Calling a point visible when its match score exceeds 0.8 is right for 95-96% of visible cases and wrong for 24-30% of hidden ones. Matching works this well because the cup never turns or changes size; said beside the table.
Drift without hiding (stones, 120 frames, median): chain 0.04, 0.07, 0.13, 0.20 px at frames 1, 30, 60, 120; anchored to frame 0, 0.03-0.04 throughout.

**E10. Forwards or backwards?** 600 clips per speed, 8 frames of 24 x 24, texture sliding left or right, each clip's reverse equally likely; label share 0.48-0.53; no training.

| speed, px per frame | sign of the gradient rule | two slanted kernels, 1 px | two slanted kernels, matched speed |
| --- | --- | --- | --- |
| 1, 2 | 1.00 | 1.00 | 1.00 |
| 3 | 0.99 | 0.98 | 1.00 |
| 4 | 0.86 | 0.87 | 1.00 |
| 6 | 0.77 | 0.77 | 1.00 |

The frame average and the mean absolute difference change by less than 1e-15 when the clip is reversed: they cannot answer at any speed. The gradient rule is the sign of the sum of I_u I_t, so section 2's equation returns in section 11.
A trained comparison of small networks was planned and dropped: too slow on the shared machine, and the reversal argument is exact without it.

**Choices made after seeing results (to disclose on the page where they matter):** Horn-Schunck weight 40 is the best of five tried on this scene; DIS is shown at its finest scale after its default was seen to be coarser (0.56 against 0.30 overall); the noise level in E3 was raised from 1 to 5 because the relation was faint; the scene, speeds and post are the author's.
**Machine-rule note:** one 41-step trial of the small RAFT ran outside the queue for about 100 seconds before the slot rule was applied to it. It was then moved to the queue. Two other queued jobs were withdrawn before they ran, and one training run was stopped at about 500 steps because it could not finish in its slot.

## 8. Programmes (`public/learn-code/optical-flow/`)

| File | Shows | Data | Expected time |
| --- | --- | --- | --- |
| `moving_scene.py` | builds frames, exact flow, hidden mask; checks that reading I2 back restores visible pixels | coffee, gravel, cup outline (copied file) | < 5 s |
| `aperture.py` | E2 | drawn edge | < 2 s |
| `lucas_kanade.py` | window solution by hand case, steps, pyramid, against `cv2.calcOpticalFlowPyrLK` | scene, gravel | < 10 s |
| `check_and_score.py` | round trip, regions, four library or own methods | scene | < 15 s |
| `real_pair.py` | Fl and medians on Motorcycle | scikit-image | about 30 s |
| `smooth_flow.py` | Horn-Schunck, weight sweep | scene | < 15 s |
| `correlation.py` | volume, coarser copies, lookup, against torchvision's `CorrBlock`; library RAFT with random weights for shapes only | scene | < 15 s |
| `small_raft.py` | E8b; trains on a graphics card if present, short CPU mode otherwise | generated pairs | about 13 min for 3,000 steps on an RTX 2060, in two resumable parts; CPU time to be measured |
| `follow_points.py` | E9 | 48 frames | about 30 s |
| `forwards_or_backwards.py` | E10 | three textures | < 20 s |

Library route for real use: `torchvision.models.optical_flow.raft_large(weights=...)`. Read in the installed source: sides divisible by 8 and at least 128 px, input in [-1, 1], returns one flow per update, 12 updates by default. **Weights are not on this machine**, so the page labels that snippet as not run.

## 9. Data and rights

- Coffee: "No copyright restrictions. CC0 by the photographer (Rachel Michetti)", scikit-image docstring. Gravel, grass, brick: CC0, docstrings read.
- Cup outline: made for this site by the Digital Images author.
- Motorcycle: https://vision.middlebury.edu/stereo/data/ grants permission "to use and publish all images and disparity maps on this website"; credit Scharstein et al., GCPR 2014. Loaded from the reader's scikit-image.
- No person appears. OpenCV's pip package ships no sample pictures. No real video is used: the page says so, and that camera shake, blur, compression and lighting are therefore untested.

## 10. Practice (answers live only in the page's answer panels and a check script)

1. **Compute** a flow from a new small window's gradients and time differences, then say which direction is less certain.
2. **Read** three G matrices from unnamed places; order them by trust and name the kind of place.
3. **Diagnose** a drone clip whose flow is good at 60 frames per second and useless at 10; choose between more steps, more levels and a larger window, and say what would settle it.
4. **Critique** a report: "mean error 0.4 px, so the detector of moving parts works", where parts cover 2% of the picture. Ask for the right tables.
5. **Construct** a scene in which the round-trip check passes and the flow is wrong.
6. **Trace** one lookup: from a given estimate and radius, which cells are read at each size, and can the true match be reached?
7. **Code:** add a "restart from the reference frame" rule to the chain, choose its threshold on one clip and test it on another.
8. **Design:** pick a time representation for a sensor that must tell a door opening from closing, and defend it with an exact argument.

Values are new, none is a lab state. The hints in the body do not name a failing case for number 5.

## 11. Coverage against canonical treatments

Foundations of Computer Vision (visionbook.mit.edu) chapters 46-49; Baker et al. 2011; RAFT paper. Szeliski chapter 9 was not read.

| Idea | Decision |
| --- | --- |
| Motion field, brightness constancy, aperture, gradient method, iteration, pyramid, Horn-Schunck, evaluation | in |
| Block matching for flow | one paragraph in 5, linked to Camera Geometry |
| Motion field of a moving camera, focus of expansion, time to contact | one paragraph in 1: turning gives flow that does not depend on depth, travelling gives flow that does. Rest to SLAM and Depth |
| Robust costs, TV-L1 | one sentence in 8 and a row in the table |
| Affine and layered motion | one sentence in 4 and 6 |
| Training on synthetic scenes; training from warp error alone | short paragraph in 9; E7 already shows why warp error needs care |
| FlowNet, PWC-Net | one sentence each as the step before RAFT |
| Interpolation error, angular error | one sentence in 7 |
| Event cameras, scene flow | out |

## 12. Claim ledger (accessed 23 December 2026)

| Claim | Source | Status |
| --- | --- | --- |
| Flow is the apparent motion of brightness; it can differ from projected 3D motion | Baker et al., IJCV 2011; Horn & Schunck 1981 (turning uniform sphere, moving reflections) | text read |
| Error by region (near edges, untextured); interpolation error correlates only partly with end-point error | Baker et al. 2011 | read |
| Constraint line at distance abs(I_t) / slope; smoothness fills areas without slope; trouble at hiding edges | Horn & Schunck 1981 | read (scanned text) |
| Repeated step, half a wavelength, smoothing widens the range and loses detail, coarse to fine | Lucas & Kanade 1981 | pages 2-4 read |
| Pyramid gain, window and level advice, choosing points by smallest eigenvalue | Bouguet, pyramidal implementation note, https://www.cs.ucf.edu/courses/cap4453/bouguetopticalflow.pdf | read |
| Smaller eigenvalue as the score, credited to Shi and Tomasi 1994 | MIT 16.485 notes 12-13, https://vnav.mit.edu/material/12-13-featureDetectionAndTracking-notes.pdf | passage read. The 1994 paper could not be opened (three hosts); do not cite it as read |
| Round-trip rule, motion-boundary stop, long tracks by chaining | Sundaram, Brox & Keutzer, ECCV 2010 | read |
| Fl: correct if error < 3 px or < 5% | KITTI 2015 flow page | read |
| RAFT mechanism: features at 1/8 size; volume; pooling over the second picture's axes with sizes 1, 2, 4, 8; lookup at all sizes (radius 4 at the coarsest covers 256 px); start at zero; tied weights; loss weights 0.8^(N-i); gradient stopped through the current estimate; 12 updates in training; learned 8x enlargement | arXiv 2003.12039, sections 3-4 | read |
| RAFT evidence: Sintel final 2.86 px, KITTI 5.10%; GRU 1.63 against plain convolution 2.04; shared 1.63 against unshared 1.96; range 32 px 2.91 against all pairs 1.63 | same, table of ablations | read; page says which training set and split each number uses |
| torchvision's large model has 5,257,536 parameters, small 990,162 | counted here | run |
| SEA-RAFT: mixture loss, regressed first flow, 3.69 px and 0.36 one-pixel outlier rate on Spring | arXiv 2405.14793 abstract | read; the unit of 0.36 is stated as printed |
| WAFT replaces the volume with warping at higher resolution | arXiv 2506.21526 v3 (6 February 2026) | read in part |
| MegaFlow: global matching on pretrained features, then small refinements | arXiv 2603.25739 v2 (7 July 2026) | abstract only |
| Point tracking task and scores; chaining RAFT against a tracker (DAVIS AJ 30.0 against 38.4) | TAP-Vid, arXiv 2211.03726 | read |
| Tracks over 8-frame windows; lost if hidden longer than the window | PIPs, arXiv 2204.04153 | read |
| Independent matching, then refinement | TAPIR, arXiv 2306.08637 | read in part |
| Tracking points together helps hidden ones | CoTracker, arXiv 2307.07635; CoTracker3, 2410.11831 | read in part |
| Flow from one query frame to every other frame; 1/8 grid, windows of 16; weaker than SEA-RAFT on Sintel | AllTracker, arXiv 2506.07310 v2 | read in part |
| Warping instead of a volume for tracking | CoWTracker, arXiv 2602.04877 (4 February 2026) | abstract only |
| 2D convolution over stacked frames loses the time axis after the first layer; 3 x 3 x 3 kernels | C3D, arXiv 1412.0767 | read in part |
| RGB 71.1, flow 63.4, both 74.2 on Kinetics | I3D, arXiv 1705.07750 | read |
| Divided attention; space-only close on Kinetics (76.9 against 78.0), far behind on Something-Something v2 (36.6 against 59.5) | TimeSformer, arXiv 2102.05095, Table 1 | read |

Statements about "current" systems carry the date of the paper and are not ranked. The Spring leaderboard was not readable; no claim about the present best.
Before publishing, reopen the passages marked "in part" for the exact sentence used.

**Further learning (opened):** Foundations of Computer Vision, chapters 47-49 (free, online); the RAFT paper; TAP-Vid paper.

## 13. Opening bridge and endings

- **Opening:** two pictures of a cup on stones, a moment apart. Your eye says the cup slid right and the ground slipped left. The arrays only say that 19,200 numbers changed. From "which numbers changed" to "what went where" is this lesson.
- **Ending links:** Pose Estimation & Action Recognition (planned): naming what people do. Camera Geometry, Calibration & Stereo Vision: two cameras, where the row to search is known. Visual SLAM & Visual Odometry (planned): the camera's path from tracked points. Depth Estimation & Monocular 3D Understanding (planned): distance from motion. Foundation Models for Segmentation (SAM, SAM 2) (planned): following a whole object. Video Generation Architectures & Training: making motion. Self-Supervised Learning for Video (VideoMAE, V-JEPA 2) (planned).
- **Links others should gain:** Video Generation section 7 and its ending (drop "(planned)" when this is published); Camera Geometry's ending likewise; Pose & Action, SLAM, Depth, SAM 2 when written. Camera Geometry's hidden-pixel section could point to section 6.

## 14. Terms and symbols introduced (for nlpcv-terms.md)

motion field; optical flow D(u, v) = (dx, dy); frames I1, I2, I[t]; brightness constancy; I_u, I_v, I_t; constraint line; aperture problem; normal flow (the part along the slope); window matrix G with lambda1 >= lambda2, right side r; warp I2 back to I1; pyramid level; hidden pixel (Camera Geometry's "occluded pixel", same meaning); forward / backward flow, round trip, tolerance; end-point error (EPE), Fl; warp error; smoothness weight alpha; features F1, F2; correlation volume C[v, u, v', u'], lookup, radius, update k, estimate D_k; chain, drift, anchor frame, visibility; space-time slice, space-time kernel; order-blind (gives the same output for a clip and its reverse).

Clash avoided: frames of a clip are written I[t], so I_t is only the brightness difference.

## 15. Open points for the design reviewer

1. Eleven teaching sections. If that is too long, section 8's derivation is already in the deeper part; the next candidate is the real-pair table in 7.
2. Section 10 could be a lesson of its own. It is kept to chain, anchor and visibility, with trackers in one paragraph.
3. Five labs. B and C carry most. With the trained small RAFT now working, D could use its features and show its saved estimate after each update; decide between that and the untrained similarity map.
4. No real video is on this machine. Is synthetic motion of real photographs plus one real pair enough for "video understanding"?
5. The reader order puts Pose & Action before this lesson although it uses flow in one family of models. A link each way is proposed, not a reorder.

## Closure round 1: a fair DIS, plan written before any run (24 December 2026)

- **Input.** Both methods get the same pictures: made values cut to 0 to 255 and rounded to 8 bits. The saved networks are used as they are (they were trained on uncut values).
- **Tuning pairs.** 300 pairs from `make_pairs` with random seed 7 and the four TRAINING photographs (gravel, grass, brick, coffee). No test photograph is opened by the tuning program.
- **Grid.** Preset MEDIUM (patch 8, step 3) with: finest scale 0, 1, 2; picture as it is or doubled in size (cubic); contrast as it is or stretched (one straight line for both frames of a pair, darkest value of the two to 0, brightest to 255); descent steps 25, 50, 100; rounds of smoothing (variational refinement) 0, 5, 10. 3 x 2 x 2 x 3 x 3 = 108 settings.
- **Measure.** Mean end-point error over all visible pixels of the 300 tuning pairs together, the headline number of the page's table.
- **Rule.** Lowest mean after rounding to 0.01 px; ties by lower median, then by order in the grid.
- **What is already known.** The reviewer tried "doubled and stretched" on the test pairs (mean 1.45, median 0.20). It is in the grid like any other setting and does not decide. The test pairs were scored on 24 December with DIS at finest scale 0, and again by the reviewer; the second scoring is therefore not a first look, and the page will say so.
- **Test.** The chosen DIS and the three saved networks, once, on the same 300 test pairs, with the split: Hubble picture in the pair or not. Per pair, the photographs used are saved.

### Results of the fair comparison (24 December 2026)

- **Chosen by the rule:** finest scale 0, picture doubled, contrast as it is, 100 descent steps, 10 rounds of smoothing: 1.94 px mean, 0.161 median on the 300 tuning pairs (the untuned setting: 2.32 and 0.171). 100 and 10 are the ends of the grid; the grid was not extended after the run. The reviewer's candidate (doubled and stretched) was not chosen.
- **Test, 300 pairs, 8-bit pictures for all, mean / median of visible pixels:** tuned DIS 1.42 / 0.19; networks after 12 updates 0.84 / 0.33, 0.86 / 0.34, 0.85 / 0.34.
- **Split (mean of pair means; network lower on):** all 300: DIS 1.47, networks 0.86 to 0.88, 59 to 62%. With the Hubble picture (168): 1.81, 0.84 to 0.86, 80 to 82%. Cat and coins only (132): 1.02, 0.88 to 0.90, 33 to 36%; difference -0.12 to -0.14 px, intervals from about -0.30 to between -0.00 and +0.03. The Hubble pairs hold 90 to 91% of the gap.
- **Order of events:** scored first with DIS untuned and uncut input for the networks (DIS 1.69 / 0.13; networks 0.82 to 0.84 / 0.32 to 0.33; lower on 69 to 71%); then by the reviewer; then the plan above; then tuning; then this one scoring. The page says that the pairs had been scored before.
- **Hidden pixels in the same motion, 10 px apart:** wrong by 9.1 (gravel), 9.2 (grass), 9.6 px (brick); the rest by 0.15, 0.96, 3.64 px. The share changes because of the rest.
- **TAPIR sections 3.1 and 3.2, CoTracker sections 3.1, 3.2, 4.1 and 4.2** read through a page reader: frame-by-frame matching, then local score maps over several iterations with occlusion; tracks joined by attention, updates repeated, joint tracking helps hidden points more than visible ones. The table row above that says "abstract" for both is replaced by this line.
