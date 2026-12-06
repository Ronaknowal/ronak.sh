# Where the Alice text comes from

- Work: Lewis Carroll, *Alice's Adventures in Wonderland* (1865).
- Source: Project Gutenberg eBook #11, Millennium Fulcrum Edition 3.0.
- Catalogue: https://www.gutenberg.org/ebooks/11
- Retrieved 7 October 2026 from https://www.gutenberg.org/cache/epub/11/pg11.txt
- The source identifies its latest update as 26 June 2025 and credits Arthur
  DiBianca and David Widger. The underlying work is public domain in the USA;
  local copyright rules may differ. Gutenberg's terms are at
  https://www.gutenberg.org/policy/license.html .
- Excerpt: the narrative from “Alice was beginning” through the end of Chapter III,
  stopping before Chapter IV. Carroll's wording and punctuation are kept as
  published; only line endings are normalized to LF and outer whitespace trimmed.
- SHA-256 of `alice_excerpt.txt`:
  `d4d1e63f00060bfc541d917618dd62dbaa7b8cfda7cb8ebb4d6ca4d2eb48d42f`.
  Compare this with your own copy to be sure you train on the same bytes.
- Why this text: it is real writing whose masked-word reconstruction can be
  measured, unlike the tiny constructed examples used for hand arithmetic.
  It was written as literature, not collected as an NLP benchmark.

## How the programs prepare it

`tiny_mlm.py` and `library_mlm.py` extract lowercase letter runs (the regular
expression `[a-z]+`), including the chapter headings inside the excerpt. That gives
6,118 word tokens. The first 80% (4,894 tokens) is the training part; the last
1,224 tokens are held out. The vocabulary is learned from the training part only.
Each part is cut separately into chunks of at most 24 words with `[CLS]` and `[SEP]`
added and `[PAD]` filling the rest, so no chunk crosses the split.

Both parts share Carroll's style and characters, so held-out performance is a
limited within-book diagnostic. It is not evidence of general English competence.

## What the reported numbers mean

The lesson's training numbers come from running these programs on this exact file
with seed 17 and the settings printed in the lesson. Held-out loss uses one fixed
corruption of the held-out chunks and counts only eligible targets whose word is in
the vocabulary. Held-out words missing from the vocabulary become `[UNK]`; they are
counted and reported rather than scored as if they had been reconstructed.
