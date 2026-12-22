# Programmes of the VQ-VAE lesson

Every programme runs on a laptop CPU and needs no download. Run them from this folder, in this
order; each `*.py.stdout.txt` file is the output of one run, shown in the lesson.

| File | What it does | Needs |
| --- | --- | --- |
| `vq_common.py` | The digits split, the four quarters of an image, the nearest-row lookup, starting weights, and the encoder and decoder in NumPy. | NumPy, scikit-learn |
| `quantise_by_hand.py` | The nearest row of a four-row codebook for one point, then for 10,000 points with one matrix product, and with `torch.cdist`. | NumPy, PyTorch |
| `straight_through.py` | Where the reconstruction, codebook and commitment terms send their gradients, by hand and by autograd. | NumPy, PyTorch |
| `vqvae_numpy.py` | A VQ-VAE for the digits written with NumPy alone: forward and backward passes with the straight-through copy, a finite-difference check, and Adam. | NumPy, scikit-learn |
| `vqvae_torch.py` | The same model in PyTorch, checked against `vqvae_numpy.py` on one state, then eight training runs: four codebook sizes, three ways of keeping rows in use, and a fixed grid (about 5 minutes on one CPU thread, longer on a busy machine). Writes `vq-models.json`. | NumPy, PyTorch, scikit-learn |
| `code_priors.py` | Four priors over the codes, their cost on test codes, the bound on log p(x), and an audit of 1,000 samples from each beside the held-out rate of exact code matches. Reads `vq-models.json`, writes `code-priors.json`. | NumPy, PyTorch, scikit-learn |

The two JSON files are the saved results the lesson's drawings and labs read. The runs shown in
the lesson used Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 on the CPU and scikit-learn 1.7.2.
Training runs on other versions or machines can differ in the last digits.

`data-provenance.md` describes the data, where they come from and what they cannot show.
