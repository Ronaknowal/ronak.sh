# RLAIF, IPO and ORPO study: data, procedure and outputs

This file describes the small study behind the saved observations: the data it
uses, what each program does, the settings it runs with, the files it writes and
what those files can and cannot show. Every setting below was fixed before any
model was fitted. It is a teaching experiment, not a replication of a published
result and not a search for good hyperparameters.

## Data

`records.json` holds complete selected rows of
[HuggingFaceH4/ultrafeedback_binarized](https://huggingface.co/datasets/HuggingFaceH4/ultrafeedback_binarized)
(MIT licence; attribution and licence text in `UltraFeedback-LICENSE.txt`). The
dataset card and processing script were read at revision
`3949bf5f8c17c394422ccfab0c31ea9c20bdeb85`. The rows came from the dataset's rows
API, and that response is not shown to be byte-identical to any one parquet
commit. `selection.json` lists the selection rule, every examined row and the
reason each excluded row was rejected.

Selection scans source rows in ascending index order: the first 300 training
rows and the first 200 test rows. A row is kept when its prompt has at most 64
tokens and each response has at most 128 tokens (a token is a match of
`\w+|[^\w\s]`), both responses are non-empty and different, the dataset's chosen
score is strictly higher than its rejected score, and the prompt does not occur
in another selected row. Selection stops at 24 training rows and 12 test rows. No
one judged response quality while selecting.

- Training row indices: 3, 24, 26, 30, 41, 56, 64, 85, 96, 115, 124, 133, 138,
  156, 178, 202, 208, 238, 251, 259, 266, 275, 277, 295.
- Test row indices: 29, 30, 31, 43, 67, 68, 106, 107, 114, 124, 126, 133.

Indices from the two source splits can coincide; prompts cannot. The programs
check the schema, prompt uniqueness and source hashes before training and stop
rather than replace a record that fails a check.

The dataset's scores are GPT-4 judgments made when the dataset was built. They
are AI labels, not human ground truth and not calibrated pairwise probabilities.
The programs use them unchanged.

The vocabulary contains the word and punctuation tokens of the training prompts
and both training responses, plus PAD, BOS, EOS, SEP and UNK. Test text maps
unseen tokens to UNK and counts them; the vocabulary never grows from test text.
Each sequence is BOS + prompt + SEP + response + EOS, at most 195 tokens, with a
context of 196. Nothing is truncated. Generated text is never decoded to judge
quality.

## Real-data training: `compare_training.py`

- Model: the TinyLM classes in `causal_backbone.py`, one block, width 24, two
  heads, context 196, no dropout. CPU, float32, two Torch threads.
- Optimizer: AdamW, learning rate 0.001, betas (0.9, 0.999), epsilon 10⁻⁸,
  weight decay 0, global gradient-norm clipping at 1.
- Batches of 6 rows. Each seed has a fixed, seeded order of training rows; all
  arms of that seed use the same order.
- Seeds 17, 29 and 43. All three are reported.

For each seed, the program first fits response-only SFT on the chosen responses
for 64 updates (the warm start). It copies that state into four arms. The
warm-start state is also the fixed reference model. Each arm then runs 80 more
updates and is reported at update 80; held-out results never choose a stopping
point.

| Arm | Loss | Notes |
| --- | --- | --- |
| SFT | Mean chosen-token NLL of each response, then the mean over pairs | Response tokens only; each pair has equal weight. |
| DPO | Mean softplus(−0.2 h) | h is the chosen-minus-rejected policy gain over the reference, summed over completion tokens. |
| IPO | Mean (h_mean − 1)², with τ = 0.5 | Each policy and reference score is divided by its own completion token count; there is no τ factor in front of the loss. |
| ORPO | Chosen NLL per response + 0.1 softplus(−odds margin) | Uses the geometric-mean completion score and response-only imitation from the shared warm start. This is a warm-started, response-only variant, not the ORPO paper's from-base setup or the library's full-prompt NLL. |

That makes 15 real-data fits: 3 warm starts and 12 continuations. The program
saves each seed's update order, every update's loss and gradient norm before
clipping, evaluations of training and held-out rows at updates 0, 8, 16, …, 80,
model-state hashes, forward-pass and target counts, and wall time. There is no
hyperparameter sweep, no seed replacement and no best-run reporting.

## Other programs

- **Pretrained judge, `judge_labels.py`.** google/flan-t5-small at revision
  `0fc9ddf78a1e988dac52e2dac162b0ede4fd74ab`, in evaluation mode with dropout
  off. From the selected training rows it takes the first four whose complete
  judge prompt fits the 512-token encoder budget in both response orders; this
  depends on tokenization only, not on any outcome. For each of those pairs it
  scores the complete option strings "1" and "2", including EOS, in both orders,
  and saves every target ID, its log probability and the order gap. For the
  first of those pairs it also scores the complete ratings 1 to 10 for each of
  the two responses and normalizes them. Scoring complete options differs from
  Lee et al.'s single next-token distribution. No paid API or browser inference
  is used.
- **Reward from soft labels, `feedback_learning.py`.** One 64-step fit of a
  reward gap to a soft preference target q = 0.7, starting from a gap of 0, with
  SGD at learning rate 0.1. The learned gap g gives the rewards [g/2, −g/2].
- **Policy traces, `rlaif_loop.py`.** Two 64-step REINFORCE traces over two
  actions: one uses the rewards [g/2, −g/2] from `feedback_learning.py` without
  fitting again; the other uses direct ratings. The direct rating distributions
  are A {1: 0.1, 5: 0.2, 10: 0.7} and B {5: 0.5, 6: 0.5}, which map to rewards
  [0.5777777777777777, 0]. Both traces use seed 17, learning rate 0.05, starting
  logits [0, 0], reference [0.5, 0.5], KL coefficient 0.1 and a baseline equal
  to the current expected reward. Reward and baseline are detached in each
  sampled loss. Every sampled action, state and update is saved, and one fixed
  state's gradient is checked against the exact expectation and autograd. The
  two reward scales differ on purpose, so how fast each trace moves cannot show
  which feedback source is better. These traces, and the reward fit, teach
  mechanisms; they are counted separately from the 15 fits.
- **Finite preference calculations, `finite_preferences.py`.** Exact
  repeated-label, identity-tilt and missing-support cases, including the
  published four-action preference matrix. Substitution, root and gradient
  checks only; no neural fit.
- **Loss checks, `preference_losses.py`.** IPO and ORPO losses, their
  derivatives, numerical stability and shared-weight calculations.
- **Trainer comparison, `trl_methods.py`.** TRL 1.14.2 with the versions in
  `requirements.txt`. A tiny GPT-2 is built from a configuration with
  deterministic weights and dropout 0, and two real pairs are used with their
  full context, on CPU in float32 with gradients cleared. It makes one IPO
  update and one ORPO update with SGD at learning rate 0.01, a constant
  schedule, no accumulation and no clipping. The explicit loss, every gradient
  and the updated weights are compared with the trainer's. IPO uses a separate
  fixed copy of the model as its reference; ORPO uses the full-prompt chosen
  NLL. These two updates check the library contract; they are not a fitting
  campaign. Extra edge checks reuse the same weights and inputs and do not
  train.

## Running the study

`run_all.py --prepare` hashes every program, data file, tokenizer, update
schedule and package version, and downloads the pinned Flan snapshot, before any
fitting or inference. `run_all.py --stage all` then runs the stages. A completed
stage is reused only when its input and result hashes still match, and a failed
stage keeps its record. The runner stops if package versions, inputs or judge
files differ from the prepared record; it never falls back silently.

## Outputs

The `observations/` folder holds one result file per stage and
`execution-binding.json`, which lists the hash of each stage's inputs and
results.

For each record, method and seed at update 80, the training results give the
response token counts including EOS; chosen and rejected sequence sums and
means; gains relative to the reference; the ranking under each score;
chosen-response mean token NLL; and total and unknown target counts. Aggregate
NLL and perplexity are token-weighted over word, punctuation and EOS tokens,
whereas SFT training averages within each response first. Ties are counted
separately. All 12 held-out records are reported. Seed comparisons pair the
same seed and records; all three seed values and their range are shown, with no
confidence interval drawn from three seeds. A bootstrap analysis would need its
own fixed plan and still would not measure human-judged quality.

The four objectives have different scales, so their losses are not plotted on
one axis. Forward passes, valid token targets and optimizer updates are counted
from the actual loops; any analytical token or work model is labelled
separately. CPU time is measured only; it is not extrapolated to GPU hours or a
general cost saving. Caching the fixed reference removes repeated reference
forward passes on this fixed data.

## What the study does not measure

There is no human evaluation, no measure of general assistant quality or
deployment safety, no guarantee about stronger judges, no replication of a
paper's benchmark and no overall winner among the methods. Agreement with the
dataset's GPT-4 labels, the Flan judge's conditional preferences, the reward
fit and the model rankings are different observations. The results cannot
validate the labels used to train and evaluate them. The main comparison asks
how the stated objective and reduction choices change one tiny model trained on
one fixed schedule; their different gradient scales and the shared warm start
remain limitations.
