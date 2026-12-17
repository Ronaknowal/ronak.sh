# Experiment report: byte-level language model on three public-domain novels

## Question
Does a 445,056-parameter decoder trained for 1500 updates on one CPU thread predict
unseen paragraphs of the same three books better than a tuned count model?

## Data
- Source: `source/literary-domains.json` (SHA-256 `d04059bd385ae074a3a5304a7402ec359600622b140b67ceb3ae95b770e29d70`), 96 paragraphs from each of
  Alice's Adventures in Wonderland, The Time Machine, Great Expectations, Project Gutenberg. Original works are public domain in the USA.
- Split rule: Per book, paragraphs 0-71 train, 72-83 tune, 84-95 test, as declared in the source file. Tune selects settings and checkpoints; test is scored once at the end.
- train 216 paragraphs / 82951 bytes; tune 36 / 19321;
  test 36 / 15325. Manifest SHA-256 `1b65f10982f37dc0db0eca1be088867b8cffac26a54021e7f0efee0e09db0816`.
- Overlap check: no test paragraph duplicates a training paragraph; 1 test paragraph shares a 32-byte run with training text.

## Model and training
- Tokens: UTF-8 bytes 0-255 plus EOS = 256; stream = EOS, paragraph, EOS, paragraph, ..., EOS.
- Decoder: 2 pre-norm blocks, width 128, 4 heads, context 128, dropout 0.1, tied embeddings.
- AdamW (betas 0.9, 0.95, weight decay 0.1 on matrices), peak learning rate 0.002, 100-update warm-up,
  cosine decay to 0.0002, gradient clipping at 1.0, batch 16 windows of 128 targets, seed 1234.
- Compute: 1500 updates, 3,072,000 training targets (about
  37 passes over the training stream), 288.4 s on one thread (varies by machine).
- Selection: the checkpoint with the lowest tune score among evaluations every 100 updates: update 1500.

## Results (test split, scored once; 15361 targets over 15325 bytes)
| Model | bits per byte |
| --- | --- |
| uniform | 8.0244 |
| unigram | 4.4688 |
| 4-gram | 2.8571 |
| transformer | 2.4713 |

Transformer by book: {'alice': 2.2748, 'time-machine': 2.5847, 'great-expectations': 2.4882}. Tune score of the selected checkpoint: 2.4961.

## Samples (not an evaluation; see limitations)
- `Alice was`, greedy: "Alice was the was a little the was a little the was a little to the was a little first of the was a little the was the was the was a little the fire the was a little the" (longest generated run found in training text: 14 bytes)
- `Alice was`, T=0.8, seed 1: "Alice was of the to turning and the furning a seepestly ound and quite for my look mist of the fing were, and not in head me such a got to quite denzes which which was o" (longest generated run found in training text: 12 bytes)
- `Alice was`, T=0.8, seed 2: "Alice was in what a man a long and and sus obver of been the me feelling our booet like, as it up for day the dimenter the starks somembstiock on a the regain to the poo" (longest generated run found in training text: 10 bytes)
- `The Time Traveller`, greedy: "The Time Traveller the Time Traveller the Time Traveller the Time Traveller the Time Traveller was the the said the was the was a like a little the like a little the little the l" (longest generated run found in training text: 24 bytes)
- `The Time Traveller`, T=0.8, seed 1: "The Time Traveller of the to much befor of the beirs and his frighter and he table was aftermist what my not were looked me first, and the to begard “ind now do pick his such o" (longest generated run found in training text: 15 bytes)
- `The Time Traveller`, T=0.8, seed 2: "The Time Traveller is were a man a looke turned." (longest generated run found in training text: 8 bytes)
- `My sister`, greedy: "My sister a like a more the was the lable the was a little to the ling to the larger a little the was the little first of the was a little the little the was a little th" (longest generated run found in training text: 14 bytes)
- `My sister`, T=0.8, seed 1: "My sister.” Alice Man; but once it ustired in his fright the Psychologing shologist be had mound to the pool its I was the shall in the Dimension th�s a me, how such o" (longest generated run found in training text: 16 bytes)
- `My sister`, T=0.8, seed 2: "My sisteruble of gainally the lings next specplainter!”" (longest generated run found in training text: 9 bytes)

## Limitations and intended use
- A teaching experiment: three nineteenth-century novels, 83 KB of training text, one seed, one configuration.
  It shows how to run and document a language-model experiment; the model has no use beyond that.
- The test paragraphs come from later in the same books, so the score measures continuation of those books,
  not general English. Bits per byte is comparable only with models scored on the same bytes and boundaries.
- Training used one seed; differences between seeds were not measured.
- The samples were not scored. Reading them catches visible failures such as repetition; it does not measure quality.

## Reproduce
```
python freeze_corpus.py
python baselines.py --out my-results
python train.py --out run
python evaluate.py --run run --baselines my-results/baselines.json --out my-results/eval
python evaluate.py --run run --verify my-results/eval/evaluation.json
```
Environment: Python 3.12.8, PyTorch 2.6.0+cu124, 1 thread, Windows-11-10.0.26300-SP0.
Code SHA-256: lm_common.py 84dc4e40f2e088b3, train.py 5bfbd310ac2bb549.
