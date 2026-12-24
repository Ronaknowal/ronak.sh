# Segmentation: programs

Run every program from this folder with Python 3.12. Keep the files together: they import one another. `grow.py` also reads
`coffee-labels.json` from the folder `digital-images` beside this one.

| File | What it does | Needs | Time |
| --- | --- | --- | --- |
| `scenes.py` | draws tables with cloth, cups, plates and spoons, and the exact class and object of every pixel | | seconds |
| `scores.py` | mask IoU, Dice, pixel accuracy, boundary IoU and panoptic quality on small grids | | seconds |
| `grow.py` | halving, skip connections, coverage of a transposed convolution, class numbers that must not be blended | | about a minute |
| `losses.py` | how cross-entropy and Dice share their push between a rare class and the background | | seconds |
| `objects.py` | connected pieces scored as objects; reading features in a box with and without rounding | | about a minute |
| `queries.py` | three queries on a strip of pixels, their costs and their pairing | | seconds |
| `label_pixels.py` | trains the small encoder-decoder | | see below |
| `giveaways.py` | how far position, colour or a small patch go without the shape | | minutes |
| `compare.py` | scores, intervals and objects of nine trained networks, from the counts of every test scene | `compare-counts.npz`, included | about a minute |
| `compare.py --score` | runs the nine networks and writes `compare-counts.npz` again | nine files in `runs/`, not included | minutes |
| `tiles.py` | seams between tiles and what a margin removes | `runs/skips-1.pt`, not included, for its second part | minutes |

`python label_pixels.py` makes a short run of 300 steps on 200 scenes. One run of the lesson has 1,000 scenes and 1,500 steps:

    python label_pixels.py --scenes 1000 --steps 1500 --check 200 --set 11 --seed 1 --lr 0.003 --save runs/skips-1

The trained weights are not included, because the nine files come to 18 MB. To get them, create the folder `runs` and train the nine networks. For runs 2 and 3 use `--set 12 --seed 2` and `--set 13 --seed 3`. Add `--no-skips` for the
network that gets zeros (`runs/zeros-1` and so on) and `--dice` for cross-entropy plus Dice (`runs/mix-1` and so on).

Which scenes are used for what: seed 3 for choosing the learning rate, seeds 11 to 13 for the final training runs, seed 2 for
validation, seed 7 for the test, seed 9 for the large pictures.

Packages used: NumPy 2.4, SciPy, scikit-learn, OpenCV 5.0 (`opencv-python`), PyTorch 2.6, torchvision 0.21.

`compare-counts.npz` holds, for each of the 500 test scenes, the 5 × 5 table of true and predicted classes and the shared and joined pixels
of the boundary bands for each of the nine runs, and the counts behind SQ, RQ and PQ for the true class maps and for run 1 with skips. For the first
40 scenes it also holds the counts after small pieces were dropped, and the sizes of the unmatched pieces.

Each `*.stdout.txt` file holds the complete output of one run. The training runs used a graphics card, so the last digits can differ
on another machine.
