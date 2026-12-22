# Programmes of the consistency-models lesson

Every programme here runs on a laptop CPU and needs no download. Run them from this folder.
`cd_2d.py` reads the spiral network saved by the DDPM lesson, `../ddpm/ddpm-2d-model.json`, so
keep the two folders side by side. The longest runs, `cd_1d.py` and `cd_digits.py`, take twenty minutes
or more each on a laptop CPU.

| File | What it does | Needs |
| --- | --- | --- |
| `two_bumps.py` | The two-bump data and everything exact about them once noise is added: distribution functions, quantiles, the best denoiser, the exact ODE map, Euler and Heun steps, the noise grid and the W1 yardstick. | NumPy, SciPy |
| `exact_map_1d.py` | The quantile map checked against an ODE solver, four paths and their consistency function, and what Euler and Heun steps cost. | NumPy, SciPy |
| `distill_1d.py` | Direct distillation from finished runs, and progressive distillation that halves the steps each round. | NumPy, SciPy, PyTorch |
| `cm_core.py` | The whole consistency-model method: the parameterisation with c_skip and c_out, the distillation and training losses, the target network and multistep sampling. | PyTorch |
| `cd_1d.py` | Students trained with Euler, Heun and exact teachers and without a teacher, on grids of 6, 18 and 60 levels, compared with the exact map. Writes `cd-1d-students.json`. | NumPy, SciPy, PyTorch |
| `ideal_students_1d.py` | What a student that meets its loss exactly would be, without a network: the teacher's sampler down the grid for distillation, the exact average target for training. | NumPy, SciPy |
| `ddpm_core.py`, `ddim_core.py` | The DDPM and DDIM lessons' code, copied byte for byte, for the teachers. | PyTorch |
| `cd_2d.py` | Distils the DDPM lesson's spiral network with DDIM steps, and trains a student without a teacher. Writes `cd-2d-samples.json`. | NumPy, PyTorch, scikit-learn |
| `cd_digits.py` | Trains the DDPM lesson's digit network again, distils it, trains a student without a teacher, and judges all samplers with a classifier. Writes `cd-digits.json`. | NumPy, PyTorch, scikit-learn |
| `diffusers_bridge.py` | Multistep consistency sampling with the `CMStochasticIterativeScheduler` of Hugging Face diffusers, against the scratch loop, with and without its clipping, counting the samples that move and the values above 1. | NumPy, SciPy, PyTorch, diffusers |

Saved results the lesson's drawings read: `cd-1d-students.json`, `cd-2d-samples.json`,
`cd-digits.json`. The runs shown in the lesson used Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2,
PyTorch 2.6.0 on the CPU, scikit-learn 1.7.2 and diffusers 0.35.2. Every programme is seeded; on
the same versions and the CPU it prints the same output.

`data-provenance.md` describes the data, where they come from and what they can and cannot show.
