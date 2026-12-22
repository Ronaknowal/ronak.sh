# Programs of the autoregressive image models lesson

Python 3.12 with NumPy, scikit-learn, PyTorch 2.6 and, for one program, transformers 5.5, on a CPU.
Nothing is downloaded. Run each program from this folder. Files ending in `.stdout.txt` hold the printed
output. Times are from a busy machine and will differ on yours.
A rerun of `sample.py` can also change a few of the measured shares by about 0.01.

| Program | What it does | Writes |
| --- | --- | --- |
| `chain_rule.py` | the chain rule on four small pictures, in two orders and with none; cooling step by step | |
| `masked_conv.py` | masks A and B, and a test of what one and two stacks can read | |
| `ar_common.py` | the digits, the networks, training and sampling (imported, not run) | |
| `pyramid.py` | a picture as four whole-number maps that add up to it | |
| `train.py FOLDER NAME SEED` | one training run; weights go to FOLDER; the names are the keys of `RUNS` | |
| `compare.py FOLDER` | bits per pixel of all 30 runs (ten names, seeds 0, 1 and 2) | `compare.json` |
| `sample.py FOLDER` | passes, caches, temperature, top-k, guidance, groups of pixels | `samples.json` |
| `counting.py` | tokens, passes and attention pairs | |
| `library_imagegpt.py` | the same dependence test on the library's ImageGPT, with random weights | |
| `audio_receptive_field.py` | solution of practice 4 | |

One training run takes roughly 5 to 15 minutes on one CPU thread. `compare.py` and `sample.py` need all 30.
