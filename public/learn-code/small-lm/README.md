# Small language-model experiment

Programs for the lesson *Train, Evaluate & Document a Small Language Model*. Keep the
files together in one folder and run the commands from it, in this order:

```sh
python -m pip install torch          # transformers too, for hf_bridge.py only
python freeze_corpus.py
python shapes_check.py
python baselines.py --out my-results
python train.py --out run                                   # about 5 minutes on one CPU thread
python evaluate.py --run run --baselines my-results/baselines.json --out my-results/eval
python evaluate.py --run run --verify my-results/eval/evaluation.json
python resume_check.py --run run --out resume               # about 4 minutes
HF_HUB_OFFLINE=1 python hf_bridge.py --out hf-run
```

`train.py`, `resume_check.py` and `hf_bridge.py` refuse to write into a folder that
already exists, so an earlier run is never overwritten. A full run writes about 110 MB
of checkpoints into `run/` and `resume/`.

## Files

| File | What it does |
| --- | --- |
| `lm_common.py` | Byte tokenizer, corpus stream, the decoder, batches, learning-rate schedule, strided scoring, checkpoints |
| `freeze_corpus.py` | Writes `corpus/train.jsonl`, `tune.jsonl`, `test.jsonl` and `corpus/manifest.json` from `source/` |
| `shapes_check.py` | One sentence as byte IDs, tensor shapes from batch to loss, parameter count, untrained loss, one-batch memorisation |
| `baselines.py` | Uniform and add-k count models of order 1 to 5; order and k chosen on tune |
| `train.py` | Training with checkpoints at updates 1000, 1100 and the best tune score; `--resume` and `--drop` |
| `evaluate.py` | Fresh-process test score, baselines on the same targets, samples, copy check, `experiment-report.md` |
| `resume_check.py` | Resumes from update 1000 in new processes with each combination of saved state left out |
| `hf_bridge.py` | The same model shape as a Hugging Face `GPT2LMHeadModel`, saved and resumed; pretrained GPT-2 per token and per byte |
| `source/literary-domains.json` | The 288 source paragraphs with their split labels (see `data-provenance.md`) |
| `corpus/` | The frozen splits and manifest written by `freeze_corpus.py` |
| `results/` | Results of the runs shown in the lesson: baselines, the training history, the evaluation, the report and the resume study |
| `*.stdout.txt` | The printed output of those runs |

## The runs shown in the lesson

Python 3.12.8, PyTorch 2.6.0, Transformers 5.5.4, Windows 11, CPU, one thread
(`torch.set_num_threads(1)` in every program). With one thread a run repeats exactly on the
same machine: the resumed run matches the uninterrupted one bit for bit. Another CPU,
operating system or PyTorch version can change the random initial weights and the order of
floating-point additions, so your losses will differ in later digits or more; the pattern of
results (which saved state matters, how the model compares with the baselines) should not.
Wall-clock times vary from machine to machine.

`hf_bridge.py` needs the pretrained GPT-2 tokenizer and weights already in the local Hugging
Face cache for its second part. With `HF_HUB_OFFLINE=1` it stops with an error instead of
downloading them.
