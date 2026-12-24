# Programs for picture assistants

Python 3.12 with NumPy, SciPy, Pillow, matplotlib and PyTorch made the outputs shown in the lesson. No download is needed, and no picture assistant is run. Keep all files in one folder.

| Program | What it does |
|---|---|
| `page_to_rows.py` | one page through four published size rules: new size, letter height, price. `--save DIR` draws the pictures of the lesson, `--library` asks the size functions of transformers |
| `letters.py` | how small a printed digit may become before a simple reader fails, for six fonts |
| `shelf.py` | the drawings with three objects; used by the two programs below |
| `not_shown.py` | trains one small network and saves its chances for every test question |
| `score_answers.py` | scores the saved chances of six such networks, by kind of question |
| `read_a_score.py` | one pass, picture gone, all orders: formulas, a simulation, three published rows |

`page_to_rows.py` and `read_a_score.py` take a few seconds. The other times are printed at the end of the saved outputs (`*.out.txt`).

The six networks (4 processor threads, set inside the program):

```
python not_shown.py --habit 0.6 --absent 0  --seed 0 --out a0.npz     and --seed 1 --out a1.npz
python not_shown.py --habit 0.6 --absent 32 --seed 0 --out b0.npz     and --seed 1 --out b1.npz
python not_shown.py --habit 0   --absent 0  --seed 0 --out c0.npz     and --seed 1 --out c1.npz
python score_answers.py . scores.json
```

`letters.json` and `scores.json` hold every count, the `.npz` files every saved chance.

For a first try add `--steps 500`. `letters.py` needs Century Gothic and Bookman Old Style, which come with Microsoft Office; missing fonts are skipped.
