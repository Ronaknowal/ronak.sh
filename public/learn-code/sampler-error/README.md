# Programmes of the sampler-error lesson

Every programme runs on a laptop CPU and needs no download. Run them from this folder. The network's
weights are saved in `sampler-net.json`, so only `train_net.py` trains anything; it takes about five minutes. The
others take from a few seconds to a few minutes.

| File | What it does | Needs |
| --- | --- | --- |
| `two_bumps.py` | The two-bump data and everything exact about them once noise is added. A copy of the file of the consistency-models lesson. | NumPy, SciPy |
| `samplers.py` | The noise grids and the four solvers: Euler (DDIM), Heun, DPM-Solver++ 2S and 2M. | NumPy |
| `train_net.py` | Trains three small denoisers with smooth units and one with ReLU units. Writes `sampler-net.json`. | NumPy, SciPy, PyTorch |
| `net.py` | Runs a saved denoiser without PyTorch. | NumPy, SciPy |
| `three_errors.py` | Splits the error into start, model and solver parts. | NumPy, SciPy |
| `measure_order.py` | Measures the order of each solver, and the ways the measurement breaks. | NumPy, SciPy |
| `grids_and_ends.py` | Compares four grids and measures the cost of the last and the first noise level. | NumPy, SciPy |
| `churn.py` | Adds churn to samplers with known faults. | NumPy, SciPy |
| `coupled_noise.py` | Compares step counts of random samplers on the same random path and on another one. | NumPy, SciPy |
| `guidance_stiffness.py` | The four solvers on a guided denoiser at three scales. | NumPy, SciPy |
| `diffusers_bridge.py` | Checks the solvers against the schedulers of Hugging Face diffusers. | NumPy, SciPy, PyTorch, diffusers |
| `choose_sampler.py` | Chooses a solver, a grid and a number of calls using only the frozen network. | NumPy, SciPy |
| `page_data.py` | Writes `lab-reference.json`, the fine end points the page's first lab compares with. | NumPy, SciPy |

The runs shown in the lesson used Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0 on the CPU
and diffusers 0.35.2. Every programme is seeded.

`data-provenance.md` describes the data and what they can and cannot show.
