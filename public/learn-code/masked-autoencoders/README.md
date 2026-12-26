# Masked Autoencoders (MAE, BEiT, data2vec): programs

You need Python 3.10 or later with NumPy, SciPy and PyTorch; `score.py` also needs scikit-learn, `blending.py photos` scikit-image, `library_route.py` transformers. We used Python 3.12, NumPy 2.4, SciPy 1.16, PyTorch 2.6 and transformers 5.5.4. Put all files in one folder and run them there. Nothing is downloaded.

| File | What it does | Time |
|---|---|---|
| `mats.py` | Draws the mats; counts the points of lamp, weave and grain | seconds |
| `mae.py` | The masked autoencoder, one network, written to be read | seconds |
| `targets.py` | The ways to ask: brightness, evened-out patches, words, features of a slow copy | (imported) |
| `route.py` | Shuffle and put back on sixteen patches | seconds |
| `blending.py photos`, `blending.py mats` | How much of a hole blending fills | 5 minutes, half a minute |
| `ideal.py` | How often a hole has no visible neighbour; what a perfect guesser could still know | 1 minute |
| `study.py` | The measured trainings, many networks side by side. Needs a graphics card for the full runs; `--device cpu` works for short ones | minutes for each call |
| `runs.py` | All measured trainings by name, with the search on the tuning seeds. `chosen.json` holds what it chose | up to an hour for each part |
| `score.py` | Reads saved features with few and with many labels | about 20 seconds for each network |
| `rivals.py` | Pixels, stripe strengths, word counts, untrained encoder with the same labels | 2 minutes for each seed |
| `inside_holes.py` | How much lamp and how much weave stand in the answers | seconds for each network |
| `read_first_draw.py` | The frozen side of the same comparison | a minute |
| `tune_labels.py` | Read frozen or tune, with the same 80 labels | minutes |
| `report.py` | All tables and intervals from the saved results in `runs/` | seconds |
| `library_route.py` | The same holes and loss from `transformers` | seconds |
| `ssl_eval.py`, `test_ssl_eval.py` | The measuring program, copied unchanged from SSL Augmentations, Invariance & Representation Evaluation | |
| `test_mae.py` | Tests: patches come home, hidden patches cannot reach the encoder, no pay for visible patches, the networks side by side equal the readable one | one minute |

The `.stdout.txt` files hold the printed output. `runs/` holds the score of every network on the page; the networks themselves are too large to publish. `data-provenance.md` says which seeds were used for what.

One training as on the page:

    python study.py --target evened --seeds 1000 --steps 1000 --out my_runs
    python score.py my_runs "*"
