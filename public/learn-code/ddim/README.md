# Programmes of the DDIM lesson

Every programme here runs on a laptop CPU and needs no download; the longest, `ddim_digits.py`,
takes a few minutes because it trains the digit network first. Run them from this folder.

The DDIM lesson reuses what the DDPM lesson built. `ddpm_core.py` (schedules, the noise-predicting
network, training and ancestral sampling) and `mixture_1d.py` (the two-bump data and everything
exact about it) are exact copies of the DDPM lesson's files. The spiral and one-dimensional
programmes read the networks the DDPM lesson saved, from `../ddpm/ddpm-1d-model.json` and
`../ddpm/ddpm-2d-model.json`: keep this folder and the DDPM lesson's folder side by side, as they
are on the site (`/learn-code/ddim/` and `/learn-code/ddpm/`).

| File | What it does | Needs |
| --- | --- | --- |
| `ddim_core.py` | What DDIM adds: which steps a sampler visits, the step's fresh-noise size sigma(eta), the generalised step, the sampler, encoding a data point into noise, slerp, and loading a saved network. | PyTorch |
| `forward_family.py` | DDPM's forward chain and the DDIM family built downwards, on the two-bump data: the same marginals, different paths. | NumPy, PyTorch |
| `hand_step.py` | One reverse step by hand for three values of eta, the variance budget, a million-draw check of the marginal, and the weight each member's bound gives the noise error. | NumPy, PyTorch |
| `ddim_1d.py` | The two-bump data sampled with 1 to 1,000 steps, with the best possible noise prediction and with the DDPM lesson's trained network; the deterministic sampler against the quantile map. | NumPy, PyTorch |
| `ddim_2d.py` | The DDPM lesson's spiral model sampled with fewer steps; how far a sample moves when only the number of steps changes. Writes `ddim-2d-runs.json`. | NumPy, PyTorch, scikit-learn |
| `ode_view.py` | The deterministic step as an Euler step in scaled coordinates, a single data point reached in one step, and the slope along one path. | NumPy, PyTorch |
| `ddim_digits.py` | Trains the DDPM lesson's digit network again (same seeds, same losses), then samples with fewer steps, checks consistency, encodes and decodes the test digits, and interpolates. Writes `ddim-digits.json`. | NumPy, PyTorch, scikit-learn |
| `ddim_bridge.py` | The spiral model sampled by the scratch loop and by the `DDIMScheduler` of Hugging Face diffusers; step numbering, `timestep_spacing` and `clip_sample`. | PyTorch, diffusers, scikit-learn |

Saved results the lesson's drawings read: `ddim-2d-runs.json` and `ddim-digits.json`. The runs shown
in the lesson used Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 on the CPU, scikit-learn 1.7.2 and
diffusers 0.35.2. Every programme is seeded; on the same versions and the CPU it prints the same output.

`data-provenance.md` describes the data, where they come from and what they can and cannot show.
