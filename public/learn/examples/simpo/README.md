# Run the SimPO programs

Extract the complete archive into an empty directory. Use Python 3.12 and the
exact dependency versions in requirements.txt. A CPU is enough for these small
mechanism studies. The HH comparison records keep their MIT license and the
exact text of the released dataset; you do not need to download any data or
pretrained model.

```sh
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
python -B simpo_algebra.py --output algebra-results.json
python -B response_scores.py --output response-scores-results.json
python -B objective_geometry.py --output objective-geometry-results.json
python -B pair_records.py
```

simpo_algebra.py builds the score and margin arithmetic, the complete finite
probability tree, the shared-parameter drift example and the conflicting-label
example, with no fitting. response_scores.py computes causal target sums and
counts and checks masks, padding, row order and mean-score gradients.
causal_backbone.py is the causal Transformer used by scratch_simpo.py; its three
model classes are the same as in the Causal Language Modeling lesson.
pair_records.py checks the HH comparisons and their prompt-family split.

objective_geometry.py computes a two-coordinate gradient plane without fitting
and checks the token-mean denominator of the auxiliary loss on responses of
different lengths. It does not change any of the study results. The download
contains eight programs in total.

To repeat the native data preparation in a file of your own, then check the
native collator, the loss and every parameter gradient without any optimizer
step:

```sh
python -B trl_simpo.py --prepare-only --selection my-selection.json
python -B trl_simpo.py --preflight-only --selection my-selection.json --workdir my-preflight --output my-preflight.json
```

The prepared rows include the BOS and EOS tokens that the trainer adds, keep the
prompt as context and supervise only response tokens. A pair that is too long is
dropped as a whole before the trainer could truncate it. Plain SimPO uses the
experimental CPOTrainer in TRL 1.14.2 with cpo_alpha=0, alpha=0 and
label_smoothing=0. simpo_gamma is the absolute margin, not the paper's
gamma/beta ratio. No custom trainer class is needed.

Before running the study yourself, read study-protocol.md. Keep the results files
in this download as they are and write your runs to empty directories. With the
programs and data unchanged, this command runs each stage of the study once and
saves both successful outputs and logs of failed runs:

```sh
python -B simpo_study.py --output-dir my-simpo-observations
```

To change the study design, edit the protocol and the programs it names, prepare
your selection in a separate copy of this directory, and write a protocol file
under a different name before any fitting (the --freeze option writes it):

```sh
python -B simpo_study.py --freeze --freeze-file my-study-protocol.json
python -B simpo_study.py --freeze-file my-study-protocol.json --output-dir my-changed-observations
```

Before reusing an existing successful result, the runner checks the hash of every
program, data file and protocol it depends on, and every package version. It
refuses changed or unmatched results and does not overwrite failed stages. The
native model weights and the initial and final scratch weights are saved in the
result directory you choose, for further checks without fitting. The download
itself does not include model weight files; the results files identify the
saved weights by hash.

The four scratch continuations start from the same seed-47 SFT model and differ
only in their stated objective change. Their exact-format and capital criterion
uses training prompts. The separate seed-53 native run uses released comparisons
and a randomly initialized tiny GPT2. Neither is a benchmark of a pretrained
assistant or a claim that one preference method always outperforms another.
