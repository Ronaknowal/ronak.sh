# RLVR: complete offline programs

Use Python 3.12 and install the pinned requirements in a virtual environment:

```bash
python -m venv .venv
# Activate the environment using your shell's usual activation command.
python -m pip install -r requirements.txt
```

`records.json` contains complete questions and reference solutions from GSM8K,
and `GSM8K-LICENSE.txt` is the dataset's full MIT notice. `provenance.json`
names the exact dataset revision and the source-order selection. There are 24
selected training records and 12 untouched test records; their questions fit a
240-byte filter and their final answers are integers 0–99. This restricted
subset is different from the full benchmark.

Start with the small mechanism programs. They do not fit a language model:

```bash
python -B verifier_contracts.py --output verifier.json
python -B group_gradients.py --output groups.json
python -B reward_noise.py --output noise.json
python -B math_verify_bridge.py --output math-verify.json
```

The first program distinguishes a final numeric answer, finite arithmetic tests
and a formal proof in a small declared rule system. It never executes an
arbitrary Python candidate. The fourth uses ordinary Math-Verify and TRL's
accuracy reward with their own settings; the objects they accept can differ
from the strict final-marker contract used for the small causal study. On
Windows this finite demonstration uses the TRL reward's documented
worker-thread branch without alarms; it is not an execution sandbox.

The language-model study uses the causal classes from the Causal Language
Modeling lesson's program; `backbone-provenance.json` identifies that source.
The fixed vocabulary contains raw byte addresses 0–255, then PAD 256, EOS 257,
BOS 258 and SEP 259. Each prompt contains the complete question and a
final-answer instruction; it never contains the gold answer. Only a response
`#### gold` plus EOS is used for warm-up supervision. Generated samples come
from the full temperature-1 model distribution with no answer or grammar
filter.

```bash
python -B tiny_causal_rlvr.py --output observations/tiny-study.json --workdir checkpoints
python -B evaluate_rollouts.py --study observations/tiny-study.json --output observations/metrics.json
python -B trl_bridge.py --output observations/trl.json --workdir native-work
```

`protocol.json` gives the complete fixed budgets. The custom study has three
warm starts, three copied arms per seed and 48 scheduled rollout batches per
arm. GRPO arms take two updates per rollout; verified-sample SFT skips a
rollout whose accepted set is empty. The result keeps every raw response, its
EOS or cap status, the answer extraction, the old, reference and current log
probabilities, and every scheduled and actual update. The teacher-forced warm
loss is pooled over response targets; the GRPO and verified-SFT losses give each
included response equal weight.

Both training programs need a fresh output file and work directory. The work
directory holds an append-only `events.jsonl` that records raw rollouts before
updates, each completed warm-up, update or evaluation, and any caught failure.
`latest-state.pt` is replaced atomically, and only at a coherent boundary; it
holds the model, optimizer, reference and random-generator states, plus the
current batch and progress where relevant. Completed warm and final checkpoint
files stay separate. The programs never resume automatically or overwrite an
earlier run. If a process is killed without its exception handler running, the
last written events and coherent checkpoint still remain, but the log cannot
contain an event describing that abrupt termination.

The native TRL program uses a separate small GPT-2 architecture. It warms once,
saves that exact local checkpoint for TRL's reference loader, and takes one
native update. Its captured tensors are compared with an explicit loss,
gradient and AdamW update computed from the same inputs. Equal updates are
checked against a fixed tolerance, and this is reported separately from
checking each step against its own first and second moments. In the saved run
the native and explicit updates were not equal: near-zero gradient rounding
terms were amplified to about the learning rate by AdamW's epsilon. The
program reports both results rather than assuming that agreement of losses and
gradients guarantees equal optimizer updates. A second comparison puts
constructed coefficients (1, −1, 1, −1) on the captured responses and takes no
optimizer step; it tests the loss path even when the sampled group's rewards
are all equal.

For the pretrained tool comparison, download the exact Flan-T5-small revision
after installing the requirements. From this program directory, the first
command downloads that revision into the Hugging Face cache at `model-cache`;
the second opens it offline and generates the twelve evaluation responses:

```bash
python -c "from huggingface_hub import snapshot_download; snapshot_download(repo_id='google/flan-t5-small', revision='0fc9ddf78a1e988dac52e2dac162b0ede4fd74ab', cache_dir='model-cache')"
python -B hf_eval_math.py --cache model-cache --output observations/flan.json
```

Pass the same `model-cache` root to `--cache`, not an internal snapshot folder.
`cache_dir` creates the versioned repository cache layout; `local_dir` would be
a different flat export. The download fetches files only; it does not generate
or fit anything. The evaluator uses `local_files_only=True`, so it never
downloads a replacement, and it does not fit the checkpoint. See the
[download and cache guide](https://huggingface.co/docs/huggingface_hub/guides/download)
for the cache operation. For the full workflow below, use `--cache model-cache`
if you downloaded the checkpoint with this command.

Its 12 greedy predictions keep the full prompt, output token IDs and strict
verifier result. The returned encoder-decoder sequence starts with a decoder
start token, which is counted separately from new generated tokens.

To run the complete workflow in stage order:

```bash
python -B run_all.py --cache MODEL_CACHE --output-dir observations --workdir work
```

The runner reuses a passed stage only when the program, the local sources it
imports, the protocol and data, the relevant installed package versions, the
results and statuses it depends on, and its output bytes all still match. It
saves stdout, stderr and failed statuses. If a stage failed or its inputs
changed, keep that directory and choose a new output and work directory for any
further run. Do not rerun fits merely to obtain a more attractive outcome.

The small model has no pretrained mathematical knowledge, and numeric-only
targets neither teach nor demonstrate correct reasoning. A run can show
formatting, memorization, no held-out gain or a failed training step;
interpreting it requires the actual denominators and complete outputs. The
lesson's browser drawings read saved values and small constructed examples;
Python runs only on your machine.

Local paths in the saved outputs were shortened to relative paths after the
run, so a few hashes recorded inside the run's own status and summary files
refer to the original bytes.

See `FILES.md` for every source, data and configuration file.
