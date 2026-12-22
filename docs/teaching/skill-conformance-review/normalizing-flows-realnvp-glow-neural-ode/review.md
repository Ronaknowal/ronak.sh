# Normalizing Flows (RealNVP, Glow, Neural ODE): review record

## Author record

New lesson, revision 1, written 22 December 2026. This is the author's account, not an independent review.

**Scope.** Fourteen sections: change of variables from an interval to a Jacobian determinant; coupling
layers by hand; RealNVP on two crescents with a known density; topology; dequantisation; RealNVP on the
8 x 8 digits against five other densities; likelihood against samples and unfamiliar images; Glow;
autoregressive flows; continuous flows; a library bridge; seven practices. Blueprint, coverage map and
claim ledger: `research.md`.

**Numbers.** Every number in the text comes from a `.stdout.txt` file beside its program, or from a hand
calculation repeated by a program. Main results:

- Crescents, 5,000 test points: 0.216, 0.074 and 0.028 nats short of the truth with 2, 4 and 8 layers.
  Inversion error 1.4e-15, log-determinant against autograd 3.7e-15, grid sums stable from 400 cells per
  side and when the square is doubled.
- Digits, 271 test images, shared dequantisation noise: histograms 2.415, one linear layer 2.124, RealNVP
  1.946 bits per pixel (three seeds, 1.938 to 1.953); VAE bounds 3.655 (2-number code) and 2.087 (wider).
  Paired gain of the flow over the linear layer 0.177 +/- 0.008.
- Unseen digit: nine of ten left-out digits cost more than seen ones in 82 to 96% of pairs; the digit 1
  in 43%.

**Known limits.**

- The digit flow starts with a per-pixel histogram layer, not RealNVP's logit. The lesson says so.
- Network width and dropout were picked from three configurations on validation images, in a trial that
  used a split one image different from the final one (270 validation images instead of 269). The
  test score was printed in that trial too, but the choice followed the validation score.
- The 1,000-code VAE bounds use four of the eight noise draws; the text says so.
- `unseen_digit.py` trains one flow per digit with one seed and a fixed 3,000 steps.
- Glow, MAF, IAF, Flow++, TarFlow and Boltzmann generators are described from papers, not trained.
  Boltzmann generators: abstract only. Glow and TarFlow were read as HTML copies.
- The programs ran on a busy machine; printed times are not benchmarks. `two_pieces.py` crashed in
  PyTorch several times under memory pressure; its completed runs gave the same shared results.

**Checks.** Built page read at 390, 768 and 1280 px with a 32 px default font, and at 390, 768 and 1280 px with 16 px:
no page overflow, console errors, KaTeX errors, clipped text or scrolling equations. All 14 lesson links resolve to their headings.
Labels are at least 14.8 px at 390/32. The label checker still reports background grid lines running behind axis numbers in
the coupling-layer lab; those lines are clipped at the frame, which screenshots of four states confirm. Every drawing was viewed.

After their runs, the unused JSON export line was taken out of `train_digits.py` and `unseen_digit.py`; nothing that they
compute or print was changed, and they were not run again. The equation check ran at 390 and 1280 px only (its 768 px run
failed to start). The lab sweep, clipping, label size and 768 px page checks ran on the build just before the last small edits.

## Closure

Independent review, round 1, 22 December 2026. **Not accepted: five blocking defects, all small.** Build dist-review313 on port
4796 (start 22:07:32; newest topic source 21:55:28). All 38 hashes in `ledger-row-proposal.json` match.

**Blocking**

1. **Digit 1 left out (section 9 text and check question, "Readiness" recap).** The text says a flow that never saw a 1 finds ones
   "slightly cheaper", and the recap says "more probable than the digits it knew". That is one seed, 55 ones and 0.03 bits. The same
   program with two more seeds gave 1.98, 2.00 and 2.01 for ones against 2.01 for the rest (pair shares 0.43, 0.44, 0.46): no
   detection, but not reliably cheaper. The page does not say that each digit has one seed. A baseline is also missing: for the
   three flows trained on **all** digits, test ones cost 1.64 against 1.98 for the others, and ones are the cheapest digit under
   the histograms (2.13 against 2.45) and the linear layer too. Leaving ones out therefore raised their cost by about 0.33 bits, as
   much as for the digit 3 (1.93 to 2.26). The flow did react; the rise is hidden because ones are cheap to begin with.
   Fix: say "about the same cost, no better than guessing", state the seeds, add the trained-on-all baseline (from program output),
   and rewrite the explanation and recap to match.
2. **Bounds used as exact costs.** Section 8 says the two-number VAE "loses even to separate histograms"; section 9 says it "has by
   far the worst likelihood" and that the wider VAE and the linear layer "have similar costs, 2.087 and 2.124". The VAE figures are
   upper bounds. The first line of `train_digits.py`, shown on the page, says "in exact bits per pixel" for all models.
   Fix: say "bound" in these sentences and correct the docstring. A tighter estimate would support the ranking: on one noise draw,
   seed 0, 1,000 and 10,000 codes gave 3.678 and 3.671 (two-number) and 2.083 and 2.082 (wider).
3. **StretchLab hides the change it asks about.** The lower curve is rescaled to fill its panel for every map, and neither panel has
   a height axis. With 1 + 2z the lower bar is drawn as tall as the upper one while the readout says the height halves.
   Fix: one shared height scale (0 to about 0.7 fits all three maps), or labelled height ticks on both panels.
4. **Practice 5 leak.** "What if W swaps the two channels?" is answered in section 4 ("A permutation ... adds zero to the
   log-determinant") and in the `glow_step.py` output ("swapping ... |det| = 1"). Fix: change the matrix, for example a swap that
   also doubles one channel.
5. **Boltzmann generators (section 13).** The text says they reweight proposals with an exact density and cites the abstract. The
   abstract mentions neither reweighting nor an invertible flow, only unbiased samples through a learned change of coordinates.
   Fix: read and cite the section of the paper that says it, or limit the sentence to the abstract.

**Minors**

- Table caption "learned models are averages of three seeds": the histograms and the linear layer are fitted once.
- Section 9: 46% against 42% sure (twice) is about 1.6 standard errors for 813 samples; the samples come from seed 0 only. Say so.
- Section 9: that cooler samples "vary less than real digits do" was not measured.
- PiecesFigure's alt text says each step up is ten times more; the labelled steps are a hundred times.
- Only the flow's width and dropout were searched, not the VAE's. One clause would make the comparison fairer.
- `train_digits.py` keeps an unused `time` import and `start` variables.
- LayersLab shows a drag cursor when layers are applied, although dragging then does nothing.

**Disclosed points.** The table labels bounds and the four-of-eight draws honestly; the prose does not always (item 2). Choosing sizes
on validation images from a split one image different is acceptable, and the text claims no more. The coupling-lab label flags are a
false alarm: the grid is clipped at the frame and the axis numbers are clear in every state viewed at 390, 768 and 1280 px.

**Programs.** `change_of_variables`, `coupling_layer`, `glow_step`, `continuous_flow` and `library_flow` were rerun: identical.
`autoregressive_direction`: identical except its timing line. `train_digits.py` as shown was run with the saved weights in place of
training: every score, bound and paired difference is identical; the kept steps were not reproduced. `unseen_digit.py` as shown was
trained again for digits 1 and 3: both lines identical. The removed export lines came after all computation.

**Browser.** 390, 768 and 1280 px at 32 px and 1280 px at 16 px: no page overflow, scrolling equation (768 px included), KaTeX error,
console error or mid-word break; smallest label 14.4 px. Lab sweeps of 150 states each at 390/32, 768/32 and 1280/16 gave only the
clipped-grid flags. Largest control gap 314 px. All practice answers were recomputed and are correct.

**Not covered.** `train_plane`, `two_pieces`, `additive_flow`, `continuous_crescents` and `use_digits` were not rerun; their text was
compared with the saved output, and the crescent flow was checked through its saved weights. Of the papers, Flow++ Table 1 and its
ablation, the MAF MNIST table and the Boltzmann abstract were opened; other citations were judged from knowledge. At 390 px the
first page load ran with 0.6 GB free, under the 1.5 GB limit; it was repeated later with enough memory.
Evidence: scratchpad `closure/nflow/`.

## Corrections

Author's answers to closure round 1, 22 December 2026. All five blocking findings and all seven minors were accepted.

1. **Digit 1.** `unseen_digit.py` now trains three seeds for each left-out digit and three flows on all ten digits, and prints both.
   Ones cost 1.99 when left out (seeds 1.98, 1.98, 2.00) against 2.01 for the other nine, with pair shares 0.43, 0.42 and 0.45. Flows
   that know ones charge 1.64, so leaving them out raises their cost by 0.34, against 0.31 for the 3. (The review's 1.64 against 1.98
   used the longer-trained flows and the test digits only.) Section 9, its check question and the recap are rewritten to match, with a
   small table for digits 1, 3 and 8.
2. **Bounds.** Sections 8 and 9, the recap, the table caption, the README and the `train_digits.py` docstring now say which numbers
   are bounds. `use_digits.py` prints the bounds with 100, 1,000 and 10,000 codes: 3.696, 3.680, 3.670 and 2.085, 2.082, 2.082.
3. **StretchLab.** Both panels use one height scale, with labelled height ticks.
4. **Practice 5.** The second matrix now swaps the channels and triples one (27.47 nats). The swap line in `glow_step.py` is gone.
   All seven practices were searched again: no answer value appears before section 14 or in a program output.
5. **Boltzmann generators.** The paper was read (HTML copy at ar5iv). The main-text section "Boltzmann Generators" gives the invertible
   network and the weights exp(-u(x))/p(x); Methods equations 15 and 16 give the reweighted averages. The text and reference say so.

**Minors.** Table caption; the 42% against 46% comparison (one seed, 813 samples, could be chance); the unmeasured claim about cooler
samples removed; alt text of the two-pieces figure; a clause that only the flow's sizes were searched; unused import and variables;
no drag cursor in the coupling-layer lab once layers are applied.

**Reruns.** `glow_step.py`, `use_digits.py` and `unseen_digit.py` were rerun in full and their output files replaced. `train_digits.py`
changed only in its docstring and dead variables: it was run with the saved weights in place of training, and every score, bound and
paired difference is identical. The kept steps and validation scores come from the earlier full run.

**Browser.** At 390, 768 and 1280 px with 16 and 32 px fonts: no page overflow, console error, KaTeX error, scrolling equation (768 px
included) or clipped text; smallest label 14.8 px; all 14 lesson links resolve. Those checks ran on the build before the last edit, which
moved the "0" height label in StretchLab off its neighbour. On the final build, page load, overflow and the label check were repeated at
all three widths with 32 px: only the known clipped-grid flags remain.

## Closure recheck (round 2)

Independent review, 23 December 2026. **ACCEPT.** All five blockers and all seven minors are closed; no regression was found. Build
dist-review316 on port 4795 (start 00:33:15; newest topic source 23:35:38 on 22 December). All 38 ledger hashes match, and the
program files in the build equal the sources.

1. **Digit 1: closed.** Text, table, check question and recap agree with the output. With two seeds more than the first run, the page
   says "about the same", "no better than guessing" and gives the trained-on-all baseline. Six of the 33 flows were trained again (the
   three on all ten digits; 1 left out with its second and third seeds; 8 left out with its second): every matching printed cost and
   pair share is identical. The seed-0 run for the 1 was reproduced in round 1.
2. **Bounds: closed.** Sections 8 and 9, the recap and the docstring keep bounds and exact densities apart. "Evidence and not proof" is
   fair: 10,000 codes lower the bounds by 0.010 and less than 0.001 on one noise draw.
3. **StretchLab: closed.** Both panels use the same units per pixel (checked in the source) and have height ticks. With 1 + 2z the bar
   now halves. The moved "0" is clear of its neighbour at 390, 768 and 1280 px.
4. **Practice 5: closed.** det = -3, so 25 log 3 = 27.47 nats; the first part is still 17.33. Neither value nor the tripling appears
   outside the solution, and the swap line is gone from `glow_step.py`.
5. **Boltzmann generators: closed.** The ar5iv copy gives the weight exp(-u(x))/p(x) in the main text, and the weights and weighted
   averages as equations 15 and 16. The sentence claims no more.

**`train_digits.py` without retraining: acceptable.** The difference is the docstring, one import and two unused assignments; none can
change a result. Round 1 reproduced all scores from the saved weights. The kept steps rest on the author's full run.

**Reruns.** `glow_step.py` and `use_digits.py` (with `digit_pictures.json`) are byte for byte the same. The first `use_digits.py` run
stopped partway with no error message while the machine was busy; the second completed.

**Browser.** 390/32, 768/32 and 1280/16: no overflow, scrolling equation, KaTeX or console error; smallest label 14.4 px. StretchLab
(48 states) and GapLab (21) gave no label issue at any of these sizes. Largest control gap at 390 px: 314 px.

**Minors (not blocking).**
1. Practice 5 solution, "triples the one that arrives first": this can be read as the first input channel. The second input is the one
   tripled. Say "the first output is three times the second input".
2. Sections 8 and 9 say ten times as many codes "hardly moved" the bound; that check used seed 0 and one noise draw. The program
   output says so, the prose does not.

**Not covered.** The other 27 flows of `unseen_digit.py` were not retrained. LayersLab was not swept again and was not opened to check
its cursor change. 1280 px at 32 px was not repeated.

## Corrections after round 2 (coordinator)

- Practice 5 solution: now says that the first output is three times the second input.
- Section 8: the 10,000-code check is now stated as one training seed and one noise draw.
