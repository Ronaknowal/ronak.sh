# 3D Vision (NeRF & 3D Gaussian Splatting): review record

## Author record

24 December 2026. New lesson, revision 1, written after the design review; not an independent review. The 13 required design
changes, the run plan written before the runs, the results and the reread sources are in sections A to D of `research.md`.

**Scope.** Scenes from photographs with known poses: a field that can be asked, the ray sum by hand and its limit, fitting, two
separate causes of a wrong shape, position encoding, the NeRF network, splats (projection, sorting, blending), density control,
comparison, honest tests, scale, failures, practice in December 2026, privacy. Left to others: finding poses (Visual SLAM), depth
from one picture (Depth Estimation), text-to-3D (3D Generation), PSNR (Super-Resolution).

**Built.** Ten sections, 12 drawings, three labs, one viewer of saved fits, eight page programs and two for practice 6, eight
practice tasks. Files and hashes are in `ledger-row-proposal.json`.

**Programs.** All ran locally on one processor thread, without a graphics card and without downloads. 15 fits, as planned, once
each, plus ten one-line encoding fits. Saved outputs are what the programs printed.

**Independent anchors.** Pictures of the made scenes are exact. The splat formula is checked against 400,000 projected points and its
slopes against automatic differentiation. The ray sum is checked against a fine cut and a closed-form integral. The labs compute in
the browser: `lab_check.mjs` and `lab_check.py` compare all 775 ray states, all 1,440 drum states and all 144 splat states with
the Python programs. They agree, except that copying picks the other neighbour in 4 states exactly half way between two training
pictures. Practice numbers come from `practice_checks.py`.

**Browser checks.** One-lesson build, Edge through Playwright, widths 390, 768 and 1280, each with a 16 px and a real
32 px default font. The last build had no console error, clipped or overlapping label, undersized label, scrolling formula or
mid-word break at any of the six settings. Lab states were swept at 32 px at all three widths: 775 ray, 72 viewer, 324 drum
(every tenth degree or finer) and 144 splat states. The 390 px sweeps of the viewer, drum and splat labs ran one build before
the last; the change after them acts only from 700 px width. At 16 px the labs were swept at 1280 px only, before their keys
moved below the readouts. Distance from the top of a drawing to the last control at 32 px: at most 797 px on the phone (844) and
803 px at 768 (1024) and 1280 (800, so 3 px over in the drum lab). Found and fixed on the way: tick labels cut in the static ray
drawing and controls more than a screen away, both at 32 px only. Every drawing was looked at.

**Text checks.** Process-word scan of page, programs and public notes; comma scan clean; practice numbers and answers searched for in
the body and the program outputs. `npm run check:content` passed; it covers the articles, not the lessons.

**Limits.**

- Everything measured here is two made floor plans with one-row pictures, matt paint, even light and a known background. Nothing
  measured says anything about speed, memory, real photographs or millions of splats; those statements are cited.
- One training seed for each fit. The two pose draws are shared by both scenes.
- The settings and the drum's direction weight were chosen in stage 1 on scene 1, with other test views.
- The gsplat example was checked against the documentation and not run. The page says so.
- Read as abstract only: NeRF in the Wild, the MCMC splat paper. The one-pass survey was read in part (introduction and the outline
  and opening of its section 7).
- No data-protection guidance for scanned rooms was found; the page says no more than that.

## Closure (round 1)

24 December 2026. Independent reviewer; no lesson file was edited. Own build `dist-nerfreview`, port 7370, newer than every source. All 42 ledger hashes match and cover every file in both folders. **Verdict: NOT ACCEPTED (3 blocking).** The physics, the programs, the labs and the splat method are sound; the blocking points are one unfair baseline, one missing disclosure and one leaked answer.

### Blocking

1. **"Mixing the two pictures fails" is false by the page's own score, and the baseline is therefore too weak (nerf.jsx 42, 43, 103 to 106, 319).** I scored mixing on the same 24 views: the two nearest training pictures, each weighted by how close it is in angle. It needs no setting.

   | Plan, pictures | Nearest picture | Two nearest, mixed | Fit |
   | --- | --- | --- | --- |
   | first, 4 | 10.9 | **11.9** | 11.3 |
   | second, 4 | 11.3 | **12.6** | 11.5 |
   | first, 16 | 15.2 | 16.3 | 20.9 |
   | second, 16 | 15.1 | 16.3 | 18.8 |
   | first, 48 | 19.0 | 21.1 | 24.3 |

   In the opening drawing itself the plain average scores 13.4 dB, and copying camera 1 or 2 scores 10.1 or 11.8. So with 4 pictures the fit does not "hardly beat copying": it loses to a simpler method on both plans, and even to a plain half-and-half mix (11.5 and 11.8). With 16 the gains shrink from 5.7 and 3.7 dB to 4.6 and 2.5 dB; the main conclusion holds. The same holds outside the half circle (mixing 11.1 and 10.1, fit 17.1 and 13.8) and with wrong poses (16.3 on both plans, fits 17.0 to 18.5: a lead of 0.7 to 2.2 dB, not 1.9 to 3.4).
   Fix: say what mixing does (double edges, yet a higher PSNR, because squared error rewards blur). Let `floor_plan.py` print the mixed score, add it to the section 4 table, and rewrite line 106 for 4 and 16 pictures. The other tables may keep the nearest picture if one sentence gives the 16-picture mixed score. Adjust "the score to beat" in lines 42 and 319.
2. **The page never says that each fit was run once from one random start, nor that the settings were chosen on the first floor plan (102 to 106, 192 to 195, 218 to 222, 232 to 237).** The settings are mentioned only in `data-provenance.md`, the single start only in the author record. The page discloses a choice made after seeing scores for the drum alone (128). A reader sees gains of 1.7 to 5.7 dB with no word on how much another start would move them.
   Fix: beside the section 4 table, for example: "Each fit was run once, from one random start. The settings were chosen earlier on the first floor plan, with 24 other views; the second plan was not used for any choice." Half a sentence with the tables of sections 8, 9 and 10: "again one start each".
3. **Practice 7 (a) is answered by its own title and by section 10 (294 to 297; 243).** Question: "Where in space does the fog put the reflected room?" Title: "The room behind the mirror". The table row "Shiny things" also says that the reflection "is built as glowing fog behind or inside the surface". The solution begins "Behind the mirror".
   Fix: a neutral title ("A mirror on the wall"), and either ask (a) for the exact place and shape (how far, which way round, and why the rays cross there), or change the row to "glowing fog where there is no lamp".

### Minor

- Line 252: Depth Anything 3 returns depth and rays, and cameras through a small head. Splats come only from an additional head trained afterwards on top of it. "Return cameras and splats directly" fits AnySplat only.
- Lines 257 to 260: in the documentation `viewmats` is [C, 4, 4] and `Ks` [C, 3, 3], one per camera. "4 x 4" alone invites a shape error. Write "one 4 x 4 per camera". Everything else in the example matches (order of arguments, w first, world to camera, three results), and it is marked as not run.
- Line 274: "The median always names a real thing" is too strong. It names a place where light stops, which can be a floater.
- Line 271: the title "The robot that brakes for nothing" with line 76 ("could lie in the empty gap") half gives away 2 (a).
- Line 106: with 4 pictures the fit beats copying in only 11 of the 24 views on each plan. That count says more than 0.4 and 0.2 dB.
- Line 166: "covers pixels 36.4 to 77.8" runs past the last pixel, 63. Say "of an endless row".
- Lines 137 to 142: the drawing shows the first of the two runs; say so. The program encodes 2p − 1, the page p.
- Line 43: published scores average the PSNR of single pictures; ours pools all pixels. Half a sentence.
- Drum lab: with 128 pictures the drum equals the true shapes in 109 of 352 new views (printed values) and is ahead in one; with 16 it is equal in 7 and ahead in one (157°, 29.2 against 27.6 dB). The lab's question invites this observation, and the text gives only averages.

### Checked and sound

- **Scores, own code.** I wrote the scenes, cameras and pictures again and rescored all 15 fits from the saved pictures: every test, copying and per-view score agrees (largest per-view difference 0.07 dB, from rounding to 255 steps). Pixels, peak and channels are the same for every method. All eight splat fits were redrawn from their saved splats with my own projection and blending: training and test scores agree to 0.01 dB, wrong poses included. One grid fit (first plan, 4 pictures) was run again: 45.6, 11.3 and 10.9 dB. The other grid training scores cannot be recomputed from the files, because the saved plans are rounded.
- **Volume rendering.** Opacities, arriving light, weights, leftover 0.0007, pixel 0.638, mean 2.624, median 2.746, slope 0.090, 0.349 and 0.368, second look: all right. A fine integral gives the same pixel, so sum and integral agree. The limits of both distances are stated.
- **Wrong poses.** Losses 4.4, 5.0, 2.9 and 4.4 dB; errors 0.61° and 0.94°, 0.68 and 1.05 pixels. The caption says that both plans share the two draws, and nothing on the page counts four draws.
- **Half circle.** 16 and 8, 13 and 11 views; gains 4.9, 6.9, 4.8, 4.5 dB. The explanation claims no more than the numbers.
- **Density control.** The larger number of splats is named as a confound, and the claim is limited to "a poor start can be repaired". Splits at steps 100 and 150 agree with the saved history.
- **Encoding.** 5 and 10 times, given run by run.
- **Drum.** All values reproduced; at 512 pictures drum and copy are both 30.712, so "never beats" holds.
- **Splats.** Widths 8.00 and 1.89, the 2% and the tenth of a width up to a fifth of the depth (at most 1.8% and 0.09), the failure close to the camera, 0.558 and 0.360, 92% and 39%, the flip after 10°. Covariance, projection, one sort by centre depth and blending are right for the real method, and the three differences from fog are stated.
- **Flat world.** Sections 1, 4, 7, 9 and 10 each say what does not carry over.
- **Null in the JSON.** Three files, one view each. The viewer prints "exact"; no other reader uses the field; no program reads the files; no printed number changed.
- **Sources opened:** NeRF, 3DGS table 1 and hardware, NeRF++, Nerfbusters, StopThePop, FreeNeRF, Ref-NeRF, BARF, AnySplat, Depth Anything 3, the survey's page, gsplat, glTF status, NeRF's `get_rays`, nerfstudio, Matterport. Apart from the minor above, each sentence says what the source says. NeRF in the Wild and the MCMC paper are used for no more than their abstracts hold, and are marked so.
- **Overlap.** 3D Generation gives the sum in one paragraph; this lesson links it and adds where the exponential comes from. Symbols and axes follow `nlpcv-terms.md`. Every linked lesson is in the manifest; no link carries an anchor.
- **Labs.** All 2,431 states at 1280/16; at 390/32, 390/16, 768/32 and 1280/32 all ray, viewer and splat states and 212 to 292 drum states each. No overflow, touching or cut label, line through a label, mid-word break or console error. All 775 ray, 72 viewer, 1,440 drum and 144 splat readouts agree with my own formulas, the distances in the caption line included. Null cases work.
- **Control distance.** The rule is the gap from a control to the nearest edge of what it changes. Largest: 270 px to a drawing, 250 to a readout, 583 to a caption line (390/32, screen 844); at 1280/32 215, 158 and 330 against 800. The drum lab's last control ends 803 px below the top of the drawing at 1280 x 800, but its gap is 170 px: within the rule, no defect.
- **Drawings** looked at one by one at 1280/16 and 390/32, and the first half at 1280/32. Every hue has a second cue (word, dash, hollow or filled). No green decoration. The khaki piece in the "mixed" row is the computed average of yellow and grey.
- **Opening.** The story is a visible paragraph, and section 1 reads on from it.
- **Shorter route** (1 to 7, 9, 10): every term is explained without section 8 or the "Deeper" paragraphs.
- **Practices** 1 to 8 solved. No ties; no second fair answer missing in 1 to 6. Practice 6: the correct hazy ray is 0.545, against 0.486 shown.
- **Programs.** `floor_plan`, `one_ray`, `one_splat`, `wrong_shape`, `broken_ray` and its solution: output identical. The six outputs rendered during my sweep keep their line breaks and equal the saved files.

### Not checked

- `encode_line.py`, six of the seven grid fits and all eight splat fits were not run again: over 40 jobs were waiting in the queue, so I withdrew mine. Their saved results were checked as described.
- 768 px with 16 px text: that run was still waiting for the browser queue and I withdrew it. The tables at 390 px were measured for overflow and splits, not looked at.
- Tancik and others, Nerfies, the Volume Rendering Digest, chapter 45 and the survey's section 7 were not reopened. How much another random start changes a fit was not measured. Firefox, Safari and phones were not tried.

## Corrections

Author, 24 December 2026, after closure round 1. No finding was disputed.

**Blocking**

1. Baseline. `floor_plan.py` now scores the mix of the two nearest training pictures, written separately from the reviewer's program; every value in the reviewer's table agrees, also outside the half circle and in the opening drawing. Section 1 explains why the mix shows double edges and still scores higher. The mix is a column in the tables of sections 4 and 9 and a sentence in sections 8 and 10, with the smaller lead for wrong poses (0.7 to 2.2 dB). The text on 4 pictures now says that the fit loses to the mix. "The score to beat" names both.
2. Starts and settings. Two more starts of the grid fits with 4 and 16 pictures on both plans were run through the queue, planned in section E of `research.md` first. All three scores are in the section 4 table; the largest distance between starts is 0.23 dB, and no conclusion changes. The page says where the settings were chosen, that the second plan was used for no choice, and that all other floor-plan fits have one start (sections 4, 8, 9, 10).
3. Practice 7 has a neutral title and asks for the exact place, the way round and the reason; the table row says "glowing fog where there is no lamp".

**Minor.** Depth Anything 3, the gsplat shapes, the median, the title of practice 2 (and the hint in section 3), 11 of 24 views, the endless row, the two encoding runs and the stretched position, PSNR pooled against averaged, and the ties of the drum are all corrected. With 128 pictures my count also finds one view where the drum is ahead: 26 degrees, 28.6 against 27.3 dB.

**Checked again.** Last build: no page fault or console error at 390/16, 390/32, 768/16 and 1280/16. All lab sweeps at 390/16 and 768/16 (775 ray, 72 viewer, 144 splat, 324 drum states) ran one build earlier; only three sentences changed after them. All tables were looked at on a 390 px page, the six-column ones in their list form.

**Not checked again.** Labs at 32 px and at 1280 px (their code did not change), the start-to-start spread of the splat, half-circle and 48-picture fits, and the sources behind the corrected sentences on Depth Anything 3 and gsplat, which follow the reviewer's reading.

## Closure (round 2)

Independent closure reviewer, 24 December 2026. **ACCEPT.** Own build (`dist-nerfreview`, port 7370). Line numbers are those of `src/learn/data/topics/nerf.jsx`.

**The three blockers are closed**

1. **Baseline.** My own program gives 11.94, 16.27, 21.12 dB (first plan, 4, 16, 48 pictures), 12.56 and 16.27 (second plan, 4 and 16), 18.73 inside and 11.08 outside the half circle (first), 19.08 and 10.14 (second), and 10.13, 11.83, 13.36 for the opening drawing. Lines 44, 105, 198, 223, 225 and 240 agree, and a rerun of `floor_plan.py` prints its saved output exactly. Lines 42, 226 and 322 name both copying and mixing as the scores to beat.
2. **Starts and settings.** The author's session log shows section E of `research.md` written at 04:52:43 and the queue job started at 04:52:45; the results are from 06:33. All eight scores follow from their 24 values per view. The largest spread is 0.23 dB (line 107 says less than 0.3). I ran one of the eight again (second plan, 16 pictures, start 1): 18.666 and 31.62 dB, as saved. "11 of the 24, 12 for one of the starts" (line 108) is right. Single starts are stated at lines 107, 198, 225 and 240, the two network starts at line 139, the choice of settings at line 107.
3. **Practice 7.** The title, the questions and the table row on shiny things (section 10) no longer give the place of the reflection. The hint asks and does not tell.

**Winners against both baselines.** Grid with 16 pictures: 4.45 to 4.68 and 2.40 to 2.51 dB above the mix for all three starts; with 48 3.2 above; with 4 0.7 to 1.2 below for every start, and the page says it loses. Density control: all four fits above 16.3. Half circle: above the mix inside and outside on both plans. Wrong poses: 0.7 to 2.2 above. The drum loses to copying, so also to mixing. The wording fits these sizes.

**Regression.** All 44 ledger hashes match and no file is unlisted. The seven outputs shown on the page equal their files. No old number is left. The opening story is a visible plain paragraph outside any panel, and section 1 follows it. Labs at 390/16, 390/32, 768/32 and 1280/16: all ray, viewer and splat states (775, 72, 144) and every seventh degree of the drum (212 states) at each size. No overflow, overlap, small text or console error, and every readout agrees with my formulas. The largest gap from a control to something it changes is 583 px on an 844 px screen (390/32). At 390/32 the numbers and dots of the lists are visible, and the wide tables read well as lists.

**Minor, at the author's choice**

- Line 225: "6.0 and 3.7 dB" are differences of rounded table values. Unrounded they are 6.05 and 3.62, so "about 6 and 3.6" would be closer.
- Line 291 (solution of practice 5) compares only with copying the nearest frame. After line 226 it could name the mix too.
- The readout of the fit viewer names only the nearest picture. With 4 pictures the reader sees 11.3 against 10.9 there and learns that the mix wins only from the table.

**Not checked in this round:** 768/16 and 1280/32, the other seven extra fits by running them again, the splat and half-circle fits (rescored in round 1), and the sources, which I did not open again.


**Coordinator, 24 December:** the three minors of round 2 are applied (unrounded leads; the mix in the solution of practice 5; the mix in the readout of the fit viewer, with the averages printed by floor_plan.py).
