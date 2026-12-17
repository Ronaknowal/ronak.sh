# Programmes of the autoencoder lesson

Every programme here runs on a laptop CPU in under three minutes and needs no download.
Run them from this folder, in this order.

| File | What it does | Needs |
| --- | --- | --- |
| `ae_common.py` | Loads the digits that ship with scikit-learn, scales them to [0, 1] and splits them 70/15/15; small helpers for errors, masking noise and nearest images. | NumPy, scikit-learn |
| `hand_trace.py` | One forward and backward pass of a three-input autoencoder with a one-number code, and one gradient step. | NumPy |
| `autoencoder_numpy.py` | A 64 → 32 → 2 → 32 → 64 autoencoder written with NumPy alone: forward pass, backward pass, gradient check, Adam, and the error of every test image. | NumPy, scikit-learn |
| `autoencoder_torch.py` | The same model in PyTorch, checked against the NumPy version on the same weights, then trained. Writes `code-plane-model.json`. | NumPy, PyTorch, scikit-learn |
| `linear_vs_pca.py` | A linear autoencoder against PCA: same error and subspace, different axes. | NumPy, scikit-learn |
| `bottleneck_objectives.py` | Plain, sparse and denoising objectives at code widths 2, 8, 32 and 96, scored on clean and on masked test images separately. Writes `objective-models.json`. | NumPy, PyTorch, scikit-learn |
| `denoising_field_2d.py` | Denoising autoencoders on points near a circle, at three noise levels. Writes `field-models.json`. | NumPy, PyTorch |
| `sampling_audit.py` | Chooses codes in six ways, decodes them and measures how many land off the data and which digits appear. Reads `code-plane-model.json`, writes `sampling-audit.json`. | NumPy |
| `practice_bars.py` | Writes `bars.csv`, the dataset for practice 7. | NumPy |

Saved results the lesson's drawings read: `code-plane-model.json`, `objective-models.json`,
`field-models.json`, `sampling-audit.json`. The runs shown in the lesson used Python 3.12.8,
NumPy 2.4.4, PyTorch 2.6.0 on the CPU and scikit-learn 1.7.2.

`data-provenance.md` describes the data, where they come from and what they can and cannot show.
