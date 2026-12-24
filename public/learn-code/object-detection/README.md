# Object detection: programs

Run every program from this folder with Python 3.12. The first use of a set of trays draws it and keeps it as `trays-*.npz`.

| File | What it does | Time |
| --- | --- | --- |
| `trays.py` | draws canteen trays with exact boxes; counts objects and overlaps; writes `trays-sheet.png` | under a minute |
| `boxes.py` | box formats, IoU, GIoU and their gradients, compared with torchvision | seconds |
| `assign.py` | which place learns which object: one-to-many by position, one-to-one by lowest total cost | under a minute |
| `ap.py` | average precision from ranked boxes, following COCO's published rule | seconds |
| `detector.py` | trains the small detector; `--short` runs 30 steps on 64 trays | see below |
| `suppress.py` | non-maximum suppression by hand, compared with torchvision; chooses limits on validation trays; writes `limits.json` | about a minute with two models on a processor, several with fifteen |
| `groups.py` | the test: all models on ordinary, crowded, small and changed trays, beside simple baselines; writes `results.json` | a few minutes with two models on a processor, well over ten minutes with fifteen |

The programs import one another, so keep the files together.

Training: `python detector.py one-to-many 0` trains one model for 2,000 steps on 3,000 trays and saves it in `models/`.
That took 125 to 175 seconds on an RTX 2060. On a processor a step takes about a second, more if the machine is busy, so expect half an hour or longer. A graphics card is used if there is one, otherwise the processor. Results differ a little between machines.
`suppress.py` and `groups.py` work with whatever is in `models/`; two trained models are included. The outputs shown in the
lesson come from all fifteen, so your numbers will differ with fewer.

Packages: NumPy 2.4, PyTorch 2.6, torchvision 0.21, SciPy 1.16, scikit-learn, OpenCV (`opencv-python`).
`assign.py` compares its matching with transformers 5.5 if that is installed. No weights are downloaded.
Each `*.stdout.txt` file holds the complete output of one run.
