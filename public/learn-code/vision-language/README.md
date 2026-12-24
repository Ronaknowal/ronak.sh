# Programs for vision-language models

Keep all files in one folder. Python 3.12 with NumPy and Pillow runs `scenes.py`, `pair_loss.py` and `score_words.py`. The others also use PyTorch, transformers and scikit-learn.

| Program | What it does | Time |
|---|---|---|
| `pair_loss.py` | the sigmoid loss by hand, one changed pair, the first moment of training | about a second |
| `score_words.py` | ten people, CIDEr, invented objects, always yes | about ten seconds |
| `small_bridge.py` | trains a small bridge between CLIP and GPT-2 and asks with the right and with another picture; downloads the two models if you do not have them | 21 minutes on a busy processor |
| `scenes.py` | draws the scenes, makes the questions and the fixed splits | used by the others |

The larger experiment of the lesson, in the order of use. Except the first and the last, these are practical only with a graphics card with about 4 GB of free memory.

| Program | What it does |
|---|---|
| `giveaways.py` | can an answer be guessed from things that should not matter, or from simple picture facts? Its last part, a rule that measures each painted spot, was added after the main scores were known |
| `clip_features.py` | draws all scenes and stores what CLIP says about them |
| `train_bridge.py ARM RATE SEED` | trains one bridge; ARM is `pooled`, `patches` or `averaged` |
| `evaluate_bridge.py ARM RATE SEED` | scores one finished bridge on the test scenes, and refuses to do it twice |
| `probe.py` | linear probes on the same numbers |
| `reader.py` | GPT-2 with true sentences instead of a picture |
| `summarise.py` | reads the saved answers in `answers/` and prints every number of the lesson; needs no model |

`plan.json` holds the number of steps. Each `.stdout.txt` file holds printed output. `answers/` holds every single test answer, so the numbers can be computed again without training.


Time on a laptop graphics card, shared with other work: about 22 minutes for one `patches` bridge, 7 to 9 minutes for one of the others. The bridges themselves are not included; every test answer is. In `answers/`, `own` is the scene's own picture, `any0` to `any4` are five random reorderings of the pictures, `keep0` to `keep4` other scenes in which the question still has an answer, `who` says which scene was shown, `free` is the best of all tokens, `allowed` the best of the possible answers. `answer_tokens.json` translates words to token numbers. The published files were renamed and reformatted after the runs; the calculations were not changed.
