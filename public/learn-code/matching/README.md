# Programs of the lesson "Matching Networks"

Python 3 with NumPy; PyTorch for the two programs that train. No download, no graphics card. Run everything from this folder.

| Program | What it does | Needs |
|---|---|---|
| `vote.py` | all rules: votes added up or averaged, nearest example, class average (plain and pulled), corrected votes | imported by the others |
| `leaf.py` | the loose leaf and the album, by hand | a second |
| `exams.py` | one, two and four forms; the dial; uneven cards | some minutes for each world |
| `card_summary.py` | a small network that reads the card, and its twin that does not | a minute or two for each training |
| `dial_in_training.py` | the dial at 1, at 0.1 or learned while a linear likeness is trained | under a minute for each training |
| `test_matching.py` | tests of the rules | a few seconds |

The first lines of each program show its commands. The order of our runs was: `exams.py tune` for worlds 990, 991 and 992, `exams.py choose`, the tuning runs of the two training programs, then `final` or `test` once.

`signs.py` makes the five descriptions of a world and deals cards. Set `MATCHING_CACHE` to a folder to keep the descriptions between runs.
`glyphs.py`, `rivals.py`, `exact.py` and `linear_map.py` are shared by several lessons; `test_glyphs.py` and `test_linear_map.py` test them.
`settings.json` holds the chosen settings, `runs/` every score. `leaf.stdout.txt` is the printed output of our run.
