# Few-Shot Object Detection & Segmentation: programs

Everything here is NumPy on one processor thread (set before NumPy is imported). No data is downloaded: the pictures are made up by `moths.py`.

| File | What it does |
|---|---|
| `moths.py` | The world: 16 kinds of moth per seed, sheets with moths, leaf bits and twigs, exact boxes and outlines; the grid of 1,815 windows; box IoU; the box rule shared by every finder |
| `detector.py` | The small network (102 -> 128 -> 64 -> kinds + "nothing"), its training on past sheets, fine-tuning of the last layer or of all layers, the episodic encoder |
| `arms.py` | Finders (trained and untouched, refitted, templates, dark-blob rule) and namers (fine-tuned rows, templates, nearest example or class mean, each with a "nothing" dial) |
| `score.py` | AP (all-point area, ties as one step, one name per box; 101 points and every-kind listing beside), found, named given found, the answer-key namer and the repairs; `python score.py` runs its tests |
| `pipeline.py` | One world from sheets to scores; boxes are kept once per finder |
| `tune.py`, `tune2.py`, `choose_settings.py` | Step 0: every arm's setting lists on the tuning worlds 901 to 903, and the choice (`settings.json`, `results/tune_lists.txt`) |
| `run_world.py` | One final world: both pasts, the draws of the five examples, every arm (`results/world_44xx.json`) |
| `masks.py` | Section 9: prototype under a mask, nearest example pixel, brightness cut |
| `old_before.py` | AP over the old kinds before any fine-tuning (one world) |
| `table.py` | Prints the lesson's main table from the saved results (`table.stdout.txt`) |
| `test_moths.py` | Tests of the world and of the scorer |

## Run

```
python test_moths.py          # a few seconds
python table.py               # prints the main table from results/, no training
python run_world.py 5001 --draws 0     # one new world of your own: about a minute
```

`run_world.py` takes about 45 seconds of processor time per world with two draws (measured on a shared machine). The eight final worlds are 4401 to 4408; choose other seeds for your own runs.

## Not run here

The fine-tuning baseline of Wang and colleagues has its authors' own code (named in the paper: github.com/ucbdrive/few-shot-object-detection, built on a detection library that is not installed here). Our `detector.finetune_last` follows the paper's description on a much smaller network; it is not that code.
