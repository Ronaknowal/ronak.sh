# Where the training text comes from

All text is from three novels distributed by Project Gutenberg. The original works are
public domain in the USA; readers elsewhere should check the copyright rules of their own
country. Nothing is downloaded when the programs run.

| Book | Author | Project Gutenberg | SHA-256 of the eBook file the paragraphs were cut from |
| --- | --- | --- | --- |
| Alice's Adventures in Wonderland | Lewis Carroll | <https://www.gutenberg.org/ebooks/11> | `01b38ea4c710a84bc18d0bd41271a5a1a92b94e97b2812f4dece97d4a694725e` |
| The Time Machine | H. G. Wells | <https://www.gutenberg.org/ebooks/35> | `2892e919000e17c83e1dac51b30f4675db50536b644d7579fe8a89bb399a9bdc` |
| Great Expectations | Charles Dickens | <https://www.gutenberg.org/ebooks/1400> | `9a637118af8e953e9764ec603d9b0a032883384d465acac2e27966a80cf1c6f8` |

`source/literary-domains.json` is the same file used by the lesson *Curriculum Learning &
Data Mixing Strategies* (SHA-256
`d04059bd385ae074a3a5304a7402ec359600622b140b67ceb3ae95b770e29d70`). For each book it holds
the first 96 paragraphs of at least 80 characters, starting at a named opening sentence,
with line breaks inside a paragraph replaced by single spaces. Its `selection` field records
that rule, and each paragraph carries an ID and a split label.

## The split

Within each book, paragraphs 0–71 are training text, 72–83 are the tune split and 84–95 are
the test split. The split follows the order of the story, so test paragraphs come from later
in each book than anything the model trained on. Tune is used for every choice (the count
model's order and smoothing, the checkpoint); test is scored once, at the end.

`freeze_corpus.py` checks the split: no tune or test paragraph is an exact copy of a training
paragraph. One tune paragraph and one test paragraph share a run of 32 or more bytes with the
training text. Both are phrases the books repeat: Alice's "she's such a capital one for
catching mice" (tune) and the label "DRINK ME" (test).

## What the programs add

- Tokens are UTF-8 bytes (0–255) plus one end-of-paragraph ID, 256.
- `corpus/manifest.json` records the hash of every split file, the split rule and the overlap
  checks. `train.py` and `evaluate.py` refuse to run if the manifest has changed since the
  checkpoint was written.
- `hf_bridge.py` scores the test paragraphs with the pretrained GPT-2 model from the local
  Hugging Face cache. GPT-2 was trained by OpenAI on web text whose exact contents are not
  published; these well-known books, or quotations from them, may be part of it, so its score
  is not a fair comparison with a model trained only on the training split.
