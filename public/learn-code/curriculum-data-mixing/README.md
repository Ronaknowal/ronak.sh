# Curriculum learning and data mixing programs

These seven complete programs accompany Curriculum Learning & Data Mixing Strategies.
Keep them together with `literary-domains.json`. No training program uses the network.

Use Python 3.12 or compatible. The measured study used Python 3.12.14,
NumPy 2.3.5 and SciPy 1.18.1. The same-state gradient comparison used
PyTorch 2.14.0+cpu. The separate loader example used Datasets 5.1.0,
PyArrow 25.0.1, NumPy 2.5.3 and PyTorch 2.14.0+cpu in an isolated environment.
Different package versions can change random streams or numerical results.

In `mixing_libraries.py`, the record and target totals (4, 9 and 6 records;
20, 42 and 36 targets) come from the stopping strategies themselves, and
Datasets 4.8.4 printed the same totals as Datasets 5.1.0. The exact draw at
which `first_exhausted` stops, and the order of the interleaved records, follow
the library's own convention and random stream, so they can change between
versions.

`run_mixture_study.py` writes a SHA-256 hash of every program and of the
corpus beside its results, so each results file names the exact files that
produced it. The study imports only `mixing_math.py`, `byte_mixture.py` and
`fit_mixture_response.py`.

```bash
python -m pip install numpy scipy torch datasets
python mixing_math.py
python mixture_sampler.py
python byte_mixture.py
python mixing_libraries.py
python fit_mixture_response.py
python run_mixture_study.py --output my-study.json
```

- `mixing_math.py`: units, power shares, integer quotas, pacing and weighting arithmetic.
- `mixture_sampler.py`: transparent single-worker shuffle/cursor/RNG checkpoint and three stop policies.
- `mixing_libraries.py`: ordinary iterable interleave and per-record weighted sampling; count targets separately.
- `byte_mixture.py`: full NumPy byte-bigram training, DoReMi proxy loop, DoGE-style gradient step and matched Torch update.
- `fit_mixture_response.py`: simplex response, fixed parameter gauge, scratch coordinate search and SciPy fit.
- `run_mixture_study.py`: fixed-protocol real-text study, tuning selection, separate final test and search cost.
- `prepare_corpus.py`: optional public source download/rebuild; the corpus it builds is already included as `literary-domains.json`.

The dataset contains real literary text from Lewis Carroll, H. G. Wells and Charles
Dickens, as preserved by Project Gutenberg. Original works are public domain in
the USA. Exact catalogue/text URLs, source hashes, paragraph IDs, transformation
and split are inside the JSON. Project Gutenberg's terms are linked there.
The books define the experimental domains. Captions or plots must not relabel
them as web, code or mathematics. A fixed 256-byte alphabet is used; losses are
nats per eligible next-byte target, with no transition across paragraph boundaries.

This small study does not show an advantage for the learned mixtures.
All methods' main runs use the same 120 steps of 768 targets; search/reference/proxy
work is additional. A one-byte context and three short book excerpts are not a
production LLM evaluation or an experiment on transfer between model scales.

An exact target budget differs from a fixed record count. The loader examples
teach that distinction and are not distributed production checkpoint implementations.
The optional corpus builder refuses to overwrite output; model studies also
require a fresh output path. Keep earlier results when trying a changed setting.
