# Programs of the optical flow lesson

Python 3.12 with NumPy 2.4, SciPy 1.16, OpenCV 5.0, scikit-image 0.25; `small_raft.py`, `tune_dis.py` and `correlation.py`
also need PyTorch 2.6 and torchvision 0.21. Nothing is downloaded. Run each program from this folder. Files ending in `.stdout.txt` hold the printed output.

| Program | What it does | `--save` writes |
| --- | --- | --- |
| `moving_scene.py` | draws the cup on the stones with exact flow; reads frame 2 back | |
| `lucas_kanade.py` | one window by hand, the aperture test, steps and pyramid, comparison with OpenCV | `windows.json` |
| `check_and_score.py` | errors by region, forward-backward check, warp error, light, window size, Horn-Schunck | the pictures of sections 1 and 5, `round-trip.json` |
| `real_pair.py` | four methods on the Motorcycle pair | |
| `forwards_or_backwards.py` | which simple measures notice that a clip is reversed | |
| `follow_points.py` | chaining against matching behind a post; drift; turned and enlarged pictures | the clip's pictures, `tracks.json` |
| `small_raft.py` | the small network: `--train SEED`, `--short`, or no option to test the saved weights | `small-raft-results.json` (always) |
| `tune_dis.py` | chooses DIS's settings on pairs made from the training photographs; run it before the test | `dis-settings.json` (always) |
| `lead_by_photograph.py` | splits the saved test errors by photograph; scores nothing | |
| `correlation.py` | the similarity volume, lookups against torchvision, sizes | `lookup.json` |
| `restart_chain.py` | solution of practice 7 | |

The programs other than `small_raft.py` and `tune_dis.py` (a few minutes) take between a few seconds and about a minute on a processor.
`small_raft.py --train` runs on a graphics card if there is one and otherwise, much more slowly, on the processor.
The three saved networks took 6 to 9 minutes each on an RTX 2060; testing them takes a few minutes on a processor.
The trained weights are in `small_raft_seed0.npz` to `small_raft_seed2.npz`, stored with 16-bit numbers. The device is printed. The last digits of its results can change with the device and the library versions.
