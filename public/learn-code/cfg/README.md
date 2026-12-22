# Programmes of the classifier-free guidance lesson

Every programme here runs on a laptop CPU and needs no download; the longest, `cfg_digits.py`,
takes a few minutes because it trains the digit network first. Run them from this folder.

The lesson builds on the DDPM and DDIM lessons. `ddpm_core.py` (schedules, the network design,
training) and `ddim_core.py` (the step lists and the deterministic sampler) are exact copies of
those lessons' files; `cfg_core.py` adds what guidance needs on top of them.

| File | What it does | Needs |
| --- | --- | --- |
| `mixture_2d.py` | The three labelled blobs in the plane and everything exact about their noisy versions: the class posterior, the conditional and unconditional scores and noise predictions, the guided prediction and the tilted density. | NumPy |
| `cfg_core.py` | The conditional network with a null label, training with dropped labels, the guided prediction, Imagen's dynamic thresholding, guidance rescale, and a guided sampler with those fixes. | PyTorch |
| `guide_point.py` | Guidance at one noisy point by hand: three noise predictions and the clean-data guesses they imply; classifier guidance with the exact classifier equals classifier-free guidance with exact predictions. | NumPy, PyTorch |
| `guide_2d.py` | Samples of one class at several guidance scales, with exact predictions and with a trained network; judged by the exact classifier. Writes `cfg-2d-model.json`. | NumPy, PyTorch |
| `tilt_2d.py` | The tilted distribution p(x) p(c given x)^s against what the deterministic and the DDPM sampler actually produce, and when along the way the samples are pushed. | NumPy, PyTorch |
| `cfg_digits.py` | Trains a class-conditional digit network with dropped labels, samples every digit at several scales, and tries clipping, dynamic thresholding and guidance rescale at large scales. Writes `cfg-digits.json`. | NumPy, PyTorch, scikit-learn |
| `cfg_bridge.py` | The same guidance with Hugging Face diffusers: `LabelEmbedding`'s label dropout, `DDIMScheduler` with the guidance line of `DiTPipeline`, `rescale_noise_cfg`, and the pipelines' default scales. Reads `cfg-2d-model.json`; loads no pretrained weights. | PyTorch, diffusers |

Saved results the lesson reads: `cfg-digits.json` (the digit drawings) and `cfg-2d-model.json` (the
trained plane network, for `cfg_bridge.py`). The runs shown in the lesson used Python 3.12.8,
NumPy 2.4.4, PyTorch 2.6.0 on the CPU, scikit-learn 1.7.2 and diffusers 0.35.2. Every programme is
seeded; on the same versions and the CPU it prints the same output.

`data-provenance.md` describes the data, where they come from and what they can and cannot show.
