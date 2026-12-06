# Causal language modeling programs

Keep these files together in one folder. Python 3.12, NumPy and PyTorch run the
scratch programs; Transformers is needed only by `causal_library.py`.

```sh
python -m pip install numpy torch transformers
python causal_objective.py
python tiny_causal_lm.py --steps 300 --output study-local.json
python causal_library.py
python score_windows.py
```

## What each file does

- `causal_objective.py` computes stable log probabilities, the masked mean loss
  and its gradient, checks them against PyTorch and finite differences, and builds
  a packed-document attention matrix.
- `tiny_causal_lm.py` contains the complete small decoder, the training-only
  character vocabulary, training, exact-once batched scoring, the bigram baseline
  and generation.
- `causal_library.py` checks same-length labels with the model's internal shift
  and the EOS/PAD positions, using a small randomly initialized GPT-2
  configuration. It downloads no model or tokenizer. In a run with Transformers
  5.17.0 and PyTorch 2.14.0+cpu, the library mean and the explicit mean both
  equalled 2.098965883255005 nats over five targets, including two EOS targets.
  Other library versions can initialize the random model differently and print a
  different value; the two means should still agree with each other.
- `score_windows.py` imports the local decoder and prints every evaluated target.

## The Alice text

`alice-train.txt` and `alice-heldout.txt` come from Chapter I of Lewis Carroll's
*Alice's Adventures in Wonderland* (Project Gutenberg ebook 11, public domain in
the USA). `alice-provenance.json` records the source address, retrieval date,
paragraph split, normalization and SHA-256 hashes. Paragraphs 0–17 are training
text and paragraphs 18–23 are held out; the same files are used in the
tokenization lesson.

No held-out text is used to build the vocabulary or fit the model. The vocabulary
is the set of characters seen in training plus `<unk>`; spaces and line breaks
count as characters. The first character of each split is context only, with no
added BOS or EOS. The one held-out character missing from the training vocabulary
is scored as `<unk>`. The corpus is far too small to measure broad model quality.

## The saved study

`study.json` is a saved CPU run: seed 17, 300 updates, context 48, width 32,
2 heads, 2 layers, 30,848 parameters, batch 16, learning rate 0.003, AdamW with
weight decay 0.01, gradient-norm clipping at 1, dropout 0, PyTorch 2.14.0+cpu.
Its curves score every eligible target once with up to 48 preceding characters,
restarting learned position indices for each cropped context. The smoothed bigram
adds 0.5 to every count and is scored on the same held-out targets.

The small transformer improves on its initialization, but its held-out mean stays
slightly worse than the bigram baseline; the lesson reports that result. The
generated samples are stored exactly as produced.

The scorers return zero targets and no mean for a text shorter than two
characters, and generation rejects anything other than one nonempty prompt and
any non-positive temperature. These checks do not affect the inputs or training
computation of the saved run.

These are small CPU teaching programs with explicit attention and token-weighted
evaluation. The comparison with PyTorch's scaled dot-product attention checks
that both routes compute the same values; it is not a speed benchmark.
