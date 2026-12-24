# Digital Images, Sampling, Color & Geometric Transforms: design review record

## Design review (23 December 2026)

Independent reviewer; the author's files were not edited. **Verdict: CHANGES REQUIRED.** The ladder is sound and the library table is unusually careful. Seven changes follow.

**Opened by the reviewer:** *Foundations of Computer Vision* ch. 20, 21 and 36 section lists and the sampling-theorem passages; the coordinate passages of Computer Vision Libraries, Convolution and Vision Transformers; detectron2's COCO loader; COLMAP FAQ. **Run:** an independent check of resize, warp, rotation, box and centroid conventions (scratchpad, `nlpcv-rev/px.py`). The scratch experiments were read; only the library behaviour was rerun.

### Questions decided (section 13)

1. **Corner origin: yes, for (x, y).** The two published lessons do agree: Computer Vision Libraries numbers the edges 0 to 6 and puts box corners on them, though it gives no number for a pixel centre; Convolution states centres at 0.5, 1.5, and so on. Vision Transformers' resize formula is the same rule written for array indices. Camera lessons use a second, named system, (u, v) = (x - 0.5, y - 0.5), because OpenCV's corner finder and undistortion maps count from pixel centres (run). See change 1.
2. **Colour: trim.** Keep the three primaries, "a triple needs a colour space", and luminance against luma, since they use section 2. Put HSV, luma-chroma and Lab in one table: what question each answers, one use, one trap. Profiles get one sentence. Premultiplied alpha gets one sentence, as another case of averaging the wrong quantity.
3. **CLIP programme: keep, as a deeper paragraph after the four tests.** It shows that mistakes run silently and still change what a model receives. Change 6 sets its limits.
4. **Angle: keep positive = x toward y, clockwise on screen.** It agrees with the camera frame in Camera Geometry (X right, Y down, positive turn about Z). At the first rotation, show the turned picture, say "clockwise" in words, and give the sign needed for each library call.

### REQUIRED

1. **Teach both coordinate systems in section 4.** Call (x, y) **edge coordinates**. After the ruler is understood, add **index coordinates** (u, v), where the top-left pixel's centre is (0, 0): u = x - 0.5, v = y - 0.5, on the same ruler drawing. Say that camera lessons and OpenCV's warps use them. In section 10 show that T(-1/2) M T(1/2) is this same change of coordinates. Worked number shared with Camera Geometry: in a 640-wide image the centre is x = 320, u = 319.5; at half size they are 160 and 159.5, and halving 319.5 gives 159.75, which is wrong. Replace the "inferred" OpenCV calibration note with the rule in nlpcv-terms.md; K itself stays in Camera Geometry.
2. **Two more rows for the library table.** torchvision `masks_to_boxes` returns the last pixel's index: a mask over columns 3-6 and rows 2-4 gives [3, 2, 6, 4], where the edge box is [3, 2, 7, 5]. COCO keypoints are pixel indices; detectron2's loader adds 0.5 and says why, so this need not rest on Wu's inference. `annotate.py` must state which system its keypoints use.
3. **State the aliasing rule in section 6.** The lab asks when a stripe becomes a false stripe, and the design never answers it. Reading one sample every q pixels keeps a wave only if its period is longer than 2q source pixels. Show it with one safe and one unsafe period, then link Fourier for the proof. Use a smooth sine stripe in the lab: a hard-edged stripe contains shorter waves, so the "long periods agree" null case would not be clean. Say that widening the filter reduces false patterns and does not remove all of them.
4. **Bring EXIF orientation into the core.** A photo stored sideways, with labels drawn on the upright view, is a common silent mismatch, and OpenCV and Pillow disagree on it by default. It now appears only in the deeper table. Add a symptom row and one sentence in section 9.
5. **Practice 6 is already solved by `annotate.py`.** Both send image, box, mask and keypoints through one matrix. Give the task something the programme does not do, such as undoing a letterbox to return predictions to the original photo, or a sideways EXIF photo with an object cut by the crop. Keep the success checks.
6. **CLIP limits.** Explain in one plain sentence what the feature vector is; the reader has not met CLIP. Report BGR on the six colour pictures only (0.94), because swapping channels changes nothing in a grey one. Show the one-pixel shift and the different-pictures baselines in the same drawing. No accuracy wording. The section must read complete for someone without the weights.
7. **Sources.** Read before citing, or drop the claim: why sRGB codes follow vision (keep only the computed count), the sensor mosaic (Wikipedia summary only), Keys 1981, and Heckbert, who is named in section 2 but absent from the ledger. Wu, detectron2's box page, the PyTorch `interpolate` page and the W3C sRGB page were seen as summaries: open the cited lines. Zhang and Parmar: claim no more than the parts read.

### Checked and sound

All overlapping rows of the library table reproduce: the resize grids, the nearest variants, `warpAffine` centres, Pillow's corner origin and the rotation centre ((W-1)/2, (H-1)/2). `coffee` and `brick` are CC0 in their docstrings. The mixed-ID example, the 1/9 to 3/9 weights and the (k-1)/2 offset are right. No idea is used before it is taught.

### Suggestions

- In section 1, reconcile "a sensor cell collects light over an area" with "a pixel is a sample": the sample is of light already averaged over the cell.
- Compute the scale per axis from the real sizes, W'/W and H'/H. After rounding they can differ from the requested scale.
- Beside the brick result, say that the box average is the chosen reference, so filters closer to a box score better by design.
