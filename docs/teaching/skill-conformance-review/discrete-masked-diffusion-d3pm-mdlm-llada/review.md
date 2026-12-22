# Discrete & Masked Diffusion (D3PM, MDLM, LLaDA): review record

## Author record

New lesson, revision 1, full mode, written 22 December 2026 under the lesson-authoring skill. This
is the author's own record; it is not an independent review.

**Scope.** The catalogue blueprint in `generative-graph-expansion.js` is the minimum scope; scope,
departures, notation and claim ledger are in [research.md](research.md). Taught here: corruption by
replacing words (§1); transition matrices and their product (§2); one exact posterior by hand (§3);
the bound, and its reduction to a weighted masked cross-entropy under absorbing corruption (§4);
ancestral, fixed-count and confident unmasking (§5); a trained denoiser (§6); exact likelihood
against bound (§7); text (§8); LLaDA, prompting and network calls (§9); a library bridge (§10);
uniform corruption trained, and the papers' numbers (§11). Linked, not repeated: DDPM, causal and
masked language modeling, the graph lesson's §4 molecule matrix, KV cache, speculative decoding, CFG.

**Route.** Eleven numbered sections, practice (§12, eight tasks, six core and two deeper), shared
ending. Figures: matrices (§2), posterior paths (§3), steps (§5), likelihoods (§7), calls (§9).
Labs: CorruptLab (§1), BoundLab (§4), UnmaskLab (§5, exact denoiser computed in the page),
TextLab (§8, saved samples).

**Programmes.** `public/learn-code/discrete-diffusion/`, see its README and data-provenance.md.
Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 on the CPU, transformers 5.5.4; nothing installed or
downloaded. All page output is the stdout of runs here. `transition_matrices.py`, `exact_bounds.py`,
`samplers.py` and `library_bridge.py` were run a second time and printed the same.
The five text networks were trained in separate processes by a helper that calls the same `train`
code; the shipped `text_models.py` then loaded them from `runs/` and printed the table. So the
training part of that programme has not been run end to end in one process.

**Decisions made from results.** The first text models had no per-distance attention score and the
masked one stayed at 3.22 bits; both kinds then got the score. The 18,000-step masked run was added
after seeing that the 6,000-step tuning score was still falling. It has one seed and three times the
training, and the page says both.

### Checks run

Own build `dist-new-discrete`, port 7255, Edge with persistent profiles whose default font is 32 or
16 px. Scripts: session scratch `discrete/chk/`.

- `verify-models.mjs`: browser models, quoted numbers and page outputs against the programmes: pass.
- `page.cjs` at 390/32, 768/32, 1280/16 and 1280/32: overflow 0, no
  scrolling equation, no mid-word break, no undefined/NaN/null/Infinity, no page error.
- `grid.cjs` at 390/32, 390/16, 768/32, 1280/16 and 1280/32: CorruptLab 20 states, BoundLab 24,
  UnmaskLab 46, TextLab 432. The only reports are labels lying on filled cells or boxes, which is the
  design. Largest control-to-target gap 612 px at 390/32 in a 900 px viewport.
- KaTeX scan (175 formulas) and the ten cross-lesson links with their anchors: pass.
- `leak-check.py`: two coincidental number matches (0.182, a sampler value; 0.38, a saved share).
- `find-jsx-comma-text.mjs` on the JSX files and `npm run check:content`: pass.
- After the full sweep, two sentences of §8 and one clause were reworded; the page was rebuilt and
  `page.cjs` run again at 390/32, 1280/16 and 1280/32, and `labelcheck.cjs` at 390 (18 drawings and the
  lab states it steps through, no issue). The 768/32 page check and the lab sweeps are from the build
  before that rewording; no lab, figure or programme changed after it.

Looked at: every figure and lab in its opening state at 390/32 and 1280/32, most of them at 768/32
and 1280/16. Other lab states were checked by script, not by eye.

**Open.** No independent review of design or lesson; no learner walkthrough. LLaDA itself was not run;
its numbers are the paper's and labelled so. On 78,000 characters the next-token model does not beat
a four-character counting table, which the page states.

## Closure

Independent reviewer, round 1, 22 December 2026. **Verdict: not accepted; five blocking defects, all
small.** First complete review, on http://localhost:4795 (build started 22:58:41; every topic source is
older). All 32 hashes in `ledger-row-proposal.json` match the raw bytes.

### Blocking

1. **§1, CorruptLab (`DdLabs.jsx`, `corrupt(START, kind, 5)`).** The text after the lab says that under
   uniform corruption at step 3 a denoiser "has to work out which of them are wrong". In the lab, the
   uniform rows for steps 0 to 4 are identical to the original sentence, and at step 3 the readout says
   "0 of the 7 words differ". The one word that was hit drew itself. The masked row at step 3 has one
   mask, where 2.6 are expected. The lesson's first comparison therefore shows nothing. Fix: choose
   another seed with visible damage in both chains at step 3 (seeds 8, 14, 17 and 22 give three
   changed words in each), then recheck the labels and the sentences about the lab.
2. **§8, after the table.** "With equal training steps the next-token model is far ahead: 2.39 bits …
   exactly, against bounds of 2.75 and 2.76" ranks an exact value against upper bounds. §7 says that in
   this case "nothing is decided until the bound is tightened", and practice 5 asks the learner to
   reject the same inference. Fix: say what the numbers give (for example, the guarantee of the masked
   model is 0.36 to 0.37 bits higher) and drop "far ahead".
3. **§11, "The papers' numbers agree on real text".** (a) MDLM's 27.04 is set against 76.90 for D3PM
   with no comment. The same paper (§5.3 and Table 8) says the belief that D3PM has mediocre
   likelihoods is incorrect: its own re-implementation, mathematically equivalent to D3PM, reaches
   28.51. Fix: add that number, or drop 76.90. (b) "agree" ranks absorbing above uniform from two
   upper bounds, which §7 forbids. Fix: say that the reported bounds come in the same order.
4. **§9, quality paragraph.** "These are results from February 2025" is wrong. 70.3 against 48.7 on
   GSM8K and 49.7 against 62.1 on BBH are in version 3 of the paper (18 October 2025), which
   re-evaluated both models. Version 1 (February 2025) has 70.7 against 53.1 and 49.8 against 57.6.
   Fix: date them to the October 2025 version.
5. **`README.md` (and the `text_models.py` docstring if wanted).** They say the networks *can* be
   trained side by side and reused, not that the printed run did this. The README then says every
   programme "prints the same output", which was never tested for the training part. Fix: state that
   the five text networks were trained in separate processes, that `text_models.py` then loaded them
   and printed the table, and limit the reproducibility sentence to what was repeated. `samplers.py`
   and `library_bridge.py` set two threads, so "one thread" is also wrong for them. Rehash.

### Minor

- §4: "BERT hides about 15% of the tokens and nothing else" can be read as saying that all 15% become
  MASK. D3PM §4 describes 10% masked and 5% replaced at random. Say "scores about 15% of the tokens".
- §8: "Where three seeds were run" should say sampling seeds; each model there is one trained network.
- §8: the gap result and the sample table use the masked network with three times the training. The
  lab sentence says so; the gap paragraph should repeat it.
- §8: the share of distinct words depends on the amount of text. Held-out text has 225 windows, the
  samples 400. The contrast of 4% with 34% is too large to come from this, but say it.
- UnmaskLab with 1 call: "Look before call" still has two positions and does nothing. TextLab with 1
  call: the slider changes nothing until its middle.
- §6: "So the weight is not what makes a good network" rests on this toy language; add "here".

### The author's disclosed points

- Exact against bound: labelled in the table, output and captions; the only sentence that breaks the
  rule for the text models is defect 2. In the gap result the lesson states that the next-token model
  uses only the text on the left, and the conclusion (a bound below an exact value) is valid.
- 18,000-step run: one seed and three times the steps are stated on the page. That it was added after
  seeing results is only in the records; acceptable.
- Counting table and poor samples: both stated plainly.
- LLaDA not run: stated. Its figures match version 3 of the paper apart from the date in defect 4.
- Novels: titles, authors, Gutenberg numbers, public-domain status (United States), processing and
  split are in `data-provenance.md`; the page links the editions.

### Checked

- Papers read as text: LLaDA v3 (tables 1, 4, 9; tokens; EOS padding) and v1 (table 1), MDLM v2 (LM1B
  table, §5.3), D3PM v3 (table 1, §4). LLaDA `generate.py` and README. Abstracts only: LLaDA 2.0
  and 2.1, Block Diffusion, Fast-dLLM, Ou, Zheng. The 32-bit claim was confirmed at abstract level, not
  for Gumbel noise in particular.
- Programmes rerun with output identical to the page: `transition_matrices`, `exact_bounds`,
  `library_bridge`, and the solution of practice 8. Rerun from the author's saved networks, identical:
  `train_toy`, `samplers`, `text_models`, `text_samples`.
- Every practice answer recomputed; no leak found in the body, labels, output or lab states.
- `verify-models.mjs`, `leak-check.py` and `find-jsx-comma-text.mjs` pass; CSS braces balance; the ten
  links to lessons and their anchors resolve. No wording assumes a position in a module.
- Page at 390, 768 and 1280 with a 32 px default font and at 1280 with 16 px: no overflow, no
  mid-word break, no error. Every drawing looked at in its opening state at 390/32, 768/32, 1280/16 and 1280/32.
- Lab sweeps at 390/32, 768/32 and 1280/16, 522 states each: only the intended labels on filled cells.
  Fifteen states, most of them changed ones, looked at by eye at 390/32 and 1280/16. Largest control
  gap in the states measured: 612 px in a 900 px viewport.

### Not covered

No network was trained again: a trial of the first 1,000 steps did not finish on the loaded machine.
`uniform_or_mask.py` was read but not rerun. 1280/32 had no lab sweep.
Evidence: session scratch `closure/dd314/`.

## Corrections

Author, 23 December 2026, after closure round 1. All five blocking findings are right and are fixed;
so are all six minors. No heading changed.

1. **§1, CorruptLab.** Seed 22: three of the seven words are changed at step 3 in both chains, at the
   same positions ("two small cats see red one dog" against three masks). The text now names two of the
   wrong words, and text and readout no longer suggest that the wrong words are unmarked in the
   drawing: the pink is for the reader, not for the network.
2. **§8.** "Far ahead" is gone. The text gives the exact 2.39, the "at most" 2.75 and 2.76, the
   difference between the guarantee and the exact value (0.36 to 0.37 bits), and says that this does not yet say which model is
   better. The sentences on the longer run speak of a distance between bound and exact value.
3. **§11.** The paragraph is now "What the papers report on real text". The reported D3PM bounds come in
   the same order as the lesson's, and two bounds do not prove the order of the likelihoods. 76.90 is
   named as quoted from other work, followed by the MDLM authors' own 28.51 (§5.3, Table 8) and their
   remark that training recipes contributed most (§6). Checked in the extracted text of version 2 in the
   closure evidence; my own fetch of the PDF returned no readable text.
4. **§9.** Dated to the paper's version of October 2025. arXiv's history lists version 3 on 18 October
   2025; the figures differ in version 1.
5. **README and docstring.** Both say that the five text networks were trained in separate processes and
   then loaded. The README adds what the finding did not name: the networks of `train_toy.py` were
   trained in one process per seed. Thread counts are given per programme, and the reproducibility
   sentence lists only what was repeated and says that no training was.

**Minors.** §4 and §6: BERT "scores" about 15% of the tokens. §6: "here" added. §8: sampling seeds and one
trained network per model; the gap paragraph names the longer-trained network; the numbers of samples
and windows are given, with the next-token rows (also 400 samples, 31 to 33%) as the reason why
the 4% is not an effect of length. UnmaskLab has no "Look before call" slider at one call. TextLab's
slider now moves in whole calls (in fours at 64), so every position changes the drawing.

**Checks.** `text_models.py` was run again after the docstring change, from the trained networks: output and
`text-results.json` identical. `verify-models.mjs`, `find-jsx-comma-text.mjs`, `npm run check:content`
pass. `leak-check.py` over all eight practices: the same two coincidental numbers. Rebuilt; page check at
390/32, 768/32, 1280/16 and 1280/32 and sweeps of all lab states (20, 24, 42 and 270) at the same four:
only labels on filled cells, no error; largest control gap 612 px at 390/32. The wording about the pink cells in
§1 and the CorruptLab readout came after those sweeps; the page was built again and the page check
repeated at 390/32 and 1280/16. Looked at by eye at 390/32: CorruptLab in both corruptions.

## Closure recheck (round 2)

Independent reviewer, 23 December 2026. **Verdict: ACCEPT.** Checked on http://localhost:4796 (build
started 01:10:09; no topic source is newer). Scope: the round 1 items and regressions. All 32 ledger
hashes match the raw bytes.

**Blocking items, all closed**

1. CorruptLab: seed 22 changes the same three positions in both chains at step 3 ("two small cats see
   red one dog"). The text's "red one" and "dog" match the row, as does its count of three. The steps
   of both chains were listed from the model, and the masks only accumulate. The text and the readout
   ("the words alone do not say which") agree with the pink marking.
2. §8: the exact value, the "at most" values and the difference between them are stated without a ranking.
3. §11: 28.51 is in Table 8 of the MDLM paper, whose §5.3 calls that row mathematically equivalent to
   D3PM; §6 names training recipes as the largest contribution; Table 1 takes its other figures from He
   et al. The order of the two D3PM bounds is no longer read as an order of likelihoods.
4. §9: dated to the version of October 2025, which is where the figures are.
5. README and docstring: separate training processes are stated for the text networks, and in the README
   for the toy networks; the author's run script confirms the toy runs and four of the text runs. The
   thread counts match the code. The reproducibility sentence claims only what was repeated.

**Minors, all closed.** UnmaskLab has no step slider at one call. TextLab's slider counts whole calls, in
fours at 64, and every position is reachable.

**Regressions: none found.** `verify-models.mjs` and `find-jsx-comma-text.mjs` pass; `leak-check.py` gives
the same two coincidental numbers. Of the public files only the README and the `text_models.py` docstring
changed. Page check at 390/32, 768/32 and 1280/16: no overflow, mid-word break or error. Lab sweeps at
390/32 and 1280/16 (20, 24, 42 and 270 states): only the intended labels on filled cells. Largest control
gap in the states measured: 612 px. Changed lab states looked at by eye at 390/32 and 1280/16.

**Not covered.** No lab sweep at 768/32 (memory stayed below 1.5 GB) or 1280/32; the author reports both,
from before the last wording change in CorruptLab. No programme was rerun this round and no network was
trained. Evidence: session scratch `closure/dd314/mine/r2/`.
