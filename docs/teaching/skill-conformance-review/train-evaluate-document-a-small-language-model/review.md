# Train, Evaluate & Document a Small Language Model — review record

## Author record

Revision 1, first written and implemented 17 December 2026 (full mode, new lesson from the
planned blueprint in `src/learn/data/curriculum/cross-domain-expansion.js`). Research record,
claim ledger and coverage map: [research.md](research.md). Author self-review only;
independent review pending.

### Scope

A complete CPU-sized experiment on 288 public-domain paragraphs from three Gutenberg novels
(file already on this machine, shared with the Curriculum Learning & Data Mixing lesson):
frozen splits with a hashed manifest and overlap checks; a byte tokenizer with EOS and stated
conventions in the Language-Model Batches format; a shape / untrained-loss / one-batch check;
add-k count baselines of order 1–5 tuned on the tune split; a 445,056-parameter decoder
trained for 1,500 updates on one thread (288 s here) with warm-up + cosine and an explicit
6ND budget; checkpoint anatomy (weights, AdamW moments, step, two random states); exact
fresh-process resume and an eight-way omission study; strided test scoring once in bits per
byte against the 4-gram (2.4713 vs 2.8571); per-character surprisal; the per-token
perplexity trap with local pretrained GPT-2 (54.47 per token vs 1.397 bpb); nine verbatim
samples with a training-text copy check; a generated experiment report and `--verify`; the
Hugging Face route (`GPT2LMHeadModel` from config, `save_pretrained` + training state, exact
resume; `Trainer` checkpoint contents read in the installed source, not run because
`accelerate` is absent); a diagnosis table; six practices.

Linked rather than repeated: Language-Model Batches (sections 1, 3, 7), Causal Language
Modeling (sections 7, 8, 10), Transformer Block Architecture (section 5), Neural Training
Diagnostics (sections 3, 8, 9), Pretraining Corpus Provenance (in closure review),
Curriculum Learning & Data Mixing, Scaling Laws, Decoding Strategies; next lesson RAG Corpus
Ingestion, Citation Lineage & Freshness.

### Files

- Topic entry `src/learn/data/topics/small-lm.jsx`; manifest entry added after
  `pretraining-corpus-provenance-rights-dataset-governance` in `src/learn/data/lesson-manifest.json`.
- Drawings `src/learn/components/lesson-labs/SmallLmDrawings.jsx` (experiment flow, byte
  chips, stream/windows, tensor shapes, count-model orders, learning curves + learning rate,
  checkpoint anatomy to scale, test scores, perplexity-vs-bpb unit trap).
- Labs `src/learn/components/lesson-labs/SmallLmLabs.jsx`: resume lab (3 restore toggles,
  8 states, real traces), surprisal lab (3 shadings × 200 selectable characters of a test
  paragraph), artifact lab (8 lost artifacts → 6 report claims). Styles `small-lm.css`.
- Data module `src/learn/data/small-lm-model.js`, generated from the shipped result files by
  [make_data.py](make_data.py) (no hand-copied numbers).
- Programmes `public/learn-code/small-lm/`: `lm_common.py`, `freeze_corpus.py`,
  `shapes_check.py`, `baselines.py`, `train.py`, `resume_check.py`, `evaluate.py`,
  `hf_bridge.py`, README, data-provenance, `source/`, `corpus/`, `results/` and verbatim
  `*.stdout.txt`. Checkpoints are not shipped (about 110 MB); learners create them.

### Checks run by the author

- Every programme run locally (Python 3.12.8, PyTorch 2.6.0+cu124, Transformers 5.5.4, one
  thread, offline flags set). The runs used a scratch copy of the folder; the programme and
  corpus files were byte-compared with the shipped ones (all identical) and the stdout files
  are the unedited output. `evaluate.py` was rerun once after a wording change in the report
  template; its stdout was byte-identical to the first run.
- Determinism: separate processes printed identical update-100 numbers; the full-restore
  resume is bit-identical (max weight difference 0); `--verify` difference 0.
- Every number in prose, captions, labels and readouts traced to a programme output or a
  scratch probe listed in the claim ledger; three prose claims were corrected after probing
  (order-5 sparsity, in-word letter cost, which letters the 4-gram wins).
- Own production build `dist-new-smalllm` on port 7247, Edge persistent profiles with a real
  16 px and 32 px default font, at 390, 768 and 1280 px
  ([evidence/lab-sweep.json](evidence/lab-sweep.json), [evidence/textcheck.json](evidence/textcheck.json)):
  - page overflow 0 at every layout; no console errors; all 17 code blocks loaded and checked;
  - no display maths scrolls (two equations were split onto two lines after a first failure);
  - smallest SVG label 12.15 px at 390 (both fonts), 24 px at 768/32, 16.67 px at 1280/16;
  - label/stroke/fill/edge scan (closure `cross.cjs`) on every figure: 0 findings at 390/32,
    768/32, 1280/16, after fixing six found on earlier builds;
  - all lab states swept (8 + 3 + 8) at four layouts: 0 crossings, 0 overlaps, 0 labels outside,
    no `undefined/null/NaN/Infinity`, no mid-word splits in readouts or controls;
  - control-to-drawing/readout gaps: largest 729 px at 390/32 (artifact lab, under 844);
  - rendered prose: no raw TeX, no bare `monospace`, no mid-word line breaks in inline code,
    captions, readouts, table cells or buttons; non-breaking hyphens in UTF‑8, GPT‑2, 4‑gram,
    add‑k. The only text-clip hit is the visually hidden stacked-table header "Check"
    (clip-path inset 50%), a false positive.
- Screenshots of every figure and lab state looked at (390/32, 768/32, 1280/16); fixes made
  after looking: window box crossing paragraph labels, last scoring window outside the
  drawing, slab diagonals, checkpoint size text touching its reader label, axis-end labels,
  4-gram line label on a gridline, learning-rate labels on the curve.
- Leak check: every practice's answers and setup phrases searched in the body before the
  practice section, labs, data module and every programme/output/result file: no hits beyond
  incidental digit substrings in arrays. The labs reach only this experiment's data; the
  practices use other models, sizes, schedules, streams and corpora.
- Process-word scan of rendered text and bundle files: only "original works" (the books) remains.
- `npm run check:content` passed; `node scripts/find-jsx-comma-text.mjs` on the three JSX files:
  no findings.

### Known limits and open items

- Independent review not yet done.
- Losses and timings will differ on other CPUs or PyTorch versions (stated in README and in
  section 7); only the pattern is claimed to transfer.
- Hugging Face `Trainer` resume is described from the installed source, not run.
- One seed only (stated in the report's limitations).
- No blueprint file under `curriculum/blueprints/` (needs the shared `index.js`).
- `lm-batches-masks.jsx` already links to this lesson as the next one; no other lesson was edited.

## Closure (round 1, 17 December 2026)

Independent closure reviewer, round 1, full check. Server http://localhost:4795 serving `dist-review269`,
build started 08:49:45. Every topic source (topic, drawings, labs, CSS, data module, manifest, all
programme, corpus, result and stdout files) has an mtime of 08:37:22 or earlier, so all are older than
the build. All 33 raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed: all match.

**Verdict: not accepted. Two material items, seven minors.**

### Material

1. **The copy check counts the prompt as copied text (section 10, the samples list, `evaluate.py`
   `longest_copied`).** The check searches the whole sample, prompt included, and every prompt occurs in the
   training text. In 4 of the 9 samples the highlighted "longest stretch also in the training text" is
   the prompt itself or the prompt plus one generated space: `Alice was ` (10 B), `The Time Traveller `
   (19 B, twice), `My sister` (9 B, not generated at all). The prose then concludes "The longest copied
   stretches are 9 to 24 bytes, common phrases such as The Time Traveller", which is the prompt. A learner
   is taught a memorisation check whose lower bound is just the prompt length.
   Required fix: measure only the generated continuation. For example, give `longest_copied` the
   continuation bytes, or the longest training-text run that includes at least one generated byte. Then
   rerun `evaluate.py` (deterministic: my rerun reproduced `evaluation.json` byte for byte) and
   regenerate `small-lm-model.js` with `make_data.py`. Update the section 10 range and example, and
   the sample labels. The scores do not change.
2. **Practice 4 gives the wrong smallest context.** With context 200 and stride 50, `target_nll` sets
   `first_new = 150`. The first newly scored target in each later window is predicted from inputs at
   window positions 0–150, so it sees **151** IDs, not 150. The solution's own stride-200 answer ("sees
   only one earlier ID", from `first_new = 0`) uses the +1 convention. Its stride-50 answer does not, so
   the two answers contradict each other. Required fix: answer 151, or reword the question to ask for a
   lower bound and say "at least 150". Optional: section 8 and the stream caption say "at least 64
   earlier IDs". That is true, but the minimum is 65.

### Minor

1. Section 8 says "The largest gains are the em dashes". Only two of the paragraph's three em dashes are
   large gains (positions 127 and 136). The one at position 102 ("way—never") is not. Say "two of the em
   dashes".
2. Section 7 says resetting the optimizer "leaves weights that differ by up to 0.05". The measured value
   is 0.0523. Say "about 0.05".
3. Section 6 says the grey training loss is "in nats per target". The Curves caption says it is plotted
   "converted to bits per target". Make them agree, and give the real reasons it is not comparable with
   the tune dots: per target rather than per byte, dropout, and random batches.
4. Section 12 says GPT-2 has more parameters "because GPT-2's layers carry biases". Our model also has
   biases (MLP, LayerNorm). The extra 1,024 come from the attention qkv and output biases. Say "its
   attention projections carry biases".
5. The last line of `evaluate.py.stdout.txt` is `wrote results\eval\...`, but the command the lesson shows
   uses `--out my-results/eval`. Every other byte matches my rerun with the documented command. Rerun with
   the documented command, or show the command that was actually used.
6. Section 9 does not mention a difference in scoring conditions. GPT-2 scores each paragraph alone, with
   only EOS before it. Our model's strided stream scoring reads across paragraph boundaries. This slightly
   disadvantages GPT-2 and does not change the conclusion. One clause would make the comparison exact
   about its conditions. The contamination caveat is already present.
7. At 390/32, in the ExperimentFlowFigure, the artifact box text
   "weights, optimizer, step, RNG" has 1.9 px clearance from its box border. It does not cross, but it is
   tight. Consider a slightly wider box or shorter text.

The blueprint's lab, "trace a sentence through tokens, loss, checkpoint and decoded output", is covered
by the byte chips, shape figure, surprisal lab and samples together rather than by one lab. That is an
acceptable departure, but research.md should list it among the departures.

### Verified correct

- **Programmes reran offline** with `HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 HF_DATASETS_OFFLINE=1`. The
  GPT-2 weights came from the local cache, and nothing was installed. Every programme ran from a scratch
  copy, in the README order. I reran the resume experiment in full, not only checked it from code.
  - `freeze_corpus.py`, `shapes_check.py` and `baselines.py`: stdout byte-identical. The corpus files,
    manifest and `baselines.json` are also identical.
  - `train.py`: all 15 update lines identical. Only the wall time differs, 370.1 s against 288.4 s, because
    a browser was running at the same time. `summary.json` is identical apart from `wall_seconds`.
  - `evaluate.py`: `evaluation.json` is byte-identical, so the samples and surprisal arrays are verbatim.
    The stdout is identical apart from the path on its last line (minor 5). The report differs only in the
    wall time.
  - `--verify`: byte-identical, with difference 0.
  - `resume_check.py`: stdout and `resume-results.json` byte-identical, in 4 min 13 s (the README says
    about 4).
  - `hf_bridge.py`: stdout identical. The only extra lines are library warnings and progress bars on
    stderr.
- **Resume claims.** Read in the code and confirmed by the rerun.
  - Leaving out the RNG state makes the losses differ from update 1001, because the reseeded `data_rng`
    replays the batches from the start of training.
  - Leaving out the step or the optimizer keeps update 1001 equal and makes 1002 differ, because the loss
    is computed before the update.
  - The costs match the shown output: about 0.1 bpb for leaving out the step, 0.0134 for the RNG state,
    and 0.0015 for the optimizer.
  - The checkpoint holds weights 1,780,224 B, two AdamW moments of 1,780,224 B each and two RNG states of
    5,056 B each. The file is 5,398,460 B.
- **Units.**
  - Our model costs 1.709 nats per target, a per-byte perplexity of 5.52. GPT-2: 3.9977 × 3712 / (15325 ln 2)
    = 1.397 bpb. 54.47 / 5.52 ≈ 9.9.
  - bpb counts EOS targets in the numerator and only text bytes in the denominator, for every model alike.
    GPT-2 scoring uses EOS on both sides of each paragraph. The test paragraphs are at most 1,146 bytes,
    well within GPT-2's context.
- **Baseline protocol.** The order and k are chosen on tune only, and test is scored once
  (`baselines.py`). The add-k formula in the lesson matches the code.
- **Splits.** I recomputed the overlaps. Tune alice-080 shares 47 B ("…such a capital one for catching
  mice") and test alice-087 shares 33 B ("…“DRINK ME,”…") with the training text. There are no exact
  duplicates. The text bytes, targets and stream lengths match.
- **Sparsity and surprisal.** Order-5 sparsity is 29.5% and 15.8%. Order 4 is 8.3% and 3.7%. Surprisal on
  alice-092: 2.274 against 2.918 bpb, 121 of 200 cells, in-word median 1.536 bits. Em dashes 33.87 and
  25.51 bits and the closing quote 24.85 bits, all under the 4-gram. The 4-gram wins on "o" in "lessons"
  and "a" in "woman".
- **Remaining numbers.** 6ND ≈ 8.203 × 10¹², and 36.9 passes over the data. The learning rate at 1400 is
  a ninth of the peak. The first 50 updates average 5.93 bits.
- **Practices.** Answers recomputed. Practice 1: 1.2558 bpb and 2^2.1 = 4.287. Practice 2: 360, 240 and
  120 MB. Practice 3: the rate at epoch 35 is 0.01. Practice 4: 17 windows, scoring 200 + 15 × 50 + 49 =
  999 targets (smallest context: material 2). Practice 5 and practice 6 are sound.
- **Leak check.** Every practice's numbers and setup phrases checked: 1.256, 120, 11,000, 30 million,
  360/240 MB, momentum, epoch, stride 50, 1,000 IDs, 17 windows, short stories, 18.0, 3.1, single book and
  shuffle. Searched against the body before practice, the drawings, the labs, the programmes, the stdout
  files, the report and the README. No hits, except SVG viewBox coordinates. The labs reach only this
  experiment's data.
- **Trainer claim.** Source only, and accurate. In transformers 5.5.4 `trainer.py`, `OPTIMIZER_NAME`,
  `SCHEDULER_NAME` and `TRAINER_STATE_NAME` are at lines 240–245, and `_save_rng_state` (python, numpy,
  cpu → `rng_state.pth`) is at 3139–3186. `_save_checkpoint` writes them. `training_args.py:1766` requires
  `accelerate`, and `accelerate` is not installed. No output is claimed for Trainer.
- **Provenance.** `source/literary-domains.json` is byte-identical to the curriculum-data-mixing copy and
  has a licence field, the Gutenberg policy URL, per-book eBook hashes and the selection rule. The eBook
  hashes could not be re-derived offline, because nothing may be downloaded. data-provenance.md states
  the GPT-2 contamination caveat.
- **Reading flow and continuity.**
  - Each figure precedes its walkthrough, every link anchor exists in its target lesson, and the
    Causal-LM section 8 claim (2.520948 against bigram 2.497319) is accurate.
  - The lesson states the batches lesson's conventions in that lesson's format and links them rather than
    re-teaching them.
  - Manifest entry, lesson-imports, and navigation order: Batches → Provenance → this lesson → RAG
    ingestion, with the blueprint prerequisites.
- **Process words and other scans.** Process words: only subject meanings ("freeze the corpus", "original
  works", "new process"). `find-jsx-comma-text.mjs`: no findings. CSS braces balanced (28/28).
- **Item 16, run from a scratch copy of `item16-rendering/tools`.** Edge persistent profiles, with root
  font measured at 32 px and 16 px.
  - `cross.cjs` at 390/32, 768/32 and 1280/16: 0 scrollers and 0 crossings.
  - `labcross-real.cjs` at 390/32, 768/32, 1280/32 and 1280/16: 87 states each, 0 issues.
  - Own full sweep (`sweep.cjs`) of all states at the same four layouts: 8 resume states, 8 artifact
    states, 3 shading modes, and every one of the 200 surprisal cells clicked. No line, marker or fill
    crosses a label, and no label overlaps or falls outside its drawing. No undefined/null/NaN/Infinity,
    and no button overflows or splits mid-word.
  - Largest control gap: 729 px (artifact lab, 390/32, under 844). Page overflow 0, and 0 console errors.
  - Smallest SVG label: 12.2 px at 390/32, 24 at 768/32, 16.7 at 1280/16.
  - No raw TeX in the body or the opened solutions.
  - All 17 remote code blocks load. Code `pre` blocks scroll inside themselves, a known shared follow-up.
    The table is styled at 1280/16.
- **Looked at** every drawing at 390/32, 768/32, 1280/32 and 1280/16, every resume and artifact state,
  the surprisal strip in all modes, the byte chips, the samples list and the table.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/smalllm/`
(`out-*.txt` reruns, `run/` scratch programme copy, `cross.txt`, `labcross.txt`, `sweep/sweep.txt` and
state screenshots, `figs/` drawing screenshots, `tools/`).

## Corrections

Closure round 1, 17 December 2026.

### Material

1. **Copy check counted the prompt.** `evaluate.py` `longest_copied(sample, prompt, train_text)` now
   searches only the generated bytes (the prompt is sliced off before the search). A first attempt that
   required at least one generated byte still let "prompt + generated space" win, so it was replaced by
   continuation-only. `evaluate.py` was rerun with the documented command
   (`--baselines my-results/baselines.json --out my-results/eval`) and `--verify`. Scores, surprisal
   arrays and samples are unchanged; only the `longest_copied` values and their labels differ (now 8–24
   bytes: " was a little ", " the Time Traveller was ", " first, and the", …). `results/eval/*`,
   both stdout files and `small-lm-model.js` (via `make_data.py`) were regenerated. Section 10 now says
   the prompt is excluded, gives the range 8 to 24 bytes and the examples "was a little" and "the Time
   Traveller was"; sample labels read "longest generated stretch", and the highlight is searched after
   the prompt.
2. **Practice 4.** The question now asks how many earlier IDs the first newly scored target of each later
   window sees, and the solution answers 151 (window positions 0–150), consistent with the stride-200
   answer. Section 8 and the stream caption say "at least 65" (positions 0–64).

### Minor

1. Section 8: "two of the three em dashes and the closing quotation mark … over 24 bits for each of them".
2. Section 7: "about 0.05".
3. Section 6: the training loss is "plotted in bits per target", matching the caption, and the reasons it
   is not comparable with the tune dots are given: per target rather than per byte, dropout active, random
   batches.
4. Section 12: the extra parameters come from the attention projections' biases, 2 × (384 + 128) = 1,024.
5. `evaluate.py.stdout.txt` now comes from the documented command (last line `wrote my-results\eval\…`).
6. Section 9: one sentence on scoring conditions (GPT-2 per paragraph with only EOS context; ours reads
   across boundaries; small disadvantage to GPT-2, conclusion unchanged).
7. Flow figure: the checkpoint detail is now "weights + training state" (17 px clearance at 390/32;
   smallest clearance in the figure is now "experiment-report.md" at 5.9 px).
8. research.md lists the "trace a sentence" lab departure and the corrected ledger rows.

### Rechecks

Leak check rerun (no hits beyond digit substrings in arrays). New build `dist-new-smalllm` on port 7247:
`cross.cjs` 0 findings at 390/32, 768/32, 1280/16; all 19 lab states at four layouts clean (min label
12.15 px, largest gap 729 px at 390/32); text check with all 17 code blocks loaded: no overflow, no raw
TeX, no bad words, no mid-word splits, no bare monospace, no scrolling maths (the only clip hit is the
visually hidden stacked-table header). `find-jsx-comma-text.mjs` clean; `npm run check:content` passed.
Ledger-row hashes and completedAt regenerated.

## Closure recheck (round 2, 17 December 2026)

Recheck scope only: the listed items plus any regressions from the changes. Server http://localhost:4795,
`dist-review271`, build started 09:20:19. Every changed source is from 09:17:11 or earlier. The bundle
`small-lm-BAlS0nPP.js` contains the new flow-figure text "weights + training state". All 33 ledger-row
hashes recompute correctly. No file is newer than the build.

**Verdict: ACCEPT.**

- **Material 1 (copy check): closed.**
  - `longest_copied(sample, prompt, train_text)` slices the prompt's UTF-8 bytes off before searching.
  - A brute-force search over every substring of the generated bytes gives the same longest run for all
    9 samples: 14, 12, 10, 24, 15, 8, 14, 16 and 9 bytes.
  - Offline rerun with the documented command, from the scratch copy of the round-1 checkpoint
    (training there reproduced bit for bit). `evaluate.py` stdout, `--verify` stdout and `evaluation.json`
    are byte-identical to the shipped files. The report differs only in wall time.
  - `make_data.py`, redirected to a scratch output, regenerates `small-lm-model.js` byte for byte.
  - Section 10 now says "8 to 24 bytes" and gives "was a little" and "the Time Traveller was". The sample
    labels say "longest generated stretch".
  - Looked at the samples at 390/32: every highlight is in generated text.
- **Material 2 (practice 4): closed.** The question now asks how many earlier IDs the first newly scored
  target sees, and the answer is 151 (positions 0–150), consistent with the stride-200 answer of 1.
  Section 8 and the stream caption say "at least 65".
  - P4 leak check: "151", "0–150", "stride 50", "every 50", "1,000 IDs", "17 windows" and "999" do not
    appear in the body, drawings, labs, data module, programmes, outputs or report.
- **Minors 1–7: all closed.**
  1. Section 8 says "two of the three em dashes".
  2. Section 7 says "about 0.05".
  3. Section 6 now says the training loss is in bits per target, matching the caption, and gives the
     reasons it is not comparable with the tune dots.
  4. Section 12 attributes the extra parameters to the attention projections' biases, 1,024.
  5. The stdout's last line is now `wrote my-results\eval\…`.
  6. Section 9 has the sentence on scoring conditions.
  7. The flow figure reads "weights + training state". Looked at it at 390/32: clear inside its box.
     The box-margin scan shows no in-box text under 3 px. Its only hits are the two free-standing plot
     labels, which have no box.
- **Regressions: none.**
  - `cross.cjs`: 0 findings at 390/32, 768/32 and 1280/16.
  - `labcross-real.cjs`: 87 states at each of 390/32, 768/32, 1280/32 and 1280/16, 0 issues.
  - Page overflow 0, and no console errors.
  - Smallest label: 12.2 px at 390/32.
  - No raw TeX or undefined/NaN.
  - `find-jsx-comma-text.mjs`: no findings.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/smalllm/`
(`r2-eval.txt`, `r2-verify.txt`, `r2-model.js`, `r2-cross.txt`, `r2-labcross.txt`, `figs-r2/`).
