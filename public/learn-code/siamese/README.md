# Siamese Networks: programs

You need Python 3.10 or later with NumPy, PyTorch and SciPy. We used Python 3.12, NumPy 2.4, SciPy 1.16 and PyTorch 2.6. Put all files, with the folder `runs`, in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `newts.py` | The invented newts and their photos | seconds |
| `twin.py` | The network, the pair loss, three ways to choose strangers, one training. `python twin.py --short` only checks that everything runs | a few minutes on a processor; short: under a minute |
| `verify.py` | Cut-off, count of the pond, short list, right card among N, several photos on a card; reads `runs/vectors-*.npz` | about a minute |
| `pose_rule.py` | The hand rule on the test newts, with and without S-bend, and two simple floors; writes `runs/rule.*` | about 10 minutes |
| `linear_rival.py` | Learning without a network: a linear map from the album. `search` or `final`; writes `runs/linear.json` | 10 minutes |
| `compare.py` | All trainings. `search`: settings on development newts; `search-small`: step sizes for the smaller albums; `final 0,1`: runs 0 and 1 with every way of training; `longer`: run 0 with 4,500 steps. Made for a graphics card | 8 to 10 minutes for each search, 5 to 7 minutes for each run |
| `report.py` | Tables and intervals from the saved runs | a minute |
| `library_loss.py` | PyTorch's `CosineEmbeddingLoss` beside our loss | seconds |
| `fading.py` | A solution of practice task 7 | 1 minute on a graphics card, about 10 on a processor |
| `test_siamese.py` | Tests: symmetry, the loss by hand, error rates, the count, the chance of the right card against listing all boxes | half a minute |

The `.stdout.txt` files hold the printed output. `runs/0.json` to `runs/5.json` hold every score of the six runs, `runs/vectors-*.npz` the vectors of the nearest-stranger networks, `runs/search.json` and `runs/search-small.json` the searches for settings, `runs/longer.json` the longer trainings. With them all tables can be made again without training. `compare.py` stores photos in a folder `cache` (about 450 MB); set the variable `SIAMESE_CACHE` to put it elsewhere. Another version of PyTorch or another card changes the runs slightly.
