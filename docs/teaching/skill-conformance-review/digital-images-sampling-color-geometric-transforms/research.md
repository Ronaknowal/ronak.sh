# Digital Images, Sampling, Color & Geometric Transforms: research and design record

Topic id `digital-images-sampling-color-geometric-transforms`. New lesson, revision 1, full mode, stage 1 (design).
Author record; not an independent review. Section 14 lists how each design-review finding was resolved. Sources opened 23 December 2026 unless stated.
Local versions behind every library statement: Python 3.12.8, NumPy 2.4.4, Pillow 10.2.0, OpenCV 5.0.0,
PyTorch 2.6.0, torchvision 0.21.0, scikit-image 0.25.2, SciPy 1.16.2, CPU.

## 1. Scope

**Title** kept: it names the four things taught. **Level** foundation, depth core. **Reader:** can index a NumPy array and
multiply a matrix by a vector; has not trained a vision model.

**Prerequisites (exact titles, both published):** "NumPy: Arrays, Broadcasting & Vectorization";
"Vectors, Matrices & Tensor Operations". No additions needed. Neither teaches homogeneous coordinates (searched), so this lesson
does. Fourier analysis is linked for depth and is not required.

**Outcomes** (blueprint outcomes 1 and 2 expanded):
1. Say what one stored number in a photograph is: where, which channel, which code, how much light.
2. State size, axis, channel, origin and pixel-centre conventions, and convert a position between them.
3. Compute one resized pixel by hand; say which source pixels it read and which it ignored.
4. Explain why shrinking without averaging invents patterns, and choose a filter.
5. Write one matrix for crop, resize, flip and rotation; apply it to pixels, points, boxes and masks; undo it.
6. Decide whether a transform leaves the label true, changes it or removes it.
7. Find a silent channel, range or coordinate error with a small test.

**Overlap decisions**

| Match found | What it teaches (read) | Decision |
| --- | --- | --- |
| Computer Vision Libraries (published) | HWC/CHW, BGR, mean/std, edge boxes, crop and flip of a box, nearest for class IDs, typed tensors, on a 6 × 4 made-up image | Same core, different use. It is the library contract; this lesson explains why the rules are true and adds light, colour, resampling, aliasing, matrices, rotation, half pixels. HWC/CHW/BGR and flip get a two-sentence reminder and a link. Its box convention is kept unchanged. |
| Convolution, Pooling & Receptive Fields (published) | filters; input pixel centres at 0.5, 1.5, …; a 1-D sampling-phase example; Zhang's anti-aliasing | Same centre convention, so nothing to reconcile. Link for filters and for aliasing inside a network. |
| Complex Numbers, Fourier & Laplace Transforms (published) | aliasing in time, sampling theorem, sinc, replicas | Own the 2-D picture and the resize consequence only. Link for the proof. |
| Geometry, Trigonometry & Coordinate Reasoning (published) | rotation, screen y down, active and passive change of frame | Link for the rotation formula. |
| Vision Transformers (published) | `align_corners=False` formula used once | This lesson derives it. Propose a back link. |
| Data Annotation & Labeling (published) | how labels are made | Link. |
| SSL Augmentations (planned), Image Classification (planned) | augmentation policy and its effect on accuracy | Only "is the label still true?" here. |
| Camera Geometry (planned) | pinhole model, intrinsics, homographies | Stop at affine maps; one sentence names the perspective row. |
| Object Detection, Segmentation, Pose (planned) | IoU, AP, mask metrics, OKS | Not used here. Offsets are given in pixels, never as IoU. |
| Super-Resolution (planned) | recovering detail | One sentence: enlarging adds no detail. |

No topic note exists for this id; the unassigned inbox holds nothing for it. The ownership table in the batch brief fits.

## 2. The conventions this lesson fixes for the module

| Thing | Convention stated | Reason |
| --- | --- | --- |
| Array index | `I[r, c]`, row then column, both from 0 at the top left; colour `I[r, c, k]` (HWC); tensors `[N, C, H, W]` | NumPy, OpenCV, PyTorch |
| Size | shape is (H, W); "600 × 400" in words is W × H and is always labelled | Pillow `size` and OpenCV `dsize` are (W, H); NumPy shape and torchvision `Resize` are (H, W) |
| Point: **edge coordinates** | (x, y) in pixels, x right, y down, origin at the **outer top-left corner** of the image; the image covers [0, W] × [0, H] | boxes and sizes scale with no correction |
| Pixel centre | pixel (r, c) has centre (x, y) = (c + 0.5, r + 0.5); the pixel holding a point is (⌊y⌋, ⌊x⌋) | PBRT 4 §8.1.4; torchvision, Pillow, detectron2 and the published Convolution lesson agree |
| Point: **index coordinates** | (u, v) = (x − 0.5, y − 0.5); the top-left pixel's centre is (0, 0); the array reads `I[v, u]` | camera formulas, OpenCV warps and corner finders use them; module rule in nlpcv-terms.md |
| Box | [x₁, y₁, x₂, y₂] in the same coordinates; width x₂ − x₁; covers `I[y1:y2, x1:x2]` when whole | same as Computer Vision Libraries; COCO stores [x, y, w, h] with [0, 0, 1, 1] around the first pixel |
| Matrix | M is 3 × 3, acts on a column (x, y, 1), and goes **source → output**; warping reads through M⁻¹ | one matrix serves pixels and annotations |
| Angle | R(θ) with positive θ turns the x axis toward the y axis, so it looks **clockwise** on screen because y points down | must be said: libraries differ (below) |
| Colour | R, G, B order; V is the stored sRGB code scaled to 0–1; L is linear light; Y is luminance (from L); Y′ is luma (from V) | keeps code and light apart |

A pixel is a **sample**, not a little square (Smith 1995; PBRT). The square cell is how the page draws the grid and defines
the corner origin. The lesson says this once, where the coordinate system is introduced, and says Smith himself prefers samples on
the integers: the half-pixel origin is a choice, not a fact.

### Checked against the libraries (run locally)

| Behaviour | Result |
| --- | --- |
| Enlarge [0, 100] to 4 | OpenCV, Pillow, torch default: 0, 25, 75, 100 (half-pixel centres). torch `align_corners=True`: 0, 33.3, 66.7, 100 |
| Nearest, [0…70 step 10] to 4 | OpenCV `INTER_NEAREST` and torch `nearest`: 0, 20, 40, 60. Pillow, OpenCV `INTER_NEAREST_EXACT`, torch `nearest-exact`: 10, 30, 50, 70 |
| One bright pixel in 16, shrink to 4 | OpenCV `INTER_LINEAR` and torch `interpolate` default: all zeros, the pixel is lost. Pillow, torch `antialias=True`, torchvision `v2.Resize` default: 0, 0.156, 0.094, 0. `INTER_AREA`: 0, 0.25, 0, 0 |
| Cubic coefficient | OpenCV and torch default behave as a = −0.75; Pillow and torch with antialias as a = −0.5. All overshoot a step |
| Matrix direction | OpenCV `warpAffine`: source → output unless `WARP_INVERSE_MAP`. Pillow `transform(AFFINE)` and torch `affine_grid`: output → source |
| Matrix origin | `warpAffine` puts pixel centres on whole numbers; enlarging [0, 100, 200] by 2 gives 0, 50, 100, 150, 200, 200 until the matrix is rewritten as T(−½) M T(½), which gives 0, 25, 75, 125, 175, 200, the `resize` answer. Pillow's `transform` already uses the corner origin |
| Centre for `getRotationMatrix2D` | needs ((W−1)/2, (H−1)/2) = (299.5, 199.5) to match this lesson's rotation about (300, 200); difference 3 × 10⁻¹⁴ |
| Positive 90° | counterclockwise in Pillow `rotate`, OpenCV `getRotationMatrix2D`, torchvision `rotate`; **clockwise** in torchvision `affine` (its documentation says so too) |
| `v2.Resize` size | (H, W); `cv2.resize` dsize (W, H) |
| Colour order | OpenCV decodes BGR; `IMREAD_COLOR_RGB` exists. OpenCV orders YCrCb, Pillow YCbCr |
| 8-bit HSV | OpenCV hue 0–179, Pillow 0–255: the same pixel [200, 60, 30] gives hue 5 and 7 |
| Grey | Pillow `L`, OpenCV and torchvision all give 98 for that pixel: weights 0.299, 0.587, 0.114 on stored codes |
| EXIF rotation | OpenCV colour decode applies it; `IMREAD_UNCHANGED`, Pillow `open` and torchvision `decode_image` (default) do not |
| Boxes | `v2` flip and resize follow the edge convention; `rotate` returns the box around the turned corners; `v2.functional.rotate(…, 90)` moves box and pixels together |
| Mask to box | torchvision `masks_to_boxes` returns the last pixel's **index**: mask over columns 3–6, rows 2–4 gives [3, 2, 6, 4]; the edge box is [3, 2, 7, 5] (run) |
| COCO keypoints | integers in [0, W − 1]: index coordinates. detectron2's loader adds 0.5 and says why in a comment (source read) |
| Not available here | keypoint tensors: documented in the current torchvision, absent from 0.21. The OpenCV 5.x header lists selectable resize coordinate modes; the 5.0.0 Python build does not expose them. The page will not show either as run |

The scratch resize (a weight matrix per axis) matches torch, OpenCV and Pillow to ≤ 0.006 on a 0–255 scale at three sizes, with and
without antialiasing, and the a = −0.5 cubic matches Pillow to 10⁻⁵. The scratch warp matches torchvision to 0.004, converted
OpenCV to 0.003, Pillow to 8 × 10⁻⁶ in the interior; the unconverted OpenCV matrix is off by up to 56 levels.

## 3. Running example

Scikit-image's `coffee` photograph, W = 600, H = 400, RGB, 8 bits. Its docstring says CC0 by the photographer, Rachel
Michetti, courtesy of Pikolo Espresso Bar. Unequal sides expose swapped axes. No person is shown. A copy is shipped with the
programmes so they run offline.

Labels are **drawn by hand for this lesson** (the page will say so): saucer, cup and spoon outlines in edge coordinates, one
mask with IDs 0 table, 1 saucer, 2 cup, 3 spoon, and a few keypoints (handle, spoon tip). A pixel belongs to a shape when its
centre is inside. Outlines were redrawn in stage 2 after an enlarged overlay showed the saucer line inside the real rim. Shares of table, saucer, cup and spoon: 0.524,
0.240, 0.206, 0.030. Checked again by overlay.

Small strips and grids are made up for hand arithmetic. `brick` (CC0, from its docstring) shows aliasing in a real texture.

## 4. Concept ladder, in reading order

| § | Needs | Adds | Question that leads on |
| --- | --- | --- | --- |
| Opening | – | Cup photo with its box and mask after a careless resize: every array has a legal shape and the outline no longer fits | What does one stored number mean? |
| 1. A photograph is a grid of samples | array indexing | Scene light → lens → sensor cell collects light over an area → rounding to codes → array. Zoom from photo to 6 × 4 patch to three channel grids to one entry. H, W, C. Sampling (where) and quantisation (how finely). Sensor mosaic in one drawing | The number 128: is it half as bright as 255? |
| 2. Codes are not light | §1 | sRGB curve; 128/255 decodes to 0.216 of full light; half the light is code 187.5. Why the curve exists: 118 of 256 codes lie below 18% light against 46 with even spacing. Averages belong to light: a fine black and white check averages to code 128 or 188. Which one do libraries use? The codes | How do three such numbers make a colour? |
| 3. Three numbers make a colour | §2 | Three primaries; the same triple needs a colour space (sRGB against others, profiles). Luminance from L, luma from V. Hue-saturation-value, luma-chroma and why JPEG stores chroma more coarsely, Lab in one line each: what question each answers. Alpha and premultiplying | To move or resize anything we must say where a pixel is |
| 4. Where is a pixel? | §1 | Corner origin, centre + 0.5, floor back; points, boxes, W − x flip against W − 1 − c for indices. Three grids on one ruler: half-pixel, aligned corners, corner-stride. Derive the resize rule: x scales by s, so c_src = (c_out + 0.5)/s − 0.5 | The answer falls between samples; what value goes there? |
| 5. A value between samples | §4 | Nearest, then linear by hand in one dimension, then bilinear as two passes, cubic with overshoot. Borders. Enlarging adds no detail | What happens when the grid gets coarser? |
| 6. Shrinking can invent patterns | §5, averages from §2 | Stripes read every fourth pixel; brick wall real case; the skipped pixels. Repair: widen the filter by the shrink factor, trace weights 1/9, 2/9, 3/9, 2/9, 1/9. Library defaults. Fourier view linked | Resize is one map; how do we write crop, flip and rotation too? |
| 7. One matrix for every move | §4, matrix product | Scale and shift; why a third coordinate; crop, resize, flip, rotation about a centre; order matters; compose and invert. Forward placing leaves holes, so read backwards. Compose first, resample once | The picture moved; do its labels still fit? |
| 8. Move the labels with the picture | §7 | Points through M; box through its four corners, and why it grows; boxes cut at the edge; masks: same map, no mixing of IDs, one layer per class for soft votes; empty space filled with an ignore ID. Left and right names after a flip. When the label itself changes (mirrored text, rotated 6, recoloured fruit) or leaves the frame | How would we notice a mistake? |
| 9. Find the silent mistake | all | Four small tests: one known pixel, one off-centre mark, round trip, overlay. Table of symptom → cause. Measured size of each mistake in CLIP features | practice |
| 10. Libraries at a glance (deeper) | §4–§8 | The convention table above; the T(−½) M T(½) conversion; the joint torchvision route | – |

First reading: §1, §2 to the averaging result, §4–§8, §9. Deeper: rest of §2, colour spaces in §3, cubic in §5, §10.

### Coverage check against canonical treatments

*Foundations of Computer Vision* (Torralba, Isola, Freeman; free online), ch. 8, 20, 21, 36, 38, and PBRT 4 ch. 8 (free). They treat
spectra, metamers, delta trains, DFT of decimation, pyramids and MIP maps, which are omitted or linked: spectra and metamers get one sentence
(three numbers cannot hold a spectrum), Fourier goes to its own lesson, pyramids get one sentence. They do not treat gamma-coded
averaging or annotation conventions in the depth needed here, so those come from CSS Color 4 and the library sources.

## 5. Foundational drawings

Each appears before its walkthrough, sits on the page background, and stacks at narrow widths. Colours: R, G, B only for channels;
amber for source samples, cyan for output samples; box, mask and keypoint keep one hue each and also differ in shape.

1. **From light to array** (§1): scene patch, sensor cells with the mosaic, codes, array. The canonical imaging picture.
2. **Zoom ladder** (§1): photo → outlined 6 × 4 patch → three stacked channel grids drawn as slabs → `I[r, c, k]`, real values.
3. **sRGB curve** (§2): code against light, marks at 128 and 187.5, and two code rulers (even spacing against sRGB).
4. **Check pattern averages** (§2): the pattern beside its two flat averages.
5. **One pixel, four descriptions** (§3): RGB, HSV, luma-chroma, luminance for a cup pixel, plus chroma and luma planes of the photo.
6. **Pixel ruler** (§4): 4-pixel row with edges 0–4, centres, indices, a box, and its flip.
7. **Three grids** (§4): 4 outputs over 8 inputs under the three rules, with the source positions marked.
8. **Bilinear cell** (§5): four samples, the point, the four opposite-area weights.
9. **Skipped pixels** (§6): stripes, the samples read, the false stripe; then the widened triangle over the same pixels.
10. **Brick wall shrunk by 8** (§6): every eighth pixel, OpenCV linear, area average. Real outputs.
11. **Holes** (§7): forward placing against reading backwards on a small grid.
12. **Matrix chain** (§7): crop → resize → rotate as frames with their matrices, one point followed through.
13. **Box after a turn** (§8): cup outline, turned box, box around its corners, box around the outline.
14. **IDs mixed** (§8): row [0, 0, 3, 3] doubled: floats 0.75 and 2.25 become IDs 1 and 2, "saucer" and "cup" between table and spoon.
15. **Error strip** (§9): the same photo under each mistake, with its measured similarity.

## 6. Labs (all run in the page from a model; no prediction gates)

| Lab | Question | Model | Controls | Null case |
| --- | --- | --- | --- | --- |
| Light mixer (§2) | What flat grey matches a fine pattern of two codes? | exact sRGB curve, both averages | bright code; share of bright pixels | equal codes, or share 0 or 1: both averages agree |
| Resize one row (§5–§6) | Which source pixels does this output pixel read, with what weights? | the weight matrix from the programme on a 16-value row | output length 4–32; filter (nearest, linear, widened linear); pick output cell | length 16: every filter copies the row |
| Stripe shrinker (§6) | When does a stripe become a false stripe? | 2-D stripes drawn on a canvas, shrunk by k | stripe period; angle; average first on or off | long periods: both routes agree |
| Move the cup (§7–§8) | Do box, mask and keypoints still fit after the same map? | scratch warp of a 150 × 100 copy, M shown | angle; scale; sideways shift; switch: leave the half pixel out | angle 0, scale 1, shift 0: nothing moves. The switch has no effect for a pure shift, which the prose explains |

Rounded values, all reachable states, label collisions and a practice-leak grid will be swept in stage 2.

## 7. Programmes (`public/learn-code/digital-images/`)

| File | Does | Data | Expected time |
| --- | --- | --- | --- |
| `pixels.py` | load, shape, one entry, channel order, sizes in each library | `coffee.png` | 1 s |
| `light.py` | sRGB decode and encode, both averages, luma against luminance, codes per light range | none, `coffee.png` | 1 s |
| `resize.py` | weight matrix by hand, bilinear and widened, then torch, OpenCV, Pillow on the same input | `coffee.png` | 2 s |
| `aliasing.py` | error of every-kth, plain linear, widened filters against the box average | `brick.png` | 1 s |
| `warp.py` | matrices, inverse reading, round trip, libraries after conversion, repeated against composed turns | `coffee.png` | 3 s |
| `annotate.py` | image, box, mask, keypoints through one M; clipping; ID check; torchvision joint route | `coffee.png`, hand labels | 2 s |
| `silent_errors.py` | CLIP image features under each mistake | 12 pictures shipped with scikit-image; local `openai/clip-vit-base-patch32` | 1 min; needs weights, said on the page |

Before stage 2 publishes any of the 12 pictures, each docstring's licence note is checked; the programme only reads the installed copies.

### Results already measured (scratch experiments)

- **Coded against linear averaging** on the coffee photo, box shrink, mean difference in levels: 1.3 (by 4), 2.4 (by 8), 5.1 (by 20);
  largest 59. The check pattern is the extreme (127.5 against 187.5); a photo is mostly smooth, so its change is smaller but visible at edges.
- **Brick, 512 → 64 (by 8)**, root-mean-square error against the 8 × 8 box average: every eighth pixel 23.6; OpenCV linear 13.2;
  Pillow bilinear 4.5; bicubic 3.4. The spread of the reference is 18.0. `INTER_AREA` is 0 by construction, so it is not a contestant.
  Every-eighth sampling also reads 3.5 px off centre; plain linear is centred, so its 13.2 is not a shift. It reads 4 of 64 pixels.
- **Turns:** 36 turns of 10° with resampling each time: 20.0 dB (nearest), 24.3 (linear), 24.8 (cubic). One composed matrix returns the
  photo exactly. +30° then −30°: 33.1, 34.4, 39.3 dB. Centre disc only.
- **Box growth:** with the redrawn outlines the box around the turned corners of the cup's box has 1.76 times the area of the true box at 30°, the spoon's 1.44;
  both 1.00 at 90° (`annotate.py`).
- **Mask IDs:** on the photo, mixing IDs gives a class absent from the pixel's own source block for 0.26% (linear) and 0.52% (area) of
  output pixels when shrinking by 4, 2.0% (area) by 20; nearest 0. Small shares, all at borders. Nearest and per-class votes give nearly
  the same class shares here, so the page will not claim that voting is better on this photo. A one-pixel line at column 5 disappears
  when a 12-wide mask is shrunk to 4 by nearest.
- **Missing half pixel:** offset (k − 1)/2 source pixels when shrinking by k: 1.5 at 4, 3.5 at 8, 7.5 at 16.
- **CLIP features**, mean cosine similarity to the correct input, 12 pictures (lowest picture in brackets): not dividing by 255 0.60 (0.33);
  reshape instead of permute 0.61 (0.35); no mean/std 0.91 (0.83); height and width swapped 0.92 (0.76); nearest resize 0.96 (0.90);
  BGR 0.97 (0.84), or 0.94 on the six colour pictures; linear light 0.97 (0.96); OpenCV linear 0.985 (0.96). Baselines: different
  pictures 0.54 on average, highest pair 0.89; one-pixel shift 0.992 (0.97); mirror 0.993 (0.98). Reading allowed: the large mistakes are
  obvious in features, the small ones are not much bigger than a one-pixel shift. Not allowed: anything about accuracy, or other models.
- **JPEG:** a one-pixel red and blue check stored with coarse chroma comes back purple (102, 0, 102); the coffee photo at quality 90 changes
  by 2.9 levels on average against 2.4 with full chroma.

## 8. Hurdles and misconceptions

| Misconception | Where met |
| --- | --- |
| RGB numbers are amounts of light (blueprint) | §2 curve, mixer |
| A pixel is a little square | §4, once |
| (x, y) indexes an array | §4 ruler; test 1 in §9 |
| All libraries resize the same way | §5, §6, §10 table |
| Bilinear shrinking averages the picture | §6: it reads four pixels |
| Aliasing is blur, or can be cleaned up later | §6: two scenes, same samples |
| Interpolating class IDs is harmless rounding (blueprint) | §8 drawing 14 |
| Turning two corners turns a box | §8 drawing 13 |
| A flip never changes a label | §8 |
| If the shapes match, the input is right | §9 |

## 9. Practice (tasks only; answers stay in the lesson's solution disclosures)

1. Find a value and a box in an array from a described picture; name the axis mistake in a given line of code.
2. Combine two exposures or patches as light, not as codes.
3. Resize a short row by hand under the half-pixel rule; say which rule a given output came from.
4. Diagnose a shrunk fabric picture with bands: cause, test, repair.
5. Write the matrix for a crop, resize and flip; map a point there and back.
6. **Main task (blueprint):** implement one transform for image, box, mask and keypoints. Success: round trip below a stated tolerance,
   mask IDs a subset of the source IDs, box equal to an independent box from the mask within one pixel, lost objects lose their labels.
7. Four augmentations and four tasks: which labels stay true, change or vanish?

Each has a hint and a solution, with new numbers and settings outside every lab's range. A leak check covers the body, drawings, output and lab grid.

## 10. Terms and symbols introduced (for nlpcv-terms.md)

- H, W, C; r, c, k: height, width, channels; row, column, channel index.
- (x, y): position in pixels from the outer top-left corner, y down. Pixel centre (c + 0.5, r + 0.5).
- box [x₁, y₁, x₂, y₂]: edge coordinates, width x₂ − x₁.
- V, L: stored sRGB code in 0–1; linear light in 0–1. Y luminance (from L). Y′ luma (from V).
- s: scale, output size over source size. k as a **shrink factor** clashes with the channel index: the shrink factor will be written q = 1/s.
- M: 3 × 3 matrix, source → output. T(tₓ, t_y), S(sₓ, s_y), R(θ), positive θ clockwise on screen.
- Terms: sample, quantisation, transfer curve, luma, chroma, half-pixel centres, resampling, aliasing, antialiasing (widened filter),
  homogeneous coordinates, affine map, inverse mapping, ignore ID.
- Warnings for later authors: Convolution uses (u, v) for output row and column. The rule for (x, y), (u, v), K_xy and K_uv is the one in nlpcv-terms.md; K itself stays in Camera Geometry.

## 11. Opening bridge and ending links

**Opening:** a cup, its box and its mask, resized by three calls that all run. The outline is now off the cup. Nothing crashed. The lesson finds out why.

**Ending** (by name, no position words): Computer Vision Libraries (tool contract), Convolution (what a network does with the grid), Fourier (the sampling
theorem), Image Classification (planned), Object Detection (planned), Segmentation (planned), Camera Geometry (planned), Super-Resolution (planned).

**Links other lessons should gain:** Computer Vision Libraries §3–§4; Convolution, receptive-field centres and the sampling-phase passage; Vision Transformers,
the position-resize formula; Fourier §7 "periodic patterns in images".

## 12. Claim ledger

"Read" means the cited part was opened as text.

| Claim | Source and what was read |
| --- | --- |
| Continuous = discrete + 0.5; an image W wide covers [0, W); pixels are point samples | PBRT 4, §8.1.4, https://pbr-book.org/4ed/Sampling_and_Reconstruction/Sampling_Theory (read) |
| A pixel is a point sample; Smith prefers integer sample positions | A. R. Smith, memo 6, 1995, http://alvyray.com/Memos/CG/Microsoft/6_pixel.pdf (pp. 1–6 read) |
| Three resize grids; index flip against coordinate flip; `warpAffine` integer centres; COCO polygons and keypoints appear to differ by 0.5 (the author's inference) | Y. Wu, "Where are pixels?", 2021, https://ppwwyyxx.com/blog/2021/Where-are-Pixels/ (coordinate, library and annotation passages read as text; cited only for the choice between the two origins) |
| Boxes are floating-point edge coordinates in [0, width]; COCO keypoints are indices, so the loader adds 0.5 | detectron2 source on GitHub, `structures/boxes.py` and `data/datasets/coco.py` (lines read) |
| `nearest` matches "buggy" OpenCV; `nearest-exact` matches Pillow and scikit-image; antialias matches Pillow; cubic overshoot | PyTorch 2.6 `interpolate` docstring (read in full, installed copy), and run |
| Reads destination → source; forward matrix inverted unless flagged; `INTER_AREA` advised for shrinking | OpenCV 5.x `imgproc.hpp` comments, GitHub (read). The docs site refused the request |
| `rotate` counterclockwise, `affine` clockwise; antialias default True since 0.17 | torchvision 0.21 docstrings (read), and run |
| Pillow filters use all contributing pixels when resizing; (0, 0) upper left; size is (width, height) | Pillow handbook, concepts (page shown is 13.0.0; behaviour run on 10.2.0) |
| sRGB decode constants; linear light is additive; Y is luminance; premultiply before mixing | CSS Color 4, https://www.w3.org/TR/css-color-4/ (read: §10.2 sample code, interpolation with alpha) |
| Fixed-width filters alias when shrinking; the width should follow the factor; this changes FID | Parmar et al., https://arxiv.org/abs/2104.11222 (abstract and §3 passages read; cited only for "many libraries alias when shrinking, and it changes FID") |
| Aliasing, decimation, a hidden-signal attack through strided sampling | Foundations of Computer Vision ch. 20 and 21 (opening sections read) |
| Backward mapping leaves no holes; blur first when shrinking | same book, §38.5 (read) |
| Mirror is fine for scenes, not for letters; crop image and label map alike | same book, ch. 36 (passages read) |
| Three primaries, gamut, spectra seen through three numbers | same book, ch. 8 (§8.2–§8.3 passages read) |
| COCO box [x, y, width, height] from the top-left corner, 0-indexed; keypoints 0-indexed | COCO format page source, GitHub (read); `mask.py` comment: [0 0 1 1] encloses the first pixel (read) |
| Anti-aliased downsampling inside networks | Zhang 2019, https://arxiv.org/abs/1904.11486 (abstract only) |
| Luma weights 0.299, 0.587, 0.114 | ITU-R BT.601-7, and JFIF 1.02 (both read) |
| Luminance weights 0.2126, 0.7152, 0.0722 | ITU-R BT.709-6, items 3.2 and 3.5 (read). BT.709 applies them to its own coded signals too; on this page they are applied to linear light, as CSS Color 4 does for Y |
| JPEG files store luma and two chroma parts; a good chroma reduction includes an averaging filter; sample centres are specified | JFIF 1.02, https://www.w3.org/Graphics/JPEG/jfif3.pdf (read) |
| One colour per sensor cell; one element type at every other position, green in the preferred pattern, because the eye resolves luminance detail best | B. E. Bayer, US patent 3,971,065 (1976), https://patents.google.com/patent/US3971065A/en (description and claims passages read) |
| An image is an array of integers 0 to 255 with three channels | CS231n classification notes (read). They write "Width x Height x 3"; a NumPy array is height first, which the page will point out |

**Dropped, because no source could be read:** why sRGB codes follow vision (only the computed count of codes is stated), Keys 1981 (cubic is described by what it does,
and its two coefficients were confirmed by running the libraries), Heckbert, the W3C sRGB history page.

## 13. Points for the design reviewer

1. Is the corner origin with centres at 0.5 the right module-wide choice, given that OpenCV's warp and probably calibration differ? The author says yes: boxes, sizes
   and crops need no correction, and two published lessons already use it.
2. Is colour (§3) the right size, or should Lab and profiles be cut to a table row?
3. Should `silent_errors.py` stay? It is the only part that needs model weights. The author would keep it, with its limits stated.
4. Positive angles clockwise on screen follow from y down, but three of four library calls do the opposite. The page states it beside the first rotation.

## 14. Design review: how each finding was resolved (stage 2)

1. **Two coordinate systems.** Section 4 now teaches edge coordinates (x, y), then index coordinates (u, v) on the same ruler, with u = x − 0.5, v = y − 0.5, the 640-wide worked
   number, and who uses which. Section 10 shows T(−½) M T(½) as the same change of coordinates. The heading is "4. Where is a pixel? Edge and index coordinates".
2. **Library rows.** `masks_to_boxes` (run) and COCO keypoints (detectron2 loader read) added. `annotate.py` states that its outlines and keypoints are edge coordinates.
3. **Aliasing rule.** Section 6 states: one sample every q pixels keeps a wave only if its period is longer than 2q source pixels, with periods 12 (safe) and 5 (unsafe) at q = 4, then
   links Fourier. The lab uses a smooth cosine stripe. `aliasing.py` prints that the widened filter still leaves a weak false wave (height 0.05 to 0.12).
4. **EXIF orientation** has a sentence and a symptom row in section 9, and a panel in the error drawing.
5. **Practice 6** is now "return predictions through a letterbox", which no programme does.
6. **CLIP.** One plain sentence on the feature vector; red and blue swapped is reported on the six colour pictures; both baselines are in the drawing; no accuracy wording; the paragraph is marked
   deeper and follows the four tests.
7. **Sources.** Read, replaced or dropped as listed in section 12.

Decisions 1 to 4 adopted. Suggestions adopted: the sample is of light already averaged over the cell (§1); scale per axis from the real sizes (§7); the box average is the chosen reference (§6).
Colour: HSV, luma-chroma and Lab share one table; profiles and premultiplied alpha get one sentence each. No finding was rejected.
