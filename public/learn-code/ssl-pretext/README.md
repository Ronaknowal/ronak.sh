# An exam that marks itself, and what it teaches

The programs of the lesson "SSL Pretext Tasks & Historical Methods (Jigsaw, Rotation, Colorization)".

| File | What it does |
|---|---|
| `turns.py` | start here: one box of prints, one network, the turning exam, exam score and kind score; about 20 seconds on a processor. `python turns.py both` trains on repaired prints |
| `prints.py` | draws the prints; light, date and paint can be set one by one; the repairs; edge directions written by hand |
| `by_hand.py` | every number that the lesson works out by hand |
| `puzzle.py` | the rule that solves four-tile puzzles from touching edges |
| `runs.py` | all trainings behind the tables, ten seeds side by side |
| `labels_only.py` | the same network trained on the few labels alone |
| `score.py` | measures the kind score of everything `runs.py` saved |
| `longer.py` | a separate check on three boxes: does a five times longer exam catch up with its rivals? |
| `loader.py`, `loader_solution.py` | practice 4: a loader with a fault, and the same training with other loaders |
| `fields.py`, `fields_solution.py` | practice 5: photographs of fields, and one possible solution |
| `ssl_eval.py`, `test_ssl_eval.py` | the ruler for features, unchanged from the lesson "SSL Augmentations, Invariance & Representation Evaluation" |
| `test_ssl_pretext.py` | tests of prints, repairs, networks, puzzle and loader |
| `results.json` | the scores behind the tables and drawings, one for each training |
| `final/` | the same scores for every single draw of labelled prints; labels alone after the first and after the second search; logs |
| `tuning/` | the search for step sizes and for the settings of labels alone; logs |
| `fields_singles.stdout.txt` | the three trainings behind each row of practice 5 |
| `sheet.png` | small pictures for the drawings of the lesson |
| `*.stdout.txt` | what the programs printed |

Needed: Python 3.10 or newer, NumPy, PyTorch, Pillow; scikit-learn only for `test_ssl_eval.py`.

    python turns.py none 0
    python turns.py both 0
    python by_hand.py
    python puzzle.py

The tables of the lesson, one job for each box ("as scanned", "date covered", "light levelled", "both", "one box",
"plain", "plain, covered", "light 0.2", "light 0.1"), then "last digit" and "colours":

    python runs.py "as scanned" final
    python score.py final 1000                 # seeds 1000 to 1009
    python labels_only.py tune tuning          # leaves out settings that the file in the folder already has
    python labels_only.py final final tuning/labels-only-tuning.jsonl

A graphics card helps. Set `PRINTS_KEPT` to a folder to keep drawn prints between calls (several gigabytes).
