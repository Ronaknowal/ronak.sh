# Energy-Based Models (EBMs): review record

## Author record

New lesson, revision 1, written 23 December 2026. This is the author's account, not an independent review.

**Scope.** Eleven sections: energies on eight strips by hand; the partition function; the data term and the
model term; Metropolis and Langevin sampling; one energy network in the plane under eight training rules;
long runs of an RBM on bars and stripes; score matching, denoising and noise contrast; energies in
denoisers, classifiers and discriminators; a joint digit classifier; compositions; uses and failures. Then
seven practices. Five labs. Blueprint, coverage map and claim ledger: `research.md`.

**Numbers.** Every number in the text comes from a `.stdout.txt` file beside its program, from the saved
JSON files, or from `ebm-models.js`. Main results:

- Plane, five seeds, true share of the upper crescent 0.70 (0.709 in the training points). KL divergence
  from the truth and share: exact term 0.016, 0.711; 20 steps from noise 43 (12 to 118), 1.000, while its
  20-step chains show 0.69; kept chains with 5% restarts 0.95, 0.993; the same without restarts 0.037,
  0.690; 20 steps from data 0.029, 0.777; score matching 0.195, 0.867; denoising 0.213, 0.883; noise
  contrast 0.057, 0.716, with log Z within 0.04 of the grid.
- Bars and stripes, five seeds, floor 2.639 nats, after 20,000 updates: exact 2.66, CD-1 3.18, CD-10 2.70,
  persistent one-step 5.75, persistent ten-step 3.75, persistent one-step with a falling rate 2.80 (CD-1
  with the same rate 3.13). The rebuilding error is below 0.01 in every run.
- Digits, three seeds: classifier alone 98.2 to 98.9% of 271 test digits; with the energy loss 94.1 to
  95.6%. Mean distance of chains to the nearest training digit after 10,000 steps: 8.7 to 8.8 against 2.9
  to 3.0 (test digits 2.43, pixels drawn independently 4.42).

**Results against expectation.** Persistent chains did worse than CD-1 in the long bars run. The usual 5%
restarts, and not persistence, spoiled the plane density. Score matching and denoising gave the upper
crescent too much in all ten runs; the cause was not studied and the text says so.

**Known limits.**

- The plane results hold for one network size, step size, number of steps and update count. The crescents
  were moved apart while the experiment was designed; with a narrower gap score matching gave shares nearer
  the truth (two seeds, not on the page). The lesson says the gap causes the blind spot; the page itself
  does not show the narrow case.
- Why restarted chains spoil the share is worded as probable: removing the restarts was tested, the
  mechanism was not.
- The digit chains use Langevin steps without the accept step, so their long-run distribution is slightly
  off the energy's own. No settings were searched. The distance measure cannot see missing digits.
- Fischer and Igel: abstract only. Vincent: cited through the score-based models lesson, not opened. LeCun
  and colleagues: partly read. Energy Matching and Du and colleagues (2023): HTML copies.
- JEM, DDLS, Du and Mordatch and Energy Matching are described from their papers, not reproduced.

**Checks.** Built page (port 7261) at 390, 768 and 1280 px with 16 and 32 px default fonts: no page overflow, console error, KaTeX
error or scrolling equation. All 21 lesson links resolve to their headings. Lab sweeps of 471 states at each width with a 32 px font
found no label overlap, crossing or clipping after one fix (the zero at the corner of two plots). Smallest label 14.8 px at 390/32.
At 390 px with a 32 px font, the largest span that holds a control and everything it changes is 812 px (gradient steps in TermsLab).
Words break only at hyphens. Every drawing and lab was viewed in its opening state at 390/32 and 1280/16; other lab states were
checked by the sweep, not by eye. `train_plane.py` was run twice; the printed results are identical.

After those checks the ranges in the section 5 table were reworded ("0.015 to 0.017") and one map label became "kept, no restarts";
page load, overflow and label checks were repeated on that build.

## Closure

**Round 1, independent review, 23 December 2026. Verdict: not accepted yet; three blocking defects, all small text fixes.**
Server 4795 (dist-review322, build start 04:06:13). Every topic source is older; the newest is `ebm.jsx`, 03:54:47.
All 26 hashes in `ledger-row-proposal.json` match.

### Blocking

1. **Section 7, "Back in the plane" (and the recap): the chosen gap is not disclosed.** The page gives shares of 0.75 to 0.99
   (score matching) and 0.78 to 0.96 (denoising) without saying that the crescents were moved apart during design, or that a
   smaller gap gives much milder errors. The reader takes the size of the error, and "in all ten runs too high", as typical.
   I trained the same program with narrower gaps, seeds 0, 2 and 4 (vertical offset 0.25 on the page):

   | Offset | Score matching, share | Denoising, share |
   | --- | --- | --- |
   | 0 | 0.721, 0.849, 0.721 | 0.749, 0.803, 0.797 |
   | −0.15 | 0.719, 0.797, 0.758 | 0.591, 0.703, 0.702 |
   | −0.25 | 0.706, 0.748, 0.697 | 0.651, 0.715, 0.741 |

   Both the size and the direction depend on the gap. This supports the lesson's explanation. Fix: say in section 7 that the
   crescents were placed this far apart on purpose, that with a narrower gap the shares came nearer to 0.71 (a few runs), and
   that the size of the error belongs to this data set. Numbers from narrower gaps may be quoted only if a program shows them.
2. **Practice 3(d): the solution is false for the model in the question.** The only strip energy the lesson defines is
   J times the number of changes, and the question sets J = 3. There 000 and 111 both have energy 0 for every J, so 000
   cannot "end up far too likely" against 111. Fix: say in (d) that the energy now has its own free value for each of the
   eight strips (or is a network), and that the training data contain both 000 and 111.
3. **ComposeLab readout, option "ring":** it says "The added constant moves log Z only", but the constant is added to the
   spot, so with the ring alone log Z stays at 1.48 at every slider value. Fix: a separate sentence for "ring"
   (for example, "The spot is not used here, so the constant changes nothing").

### Minor

- Section 9 does not say that the digit chains have no accept/reject step; section 4 says only that the plane programs do.
  One clause is enough.
- Section 9, "the long-run distribution is better than the 20-step one": add "by this distance", since the next sentences say what
  the distance cannot see.
- Section 6: ten-step persistent chains are "improved to 3.75", but their mean loss was still rising (2.86 at 6,000 updates). Say so.
- NoiseLab prints errors such as 3.419, where the large-sample formula is no longer reliable. Cap it earlier or say so.
- Practice 7(d) largely repeats the section 4 check and the end of section 5.
- At 390/32 the label "Cost of a change, J =" can leave "=" alone on a line when the value is negative.

### Points judged

- **Restarts:** wording is fair. "Probably" is kept, the one-change comparison is stated, and the text says restarts are not a mistake in general.
- **Short runs, 43 nats against 0.69:** correct, and consistent with Nijkamp and colleagues (2019, 2020 abstracts): the short chain is the generator, the energy is not a density.
- **Persistent chains:** 3.75 and 2.80 stand beside 5.75, with CD-1 under the same falling rate (3.13). Tieleman is reported correctly (small rates, linear decay to zero, better than CD-1; read in the PDF).
  Fischer and Igel: the text agrees with the abstract as I know it, but the publisher page could not be opened today.
- **Joint classifier:** 8, 10 and 13 more errors of 271 by seed, so "about ten" and "about four points" hold. Missing digits, no settings search and the test-digit baseline are stated. JEM's 92.9%, 95.8%, 6.4% error without batch normalisation, and divergence with restarts were confirmed in the PDF.
- **Derivations:** gradient of log Z and signs, Langevin step and accept ratio, CD, score matching, denoising target, NCE log-odds with learned constant, error formula (1/I − 2)/n, and the composition rules were rederived; all correct. All hand examples and all practice numbers recompute.
- **Other papers:** Energy Matching v5 (3.34, 8.61, 3.68, 2.45, flow phase first) and DDLS (8.22 to 9.09) confirmed.
- **Links:** all 21 lesson links resolve to existing headings, and the targets teach what the text relies on. Citing Vincent through the score lesson is acceptable, since only the standard result is used.
- **Position wording:** none found.

### Checks

- Reruns: `strip_energy`, `nce_by_regression`, `compose_energies`, `missing_noise` and `bars_rbm` (with its JSON) match exactly.
  From `train_plane.py`, five single runs (exact 3, score 4, denoise 4, nce 0, short 3) match the saved values to four digits.
- Browser, real default font: 390/32, 768/32, 1280/32 and 1280/16, 531 lab states each: no label outside its drawing, overlapping, under
  12 px or crossed by a line; no page overflow, console or KaTeX error, or split word. Only code blocks scroll sideways.
- Largest gap from a control to a drawing, key or readout: 432 of 844 px (390/32), 311 of 1024 (768/32), 311 of 900 (1280/32).
- Looked at all five figures, the table and the labs in opening and changed states, at 390/32 and 1280/16, and a selection at 768/32.
- Evidence: scratchpad `closure/ebm-r1/`.
- `digits_joint_energy.py` was rerun in full; printed output and `digit_chains.json` match exactly.

**Not covered:** the other 35 of 40 `train_plane.py` runs and its saved chains; sources not named above; the narrower-gap runs used
three seeds and 200 × 200 grid scoring, and are not a study.

## Corrections

Author's answers to closure round 1, 23 December 2026. All three blocking findings and all six minors were accepted.

1. **The chosen gap.** Section 7 now says that the crescents were placed this far apart on purpose, while designing the experiment, and
   that the size and the direction of the error belong to this data set. A new program shown on the page, `narrow_gap.py`, repeats score
   matching and denoising with the crescents closer, five seeds each (training-point share 0.71). Means at lift 0.25, 0 and -0.25:
   score matching 0.867, 0.808, 0.719; denoising 0.883, 0.819, 0.718. In the closest layout single runs fall on both sides of 0.71.
   At lift 0.25 the means repeat those of `train_plane.py`, and the review's score and denoising values for seeds 0, 2 and 4 at
   lifts 0 and -0.25 come out the same. The recap says that most of the error went away when the crescents were moved together.
2. **Practice 3(d).** Each strip now has its own free energy and the data are 000 and 111, equally often. The old reasoning was also
   wrong in this setting: an exact calculation, `far_start.py`, shows that the 10-step chains do reach 000, but only about a quarter
   of the time against half in the data, so its energy falls without end (model probability 0.995 after 50 updates). The solution is
   rewritten around that program, which appears only inside the solution.
3. **ComposeLab.** "Ring" has its own sentence. The readouts of all five options were read at -3, 0 and 3: log Z is fixed for
   the ring and moves for the others, the highest density changes only for "ring or spot", and every sentence fits its state.

**Minors.** Section 9 says that the digit chains accept every step, and "better" is now "by this distance". Section 6 says that the
ten-step persistent chains were rising again, from 2.86 after 6,000 updates. NoiseLab stops giving a figure above 0.5 and says why.
Practice 7(d) is a different task: rejecting strange inputs with an untrained classifier energy. The two StripLab labels lost their "=".

**Programs.** `ebm_common.py` gained the constant `LIFT = 0.25` in place of two literals, so that `narrow_gap.py` can change it.
`train_plane.py` was not rerun in full; the ten score and denoising runs at lift 0.25 repeat its means to three digits.

**Checks on the final build** (port 7261): 390, 768 and 1280 px with 16 and 32 px fonts, no page overflow, console or KaTeX error or
scrolling equation. Lab sweeps of 471 states per width at 32 px and the label check found nothing. Largest span from a control to
everything it changes, 390/32: 812 px. All 21 lesson links resolve; headings are unchanged. ComposeLab, NoiseLab, StripLab and
practice 3 were viewed in changed states at 390/32 and, except NoiseLab, at 1280/16. Practice answers were searched again in the text
before section 12 and in the program outputs shown there: none found.

## Closure recheck (round 2)

**Independent review, 23 December 2026. Verdict: ACCEPT.** Server 4795 (dist-review324, build start 05:02:34); the newest topic source
is 04:46:12. All 30 ledger hashes match, and every file in `public/learn-code/ebm/` is listed.

**Blocking items, all closed**

1. **Gap disclosure.** Section 7 says the crescents were placed this far apart on purpose. `narrow_gap.py` was rerun in full and matches its
   shown output exactly. The sentences follow from it: means 0.81 and 0.82 at lift 0, 0.72 for both at lift −0.25, single runs 0.70 to 0.75
   and 0.65 to 0.78, on both sides of 0.71. The recap is supported.
2. **Practice 3(d).** The energies are now free and the data are stated. `far_start.py` was rerun and matches. A separate calculation over 5,000
   updates keeps the chains at 000 between 0.236 and 0.267 from update 5 on, while its energy keeps falling, so "about a quarter" and
   "without end" hold. The program and its numbers appear only inside the solution.
3. **ComposeLab.** All five options at 13 slider values: every sentence fits. Ring stays at log Z 1.48.

**Minors, all closed.** NoiseLab over all 308 states: 11 give "more than 0.5" with the reason, and the largest printed figure is 0.487. The section 6
and 9 sentences agree with the outputs. Practice 7(d) is a sound new task; section 8 teaches its reason but does not give the answer.

**`LIFT`.** `train_plane.py` is unchanged. The old and new `ebm_common.py` give bit-identical training points and densities on the
200 × 200 grid, and the network, sampler and scoring code did not change, so the published results cannot change.

**Regressions.** None found at 1280/16, 390/32, 768/32 and 1280/32 in the three changed labs: no label defect, page overflow, console or KaTeX error.
NoiseLab was viewed at 1280/16 in its opening state and at centre 5, width 0.3; both are clean. Practices 3 and 7 were viewed at 1280/16.

**Minor, does not block.** The README names only two long programs, but `narrow_gap.py` also takes several minutes.

**Correction to round 1.** At 1280/16 the labs were viewed by eye in opening states only, not in changed states.

**Not covered.** The unchanged labs were not swept again, and lesson links were not reopened. Evidence: scratchpad `closure/ebm-r1/r2*`.

## Corrections after round 2 (coordinator)

- README: `narrow_gap.py` is named as taking several minutes.
