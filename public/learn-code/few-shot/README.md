# Programs of the lesson "Few-Shot Learning & N-Way K-Shot Setup"

Python 3, NumPy, SciPy; PyTorch for `spread.py`, `rules.py`, `tune.py`, `six_hundred.py`, `one_card.py`; scikit-learn for `library_route.py` and `rules.py`.
Our runs used Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2 and PyTorch 2.6.0, on the processor.
No download, no graphics card. Set `OMP_NUM_THREADS=1` for the times given here to be comparable. Run everything from this folder.

| Program | What it does |
|---|---|
| `one_card.py` | the tiny 3 x 3 card, then one card of drawings (sections 1 and 2) |
| `library_route.py` | the same answers from scikit-learn (section 2) |
| `six_hundred.py` | 600 cards, two rules, the same cards and separate ones (sections 4 and 7) |
| `spread.py` | signs, examples, queries: how much of the luck is whose (section 4) |
| `ways.py` | the mean over all possible cards, against dealt ones (section 5) |
| `rules.py 220` ... `rules.py 229` | six descriptions of a drawing in ten worlds (sections 6, 9, 10) |
| `added_rule.py 220` ... `added_rule.py 229`, then `rules_report.py` | a seventh, a linear map learned from other signs, on the same cards (section 9) |
| `boxes.py boxes 20000 20019` ... to 20199, `boxes.py writers 20400 20404`, `boxes.py signs 20500 20504`, then `boxes_report.py` | what the intervals hold (section 8) |
| `leaky_sampler.py`, `uneven_cards.py` | solutions to practice 4 and 7 |
| `tune.py` | how the learning rate and the penalties were chosen, on validation signs of world 0 |

`cards.py` scores cards. `glyphs.py` makes the drawings, `rivals.py` holds the simple descriptions, `exact.py` the mean over all cards, `net.py` the encoder, `linear_map.py` the linear map.
Those five are shared by several lessons; `test_glyphs.py` and `test_linear_map.py` test them and `test_few_shot.py` tests the rest. `reference.npz` holds 240 drawings of world 0 for a comparison.
Printed output of our runs is in the files ending in `.stdout.txt`; saved numbers are in `runs/`.
