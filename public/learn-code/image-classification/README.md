# Programs of the lesson “Image Classification”

Python 3.12, NumPy 2.4, SciPy 1.16, Pillow 10.2, PyTorch 2.6, scikit-learn 1.7, scikit-image 0.25 (it ships the three surfaces).
`features.py`, `finetune.py` and `final_test.py` also need `transformers` and the weights of `openai/clip-vit-base-patch32`.
Everything uses the graphics card if PyTorch finds one, and the processor otherwise. The shown numbers were made on an NVIDIA RTX 2060.

Copy all files into one folder and run, in this order:

| Command | What it does | On the RTX 2060 machine |
| --- | --- | --- |
| `python shelf.py` | draws training sets A and B and the validation set into `work/` | about a minute |
| `python check_shelf.py` | shows that only the handle separates mugs from tumblers | under a minute |
| `python split.py` | the same models, held out by picture and by object | a minute or two |
| `python network.py` | the shapes inside the small network | seconds |
| `python augment.py SEED`, then `python augment.py` | five recipes for one seed; then the table over seeds 0 to 4 | about 80 s per seed |
| `python digits.py` | real handwriting, by writer and with changes | a few minutes |
| `python features.py train-A train-B validation` | the 512 CLIP features of every picture | about a minute |
| `python probe.py` | chooses the strength of the linear probe | seconds |
| `python finetune.py SEED`, then `python finetune.py` | two starts and three rates for one seed; then the table over seeds 0 to 2 | 2 to 5 minutes per seed |
| `python final_test.py` | trains the chosen models, then draws and scores the test set | about 15 minutes |
| `python report.py` | every table about the test set, from the saved scores | about 3 minutes |
| `python handles.py` | validation mugs whose handle does not stick out; made after the test | under a minute |
| `python simple_rules.py` | the size of the outline alone, and the weak models with chosen settings; made after the test | about 6 minutes |
| `python shortcut.py SEED A` (or `B`), then `python shortcut.py` | surfaces tied to a kind, and the stamp | about a minute per seed |
| `python labels.py` | finds planted wrong labels, and doubtful digits | a minute or two |

Without the CLIP weights, `probe.py` uses `shelf-features.npz`: the features of two pictures of every object.
Without `work/`, copy `final-scores.npz` to `work/final.npz` and run `python shelf.py`; `python report.py ladder`, `errors` and
`confidence` then print the tables again from the saved scores. `test-plan.md` was written before the test set was drawn.
`final_test.py` was changed after that, before any score existed, so its check sum differs from the one in the plan: a time limit had stopped
it while it was saving one network. It now writes files safely and can resume. That one network was trained again with its own seed.
Training, settings and scoring are the same, and the test pictures were drawn once.
`page/` holds the pictures and networks that the lesson page loads. `data-provenance.md` says where everything comes from.
