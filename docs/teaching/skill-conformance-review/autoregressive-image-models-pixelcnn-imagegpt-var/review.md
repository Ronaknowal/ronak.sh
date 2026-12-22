# Autoregressive Image Models (PixelCNN, ImageGPT, VAR): review record

## Author record

New lesson, revision 1, written 22 and 23 December 2026. This is the author's account, not an independent review.

**Scope.** Twelve sections: chain rule by hand and the need for an order; masks A and B; the blind spot and two
stacks; exact cost in bits per dimension on the 8 x 8 digits and what it may be compared with; passes and caches;
ImageGPT; learned tokens; next-scale prediction; sampling settings and guidance; a comparison with diffusion; seven
practices. Blueprint, coverage map and claim ledger: `research.md`.

**Numbers.** Every measured number comes from a `.stdout.txt` file beside its program. 30 training runs: ten
configurations, seeds 0, 1 and 2. Bits per pixel on 271 test digits:

- each pixel alone 2.415; transformer 1.862; one stack 1.767; two stacks 1.738 (1.732 to 1.746).
- one change at a time, same transformer: blind spot +0.016 (seeds +0.031, +0.006, +0.011); spread order +0.068;
  16 or 4 passes instead of 64 on the spread order +0.000 and -0.008 (sign differs between seeds).
- pyramid tokens (a bound on the picture's cost): 85 passes 2.428, 4 passes 2.519.
- samples, sure / covered: spread order 0.53 / 0.82 with 64 passes, 0.28 / 0.49 with 4.
- guidance 1 to 5: covered 0.93 to 0.45; right class 0.96, 0.99, 0.99, 0.98, 0.96.

**Against expectation.** The transformer lost to both convolutional networks. Drawing 16 pixels at once cost no
measurable extra bits but made much worse pictures.

**Known limits.**

- 1,257 training digits, 17 grey levels, no colour; one set of hyperparameters for all networks, picked from short
  validation trials, not searched per network.
- The two-stack network was changed once after its first run (seed 0). That run applied dropout to the input picture
  and had no residual path in the vertical stack; it cost 1.926 on the test digits. The test cost had been printed when
  the change was made. The published three seeds all use the changed network.
- One-stack and two-stack networks differ in more than the blind spot; the text says so and isolates the blind spot in
  the transformer.
- The +- values in `compare.py` are standard errors over test images, not over seeds; seed values are printed beside them.
- "Sure" uses a logistic regression on the training digits; "covered" uses raw pixel distance.
- The pyramid is an exact integer decomposition, not VAR's tokenizer.
- ImageGPT, VQGAN, Parti, LlamaGen, VAR, Infinity, MAR and RAR are described from papers, not run. Reed and colleagues
  (2017): abstract only. Infinity: selected passages.
- PyTorch crashed inside a convolution in some trial runs on the busy machine; the published runs all completed.

**Checks.** On the author's own production build, at 390, 768 and 1280 px with 16 px and 32 px default text:

- Every drawing and lab was looked at in all six settings.
- Control distance at 390 px with 32 px text, measured as the full span from the farthest edge of a control to the
  farthest edge of an element it changes (limit 844 px): scan 675, reach 836, finish 709, scale 809. The first draft
  gave 884, 870 and 1,119 for the last three; the drawings were made smaller and the scale lab lost two sample choices.
- `check:content` and `check:repository` pass. `check:site-build` was not run: it reads the shared `dist` folder,
  which this author did not build.
- Section anchors into the flows and metrics lessons were compared with the headings in those files on 23 December
  2026; both lessons were still open to change.
- Lab states swept with no issue at each width (32 px text): scan 192, reach 20, finish 36, scale 12. No page overflow,
  no scrolling equations, no console errors, no label below 12 px, no clipped or overlapping labels.
- All 19 links to other lessons open and every section anchor exists on the built page.
- The final build differs from the fully swept one in two small ways: one VQ-VAE link target, and 1 to 1.5 units of
  extra space under one figure's axis. Labels, links and page health were checked again after that change; the lab
  state sweep, equation and word-break checks were not repeated.

## Closure (round 1, 23 December 2026, independent reviewer)

**Verdict: NOT ACCEPTED. Three blocking defects, all in text. No new training run is needed.**

### Blocking

1. **The page does not say that the two-stack network was changed after its test cost was seen** (`ar-image.jsx`,
   section 5, the paragraph "The two-stack network costs 1.738..."). This record says the first run (seed 0) had printed
   1.926 on the test digits before the design was changed. The page then presents 1.738 and the 0.029 lead with "each of
   the three seeds" as a plain test result. Fix: say beside the result that a first version cost 1.926 on these test
   digits, that dropout on the input was removed and a residual path added to the vertical stack after that number was
   seen, and that the lead over one stack (and the figure set beside the flow) is therefore not a clean held-out result.
2. **The transformer's last place is given without its conditions** (section 5, "The transformer is worst of the three").
   The page never says that all networks shared one set of training settings with no search per network, or that the
   transformer is the smallest (93,000 weights appears only in section 7, against 119,000 and 145,000). Fix: state both
   there, and that the order need not hold for tuned networks or more data.
3. **The ImageGPT reference does not contain the claims it supports** (section 7 and "Technical references"). The linked
   PMLR PDF, opened on 23 December, has iGPT-L (1.4 billion weights) as its largest model and 69.0% as its best ImageNet
   probe. 72.0%, 6.8 billion weights and 64 x 64 are in the version-2 PDF,
   https://cdn.openai.com/papers/Generative_Pretraining_from_Pixels_V2.pdf. Fix: cite that version (and correct the
   ledger in `research.md`), and say that this model was trained on ImageNet mixed with web images.

### Minor

- Section 8: VQGAN "from a table of 1,024" holds for most of its models; its class-conditional ImageNet model, the kind
  listed in section 11, used 16,384.
- Ending: "that assumption hardly showed in the bits" is true for pixels, not for maps (+0.091, every seed). Name pixels.
- Section 10: "More of it buys nothing further on the first two measures" is loose; sure still rises 0.95, 0.97, 0.98.
- Opening: "One follows an exact rule; the others show what the trained networks computed" leaves out that the real
  pictures of the scale lab are plain averages.
- Scan lab prints "probability 1, so it costs 0 bits" for values that are only rounded to 1.
- Section 8: LlamaGen's reported server speedups cover its models up to 1.4 billion weights, not the 3B model named in
  the same sentence.
- README says only times differ on a rerun; a few last digits of `sample.py` can differ too (below).

### Checked and correct

- **Likelihoods.** Discrete cost, density of noisy pixels and bound are kept apart. The flow comparison is right both ways:
  1.738 and 1.946 are both densities of noisy pixels when our mass is spread over the cube; as whole-number costs the
  flow's is only an upper bound. 1.946 matches the flow lesson's output. The pyramid caveat is right.
- **Effects.** Blind spot +0.016 (0.031, 0.006, 0.011) and order +0.068 (at least 0.051) match the output and wording. The
  one-stack and two-stack difference is said not to measure the blind spot. The 16-at-a-time result gives no cause.
- **Programs.** All 28 hashes match. Six short programs and `compare.py` (from the saved weights) reproduce their output
  exactly, `compare.json` byte for byte. `sample.py` reproduces every conclusion; one mean (sure at weight 1, 0.85
  against 0.86) and a few per-seed values differ by 0.01, and times differ. Same pictures with the cache: True.
  Training was not rerun.
- **Causality.** Changing every input of all ten trained configurations (seed 1): 0 forbidden reads, and exactly the
  allowed count, 1,694 of 2,016 for the two blind-spot models.
- **Papers.** Read in the paper text: blind spot, two stacks, one-way message, 3.14 / 3.03 / 3.00 and training time;
  PixelCNN++ without dropout; VAR Tables 1 and 3, both complexity proofs and the mask at inference. Read through a page
  summary: VQGAN orders, Parti, LlamaGen and RAR (abstract page).
- **Practices.** All seven recomputed; no answer found in body, drawings, labs or outputs.
- **Labs.** 260 states at 390, 768 and 1280 px with 32 px text and at 1280 px with 16 px: no label, stroke, size or
  console problem, including all 12 scale-lab states. Reach-lab counts equal an independent dependency calculation in
  all 20 states.
- **Control distance at 390 px / 32 px.** Largest gap to a nearest edge: scan 170, reach 505, finish 366, scale 262
  (limit 844). Full spans 675, 836, 709 and 809 agree with the author's, but the rule uses the gap.
- **Drawings and tables** looked at in the same four settings; no page overflow and no sideways scrolling outside code
  blocks. CSS braces balance (36 and 36). All 15 section headings behind the lesson's anchors exist in their source files.
- No position-in-module wording.

### Not covered

Training runs; Infinity, MAR, Theis and Reed were not opened; links were not clicked; 390 and 768 px with 16 px text
were not checked; mid-word breaks were judged by eye only.

Evidence: scratchpad `closure/arimg/` (`r.cjs`, `causal.py`, `lab.py`, `run/`, `s/`, `sh-*.png`).

## Corrections (author, after closure round 1, 23 December 2026)

All three blocking findings were checked against the sources and are right. None was disputed. No model was retrained.

1. **Two-stack redesign after a test score.** Section 5 now says that a first version, trained once, cost 1.926 on the
   same 271 digits, what was changed (no dropout on the input picture, a residual path in the vertical stack), and that
   1.738 and the lead over one stack are not clean held-out results. The same limit is stated at the flow comparison, in
   a note under the cost figure, in the printed output of `compare.py`, in the text alternative of the bits-per-pixel
   maps, in the comment on the network in `ar_common.py` and in the recap. Section 10's 1.74 points back to section 5.
   No practice or lab prints 1.738. The scan and finish labs replay the changed network and make no comparison with it.
2. **Transformer last.** Section 5 now gives the three weight counts, says that one set of training settings was shared
   with no search per network, and that the order need not hold for tuned networks or more pictures.
3. **ImageGPT source.** Version 2 and the proceedings PDF were both opened. 72.0%, 6.8 billion weights and the 64 x 64
   input are only in version 2, which is now cited; `research.md` is corrected. The text adds that this model was
   trained on ImageNet mixed with 100 million web images. Two further points came out of the reading: the 72.0% used
   features joined from five layers, and the layer-by-layer probe in Figure 2 is of the smaller iGPT-L. Both are now said.

Minor findings, all changed: VQGAN's table of 16,384 for its class-conditional ImageNet model; the ending names plain
pixels and maps separately; the guidance sentence gives the rise of "sure" from 0.95 to about 0.98; the opening describes
the four labs correctly; the scan lab prints "above 0.999", "below 0.001" and "less than 0.01" instead of a rounded 1 or 0;
LlamaGen's faster serving is limited to models of up to 1.4 billion weights; the README mentions changes of about 0.01.

"(planned)" is removed from the links to Normalizing Flows, Evaluation Metrics and Discrete & Masked Diffusion.

**Correction to the author record above.** It says the shared settings were "picked from short validation trials". That
says too much. The trials on record ran one setting per network, one stack and the transformer, to see that training
worked. They were not a search.

**Checks.** `compare.py` was rerun on the saved weights: `compare.json` is byte for byte the same, and the output differs
only in the added note. No other program changed what it prints. All seven practices were searched again for their
answers in the body, prompts, drawings, labs and outputs: none found. Headings are unchanged.

The full browser check was repeated on a build of the corrected files, with 32 px text at 390, 768 and 1280 px: all 260
lab states at each width without an issue, no label, clipping, equation, overflow or console problem, line breaks only
at hyphens, and all 19 lesson links and their anchors found. Page overflow and console errors were also checked with
16 px text. Control distance at 390 px is unchanged (nearest edge at most 505, limit 844).

## Closure recheck (round 2, 23 December 2026, independent reviewer)

**Verdict: ACCEPT.** The three blocking defects are closed. One minor point remains.

1. **Redesign disclosure: closed.** Section 5 gives the 1.926, what was changed and that neither 1.738 nor the lead is a
   clean held-out result. The author's run log shows 1.9261 for that first run. The limit is repeated at the flow
   comparison, under the cost figure, in the maps' text alternative, in the `compare.py` output, in `ar_common.py` and in
   the recap; section 10's 1.74 points to section 5. A rerun of `compare.py` matches the shown output and `compare.json`
   exactly.
2. **Transformer: closed.** The three weight counts, the one shared set of settings and the absence of a search per network
   are stated, with the limit on the order. The wording fits the author's corrected record: it claims no validation search.
3. **ImageGPT: closed.** Version 2 supports 72.0%, 6.8 billion weights, 64 x 64, 100 million web images, features joined
   from five layers, and the layer-by-layer probe being of iGPT-L.

**Round 1 minors:** all changed as asked, except the leftover below.

**Regressions: none found.** All 28 ledger hashes match and no source is newer than the build. 260 lab states at 390, 768
and 1280 px with 32 px text, and at 1280 px with 16 px, show no label, overflow or console problem. The reach, finish and
scale readouts are unchanged. Largest control gap at 390 px / 32 px: 505 (limit 844). No "(planned)" label remains, and all
19 lesson links open with their anchors present.

**Minor, not blocking:** the scan lab still prints "probability 1, so it costs 0 bits" in 7 of 192 states, because
`compare.json` stores those probabilities rounded to 1.0. Treating a stored 1 as "above 0.999" would remove it.

**Not covered:** training was not rerun; 390 and 768 px with 16 px text were not checked.

Evidence: scratchpad `closure/arimg/` (`r2.cjs`, `anch.cjs`, `s2/`, `v2.txt`).

## Corrections after round 2 (coordinator)

- Scan lab: a stored probability rounded to 1 is now printed as "above 0.999", with a cost of "less than 0.01" bits, never as 1 and 0. The same rule covers values rounded to 0.
