# Programs of the lesson "Pose Estimation & Action Recognition"

Python 3 with NumPy, OpenCV, scikit-learn, SciPy, PyTorch and (for one file) torchvision. Put all files in one folder.
Nothing is downloaded. Every program runs on an ordinary processor.

| File | What it does |
| --- | --- |
| `figures.py` | draws the figures; tests whether anything but the eyes tells front from behind |
| `maps.py` | the small sums of sections 2 and 3 |
| `oks.py` | OKS by the rule of COCO's published scorer, and a two-person example |
| `train_pose.py LOSS RATE SEED [STEPS]` | trains the network with the map loss (`map`) or the point loss (`point`); saves it in `runs/`. With fewer than 1000 steps it uses 2,000 pictures: a quick trial, not the lesson's result |
| `score_pose.py MAP_RATE POINT_RATE STEPS` | scores four trained networks on the test pictures and writes the files of the first lab |
| `actions.py giveaways` and `actions.py score` | tests the clips for giveaways; trains and scores all action models |
| `from_pictures.py MAP_RATE STEPS` | from drawn clips to joints to action names; saves every name in `picture_answers.json` |
| `group.py` | nearest elbow, smaller total distance, limb direction |
| `library_shapes.py` | input and output shapes of two torchvision models with random weights |
| `both_sides.py` | solution of practice 7; reads `left-wrist-maps.npz` |

Order for a full repeat: `figures.py`; `train_pose.py` eight times (both losses, rates 0.001 and 0.003, seed 0, 3000 steps; then both
losses, rate 0.003, seeds 0 and 1, 6000 steps); `score_pose.py 0.003 0.003 6000`; `both_sides.py 0.003 6000`; `actions.py giveaways`; `actions.py score`; `from_pictures.py`.
The files ending in `.stdout.txt` are the saved outputs shown on the page. Results on another device differ slightly.
The networks were trained on a graphics card, about a minute each; everything else ran on a processor. A trial with 100 steps
took 39 seconds on a processor.
