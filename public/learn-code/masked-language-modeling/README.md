# Masked language modeling examples

Keep `corruption_loss.py`, `tiny_mlm.py`, `library_mlm.py` and `alice_excerpt.txt`
in the same directory. Install NumPy, PyTorch and Transformers in your Python
environment. The runs shown in the lesson used PyTorch 2.14.0 (CPU) and
Transformers 5.17.0; the scratch run used NumPy 2.3.5 and the library run NumPy
2.5.3. All three programs run offline once those packages are installed. No
weights are downloaded and nothing is uploaded.

```sh
python corruption_loss.py
python tiny_mlm.py --steps 240 --output experiment.json
python library_mlm.py --steps 120 --output library-experiment.json
```

The first program compares an array-derived selected loss and gradient with
PyTorch. The second builds the attention and encoder computation with tensor
operations, then trains a small model on real text. The third uses the ordinary
BERT model and dynamic collator. The two trainers have different initial weights
and implementations: their held-out losses are separate diagnostics, not a paired
architecture benchmark. Both use the same training-only word vocabulary, original
padding masks, contiguous text split and frozen evaluation corruption.

The corpus tokenizer extracts lowercase ASCII letter sequences. It is a whole-word
vocabulary chosen for diagnosis, not BERT's released WordPiece vocabulary. The
library program passes its own already-tokenized IDs and uses `BertTokenizer` only
for special-token and collation metadata. Unseen held-out words become `[UNK]` and
are excluded as targets; their count is reported.

`rate=0` is a no-target experiment. Such a batch has no defined selected mean;
the trainers skip its update and the evaluators report null metrics. The numeric
zero returned by the small loss helper is only a no-op value that comes with a
target count of zero.

These CPU examples expose the objective and its implementation. They do not
reproduce large-scale BERT pretraining or establish downstream, retrieval or
generation quality. See `provenance.md` for the source text and the scope of the
recorded study.
