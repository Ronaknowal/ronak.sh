# The docstring corpus: where the data comes from

The texts are the docstrings of the Python 3.12.8 standard library, read from the `.py`
source files of a Windows installation by `build_corpus.py`. The programme parses the files
with `ast` and imports nothing. It skips the test suites (`test`, `tests`, `idle_test`),
`lib2to3` and `site-packages`.

**Licence.** The docstrings are part of Python's source code, copyright © 2001 Python
Software Foundation; all rights reserved. Python is distributed under the
[PSF License Agreement](https://docs.python.org/3/license.html), which permits copying and
redistribution provided this copyright notice is kept.

**What `stdlib_docs.json` contains.**

- `docs`: 6,521 distinct docstrings of at least 40 characters, from functions, classes and
  modules, with whitespace collapsed and cut at 600 characters. This is the search corpus
  for the index programmes.
- `pairs`: from every docstring with two or more paragraphs, the first paragraph (the
  summary line, used as a query) and the rest (the passage, cut at 400 characters).
  Summaries shorter than 25 or longer than 200 characters, summaries that are call
  signatures such as `spawnlp(mode, file, *args) -> integer`, and passages shorter than 80
  characters are dropped. A query or passage whose text occurs more than once anywhere is
  dropped too.
- The pairs are split by top-level module, using a hash of the module name: 1,396 training
  pairs (132 modules), 354 validation pairs (15 modules) and 335 test pairs (17 modules).
  No top-level module and no identical query or passage is in two splits. A few
  near-paraphrases do cross splits (for example `unittest` `enterAsyncContext` in the test
  set and `contextlib` `enter_async_context` in training, or `bz2.open` and `gzip.open`), at
  most two per split with a query cosine above 0.9. The validation pairs choose the training
  epoch; the test pairs are used once, for the reported numbers.

**What `vectors.npz` contains.** The all-MiniLM-L6-v2 embeddings of every doc, query and
passage, normalised and stored as 16-bit floats (so their lengths are 1 to within about
10⁻⁴). They were computed by `embed_corpus.py` on a CPU.

**Synthetic data.** `faiss_bench.py` and `memory_sizing.py` also use random vectors drawn
from NumPy's generator with fixed seeds. They are not text embeddings; they stand in for a
larger corpus where query time is measurable.
