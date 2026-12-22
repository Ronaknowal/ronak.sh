# Programs of the diffusion alignment lesson

Every program runs on a laptop CPU and needs no download. Run them from this folder. `base-model.pt`, the
trained digit generator, is included, so every program can be run on its own. If you delete that file, the next
program that needs it trains the generator again (about 10 minutes).

| File | What it does | Needs |
| --- | --- | --- |
| `ddpm_core.py` | The DDPM lesson's schedule, network, loss and training loop (the same file). | PyTorch |
| `mixture_1d.py`, `ddpm-1d-model.json` | The DDPM lesson's two-bump data and the network trained on it (the same files). | NumPy |
| `metrics_core.py` | The digits split, the digit classifier and the scores of the evaluation metrics lesson (the same file). | NumPy, SciPy, scikit-learn |
| `align_core.py` | The sampler as a chain of decisions, DDPO with a price, weighted training, the Diffusion-DPO loss, backpropagation through the last K decisions. | PyTorch |
| `one_step.py` | Gradient estimates for one decision, by hand and over many batches. | NumPy |
| `two_bumps.py` | All four methods on the two-bump model, compared with the exact best answer (about 15 minutes). Writes `two-bumps.json`. | PyTorch, NumPy |
| `best_controls.py` | The best that 25 or 100 jumps can reach, by dynamic programming. | as above |
| `digits_core.py` | The digit generator, the simulated person, the judged pairs and the reward model. | all of the above |
| `preference_model.py` | Fits the reward model to 250, 1,000 and 4,000 pairs and tests it on new ones. Writes `figures.json`. | as above |
| `finetune_digits.py` | All four methods on the digits, eleven settings with three seeds each, measured at 21 checkpoints. Uses four processes (about 15 minutes). Writes `digits-runs.json`. | as above |
| `whose_taste.py` | Which digits the best model would make by the person's values and by the reward model's. | as above |
| `second_opinion.py` | Best-of-n sampling, and a second reward model that watches DDPO. | as above |
| `diffusers_bridge.py` | The same sampler in the diffusers library. | also diffusers |

The `*.py.stdout.txt` files are the outputs shown in the lesson, from Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2,
scikit-learn 1.7.2, PyTorch 2.6.0 on the CPU and diffusers 0.35.2. All programs are seeded and use one thread per
process. Other versions or machines can differ in the last digits, and more than that in the runs without a price,
where small differences grow.

`data-provenance.md` describes the data and what these results cannot show.
