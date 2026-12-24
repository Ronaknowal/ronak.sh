# About the data and the trained models

**Trays.** Every tray is drawn by `trays.py`. No photograph is used and nobody labelled anything: the boxes come from the drawn
outlines, in edge coordinates (x to the right, y down, (0, 0) at the outer top-left corner). Tray i of a set depends only on the
set's seed and i.

| Set | Seed | Trays | Use |
| --- | --- | --- | --- |
| A, B | 1, 4 | 3,000 each | training |
| validation | 2 | 500 | choosing limits |
| ordinary test | 6 | 500 | scored once |
| crowded, 10 to 16 objects | 7 | 300 | scored once |
| half size | 8 | 300 | scored once |
| checked cloth | 10 | 300 | scored once |
| equal sizes, no drink | 11 | 300 | scored once |

**What gives the class away.** A plate's box is always square, a cup's nearly, a spoon's mostly long; only cups hold a brown
drink; a cup often stands on a plate. `groups.py` measures how far the shape of the true box alone goes. The way spoons lie beside
each other was chosen so that some of their boxes overlap by more than half; without that, suppression could not fail.

**Pictures.** `tray-main.png`, `tray-empty.png`, `tray-close.png`, `tray-plain.png` and `tray-hidden.png` are trays 330, 17, 291, 8
and 80 of the validation set. `tray-hand.png` was drawn with the same functions so that its cup has the box [40, 24, 64, 48] and
its spoon [88, 50, 96, 100].

**Models.** `models/one-to-many-A-0.pt` and `models/one-to-one-A-0.pt` were trained by `detector.py` on set A with seed 0 and are
stored in half precision. They know drawn trays only.
