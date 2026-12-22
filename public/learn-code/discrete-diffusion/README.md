# Programmes of the discrete and masked diffusion lesson

Every programme runs on a laptop CPU and needs no download. Run them from this folder. The two
training programmes for networks, `train_toy.py` and `text_models.py`, and `uniform_or_mask.py`
take from tens of minutes to a few hours; the others take minutes.

| File | What it does | Needs |
| --- | --- | --- |
| `transition_matrices.py` | Uniform and absorbing transition matrices, their product, one posterior, each checked by simulation. | NumPy |
| `toy_language.py` | The 432-sentence language, its rules and its best possible denoiser. | NumPy |
| `exact_bounds.py` | The masked-diffusion bound without sampling: by number of hidden words, as an integral, and for chains of few steps, with the share of correct samples. | NumPy |
| `d3_core.py` | Network, corruption, weighted loss, bound, exact next-token likelihood, samplers. | PyTorch |
| `train_toy.py` | Four objectives with equal networks, three seeds each, with exact likelihoods. Writes `toy-results.json` and `toy-masked.pt`. | NumPy, PyTorch |
| `samplers.py` | 7 to 1 calls, random or confident commits, best and trained denoiser. Run `train_toy.py` first. Writes `toy-samplers.json`. | NumPy, PyTorch |
| `make_text.py` | Shows how `novels-27.json` was prepared from paragraph files, which are not included. | Python |
| `text_models.py` | A masked and a next-token character model on three novels, two seeds each, and one masked model with three times the steps. Writes `text-results.json`, `text-next.pt`, `text-masked.pt`, `text-masked-long.pt`. | PyTorch |
| `text_samples.py` | Samples, one prompt and a gap to fill, from the two character models. Run `text_models.py` first. Writes `text-samples.json`. | PyTorch |
| `uniform_or_mask.py` | The same network trained with uniform and with absorbing corruption, on the full bound. | PyTorch |
| `library_bridge.py` | The loss and sampler with `BertForMaskedLM` from Hugging Face transformers, from random weights. | PyTorch, transformers |

The lesson's drawings read `toy-results.json`, `toy-samplers.json` and `text-samples.json`. The
trained networks are not included; the training programmes write them, and keep a copy of every
finished network in `runs/` so that a second run reuses it. For the lesson, the five
networks of `text_models.py` were trained in separate processes, one each, and those of
`train_toy.py` in one process per seed; each programme then loaded its networks and printed the
tables shown in the lesson.

The runs shown in the lesson used Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 on the CPU and
transformers 5.5.4. `train_toy.py`, `text_models.py` and `uniform_or_mask.py` set one PyTorch
thread, `samplers.py` and `library_bridge.py` two; `text_samples.py` sets none and was run with
`OMP_NUM_THREADS=1`. Every programme is seeded. Second runs on the same machine and versions printed
the same output for `transition_matrices.py`, `exact_bounds.py` and `library_bridge.py`, and, starting
from the networks already trained, for `train_toy.py`, `samplers.py`, `text_models.py` and
`text_samples.py`. The training of the toy and text networks and `uniform_or_mask.py` were not
repeated, so the same digits are not promised for them.

`data-provenance.md` describes the data and what they can and cannot show.
