# Image & Video Editing with Generative Models: review record

## Author record

New lesson, revision 1, full mode, written 22 and 23 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** No catalogue blueprint existed; I drafted one at the top of [research.md](research.md).
Linked, not re-taught: DDIM's deterministic map, the DDPM shortcut, guidance, cross-attention, zero
initialisation (Controllable Generation), CLIP score and human studies (Evaluation Metrics). DiT is
linked as planned, without an anchor.

**Route.** Eleven numbered sections, practice (6 core tasks, 1 deeper) and the shared ending.

1. Two halves of an edit: TaskFigure, `edit_core.py`, `base_model.py`, two yardsticks.
2. SDEdit: StrengthLab, `sdedit.py`.
3. Replacement: ReplaceFigure.
4. Seams and resampling: TwoPixelLab, `two_pixels.py`.
5. Mask-trained models: FillFigure, `inpaint.py`.
6. DDIM inversion, guidance, two repairs: InvertLab, `invert.py`.
7. Prompt-to-Prompt and masks from attention: MapsFigure, `prompt_to_prompt.py`, AttentionLab.
8. InstructPix2Pix: DataPairsFigure, ScalesLab, `instruct.py`.
9. Video: VideoLab, `video.py`.
10. Measuring an edit: TradeoffLab.
11. diffusers: `diffusers_bridge.py`, and a real pipeline listing labelled not run.

**Programmes.** All ran on the CPU without downloads; the outputs shown are the programmes' own
files. Each training was run once, with one seed. After the runs, comments or docstrings changed in
`invert.py` and `prompt_to_prompt.py`, and the thread count in `edit_core.py` went from 4 to 1 between
runs (the inpainting and video runs used 1). Exercise 7's numbers come from a separate run on the saved
`instruct.pt`.

**Honesty points for the reviewer.**

- Null-text tuning barely helped (0.154 to 0.141 at s = 4). The lesson gives a likely reason, the
  one-token empty prompt. No other learning rate or number of inner steps was run to test it.
- Sharing attention maps barely helped either (0.027 to 0.023), because shared noise already kept the
  layout. The lesson says the experiment cannot confirm or deny the paper's effect.
- The mask-trained model matches replacement and does not beat resampling.
- Generated and perfect training pairs gave equally good editors.
- The attention threshold 0.3 was picked on the same 200 scenes it is reported on; §10 says so.
- The kept half is known exactly and the video motion is known exactly. Real footage has neither.

**Known limits.** One base model and one instruction model per kind of pairs. Digits of 8 × 20 pixels
only; claims about photographs are quoted from papers. Papers were read through a page-reading tool,
not cover to cover; FLUX.1 Kontext only as an abstract.

**Checks run on the final build** (vite build, exit 0; the site page served from it, 23 December 2026).

- Label sweep of all figures and 169 lab states at 390/16, 390/32, 768/32 and 1280/16 (width in px /
  text size): no page errors. The only flags are the cell texts and the plus sign in ReplaceFigure,
  which stand inside their own filled shapes by design.
- Text check at the same four sizes: no page overflow, no scrolling equation, no mid-word break; the
  farthest control is 754 px from what it changes (strength lab, 390/32), under one 900 px screen.
- KaTeX scan: 159 formulas, no errors. All section anchors of the linked lessons resolve, including
  those of the two lessons still in review.
- Every shown program and output equals its file under `public/learn-code/gen-editing/`.
  `ddpm_core.py` is not shown.
- Practice results searched for in the page body: none found.
- All twelve drawings and labs looked at in their opening state at 390/16, 390/32 and 1280/16 on the
  build before the last layout edits, and two other lab states on the final build. The remaining
  states were swept by script only.
- `find-jsx-comma-text.mjs` on the four .jsx files, `check:content` and `check:repository`: passed.
  `check:site-build` was not run.


## Closure (round 1, 23 December 2026): NOT ACCEPTED, 8 blocking defects

Independent first review against the build started 02:40:16 (all 35 ledger files are older; all SHA-256 hashes match).

### Blocking

1. **§9, a false cause for the 95.1%.** The page says "A failed first edit is now wrong in all five
   frames, which is why the share of good frames falls to 95.1%." No first edit failed. Rerun on the saved
   weights: frame 1 is read correctly in 200 of 200 clips. All 49 bad frames come from the carrying: 0 at shift 0,
   5 and 5 at shift 1, 39 of 200 at shift 2. The printed table already rules the stated cause out: 99.7% of
   1,000 frames leaves 3 failures, at most 15 bad frames once carried, not 49. In 17 of the 39 failures at
   shift 2 the edited digit has ink (above 0.3) in the last two columns, which `torch.roll` brings back in on
   the left; the failing digits also start further right (first inked column 2.4 against 1.3), so
   the reader sees places it was not trained on. The next claims fall with it: "nothing hidden came into view"
   and "Here there was nothing to repair" (one frame in five at shift 2 is damaged).
   **Fix:** give the measured cause (print the share per frame in `video.py` or a small check), and rewrite the last-method sentence.
2. **§9, why the flicker is exactly 0.000.** The page does not say that the zero holds by construction: the frames
   are whole-column copies of one picture and the measure undoes the same whole-column shift. **Fix:** say so,
   and that with estimated flow, sub-pixel motion, occlusion or changing light it would not be 0 on real video.
3. **§6 and §10, unequal guidance.** "Without extra guidance 96.5% … 0.022. Partial noising paid 0.161 for 91.0%"
   compares s = 1 with SDEdit run at s = 2. The prose, the strength lab and the trade-off lab never give SDEdit's
   scale. Checked: at s = 1, strength 0.3 makes 51.0% for 0.161 and strength 0.5 makes 85.0% for 0.262; at s = 2
   inversion makes 99.5% for 0.080. The order holds at equal scales, but the page must state them. **Fix:** state s = 2 in §2
   and in the lab key, compare at equal s in §6, and list in §10 what differs between methods (scale, steps, sampler, extra training).
4. **§10, a wrong summary of the plot.** "Inversion and the instruction model lie close together, near 0.02 to 0.03 for
   96% to 100% of the edits." Inversion is there only at s = 1 (96.5%, 0.022) and, roughly, with the old prompt at s = 2
   (99.0%, 0.033). Its other points are 0.080, 0.152 and 0.087, and the instruction model reaches 0.053. **Fix:** say "at their best settings" and name them.
5. **One training run and settings picked on the test scenes.** The page never says that each network was trained once with one seed; only
   `data-provenance.md` hints at it. "Generating the data loses almost nothing" rests on one network per kind, and at
   (1, 1) and (1, 1.5) the two differ (98.5% / 0.040 against 94.5% / 0.028; 94.5% / 0.026 against 87.5% / 0.019).
   "The filter and an easy edit have their part in that" is untested but stated as fact. The 0.3 threshold result in §7 (97%, no change)
   carries no note that it was picked on the same scenes; the best scales in §8 have the same problem.
   **Fix:** one plain sentence on single runs in §1 or §10, "in this one comparison" and "probably" in §8, and the
   selection note in §7, extended in §10 to every best setting. A helpful fact: on two other sets of 200 held-out scenes (task seeds 6 and 7)
   0.3 gives 98.0% and 98.5% with a change of 0.0004, so "expect a little less on new ones" was not borne out.
6. **§1, the reader's ceiling.** "Right on 98.3% of real halves, so a score of 1.000 is out of reach only by a hair" is
   contradicted by the many 1.000 scores later (§6, §8). The reader's error on real digits is not a ceiling for generated ones.
   **Fix:** say the reader errs on about 2% of real halves, so differences of that size mean little.
7. **Practice 6 is answered in the body.** "What did A probably do?" is answered by §1 ("A model that returns the source keeps
   everything and changes nothing") and §10 ("A result that equals the source has ΔI = 0 and earns nothing"). B's PSNR (0.05)
   is §10's "0.1 is 20 dB and each halving adds 6". **Fix:** change case A to one the body does not
   interpret, and use errors that are not halvings or doublings of 0.1.
8. **§10 lab, clipped selected option.** "inversion, old prompt in the place of the empty one, s = 2, 4" is cut off in the
   closed select at 390 (seen: "…of the empty c"), and by measurement also at 768 and 1280 with a 32 px font.
   "instruction model, image scale 1.5, …" is also wider than its box. **Fix:** use the short names as option texts.

### Minor

- §8: the paper's example is "move it to the left of the image"; the quotation here stops at "left of".
- §8: "The captions and pairs are used once, to train": the captions are not training inputs, only the pairs and instructions.
- §6: the one-word explanation of the weak null-text result is rightly marked "likely". Other settings can now be reported: on 100 scenes,
  untuned 0.140; learning rate 0.01 gives 0.129, 0.05 gives 0.179, 0.2 gives 0.196, and 0.05 with 40 inner steps 0.202. More tuning did not help.
- §6: the low spread of the inverted noise gets no reason. Measured at 50 steps: 0.44 where the scene is black, 0.89 elsewhere. The flat background carries it.
- §6: "because guidance also multiplies the small mismatch" is reasoning, not a test; mark it.
- §7, §10: "does not change at all" at 0.3 is 0.0003, so 0.000 to three decimals.
- Practice 1 repeats §2's wording ("single pixels are doubtful, but strokes of several pixels…"). Practice 7: "would teach it to stop" is untested; write "should".
- §10 lab: in "best corner" SDEdit has no point in view but stays in the key and readout; say it lies outside.
- Fill figure: the coral dots (the hole) are not named in a key. Maps figure: the right frame line is half cut at the drawing's edge.

### Checked and sound

- **Arithmetic and outputs.** Practice 1 to 6 and the worked numbers recomputed. Practice 7 rerun: 200 of 200 read, 0.274, 0.030.
  All nine shown outputs equal their files. `two_pixels.py` rerun: identical. SDEdit at s = 2 for strengths 0.2 to 0.5, the 0.3 and 0.5 mask rows,
  the inverted noise's 0.689 and the carried 95.1% reproduce from the saved weights.
- **Causes that hold.** The two runs' maps are close before sharing (mean difference 0.007 to 0.077). The mask-trained result is worded as matching replacement, not beating resampling.
- **Sources** (through a page-reading tool, partly): SDEdit range; RePaint table 2 and T, j, r; Trippe §4.1 and D.2; null-text w = 1, N = 10, 50 steps, 40 to 120 s;
  negative-prompt inversion; InstructPix2Pix counts, filters, dropout and scale ranges; PIE-Bench; TokenFlow; Tune-A-Video; Text2Video-Zero; the SD inpainting card. Prompt-to-Prompt's word swap, refinement, re-weighting and attention mask agree. The Kontext sentence goes slightly past its abstract, which says only "sequence concatenation".
- **diffusers.** `blur` and `apply_overlay` match the official inpainting guide; the unrun listing is labelled.
- **Page.** Direct load, 169 lab states at 390/32, 768/32, 1280/32 and 1280/16: no overflow, scrolling equation, mid-word break, label clash or console error. Largest
  control gap 754 px of 900. All 12 drawings and labs looked at in the opening state, and 15 changed states, at 390/32 and 1280/16. All linked section ids exist.
  No wording depends on the lesson's place in a module.

### Not covered

No training was repeated; `base_model.py`, `inpaint.py`, `instruct.py` and `diffusers_bridge.py` were not rerun, and `video.py` only for the carried method.
768 and 1280/32 were checked by script, not by eye. GLIDE, Blended Latent Diffusion, DiffEdit, MagicBrush, Emu Edit and StyleGAN-NADA were not opened.

Evidence: scratchpad `closure/edit319/` (`run/probe.py`, `run/probe2.py`, `run/probe2.txt`, `chk/sweepall.txt`, `chk/shots/`).

## Corrections (after closure round 1, 23 December 2026)

By the author; not an independent review. Section headings and anchors are unchanged. `video.py`,
`sdedit.py`, `prompt_to_prompt.py` and `invert.py` were extended and rerun on the saved weights. Every
value they printed before came out the same; only rows were added. Nothing was retrained.

**Blocking**

1. **§9, cause of the 95.1%.** Confirmed: no first edit failed. `video.py` now prints the share per frame
   (1.000, 0.975, 0.805, 0.975, 1.000) and a check of the cause. **One part of the finding does not hold:**
   ink wrapped round by `torch.roll` is not a cause of any size. With that ink cut off instead, 38 clips are
   misread instead of 39. The cause is position: the same drawings moved so that their ink begins in column 2
   give 2 misread clips, and the reader gets only 43.9% of whole real digits right when they are moved by 3
   columns, one more than in its training. The drop is mostly the measure failing, not the picture. The page
   says this; "nothing hidden came into view" and "nothing to repair" are gone. The last method leaves the
   misread frames as they were (0.805 at two columns).
2. **§9, flicker 0.000.** Stated as true by construction, with the reasons why real footage would not give it.
3. **§2, §6, §10, guidance scales.** `sdedit.py` also runs the source image at s = 1. §2, the strength lab and
   the trade-off lab state the scales; §6 compares at s = 1 (0.022 for 96.5% against 0.161 for 51.0%) and at s = 2
   (0.080 for 99.5% against 0.261 for 99.0%). The trade-off lab draws SDEdit at both. §10 lists what else differs:
   inputs, training, sampler and steps, guidance.
4. **§10, summary.** "At their best settings", each named, with the worse settings next to them.
5. **Single runs and picked settings.** §1 says every network was trained once from one seed. §8 says "in this one
   comparison", "probably", and gives the difference at (1, 1.5). §7, §8 and §10 say the settings were picked on
   the same scenes. The 0.3 threshold was rerun on two other draws of 200 scenes: 98.0% and 98.5%, change 0.0004.
   These use the same 540 held-out digits.
6. **§1, the reader.** Now: wrong on about 2% of real halves, so differences of that size mean little.
7. **Practice 6.** Case A is an editor with negative directional similarity; the errors are 0.03, 0.07 and 0.18.
8. **§10 lab.** The select shows short names. Every option of both selects fits its box at 390/16, 390/32,
   768/32 and 1280/16 (measured).

**Minor.** Quotation completed; captions sentence corrected; three more tuning settings run on all 200 scenes
(0.183, 0.201, 0.203, all worse than the untuned 0.154); spread of the inverted noise split into black pixels
(0.437) and the rest (0.895); the s = 4 both ways explanation marked "probably"; "0.000 to three decimals"; practice 1 and
7 reworded; "best corner" names the methods outside the view and quotes only settings inside it; key for the
dots in the fill figure; frame of the maps figure inset. DiT is no longer marked "(planned)".

**Checks on the corrected final build** (exit 0). Label sweep of all figures and lab states at 390/16, 390/32,
768/32 and 1280/16: only the by-design labels of ReplaceFigure, no page errors. No overflow, scrolling equation or
mid-word break; largest control gap 807 px of 844 (strength lab, 390/32). 175 formulas, no errors; 10 linked targets
resolve; every shown program and output equals its file; practice results searched for in the body, none found. Looked at by
eye: strength, attention and trade-off labs (the last in five states), fill and maps figures, at 390/16, 390/32 and
1280/16 (strength and attention at 390/32 and 1280/16). `check:content`, `check:repository` and the comma-text script pass.
`check:site-build` was not run.


## Closure recheck (round 2, 23 December 2026): ACCEPT

Build started 04:25:47, port 4796; the served page shows the corrected text. All 35 ledger hashes match and every listed source is older than
the build. Scope: the round 1 items and regressions.

**The dispute in finding 1: the author is right; my wrapping claim is withdrawn.** My 17 of 39 was a co-occurrence, not a cause.
Rerun on the saved weights, misread of 200: moved by 2 with wrapping 39; with the ink cut off 38; the same ink
lost but the digit *not* moved 0; ink starting in column 2 gives 2. In 134 clips with no ink above 0.05 near the edge, 14 are still misread.
A second reader of the same kind, trained on shifts 0 to 6, misreads 0 of 200 moved by 2, whether whole, cut or wrapped.
Whole real digits moved by 3: 43.9% of 508 with the lesson's reader, 96.9% of 540 with the wider one. So position, not lost or wrapped ink, is the cause.
§9 claims what this shows, and "most of the drop is the measure failing" is if anything cautious.

**Round 1 items, all closed**

1. §9 cause: `video.py` rerun, output identical; per-frame shares, 34 of 39, 38, 2 and 43.9% agree with the text.
2. §9 flicker 0.000: stated as true by construction and as no sign of quality, with the reasons it fails on real footage.
3. Guidance: `sdedit.py` rerun, output identical. §6 compares at s = 1 (96.5% / 0.022 against 51.0% / 0.161, strength 0.3) and s = 2
   (99.5% / 0.080 against 99.0% / 0.261, strength 0.5), with each strength beside its result. "Never passes 93.0%" is right (strength 0.7).
   Scales are in §2, both labs and the list of differences in §10.
4. §10 names each best setting and gives the worse ones.
5. Single runs in §1; "in this one comparison" and "probably" in §8; notes on picked settings in §7, §8 and §10. The fresh-scene runs agree
   with my own round 1 runs (98.0%, 98.5%, 0.0004), and the text says the held-out digits are the same.
6. §1 no longer calls the reader's error a ceiling.
7. Practice 6: 30.5, 23.1 and 14.9 dB and the ratio 2.6 are right; no answer or negative-similarity reading appears in the body.
8. Selects: every option of both fits at 390/16, 390/32, 768/32 and 1280/32 (measured).

Minors closed. The tuning values 0.183, 0.201 and 0.203 match the program's output and the direction of my 100-scene runs; practice 1's 3.2 is right.

**Regressions: none.** Sweeps of all figures and 171 lab states at 390/32, 390/16, 768/32, 1280/32 and 1280/16: no overflow, scrolling equation, mid-word break,
label clash or page error. Looked at by eye at 390/32 and 1280/16: trade-off lab (four states), strength lab, fill and maps figures.

**Control gap.** 807 px belongs to 390 width with a 32 px font: strength slider to the lower plot. Over all 22 states of that lab in a 390 × 844 window
it stays at 807, under the 844 limit. The Corrections section divides it by 900, which is the wrong height for that width. At 768 and 1280 the largest gap is 446.

**Minor, not blocking**

- §9: "cutting it off instead" rules out wrapped ink, not lost ink. The control above (same ink lost, not moved: 0 misread) would close that step in one line.
- README: the rows for `sdedit.py`, `invert.py`, `prompt_to_prompt.py` and `video.py` do not mention the added checks.

**Not covered:** `invert.py` and `prompt_to_prompt.py` were not rerun in this round (their added rows were compared with my round 1 runs); no training was repeated.
Evidence: scratchpad `closure/edit319/r2/roll.py`, `closure/edit319/chk2/` (`go.txt`, `gap.cjs`, `shots/`).

## Corrections after round 2 (coordinator)

- `video.py` also prints the misread clips with the same ink cut off and the digit not moved: 0 of 200. Rerun on the saved weights; every other output line and `video.json` are unchanged. Section 9 quotes it.
- README rows for `sdedit.py` and `video.py` name the added checks; the control-gap limit above is corrected to 844.
