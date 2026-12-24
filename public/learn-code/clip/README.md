# CLIP: programs

Run every program from this folder with Python 3.12.

| File | What it does |
| --- | --- |
| `clip_core.py` | loads CLIP ViT-B/32; pictures and sentences to vectors; follows one of each through the model |
| `symmetric_loss.py` | the training loss on nine real pairs, compared with the library |
| `zero_shot.py` | sentences as a classifier; chooses among 36 prompt settings for small digits, then tests one |
| `probe.py` | a linear classifier on 1 to 64 labelled digits per class, on CLIP vectors and on raw pixels |
| `counting.py` | how many circles: the caption score, a probe on the vector, and simple quantities such as size |
| `scenes.py` | two drawn shapes: the true caption against one with a change |
| `written_words.py` | a printed word on nine photographs |
| `tiny_clip.py` | trains a very small model with two encoders on drawn shapes; needs no weights and no other file |

`clip_core.py` is imported by all others except `tiny_clip.py`. `probe.py` also imports `zero_shot.py`, and `counting.py` imports `scenes.py`. `counting.py` writes every single answer
to `counting-answers.csv`.

The programs use a graphics card if PyTorch finds one, and print which device they used. Set the environment variable
`CLIP_DEVICE=cpu` to choose. Encoding all pictures is the slow part; vectors are saved in a folder `vectors` next to the programs,
so a second run is quick. Delete the folder if you change the model. The outputs here were made without a graphics card, on a processor
that was also busy with other work: 20 to 25 minutes for encoding all 8,000 pictures; with saved vectors 7 minutes for `probe.py`, 3 for `counting.py` and 4 for `scenes.py`, and
about 7 minutes for each of the three random starts of `tiny_clip.py`.

Packages used: PyTorch 2.6, transformers 5.5, scikit-learn, scikit-image 0.25, Pillow 10.2, NumPy 2.4. The weights are
`openai/clip-vit-base-patch32` (about 600 MB). The programs look for them on your disk only; to download them, remove the line
with `HF_HUB_OFFLINE` in `clip_core.py`.

Each `*.stdout.txt` file holds the complete output of one run. Small differences in the last digit are normal on other hardware.
