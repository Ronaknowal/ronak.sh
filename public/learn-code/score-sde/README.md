# Programmes of the score-based models lesson

Every programme here runs on a laptop CPU and needs no download; the longest,
`score_sde_digits.py`, takes several minutes. Run them from this folder. `sde_1d.py` and
`score_sde_core.py` are imported by the others.

| File | What it does | Needs |
| --- | --- | --- |
| `sde_1d.py` | The two-bump data, the VE and VP SDEs, the exact score at every time, Langevin dynamics, annealed Langevin dynamics, the reverse SDE, predictor-corrector and the flow ODE for any score function, and the distance to the data. | NumPy |
| `score_sde_core.py` | The same SDEs on tensors, a time-conditional score network, the denoising score matching loss and its training loop, the samplers, and the likelihood of a point through the flow ODE. | NumPy, PyTorch, SciPy |
| `langevin_1d.py` | Langevin dynamics with the data's own score, from points spread evenly over [-3, 3]. | NumPy |
| `score_matching_1d.py` | Score matching (Hyvärinen) and denoising score matching (Vincent) on 4,000 points, compared with the exact score inside the bumps and in the gap. | NumPy, PyTorch |
| `annealed_1d.py` | Annealed Langevin dynamics with the exact score, then with three trained noise-conditional networks. | NumPy, PyTorch |
| `sde_marginals.py` | DDPM's schedule beside the VP SDE, and the closed-form kernels of both SDEs against a simulation. | NumPy |
| `reverse_samplers_1d.py` | Reverse SDE, predictor-corrector and flow ODE with the exact score, for 10 to 1,000 steps, and DDPM's ancestral step beside the Euler-Maruyama step. | NumPy |
| `flow_ode_1d.py` | The flow ODE carries quantiles to quantiles, gives exact log-densities, and needs few evaluations with an adaptive solver. | NumPy, SciPy |
| `error_sources_1d.py` | A wrong starting distribution and a trained score, each measured with everything else held exact. | NumPy, PyTorch, SciPy |
| `score_sde_digits.py` | A VP score model of the 8 × 8 handwritten digits: three samplers, a classifier check, nearest-image distances and likelihoods through the ODE. Writes `digits-sde-samples.json`. | NumPy, PyTorch, SciPy, scikit-learn |
| `diffusers_bridge.py` | The VE predictor-corrector sampler written out and run through `ScoreSdeVeScheduler` of Hugging Face diffusers with the same noise. | PyTorch, diffusers |

`digits-sde-samples.json` holds the first 24 samples of each sampler, which the lesson's
digit drawing reads. The runs shown in the lesson used Python 3.12.8, NumPy 2.4.4, PyTorch
2.6.0 on the CPU, SciPy 1.16.2, scikit-learn 1.7.2 and diffusers 0.35.2. Every programme is
seeded; on the same versions and the CPU it prints the same output.

`data-provenance.md` describes the data, where they come from and what they can and cannot show.
