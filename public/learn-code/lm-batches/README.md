# Language-model batch programs

Keep these files together in one folder.

```sh
python -m pip install numpy torch transformers
python batch_builder.py
python batch_tests.py
HF_HUB_OFFLINE=1 python gpt2_batch_check.py
```

## What each file does

- `batch_builder.py` (Python and NumPy) builds the batch tensors for two tokenized
  documents: right and left padding, the attention mask, position IDs that count
  real tokens, same-length labels with −100, the combined causal and padding
  pattern, and a packed row under the one-stream and separate-documents policies
  with its cumulative sequence lengths.
- `batch_tests.py` (PyTorch) defines a tiny causal language model with random,
  seeded weights and runs structural tests on those batches: future tokens,
  padding content, ignored labels, batch versus each document alone, left-padding
  positions, both packing policies, and the fill value for rows with no allowed
  key. It imports `batch_builder.py`.
- `gpt2_batch_check.py` (Transformers) repeats the checks on pretrained GPT-2:
  the model's internal label shift, a right-padded batch, the standard
  causal-language-modeling collator when padding equals EOS, left padding with and
  without position IDs, and packed rows under several attention implementations
  and mask spellings. It needs the GPT-2 weights and tokenizer already on disk;
  with `HF_HUB_OFFLINE=1` it fails instead of downloading.

Each `*.stdout.txt` file is the output of one run with Python 3.12.8,
NumPy 2.4.4, PyTorch 2.6.0 and Transformers 5.5.4 on a CPU. Other versions can
change the last printed digits; the random weights in `batch_tests.py` can also
differ between PyTorch versions, which changes its loss values but not which
tests pass.

See `data-provenance.md` for the two sentences used.
