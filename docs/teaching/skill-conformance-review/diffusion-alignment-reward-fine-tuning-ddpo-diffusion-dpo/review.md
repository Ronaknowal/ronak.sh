## Author record

Author's own checks, 22–23 December 2026. Not an independent review.

**What was built.** `src/learn/data/topics/diffusion-alignment.jsx` (11 numbered sections, 6 labs, 4
drawings, 7 practice problems); `src/learn/components/lesson-labs/diffusion-alignment-reading-flow/`
(DaShared.jsx and the CSS are adapted copies of the evaluation metrics lesson's primitives);
`src/learn/data/diffusion-alignment-models.js` (live lab models);
`public/learn-code/diffusion-alignment/` (programs, outputs, saved results, a 678 KB trained
generator that the programs load, README, data notes); one manifest line. No shared component, CSS,
catalogue or ledger file was edited.

**Programs.** Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2, PyTorch 2.6.0 on the CPU,
diffusers 0.35.2; one thread per process. Nothing was installed or downloaded. Repeat runs are listed
under "Repeatability". The eight outputs on the page equal their `*.py.stdout.txt` files
character for character. `ddpm_core.py`, `mixture_1d.py`, `ddpm-1d-model.json` and `metrics_core.py`
are byte-identical to the files of the DDPM and evaluation metrics lessons. The TRL sketch was not
run, and the page says so.

**Repeatability.** After the last code change (`beta` renamed to `price`), every published program was
run again and gave the same text; `two-bumps.json`, `digits-runs.json` and `figures.json` came out
byte-identical. One rerun of `second_opinion.py` died without a message while a build was using the
memory; the next one finished with the same text. The generator in `base-model.pt` was trained once and
its training was not repeated.

**Practice.** All numeric answers were checked in Python; problem 7 was run exactly as printed (one seed). `leak-check.py`
searches the page outside the practice section, all swept lab states and the published text files. The
matches left are unrelated numbers (two_bumps path KL 0.322, a person value of −1.60, coverage values
and a histogram mean in the labs). Problem 4 was changed because its first version could be
read off the pair lab.

**Known limits.** The person is a formula with one taste; one base generator, one reward model, one set
of pairs, three training seeds per setting; 8 × 8 images without prompts. The methods used different
numbers of images and updates, and the page says it does not rank them. The strength 0.3 trial
mentioned in section 8 is one scratch run outside the published program. Papers were read through a
fetch tool limited to about 100,000 characters per page; the DDPO appendices were read from the PDF.

**Browser.** Edge at 390, 768 and 1280 px, each with a 16 px and a 32 px default font. Six labs, 936
states at each setting (every state of five labs; the pair lab's three sliders on a 9 × 9 × 8 grid of
their 32,670 combinations): no overlapping, crossed, clipped or small labels, no page overflow, no
scrolling math, no broken words, no console errors. Largest distance from a control to a changed part:
735 px of an 844 px screen (checkpoint lab, 390/32). The checker also lists three boxes that sit behind
their own labels, which is intended. Rendered math was scanned for lost backslashes. All links to
other lessons' sections were opened and found, the evaluation metrics anchors last.
After that sweep only text changed (practice 4, "judgment" spelling); the page checks were repeated.

## Closure

Independent closure review, round 1, 23 December 2026. Verdict: **NOT ACCEPTED**, five blocking defects,
all in text or one drawing. No program or saved result has to change. No lesson file was edited.

**Blocking**

1. **§10, TRL paragraph and `trl_ddpo_sketch.py`; technical reference "TRL, DDPO trainer".** The page says TRL
   "contains a complete DDPO trainer". It does not: `DDPOTrainer` was removed on 15 September 2025 (commit
   78f1a92, pull request 4068). v0.23.1 has the file, v0.24.0 and the current v1.20.0 do not. The linked "main"
   documentation page is a leftover; the stable documentation has no such page. The sketch would also fail in
   the versions that had the trainer: `compute_rewards` unpacks `reward, reward_metadata = self.reward_fn(...)`,
   and TRL's own example returns `scores, {}`, while the sketch returns only the scores (the type hint in the
   documentation is wrong). Fix: say TRL had the trainer up to 0.23.1 and later removed it, pin that version in
   the sketch and the reference, and return `scores, {}`; or drop the sketch for the authors' code.
2. **§5 after `best_controls.py`, §7 "Four methods", method lab readout: what "best" means.** The page calls 0.594
   the best answer and 0.502 "the best reward at price 1" and "the best possible" with 25 jumps. The table and
   the lab then show weighting at 0.607, sampled with the same 25 jumps, and nothing explains it. The reason
   given ("the limit of 24 decisions does not hold it back") is not right. Best means reward minus price times
   KL. On the path that is 0.502 − 0.323 = 0.179 for the dynamic program, about 0.180 for DDPO and
   0.607 − 0.550 = 0.057 for weighting; the exact answer has 0.594 − 0.365 = 0.229. Fix: say so where 0.502 is
   introduced and beside the table, replace "best reward" and "best possible", correct the reason, and make
   the lab readout say the best answer is not a ceiling on reward.
3. **§8, "All four methods now try to please it" and the paragraph on offline methods.** DPO never sees the
   reward model. Weighting is offline by §7's own definition and does use the reward model's scores, so "An
   offline method does not chase the reward model, so it does not hack it" is false for it. "Because their
   settings keep them near the reference" is contradicted by the table: path KL 26.0 (DPO 3) and 12.0
   (weighting 0.3) against 5.9 for DDPO at 0.3, and DPO's still rises at the end. Fix: speak of DPO only, say that
   weighting uses the reward model on images the reference made, and drop or replace the reason.
4. **§8, "A price holds. At 0.3, DDPO reaches 2.91 for the person and stays there for as long as we trained."**
   2.91 is the last checkpoint (@100). The three-seed average is 2.30 @20, 2.48 @50, 2.74 @80, 2.91 @100, and
   coverage falls all the way: 0.517, 0.507, 0.443, 0.405. The checkpoint lab shows this. Fix: say that it rises
   quickly, then slowly, with no collapse in 100 updates, while coverage is still falling.
5. **§4, chain drawing.** The arrow of the last, noise-free jump starts below the *state* column, under t = 80.
   That jump starts from the t = 40 image, in the *action* column. Fix: start it there. Also say visibly that
   five of the 24 decisions are drawn (rows jump from 960 to 760); only the aria-label says it.

**Judged and accepted**

- Strength 0.3 trial: it may stay. The author's run used a learning rate of 1e-4, not the program's 3e-5, and the
  page does not say so. Rerun here with the published `preference(0.3, 0)`: reward 9.20 to 3.08, person −0.35 to
  −4.46 at update 2,000, so the statement holds with the published setting. See minor 1.
- "About half zeros": 51.5% with 77 effective samples. Bootstrap interval 40% to 63%; two other seeds give 57% and
  60%. "About half" with "several points of uncertainty" is fair.
- Best of 64 against DDPO at 0.3 (2.86 and 0.541; 2.91 and 0.405): numbers right, wording moderate. The KL formula
  is right.
- No sentence stretches the simulated person to real preferences. Apart from defect 2, no ranking of methods found.
- Derivations: tilted optimum, weighted regression, score-function and clipped gradients, path KL, the four DPO
  steps and Jensen's direction are correct and match the papers. Paper figures checked in arXiv HTML: DDPO, DPOK
  lemma 4.2, Diffusion-DPO, DRaFT, AlignProp v2, Pick-a-Pic, Flow-GRPO, Adjoint Matching.
- `base-model.pt` is loaded by `digits_core.py`, and the README explains it.

**Minor**

1. Give the settings of the strength 0.3 trial (one seed, 2,000 updates, learning rate), or the one-line call. In
   the rerun both scores first rise (13.57 and 3.27 at update 400, coverage 0.061) and then fall.
2. Practice 6(d) says best-of-n keeps variety; §9 shows coverage 0.541 at n = 64. Say to keep n small.
3. Readiness: "its two approximations" does not match §7, which has three (chains, the made-up chain, the bound)
   and a constant weight.
4. Practice 1: 0.514 − 0.431 displays 0.083, not 0.084 (exact 0.0835). Show more digits.
5. §5: "The first three products nearly cancel": they sum to 0.432.
6. Practice 7: the collapse to zeros "belonged to the learned reward"; §8 says the person likes zeros best too.
7. Gradient lab readout: "a spread of 1.19. 9 of them" reads as one number. Reword.
8. The CSS file keeps comments and rules copied from the metrics lesson ("The CLIP lab").

**Checks.** All topic sources are older than the build start (00:33:15); the served programs equal the sources; 34 of
34 hashes match; braces balanced (36/36); no JSX comma text. All eight page outputs equal their files. Rerun with
the same text: one_step, preference_model, whose_taste, diffusers_bridge, best_controls, second_opinion, two_bumps
(two-bumps.json and figures.json byte-identical). Practice 1–5 recomputed; practice 7 rerun, every number
matches. Leak check: chance matches only. Browser (Edge, direct load) at 390, 768 and 1280 with 32 px and 1280 with
16 px: no overflow, sideways scrolling, broken words or console errors; drawings, labs, tables and equations
looked at. Lab sweep at 390/32: all states of five labs, and 900 random states of the pair lab with margin and
loss recomputed: no label or arithmetic defect; largest gap 735 px of 844. All section links resolve.

**Not covered.** `finetune_digits.py` was not rerun as a whole (four processes); its sentences were checked against
`digits-runs.json`. `base-model.pt` was not retrained. The lab sweep ran at 390/32 only. ImageReward, Gao, the
survey, Zhang and the later AlignProp paper were not reopened. One helper run died without a message and
passed on the second try. Evidence: scratchpad `closure/align1/`.

## Corrections

Author, 23 December 2026, after closure round 1. All five blocking findings were confirmed and fixed. No finding
was rejected. No published program, saved output or result file changed, and no heading changed.

1. **TRL.** Checked in the repository: `ddpo_trainer.py` and `ddpo_config.py` exist at v0.23.1 and answer 404 at
   v0.24.0 and main; commit 78f1a92 (pull request 4068, 15 September 2025) removed them. The text says so, the
   sketch names `trl==0.23.1` and returns `scores, {}`, as TRL's own example script does, and the references link
   the 0.23.1 sources. The page points to the DDPO authors' code for new work. Still labelled as not run.
2. **"Best".** §5 defines it as reward minus price times KL where 0.502 first appears and gives the net values: 0.228
   exact, 0.179 for 25 jumps, 0.220 for 100, 0.180 for both DDPO runs. §7 explains why weighting reaches 0.607: it is
   never charged for the path (net 0.057). The lab readout shows the net value and says the best answer is the
   best trade, not the highest reward. The exact net value is 0.2281; the 0.229 in the finding comes from
   subtracting rounded numbers.
3. **Offline methods.** §8 says which methods use the reward model and on whose images. "Keep them near the
   reference" is gone; the path KLs (12.0, 26.0, 5.9) are given instead. The no-hacking sentence is about DPO
   only. A sentence in §2 ("The methods see only the first") had the same fault and was fixed.
4. **"A price holds."** Now a quick rise to 2.30, a slow one to 2.91, and coverage of 0.517, 0.443 and 0.405, still falling.
5. **Chain drawing.** The last jump starts at the t = 40 image; the drawing and the text say that five of the 24
   decisions are shown; the key names the noise-free jump.

Minors: (1) the strength 0.3 trial is now the published call `preference(0.3, seed=0)`, rerun here: 13.57 and 3.27 at
update 400 with coverage 0.061, then 3.08 and −4.46 at 2,000, as in the review; (2) practice 6(d) says to keep n small;
(3) readiness names all four steps; (4) practice 1 shows 0.0835; (5) "add up to only 0.432"; (6) practice 7 says the
person likes zeros best too; (7) gradient lab readout reworded; (8) leftover CSS comments and rules removed.

The "Known limits" and "Practice" notes above predate this round where they call the strength 0.3 trial a run
outside the published program.

**Checks.** Page checks at 390, 768 and 1280 px with 16 and 32 px; sweeps of all labs at 390/32, 768/32 and 1280/16 (pair
lab on the coarse grid): no overflow, label or console problem, largest gap 735 of 844 px. Section links
resolve. After one more number changed in §5 the page was rebuilt and checked again at 390/32, 390/16 and 1280/16.
The eight outputs on the page equal their files, and the lab models pass `verify-models.mjs`. Leak check of all practices:
chance matches only.

## Closure recheck (round 2)

Independent reviewer, 23 December 2026, dist-review318 (build start 01:49:14). Verdict: **ACCEPT**. Scope: the listed
items and regressions.

- **TRL: closed.** Read v0.23.1's source: imports, constructor order, the six configuration names, the two values that
  `compute_rewards` unpacks, and the example script's `return scores, {}` all match the sketch.
- **"Best": closed.** Defined where 0.502 first appears. 0.228, 0.179, 0.220, 0.180 (both DDPO runs, and
  backpropagation) and 0.057 follow from the printed outputs. All 16 states of the lab readout are correct. The
  author's 0.228 is confirmed: 0.59353 − 0.36541 = 0.22812 = ln Z. The reviewer's 0.229 was a rounding error.
- **Which methods use the reward model: closed.** §2 and §8 now agree with the programs, and the path KLs with the table.
- **"A price prevents the collapse, within these 100 updates": closed.** All values match `digits-runs.json`.
- **Chain drawing: closed.** Looked at in 390/32, 768/32 and 1280/16; the last jump starts at t = 40.
- **Strength 0.3 trial: closed.** The published call gave the stated values in the round 1 rerun.
- **Round 1 minors: closed.** The added claim in practice 7, that brightness alone does not single out zeros, was
  tested: average brightness reward 9.36 for zeros and 9.37 for eights, and the commonest digit at the end is the 8.

Regressions: none. No topic source is newer than the build, 34 of 34 hashes match, no program or result changed, and
all eight outputs equal their files. Pages at 390, 768 and 1280 with 32 px and 1280 with 16 px: no overflow, scrolling,
broken words or console errors. Lab sweep at 390/32, with 900 random pair-lab states: no defect, largest gap 735 of
844 px.

Minor, not blocking: the gradient lab can still print "below zero: 9. 1 lies outside the drawn range"; a word before
the second number would separate them. Not covered: the sweep ran at 390/32 only.

## Corrections after round 2 (coordinator)

- Gradient lab readout: the out-of-range count now follows its label ("Outside the drawn range: 1."), so two numbers no longer meet.
