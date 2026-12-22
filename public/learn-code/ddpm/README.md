# Programmes of the DDPM lesson

Every programme here runs on a laptop CPU and needs no download; the longest, `ddpm_digits.py`,
takes a few minutes. Run them from this folder. `ddpm_core.py` and `mixture_1d.py` are imported
by the others; run `ddpm_2d.py` before `diffusers_bridge.py`.

| File | What it does | Needs |
| --- | --- | --- |
| `ddpm_core.py` | The whole method: linear and cosine schedules, the shortcut q(x_t given x_0), a small noise-predicting network, the simple loss, training and ancestral sampling. | PyTorch |
| `mixture_1d.py` | The two-bump data and what can be computed about them exactly: densities, the score, the best possible noise prediction and the true reverse step. | NumPy |
| `forward_process.py` | Two noising steps by hand, then 1,000 steps simulated one at a time against the shortcut. | NumPy, PyTorch |
| `schedules.py` | Linear and cosine schedules compared: signal left, steps spent in near-pure noise, distance of the last step from N(0, 1). Writes `schedules.json`. | NumPy, PyTorch, scikit-learn |
| `hand_trace.py` | The reverse step by hand: the posterior, the noise form of its mean, one term of the bound, and the weights the simple loss drops. | NumPy, PyTorch |
| `ddpm_1d.py` | Trains on the two-bump data, compares the network with the best possible noise prediction, and samples. Writes `ddpm-1d-model.json`. | NumPy, PyTorch |
| `ddpm_2d.py` | Trains on a spiral and samples it three ways. Writes `ddpm-2d-model.json` and `ddpm-2d-chain.json`. | NumPy, PyTorch, scikit-learn |
| `diffusers_bridge.py` | The spiral model sampled by the scratch loop and by the `DDPMScheduler` of Hugging Face diffusers, and the effect of `clip_sample`. | PyTorch, diffusers, scikit-learn |
| `steps_experiment.py` | Why so many steps: chains of 1 to 1,000 normal reverse steps against the true reverse steps of the two-bump data. | NumPy, PyTorch |
| `ddpm_digits.py` | Trains on the 8 × 8 handwritten digits, samples 500 images twice (as written and with the guess of x_0 clipped) and checks them with a classifier and nearest-image distances. Writes `digits-samples.json`. | NumPy, PyTorch, scikit-learn |

Saved results the lesson's drawings read: `schedules.json`, `ddpm-1d-model.json`,
`ddpm-2d-model.json`, `ddpm-2d-chain.json`, `digits-samples.json`. The runs shown in the lesson
used Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 on the CPU, scikit-learn 1.7.2 and diffusers
0.35.2. Every programme is seeded; on the same versions and the CPU it prints the same output.

`ddpm-digits-cosine-output.txt` is the output of `ddpm_digits.py` with one change: the line
`sched = Schedule(linear_betas(1000))` replaced by `sched = Schedule(cosine_betas(1000))` (and
`cosine_betas` imported in place of `linear_betas`). Without clipping, those samples' pixels range
from −322.51 to 483.51; the lesson's section 11 quotes this. Running the changed file also
overwrites `digits-samples.json`, so run it on a copy.

`data-provenance.md` describes the data, where they come from and what they can and cannot show.
