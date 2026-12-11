# Model merging programmes

These programmes go with the lesson *Model Merging (TIES, DARE, Model Soups, SLERP)*.
They train small networks, merge them with methods written from tensor operations,
and print measured accuracies. Nothing is downloaded: the digits ship with
scikit-learn, and the GPT-2 examples read only files already in the Hugging Face cache.

| File | What it does | Time |
| --- | --- | --- |
| `merging.py` | Task vectors, averaging, task arithmetic, TIES, DARE and per-tensor SLERP on PyTorch state dicts | (library) |
| `digits_tasks.py` | Upright, rotated and inverted digits; the split; the network; training | (library) |
| `merge_study.py` | Trains the base and fine-tunes, runs every merge, chooses settings on validation data, writes `merge-results.json` | 2–4 min on a CPU |
| `lora_merge.py` | Trains two LoRA adapters on the frozen base and compares ways to combine them | about 1 min |
| `check_lineage.py` | Compares two checkpoints' configuration, tensor names and shapes, tokenizer vocabulary and weight distance | seconds |
| `make_twins.py` | Saves a GPT-2 base, a briefly fine-tuned copy and a randomly initialised copy to compare with `check_lineage.py` | about 1 min with a GPU |
| `gpt2_merge.py` | Fine-tunes GPT-2 on sports and on science/technology headlines and merges the two | a few minutes with a GPU |
| `ties-config.yml` | A mergekit configuration for a TIES merge of your own checkpoints | — |
| `merge-results.json` | Every value drawn in the lesson's figures, as written by `merge_study.py` | — |

## Running

```
pip install -r requirements.txt
python merge_study.py
python lora_merge.py
python make_twins.py twins
python check_lineage.py twins/gpt2-base twins/gpt2-sports
python gpt2_merge.py
```

Set `HF_HUB_OFFLINE=1` to make sure the GPT-2 programmes use only cached files.
`make_twins.py` and `gpt2_merge.py` need the `gpt2` model and the `fancyzhx/ag_news`
dataset in the cache already.

## What to expect

The digits programmes are deterministic on one machine: two runs printed identical
output. A different PyTorch version, thread count or processor can change the last
digits. The GPT-2 programmes run on a GPU when one is available; GPU kernels are not
bit-for-bit deterministic, so their losses and the weight distance vary slightly
between runs.

Every merge setting (λ, the fraction kept, the drop rate, t) is chosen on validation
data. Test data are scored once, for the chosen setting.

mergekit was not installed where the saved outputs were produced, so `ties-config.yml`
has not been run; the merges in the lesson come from `merging.py`.
