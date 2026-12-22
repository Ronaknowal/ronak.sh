# Programmes of the latent diffusion lesson

Every programme runs on a laptop CPU and needs no download. Run them from this folder, in this
order: `autoencoders.py` first (the others read its `autoencoders.pt`), then the three experiments
in any order, then `diffusers_bridge.py`, which reads the network `latent_vs_pixel.py` saves.
`ddpm_core.py` is the DDPM lesson's file, byte for byte; `ldm_core.py` imports it.

| File | What it does | Needs |
| --- | --- | --- |
| `ddpm_core.py` | The DDPM lesson's schedule, forward shortcut and step features (the same file). | PyTorch |
| `ldm_core.py` | The digits split, the KL-regularised autoencoder, the noise predictor with optional cross-attention, training with a weight average, DDIM sampling, the multiply-add count, and the two readers (classifier and Fréchet distance). | NumPy, SciPy, PyTorch, scikit-learn |
| `autoencoders.py` | Trains the f = 2, 4 and 8 autoencoders and reports reconstruction, the ceiling, latent sizes and scale factors. Writes `autoencoders.pt` and `autoencoders.json`. | as above |
| `scale_factor.py` | Where the noise schedule slides for latents of different sizes, and samples from networks trained on raw, unit and too-small latents. | as above |
| `latent_vs_pixel.py` | The same noise predictor on pixels and on f = 4 and f = 8 latents, compared at equal multiply-adds, with a second seed for six checkpoints and the Fréchet distance between real image sets of five sizes. Writes `compare.json`, `denoiser_f4.pt` and `checkpoints.pt` (every checkpoint's averaged weights). | as above |
| `cross_attention.py` | A prompt-conditioned f = 4 model with cross-attention: how often it draws the digit asked for, and its attention weights. Writes `conditional.json`. | as above |
| `diffusers_bridge.py` | Small diffusers `AutoencoderKL` and `UNet2DConditionModel` built from configurations with random weights, and `DDIMScheduler` sampling the trained f = 4 network. | as above, and diffusers |

The `*.py.stdout.txt` files are the outputs of the runs shown in the lesson. Those runs used
Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0 on the CPU, scikit-learn 1.7.2 and
diffusers 0.35.2. Every programme seeds its networks' initial weights, batches and noise, and two runs on this
machine printed the same output apart from the wall-clock times (for `latent_vs_pixel.py`, two runs of a shortened version); training on other versions or
machines can differ in the last digits, and the wall-clock times printed by `latent_vs_pixel.py` vary from run to run.
The longest programme, `latent_vs_pixel.py`, took about 40 minutes on a busy laptop.

`data-provenance.md` describes the data and what these results cannot show.

`latent_vs_pixel.py` also writes `checkpoints.pt` (about 6 MB, every compared network) when you run it. That file is not included here, and no other program needs it.
