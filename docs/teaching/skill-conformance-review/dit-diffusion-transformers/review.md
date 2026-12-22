# DiT (Diffusion Transformers): review record

## Author record

New lesson, revision 1, full mode, written 22 December 2026 under the lesson-authoring skill. This
is the author's own record; it is not an independent review.

**Scope.** No catalogue blueprint existed. I drafted one at the top of [research.md](research.md);
no shared curriculum file was edited. Shared files touched: one entry in
`src/learn/data/lesson-manifest.json`. Linked rather than taught again: the forward process and
losses (DDPM), DDIM sampling, multiply-add counting, cross-attention to a prompt and the Fréchet
distance (latent diffusion), guidance, flow matching, attention, the transformer block, positional
codes, vision transformers. RAE, controllable generation and evaluation metrics are linked as
planned, without anchors.

**Route.** An opening with the whole network on a real noisy digit, eleven sections, six practice
tasks (four core, two deeper) and the shared ending.

1. `1-cut-the-noisy-grid-into-tokens`: patchify by hand, PatchLab (computed in the browser).
2. `2-patch-size-sets-the-token-count-and-the-cost`: cost formula, `patch_count.py`.
3. `3-give-every-token-its-place`: PositionFigure, samples with and without codes.
4. `4-four-ways-to-tell-the-blocks-the-step-and-the-class`: BlocksFigure, the paper's four runs.
5. `5-adaln-zero-every-block-starts-as-the-identity`: hand example, BlockLab, `identity_block.py`.
6. `6-from-tokens-back-to-noise-and-variance`: output head, learned variance, `dit_core.py`.
7. `7-the-transformer-against-the-convolution`: `pick_rate.py`, `train_runs.py`, `measure.py`,
   `dit_vs_conv.py`, CompareLab.
8. `8-what-the-seeds-say-about-the-four-blocks`: `conditioning.py`, ConditioningLab.
9. `9-the-scaling-result-and-its-conditions`: ScalingLab on the paper's Table 4.
10. `10-mmdit-text-and-image-tokens-in-one-attention`: JointFigure, `diffusers_bridge.py`.
11. `11-deeper-costs-variants-and-where-the-design-went`.

**Points a reviewer should check.**
- Section 7: the comparison is at equal multiply-adds, not equal weights (61,633 against 313,540).
  The convolutional network leads in noise error up to 2,000 steps; at 4,000 the seeds overlap.
  Coarse patches (p = 4) are the most efficient here at equal training compute, as XL/4 is in the
  paper before its crossing with XL/2. At equal steps the paper has finer patches ahead throughout,
  while p = 4 leads here at 1,000 and 2,000 steps; the reason given is marked as a guess.
  (Corrected after closure round 1.)
- Section 8: adaLN-Zero leads in noise error in every seed; its Fréchet distance overlaps the
  in-context network's. The other three blocks are not ranked. The paper's weakest block
  (in-context) is not the weakest here, and the lesson says so.
- Learning rates were chosen per block on validation images with one seed and 1,000 steps. The
  p = 4, p = 1 and no-position networks use the adaLN-Zero p = 2 rate without their own search;
  the lesson says so for the patch sizes.
- Section 9: the statement that Gflops alone do not fix FID is my reading of the paper's Table 4
  (L/8 and XL/8 against S/2 and B/4), not a claim of the paper.
- The small networks run on pixels, without an autoencoder and without a variance output.

**Trained model for the RAE lesson.** `public/learn-code/dit/dit_p2.pt` (1.3 MB): averaged weights
of `dit_core.build("adaln_zero")` after 4,000 steps with seed 1. All other checkpoints (24 files,
about 75 MB) stay outside the repository; `train_runs.py` makes them again.

**Checks on the final build** (dist-new-dit, port 7254, Edge through Playwright).
- Page text at 390, 768 and 1280 px with 16 and 32 px default font: no page overflow, scrolling
  formula, mid-word break, bare monospace or console error. Largest distance from a control to the
  changed element 601 px (CompareLab at 390/32).
- Every drawing and 549 lab states each at 390/16, 390/32, 768/32 and 1280/16: no label under 12 px,
  outside its drawing or crossed by a stroke, no undefined or NaN. One flag remains: the line boxes
  of "DiT block" and "attention, MLP" in the opening drawing touch at 768/32; the letters do not.
  Labels that sit wholly inside their own shaded cell or box are not counted as crossed.
- All ten drawings and labs looked at in screenshots at 390/16 and 1280/16; at 768/32 all were
  looked at on the build before, and the opening drawing on the final one.
- 164 rendered formulas scanned for lost commands. The six shown outputs equal their stdout files.
- Practice answers searched in the text, programs, outputs and lab values. Only general matches
  remain: ordinary numbers in the labs, and the round-trip test of section 6, which practice 3
  refers to.
- `patch_count.py`, `identity_block.py` and `diffusers_bridge.py` rerun from a fresh copy: the same
  output. Retraining adaLN-Zero with seed 1 to 500 steps gave exactly the saved weights.
- `npm run check:content` and `npm run check:repository` pass.

**Not done, or done differently.**
- `pick_rate.py`, `dit_vs_conv.py` and `conditioning.py` were run once in full, not twice; only the
  500-step retraining above tests that training repeats.
- After its run, `conditioning.py` was changed to save samples for two networks instead of all, and
  `conditioning.json` was cut down to match. The numbers are those of the run; the edited file was
  parsed, not run again.
- An early build was started with 2.3 GB of free memory against the 3 GB rule and was stopped at
  once. Every later build waited for 3 GB.
- After the final build one unused helper function was removed from `dit-models.js`; its remaining
  exports load and cover every import.

## Closure

Independent closure review, round 1, 23 December 2026, on dist-review315 (port 4796, build start
22 December 23:44:27; every topic source is older, and the served program folder equals the source).
**Verdict: not accepted. Four wording defects block; no program, drawing or lab has to change.**

**Blocking (all in `src/learn/data/topics/dit.jsx`).**
1. Section 7, "Why would coarse patches do so well here, when section 9 shows the opposite on
   photographs?" The two comparisons differ. Section 7's bargain is at equal *training compute*;
   section 9 compares at equal *steps*. At controlled training compute the paper reports a crossover
   (section 5, figure 9): XL/4 is outperformed by XL/2 only after roughly 10^10 Gflops, so there
   too the coarser patch leads on a small budget. Fix: say what differs (at equal steps the paper has
   finer patches ahead throughout training; here p = 4 has the lower Fréchet distance at 1,000 and
   2,000 steps and overlaps at 4,000), state the paper's crossover, and keep the "eight-by-eight digit"
   reason as a guess. Correct the "opposite of the paper" line in the author record's points too.
2. Section 7, summary: p = 4 "ends with a higher noise error". Its run ends at 1.40 trillion
   multiply-adds, p = 2's at 5.22. At nearly equal compute p = 4 has the lower error (0.0759–0.0762
   at 1.40 trillion against 0.0931–0.0971 at 1.30). Fix: say the higher error is at equal steps, with
   about a quarter of the compute, and that p = 4 was not trained on a larger budget.
3. Section 10, "than U-ViT". The SD3 paper's UViT is Hoogeboom et al. (2023), a hybrid of U-Net and
   transformer, not Bao et al.'s U-ViT, which section 11 and the references describe. Fix: name it as
   the UViT of Hoogeboom and colleagues, and say it is a different network from section 11's U-ViT.
   Section 11: "PixArt-α found that such maps made up 27% of its text-to-image model" is also wrong.
   The paper (section 2.3) says 27% of the parameters *of the DiT*, and that so many are not useful
   because its text-to-image model has no class condition. Fix the attribution.
4. Section 10, "The last one is what is new" (text reading image) contradicts practice 5, whose
   solution counts text–image *and* text–text as new. A learner who follows the body answers 8.3%
   instead of 9.1%. Fix: make the body and the solution use one comparison, without printing the answer.

**Minor.**
- Section 8 does not say that the network without position codes reuses rate 0.008 without a search.
- Section 8, "you would report the opposite result": at rate 0.001 adaLN-Zero is second of four, not
  last. "A different winner" is exact.
- Section 7, "Finer tokens do win on the noise error, but late": at equal steps p = 2 is already lower in
  every seed at 2,000.
- Section 7, p = 1 is "behind every other network at that budget": p = 4 has no run at that budget.
- Section 6, guidance "combines only those": the published code and the 2.27 use only the first three
  of the four noise channels, as the reference list says.
- JointFigure draws no norm before the MLP and no gate after it, while its caption speaks of every norm
  and gate.
- `dit_p2.pt` (1.3 MB) is read by no page or program yet; it is kept for the RAE lesson.

**Disclosed points.** The unequal weights and the different class inputs are stated plainly and are
acceptable. So are the one-seed rates (stated) and the 1,000 steps of p = 1 (stated). The edit to
`conditioning.py` only limits which sample images are saved; read, not rerun. The cost formula matches
all 12 models of Table 4 within 0.02 billion: confirmed by rerun and against the paper's table.

**Checked.**
- 28 ledger hashes match. The six shown outputs equal their stdout files.
- `patch_count.py`, `identity_block.py` and `diffusers_bridge.py` rerun: identical output. With the
  author's checkpoints, two rows rescored to the saved values (convolution seed 1 and p = 4 seed 2,
  4,000 steps).
- All six practice answers recomputed; practice 6 run on a copy (4.4805; 6.1, 4.6; 0.1, 0.45). No answer
  leaks found by reading the body, outputs and lab readouts. Every seed claim of sections 7–8 checked
  against the printed tables.
- Papers: DiT, SD3, PixArt-α, SiT and U-ViT texts; DiT `models.py`. The Sora report was not reopened.
- Section anchors exist in the sibling lessons. No wording assumes a position in a module.
- Browser: text checks at 390/32, 768/32, 1280/32 and 1280/16: no overflow, scrolling formula, mid-word
  break or error; control gaps at most 601 px. 549 lab states at 390/32 without an issue. All ten drawings
  and labs looked at in their first state at 1280/16, 390/32 and 768/32. The touching line boxes in the
  opening drawing at 768/32 are not visible as an overlap.

**Not covered.** The full lab sweep at 768/32 and 1280/16 (stopped when free memory ran out; the
author's own sweeps are the only evidence), 16 px at 390 and 768, and full reruns of `pick_rate.py`,
`train_runs.py`, `dit_vs_conv.py` and `conditioning.py`. Evidence: scratchpad `closure/dit-r1/`.

## Corrections

By the author, 23 December 2026, after closure round 1. All findings were checked against the papers
and are correct; none is disputed. No program, output or saved result changed. Headings and anchors
are unchanged.

**Blocking.**
1. Section 7 no longer says "the opposite". It separates equal training compute (the paper, too, has
   the coarser patch ahead at first: XL/2 overtakes XL/4 only after roughly 10^10 Gflops, 10^19
   multiply-adds, DiT section 5 and figure 9) from equal steps (the paper has finer patches ahead
   throughout; p = 4 here has the lower mean Fréchet distance at 1,000 and 2,000 steps and overlaps
   at 4,000). It adds that p = 4 was not trained on a larger budget. The small-digit reason stays a
   guess. Section 9 points to the crossing, the solution of practice 4 uses it, and the author record
   is corrected.
2. The section 7 summary now says that p = 4 is ahead on both measures up to its 1.40 trillion
   multiply-adds and that the run does not say what more would bring. The higher error of p = 4 is
   stated at equal steps, with p = 2's 3.7 times higher cost per step.
3. Section 10 names the UViT of Hoogeboom and colleagues and says that section 11's U-ViT is another
   network; the references say the same. Section 11 gives the 27% as a share of DiT's weights, by the
   PixArt-α authors' count, with their reason.
4. Section 10 now compares with a block that has self-attention among image tokens and
   cross-attention to the text, as practice 5 does: two of the four parts are added. The share is not
   printed.

**Minor.** Section 8 says that the network without position codes reuses 0.008 without a search, and
"a different winner". Section 7 says "from 2,000 steps on" and compares p = 1 only with real runs.
Section 6 says that the paper's guided results use the first three of four noise channels. The MMDiT
drawing shows gate, norm, MLP, gate after the joint attention. The README says what `dit_p2.pt` is
and that no program there reads it. The lesson on evaluation metrics is no longer called planned.

**Checks** (new build in dist-new-dit, port 7262). Page text at 390, 768 and 1280 px with 16 and 32 px:
no overflow, scrolling formula, mid-word break or error; largest control gap 601 px. Drawings and 549
lab states each at 1280/16, 768/32 and 390/32: one flag, the touching line boxes already accepted. The
changed drawing was looked at in 1280/16 and 768/32. 168 formulas scanned. The six shown outputs equal
their stdout files. All six practices leak-checked again: only general matches (ordinary lab numbers,
and the round-trip test of section 6). Not rerun: the training and scoring programs, which did not
change.

## Closure recheck (round 2)

Independent recheck, 23 December 2026, on dist-review316 (port 4795, build start 00:33:15; no topic
source is newer and the served program folder equals the source). Scope: the listed items and
regressions. **Verdict: ACCEPT.**

**Blocking items, all closed.**
1. Patch size. Section 7 now separates equal compute from equal steps, and both statements match
   section 5 and figures 6 and 9 of the paper. The unit is right: the paper's Gflops are billions of
   multiply-adds, so 10^10 Gflops is 10^19. Section 9 points to the same pair. In practice 4 the budget,
   6.05 × 10^18, does lie below the crossing, and the solution claims no more than that.
2. The summary limits the p = 4 lead to the 1.40 trillion it was given. Checked against the table: at
   0.70 and 1.40 trillion it is ahead of both rivals on both measures at the nearest compute; from
   2,000 steps p = 2 has the lower noise error in every seed; the cost ratio per step is 3.71.
3. UViT is named as Hoogeboom and colleagues' hybrid and separated from section 11's U-ViT. The 27% is
   given as a share of DiT's weights, by the PixArt-α authors' count, with their reason.
4. Section 10 and practice 5 use the same comparison. The body names the two added parts but prints no
   size or share, so the calculation is still left to the learner.

**Minors of round 1.** All closed. The redrawn MMDiT figure (gate, norm, MLP, gate) matches its caption
and is clear at 1280/16, 768/32 and 390/32.

**Checked.** 28 ledger hashes match; the six shown outputs equal their stdout files; no comma-expression
text. Own browser pass at 390/32: the changed sentences are served, ten drawings and labs render, no page
overflow or console error. The author's sweep script is the one I used in round 1; its logs show 549 lab
states each at 1280/16, 768/32 and 390/32 on this source without an issue, and the one accepted flag.
The labs file has not changed since round 1.

**Limits.** I did not repeat the lab sweeps at 768/32 and 1280/16. No program was rerun; none changed.

**Open for the release, not defects.** Representation Autoencoders and Controllable Generation are still
marked planned.
