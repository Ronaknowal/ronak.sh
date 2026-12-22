# Programs of the RAE lesson

Every program runs on a laptop CPU and needs no download. Run them from this folder, in the order
of the table: each reads what the earlier ones leave behind.

| File | What it does | Needs |
| --- | --- | --- |
| `rae_core.py` | The small encoder and decoder, the latent diffusion transformer with its optional wide head, REPA's extra loss, the noise shift, training and sampling. | PyTorch |
| `ldm_core.py`, `ddpm_core.py` | The files of the latent diffusion and DDPM lessons, byte for byte: the digits, their split and the classifiers used for scoring. | NumPy, SciPy, PyTorch, scikit-learn |
| `encoders.py` | Trains three encoders and a decoder for each, and compares them. Writes `latents.pt`, `stage-one.pt` and `encoders.json`. | as above |
| `noise_and_width.py` | How well a digit can be read from a noisy latent. Writes `noise-and-width.json`. | `latents.pt` |
| `width_floor.py` | The loss a narrow network cannot avoid, and networks trained on one digit. Writes `width-floor.json`. | `latents.pt` |
| `shift_bridge.py` | The paper's sizes, shifts and floors, and the shift in Hugging Face diffusers. | diffusers |
| `pick_rate.py` | Chooses the learning rate on the validation images. | `latents.pt` |
| `train_runs.py` | Trains the networks of the comparison, three seeds each, into `runs/`. One to two hours. | `latents.pt` |
| `stage_two.py` | Draws digits with every network and scores them. Writes `stage-two.json`. | `runs/`, `stage-one.pt` |
| `decoder_test.py` | How each latent's decoder reacts to noise added to real latents. | `stage-one.pt`, `latents.pt` |
| `noisy_decoder.py` | Decoders trained with and without noise on their input. Writes `noisy-decoder.json`. | `runs/`, `latents.pt` |

The `.pt` files are not included; the programs make them again.

The `*.py.stdout.txt` files are the outputs shown in the lesson, from Python 3.12.8, NumPy 2.4.4,
SciPy 1.16.2, PyTorch 2.6.0 on the CPU with one thread, scikit-learn 1.7.2 and diffusers 0.35.2.
Every program sets its seeds before it builds a network. Other versions, thread counts or machines
can change the last digits of a trained result.

`data-provenance.md` describes the data and what these results cannot show.
