# Generative modelling: density, likelihood and sampling — runnable programmes

Python 3.12 with NumPy; `objectives.py` also needs SciPy and `library_bridge.py` needs SciPy
and scikit-learn. Put all files in one folder and run each programme from that folder, for
example `python heldout_likelihood.py`. Nothing is downloaded. Each `*.stdout.txt` file is the
output of a run with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2 and scikit-learn 1.7.2 on
Windows, on a laptop CPU; every programme finishes in a few seconds.

| File | What it shows | Needs |
| --- | --- | --- |
| `commutes.json` | The survey: 80 training times, 80 held-out times and 80 fixed random-number pairs used to draw samples | – |
| `commute_common.py` | Normal and mixture log densities, route inference, the sampler, kernel density, expectation-maximisation, fidelity and coverage; imported by the others | NumPy |
| `make_commutes.py` | How `commutes.json` was made from the three-route process (rerunning it rewrites the file with the same values) | NumPy |
| `density_basics.py` | Density as probability per minute: areas, a change of units, a spike against a bump | NumPy |
| `heldout_likelihood.py` | Fit one normal and a three-route mixture; average log-likelihood on training and held-out times; kernel densities of shrinking width | NumPy |
| `sampling.py` | Ancestral sampling traced step by step, inverse-CDF sampling, and a check of 100,000 samples against the density | NumPy |
| `latent_marginal.py` | The posterior over routes; a continuous hidden variable whose marginal density is estimated by Monte Carlo | NumPy |
| `fidelity_coverage.py` | Held-out log-likelihood, fidelity and coverage for eight models, including a copy machine and a 1% mixture | NumPy |
| `objectives.py` | One normal fitted to the three-route distribution by forward and by reverse KL | NumPy, SciPy |
| `library_bridge.py` | The same operations with `scipy.stats`, `GaussianMixture` and `KernelDensity` | NumPy, SciPy, scikit-learn |

`heldout_likelihood.py` writes `likelihood.json` (the fitted models and the kernel-width
curve), which `fidelity_coverage.py` reads; `latent_marginal.py` writes `monte_carlo.json`.
The figures on the lesson page draw from these files. Run `heldout_likelihood.py` before
`fidelity_coverage.py`.
