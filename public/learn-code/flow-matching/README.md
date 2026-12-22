# Programmes of the flow-matching lesson

Every programme here runs on a laptop CPU and needs no download; the longest,
`fm_digits.py`, takes about half an hour. Run them from this folder. `fm_1d.py` and
`fm_core.py` are imported by the others.

Time runs from t = 0 (noise) to t = 1 (data) in every programme, the convention of flow
matching and rectified flow. The DDPM and score-based lessons count the other way.

| File | What it does | Needs |
| --- | --- | --- |
| `fm_1d.py` | The two-bump data, the straight path from noise to data, its exact velocity field, the score of the points on the path, Euler steps, the quantile map and the distance to the data. | NumPy |
| `fm_core.py` | The same on tensors in any dimension: a velocity network, the conditional flow-matching loss, training with independent, minibatch optimal-transport or reflow pairs, Euler and adaptive sampling, straightness and the Wasserstein-2 distance. | NumPy, PyTorch, SciPy |
| `pair_lines_1d.py` | One pair by hand, then the pairs that pass through one point and the velocity a field must output there. | NumPy |
| `train_1d.py` | Trains a velocity network on 4,000 points; checks that the pair loss and the field loss differ by a constant; compares the network with the exact field and samples with both. | NumPy, PyTorch |
| `euler_steps_1d.py` | Euler steps and an adaptive solver on the exact field; the flow as a quantile map; rectified pairs. | NumPy, SciPy |
| `velocity_score_1d.py` | The velocity from the score and from a denoiser's two guesses; one Euler step beside one deterministic DDIM step. | NumPy |
| `fm_2d.py` | Independent pairs, minibatch optimal transport and reflow on eight clusters in the plane: distance to the data after 1 to 100 Euler steps, and straightness. Writes `fm-2d-runs.json`. | NumPy, PyTorch, SciPy |
| `fm_digits.py` | Flow matching and one round of reflow on the 8 × 8 handwritten digits, judged by a classifier and nearest-image distances. Writes `digits-fm-samples.json`. | NumPy, PyTorch, SciPy, scikit-learn |
| `diffusers_bridge.py` | The Euler sampler run through `FlowMatchEulerDiscreteScheduler` of Hugging Face diffusers, with the exact field as the model. | PyTorch, diffusers |

`fm-2d-runs.json` and `digits-fm-samples.json` hold the samples and paths that the lesson's
plane and digit drawings read. The runs shown in the lesson used Python 3.12.8, NumPy 2.4.4,
PyTorch 2.6.0 on the CPU, SciPy 1.16.2, scikit-learn 1.7.2 and diffusers 0.35.2. Every
programme is seeded; on the same versions and the CPU it prints the same output.

`data-provenance.md` describes the data, where they come from and what they can and cannot show.
