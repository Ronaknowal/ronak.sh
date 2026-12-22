# Programmes of the conditional and hierarchical VAE lesson

Every programme runs on a laptop CPU and needs no download. Run them from this folder, in this
order; each `*.py.stdout.txt` file is the output of one run, shown in the lesson.

| File | What it does | Needs |
| --- | --- | --- |
| `hvae_common.py` | The digits split of the VAE lesson, Gaussian log densities, the KL between two normal distributions, a digit classifier and the nearest-training-image yardstick. | NumPy, scikit-learn |
| `two_gaussians.py` | The KL to a learned prior, the ladder VAE's precision-weighted merge and NVAE's residual KL, each checked against draws or PyTorch. | NumPy, PyTorch |
| `cvae_digits.py` | A VAE and two conditional VAEs on the digits, three seeds each (about half an hour on one core). Writes `cvae-models.json`. | NumPy, PyTorch, scikit-learn |
| `cvae_audit.py` | Asks the conditional VAEs for every digit and audits the samples; importance-sampled log p(x) and Bayes' rule. Reads `cvae-models.json`, writes `cvae-audit.json`. | NumPy, scikit-learn |
| `hvae_digits.py` | Two-layer VAEs with bottom-up and top-down inference, with and without a KL warm-up, three seeds each (about an hour on one core). Writes `hvae-models.json` for the lesson and `hvae-weights.json` with the weights of all twelve models. | NumPy, PyTorch, scikit-learn |
| `hvae_numpy.py` | The two-layer bound of the top-down model written with NumPy alone, checked against PyTorch and a finite difference. Reads `hvae-models.json`. | NumPy, PyTorch, scikit-learn |

The saved results the lesson's drawings read are `cvae-models.json`, `cvae-audit.json` and `hvae-models.json`. The runs shown in the
lesson used Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 on the CPU with one thread, and scikit-learn
1.7.2. Training runs on other versions, machines or thread counts can differ in the last digits.

`data-provenance.md` describes the data, where they come from and what they cannot show.
