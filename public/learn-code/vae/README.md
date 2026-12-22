# Programmes of the VAE lesson

Every programme runs on a laptop CPU and needs no download. Run them from this folder, in this
order; each `*.py.stdout.txt` file is the output of one run, shown in the lesson.

| File | What it does | Needs |
| --- | --- | --- |
| `vae_common.py` | The commute model with its grid integral, the ring of points, the digits split, and small helpers. | NumPy, scikit-learn |
| `importance_traffic.py` | Estimates p(60) by averaging over draws from the prior and from a proposal q(z). | NumPy |
| `elbo_two_ways.py` | Checks that log p(x) − ELBO equals KL(q ‖ posterior) for six proposals, and splits each ELBO into reconstruction and KL to the prior. | NumPy |
| `gaussian_kl.py` | The closed-form KL to N(0, 1) against draws and `torch.distributions.kl_divergence`. | NumPy, PyTorch |
| `gradient_estimators.py` | Score-function and pathwise gradients of the ELBO: averages, spreads, and `rsample()`. | NumPy, PyTorch |
| `amortised_encoder.py` | Trains two encoders on 2,000 simulated commutes and compares them with each commute's own best Gaussian (about 3 minutes). Writes `amortised.json`. | NumPy, SciPy, PyTorch |
| `vae_numpy.py` | A VAE for the ring written with NumPy alone: forward pass, backward pass, gradient check, Adam, ELBO, importance-weighted bounds and the exact log-likelihood. | NumPy |
| `vae_torch.py` | The ring VAE in PyTorch, checked against `vae_numpy.py` on one state, then four training runs (about 4 minutes). Writes `ring-models.json`. | NumPy, PyTorch |
| `vae_digits.py` | Digits VAEs with a two-number code at five values of β (about 6 minutes). Writes `digits-models.json`. | NumPy, PyTorch, scikit-learn |
| `iwae_estimate.py` | Importance-weighted estimates of log p(x) for the test digits, and probabilistic PCA for comparison. Reads `digits-models.json`, writes `iwae.json`. | NumPy, scikit-learn |
| `prior_audit.py` | Decodes 1,000 draws from the prior for each β, counts off-data images, digits and holes, and splits the KL term. Reads `digits-models.json`, writes `prior-audit.json`. | NumPy, scikit-learn |

The saved results the lesson's drawings read are the five JSON files. The runs shown in the
lesson used Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0 on the CPU and scikit-learn
1.7.2. Training runs on other versions or machines can differ in the last digits.

`data-provenance.md` describes the data, where they come from and what they cannot show.
