# Programs of the generative metrics lesson

Every program runs on a laptop CPU. Run them from this folder. `samples.npz` is included, so any program
except `make_samples.py` can be run on its own; `agreement.py` and `sample_count.py` also read samples saved
by other lessons in the neighbouring folders.

| File | What it does | Needs |
| --- | --- | --- |
| `metrics_core.py` | The digits split, the classifier used as feature extractor, and every score written from its definition. | NumPy, SciPy, scikit-learn |
| `make_samples.py` | Collects the image sets: two trained generators and five broken on purpose. Writes `samples.npz`. | also PyTorch, `../latent-diffusion/`, `../vae/digits-models.json` |
| `inception_score.py` | The Inception Score of every set, and at five sample counts. | as `metrics_core.py` |
| `frechet_by_hand.py` | The Fréchet distance of small worked cases, of a case it cannot see, and of every set. | as above |
| `sample_count.py` | Fréchet distance and KID from 50 to 1,000 images, the extrapolation, and sets of 24 images. Writes `sample-count.json`. | also `../ddpm/`, `../ddim/`, `../flow-matching/`, `../consistency/` |
| `neighbours.py` | Precision, recall, density and coverage: a case to count by hand, then every set with k = 5 and 3. | as `metrics_core.py` |
| `copies.py` | Distance to the nearest training image, against held-out digits. Writes `copies.json`. | as above |
| `agreement.py` | Scores with right and wrong requests, and for the digits of the classifier-free guidance lesson. | also `../cfg/cfg-digits.json` |
| `clip_score.py` | CLIP ViT-B/32 scores of five images, counting, long prompts and digits. Writes `clip-scores.json` and five small images. | PyTorch, transformers, Pillow, scikit-image, and the CLIP weights (about 600 MB) |
| `pipeline.py` | The same images under other resizing, value ranges and feature extractors. | as `metrics_core.py` |
| `library_check.py` | KID, Fréchet distance and coverage again from library parts. | as above |
| `report.py` | Every score for every set, with the range of 400 draws of real digits (a few minutes). Writes `report.json`. | as above |

The `*.py.stdout.txt` files are the outputs shown in the lesson, from Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2,
scikit-learn 1.7.2 and PyTorch 2.6.0 on the CPU. All programs are seeded, and two runs on this machine printed
the same output. Other versions can differ in the last digits.

`data-provenance.md` describes the data and what these results cannot show.
